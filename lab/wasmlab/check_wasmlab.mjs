// Checker for wasmlab. Put it next to wasmlab.mjs and run:
//   node check_wasmlab.mjs 1          (or 2, 3, or all)
//   node check_wasmlab.mjs all --seed 12345   (repeat a run exactly)
// Needs Node 18 or later. Your bytes are given to a real WebAssembly engine, and random programs are compared with an interpreter.
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

const X = await import(pathToFileURL(resolve(process.env.WL_PATH || './wasmlab.mjs')).href);
const args = process.argv.slice(2), part = args.find(a => /^(\d|all)$/.test(a)) || 'all';
const si = args.indexOf('--seed'), SEED = si >= 0 ? +args[si + 1] : (Date.now() % 2147483647);
console.log(`seed ${SEED}`);
let sd = SEED >>> 0; const R = () => { sd = sd + 0x6D2B79F5 | 0; let t = Math.imul(sd ^ sd >>> 15, 1 | sd); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const ri = (a, b) => a + Math.floor(R() * (b - a + 1)), pick = a => a[ri(0, a.length - 1)], J = JSON.stringify;
const results = [];
function check(p, name, fn) {
  let ok = false, why = '';
  try { const r = fn(); ok = r === true; if (typeof r === 'string') why = r; } catch (e) { why = (e && e.message) || String(e); }
  results.push({ p, ok }); console.log(`${ok ? 'pass' : 'FAIL'}  [${p}] ${name}${!ok && why ? '  -- ' + why.slice(0, 300) : ''}`);
}
const want = p => part === 'all' || part === String(p);
const hex = b => [...b].map(x => x.toString(16).padStart(2, '0')).join(' ');
const load = bytes => { if (!(bytes instanceof Uint8Array)) throw new Error('expected a Uint8Array'); return new WebAssembly.Instance(new WebAssembly.Module(bytes)).exports; };
const MIN = -2147483648, MAX = 2147483647;

// The meaning of the language, to compare with. TRAP stands for a run that stops.
const TRAP = 'trap';
function interpret(prog, name, argv) {
  const F = new Map(prog.map(f => [f.name, f])); let fuel = 60000;
  const call = (n, a) => {
    const f = F.get(n), scopes = [new Map(f.params.map((p, i) => [p, a[i]]))];
    const find = v => { for (let k = scopes.length - 1; k >= 0; k--) if (scopes[k].has(v)) return scopes[k]; throw new Error('no ' + v); };
    const ex = e => {
      switch (e[0]) {
        case 'num': return e[1]; case 'var': return find(e[1]).get(e[1]); case 'neg': return -ex(e[1]) | 0;
        case 'call': return call(e[1], e[2].map(ex));
        default: { const p = ex(e[2]), q = ex(e[3]); return arith(e[1], p, q); }
      }
    };
    const run = b => { for (const s of b) { const r = st(s); if (r) return r; } };
    const block = b => { scopes.push(new Map()); const r = run(b); scopes.pop(); return r; };
    const st = s => {
      if (--fuel < 0) throw TRAP;
      switch (s[0]) {
        case 'let': { const v = ex(s[2]); scopes[scopes.length - 1].set(s[1], v); return; }
        case 'set': { const v = ex(s[2]); find(s[1]).set(s[1], v); return; }
        case 'if': return block(ex(s[1]) !== 0 ? s[2] : s[3]);
        case 'while': while (ex(s[1]) !== 0) { if (--fuel < 0) throw TRAP; const r = block(s[2]); if (r) return r; } return;
        case 'return': return [ex(s[1])];
      }
    };
    const r = run(f.body); return r ? r[0] : 0;
  };
  try { return call(name, argv); } catch (e) { if (e === TRAP) return TRAP; throw e; }
}
function arith(o, p, q) {
  switch (o) {
    case '+': return p + q | 0; case '-': return p - q | 0; case '*': return Math.imul(p, q);
    case '<': return +(p < q); case '==': return +(p === q);
    case '/': if (q === 0 || (p === MIN && q === -1)) throw TRAP; return p / q | 0;
  }
}
const runWasm = (exp, name, argv) => { try { return exp[name](...argv); } catch (e) { if (e instanceof WebAssembly.RuntimeError) return TRAP; throw e; } };
const constant = () => pick([0, 1, -1, 2, 7, 63, 64, -64, -65, 127, 128, 8191, 8192, MIN, MAX, ri(-100, 100), ri(MIN, MAX)]);

// Random programs that always end: every while counts down a variable that nothing else changes.
function randomProgram() {
  const n = ri(1, 3), sig = Array.from({ length: n }, (_, i) => ({ name: 'f' + i, arity: ri(0, 3) }));
  let id = 0;
  return sig.map((g, gi) => {
    const params = Array.from({ length: g.arity }, (_, i) => 'p' + i);
    const expr = (vars, d) => {
      const k = R();
      if (d <= 0 || k < 0.2) return vars.length && R() < 0.65 ? ['var', pick(vars)] : ['num', constant()];
      if (k < 0.28) return ['neg', expr(vars, d - 1)];
      if (k < 0.4 && gi > 0) { const h = sig[ri(0, gi - 1)]; return ['call', h.name, Array.from({ length: h.arity }, () => expr(vars, d - 2))]; }
      const op = pick(['+', '-', '*', '<', '==', '+', '-', '/']);
      return ['bin', op, expr(vars, d - 1), op === '/' && R() < 0.8 ? ['num', ri(1, 9)] : expr(vars, d - 1)];
    };
    // vars: readable names; free: names that may be set; here: names declared in this block
    const block = (vars, free, d, here = new Set()) => {
      const out = []; vars = [...vars]; free = [...free];
      for (let i = ri(1, 4); i > 0; i--) {
        const k = R();
        if (k < 0.3) { let v = R() < 0.4 && vars.length ? pick(vars) : 'v' + id++; if (here.has(v) || /^c/.test(v)) v = 'v' + id++; out.push(['let', v, expr(vars, 2)]); here.add(v); if (!vars.includes(v)) vars.push(v); if (!free.includes(v)) free.push(v); }
        else if (k < 0.55 && free.length) out.push(['set', pick(free), expr(vars, 3)]);
        else if (k < 0.75 && d > 0) out.push(['if', expr(vars, 2), block(vars, free, d - 1), R() < 0.6 ? block(vars, free, d - 1) : []]);
        else if (k < 0.92 && d > 0) { const c = 'c' + id++; out.push(['let', c, ['num', ri(0, 5)]]); const b = block([...vars, c], free, d - 1); out.push(['while', ['bin', '<', ['num', 0], ['var', c]], [['set', c, ['bin', '-', ['var', c], ['num', 1]]], ...b]]); vars.push(c); }
        else if (R() < 0.4) out.push(['return', expr(vars, 2)]);
      }
      return out;
    };
    const body = block(params, params, 2, new Set(params));
    if (R() < 0.8) body.push(['return', expr(params, 3)]);
    return { name: g.name, params, body };
  });
}
const same = (prog, bytes, runs = 4) => {
  const exp = load(bytes);
  for (const f of prog) for (let i = 0; i < runs; i++) {
    const a = f.params.map(constant), w = interpret(prog, f.name, a); if (w === TRAP && i > 1) continue;
    const g = runWasm(exp, f.name, a);
    if (g !== w) return `${f.name}(${a.join(', ')}) gave ${g} and should give ${w}, in ${J(prog)}`;
  }
  return true;
};
const one = (body, params = []) => [{ name: 'main', params, body }];

if (want(1)) {
  check(1, 'unsigned numbers, as short as possible', () => {
    const cases = [[0, '00'], [127, '7f'], [128, '80 01'], [300, 'ac 02'], [16383, 'ff 7f'], [16384, '80 80 01'], [624485, 'e5 8e 26'], [4294967295, 'ff ff ff ff 0f']];
    for (const [n, w] of cases) { const g = hex(X.uleb(n)); if (g !== w) return `uleb(${n}) is [${g}] and should be [${w}]`; } return true;
  });
  check(1, 'signed numbers: the top bit of the last byte is the sign', () => {
    const cases = [[0, '00'], [63, '3f'], [64, 'c0 00'], [-1, '7f'], [-64, '40'], [-65, 'bf 7f'], [128, '80 01'], [-128, '80 7f'], [-123456, 'c0 bb 78'], [MAX, 'ff ff ff ff 07'], [MIN, '80 80 80 80 78']];
    for (const [n, w] of cases) { const g = hex(X.sleb(n)); if (g !== w) return `sleb(${n}) is [${g}] and should be [${w}]`; } return true;
  });
  check(1, 'a module that the engine accepts, with several functions', () => {
    const c = ri(65, 100000), k = [];
    let v = c; for (; ;) { const b = v & 127; v >>= 7; if (v === 0 && !(b & 64)) { k.push(b); break; } k.push(b | 128); }
    const E = load(X.emitModule([{ name: 'c', params: 0, locals: 0, code: [0x41, ...k] }, { name: 'sub', params: 2, locals: 0, code: [0x20, 0, 0x20, 1, 0x6b] }, { name: 'été', params: 1, locals: 2, code: [0x20, 0, 0x21, 2, 0x20, 2, 0x20, 1, 0x6a] }]));
    if (E.c() !== c) return `c() gave ${E.c()} and should give ${c}`;
    if (E.sub(9, 4) !== 5) return `sub(9, 4) gave ${E.sub(9, 4)}`; if (E.sub.length !== 2) return 'sub should take 2 parameters';
    return E['été'] && E['été'](7) === 7 || 'a function whose name isn’t ASCII is missing or wrong';
  });
  check(1, 'lengths above 127: long code and many functions', () => {
    const E = load(X.emitModule(Array.from({ length: 150 }, (_, i) => ({ name: 'f' + i, params: i % 4, locals: i === 7 ? 200 : 0, code: [0x41, 0, ...Array.from({ length: i }, () => [0x41, 1, 0x6a]).flat()] }))));
    for (const i of [0, 7, 42, 128, 149]) if (E['f' + i](0, 0, 0) !== i) return `f${i}() gave ${E['f' + i](0, 0, 0)}`;
    const P = load(X.emitModule([{ name: 'last', params: 200, locals: 0, code: [0x20, 0xc7, 0x01] }])); const a = Array.from({ length: 200 }, (_, i) => i * 3); return P.last(...a) === 597 || 'a function with 200 parameters is wrong';
  });
}
if (want(2)) {
  check(2, 'expressions: order of operands, wrapping, division', () => {
    const e = [[['bin', '-', ['num', 5], ['num', 3]], 2], [['bin', '*', ['num', 65536], ['num', 65536]], 0], [['bin', '+', ['num', MAX], ['num', 1]], MIN], [['bin', '/', ['num', -7], ['num', 2]], -3], [['neg', ['num', MIN]], MIN], [['bin', '<', ['num', -1], ['num', 1]], 1], [['bin', '==', ['num', 4], ['num', 4]], 1]];
    for (const [x, w] of e) { const g = load(X.compile(one([['return', x]]))).main(); if (g !== w) return `${J(x)} gave ${g} and should give ${w}`; }
    return runWasm(load(X.compile(one([['return', ['bin', '/', ['num', 1], ['num', 0]]]]))), 'main', []) === TRAP || 'dividing by 0 should trap';
  });
  check(2, 'a loop, and a function that reaches its end', () => {
    const p = [{ name: 'sum', params: ['n'], body: [['let', 's', ['num', 0]], ['while', ['bin', '<', ['num', 0], ['var', 'n']], [['set', 's', ['bin', '+', ['var', 's'], ['var', 'n']]], ['set', 'n', ['bin', '-', ['var', 'n'], ['num', 1]]]]], ['return', ['var', 's']]] }, { name: 'nothing', params: [], body: [['let', 'a', ['num', 9]]] }];
    const E = load(X.compile(p)); if (E.sum(100) !== 5050) return `sum(100) gave ${E.sum(100)}`; if (E.sum(0) !== 0) return `sum(0) gave ${E.sum(0)}`; return E.nothing() === 0 || `nothing() gave ${E.nothing()} and should give 0`;
  });
  check(2, 'blocks: an inner let hides the outer one, then ends', () => {
    const p = one([['let', 'x', ['num', 1]], ['if', ['num', 1], [['let', 'x', ['bin', '+', ['var', 'x'], ['num', 10]]], ['set', 'x', ['bin', '*', ['var', 'x'], ['num', 2]]], ['if', ['bin', '==', ['var', 'x'], ['num', 22]], [], [['return', ['num', -1]]]]], []], ['return', ['var', 'x']]]);
    const g = load(X.compile(p)).main(); return g === 1 || `gave ${g} and should give 1`;
  });
  check(2, 'recursion, and calling a function defined later', () => {
    const v = n => ['var', n], sub = (a, k) => ['bin', '-', v(a), ['num', k]];
    const p = [{ name: 'even', params: ['n'], body: [['if', ['bin', '==', v('n'), ['num', 0]], [['return', ['num', 1]]], []], ['return', ['call', 'odd', [sub('n', 1)]]]] }, { name: 'odd', params: ['n'], body: [['if', v('n'), [['return', ['call', 'even', [sub('n', 1)]]]], []]] }, { name: 'fib', params: ['n'], body: [['if', ['bin', '<', v('n'), ['num', 2]], [['return', v('n')]], []], ['return', ['bin', '+', ['call', 'fib', [sub('n', 1)]], ['call', 'fib', [sub('n', 2)]]]]] }];
    const E = load(X.compile(p)); if (E.fib(20) !== 6765) return `fib(20) gave ${E.fib(20)}`; return E.even(10) === 1 && E.even(7) === 0 && E.odd(7) === 1 || 'even and odd are wrong';
  });
  check(2, 'mistakes are found while compiling, with the name', () => {
    const bad = [['no variable', 'zz', one([['return', ['var', 'zz']]])], ['set without let', 'zz', one([['set', 'zz', ['num', 1]]])], ['used after its block', 'inner', one([['if', ['num', 1], [['let', 'inner', ['num', 1]]], []], ['return', ['var', 'inner']]])], ['used in its own let', 'me', one([['let', 'me', ['var', 'me']]])], ['no function', 'gg', one([['return', ['call', 'gg', []]]])], ['too few arguments', 'ff', [{ name: 'ff', params: ['a'], body: [] }, ...one([['return', ['call', 'ff', []]]])]], ['declared twice', 'dd', one([['let', 'dd', ['num', 1]], ['let', 'dd', ['num', 2]]])], ['a parameter declared again', 'pp', one([['let', 'pp', ['num', 1]]], ['pp'])]];
    for (const [what, name, p] of bad) { let m = null; try { X.compile(p); } catch (e) { m = e.message; } if (m === null) return `${what}: compiled without an error`; if (!m.includes(name)) return `${what}: the message "${m}" doesn't name ${name}`; } return true;
  });
  check(2, '400 random programs agree with an interpreter', () => { for (let i = 0; i < 400; i++) { const p = randomProgram(), r = same(p, X.compile(p)); if (r !== true) return r; } return true; });
}
if (want(3)) {
  const reducible = e => e[0] === 'neg' ? e[1][0] === 'num' || reducible(e[1]) : e[0] === 'call' ? e[2].some(reducible) : e[0] === 'bin' ? (e[2][0] === 'num' && e[3][0] === 'num' && !(e[1] === '/' && (e[3][1] === 0 || (e[2][1] === MIN && e[3][1] === -1)))) || reducible(e[2]) || reducible(e[3]) : false;
  const rand = d => { const k = R(); if (d <= 0 || k < 0.15) return R() < 0.75 ? ['num', constant()] : ['var', pick(['a', 'b'])]; if (k < 0.25) return ['neg', rand(d - 1)]; if (k < 0.33) return ['call', 'f', [rand(d - 1)]]; return ['bin', pick(['+', '-', '*', '/', '<', '==']), rand(d - 1), rand(d - 1)]; };
  // Records calls, so that a removed or reordered one shows.
  const evalLog = (e, env) => { const log = [], ex = e => { switch (e[0]) { case 'num': return e[1]; case 'var': return env[e[1]]; case 'neg': return -ex(e[1]) | 0; case 'call': { const a = e[2].map(ex); log.push(a); return Math.imul(a[0], 3) + 1 | 0; } default: { const p = ex(e[2]), q = ex(e[3]); return arith(e[1], p, q); } } }; let r; try { r = ex(e); } catch (x) { if (x !== TRAP) throw x; r = TRAP; } return J([r, log]); };
  check(3, 'constants are computed, with 32-bit results', () => {
    const c = [[['bin', '*', ['num', 100000], ['num', 100000]], 1410065408], [['bin', '+', ['num', MAX], ['num', 1]], MIN], [['bin', '/', ['num', -7], ['num', 2]], -3], [['neg', ['num', MIN]], MIN], [['bin', '-', ['neg', ['num', 3]], ['bin', '*', ['num', 2], ['num', 4]]], -11]];
    for (const [e, w] of c) { const g = X.fold(e); if (J(g) !== J(['num', w])) return `${J(e)} became ${J(g)} and should be ["num",${w}]`; } return true;
  });
  check(3, 'nothing foldable is left, and the argument is unchanged', () => { for (let i = 0; i < 500; i++) { const e = rand(4), b = J(e), g = X.fold(e); if (J(e) !== b) return 'fold changed its argument'; if (reducible(g)) return `${b} became ${J(g)}, which can still be folded`; } return true; });
  check(3, 'the same value, the same calls, the same traps', () => { for (let i = 0; i < 2000; i++) { const e = rand(4), env = { a: constant(), b: constant() }, f = X.fold(e), w = evalLog(e, env), g = evalLog(f, env); if (reducible(f)) return 'not folded yet: ' + J(f); if (w !== g) return `${J(e)} with ${J(env)}: value and calls were ${w} and are now ${g}`; } return true; });
}
const n = results.filter(r => r.ok).length; for (const p of [...new Set(results.map(r => r.p))]) { const q = results.filter(r => r.p === p); console.log(`part ${p}: ${q.filter(r => r.ok).length} pass, ${q.filter(r => !r.ok).length} fail`); }
if (n === results.length) console.log('All checks pass.'); process.exitCode = n === results.length ? 0 : 1;
