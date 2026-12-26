// Shows a case of the renderer one step at a time, and adds what is in craft.js: goal, links, experiments, homework, mastery.
// The case itself is built by lab.js (cases 2 to 35) or stands in index.html (case 1). This file only groups its nodes and
// hides those that don't belong to the current step, so the learner's code, traces and checks stay exactly as they were.
{
const { el, $ } = RB, KEY = 'relight-steps';
let S = { at: {}, seen: {}, done: {}, text: {}, one: 0, last: 0 };
try { S = { ...S, ...JSON.parse(localStorage.getItem(KEY) || '{}') } } catch {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)) } catch {} };
const title = n => n === 1 ? 'Screen coordinates and aspect ratio' : RB.caseBy(n).t;
const rec = n => n === 1 ? RB.case1() : RB.caseRec(n), passed = n => !!rec(n).passed;
const ANS = { 1: 4 }, count = n => ANS[n] || RB.caseBy(n).ask.length;
const DAYS = [1, 3, 7, 14, 30];

// The six things that make a case mastered. Each is [text, done?].
function mastery(n) {
  const c = CRAFT.C[n], r = rec(n), t = k => (S.text[n + k] || '').trim(), days = DAYS.filter(d => S.done[n + ':d' + d]).length;
  return [
    ['Every check passes.', passed(n)],
    ['You answered the review questions.', (r.ans || []).filter(a => String(a || '').trim().length > 20).length >= count(n)],
    ['You wrote down what each experiment would do before you ran it.', c.tryit.every((_, i) => t(':t' + i))],
    ['The homework is done.', c.home.every((_, i) => S.done[n + ':h' + i])],
    ['You can answer the interviewer’s question.', t(':iq').length > 60],
    ['You rebuilt it from a blank page on at least three of the five days.', days >= 3]
  ];
}
const mastered = n => mastery(n).every(m => m[1]);

const area = (k, rows, label, after) => { const t = el('textarea', { className: 'n', rows, value: S.text[k] || '', ariaLabel: label, placeholder: label }); t.oninput = () => { S.text[k] = t.value; save(); after?.() }; return t };
const tick = (k, text, after) => { const c = el('input', { type: 'checkbox', checked: !!S.done[k] }), l = el('label', { className: 'tick' }, c, el('span', { textContent: text })); c.onchange = () => { if (c.checked) S.done[k] = Date.now(); else delete S.done[k]; save(); after?.() }; return l };
const ext = ([u, t, w]) => el('li', {}, el('a', { href: u, textContent: t, target: '_blank', rel: 'noopener' }), ': ' + w + '.');
const lesson = (n, [id, k, why]) => { const p = RPATH.find(id), st = RPATH.steps(id).find(s => s.key === k); return el('li', {}, el('a', { href: '#res-' + id, textContent: `${why[0].toUpperCase()}${why.slice(1)}`, onclick() { RB.visit = { id, key: k, from: n } } }), el('span', { className: 'src', textContent: ` ${p ? 'project ' + p.n + ', ' + p.name : 'module ' + id}, “${st.title}”` })) };
const div = (cls, ...k) => el('div', { className: cls }, ...k.filter(Boolean));

function goalPart(n) {
  const c = CRAFT.C[n], pi = CRAFT.partOf(n), p = CRAFT.PARTS[pi], need = (n === 1 ? [] : RB.caseBy(n).needs || []);
  const open = need.filter(k => !passed(k)), fns = n === 1 ? ['cellToScreen'] : [...RB.caseBy(n).stub.matchAll(/^function (\w+)/gm)].map(m => m[1]);
  return div('cs-goal', n === p.from ? div('next mine', el('p', { className: 'part', textContent: `Part ${pi + 1} of ${CRAFT.PARTS.length} begins: cases ${p.from} to ${p.to}` }), el('h3', { textContent: p.t }), el('p', { textContent: p.goal }), el('p', { className: 'src', textContent: p.why })) : null,
    el('p', {}, el('b', { textContent: 'The goal. ' }), c.goal),
    CRAFT.DEMO[n] ? el('p', {}, el('b', { textContent: 'See it first. ' }), 'In the ', el('a', { href: '#lamp', textContent: 'demo' }), `: ${CRAFT.DEMO[n]}.`) : null,
    el('p', {}, el('b', { textContent: 'What you write. ' }), ...fns.flatMap((f, i) => [i ? ', ' : '', el('code', { textContent: f })]), '.'),
    need.length ? el('p', {}, el('b', { textContent: 'It uses your own code from. ' }), ...need.flatMap((k, i) => [i ? ', ' : '', el('a', { href: '#case-' + k, textContent: 'case ' + k }), passed(k) ? ' (solved)' : '']), open.length ? '. You can read on now. To run it, solve those first.' : '.') : null,
    c.first.length ? el('h3', { textContent: 'If one of these is new to you, read it first' }) : null, c.first.length ? el('ul', { className: 'cs-first' }, ...c.first.map(f => lesson(n, f))) : null,
    el('h3', { textContent: 'What it is about' }));
}
const linkPart = n => div('', el('h3', { textContent: 'On the web' }), el('ul', { className: 'cs-links' }, ...CRAFT.C[n].links.map(ext)), el('p', { className: 'src', textContent: 'You don’t need any of these to go on. Choose one if you want to see the same thing explained by somebody else.' }));

// Experiments run on a copy of the learner's own solution.
function tryPart(n) {
  const c = CRAFT.C[n], cards = c.tryit.map(([d, q, a], i) => div('cs-try', el('h3', { textContent: `Experiment ${i + 1}` }), el('p', {}, d, ' ', el('b', { textContent: q })), area(n + ':t' + i, 2, 'What I expect'), el('details', {}, el('summary', { textContent: 'What happens' }), el('p', { textContent: a }))));
  const own = RB.caseCode(n), lab = div('cs-lab');
  if (!own) lab.append(el('p', { className: 'src', textContent: 'The experiments use your own solution, so solve the case first. You can already write down what you expect.' }));
  else {
    const ed = el('textarea', { className: 'ed', rows: 16, value: own, spellcheck: false, autocapitalize: 'off', autocomplete: 'off', ariaLabel: 'A copy of your code' }), out = el('p', { className: 'src', role: 'status' }), err = el('p', { className: 'err' }), list = el('ul', { className: 'checks' }), pics = div('cs-pics'), fig = (cap, f) => { const cv = el('canvas', { className: 'pic' }), x = el('figure', {}, cv, el('figcaption', { className: 'src', textContent: cap })); pics.append(x); f(cv) };
    const run = el('button', { className: 'go', textContent: 'Run the copy' }), reset = el('button', { textContent: 'Start again from my solution', onclick() { ed.value = own; out.textContent = '' } });
    run.onclick = async () => {
      run.disabled = true; err.textContent = out.textContent = ''; list.replaceChildren(); pics.replaceChildren();
      const [mine, now] = [await RB.tryCase(n, own), await RB.tryCase(n, ed.value)]; run.disabled = false;
      if (now.e) { err.textContent = now.e; return }
      const bad = now.t.filter(t => !t[1]);
      out.textContent = bad.length ? `${bad.length} of ${now.t.length} checks notice the change:` : `All ${now.t.length} checks still pass.`;
      list.append(...bad.map(t => el('li', { className: 'no', textContent: t[0] })));
      if (mine.draw && now.draw) { fig('Your solution', mine.draw); fig('The changed copy', now.draw) }
    };
    lab.append(el('h3', { textContent: 'Your code, as a copy' }), el('p', { textContent: 'Change it as you like. Your solution stays as it is.' }), ed, div('row', run, reset), out, err, list, pics,
      el('p', { className: 'src' }, 'You can add a check of your own: write a function ', el('code', { textContent: 'myCheck()' }), ' that returns true or false below the rest. It runs with the others.'));
  }
  return div('', el('p', { textContent: 'Write down what you expect, then change your code and look. If the result surprises you, that is worth more than a right guess.' }), ...cards, lab);
}
const homePart = n => div('', el('p', { textContent: 'Do these away from the page, in your own files. Tick what is done, and note what you found.' }), ...CRAFT.C[n].home.map((h, i) => tick(n + ':h' + i, h)), area(n + ':hn', 4, 'What I found: numbers, a link to the commit, what went wrong'));
function masterPart(n) {
  const c = CRAFT.C[n], ul = el('ul', { className: 'cs-mast' }), head = el('p', {}), paint = () => { const m = mastery(n), k = m.filter(x => x[1]).length; head.textContent = k === m.length ? 'This case is mastered.' : `${k} of ${m.length} done. You can go on to the next case at any time and come back for the rest.`; ul.replaceChildren(...m.map(([t, ok]) => el('li', { className: ok ? 'ok' : '', textContent: (ok ? '✓ ' : '· ') + t }))) };
  const from = passed(n), days = div('', ...DAYS.map(d => tick(n + ':d' + d, `Day ${d}${from ? ', ' + RB.day(rec(n).passed, d) : ''}: written again from a blank page, without notes`, paint)));
  const ans = area(n + ':iq', 5, 'Say it aloud first, then write down the main points', paint);
  paint();
  return { top: div('', el('p', { textContent: 'You have mastered a case when all six of these are true.' }), ul, head,
      el('h3', { textContent: 'An interviewer asks' }), el('p', {}, el('b', { textContent: `“${c.iq[0]}”` })), ans, el('details', {}, el('summary', { textContent: 'One good answer' }), el('p', { textContent: c.iq[1] }))),
    end: div('', from ? days : null, el('p', {}, el('a', { href: '#reflex', textContent: 'Write a function from memory' }), ' has a blank editor with the checks.')), paint };
}
function endPart(pi) {
  const p = CRAFT.PARTS[pi], nx = CRAFT.PARTS[pi + 1];
  return div('', el('p', { textContent: p.goal }), el('h3', { textContent: 'Build it together' }), el('p', { textContent: p.build }), div('row', el('button', { textContent: 'Open the workshop', onclick() { RB.go('workshop') } })),
    tick('p' + pi + ':b', 'It runs, and I can explain every line of it.'), el('h3', { textContent: 'Show it' }), el('p', { textContent: p.show }), tick('p' + pi + ':s', 'It is online.'),
    el('h3', { textContent: 'An interviewer asks' }), el('p', {}, el('b', { textContent: `“${p.ask}”` })), area('p' + pi + ':q', 6, 'Record two minutes of yourself, then write down what was missing'),
    nx ? el('p', { className: 'src', textContent: `Next is part ${pi + 2}, ${nx.t}: ${nx.goal}` }) : el('p', { textContent: 'That is the whole renderer. The C++ part builds the same engine for Windows Terminal.' }));
}

let head, foot, made = [], solvedNow = null;
document.addEventListener('relight-solved', () => { if (/^#case-/.test(location.hash) && foot?.isConnected) solvedNow?.() });
function clear() { head?.remove(); foot?.remove(); made.forEach(m => m.remove()); made = []; head = foot = null; document.querySelectorAll('.cs-off').forEach(e => e.classList.remove('cs-off')) }

function open(n) {
  clear(); if (!CRAFT.C[n]) return;
  const cx = $('cx'), roots = n === 1 ? ['case', 'notes', 'paper', 'code'].map($) : [...cx.querySelectorAll('section.band')], ins = roots.map(r => r.querySelector('.in')), G = new Map(), kind = {}, name = {};
  const put = (k, node, t, kd) => { if (!G.has(k)) { G.set(k, []); name[k] = t; kind[k] = kd } G.get(k).push(node); return node };
  const add = (k, node, where, before, t, kd) => { made.push(node); before ? where.insertBefore(node, before) : where.append(node); return put(k, node, t, kd) };
  // 1. The lesson: everything up to the first section belongs to the goal, then one step for each section.
  const L = ins[0], k0 = [...L.children]; let cur = 'o', i = 0;
  const walk = kids => { for (const e of kids) {
    if (e.classList.contains('body')) { put('body', e); walk([...e.children]); continue }
    if (e.tagName === 'H3') { const t = e.textContent; cur = /^A worked example|^1\.3/.test(t) ? 'x' : /^Read the author/.test(t) ? 'r' : 's' + ++i; put(cur, e, cur === 'x' ? 'A worked example' : cur === 'r' ? 'Read more' : t.replace(/^\d+\.\d+\s*/, ''), 'read'); continue }
    if (e.tagName === 'H2') { put('h2', e); continue }
    if (cur === 'o' && e.querySelector('[data-go]')) { put('h2', e); continue }
    put(cur, e, 'The goal', 'goal') } };
  walk(k0); const body = G.get('body'); G.delete('body'); G.delete('h2');
  add('o', goalPart(n), L, k0.find(e => e.tagName !== 'H2' && !e.querySelector?.('[data-go]')), 'The goal', 'goal');
  if (n === 1) put('n', ins[1], 'Ten questions, for looking things up', 'read');
  add('r', linkPart(n), n === 1 ? ins[1].parentNode : L, null, 'Read more', 'read');
  // 2. Paper, code, and what follows the code.
  const P = ins[n === 1 ? 2 : 1], K = ins[n === 1 ? 3 : 2];
  put('p', P, 'On paper', 'work'); cur = 'c';
  for (const e of [...K.children]) { if (e.tagName === 'H3' && /^Review questions/.test(e.textContent)) cur = 'm'; const q = e.classList.contains('csdone') ? 'm' : cur; put(q, e, q === 'c' ? 'Your code' : 'Mastery', q === 'c' ? 'work' : 'check') }
  const contract = [...P.children].slice([...P.children].findIndex(e => e.textContent === 'The contract') + 1).filter((e, q, a) => q < a.findIndex(x => /LABEL/.test(x.tagName))).map(e => e.cloneNode(true));
  add('c', el('details', {}, el('summary', { textContent: 'What the functions must do' }), ...contract), K, K.querySelector('textarea, label'), 'Your code', 'work');
  const review = [...K.children].find(e => e.tagName === 'H3' && /^Review questions/.test(e.textContent));
  add('t', tryPart(n), K, review, 'Experiments', 'try'); add('w', homePart(n), K, review, 'Homework', 'work');
  const M = masterPart(n), rh = [...K.children].find(e => e.tagName === 'H3' && /^Recall/.test(e.textContent)); K.insertBefore(M.top, review); made.push(M.top); G.get('m').unshift(M.top);
  if (rh) { rh.nextElementSibling.after(M.end); made.push(M.end); G.get('m').push(M.end) }
  if (!S.one) { const d = K.querySelector('.csdone'); if (d) K.append(d) }
  K.querySelectorAll('#ask textarea, [id^="q"]').forEach(t => t.addEventListener('input', () => setTimeout(M.paint)));
  const pi = CRAFT.partOf(n), last = CRAFT.PARTS[pi].to === n;
  if (last) add('z', endPart(pi), K, null, `Part ${pi + 1} is complete`, 'project');
  const order = ['o', ...[...G.keys()].filter(k => /^s\d/.test(k)), 'x', ...(n === 1 ? ['n'] : []), 'r', 'p', 'c', 't', 'w', 'm', ...(last ? ['z'] : [])];
  const all = [...G.values()].flat(), KN = { goal: 'goal', read: 'read', work: 'do', try: 'try', check: 'check', project: 'project' };
  const ok = k => k === 'c' ? passed(n) : k === 'm' ? mastered(n) : k === 'w' ? mastery(n)[3][1] : k === 't' ? mastery(n)[2][1] : !!S.seen[n + '/' + k];
  head = el('section', { className: 'band cs-head' }); foot = el('section', { className: 'band cs-foot' });
  if (n === 1) { roots[0].before(head); roots[3].after(foot) } else { cx.prepend(head); cx.append(foot) }

  if (S.one) { solvedNow = null; head.append(div('in', el('button', { textContent: 'Show it step by step', onclick() { S.one = 0; save(); open(n) } }))); foot.remove(); if (n > 1) cx.classList.add('split'); cx.querySelector('.ptabs')?.classList.remove('cs-off'); return }
  cx.classList.remove('split'); cx.querySelector('.ptabs')?.classList.add('cs-off');

  const go = (k, user) => {
    const j = order.indexOf(k), nx = order[j + 1], on = new Set(G.get(k));
    if (user) { S.at[n] = k; S.last = n; save() }
    all.forEach(e => e.classList.toggle('cs-off', !on.has(e)));
    ins.forEach((x, q) => { const h2 = x.querySelector(':scope > h2'); h2?.classList.add('cs-off'); x.querySelectorAll(':scope > .row > [data-go]').forEach(b => b.parentNode.classList.add('cs-off')); const vis = on.has(x) || [...on].some(e => x.contains(e)) || (n === 1 && k === 'r' && q === 1); roots[q].classList.toggle('cs-off', !vis) });
    if (n === 1) ins[1].classList.toggle('cs-off', k !== 'n');
    body?.forEach(b => b.classList.toggle('cs-off', ![...on].some(e => b.contains(e))));
    if (/^s\d|^x$/.test(k)) G.get(k)[0].classList.add('cs-off');
    if (k === 'p') P.querySelector(':scope > h2')?.classList.add('cs-off');
    if (k === 'm') M.paint();
    head.replaceChildren(div('in stp', el('p', { className: 'src', textContent: `Case ${n}: ${title(n)} · step ${j + 1} of ${order.length}` }), el('span', { className: 'pbar' }, Object.assign(el('i'), { style: `width:${Math.round(100 * (j + 1) / order.length)}%` })), el('h2', { textContent: k === 'o' ? title(n) : name[k] })));
    const label = nx ? 'Next: ' + name[nx] : n < 35 ? `Next: case ${n + 1}, ${title(n + 1)}` : 'All cases';
    const list = el('ul', { className: 'slist' }, ...order.map(q => { const b = el('button', { onclick() { go(q, 1); top() } }, el('i', { textContent: ok(q) ? '✓' : '·' }), el('span', { textContent: q === 'o' ? 'The goal' : name[q] }), el('small', { textContent: KN[kind[q]] })); if (q === k) b.setAttribute('aria-current', 'step'); return el('li', {}, b) }));
    foot.replaceChildren(div('in stp', k === 'c' && !passed(n) ? el('p', { className: 'src', textContent: 'Not solved yet. You can look at the next steps and come back.' }) : null,
      div('sbar', j ? el('button', { textContent: 'Back', onclick() { go(order[j - 1], 1); top() } }) : null, el('button', { className: 'gobig', textContent: label, onclick() { S.seen[n + '/' + k] = Date.now(); save(); if (nx) { go(nx, 1); top() } else RB.go(n < 35 ? 'case-' + (n + 1) : 'cases') } })),
      el('details', {}, el('summary', { textContent: `All ${order.length} steps` }), list), el('p', {}, el('button', { textContent: 'Show the case on one page', onclick() { S.one = 1; save(); open(n) } }))));
  };
  const top = () => scrollTo(0, 0);
  go(order.includes(S.at[n]) ? S.at[n] : 'o');
  solvedNow = () => { if (S.at[n] !== 'c' && S.at[n]) return; const p = tryPart(n), old = made.find(m => G.get('t')?.includes(m)); old.replaceWith(p); made[made.indexOf(old)] = p; all[all.indexOf(old)] = p; G.set('t', [p]); go('c'); foot.querySelector('.stp').prepend(el('p', { className: 'src', textContent: 'Solved. The experiments come next, with the code you just wrote.' })) };
}
const now = () => { const m = location.hash.match(/^#case-(\d+)$/); if (!m) clear(); else if (m[1] === '1') open(1) };
addEventListener('hashchange', () => setTimeout(now)); addEventListener('hashchange', () => { if (RB.visit && location.hash !== '#res-' + RB.visit.id) RB.visit = null });
window.RCASE = { open, mastered, mastery, state: () => S };
{ const m = location.hash.match(/^#case-(\d+)$/); if (m && +m[1] <= 35) open(+m[1]) }
RB.repaintCases?.(); RPATH.repaint();
}
