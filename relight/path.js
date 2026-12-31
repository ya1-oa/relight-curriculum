// The way through the course: projects in order, the order of the steps inside a module, and the Start page.
// resview.js calls RPATH.paint(api) whenever progress changes. A module that isn't on the path keeps the default order.
{
// [part, what it is about, [[module, project, what it does]], note]
const PARTS = [
 ['Your first tools', 'Bits, search, functions, memory. Start here, even if you have programmed for years: this is what interviews begin with.', [
  ['S1', 'peek', 'Shows the bytes inside any file.'],
  ['S2', 'tally', 'Counts the words of a book and draws a chart.'],
  ['S3', 'stepper', 'Shows a program running, line by line.']]],
 ['Inside the machine', 'What happens below your program: the shell, Git, the processor, the caches.', [
  ['F1', 'memspeed', 'Measures how fast your memory is, and shows the caches. In the labs: Git’s core, a shell and a small processor.'],
  ['F1b', 'pipeview', 'Draws what a processor does in each clock tick.']]],
 ['Proof, numbers and chance', 'The mathematics that programmers use, from the beginning.', [
  ['F2a', 'samecond', 'Finds out if two conditions mean the same.'],
  ['F2', 'nearest', 'A small search engine for your own notes.'],
  ['F2b', 'whatif', 'Simulates a busy service, and shows when it gets slow.']]],
 ['Data structures and algorithms', 'The classic interview subject, built by hand.', [
  ['F3', 'dupes', 'Finds duplicate files, quickly.'],
  ['F4', 'route', 'Finds the best way through a map.'],
  ['F5', 'roundtrip', 'Plans a short round through many stops.']]],
 ['Better programs', 'What your languages really do, and how to divide a program so that it can be tested and changed.', [
  ['P1', 'csvdoctor', 'Finds what is wrong in a table.'],
  ['P4', 'remindme', 'Decides whom to remind, with rules that can be tested.'],
  ['P3', 'livesearch', 'A search field that never shows a wrong answer.'],
  ['P2', 'fetchmany', 'Downloads a long list, quickly and politely.']]],
 ['Build the tools you use', 'Each lab here is a complete project: a small version of a famous program.', [
  ['N3', 'A shell', 'Runs commands, pipes and scripts.'],
  ['N4', 'Git’s object store', 'Stores history, and clones a real repository.'],
  ['N8', 'grep', 'Searches text with your own pattern engine.'],
  ['N5', 'An HTTP server', 'Answers a real browser.'],
  ['N9', 'A DNS server', 'Turns names into addresses.'],
  ['N2', 'A programming language', 'With classes and closures.'],
  ['N1', 'A compiler', 'Makes programs that run in the browser.'],
  ['X3', 'calc', 'A calculator whose error messages point at the right place.']]],
 ['Databases and distributed data', 'How data survives crashes, and stays right on many machines.', [
  ['B2', 'A database, part 1', 'Pages, queries and a query planner.'],
  ['B3', 'A database, part 2', 'Locks, commit and history.'],
  ['E1', 'A storage engine', 'The kind inside LevelDB and Cassandra.'],
  ['E2', 'Data formats', 'Like Protocol Buffers and Parquet.'],
  ['E3', 'Copies that disagree', 'A store without a leader, like Dynamo.'],
  ['E4', 'Time and order', 'A checker that finds wrong histories.']]],
 ['Services in production', 'Web services, security, the cloud, and what to do when they fail.', [
  ['B1', 'A web service', 'HTTP, validation, and requests that may be repeated.'],
  ['B4', 'jobboard', 'A live page that everyone can use.'],
  ['B5', 'A test runner', 'Finds a failing input and makes it small.'],
  ['B6', 'Security', 'Passwords, tokens and who may do what.'],
  ['C1', 'Containers', 'What Docker rests on.'],
  ['C2', 'cloudplan', 'Your service on AWS, checked before it costs money.'],
  ['C3', 'Queues', 'Work that is done once, even after a crash.'],
  ['C4', 'A network', 'Routing, windows and congestion.'],
  ['C5', 'Reliability', 'Budgets for errors, alerts and restores.'],
  ['Z1', 'System design', 'Estimate, decide, and defend a design.'],
  ['Z1b', 'arcade backend', 'A limiter, a leaderboard and a matchmaker.']]],
 ['AI engineering', 'Search with embeddings, agents, and how to measure if they are good.', [
  ['A1', 'Retrieval', 'A search that cites its sources.'],
  ['A2', 'An agent', 'With tools, limits and a safe restart.'],
  ['A3', 'Measured quality', 'Is version B really better?']]],
 ['Rust', 'A language that rules out whole kinds of bugs. At the end stand a store, a network service and machines that agree.', [
  ['R0', 'wordcount', 'An honest copy of wc: your first program in Rust.'],
  ['R1', 'framepeek', 'Takes a stream of messages apart without copying.'],
  ['R6', 'skies', 'Weather for your game, from exchangeable sources.'],
  ['R7', 'purse', 'Shows where the money goes.'],
  ['R2', 'lampd', 'A server that notices when a lamp goes dark.'],
  ['R8', 'benchbook', 'A web service without double bookings.'],
  ['R10', 'saferun', 'Starts other programs, with limits.'],
  ['R11', 'wordcount 1.0', 'A real release that others can check.'],
  ['R3', 'notary', 'A signed log that nobody can change unnoticed.'],
  ['R5', 'pocketdb', 'A small store that survives a power cut.'],
  ['R9', 'faster', 'One program, made measurably faster.'],
  ['R4', 'Diaspora', 'Several machines that agree. The masterpiece.']]],
 ['Close to the machine', 'C++, threads, and memory so small that you can know every byte.', [
  ['X1', 'slotworld', 'Things come and go, and no address is ever wrong.'],
  ['X2', 'fourtimes', 'One calculation, as fast as your computer can do it.'],
  ['H1', 'tinyphone memory', 'The memory plan of a phone with 128 KB.'],
  ['H2', 'dotscreen', 'A screen of 84 × 48 dots, driven by your code.']]],
 ['Pictures', 'From one ray to a figure that walks. It belongs to your own renderer.', [
  ['G1', 'one ball', 'A complete ray tracer on one page.'],
  ['G2', 'triangles', 'A small graphics card in software.'],
  ['T1', 'my engine, understood', 'The engine of your website: mapped, measured, improved.'],
  ['T0', 'hall-cpp', 'Your renderer and a game, in C++.'],
  ['G3', 'station kit', 'Five pieces that build any station.'],
  ['G4', 'the lamplighter', 'A figure of your own that walks.']]],
 ['Worlds and games', 'Worlds that can be repeated, quests that can’t get stuck, and games over a network.', [
  ['G5', 'tideworld', 'Every minute can be played again exactly.'],
  ['K1', 'questkeeper', 'Quests that never pay twice.'],
  ['K4', 'housebuilder', 'Complete, or gone without a trace.'],
  ['J4', 'lagroom', 'A game that feels immediate over a bad network.'],
  ['J1', 'lampkeeper', 'A small finished game in Unity.'],
  ['J3', 'coin court', 'A Roblox game that you tried to cheat.'],
  ['J2', 'the open door', 'A door in Unreal that works for everybody.']]],
 ['Ready', 'Give something back, and test yourself as an interviewer would.', [
  ['Z2', 'giving back', 'A contribution to a project of others.'],
  ['D0', 'mock interview', '45 minutes, recorded, and a plan.']]]
];
// Order inside a module: numbers are lesson sections, then exercises; x = the worked example, t = traps, v = the last check.
// What isn't named comes before v, in its usual order.
const FLOW = {
 S1: '1 2 3 4 5 12 S1-1 6 7 S1-2 8 9 10 S1-3 x t S1-4 S1-5 11 S1-6 v',
 S2: '1 2 3 4 5 6 7 8 S2-1 S2-2 x S2-3 S2-6 9 10 S2-7 11 12 S2-8 t S2-4 13 S2-5 v',
 S3: '1 2 3 4 5 6 7 12 S3-1 x 8 9 10 S3-2 S3-3 t S3-4 S3-5 S3-6 11 S3-7 v',
 F1: '1 2 F1-10 3 4 F1-9 5 F1-11 6 7 8 9 10 11 12 13 F1-4 F1-5 14 15 16 17 F1-6 x t F1-7 F1-12 18 F1-8 v',
 F1b: '1 2 3 4 20 F1b-1 5 6 7 8 F1b-2 9 10 11 F1b-3 12 13 14 15 F1b-4 16 x t F1b-5 F1b-7 17 19 18 F1b-6 v',
 F5: '1 2 3 4 5 21 F5-1 6 7 F5-2 8 9 10 11 F5-3 12 13 14 15 16 F5-4 18 17 x t F5-5 F5-7 19 20 F5-6 v',
 F2a: '1 2 3 4 F2a-1 5 6 F2a-2 7 8 9 F2a-3 x t F2a-4 F2a-6 11 F2a-5 v',
 F2: '1 2 3 4 5 F2-2 F2-4 F2-9 F2-10 6 7 F2-1 8 9 10 11 12 F2-5 13 F2-3 F2-6 x t F2-7 14 F2-8 v',
 F3: '1 2 3 4 5 6 16 F3-5 7 F3-4 8 F3-1 F3-2 9 10 F3-9 11 12 F3-3 F3-6 13 x t F3-7 F3-10 14 15 F3-8 v',
 F4: '1 2 3 4 F4-1 F4-4 5 6 F4-2 19 F4-5 7 8 9 10 11 F4-3 12 F4-6 13 14 15 x t F4-7 F4-12 F4-9 F4-10 F4-11 16 17 18 F4-8 v',
 F2b: '1 2 3 4 5 F2b-1 6 7 F2b-2 8 9 10 11 F2b-3 x t F2b-4 F2b-6 13 F2b-5 v',
 N3: '1 2 3 4 N3-1 N3-2 5 6 N3-3 7 8 N3-4 9 10 x t N3-5 N3-6 v',
 N4: '1 2 N4-1 3 4 5 N4-2 6 7 N4-3 8 N4-4 9 x t N4-5 N4-6 v',
 N8: '1 N8-1 2 3 4 5 N8-2 6 7 N8-3 8 N8-4 9 10 11 x t N8-5 N8-6 v',
 N5: '1 2 3 N5-1 4 5 6 7 9 N5-2 8 N5-3 10 N5-4 11 12 x t N5-5 N5-6 v',
 N9: '1 2 3 N9-1 4 5 N9-2 6 7 8 9 N9-3 10 N9-4 11 12 x t N9-5 N9-6 v',
 N2: '1 2 N2-1 3 4 5 N2-2 6 7 N2-3 8 9 N2-4 10 x t N2-5 N2-6 v',
 N1: '1 2 3 N1-1 4 5 6 7 N1-2 8 N1-3 9 x t N1-4 N1-5 v',
 B2: '1 2 B2-3 3 B2-1 4 B2-2 5 B2-4 6 B2-5 7 8 B2-6 9 10 11 B2-7 12 B2-8 13 x t B2-9 B2-10 v',
 B3: '1 B3-1 2 B3-2 3 B3-4 4 B3-3 5 B3-7 6 7 B3-5 x t B3-6 B3-8 v',
 E1: '1 2 3 4 E1-1 5 E1-2 6 7 8 E1-3 9 E1-4 10 x t E1-5 E1-6 v',
 E2: '1 2 3 4 E2-1 5 6 E2-2 7 8 E2-3 9 10 E2-4 11 x t E2-5 E2-6 v',
 E3: '1 2 3 4 5 6 7 8 9 E3-1 10 E3-2 11 E3-3 12 13 14 E3-4 15 x t E3-5 E3-6 v',
 E4: '1 2 3 E4-1 4 5 6 7 8 E4-2 9 10 E4-3 11 12 13 E4-4 14 x t E4-5 E4-6 v',
 B1: '1 2 B1-1 3 4 B1-2 5 B1-3 7 B1-4 6 B1-5 x t v',
 B5: '1 2 3 4 5 B5-1 B5-2 6 B5-3 7 8 B5-4 x t 9 B5-5 v',
 B6: '1 4 B6-1 2 B6-2 3 B6-3 5 B6-4 6 7 10 B6-5 8 9 12 B6-6 11 B6-7 x t B6-8 B6-9 v',
 C1: '1 2 C1-1 3 C1-2 4 5 C1-4 C1-3 6 7 9 C1-5 8 C1-6 x t C1-7 C1-8 v',
 C3: '1 C3-1 2 C3-2 3 4 C3-3 C3-4 C3-5 5 6 9 C3-6 7 C3-7 8 x t C3-8 C3-9 v',
 C4: '1 C4-1 2 3 C4-4 4 C4-5 5 C4-2 6 C4-3 7 8 9 13 C4-6 10 11 C4-7 12 x t C4-8 C4-9 v',
 C5: '1 2 C5-1 3 4 C5-2 5 C5-3 6 7 C5-4 x t v',
 Z1: '1 2 Z1-2 Z1-5 3 4 5 6 Z1-3 Z1-1 Z1-4 7 8 Z1-6 9 x t Z1-7 v',
 A1: '1 A1-1 2 A1-2 3 4 A1-3 5 A1-4 6 A1-5 x t v',
 A2: '1 A2-1 2 A2-5 3 A2-2 4 A2-3 5 A2-4 x t v',
 A3: '1 A3-2 2 A3-1 3 A3-3 4 x t v',
 P1: '1 2 3 4 5 6 P1-1 P1-2 7 P1-3 8 9 P1-4 x t v',
 P4: '1 2 3 4 5 P4-1 6 P4-2 7 P4-3 8 P4-4 x t v',
 P3: '1 2 P3-1 3 4 5 P3-4 6 P3-2 7 P3-3 x t v',
 P2: '1 2 P2-1 3 P2-3 4 P2-4 P2-2 5 6 7 8 P2-5 P2-6 x t P2-7 P2-8 v',
 B4: '1 2 3 4 5 B4-1 6 B4-2 7 B4-3 8 B4-4 x t v',
 C2: '1 C2-2 2 3 C2-3 4 5 6 C2-1 7 x t C2-4 v',
 X3: '1 2 3 4 5 X3-1 6 X3-2 7 X3-3 8 X3-4 x t v',
 Z1b: '1 2 Z1b-1 3 Z1b-2 Z1b-3 4 Z1b-4 5 Z1b-5 6 x t Z1b-6 v',
 R0: '1 2 3 R0-1 4 R0-2 5 R0-3 x t v',
 R1: '1 2 3 R1-1 4 R1-2 R1-3 5 R1-4 x t v',
 R6: '1 2 3 4 R6-1 R6-2 R6-4 5 R6-3 6 x t v',
 R7: '1 2 R7-1 3 4 5 R7-2 R7-3 x t v',
 R2: '1 2 3 R2-1 4 R2-2 5 R2-3 6 R2-4 x t v',
 R8: '1 2 R8-1 3 4 R8-2 5 R8-3 6 R8-4 x t v',
 R10: '1 2 3 R10-1 4 R10-2 5 6 R10-3 R10-4 x t v',
 R11: '1 R11-1 2 R11-2 3 4 R11-3 5 x t R11-4 v',
 R3: '1 R3-1 2 R3-2 3 R3-3 4 R3-4 x t v',
 R5: '1 2 R5-1 3 4 R5-2 R5-3 5 R5-4 6 7 8 R5-5 9 x t R5-6 R5-7 v',
 R9: '1 4 R9-1 2 R9-2 3 R9-3 R9-4 5 6 7 R9-5 x t R9-6 R9-7 v',
 R4: '1 2 R4-1 3 4 5 6 7 8 R4-6 R4-7 R4-2 R4-3 R4-4 x t R4-8 R4-9 R4-5 v',
 X1: '1 2 3 4 X1-2 5 6 X1-1 X1-3 7 8 X1-4 x t X1-5 v',
 X2: '1 2 X2-1 X2-1b 3 X2-3 4 X2-2 5 X2-4 6 7 8 9 10 X2-5 x t X2-6 X2-7 v',
 H1: '1 2 3 H1-2 4 5 H1-1 6 H1-3 7 H1-4 8 H1-5 9 H1-6 x t H1-7 H1-8 v',
 H2: '1 H2-1 2 3 H2-2 4 5 H2-3 x t H2-4 H2-5 v',
 G1: '1 2 3 G1-1 4 5 x t G1-2 v',
 G2: '1 2 G2-1 3 4 G2-2 5 G2-3 G2-4 G2-5 x t v',
 T1: '1 T1-1 2 T1-2 3 T1-3 4 T1-4 x t T1-5 v',
 T0: '1 2 T0-1 3 T0-2 T0-3 4 T0-4 T0-5 T0-6 x t v',
 G3: '1 2 G3-1 3 G3-2 4 G3-3 5 G3-4 x t v',
 G4: '1 2 3 G4-1 G4-2 4 5 G4-3 G4-4 6 G4-5 x t v',
 G5: '1 2 3 G5-1 4 G5-2 G5-3 5 G5-4 G5-5 x t v',
 K1: '1 2 K1-1 3 K1-2 4 K1-3 x t K1-4 v',
 K4: '1 2 3 4 K4-1 K4-2 5 K4-3 x t K4-4 K4-5 v',
 J1: '1 2 3 J1-1 J1-2 4 J1-3 5 J1-4 x t v',
 J2: '1 J2-1 2 3 4 J2-3 5 J2-2 6 J2-4 x t v',
 J3: '1 2 J3-1 3 J3-2 J3-3 4 J3-4 x t v',
 J4: '1 2 J4-1 3 J4-2 4 J4-3 5 J4-4 6 J4-5 x t v',
 Z2: '1 2 Z2-1 3 Z2-2 Z2-3 4 Z2-4 5 Z2-5 x t v',
 D0: '1 2 D0-1 D0-2 D0-3 3 4 D0-4 x t v'
};
const plain = h => { const d = document.createElement('div'); d.innerHTML = h; return d.textContent };
const cache = {};
Object.assign(window.PROJ || {}, window.PROJ_BOOK);
// The steps of a module: [{key, title, kind}]. Keys are stored with the learner's progress, so they must stay stable.
function steps(id) {
  if (cache[id]) return cache[id];
  const r = window.RES[id]; if (!r) return [];
  const all = new Map([['o', { title: 'What you will build', kind: 'overview' }]]);
  [...r.lesson.matchAll(/<h3>(.*?)<\/h3>/g)].forEach((m, i) => all.set('l' + (i + 1), { title: plain(m[1]).replace(/^\d+\. /, ''), kind: 'read' }));
  all.set('x', { title: 'Another problem, worked out', kind: 'read' }); all.set('t', { title: 'Common mistakes', kind: 'read' });
  r.ex.forEach(e => all.set(e.id, { title: e.title, kind: /GitHub/.test(e.title) ? 'project' : e.script || e.code ? 'build' : 'practice' }));
  all.set('v', { title: 'Before you go on', kind: 'check' });
  if (r.book) { all.delete('x'); all.delete('t') } // a module written as a book has no separate example or list of mistakes
  const want = (r.order || FLOW[id] || '').split(' ').filter(Boolean).map(k => /^\d+$/.test(k) ? 'l' + k : k), bad = want.filter(k => !all.has(k));
  if (bad.length) throw new Error(`the order of ${id} names steps that don't exist: ${bad}`);
  const rest = [...all.keys()].filter(k => k !== 'o' && k !== 'v' && !want.includes(k));
  const order = ['o', ...want.filter(k => k !== 'v'), ...rest, 'v'];
  // The stages of the project (project.js) stand between the lessons. p1, p2, ... are their keys.
  const J = window.PROJ?.[id], last = all.size && [...all.values()].some(s => s.kind === 'project') ? 1 : 0;
  J?.stages.forEach(([k, t], i) => { const key = 'p' + (i + 1), at = order.indexOf(k); if (at < 0) throw new Error(`the project of ${id} names a step that doesn't exist: ${k}`); if (i && at < order.indexOf('p' + i)) throw new Error(`stage ${i + 1} of ${id} would come before stage ${i}`); let j = at + 1; while (/^p\d/.test(order[j])) j++; order.splice(j, 0, key); all.set(key, { title: r.book ? `${J.name}: ${t}` : `${J.name}, stage ${i + 1} of ${J.stages.length + last}: ${t}`, kind: 'project' }) });
  return cache[id] = order.map(k => ({ key: k, ...all.get(k) }));
}
const flat = PARTS.flatMap(([part, , items], p) => items.map(([id, name, what]) => ({ id, name, what, part, p }))).map((x, i) => ({ ...x, n: i + 1 }));
const find = id => flat.find(x => x.id === id), after = id => { const i = flat.findIndex(x => x.id === id); return i < 0 ? null : flat[i + 1] };

// The learner's own renderer: the 35 cases, with a button to the first one that isn't solved.
function renderer() {
  const { el } = RB, S = RB.solvedSet ? RB.solvedSet() : new Set(), all = Array.from({ length: 35 }, (_, i) => i + 1).filter(n => n === 1 || RB.caseBy?.(n)), k = all.filter(n => S.has(n)).length, n = all.find(n => !S.has(n)) || all[0], t = n === 1 ? 'Screen coordinates' : RB.caseBy?.(n)?.t, part = window.CRAFT && [CRAFT.partOf(n), CRAFT.PARTS[CRAFT.partOf(n)]];
  return el('div', { className: 'next mine' }, el('p', { className: 'part', textContent: 'Your own project' }), el('h2', { textContent: 'Your ASCII renderer' }),
    el('p', { textContent: `Build TRIPLE BLACK in letters, from an empty screen. ${all.length} cases in six parts, and each part ends with something you can show.` }),
    part ? el('p', {}, el('b', { textContent: `Part ${part[0] + 1}, ${part[1].t}. ` }), part[1].goal) : '',
    el('p', { className: 'src', textContent: `${k} of ${all.length} cases solved. Next: case ${n}${t ? ', ' + t : ''}` }), el('span', { className: 'pbar', role: 'img', ariaLabel: `${k} of ${all.length} cases solved` }, Object.assign(el('i'), { style: `width:${Math.round(100 * k / all.length)}%` })),
    el('a', { className: 'gobig', href: '#case-' + n, textContent: k ? 'Go on with the renderer' : 'Open the renderer' }),
    el('p', {}, el('a', { href: '#lamp', textContent: 'Play with the finished demo' }), ' · ', el('a', { href: '#home', textContent: 'See my picture' }), ' · ', el('a', { href: '#cases', textContent: 'All cases' }), ' · ', el('a', { href: '#workshop', textContent: 'Workshop' })));
}

let again = () => {};
function paint(api) {
  const box = document.getElementById('startbox'); if (!box) return;
  again = () => paint(api);
  const { el } = RB, S = api.state(), done = (id, k) => api.done(id, k), count = id => { const st = steps(id); return [st.filter(s => done(id, s.key)).length, st.length] };
  const seenAll = id => steps(id).every(s => S.seen[id + '/' + s.key] || done(id, s.key));
  const last = S.last && find(S.last) && !seenAll(S.last) ? S.last : null, cur = find(last || (flat.find(x => !seenAll(x.id)) || flat[0]).id);
  const st = steps(cur.id), at = Math.max(0, st.findIndex(s => s.key === S.at[cur.id])), fresh = !Object.keys(S.seen).length && !S.last;
  const bar = (a, b) => el('span', { className: 'pbar', role: 'img', ariaLabel: `${a} of ${b} steps done` }, Object.assign(el('i'), { style: `width:${Math.round(100 * a / b)}%` }));
  const [a, b] = count(cur.id);
  const item = x => { const [k, n] = count(x.id); return el('li', { className: x.id === cur.id ? 'now' : k === n ? 'fin' : '' }, el('a', { href: '#res-' + x.id }, el('b', { textContent: `${x.n}. ${x.name}` }), el('span', { textContent: x.what }), k ? bar(k, n) : '')) };
  box.replaceChildren(
    el('h1', { textContent: 'Learn computer science by building things' }),
    el('p', { textContent: `One project after the other, ${flat.length} in all. Each is cut into short steps: you read a little, try it at once, and add one more piece to the project.` }),
    el('div', { className: 'next' }, el('p', { className: 'part', textContent: fresh ? 'Start here' : 'Go on here' }), el('h2', { textContent: `Project ${cur.n}: ${cur.name}` }), el('p', { textContent: cur.what }),
      el('p', { className: 'src', textContent: `${window.RES[cur.id].book ? 'Page' : 'Step'} ${at + 1} of ${st.length}: ${st[at].title}` }), a ? bar(a, b) : '',
      el('a', { className: 'gobig', href: '#res-' + cur.id, textContent: fresh ? 'Start' : 'Continue' })),
    renderer(),
    el('h3', { textContent: 'How it works' }),
    el('ol', { className: 'how' }, el('li', {}, el('b', { textContent: 'Read one step. ' }), 'Most take a few minutes. Then press Next.'), el('li', {}, el('b', { textContent: 'Run the small programs. ' }), 'Say what you expect before you press Run. Change them. You can’t break anything.'),
      el('li', {}, el('b', { textContent: 'Build the lab. ' }), 'You write the code, here in the page, and checks tell you what is still wrong.'), el('li', {}, el('b', { textContent: 'Build the project as you go. ' }), 'Every module has one. Its stages stand between the lessons, and at the end it goes on your GitHub.')),
    el('p', { className: 'src' }, 'Your place is saved. You can stop after any step. ', el('b', { textContent: 'Course and renderer go together: ' }), 'begin with projects 1 and 2, then switch between the two as you like. Each case says which lesson it needs, and brings you back.'),
    el('h3', { textContent: 'All projects, in order' }),
    ...PARTS.map(([t, d], p) => { const xs = flat.filter(x => x.p === p), box = el('details', { className: 'ppart', open: p === cur.p }, el('summary', {}, el('b', { textContent: `Part ${p + 1}. ${t}` }), el('small', { textContent: ` ${xs.length} projects` })), el('p', { textContent: d }), el('ol', { className: 'plist' }, ...xs.map(item))); return box }),
    el('h3', { textContent: 'Not sure where to begin?' }),
    el('p', {}, 'Begin with project 1. If you can already explain everything in it, take the ', el('a', { href: '#res-D0', textContent: '45-minute test' }), '. It shows what you can skip.'),
    el('p', { className: 'src' }, 'The first eight parts are what most interviews ask for. After them you can choose: Rust, games or pictures can also come in another order. Looking for one subject? See ', el('a', { href: '#residency', textContent: 'all modules' }), '. And there is ', el('a', { href: '#drills', textContent: 'practice for interviews' }), '.'));
}

// The five tabs. Older views belong to one of them, and get a second row of links.
const GROUPS = { start: /^(start)?$/, residency: /^res/, home: /^(home|cases|case-|workshop|cpp|people|lamp|source|books|publish|real)/, drills: /^(drills|reflex|mock|defence)/, progress: /^progress/ };
const SUB = { home: [['lamp', 'Demo'], ['home', 'My picture'], ['cases', 'Cases'], ['workshop', 'Workshop']], drills: [['drills', 'Cards'], ['reflex', 'From memory'], ['mock', 'Mock interview']] };
function nav() {
  const v = location.hash.slice(1), g = find(v.replace(/^res-/, '')) ? 'start' : Object.keys(GROUPS).find(k => GROUPS[k].test(v)) || 'start', sub = document.getElementById('subnav');
  document.querySelectorAll('#dock a').forEach(a => a.hash === '#' + g ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  sub.hidden = !SUB[g]; if (SUB[g]) sub.replaceChildren(...SUB[g].map(([h, t]) => RB.el('a', { href: '#' + h, textContent: t, ...(v === h ? { ariaCurrent: 'page' } : {}) })));
}
addEventListener('hashchange', () => setTimeout(nav, 0)); setTimeout(nav, 0);
window.RPATH = { PARTS, FLOW, steps, flat, find, after, paint, nav, repaint: () => again() };
}
