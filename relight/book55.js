// F4b: clashes, pairs, helpers and cables (CP-0074). Written from 6.042J's textbook (Lehman, Leighton and Meyer, May 2015), chapters 9 to 12, read in full with their problems.
// Measured here: the orders of 60 exams, first come against the best pairs, the average places in 200 stable pairings, the plans with two helpers. Graham's nine tasks are from general knowledge and were run.
{
const { run, runjs, more, a, ask, box, c, tab } = window.BOOKKIT;
const OCW = 'https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-spring-2015/';
AW('F4b', {
words: [
 ['Degree, handshaking lemma', 2, 'How many lines at a dot. All together, it’s twice the lines.'],
 ['Graph coloring, conflict graph, chromatic number', 3, 'Whoever clashes gets a different slot. And the fewest slots that will do.'],
 ['Clique, lower bound', 3, 'Everybody clashes with everybody, so each needs a slot.'],
 ['Greedy coloring, smallest-last order', 5, 'The easy ones go last.'],
 ['Bipartite graph, odd cycle', 6, 'Two groups, or an odd circle as the reason.'],
 ['Register allocation', 6, 'Forty variables and sixteen places.'],
 ['Bipartite matching, augmenting path', 8, '“Would you mind taking the bar?”'],
 ['Hall’s theorem, bottleneck', 9, 'Three people who know two jobs between them.'],
 ['Stable matching, Gale–Shapley', 10, 'No two who’d both rather have each other.'],
 ['Critical path', 12, 'The longest chain. With any number of hands, it takes that long.'],
 ['List scheduling, makespan', 13, 'Never idle while something’s ready. And when it’s all finished.'],
 ['Transitive reduction, partial order', 15, 'The fewest arrows that say the same, and pairs of which neither comes first.'],
 ['Bridge, single point of failure', 16, 'On no circle.'],
 ['Edge connectivity, redundancy', 17, 'How many diggers.'],
 ['Congestion, bisection', 18, 'What does everybody have to go through?'],
 ['Planar graph, Euler’s formula', 19, 'Without crossing.']],
real: `<p>You’ll hardly ever write these yourself at work. In Python there’s <code>networkx</code>, and it has nearly all of them. I’ve run this:</p>
${c(`import networkx as nx

clash = nx.Graph([("crm", "mail"),
    ("mail", "login"), ("crm", "login"),
    ("shop", "login")])
nx.greedy_color(clash, "smallest_last")
# {'mail': 0, 'crm': 1, 'login': 2,
#  'shop': 0}

plan = nx.DiGraph([("build", "test"),
    ("test", "ship"), ("build", "ship")])
list(nx.transitive_reduction(plan).edges)
# [('build', 'test'), ('test', 'ship')]`)}
<p>What nobody does for you is seeing that it’s one of these. Here’s how it sounds when people come to you with it:</p>
${tab(['They say', 'It is'], [['“These two mustn’t run at the same time.”', 'coloring'], ['“Who takes what?”', 'matching'], ['“Both sides have wishes.”', 'stable matching'], ['“What can already start?”', 'topological order, critical path'], ['“What if that one fails?”', 'bridges, separate ways'], ['“And it costs something, too.”', 'minimum cost flow, or a solver']])}
<p>The last line’s the most frequent one in real life. As soon as there are costs, rest periods, and “rather not on Fridays”, none of the pure methods fits any more. Then you take a solver such as OR-Tools, write down the rules, and give it ten seconds. What you know from here is still worth a lot: you can say whether a result is good, and you can say why there isn’t any.</p>
<p>In a build pipeline you’ve got a critical path every day. In GitHub Actions, <code>needs:</code> is the arrow. Jobs without it run side by side. If yours is slow, draw the jobs with their times before you buy larger machines.</p>`,
ticket: { title: 'The new shift plan says “infeasible”, and nothing else', from: 'From the head of a clinic', text: '“Since Monday your program has refused to make a plan for the weekend. It only says <i>infeasible</i>. We have nine people for eight shifts! So it can’t be impossible. We’re doing it on paper now, and we’re not getting anywhere with that either.”',
 done: ['She knows today what’s in the way, with names.', 'There’s a plan for this weekend.', 'From now on, the program says the reason itself.'],
 answer: `<p><b>Nine people and eight shifts sounds like enough.</b> It’s only enough if it’s enough for every <i>group</i> of shifts. So turn the question around: let the shifts look for people. Take the lines from her file, who may do what, and run your matching by hand.</p><p><b>Seven shifts get somebody, and one doesn’t.</b> Look at whom it’s asked about. Three shifts need the certificate for the anesthesia machine: Saturday night, Sunday day, Sunday night. And there are only two people who have it and who are free, Rosa and Tim. So three shifts and two people. The other seven don’t help at all.</p><p><b>So write to her, today:</b> “Saturday night, Sunday day and Sunday night need the anesthesia certificate. This weekend only Rosa and Tim have it, since Kim’s on vacation. Could one of them do two shifts, or can somebody come from another station?” She’ll know in a minute what to do. It’s her clinic, and she’s known for weeks that Kim’s away. She only didn’t know that <i>that</i> was it.</p><p><b>She says: Tim does both on Sunday.</b> Is he allowed to? Two in a row aren’t, by the rules on rest. So Tim on Saturday night and Sunday night, and Rosa during the day. That isn’t your decision either, but you can show her which of the possibilities keep the rules.</p><p><b>And in the program:</b> when there’s no plan, run the simple matching afterward, without all the finer rules. If that one fails already, it gives you the group, and you print the sentence. If it doesn’t fail, then one of the finer rules is to blame. Then switch them off one at a time, until a plan appears, and say, “It would work without the rule about two nights in a row.”</p><p><b>And earlier.</b> This was clear on the day on which Kim’s vacation was approved. So check it there: “With this, there are only two people with the certificate for three shifts on the 9th.” Then it’s a question on a Tuesday, and not a crisis on a Friday.</p>` }
});
window.NEWMOD('F4b', {
 level: 'L1', title: 'Algorithms II b: clashes, pairs, helpers and cables', track: 'Algorithms', reads: ['mit6042'],
 gate: ['All checks in the page pass.', 'Your planner says why when something can’t be done, and somebody else has understood the reason.'],
 viva: { q: '', points: ['Draw the clashes as lines; time slots are colors', 'Two colors are easy and decided by odd circles; three are as hard as anything in NP', 'The fewest clashes removed first, then colored backward: never more than the largest number left, plus one', 'Pairs: let somebody change their mind; if it still fails, a group shares too few choices, and that group is the proof', 'Stable doesn’t mean fair: whoever asks gets the best that’s possible for them', 'Helpers: never faster than the longest chain, never faster than work divided by helpers', 'A cable matters if it’s on no circle; the number of separate ways is the number of cuts you need'] },
 ex: {
  'F4b-1': { code: { contract: `<code>timetable(names, clashes)</code>: <code>clashes</code> is a list of pairs <code>[a, b]</code>; the same pair may be in there twice, also the other way round. Take away the name that has the fewest clashes with those still there (if several do, the first one in <code>names</code>), and repeat until nobody’s left. Then go through them backward, the last one taken away first, and give each the lowest slot (0, 1, 2 …) that none of its clashing names has yet. → <code>{slot, width}</code>: <code>slot</code> is a <code>Map</code> from name to number, and <code>width</code> is the largest number of clashes that a name still had at the moment when it was taken away. <code>twoGroups(names, clashes)</code> → <code>{groups: [list, list]}</code> if everybody can be put into two groups without a clash inside one, each list in the order of <code>names</code>, with the first name of <code>names</code> in the first group. Otherwise <code>{circle}</code>: a list of an odd number of different names, where each clashes with the next one and the last with the first.`,
   stub: `function timetable(names, clashes) {\n  return { slot: new Map(names.map((n, i) => [n, i])), width: 0 };\n}\nfunction twoGroups(names, clashes) {\n  return { groups: [names, []] };\n}\n`,
   tests: [
    ['Five exams, three slots', () => { const r = timetable(['Math', 'Art', 'Bio', 'Chem', 'Law'], [['Math', 'Art'], ['Art', 'Bio'], ['Math', 'Bio'], ['Bio', 'Chem'], ['Chem', 'Law'], ['Law', 'Chem']]); return JSON.stringify([...r.slot].sort()) === '[["Art",1],["Bio",0],["Chem",1],["Law",0],["Math",2]]' && r.width === 2 }],
    ['Nobody clashes', () => { const r = timetable(['a', 'b'], []); return r.slot.get('a') === 0 && r.slot.get('b') === 0 && r.width === 0 && timetable([], []).slot.size === 0 }],
    ['No clash in any of 200 timetables, and never more than width plus one', () => { let s = 5; const R = k => (s = s * 48271 % 2147483647) % k; for (let i = 0; i < 200; i++) { const n = 2 + R(14), names = Array.from({ length: n }, (_, j) => 'n' + j), cl = []; for (let j = 0; j < n; j++) for (let k = 0; k < j; k++) if (R(10) < 4) cl.push(['n' + j, 'n' + k]); const r = timetable(names, cl); if (r.slot.size !== n || cl.some(([a, b]) => r.slot.get(a) === r.slot.get(b)) || Math.max(...r.slot.values()) > r.width) return false } return true }],
    ['The trap with the pairs', () => { const names = [], cl = []; for (let i = 0; i < 8; i++) names.push('a' + i, 'b' + i); for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) if (i !== j) cl.push(['a' + i, 'b' + j]); const g = twoGroups(names, cl); return g.groups[0].join() === 'a0,a1,a2,a3,a4,a5,a6,a7' && g.groups[1].join() === 'b0,b1,b2,b3,b4,b5,b6,b7' }],
    ['Two groups, or an odd circle as the reason', () => { let s = 9; const R = k => (s = s * 48271 % 2147483647) % k; let yes = 0, no = 0; for (let i = 0; i < 300; i++) { const n = 3 + R(9), names = Array.from({ length: n }, (_, j) => 'n' + j), cl = []; for (let j = 0; j < n; j++) for (let k = 0; k < j; k++) if (R(10) < 2) cl.push(['n' + j, 'n' + k]); const hit = (a, b) => cl.some(([x, y]) => x === a && y === b || x === b && y === a), r = twoGroups(names, cl); if (r.circle) { const q = r.circle; no++; if (q.length % 2 === 0 || q.length < 3 || new Set(q).size !== q.length || q.some((x, j) => !hit(x, q[(j + 1) % q.length]))) return false } else { yes++; const [A, B] = r.groups; if (A.length + B.length !== n || A[0] !== 'n0' || new Set([...A, ...B]).size !== n || cl.some(([a, b]) => A.includes(a) === A.includes(b))) return false } } return yes > 20 && no > 20 }]] } },
  'F4b-2': { code: { contract: `<code>assign(people)</code>: <code>people</code> is a list of <code>[name, [jobs that they can do]]</code>. Each person gets at most one job and each job goes to at most one person, and as many people as possible have one. → <code>{pairs, stuck}</code>: <code>pairs</code> is a <code>Map</code> from name to job. If everybody has a job, <code>stuck</code> is <code>null</code>. Otherwise it’s a reason, <code>{people, jobs}</code>: a group of people, and <i>all</i> jobs that any of them can do, without repeats, and there are fewer jobs than people.`,
   stub: `function assign(people) {\n  const taken = new Set(), pairs = new Map();\n  for (const [p, jobs] of people)\n    for (const j of jobs)\n      if (!taken.has(j)) { taken.add(j); pairs.set(p, j); break; }\n  return { pairs, stuck: null };\n}\n`,
   tests: [
    ['Ana has to change her mind', () => { const r = assign([['Ana', ['door', 'bar']], ['Ben', ['door']]]); return r.pairs.get('Ana') === 'bar' && r.pairs.get('Ben') === 'door' && r.stuck === null }],
    ['And a whole row of them', () => { const r = assign([['A', ['1', '2']], ['B', ['2', '3']], ['C', ['3', '4']], ['D', ['1']], ['E', ['2', '1']]]); return r.pairs.size === 4 && r.stuck.people.length === r.stuck.jobs.length + 1 }],
    ['Three people and two jobs', () => { const r = assign([['Ana', ['door', 'bar']], ['Ben', ['door', 'bar']], ['Cem', ['bar']], ['Dia', ['bar', 'sound']]]); return r.pairs.size === 3 && r.stuck.people.length === 3 && [...r.stuck.people].sort().join() === 'Ana,Ben,Cem' && [...r.stuck.jobs].sort().join() === 'bar,door' }],
    ['Somebody who can’t do anything', () => { const r = assign([['Ana', []], ['Ben', ['bar']]]); return r.pairs.size === 1 && r.stuck.people.join() === 'Ana' && r.stuck.jobs.length === 0 }],
    ['As many as possible, and a reason that holds, 300 times', () => { let s = 3; const R = k => (s = s * 48271 % 2147483647) % k; for (let i = 0; i < 300; i++) { const n = 1 + R(7), m = 1 + R(7), ppl = Array.from({ length: n }, (_, j) => ['p' + j, Array.from({ length: m }, (_, k) => 'j' + k).filter(() => R(10) < 3)]); const try1 = (k, used) => k === n ? 0 : Math.max(try1(k + 1, used), ...ppl[k][1].filter(x => !used.includes(x)).map(x => 1 + try1(k + 1, [...used, x]))); const r = assign(ppl), best = try1(0, []), js = [...r.pairs.values()]; if (r.pairs.size !== best || new Set(js).size !== js.length || [...r.pairs].some(([p, j]) => !ppl.find(x => x[0] === p)[1].includes(j))) return false; if (best === n) { if (r.stuck !== null) return false } else { const q = r.stuck, all = new Set(q.people.flatMap(p => ppl.find(x => x[0] === p)[1])); if (new Set(q.people).size !== q.people.length || q.jobs.length !== all.size || new Set(q.jobs).size !== all.size || q.jobs.some(j => !all.has(j)) || q.jobs.length >= q.people.length) return false } } return true }]] } },
  'F4b-3': { code: { contract: `<code>place(askers, places)</code>: <code>askers</code> is a list of <code>[name, [places, best first]]</code>, and <code>places</code> a list of <code>[name, how many they take, [askers, best first]]</code>. Somebody who isn’t on a list is never acceptable to whoever wrote it. → a <code>Map</code> from each asker to a place or to <code>null</code>. There may be no pair that would both rather have each other: an asker who prefers the place to what he’s got, while the place has room left or prefers him to one of those it has. Of all such solutions, return the one that’s best for the askers.`,
   stub: `function place(askers, places) {\n  return new Map(askers.map(([a, list]) => [a, list[0] ?? null]));\n}\n`,
   tests: [
    ['Two and two', () => { const r = place([['Ana', ['North', 'South']], ['Ben', ['North', 'South']]], [['North', 1, ['Ben', 'Ana']], ['South', 1, ['Ana', 'Ben']]]); return r.get('Ana') === 'South' && r.get('Ben') === 'North' }],
    ['Best for those who ask', () => { const r = place([['Ana', ['North', 'South']], ['Ben', ['South', 'North']]], [['North', 1, ['Ben', 'Ana']], ['South', 1, ['Ana', 'Ben']]]); return r.get('Ana') === 'North' && r.get('Ben') === 'South' }],
    ['More than one fits in', () => { const r = place([['A', ['X', 'Y']], ['B', ['X']], ['C', ['X', 'Y']], ['D', ['Y', 'X']]], [['X', 2, ['D', 'C', 'B', 'A']], ['Y', 1, ['A', 'D', 'C']]]); return JSON.stringify([...r].sort()) === '[["A","Y"],["B",null],["C","X"],["D","X"]]' }],
    ['Not on the list', () => { const r = place([['A', ['X']], ['B', []], ['C', ['Z']]], [['X', 3, ['B']], ['Z', 0, ['C']]]); return r.size === 3 && [...r.values()].every(x => x === null) }],
    ['Stable, and the best of all stable ones, 150 times', () => { let s = 11; const R = k => (s = s * 48271 % 2147483647) % k, mix = l => { l = [...l]; for (let i = l.length - 1; i > 0; i--) { const j = R(i + 1); [l[i], l[j]] = [l[j], l[i]] } return l }; for (let i = 0; i < 150; i++) { const As = ['a', 'b', 'c', 'd'].slice(0, 2 + R(3)), Ps = ['x', 'y', 'z'].slice(0, 1 + R(3)), A = As.map(n => [n, mix(Ps).filter(() => R(10) < 8)]), P = Ps.map(n => [n, 1 + R(2), mix(As).filter(() => R(10) < 8)]); const ok = m => { for (const [a, l] of A) if (m[a] && (!l.includes(m[a]) || !P.find(p => p[0] === m[a])[2].includes(a))) return false; for (const [n, q, l] of P) { const has = As.filter(a => m[a] === n); if (has.length > q) return false; for (const [a, la] of A) { if (m[a] === n || !l.includes(a) || !la.includes(n)) continue; const wants = !m[a] || la.indexOf(n) < la.indexOf(m[a]); if (wants && (has.length < q || has.some(h => l.indexOf(h) > l.indexOf(a)))) return false } } return true }; const all = []; const go = (k, m) => { if (k === As.length) { if (ok(m)) all.push({ ...m }); return } for (const x of [null, ...Ps]) { m[As[k]] = x; go(k + 1, m) } }; go(0, {}); const r = place(A, P); if (r.size !== As.length) return false; const mine = Object.fromEntries(r); if (!ok(mine)) return false; const pos = (a, x) => x ? A.find(y => y[0] === a)[1].indexOf(x) : 99; for (const m of all) for (const a of As) if (pos(a, m[a]) < pos(a, mine[a])) return false } return true }]] } },
  'F4b-4': { code: { contract: `A task is <code>[name, days, [names of the tasks that have to be finished before]]</code>, with at least one day. <code>plan(tasks, helpers)</code>: every helper does one task at a time and doesn’t stop in the middle. Whenever somebody’s free, start the tasks that are ready, and take first the one with the longest way to the end: its own days plus those of the longest chain of tasks that wait for it, directly or over others. If two are equal, the one that’s first in <code>tasks</code>. → <code>{start, end, chain}</code>: a <code>Map</code> from name to the day on which it starts (from 0), the day on which everything’s finished, and the days of the longest chain. If tasks wait for each other in a circle, throw an <code>Error</code>. <code>needless(tasks)</code> → the list of <code>[before, task]</code> that may be crossed out because they follow from the others, in the order in which they’re written.`,
   stub: `function plan(tasks, helpers) {\n  const start = new Map();\n  let day = 0;\n  for (const [name, days] of tasks) { start.set(name, day); day += days; }\n  return { start, end: day, chain: 0 };\n}\nfunction needless(tasks) {\n  return [];\n}\n`,
   tests: [
    ['The shop, with two helpers', () => { const t = [['photos', 3, []], ['texts', 2, []], ['design', 4, []], ['pages', 5, ['design']], ['content', 2, ['photos', 'texts', 'pages']], ['payment', 6, []], ['test', 2, ['content', 'payment']], ['announce', 1, ['test']]], r = plan(t, 2); return r.end === 16 && r.chain === 14 && t.map(x => r.start.get(x[0])).join() === '6,9,0,4,11,0,13,15' }],
    ['One helper, and more than enough', () => { const t = [['photos', 3, []], ['texts', 2, []], ['design', 4, []], ['pages', 5, ['design']], ['content', 2, ['photos', 'texts', 'pages']], ['payment', 6, []], ['test', 2, ['content', 'payment']], ['announce', 1, ['test']]]; return plan(t, 1).end === 25 && plan(t, 3).end === 14 && plan(t, 99).end === 14 && plan([], 2).end === 0 }],
    ['A circle', () => { for (const f of [() => plan([['a', 1, ['b']], ['b', 1, ['a']]], 2), () => plan([['x', 1, []], ['a', 1, ['a']]], 1)]) { try { f(); return false } catch (e) { if (!(e instanceof Error) || e instanceof RangeError || e instanceof TypeError) return false } } return true }],
    ['Every plan can be carried out, 200 times', () => { let s = 21; const R = k => (s = s * 48271 % 2147483647) % k; for (let i = 0; i < 200; i++) { const n = 1 + R(9), h = 1 + R(4), t = Array.from({ length: n }, (_, j) => ['t' + j, 1 + R(6), Array.from({ length: j }, (_, k) => 't' + k).filter(() => R(10) < 3)]), D = new Map(t.map(x => [x[0], x[1]])), r = plan(t, h), work = t.reduce((a, x) => a + x[1], 0); const len = new Map(); for (const [m, d, nd] of t) len.set(m, d + Math.max(0, ...nd.map(x => len.get(x)))); const chain = Math.max(...len.values()); if (r.chain !== chain || r.start.size !== n || r.end !== Math.max(...t.map(x => r.start.get(x[0]) + x[1]))) return false; if (t.some(([m, , nd]) => nd.some(x => r.start.get(x) + D.get(x) > r.start.get(m)))) return false; for (let day = 0; day < r.end; day++) { const busy = t.filter(x => r.start.get(x[0]) <= day && day < r.start.get(x[0]) + x[1]).length; if (busy > h || busy === 0) return false } if (r.end < chain || r.end * h < work || r.end * h > work + (h - 1) * chain) return false } return true }],
    ['What may be crossed out', () => { const t = [['c', 1, ['a', 'b']], ['a', 1, []], ['b', 1, ['a']], ['d', 1, ['a', 'c', 'b']]]; return JSON.stringify(needless(t)) === '[["a","c"],["a","d"],["b","d"]]' && needless([['x', 1, []], ['y', 1, ['x']]]).length === 0 && JSON.stringify(needless([['a', 1, []], ['b', 1, ['a']], ['c', 1, ['b']], ['d', 1, ['a', 'c']]])) === '[["a","d"]]' }]] } },
  'F4b-5': { code: { contract: `<code>n</code> places, 0 to n − 1, and <code>cables</code>, a list of pairs <code>[a, b]</code> that carry in both directions. There may be several between the same two places. <code>weakSpots(n, cables)</code> → the rising list of the <i>positions</i> in <code>cables</code> of all those whose failure alone separates two places that were connected. <code>cutsNeeded(n, cables, a, b)</code> → how many cables must fail, at least, until a and b are separated (<code>a !== b</code>); 0 if they aren’t connected at all. It has to manage 20,000 places in <code>weakSpots</code> without running out of stack.`,
   stub: `function weakSpots(n, cables) {\n  return [];\n}\nfunction cutsNeeded(n, cables, a, b) {\n  return 1;\n}\n`,
   tests: [
    ['A triangle with a tail', () => weakSpots(5, [[0, 1], [1, 2], [2, 0], [2, 3], [3, 4]]).join() === '3,4'],
    ['Two cables side by side', () => weakSpots(3, [[0, 1], [1, 0], [1, 2]]).join() === '2' && cutsNeeded(3, [[0, 1], [1, 0], [1, 2]], 0, 1) === 2 && cutsNeeded(3, [[0, 1], [1, 0], [1, 2]], 0, 2) === 1],
    ['The cube', () => { const q = []; for (let i = 0; i < 8; i++) for (const b of [1, 2, 4]) if (i < (i ^ b)) q.push([i, i ^ b]); return weakSpots(8, q).length === 0 && cutsNeeded(8, q, 0, 7) === 3 && cutsNeeded(8, q, 0, 1) === 3 }],
    ['The first way stands in the way', () => cutsNeeded(8, [[0, 1], [1, 2], [2, 3], [0, 4], [4, 5], [5, 2], [1, 6], [6, 7], [7, 3]], 0, 3) === 2],
    ['The same as pulling each of them out, 200 times', () => { let s = 33; const R = k => (s = s * 48271 % 2147483647) % k; const comp = (n, cs) => { const g = Array.from({ length: n }, (_, i) => i), f = x => { while (g[x] !== x) x = g[x]; return x }; for (const [a, b] of cs) g[f(a)] = f(b); return f }; const parts = (n, cs) => { const f = comp(n, cs); return new Set(Array.from({ length: n }, (_, i) => f(i))).size }; for (let i = 0; i < 200; i++) { const n = 2 + R(6), cs = Array.from({ length: 1 + R(8) }, () => { const a = R(n); let b = R(n - 1); if (b >= a) b++; return [a, b] }); const want = cs.map((_, j) => j).filter(j => parts(n, cs.filter((_, k) => k !== j)) > parts(n, cs)); if (weakSpots(n, cs).join() !== want.join()) return false; let best = 99; for (let m = 0; m < 1 << cs.length; m++) { const cut = cs.filter((_, k) => m >> k & 1).length; if (cut >= best) continue; const f = comp(n, cs.filter((_, k) => !(m >> k & 1))); if (f(0) !== f(1)) best = cut } if (cutsNeeded(n, cs, 0, 1) !== best) return false } return true }],
    ['A very long line', () => weakSpots(20000, Array.from({ length: 19999 }, (_, i) => [i, i + 1])).length === 19999]] } },
  'F4b-6': { pset: { items: [
    { q: '30 designers have worked with 12 developers each, on average. There are 90 developers. With how many designers has a developer worked, on average?', ans: 4, tol: 0, sol: '30 × 12 = 360 pairs, and 360 / 90.' },
    { q: 'In a network, 7 machines have 3 cables each and 5 machines have 5 each. How many cables are there?', ans: 23, tol: 0, sol: '(21 + 25) / 2, since each cable has two ends.' },
    { q: 'Each exam clashes with at most 9 others. How many slots are certainly enough, whatever the order?', ans: 10, tol: 0, sol: 'At most 9 slots are taken when it’s an exam’s turn, so one of 10 is free.' },
    { q: 'Seven people stand in a circle, and neighbors don’t get along. How many tables do you need?', ans: 3, tol: 0, sol: '7 is odd, so two aren’t enough.' },
    { q: '20 tasks of one day each, and the longest chain has 6. Three helpers. What’s the smallest number of days that isn’t ruled out?', ans: 7, tol: 0, sol: 'The chain says 6. The work says 20 / 3, so 7.' },
    { q: 'The same tasks. “Never idle while something’s ready” takes how many days at most? (Work plus (helpers − 1) × chain, divided by helpers, rounded down.)', ans: 10, tol: 0, sol: '(20 + 2 × 6) / 3 = 10.67, and it’s whole days.' },
    { q: '200 places are connected with as few cables as possible. How many, and how many of those are weak spots? (It’s the same number.)', ans: 199, tol: 0, sol: 'A tree, and in a tree each cable’s on no circle.' },
    { q: 'You’d like 200 places in which no single cable matters. How many cables are enough, at the very least?', ans: 200, tol: 0, sol: 'A ring. With 199 it’s a tree at best.' },
    { q: '64 inputs and 64 outputs. How many small switches does a butterfly have? (N × (log₂ N + 1))', ans: 448, tol: 0, sol: '64 × 7.' },
    { q: 'A circuit has 12 parts and 31 connections between different pairs of them. By how many connections is that too many for a single layer? (3v − 6)', ans: 1, tol: 0, sol: '3 × 12 − 6 = 30. And even 30 isn’t a promise that it works.' }] } },
  'F4b-7': { rubric: { given: '<p>A conference for two days, in one building. 60 talks in 5 rooms, and 12 time slots, so there are exactly 60 places. Each speaker has said on which of the slots he can come. Of the 800 guests, 500 have marked the talks that they want to see. There are 40 volunteers for 25 jobs; some of the jobs need training, and the training has to take place before. A rule says that no volunteer works two slots in a row. The organizer writes: “Please make us a plan in which everybody’s happy.”</p>', prompt: 'What are the dots and what are the lines, for each part of it? Which parts can be solved exactly and quickly, which can’t, and what do you do about those? What do you show the organizer when it can’t be done? And what does “happy” mean, as a number?', points: [
    'Splits it into parts: talks to slots and rooms, volunteers to jobs, training before work', 'Talks clash if many guests want both, or if they have the same speaker; the strength of a clash is the number of guests', 'Says that it’s like coloring with a fixed number of slots and rooms, hard in general, so a good start and then improving by swapping', 'Speakers to slots is a matching, which is exact and quick, and shows a group with too few slots if it fails', 'Volunteers to jobs is a matching as well; the rule about two slots in a row makes it harder, and the answer says so', 'Training is a plan with chains; the longest one says when it must start', 'Defines happy, for instance: the share of marked talks that a guest can really attend, and the worst guest as well as the average', 'A lower bound or a comparison to judge the result by, such as a random plan', 'If it’s impossible: names the group and the slots, in a sentence that the organizer can act on', 'What happens when a speaker cancels on the day: change as little as possible, instead of a whole new plan'] } } }
}, {
why: `A school needs a timetable for its exams. A hospital has beds for twenty young doctors, and forty want them. Six people are supposed to build a stage by Friday. And somebody asks whether the office will still be online if a digger hits that one cable. They’re four quite different worries, and in each of them you draw dots and lines, and then somebody has already thought about it. In F4 you looked for a way through the map. Here you’ll look at the map itself. It follows four chapters of MIT’s book on mathematics for computer science.`,
order: '1 2 3 4 5 6 F4b-1 7 8 9 F4b-2 10 11 F4b-3 12 13 14 15 F4b-4 16 17 F4b-5 18 19 F4b-6 F4b-7 20 v',
lesson: `
<h3>1. Whose fault is it?</h3>
<p>A company has 40 designers and 200 developers. Somebody’s counted who’s ever worked with whom, and it’s in the newsletter: “On average, a designer has worked with 15 developers. But a developer has only worked with 3 designers!” Then there’s a paragraph about what’s wrong with the developers.</p>
<p>Draw it. 40 dots on the left, 200 on the right, and a line for each two who’ve worked together. How many lines are there? Count them on the left: 40 times 15, so 600. Now count them on the right: 200 times 3. That’s 600 as well. Of course it is, they’re the same lines!</p>
<p>So the two numbers in the newsletter say only one thing, and it’s that there are five times as many developers as designers. 15 is five times 3. It’d be like that whatever the developers did.</p>
<p>The MIT book tells this about some large and expensive surveys, which found that one half of the country had far more partners than the other half. It can’t be. Each couple has one end on each side. So people weren’t telling the truth, or something went wrong with the survey, and the sums alone show it.</p>
<p>When you get a table with averages like these, count the lines from both sides. It takes a minute.</p>

<h3>2. An odd number of odd ones</h3>
<p>Here’s the same trick with only one kind of dot. At a party, some people shake hands. Afterward everybody writes down how many hands they’ve shaken, and you add it all up. What can you say about the sum?</p>
<p>It’s even. Each handshake is in there twice, once from each of the two. So the sum is twice the number of handshakes. The number of lines at a dot is called its <b>degree</b>, and the book calls this the handshaking lemma.</p>
<p>It sounds like a riddle for children. But suppose that you’re reading a list of machines and the number of cables that are plugged into each: 3, 2, 2, 4, 2. That’s 13. So the list’s wrong, and you know it without having gone into the server room. Somebody’s miscounted, or there’s a cable with only one end plugged in.</p>
${run('Four lists of degrees. Which of them can’t be right?', `
lists = {
    'cellar':  [3, 2, 2, 4, 2],
    'office':  [3, 3, 2, 2, 2],
    'roof':    [1, 1, 1, 1],
    'storage': [5, 1, 1, 1],
}
for name, degrees in lists.items():
    lines = sum(degrees) / 2
    most = len(degrees) - 1
    ok = lines == int(lines) and max(degrees) <= most
    print(name, lines, 'fine so far' if ok else 'impossible')
`)}
<p>The storage room fails for another reason. There are four machines, so nobody can be connected to five others.</p>

<h3>3. Exams</h3>
<p>Five exams: Math, Art, Bio, Chem and Law. Some students take Math and Art, so those two can’t be at the same time. Others take Art and Bio, or Math and Bio, or Bio and Chem, or Chem and Law. How many mornings do you need?</p>
<p>Make a dot for each exam, and a line between two if they <i>can’t</i> be at the same time. So now a line means a clash, and not a road.</p>
${c(`Math --- Art
   \\     /
     Bio --- Chem --- Law`)}
<p>Take a red pen for Monday, a blue one for Tuesday, a green one for Wednesday, and color in the dots, so that no line has the same color at both ends. That’s why people call it <b>graph coloring</b>, although hardly anybody’s ever used it for colors. Math red, Art blue, Bio green. Then Chem can be red again, and Law blue. Three mornings.</p>
<p>Could it be done with two? No, and you can show it to anybody. Math, Art and Bio all clash with each other. So each of them needs a morning of its own. That triangle is the proof. When your boss asks, “Are you sure that it needs three?”, you don’t explain your program. You show him the triangle.</p>

<h3>4. In which order?</h3>
<p>How would a program do it? The simplest one goes through the dots, and gives each of them the first color that no neighbor has yet. Is that good?</p>
${run('Eight companies, and each sends two people, a and b. Everybody gets along, except that each a can’t sit with the b of any other company. Two tables are enough: all a’s at one, all b’s at the other. What does the simple program do?', `
n = 8
near = {}
for i in range(n):
    near['a%d' % i] = ['b%d' % j for j in range(n) if j != i]
    near['b%d' % i] = ['a%d' % j for j in range(n) if j != i]

def tables(order):
    table = {}
    for v in order:
        used = {table[u] for u in near[v] if u in table}
        k = 0
        while k in used:
            k += 1
        table[v] = k
    return max(table.values()) + 1

by_company = [s + str(i) for i in range(n) for s in 'ab']
by_letter  = [s + str(i) for s in 'ab' for i in range(n)]
print('company by company:', tables(by_company))
print('first all the a’s: ', tables(by_letter))
`)}
<p>Eight tables, or two. It’s the same program and the same guests, and only the order is different. With 80 companies it’d be eighty or two.</p>
<p>That’s an extreme case, made up to annoy the program. What about an ordinary one? I took 60 exams and 300 students with four exams each, and tried 2,000 random orders. The best needed 16 slots, and the worst 23. So the order matters, and nobody tells you which one is good.</p>

<h3>5. The easy ones last</h3>
<p>Look at what happens at the moment when a dot gets its color. All that matters is how many of its neighbors already have one. If it’s three, then one of the first four colors must be free.</p>
<p>So if no exam clashes with more than nine others, ten slots are always enough, in <i>any</i> order. That’s a promise that you can make without running anything.</p>
<p>You can do better. Whoever clashes with few others is easy to place, so leave him until the end. Take the dot with the fewest neighbors, put it aside, and rub out its lines. Now somebody else has the fewest. Put him aside as well, and so on, until the page is empty. Then go backward. The last one put aside gets its color first.</p>
<p>When it’s somebody’s turn, who of his neighbors already has a color? Exactly those who were still on the page when he was put aside. And those were few, because that’s why you took him. So look at the largest number that turned up while you were putting aside. One more than that is always enough.</p>
<p>Try it with the eight companies. Or with a star, one in the middle and a hundred around it: the middle one has a hundred neighbors, so the first promise says 101 colors. The second one says 2.</p>
<p>For my 60 exams, this order gave 18. That isn’t the best, since a random one had found 16. But I only had to run it once.</p>

<h3>6. Two are easy, three are not</h3>
<p>Can it be done with <i>two</i> colors? That one you can always find out, and quickly. Start anywhere with red. All its neighbors have to be blue. All of theirs have to be red. You never have a choice, so either it works out or you run into a line with red at both ends.</p>
<p>And then? Go back from both ends to where you started. The two ways are equally long, or they differ by an even number, and with the line between them you’ve got a circle with an <i>odd</i> number of dots. Around an odd circle red and blue can’t take turns. So there’s your proof again, and it’s something that one can look at: these five people, in this order.</p>
<p>The book shows that it’s always like that. Either there are two colors, or there’s an odd circle. There’s nothing in between.</p>
<p>And with three colors? Nobody knows a quick way. It’s one of those problems from the end of F4: if you could do this, you could do all of them. It doesn’t get easier even if the map’s flat, with no lines crossing. So between two and three there’s a cliff, and you can’t see it in the question at all. Would you have guessed?</p>
<p>It’s the same question in places where nobody talks about colors. A compiler has sixteen registers and forty variables, and two that are needed at the same time can’t share one. Radio stations that overlap need different frequencies. The book tells about Akamai: 65,000 servers had to be updated, an hour each, and some of them must never be down together. They drew the clashes, colored them, and needed eight colors. So it was done in eight waves.</p>

<h3>7. First come, first served</h3>
<p>Now lines that mean something nice. You’ve got helpers and jobs, and there’s a line if somebody can do a job. Everybody gets one job at most, and you want as many helpers as possible to have one.</p>
<p>Ana can do the door or the bar. Ben can only do the door. Ana comes first and takes the door. Now Ben stands there.</p>
<p>It’s a small case, but how much does it cost if there are more? I made up 20 helpers and 20 jobs, where everybody could do two of them, a thousand times. If each takes the first one that’s free, then 15.5 have a job on average. The best possible was 17.1. So every time, one or two are standing around, although there’d be something for them.</p>
<p>What would you do with Ana and Ben, as a human being? You’d go to Ana and say, “Would you mind taking the bar?” That’s the whole idea! And if the bar’s taken as well, by Cem, then you ask Cem whether he could do something else. And so on, until somebody says, “Sure, the cloakroom’s still free.” Then they all move up by one, and at the end of the row there’s a place for Ben.</p>

<h3>8. Would you mind?</h3>
<p>As a program it’s ten lines, and it asks exactly in that way:</p>
${run('Who ends up where? Follow it on paper when it’s Dia’s turn.', `
can = {
    'Ana': ['door', 'bar'],
    'Ben': ['door'],
    'Cem': ['bar', 'coats'],
    'Dia': ['bar', 'door'],
}
who = {}                       # job -> person

def find(person, asked):
    for job in can[person]:
        if job in asked:
            continue
        asked.add(job)
        if job not in who or find(who[job], asked):
            who[job] = person
            return True
    return False

for p in can:
    print(p, 'gets one' if find(p, set()) else 'is left over', who)
`)}
<p>Ana’s at the door, and then Ben comes, and she moves to the bar. When Cem comes, he asks for the bar, and Ana would have to go back to the door, where Ben can’t move. So Cem takes the coats. And Dia? She asks for the bar. Ana could go to the door, but Ben can’t go anywhere. Then there’s nothing left to ask.</p>
<p>The list <code>asked</code> is important. Without it, they’d send each other around in a circle for ever.</p>
<p>In F5 you can turn the same thing into water pipes, if you like. It’s the same search in different clothes. Here it’s enough to know that if this asking finds nothing for somebody, then nobody could find anything. That’s not obvious, and it’s what the next page is about.</p>

<h3>9. Why it can’t be done</h3>
<p>Dia’s left over. Is the program too stupid, or is it really impossible?</p>
<p>Look at whom we’ve asked, and about what. Dia, Ana and Ben. And which jobs can those three do? Door and bar. That’s all. Three people who only know two jobs between them. So one of them has to be left over, and no program in the world can change that.</p>
<p>It always ends like this. When the asking gets stuck, you’ve asked about some jobs, and behind each of them stands somebody, and you’ve asked all of those as well. So it’s all those people plus the new one, and there’s one person more than there are jobs. The book calls that a <b>bottleneck</b>. And the theorem’s from a man called Philip Hall: if there’s no bottleneck anywhere, then everybody gets a job.</p>
<p>It works as a promise, too. Suppose every helper can do at least four jobs, and there’s no job that more than four can do. Then everybody gets one, and you don’t even have to try. (Take any group. At least four lines for each go out, at most four arrive at each job. So there can’t be fewer jobs than people.)</p>
<p>For you the other direction is the useful one. “Not possible” is an answer that makes people angry. “Dia, Ana and Ben can only do the door and the bar, so either train one of them for something else or tell one that he’s free tonight.” That’s something that somebody can do something about.</p>

<h3>10. Rather you than him</h3>
<p>So far, a job was a job. But people have wishes, and so do the others. Young doctors want to go to certain hospitals, and the hospitals have a list of those whom they’d like.</p>
<p>Suppose you’ve found places for everybody. Then Ana, who’s in the South, calls the North. “I’d much rather be with you.” And the North says, “And we’d much rather have you than Ben!” So they agree between the two of them, and your beautiful plan’s in ruins. It really was like that with the doctors in America, year after year, until somebody found a method for it.</p>
<p>A plan is <b>stable</b> if there’s no such pair, nobody who’d both rather have each other. Is there always one? It’s not clear at all. If you’re dividing up people into rooms for two, and everybody has a list of everybody, there may be none. But with two sides there always is, and here’s how you get it.</p>
<p>Everybody asks at the place he likes best. Each place keeps the best of those who’ve asked, and tells him, “Maybe.” All others get a no. Whoever’s got a no crosses that place out and asks at the next one on his list. A place that gets a better offer may throw out its “maybe”. And that goes on until nobody’s been turned away any more.</p>
<p>Why’s it stable at the end? Take Ana, who’d rather be in the North. Then she asked there before, because she goes down her list from the top. And the North turned her away, so it had somebody better, and since then it’s only ever traded up. So the North doesn’t want her. That’s the whole proof.</p>
<p>David Gale and Lloyd Shapley published it in 1962, and it turned out that the doctors had been using nearly the same thing for ten years. In 2012, Shapley got the Nobel Prize in Economics for work that included this.</p>

<h3>11. Who’s better off?</h3>
<p>In this game, those who ask get one no after the other. The places sit there and choose, and it only ever gets better for them. So it’s a good deal for the places, isn’t it?</p>
${run('100 people ask, and 100 places choose. All lists are random. On which place of their own list do both sides end up, on average?', `
import random
n = 100
rng = random.Random(1)

def once():
    people = [rng.sample(range(n), n) for _ in range(n)]
    places = [rng.sample(range(n), n) for _ in range(n)]
    rank = [{p: i for i, p in enumerate(l)} for l in places]
    asked, has, free = [0] * n, {}, list(range(n))
    while free:
        p = free.pop()
        q = people[p][asked[p]]
        asked[p] += 1
        if q not in has:
            has[q] = p
        elif rank[q][p] < rank[q][has[q]]:
            free.append(has[q])
            has[q] = p
        else:
            free.append(p)
    return sum(asked) / n, sum(rank[q][has[q]] + 1 for q in has) / n

days = [once() for _ in range(20)]
print('those who ask:   ', round(sum(d[0] for d in days) / 20, 1))
print('those who choose:', round(sum(d[1] for d in days) / 20, 1))
`)}
<p>Around 5 and around 20! It’s the other way round. I did it 200 times, and it was 4.9 against 20.6.</p>
<p>There are often several stable plans, and this method finds a very special one among them. Each of those who ask gets the best place that he could have in <i>any</i> stable plan. And each of those who choose gets the worst. The book proves it, and the reason’s roughly this: a place only says no because of somebody who belongs there even more, so nobody’s ever turned away from a place that he could have kept.</p>
<p>So “who asks?” isn’t a detail for the programmers. It decides who’s better off. If you build something like this, for school places or for drivers and rides, then somebody should have decided that, and it should be written down where everybody can read it.</p>

<h3>12. With enough hands</h3>
<p>Now arrows again, as in F4. A shop’s supposed to go online, and some things have to be finished before others can begin. The number’s the days.</p>
${tab(['Task', 'Days', 'After'], [['photos', '3', ''], ['texts', '2', ''], ['design', '4', ''], ['pages', '5', 'design'], ['content', '2', 'photos, texts, pages'], ['payment', '6', ''], ['test', '2', 'content, payment'], ['announce', '1', 'test']])}
<p>In F4 you brought things like these into an order, for one person. That’d be 25 days. But suppose there are as many people as you like. How soon can you be finished?</p>
<p>Start everything as early as you can. Photos, texts, design and payment on day 0. Pages on day 4. Content on day 9, when the last of its three is done. Test on day 11, announce on day 13. So it’s all done on day 14.</p>
<p>It can’t be faster, and the reason’s a chain: design, pages, content, test, announce. 4 and 5 and 2 and 2 and 1, that’s 14, and each of them has to wait for the one before. It’s called the <b>critical path</b>. With enough hands, the time is exactly the longest chain, always.</p>
<p>That tells you where it’s worth doing something. If the payment takes 8 days and not 6, nobody notices. It has time until day 11. If the design takes one day more, everything’s one day later. So when somebody asks you whether an extra designer would help, or a better tool for the tests, look whether it’s on the chain.</p>
<p>The same goes for your build server, by the way. If it takes 14 minutes and you buy ten more machines, it may still take 14.</p>

<h3>13. With too few</h3>
<p>You’ve got two people. So what now? There are two things that you can’t beat. The chain, 14 days. And the work: 25 days of it for two people, that’s 12 and a half. The larger one counts, so 14 is the least.</p>
<p>Is 14 possible? A sensible rule would be: whenever somebody’s free, he takes the task with the longest way to the end. Try that on paper. Design has 14 days to go, pages 10. Payment has 6 and then test and announce, so 9. Photos have 3 and then content, test, announce, so 8. Texts 7.</p>
${c(`day   Ana            Ben
 0    design         payment
 4    pages
 6                   photos
 9    texts          (nothing's ready)
11    content        (nothing's ready)
13    test           (nothing's ready)
15    announce
16    done`)}
<p>Sixteen. Now do it with your head instead of with a rule. Ben takes the photos first, then the texts, and <i>then</i> the payment, from 5 to 11. Ana does the design, the pages and the content, and is finished on day 11 as well. Test, announce: 14!</p>
<p>So the rule isn’t perfect. Could there be one that is? For two people and tasks of different lengths, it’s again one of the hard problems. But you can promise something. Whoever’s following <i>any</i> rule that never leaves somebody idle while there’s something to do is at most twice as slow as the best plan. Every day, either everybody’s working, and there can only be so many of those days, or somebody’s idle, and then the longest chain is getting shorter.</p>

<h3>14. One more helper</h3>
<p>So what happens if another helper comes? It gets faster, or at worst it stays the same. Right?</p>
${run('Nine tasks. a takes 3 days and i has to wait for it. d takes 2, and e, f, g and h wait for that. Whoever’s free takes the next one on the list that’s ready. How long does it take with 1, 2, 3, 4 and 5 helpers?', `
def days(tasks, helpers):
    done, running, now = set(), [], 0
    todo = list(tasks)
    while todo or running:
        for t in todo[:]:
            name, length, needs = t
            if len(running) < helpers and set(needs) <= done:
                running.append((now + length, name))
                todo.remove(t)
        now = min(running)[0]
        done |= {n for end, n in running if end == now}
        running = [r for r in running if r[0] > now]
    return now

tasks = [('a', 3, ''), ('b', 2, ''), ('c', 2, ''), ('d', 2, ''),
         ('e', 4, 'd'), ('f', 4, 'd'), ('g', 4, 'd'), ('h', 4, 'd'),
         ('i', 9, 'a')]
for h in (1, 2, 3, 4, 5):
    print(h, 'helpers:', days(tasks, h), 'days')
`)}
<p>With three it’s 12 days, and with four it’s 15. Nobody was lazy, and nobody made a mistake!</p>
<p>Draw both plans, it’s worth the five minutes. With four helpers, b, c and d are all done on day 2, and the three who did them grab e, f and g. On day 3, a is finished, and now the big one could begin. But h is still lying there, and it’s further up on the list. So that one’s taken, and i has to wait until day 6. With three helpers, d only gets its turn on day 2. So on day 3, e, f, g and h aren’t ready yet, and the one who’s just finished a can begin with the big one at once.</p>
<p>Ronald Graham, a mathematician at Bell Labs, found these nine tasks in the 1960s. Something similar can happen if all the tasks get <i>shorter</i>. So if your build is slower after you’ve bought a machine, you needn’t doubt yourself. Look at the order. Put the long chain first.</p>

<h3>15. Arrows that say nothing</h3>
<p>Plans grow. At some point somebody’s written that the test has to wait for the design. That’s true, but it was clear already, since the test waits for the content, the content for the pages and the pages for the design. The arrow does no harm, but with fifty of those nobody can read the picture any more.</p>
<p>You may cross out an arrow if there’s still another way from its beginning to its end. In what order do you cross them out? For plans without circles it doesn’t matter. There’s exactly one smallest set of arrows that says the same thing, and you’ll always end up there. With circles that’s no longer true.</p>
<p>What you’re using all the time here is “comes before, maybe over others”. The book calls something like that a <b>partial order</b>. If a comes before b and b before c, then a comes before c. Nothing comes before itself. And “partial”, because there are pairs of which neither comes first, like photos and payment. Those are the ones that can be done at the same time.</p>
<p>You’ll meet it again in places that have nothing to do with plans. Git’s commits are like that: one’s an ancestor of another, or neither is, and then you’ve got to merge. Folders that lie in folders. Versions of a file on two phones that were offline. Each time the interesting question is what you do with two of which neither comes first.</p>
${box('With ten tasks, can it be that there’s no chain of four and no four that can be done at the same time?', 'No. Sort them by the longest chain that ends at each. If no chain is longer than three, there are only three levels, and in one of them there must be at least four of the ten. Two on the same level never wait for each other. So it’s either a chain of four or four at once. In the book this is called Dilworth’s lemma.')}

<h3>16. The digger</h3>
<p>Seven offices, connected by cables. Everybody can reach everybody. One morning a digger comes, and hits one of them. Does anybody notice?</p>
${c(`0 --- 1         4 --- 5
 \\   /           \\   /
   2 ----- 3 ----- 6`)}
<p>If it hits the one between 0 and 1, then 0 simply talks over 2. Between 2 and 3, half the company’s gone.</p>
<p>What’s the difference? The first one’s on a circle. If it breaks, you go round the other way. The second isn’t on any circle. Such a cable’s called a <b>bridge</b>. You want to know all of them, before the digger does.</p>
<p>You could take out each cable in turn and see whether everything still hangs together. That’s right, and for a small network it’s good enough. But it can be done in a single walk. Go through the network as in the maze, and give each place a number when you first get there. And for each place remember the smallest number that you can reach from there or from anything that lies behind it, without using the cable that you came in by. If you come back from a place, and nothing from behind it reaches further back than that place itself, then the cable was the only way.</p>
<p>Mind what “the cable that you came in by” means. If there are <i>two</i> cables to the same neighbor, the second one’s a real way back. So remember the cable, and not the neighbor. That’s the mistake that nearly everybody makes here.</p>
<p>And for the whole office to hang together at all, seven places need six cables at least. Each cable can connect two pieces at most, so with each one there’s one piece fewer. With exactly six, each one’s a bridge.</p>

<h3>17. How many diggers?</h3>
<p>Between two places there’s no bridge. Fine, so it survives one digger. And two?</p>
<p>Look for ways from one to the other that don’t share a single cable. If you find three of them, then three cables have to be cut, at least, since each of the ways has to be broken somewhere. So three ways mean at least three diggers. And the other way round? If you can’t find a fourth, are three diggers always enough? They are, and that isn’t obvious at all. It’s called Menger’s theorem. You may know it already from the pipes in F5: as much water as the narrowest place lets through.</p>
<p>How do you find the ways? Nearly as with the helpers. Look for one. Look for the next one, and if it’s only possible by running <i>against</i> an earlier way, do that, and the two swap their ends.</p>
<p>In practice, people call the number of separate ways <b>redundancy</b>, and it’s often a lie. Two lines from two different companies, and both lie in the same ditch. On your picture, those are two cables. For the digger, they’re one. So when somebody shows you such a picture, ask what the lines share: the ditch, the building, the power, the password. Then draw that.</p>

<h3>18. Everybody at the same time</h3>
<p>One more question about networks, and this one’s from inside the machines. 1,024 processors want to send something to 1,024 others, each to a different one, all at the same moment. You’ve only got small switches, with two or three lines going in and coming out. How do you connect them?</p>
<p>As a tree, people say first. Everybody’s connected, no way is longer than 22 steps, and it’s cheap. But suppose the left half wants to talk to the right half. Then everything goes through the one at the top, all 1,024! So it isn’t enough to ask how long the way is. You’ve also got to ask how many are on it. That’s called <b>congestion</b>.</p>
${tab(['N = 1,024', 'Steps', 'Switches', 'Worst crowd'], [['tree', '22', '2,047', '1,024'], ['grid', '2,048', '1,048,576', '2'], ['butterfly', '12', '11,264', '32'], ['Beneš', '21', '20,480', '1']])}
<p>The grid’s the opposite. There’s hardly ever a crowd, and you need a million switches. The butterfly’s in between. And the last one was found by Václav Beneš in the 1960s, at Bell Labs. He put two butterflies back to back. And then nobody ever has to wait for anybody, whoever wants to talk to whom.</p>
<p>And how do you find the ways in it? The first step’s to decide for each parcel whether it goes through the upper half or the lower half. Some pairs can’t go through the same half, because they’d meet at the entrance, and some because they’d meet at the exit. Draw a line between those. Now you need two colors, and it always works, because every circle in this drawing is even. You didn’t expect to see that again here, did you?</p>
<p>In a modern data center you’ll find relatives of it, with names like leaf and spine. What’s left of it for everyday life is the question: “What does everybody have to go through?”</p>

<h3>19. Without crossing</h3>
<p>Three houses, and three works, for water, gas and electricity. Each house needs a line to each of the works. Can you draw it without two lines crossing? Try it, really. Take a minute.</p>
<p>It doesn’t work. But how do you <i>know</i>? Maybe you just weren’t clever enough.</p>
<p>Draw any map without crossings, where everything hangs together. Count the dots, the lines, and the areas, including the one outside. Dots minus lines plus areas is 2. Always. A triangle: 3 − 3 + 2. Put a dot in the middle and connect it to the corners: 4 − 6 + 4. Each new line either adds a new dot or cuts an area in two, so the sum never changes. This is from Euler.</p>
<p>Now the houses. 6 dots, 9 lines. So there’d have to be 5 areas. What does the edge of an area look like? It goes house, works, house, works, so it’s at least 4 lines long. 5 areas with 4 lines each are 20, and each line’s the edge of two areas at most. So you’d need 10 lines. There are 9. It’s impossible, and you can stop trying.</p>
<p>In general, with v dots there are at most 3v − 6 lines. So flat maps never have many lines, about three for each dot. That’s why street maps are so pleasant for programs. It’s also why circuit boards have several layers. And it’s nice to know before you ask a program to draw your 40 services with 300 arrows “a bit more clearly”. 3 · 40 − 6 is 114. It’ll always be a hairball. Leave something out instead.</p>
${more(`${a(OCW, 'the course')} with the book as a file. Chapters 9 to 12 are what these pages rest on, and the problems at the end of chapter 11 are good ones, especially those about stable pairs.`)}

<h3>20. Saying it out loud</h3>
${ask('You have to update 2,000 servers, and some of them must never be down at the same time. How do you plan it?', 'I’d make a graph with a line between any two that can’t be down together, and color it. Each color’s one wave. The smallest number of colors is hard to find, but a simple method gives a good answer: always take away the server with the fewest clashes, and then color them in the reverse order. I can also say how good that is, because a group in which everybody clashes with everybody is a lower bound. And between the waves I’d wait and look whether everything’s healthy.', 'What if the capacity says that no more than 200 may be down at once?')}
${ask('Assign drivers to rides. Everybody takes the nearest one that’s free. What’s wrong with that?', 'The first one may take a ride that’s the only possible one for somebody else. If I only want as many pairs as possible, I let drivers swap along a chain until somebody finds a free one. If distances count, it’s an assignment problem with costs, and there are exact methods for that. In practice I’d collect requests for a few seconds and then match them together, because a better choice is worth more than those seconds.', 'And if it isn’t possible to serve everybody, what do you tell the boss?')}
${ask('Our build takes 30 minutes on 10 machines. Will it be faster with 20?', 'Only if it isn’t the longest chain that decides. I’d write down the tasks with their times and what they wait for, and compute the longest chain. If that’s 28 minutes, more machines won’t help, and I’d split or speed up something on that chain. If the chain’s 8 minutes and the total work is 300 machine minutes, then 20 machines can get close to 15.', 'Could it get slower with more machines?')}
${ask('How would you find single points of failure in a network?', 'As a graph. A cable is one if it’s on no circle, and all of those can be found in a single depth-first walk. For machines there’s a similar test. Between two important places I’d count the separate ways, which is how many failures it takes. Then I’d check what the picture doesn’t show, for instance two cables in the same duct or two servers on the same power supply.', 'The network team says that there are two lines. What do you ask?')}`,
project: { name: 'eventplan', goal: 'A planner for a real event, a school day, a party, a tournament, which finds a plan, or says in one sentence why there isn’t one.', stages: [
 ['F4b-1', 'the clashes', '<p>Take something real with at least 30 things that can’t all happen at the same time: the courses at your college, the games of a league, the talks of a conference whose program is online. Read it from a file with one clash per line, and write a timetable as an HTML page.</p>', ['The page shows the slots, and the group that proves that fewer than so many are impossible.', 'I ran it with 1,000 random orders as well, and the README says how my order compares.']],
 ['F4b-2', 'the helpers', '<p>A second file: who can do what. The plan names everybody’s job. If it’s impossible, it prints the sentence with the names and the jobs, in words that somebody without a computer understands.</p>', ['Somebody else read that sentence, and could say what to do about it.']],
 ['F4b-3', 'the wishes', '<p>Now both sides have lists. Add a switch for who asks, and print for both sides on which place of their own list they’ve ended up, on average and at worst.</p>', ['The README says who’s better off with which setting, with my numbers.']],
 ['F4b-4', 'the week before', '<p>The preparations as tasks that wait for each other. Draw the plan as bars, one row for each helper, and mark the longest chain.</p>', ['I changed the number of helpers from 1 to 6, and there’s a small table of the results.', 'For at most eight tasks, a second program tries all plans, and I know how far mine is from the best.']],
 ['F4b-5', 'the digger', '<p>Take a real network from OpenStreetMap or from the map of a metro, and mark everything that’s a bridge.</p>', ['The picture’s in the README, with one sentence about the worst of them.']]] },
tasks: {
'F4b-1': { title: 'The timetable', task: 'Put exams into slots so that nobody has two at once. And then the easy case: can everybody be put into two groups, and if not, who’s the reason?</p><p>Math, Art and Bio clash with each other. Law only clashes with Chem, so Law’s put aside first, and then Chem. The rest is a triangle.',
  hints: ['Keep two copies of the neighbors. One gets smaller while you’re putting aside, and the other one you need for coloring.', 'For two groups: give the start 0, and each new neighbor the other number, and remember from whom you came.', 'When two neighbors have the same number, follow both back to the start. Cut off the part that the two ways have in common, but keep the place where they meet, once.'],
  done: ['All checks pass.', 'I found a small example in which the method needs one slot more than necessary.'] },
'F4b-2': { title: 'Would you mind?', task: 'As many people as possible get a job, and if somebody’s left over, say why it can’t be helped.</p><p>Ana, Ben and Cem can only do the door and the bar. Dia could do the sound. So three have a job, and the reason is Ana, Ben and Cem.',
  hints: ['The program in the lesson does most of it. What does it know at the moment when <code>find</code> says no?', 'All jobs that were asked about are taken. By whom? Those people and the new one are your group.', 'If you go on with the others afterward, is the reason still right? The group and its jobs depend only on who can do what.'],
  done: ['All checks pass.', 'I can say why the group always has exactly one person more than jobs.'] },
'F4b-3': { title: 'A place for everybody who asks', task: 'Askers with their lists, and places with a list and with room for one or more. In the end there mustn’t be two who’d both rather have each other.</p><p>Ana and Ben both want to go to the North. The North would rather have Ben. So Ana goes to the South, and she can complain to the North as much as she likes.',
  hints: ['One after the other works as well as all at once. Take somebody who has no place, and let him ask at the next one on his list.', 'A place with room for three keeps three. When a fourth comes, the worst of the four has to go, and he’s without a place again.', 'Whoever’s at the end of his list stays at home.'],
  done: ['All checks pass.', 'I let the places ask for once, and wrote down who was better off.'] },
'F4b-4': { title: 'The week before', task: 'Who begins with what, and when? How long does it take, and how long would it take with any number of helpers? And which arrows could be left out?</p><p>For the shop with two helpers, it’s 16 days by the rule, although 14 would be possible.',
  hints: ['First the way to the end, for each task, with a function that calls itself and remembers what it’s found. If it gets to a task that it’s still busy with, there’s a circle.', 'The clock doesn’t go day by day. It jumps to the next moment at which somebody finishes.', 'An arrow from x is needless if one of the <i>other</i> tasks that it waits for has x before it, maybe over several steps.'],
  done: ['All checks pass.', 'I found the plan with 14 days by hand, and know where the rule went wrong.'] },
'F4b-5': { title: 'The digger', task: 'Which cables are the only way? And how many have to break until two places can’t reach each other any more?</p><p>A triangle with a tail: nobody cares about one side of the triangle. Each cable of the tail counts.',
  hints: ['With 20,000 places in a row, a function that calls itself 20,000 times runs out of stack. Keep your own list of places that you’re in the middle of.', 'Remember the number of the cable you came by, and not the neighbor.', 'For the second one: find a way, mark its cables with a direction, and look again. A cable that’s used in one direction may still be used against it, which cancels both.'],
  done: ['All checks pass.', 'I tried it on a real network, and one of the bridges surprised me.'] },
'F4b-6': { title: 'With a pencil', task: 'Ten short ones about clashes, chains and cables.</p><p>To warm up: 10 people, and everybody shakes hands with everybody. Nine for each, and each handshake has two ends, so that’s 45.',
  hints: ['Count the lines from both sides.'],
  done: ['I did all of them on paper first, and can explain the ones that I’d got wrong.'] },
'F4b-7': { title: 'Everybody’s happy', task: 'A conference, and somebody who’d like a plan in which everybody’s happy. Say what’s possible.',
  hints: ['Which of the parts looks like a page that you’ve read? And which looks like two of them at once?', 'What would you show him if two speakers can only come on the same single slot?'],
  done: ['I wrote it before I looked at the list, and marked it afterward.'] } }
});
}
