// Checker for loxlab. Put it next to loxlab.mjs and run:
//   node check_loxlab.mjs 1          (or 2, 3, 4, or all)
//   node check_loxlab.mjs all --seed 12345   (repeat a run exactly)
// Needs Node 18 or later. Random programs are also translated to JavaScript, with every variable given a name of its own, and the output is compared.
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

const X = await import(pathToFileURL(resolve(process.env.LX_PATH || './loxlab.mjs')).href);
const args = process.argv.slice(2), part = args.find(a => /^(\d|all)$/.test(a)) || 'all';
const si = args.indexOf('--seed'), SEED = si >= 0 ? +args[si + 1] : (Date.now() % 2147483647);
console.log(`seed ${SEED}`);
let sd = SEED >>> 0; const R = () => { sd = sd + 0x6D2B79F5 | 0; let t = Math.imul(sd ^ sd >>> 15, 1 | sd); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const ri = (a, b) => a + Math.floor(R() * (b - a + 1)), pick = a => a[ri(0, a.length - 1)], J = JSON.stringify;
const results = [];
async function check(p, name, fn) {
  let ok = false, why = '';
  try { const r = await fn(); ok = r === true; if (typeof r === 'string') why = r; } catch (e) { why = (e && e.message) || String(e); }
  results.push({ p, ok }); console.log(`${ok ? 'pass' : 'FAIL'}  [${p}] ${name}${!ok && why ? '  -- ' + why.slice(0, 700) : ''}`);
}
const want = p => part === 'all' || part === String(p);
// Each case: a program, what it prints, and [when, line] if it ends in an error.
const cases = list => () => {
  for (const [src, out, err] of list) {
    const g = X.run(src), e = err ? { when: err[0], line: err[1] } : null, ge = g && g.error ? { when: g.error.when, line: g.error.line } : g && g.error;
    if (J([g && g.out, ge]) !== J([out, e])) return `\n${src}\n  should give ${J({ out, error: e })}\n  and gave    ${J({ out: g && g.out, error: ge })}`;
  }
  return true;
};
// Runs many JavaScript programs, each a function that receives print.
async function javascript(list) {
  const code = 'export default [' + list.map(s => `(print, make) => {\n${s}\n}`).join(',\n') + '];';
  const inBrowser = typeof globalThis.__yoursURL === 'string';
  const url = inBrowser ? URL.createObjectURL(new Blob([code], { type: 'text/javascript' })) : 'data:text/javascript;charset=utf-8,' + encodeURIComponent(code);
  const show = v => v === null || v === undefined ? 'nil' : Object.is(v, -0) ? '-0' : String(v);
  const make = (C, ...a) => { const o = new C(); if (o.init) o.init(...a); return o; };
  return (await import(url)).default.map(f => { const o = []; f(v => o.push(show(v)), make); return o; });
}
async function compare(n, gen) {
  const L = Array.from({ length: n }, gen), W = await javascript(L.map(p => p[1]));
  for (let i = 0; i < n; i++) {
    const g = X.run(L[i][0]); if (!g || g.error || J(g.out) !== J(W[i])) {
      const k = g && g.out ? W[i].findIndex((v, j) => v !== g.out[j]) : 0;
      return `\n${L[i][0]}\n  ${g && g.error ? 'gave the error ' + J(g.error) : `line ${k + 1} of the output should be ${W[i][k]} and is ${g && g.out && g.out[k]}`}`;
    }
  }
  return true;
}
// Random programs with blocks, loops and functions. With reuse, names repeat in inner blocks and after functions that use the outer one.
function program(reuse) {
  let id = 0, fns = 0; const scopes = [[]], lox = [], js = []; let ind = 0;
  const put = (a, b) => { lox.push('  '.repeat(ind) + a); js.push(b); };
  const visible = fun => { const seen = new Set(), o = []; for (let i = scopes.length - 1; i >= 0; i--) for (const v of scopes[i]) if (!seen.has(v.n)) { seen.add(v.n); if (!v.busy && (v.arity !== undefined) === fun) o.push(v); } return o; };
  const fresh = () => { const here = scopes[scopes.length - 1].map(v => v.n); if (reuse) { const c = ['a', 'b', 'c', 'd', 'e'].filter(n => !here.includes(n)); if (c.length) return pick(c); } return 'v' + ++id; };
  const expr = (d, not) => {
    const k = R(), V = visible(false).filter(v => v.n !== not), F = visible(true).filter(v => v.n !== not);
    if (d <= 0 || k < 0.2) { if (V.length && R() < 0.7) { const v = pick(V); return [v.n, v.j]; } const c = String(ri(0, 9)); return [c, c]; }
    if (k < 0.3 && F.length) { const f = pick(F), a = Array.from({ length: f.arity }, () => expr(d - 2, not)); return [`${f.n}(${a.map(x => x[0]).join(', ')})`, `${f.j}(${a.map(x => x[1]).join(', ')})`]; }
    const a = expr(d - 1, not), b = expr(d - 1, not), o = pick(['+', '-', '+', '-', '*']); return [`(${a[0]} ${o} ${b[0]})`, `(${a[1]} ${o} ${b[1]})`];
  };
  const cond = () => { const a = expr(1), b = expr(1), o = pick(['<', '<=', '>', '>=', '==', '!=']); return [`${a[0]} ${o} ${b[0]}`, `${a[1]} ${o === '==' ? '===' : o === '!=' ? '!==' : o} ${b[1]}`]; };
  const declare = (n, extra) => { const v = { n, j: `${n}_${++id}`, ...extra }; scopes[scopes.length - 1].push(v); return v; };
  const body = (d, n) => { ind++; for (let i = 0; i < n; i++) stmt(d - 1); ind--; };
  const block = (d, n) => { scopes.push([]); put('{', '{'); body(d, n); put('}', '}'); scopes.pop(); };
  const stmt = d => {
    const k = R(), V = visible(false);
    if (k < 0.24) { const n = fresh(), e = expr(2, n), v = declare(n); return put(`var ${n} = ${e[0]};`, `let ${v.j} = ${e[1]};`); }
    if (k < 0.42 && V.length) { const v = pick(V), e = expr(2); return put(`${v.n} = ${e[0]};`, `${v.j} = ${e[1]};`); }
    if (k < 0.62 || d <= 0) { const e = expr(3); return put(`print ${e[0]};`, `print(${e[1]});`); }
    if (k < 0.72) return block(d, ri(2, 4));
    if (k < 0.8) { const c = cond(); put(`if (${c[0]})`, `if (${c[1]})`); block(d, ri(1, 3)); if (R() < 0.5) { put('else', 'else'); block(d, ri(1, 3)); } return; }
    if (k < 0.87) { const n = 'i' + ++id, h = `${n} = 0; ${n} < ${ri(1, 3)}; ${n} = ${n} + 1)`; put('for (var ' + h, 'for (let ' + h); return block(d, ri(1, 3)); }
    if (fns < 5) {
      fns++; const n = fresh(), ps = Array.from({ length: ri(0, 2) }, (_, i) => (reuse ? ['a', 'b'] : ['p' + id, 'q' + id])[i]); const f = declare(n, { arity: ps.length, busy: true });
      scopes.push([]); const P = ps.map(p => declare(p)); const head = lox.length; put('', ''); body(d, ri(1, 3)); ind++; const e = expr(2, n); put(`return ${e[0]};`, `return ${e[1]};`); ind--; put('}', '}'); scopes.pop();
      f.busy = false; lox[head] = '  '.repeat(ind) + `fun ${n}(${ps.join(', ')}) {`; js[head] = `function ${f.j}(${P.map(p => p.j).join(', ')}) {`; return;
    }
    const e = expr(2); put(`print ${e[0]};`, `print(${e[1]});`);
  };
  for (let i = 0; i < 9; i++) stmt(3); const V = visible(false); for (const v of V) put(`print ${v.n};`, `print(${v.j});`);
  return [lox.join('\n'), js.join('\n')];
}
// Random families of classes, whose methods call each other through this and super.
function family() {
  const lox = [], js = [], C = []; const both = (a, b) => { lox.push(a); js.push(b); };
  for (let i = 0; i < ri(2, 4); i++) {
    const up = i && R() < 0.85 ? pick(C) : null, own = {}, c = { n: 'K' + i, up }, has = k => { for (let x = up; x; x = x.up) if (x.own[k]) return true; return false; };
    both(`class ${c.n}${up ? ' < ' + up.n : ''} {`, `class ${c.n}${up ? ' extends ' + up.n : ''} {`);
    if (!up || R() < 0.4) { const u = up; own.init = true; const s = u ? `super.init(x + ${i + 1}); ` : ''; both(`  init(x) { ${s}this.f = ${u ? 'this.f * 2' : 'x'}; this.g${i} = x; }`, `  init(x) { ${s}this.f = ${u ? 'this.f * 2' : 'x'}; this.g${i} = x; }`); }
    for (let k = 0; k < 4; k++) if (!up || R() < 0.5) {
      const t = [String(ri(1, 9)), 'this.f']; for (let j = 0; j < k; j++) t.push(`this.m${j}()`); if (has('m' + k)) t.push(`super.m${k}()`, `super.m${k}()`); if (k && has('m' + (k - 1))) t.push(`super.m${k - 1}()`);
      own['m' + k] = true; const e = Array.from({ length: ri(2, 3) }, () => pick(t)).join(pick([' + ', ' - '])); both(`  m${k}() { return ${e}; }`, `  m${k}() { return ${e}; }`);
    }
    both('}', '}'); c.own = own; C.push(c);
  }
  C.forEach((c, i) => {
    const x = ri(1, 9); both(`var o${i} = ${c.n}(${x});`, `const o${i} = make(${c.n}, ${x});`);
    for (let k = 0; k < 4; k++) both(`print o${i}.m${k}();`, `print(o${i}.m${k}());`);
    const k = ri(0, 3), y = ri(10, 99); both(`var t${i} = o${i}.m${k}; o${i}.f = ${y}; print t${i}();`, `const t${i} = o${i}.m${k}.bind(o${i}); o${i}.f = ${y}; print(t${i}());`);
  });
  return [lox.join('\n'), js.join('\n')];
}

if (want(1)) {
  const T = s => { const r = X.scan(s); return [r.tokens.map(t => [t.type, t.text, t.line, ...('value' in t && t.value !== undefined ? [t.value] : [])]), r.errors.map(e => e.line)]; };
  const tokens = list => () => { for (const [s, w, e = []] of list) { const g = T(s); if (J(g) !== J([w, e])) return `${J(s)}: expected ${J(w)} with errors ${J(e)}, got ${J(g[0])} with ${J(g[1])}`; } return true; };
  await check(1, 'symbols, and the longer one where two fit', tokens([['(){},.-+;*/', [...'(){},.-+;*/'].map(c => [c, c, 1]).concat([['end', '', 1]])], ['! != = == < <= > >=', ['!', '!=', '=', '==', '<', '<=', '>', '>='].map(c => [c, c, 1]).concat([['end', '', 1]])], ['===!==<==', ['==', '=', '!=', '=', '<=', '='].map(c => [c, c, 1]).concat([['end', '', 1]])]]));
  await check(1, 'numbers', tokens([['0 12 3.50 007', [['number', '0', 1, 0], ['number', '12', 1, 12], ['number', '3.50', 1, 3.5], ['number', '007', 1, 7], ['end', '', 1]]], ['12.', [['number', '12', 1, 12], ['.', '.', 1], ['end', '', 1]]], ['.5', [['.', '.', 1], ['number', '5', 1, 5], ['end', '', 1]]], ['1.2.3', [['number', '1.2', 1, 1.2], ['.', '.', 1], ['number', '3', 1, 3], ['end', '', 1]]], ['-1', [['-', '-', 1], ['number', '1', 1, 1], ['end', '', 1]]]]));
  const KW = 'and class else false for fun if nil or print return super this true var while'.split(' ');
  await check(1, 'reserved words and names', tokens([[KW.join(' '), KW.map(k => [k, k, 1]).concat([['end', '', 1]])], ['orchid _x x1 Class classes nil_ constructor', ['orchid', '_x', 'x1', 'Class', 'classes', 'nil_', 'constructor'].map(k => ['name', k, 1]).concat([['end', '', 1]])], ['1a', [['number', '1', 1, 1], ['name', 'a', 1], ['end', '', 1]]]]));
  await check(1, 'strings, comments and lines', tokens([['"a // b" // "c"\n"" x', [['string', '"a // b"', 1, 'a // b'], ['string', '""', 2, ''], ['name', 'x', 2], ['end', '', 2]]], ['"one\ntwo" y\n\n z', [['string', '"one\ntwo"', 2, 'one\ntwo'], ['name', 'y', 2], ['name', 'z', 4], ['end', '', 4]]], ['a\t/ b\r\n//', [['name', 'a', 1], ['/', '/', 1], ['name', 'b', 1], ['end', '', 2]]], ['"\\"', [['string', '"\\"', 1, '\\'], ['end', '', 1]]], ['', [['end', '', 1]]]]));
  await check(1, 'errors, and going on after them', tokens([['a @\n# b', [['name', 'a', 1], ['name', 'b', 2], ['end', '', 2]], [1, 2]], ['x "abc\nd', [['name', 'x', 1], ['end', '', 2]], [2]], ['|&', [['end', '', 1]], [1, 1]]]));
}
if (want(2)) {
  await check(2, 'precedence and grouping', cases([['print 1 - 2 - 3; print 2 + 3 * 4; print (2 + 3) * 4; print 8 / 4 / 2; print --3; print -2 * -3;', ['-4', '14', '20', '1', '3', '6']], ['print 1 < 2 == true; print !true == false; print !(1 == 1) or 2 > 1 and "yes";', ['true', 'true', 'yes']], ['print 1 + 2 == 3 and 4 >= 4;', ['true']], ['print 0.1 + 0.2; print 1 / 0; print -0; print 7 / 2;', ['0.30000000000000004', 'Infinity', '-0', '3.5']], ['var a = 1; var b = 2; a = b = 3; print a + b;', ['6']]]));
  await check(2, 'true, false and equal', cases([['if (0) print "0"; if ("") print "empty"; if (nil) print "nil"; if (false) print "false";', ['0', 'empty']], ['print nil == nil; print nil == false; print 1 == "1"; print "a" == "a"; print 0 != false;', ['true', 'false', 'false', 'true', 'true']], ['print nil or "x"; print 0 and nil; print false and 1; print "a" or b; print !nil; print !0;', ['x', 'nil', 'false', 'a', 'true', 'false']], ['var n = 0; fun f() { n = n + 1; return true; } f() or f(); false and f(); print n;', ['1']]]));
  await check(2, 'if, while and for', cases([['if (true) if (false) print "a"; else print "b";', ['b']], ['for (var i = 0; i < 3; i = i + 1) print i;', ['0', '1', '2']], ['var i = 5; for (; i > 3;) i = i - 1; print i; var s = 0; for (i = 0; i < 4; i = i + 1) { s = s + i; } print s; print i;', ['3', '6', '4']], ['fun f() { for (;;) { var i = "x"; return i; } } print f();', ['x']], ['var i = 0; while (i < 2) { print i; i = i + 1; }', ['0', '1']], ['fun f(n) { while (true) { if (n > 3) { { return n; } } n = n + 1; } } print f(0);', ['4']]]));
  await check(2, 'functions that keep their variables', cases([['fun fib(n) { if (n < 2) return n; return fib(n - 1) + fib(n - 2); } print fib(15);', ['610']], ['fun make() { var i = 0; fun next() { i = i + 1; return i; } return next; } var a = make(); var b = make(); a(); a(); print a(); print b();', ['3', '1']], ['fun f() {} print f(); print f; fun g() { return; } print g(); print clock() > 0;', ['nil', '<fn f>', 'nil', 'true']], ['fun add(a) { fun inner(b) { return a + b; } return inner; } print add(1)(2); print add("x")("y");', ['3', 'xy']], ['var x = "global"; fun f(x) { x = x + "!"; return x; } print f("p"); print x;', ['p!', 'global']], ['fun even(n) { if (n == 0) return true; return odd(n - 1); } fun odd(n) { if (n == 0) return false; return even(n - 1); } print even(7);', ['false']]]));
  await check(2, 'errors while running', cases([['print "before";\nprint 1 +\n "a";\nprint "after";', ['before'], ['running', 2]], ['print -"a";', [], ['running', 1]], ['print 1;\n\nx = 2;', ['1'], ['running', 3]], ['print y;', [], ['running', 1]], ['print "a" < "b";', [], ['running', 1]], ['fun f(a, b) {}\nf(1,\n 2,\n 3);', [], ['running', 4]], ['"text"();', [], ['running', 1]], ['fun f(a) {}\nf();', [], ['running', 2]], ['print nil + 1;', [], ['running', 1]], ['print !1 * 2;', [], ['running', 1]], ['if (false) print unknown; print "fine";', ['fine']]]));
  await check(2, 'refused before anything runs', cases([['print 1;\nprint ;', [], ['before', 2]], ['var a = 1\nprint a;', [], ['before', 2]], ['var a; var b;\na + b\n = 1;', [], ['before', 3]], ['a + b =\n 1;', [], ['before', 1]], ['(a) = 3;', [], ['before', 1]], ['{ print 1;', [], ['before', 1]], ['print "a;', [], ['before', 1]], ['print 1; @', [], ['before', 1]], ['if (true) var a = 1;', [], ['before', 1]], ['fun f( { }', [], ['before', 1]], ['for (var i = 0; i < 3) print i;', [], ['before', 1]], ['print 1 +;', [], ['before', 1]]]));
  await check(2, 'random programs agree with JavaScript', () => compare(150, () => program(false)));
}
if (want(3)) {
  await check(3, 'a function keeps meaning the same variable', cases([['var a = "global"; { fun show() { print a; } show(); var a = "block"; show(); print a; }', ['global', 'global', 'block']], ['var a = 1; { fun set() { a = 2; } var a = 10; set(); print a; } print a;', ['10', '2']], ['{ var a = 1; { fun f() { return a; } var a = 2; print f() + a; } }', ['3']], ['{ var i = 1; fun f() { if (i < 3) { i = i + 1; return f(); } return i; } print f(); }', ['3']], ['fun f() { return g(); } fun g() { return "later"; } print f();', ['later']]]));
  await check(3, 'names that may not be used', cases([['print 1; { var a = 1; var a = 2; }', [], ['before', 1]], ['fun f(a) {\n var a = 1; }', [], ['before', 2]], ['fun f(a,\n a) {}', [], ['before', 2]], ['var a = 1; {\n var a = a; }', [], ['before', 2]], ['var a = 1; var a = a + 1; print a;', ['2']], ['{ var a = 1; { var a = 2; print a; } print a; }', ['2', '1']], ['{ fun f() {} fun f() {} }', [], ['before', 1]], ['var a = 1; { fun g() { return a; } var b = a; print b + g(); }', ['2']]]));
  await check(3, 'return belongs in a function', cases([['print 1;\nreturn 2;', [], ['before', 2]], ['{ if (false) return; }', [], ['before', 1]], ['fun f() { fun g() { return 1; } return g() + 1; } print f();', ['2']]]));
  await check(3, 'random programs with repeated names agree with JavaScript', () => compare(300, () => program(true)));
}
if (want(4)) {
  await check(4, 'objects, fields and methods', cases([['class A { hi(n) { return "hi " + n; } } print A; var a = A(); print a; print a.hi("x"); a.f = 3; a.f = a.f + 1; print a.f; print a.hi;', ['A', 'A instance', 'hi x', '4', '<fn hi>']], ['class P { init(x) { this.x = x; } get() { return this.x; } } var p = P(1); var q = P(2); var g = p.get; p.x = 9; print g(); print q.get();', ['9', '2']], ['class A { m() { return "method"; } } var a = A(); fun f() { return "field"; } a.m = f; print a.m(); print A().m();', ['field', 'method']], ['class A { m() { fun inner() { return this.v; } return inner; } } var a = A(); a.v = 7; print a.m()();', ['7']], ['class A {} var a = A(); a.b = A(); a.b.c = 5; print a.b.c; print a == a; print A() == A();', ['5', 'true', 'false']]]));
  await check(4, 'init', cases([['class A { init(a, b) { this.s = a + b; } } print A(1, 2).s;', ['3']], ['class A { init() { this.n = 1; return; this.n = 2; } } var a = A(); print a.n; print a.init() == a;', ['1', 'true']], ['class A { init(n) { this.n = n; } } var a = A(1); var b = a.init(5); print a.n; print b == a;', ['5', 'true']], ['class A { init(a) {} }\nA();', [], ['running', 2]], ['class A {}\nA(1);', [], ['running', 2]], ['class A { init(n) { if (n > 0) { this.k = n; return; } this.k = 0; } } class B < A {} print B(3).k; print B(-1).k;', ['3', '0']]]));
  await check(4, 'inheritance and super', cases([['class A { m() { return "A"; } } class B < A {} print B().m();', ['A']], ['class A { m() { return "A"; } } class B < A { m() { return "B"; } t() { return super.m(); } } class C < B {} print C().t(); print C().m();', ['A', 'B']], ['class A { name() { return "A"; } who() { return this.name(); } } class B < A { name() { return "B"; } old() { return super.who(); } } print B().old();', ['B']], ['class A { m() { return this.v; } } class B < A { m() { return "B"; } get() { var f = super.m; return f; } } var b = B(); b.v = 4; print b.get()();', ['4']], ['class A { init(x) { this.x = x; } } class B < A { init(x, y) { super.init(x); this.y = y; } } var b = B(1, 2); print b.x + b.y;', ['3']]]));
  await check(4, 'errors with classes', cases([['print this;', [], ['before', 1]], ['class A { m() { return this; } }\nprint this;', [], ['before', 2]], ['fun f() { this.x = 1; }', [], ['before', 1]], ['class A {\n m() { super.m(); } }', [], ['before', 2]], ['class A < A {}', [], ['before', 1]], ['class A { init() {\n return 1; } }', [], ['before', 2]], ['class A { m() { fun init() { return 1; } return init(); } } print A().m();', ['1']], ['print "x";\nvar N = 1; class A < N {}', ['x'], ['running', 2]], ['class A {} var a = A();\nprint a.missing;', [], ['running', 2]], ['var n = 1;\nn.f = 2;', [], ['running', 2]], ['class A {} class B < A { m() {\n super.none(); } }\nB().m();', [], ['running', 2]], ['fun f() {} print f.x;', [], ['running', 1]]]));
  await check(4, 'random families of classes agree with JavaScript', () => compare(300, family));
}
const n = results.filter(r => r.ok).length; for (const p of [...new Set(results.map(r => r.p))]) { const q = results.filter(r => r.p === p); console.log(`part ${p}: ${q.filter(r => r.ok).length} pass, ${q.filter(r => !r.ok).length} fail`); }
if (n === results.length) console.log('All checks pass.'); process.exitCode = n === results.length ? 0 : 1;
