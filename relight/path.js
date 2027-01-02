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
  ['F4b', 'eventplan', 'Plans an event, or says why it can’t be done.'],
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
 ['The cloud', 'AWS from the inside: what happens under load, where the data lives, how machines are described and watched, and what it all costs.', [
  ['W1', 'frontdoor', 'A load balancer that survives a bad day.'],
  ['W2', 'nearby', 'A cache that can be emptied, and can’t be made to lie.'],
  ['W3', 'onetable', 'One DynamoDB table, designed from its questions.'],
  ['W4', 'nightshift', 'Work in the background that nothing can make it lose.'],
  ['W5', 'blueprint', 'A small Terraform of your own.'],
  ['W6', 'steward', 'A tiny Kubernetes that puts back what you kill.'],
  ['W7', 'lookout', 'A service that you can ask what’s wrong with it.'],
  ['W8', 'evacuation', 'A zone, a customer and a region go missing, and you stay up.'],
  ['W9', 'receipt', 'What your project costs before it runs, and where a bill comes from.']]],
 ['Large systems', 'Many machines that act like one: a store that survives its servers, results from data that never ends, and the designs that interviewers ask for.', [
  ['E5', 'tidewater', 'Servers that agree, and pieces that move while people write.'],
  ['E6', 'rivercount', 'The same number from a pile and from a river that never ends.'],
  ['Z3', 'casebook', 'Chat, feed, tickets, rides, video and money: the hard place of each.']]],
 ['AI engineering', 'Search with embeddings, agents, and how to measure if they are good.', [
  ['A1', 'Retrieval', 'A search that cites its sources.'],
  ['A2', 'An agent', 'With tools, limits and a safe restart.'],
  ['A3', 'Measured quality', 'Is version B really better?']]],
 ['On the job', 'What a position asks for beyond your own programs. Old code, releases, rights, business numbers, customers, and the interview itself.', [
  ['O1', 'inherited', 'A safe change in code that nobody understands.'],
  ['O2', 'friday', 'A release that’s boring, and a way back.'],
  ['O3', 'doorman', 'Two customers in one database, and neither sees the other.'],
  ['O4', 'counter', 'An API that a stranger can use, and that keeps its promises.'],
  ['O5', 'onenumber', 'One number that the whole company believes, to the cent.'],
  ['O6', 'deskmate', 'An assistant that does real work, can’t break anything, and can be measured.'],
  ['O7', 'groundwork', 'What somebody really needs, on one page, and in use after four weeks.'],
  ['O8', 'thirdchair', 'Show a tired person with a form what you can do, and then talk about money.']]],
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
// The order inside a module is in its book (bookNN.js): numbers are lesson pages, then exercises; v = the last check.
// What isn't named comes before v, in its usual order.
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
  const want = (r.order || '').split(' ').filter(Boolean).map(k => /^\d+$/.test(k) ? 'l' + k : k), bad = want.filter(k => !all.has(k));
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
    el('p', { className: 'src' }, 'The first ten parts are what most interviews ask for. After them you can choose: Rust, games or pictures can also come in another order. Looking for one subject? See ', el('a', { href: '#residency', textContent: 'all modules' }), '. And there is ', el('a', { href: '#drills', textContent: 'practice for interviews' }), '.'));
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
window.RPATH = { PARTS, steps, flat, find, after, paint, nav, repaint: () => again() };
}
