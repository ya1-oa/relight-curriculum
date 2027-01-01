// Large systems, E6: batch and streams (CP-0061). Written from: Dean and Ghemawat, MapReduce (2004), sections 1 to 4;
// Akidau and others, The Dataflow Model (2015), sections 1 and 2.1 to 2.3; the design chapter of Kafka's documentation, on consumers and on delivery.
{
const { run, runjs, more, a, ask, box, c, tab } = window.BOOKKIT;
NEWREF('mapreduce', 'Dean and Ghemawat, MapReduce: Simplified Data Processing on Large Clusters', 'https://pdos.csail.mit.edu/6.824/papers/mapreduce.pdf', 'Paper', 'Sections 1 to 4. Thirteen pages, and very easy to read.');
NEWREF('dataflow', 'Akidau and others, The Dataflow Model', 'https://www.vldb.org/pvldb/vol8/p1792-Akidau.pdf', 'Paper', 'Sections 1 and 2. Look at the pictures in section 2.4 slowly, one by one.');
NEWREF('kafkadesign', 'Apache Kafka, Design', 'https://kafka.apache.org/documentation/#design', 'Documentation', 'The parts about the consumer and about message delivery semantics.');
window.NEWMOD('E6', {
 level: 'L14', title: 'Batch and streams: results from more data than fits anywhere', track: 'Distributed data', reads: ['mapreduce', 'dataflow', 'kafkadesign'],
 gate: ['All checks in the page pass.', 'Your stream and a simple program that sees everything at once come to the same result, in any order and with any crash.'],
 viva: { q: '', points: ['Two functions, and the sorting into piles in between, which is where the time goes', 'If the functions depend only on their input, a dead worker is no problem: do it again', 'The slowest one decides, so start a second copy at the end; and one pile may be much larger than the rest', 'When it happened and when it arrived are two different clocks', 'Windows: fixed, sliding, sessions', 'A watermark is a guess; decide what happens to those that come later', 'The position in the log and the result are saved together, in one go'] },
 ex: {
  'E6-1': { code: { contract: `<code>mapReduce(inputs, {map, reduce, R, hash, combine})</code>. <code>inputs</code> is a list of <code>[name, content]</code>, and each of them is a task of its own. <code>map(name, content)</code> returns a list of <code>[key, value]</code>, where keys are strings. Each pair goes to pile <code>hash(key) % R</code>. If there’s a <code>combine(key, values)</code>, then after each map task, each key of this task is made into <i>one</i> pair first, with what it returns. Then, for each pile, all pairs with the same key are collected, in the order of the tasks, and within a task in the order in which they came, and <code>reduce(key, values)</code> returns the result. → <code>{out, moved}</code>: <code>out</code> is a list of R lists of <code>[key, result]</code>, each sorted by key (with <code>&lt;</code>), and <code>moved</code> is how many pairs were carried to the piles altogether. Careful: a key may be called <code>constructor</code>. Call <code>map</code> exactly once for each input, and <code>reduce</code> exactly once for each key.`,
   stub: `function mapReduce(inputs, { map, reduce, R, hash, combine }) {\n  const all = {};\n  for (const [name, content] of inputs)\n    for (const [k, v] of map(name, content)) (all[k] = all[k] || []).push(v);\n  return { out: [Object.entries(all)], moved: 0 };\n}\n`,
   tests: [
    ['Counting words', () => { const r = mapReduce([['a', 'to be or not to be'], ['b', 'be quick']], { map: (_, t) => t.split(' ').map(w => [w, 1]), reduce: (k, v) => v.length, R: 2, hash: k => k.length }); return JSON.stringify(r) === '{"out":[[["be",3],["or",1],["to",2]],[["not",1],["quick",1]]],"moved":8}' }],
    ['First at home, then on the road', () => { const sum = (k, v) => v.reduce((a, b) => a + b, 0), r = mapReduce([['a', 'x x x y'], ['b', 'x y y']], { map: (_, t) => t.split(' ').map(w => [w, 1]), reduce: sum, combine: sum, R: 1, hash: () => 5 }); return JSON.stringify(r) === '{"out":[[["x",4],["y",3]]],"moved":4}' }],
    ['In the right order', () => { const r = mapReduce([['1', 'b2 a1'], ['2', 'a3 b4 a5']], { map: (_, t) => t.split(' ').map(w => [w[0], w[1]]), reduce: (k, v) => v.join(''), R: 3, hash: () => 1 }); return JSON.stringify(r.out) === '[[],[["a","135"],["b","24"]],[]]' }],
    ['Words that cause trouble', () => { const r = mapReduce([['a', 'constructor toString __proto__ constructor']], { map: (_, t) => t.split(' ').map(w => [w, 1]), reduce: (k, v) => v.length, R: 1, hash: () => 0 }); return JSON.stringify(r.out[0]) === '[["__proto__",1],["constructor",2],["toString",1]]' }],
    ['Two tables, one pile', () => { const users = ['users', [[1, 'Ana'], [2, 'Ben']]], orders = ['orders', [[1, 30], [1, 12], [3, 5]]], calls = { m: 0, r: 0 }; const r = mapReduce([orders, users], { map: (n, rows) => { calls.m++; return rows.map(([id, x]) => [String(id), [n, x]]) }, reduce: (k, v) => { calls.r++; const u = v.find(x => x[0] === 'users'); return [u ? u[1] : null, v.filter(x => x[0] === 'orders').map(x => x[1])] }, R: 1, hash: () => 0 }); return JSON.stringify(r.out[0]) === '[["1",["Ana",[30,12]]],["2",["Ben",[]]],["3",[null,[5]]]]' && calls.m === 2 && calls.r === 3 }]] } },
  'E6-2': { code: { contract: `<code>windowsOf(at, size, every)</code>: a window begins at every multiple of <code>every</code> (also below 0) and contains all times from its beginning up to, but not including, its beginning plus <code>size</code>. Return the rising list of the beginnings of all windows that contain <code>at</code>. <code>sessions(events, gap)</code>: each event is <code>{who, at, value}</code>, in any order. Two events of the same person belong to the same session if less than <code>gap</code> lies between them, and so do all those that hang together over others. Return a list of <code>{who, start, end, count, sum}</code>, sorted by <code>who</code> and then by <code>start</code>; <code>end</code> is the time of the last event plus <code>gap</code>. Don’t change <code>events</code>. <code>makeSessions(gap)</code> → <code>{add(event), list()}</code>: the same, but the events come one after the other, and <code>list()</code> can be asked at any time. (One event may connect two sessions that were apart until then.)`,
   stub: `function windowsOf(at, size, every) {\n  return [at - at % size];\n}\nfunction sessions(events, gap) {\n  return [];\n}\nfunction makeSessions(gap) {\n  return { add(event) {}, list() { return []; } };\n}\n`,
   tests: [
    ['Fixed and sliding', () => windowsOf(7, 5, 5).join() === '5' && windowsOf(10, 5, 5).join() === '10' && windowsOf(12, 10, 5).join() === '5,10' && windowsOf(1, 10, 5).join() === '-5,0' && windowsOf(10, 10, 5).join() === '5,10' && windowsOf(8, 3, 5).length === 0],
    ['Sessions', () => JSON.stringify(sessions([{ who: 'b', at: 14, value: 1 }, { who: 'a', at: 57, value: 5 }, { who: 'a', at: 2, value: 2 }, { who: 'a', at: 20, value: 3 }], 30)) === '[{"who":"a","start":2,"end":50,"count":2,"sum":5},{"who":"a","start":57,"end":87,"count":1,"sum":5},{"who":"b","start":14,"end":44,"count":1,"sum":1}]'],
    ['Exactly on the edge', () => sessions([{ who: 'a', at: 0, value: 1 }, { who: 'a', at: 10, value: 1 }], 10).length === 2 && sessions([{ who: 'a', at: 0, value: 1 }, { who: 'a', at: 9, value: 1 }], 10).length === 1],
    ['The one in the middle comes last', () => { const s = makeSessions(10); s.add({ who: 'a', at: 0, value: 1 }); s.add({ who: 'a', at: 16, value: 2 }); const two = s.list().length; s.add({ who: 'a', at: 8, value: 4 }); return two === 2 && JSON.stringify(s.list()) === '[{"who":"a","start":0,"end":26,"count":3,"sum":7}]' }],
    ['In any order, always the same', () => { let s = 5; const rnd = n => (s = s * 16807 % 2147483647) % n; for (let k = 0; k < 150; k++) { const ev = Array.from({ length: rnd(25) }, () => ({ who: 'abc'[rnd(3)], at: rnd(200), value: rnd(9) })), before = JSON.stringify(ev), gap = 1 + rnd(20), m = makeSessions(gap); ev.forEach(e => m.add(e)); const b = JSON.stringify(sessions(ev, gap)); if (JSON.stringify(ev) !== before || JSON.stringify(m.list()) !== b) return false; const r = JSON.parse(b); if (r.reduce((t, x) => t + x.count, 0) !== ev.length) return false; if (r.some((x, i) => i && r[i - 1].who === x.who && x.start < r[i - 1].end)) return false } return true }]] } },
  'E6-3': { code: { contract: `<code>makeSums({size, lateness})</code> adds up values in fixed windows of <code>size</code>: window <code>start</code> holds the times from <code>start</code> up to, but not including, <code>start + size</code>. → <code>{event({at, value}), watermark(t), dropped, kept}</code>. Both functions return a list of messages <code>{start, sum, was}</code>. <code>watermark(t)</code> says, “I don’t think that anything older than t is still coming”; if it’s lower than the last one, ignore it and return an empty list. It sends out each window that has at least one event, whose end is at most <code>t</code>, and that hasn’t been sent yet, with <code>was: null</code>, in the order of their beginnings. Afterwards, all windows with <code>start + size + lateness ≤ t</code> are forgotten. <code>event</code>: if its window’s already been forgotten or would be (<code>start + size + lateness ≤</code> the highest watermark so far), count it in <code>dropped</code> and return an empty list. Otherwise add it up. If its window’s end is at most the watermark, send the new sum at once, and <code>was</code> is the one that was sent before, or <code>null</code> if none was. Otherwise return an empty list. <code>kept</code> is how many windows are in memory right now (<code>dropped</code> and <code>kept</code> can be read at any time).`,
   stub: `function makeSums({ size, lateness }) {\n  const sums = {};\n  return {\n    dropped: 0, kept: 0,\n    event({ at, value }) {\n      const start = at - at % size;\n      sums[start] = (sums[start] || 0) + value;\n      return [{ start, sum: sums[start], was: null }];\n    },\n    watermark(t) { return []; }\n  };\n}\n`,
   tests: [
    ['Wait until it’s over', () => { const s = makeSums({ size: 10, lateness: 0 }); const q = [s.event({ at: 12, value: 1 }), s.event({ at: 3, value: 2 }), s.event({ at: 9, value: 5 })]; const kept = s.kept, a = s.watermark(9), b = s.watermark(10), c = s.watermark(30); return q.every(x => x.length === 0) && kept === 2 && a.length === 0 && JSON.stringify(b) === '[{"start":0,"sum":7,"was":null}]' && JSON.stringify(c) === '[{"start":10,"sum":1,"was":null}]' && s.kept === 0 }],
    ['“I was wrong, it’s more”', () => { const s = makeSums({ size: 10, lateness: 20 }); s.event({ at: 5, value: 3 }); s.watermark(12); const r = s.event({ at: 6, value: 4 }), r2 = s.event({ at: 7, value: 1 }); return JSON.stringify(r) === '[{"start":0,"sum":7,"was":3}]' && JSON.stringify(r2) === '[{"start":0,"sum":8,"was":7}]' && s.watermark(15).length === 0 && s.dropped === 0 }],
    ['Too late', () => { const s = makeSums({ size: 10, lateness: 5 }); s.event({ at: 5, value: 3 }); s.watermark(14); const k = s.kept, ok = s.event({ at: 1, value: 1 }).length; s.watermark(15); return k === 1 && ok === 1 && s.kept === 0 && s.event({ at: 2, value: 9 }).length === 0 && s.dropped === 1 && s.kept === 0 }],
    ['Late, and nobody had been there before', () => { const s = makeSums({ size: 10, lateness: 50 }); s.watermark(30); const r = s.event({ at: 15, value: 2 }), back = s.watermark(5), n = s.event({ at: 31, value: 1 }); return JSON.stringify(r) === '[{"start":10,"sum":2,"was":null}]' && back.length === 0 && n.length === 0 && s.watermark(31).length === 0 }],
    ['At the end it’s right, in any order', () => { let s = 11; const rnd = n => (s = s * 16807 % 2147483647) % n; for (let k = 0; k < 200; k++) { const size = 1 + rnd(20), w = makeSums({ size, lateness: 15 }), total = {}, seen = {}; let mark = 0, most = 0; for (let t = 0; t < 200; t++) { const e = { at: Math.max(0, t - rnd(14)), value: 1 + rnd(5) }, st = e.at - e.at % size; total[st] = (total[st] || 0) + e.value; const msgs = w.event(e); if (rnd(4) === 0) msgs.push(...w.watermark(t)); most = Math.max(most, w.kept); for (const m of msgs) { if (m.was !== (seen[m.start] ?? null)) return false; seen[m.start] = m.sum } } for (const m of w.watermark(9999)) { if (m.was !== (seen[m.start] ?? null)) return false; seen[m.start] = m.sum } if (w.dropped || w.kept || most > 40 / size + 45 || JSON.stringify(seen) !== JSON.stringify(total)) return false } return true }]] } },
  'E6-4': { code: { contract: `<code>makeWorker(log, db)</code> → <code>{step(n)}</code>. <code>log.read(from, n)</code> returns up to <code>n</code> events, beginning with number <code>from</code> (the first is 0). <code>db.load()</code> returns what was saved last, or <code>null</code>, and <code>db.save(thing)</code> replaces it, completely or not at all. Each event is <code>{producer, seq, key, add}</code>. <code>step(n)</code> reads up to <code>n</code> events from where it had stopped, adds each <code>add</code> to the total of its <code>key</code>, and saves. It returns how many events it’s read; if that’s 0, it doesn’t save. What’s been saved must have a field <code>totals</code> (key → sum); the rest of it is up to you. A producer may have sent the same event twice, because he didn’t get an answer. His <code>seq</code> goes up by 1 from event to event, so one that isn’t higher than his last one doesn’t count. Any call of <code>load</code>, <code>read</code> or <code>save</code> may throw an error. Then the worker is gone, and somebody makes a new one with the same <code>log</code> and <code>db</code>. Each event must count exactly once.`,
   stub: `function makeWorker(log, db) {\n  let at = 0;\n  const totals = {};\n  return {\n    step(n) {\n      const events = log.read(at, n);\n      for (const e of events) totals[e.key] = (totals[e.key] || 0) + e.add;\n      db.save({ totals });\n      at += events.length;\n      return events.length;\n    }\n  };\n}\n`,
   tests: [
    ['Nobody dies', () => { const L = [1, 2, 3, 4, 5].map(i => ({ producer: 'p', seq: i, key: i % 2 ? 'odd' : 'even', add: i })); let s = null, saves = 0; const w = makeWorker({ read: (f, n) => L.slice(f, f + n) }, { load: () => s && JSON.parse(s), save: x => { saves++; s = JSON.stringify(x) } }); const r = [w.step(2), w.step(9), w.step(9)]; return r.join() === '2,3,0' && saves === 2 && JSON.stringify(Object.entries(JSON.parse(s).totals).sort()) === '[["even",6],["odd",9]]' }],
    ['Sent twice', () => { const e = (producer, seq, add) => ({ producer, seq, key: 'k', add }), L = [e('p', 1, 1), e('q', 1, 10), e('p', 1, 1), e('p', 2, 2), e('q', 1, 10), e('q', 2, 20), e('p', 2, 2)]; let s = null; const db = { load: () => s && JSON.parse(s), save: x => { s = JSON.stringify(x) } }, log = { read: (f, n) => L.slice(f, f + n) }; for (let i = 0; i < 7; i++) makeWorker(log, db).step(1); return JSON.parse(s).totals.k === 33 }],
    ['Somebody dies at every moment', () => { const L = [], want = {}; let x = 7; const rnd = n => (x = x * 16807 % 2147483647) % n, seqs = { p: 0, q: 0 }; while (L.length < 60) { const p = 'pq'[rnd(2)], e = { producer: p, seq: ++seqs[p], key: 'abc'[rnd(3)], add: 1 + rnd(9) }; want[e.key] = (want[e.key] || 0) + e.add; L.push(e); if (rnd(3) === 0) L.push({ ...e }) } for (let run = 0; run < 200; run++) { let s = null, w = null; const die = when => { if (rnd(4) === 0) throw new Error('dead ' + when) }, db = { load() { die('load'); return s && JSON.parse(s) }, save(t) { die('before'); s = JSON.stringify(t); die('after') } }, log = { read(f, n) { die('read'); return L.slice(f, f + n).map(e => ({ ...e })) } }; for (let i = 0; i < 5000; i++) { try { w = w || makeWorker(log, db); if (w.step(1 + rnd(7)) === 0) break } catch (e) { if (!String(e.message).startsWith('dead')) return false; w = null } } const t = JSON.parse(s).totals; if (['a', 'b', 'c'].some(k => (t[k] || 0) !== (want[k] || 0))) return false } return true }]] } },
  'E6-5': { pset: { items: [
    { q: '20 TB (20 million MB), and one disk reads 200 MB a second. How many hours does it take just to read all of it? One decimal.', ans: 27.8, tol: 0, sol: '100,000 seconds.' },
    { q: 'And with 1,000 computers, if everything’s spread evenly? In seconds.', ans: 100, tol: 0, sol: 'A minute and forty seconds.' },
    { q: 'Each piece is 64 MB. How many map tasks are that?', ans: 312500, tol: 0, sol: '20,000,000 / 64.' },
    { q: '1,000 map tasks and 50 piles. How many small packets have to be carried at the most?', ans: 50000, tol: 0, sol: 'Each task has something for each of the piles.' },
    { q: '500 computers, and each dies once in 1,000 hours on average. The job takes 10 hours. How many die in the middle of it, on average?', ans: 5, tol: 0, sol: '5,000 computer hours. So it’s normal, and not an accident.' },
    { q: 'A window of 60 minutes that begins every 5 minutes. In how many windows is each event?', ans: 12, tol: 0, sol: '60 / 5. So twelve times as much to add up.' },
    { q: 'A log in 12 partitions, and 5 consumers in the group. How many partitions does the busiest one have, if they’re shared as evenly as possible?', ans: 3, tol: 0, sol: '3, 3, 2, 2, 2. And with 13 consumers, one of them would have nothing to do.' },
    { q: '50,000 events a second with 200 bytes each, kept for 7 days, three copies. How many TB (million million bytes)? One decimal.', ans: 18.1, tol: 0.05, sol: '10 million bytes a second × 604,800 × 3.' }] } },
  'E6-6': { rubric: { given: '<p>An app plays short ads. Each time that one’s been watched, the phone makes an event: which ad, which person, when, and for how many seconds. Without a connection, the phone keeps them and sends them later; that’s often an hour, and sometimes two weeks. At the busiest time there are 30,000 a second. Three people want something:</p><ul><li><b>Bills</b>: “At the end of the month each customer has to pay exactly for what was watched.”</li><li><b>The screen</b>: “I’d like to see how each campaign’s doing. Right now, not tomorrow.”</li><li><b>Fraud</b>: “If one phone watches 500 ads in ten minutes, I want to know before it’s 5,000.”</li></ul>', prompt: 'Design it. What does each of the three need: how exact, and how quickly? What’s computed when, over which windows, by which clock? What do you do with events that are two weeks late, for each of the three? Where are the raw events, and why? And what happens when the program that adds them up crashes?', points: [
    'All raw events go into one log first, with their own number and the time when they happened, and from there into cheap storage for a long time', 'The screen: a stream with short windows by the time of the event; estimates are sent early and corrected later', 'The screen may be a few percent off, and it says so, for instance “still changing”', 'Bills: worked out from the raw data after the month’s end, as a batch that can be repeated and gives the same result', 'A rule for what’s late: for example, whatever comes after the bill goes on the next one', 'Fraud: a sliding window or sessions for each phone, quickly; by time of arrival as well, since a phone could lie about its clock', 'Each event counts once: numbers for each phone against repeated sending, and the position is saved together with the sums', 'After a crash the work goes on from the last saved position', 'Divided by ad or by phone, with a remark about one very popular ad', 'Compares the stream’s sums with the batch’s regularly'] } } }
}, {
why: `How many people watched this film to the end last month? It’s a simple question. You need one line of SQL. And then it turns out that there are 20 terabytes of it, and that reading it alone takes longer than a day. And when you’ve managed that, somebody asks the same question again, but for <i>right now</i>. And now the data never ends, and it arrives in the wrong order, and some of it comes two weeks late. That’s what this is about. First with a pile that lies still, and then with a river. It follows two papers from Google, eleven years apart, and the manual of Kafka.`,
order: '1 2 3 4 5 6 E6-1 7 8 9 E6-2 10 11 E6-3 12 13 E6-4 14 E6-5 E6-6 15 v',
lesson: `
<h3>1. Twenty-eight hours</h3>
<p>Twenty terabytes. A good disk reads 200 megabytes a second. So you start it on Monday morning, and on Tuesday around noon it’s been <i>read</i>. Nobody’s added anything up yet.</p>
<p>So take a thousand computers, and give each a little. Then it takes less than two minutes. Wonderful! And now you’ve got to divide it up, and tell each of them what to do, and collect the results. And one’s slow. And one’s dead, because among a thousand, one’s always dead. And the network’s full.</p>
<p>At Google in 2003, people had written hundreds of programs like that. And in each of them, the sum itself was ten lines, and the other two thousand lines were about all of that. And two of them thought, couldn’t we write the two thousand lines once, and then never again?</p>

<h3>2. Two little functions</h3>
<p>So what’s different from one program to the next? They looked, and it’s always two things.</p>
<p>The first function gets <i>one piece</i>, and throws out pairs. “I’ve seen the word <i>to</i>, once. And the word <i>be</i>, once.” It’s called <b>map</b>. It knows nothing about all the other pieces.</p>
<p>And the second one gets <i>one word</i>, and everything that anybody’s ever said about it. “<i>be</i>: 1, 1, 1.” And it says 3. That’s called <b>reduce</b>.</p>
${c(`map(name, text):
    for word in text: out(word, 1)

reduce(word, ones):
    out(word, sum(ones))`)}
<p>That’s the whole program. With these six lines you can count all the words on the internet. And everything else is done by somebody who doesn’t know what a word is.</p>
<p>And it’s surprising what fits in there. Who links to whom? Map: for each link, turn it round. Reduce: collect them. An index for a search engine? Map: word and page. Reduce: the list. You’ll soon begin to see it everywhere.</p>

<h3>3. Everybody to his pile</h3>
<p>And in between? That’s where it gets hot. All the <i>be</i>s have to come together in one place, and they’re lying on a thousand computers.</p>
<p>So you say, there are fifty piles. Take the word, make a number out of it with a hash, divide by fifty, and the remainder’s the number of the pile. Each of the thousand works that out for himself. And they all get the same answer for the same word, without having talked to each other! And so each of them cuts his output into fifty packets. And then the one who’s looking after pile 17 goes to all of them, and fetches packet 17 from each.</p>
<p>It’s called the <b>shuffle</b>. And nearly all the time goes into it, because everything has to travel once through the network. So if somebody tells you that his big job is slow, don’t look at his two functions. Ask how much is being shuffled.</p>
<p>And each pile’s sorted, because then the same words lie next to each other, and nobody has to hold all of it in memory. You know how that works, from the storage engine.</p>

<h3>4. One’s dead. So what?</h3>
<p>There’s somebody who hands out the work. He knows who’s doing what. And every now and then he asks each of them, “Are you still there?”</p>
<p>And if one doesn’t answer any more, he gives his work to somebody else. That’s it! There’s no saving, no undoing. Just do it again. In the paper, a network repair once made eighty machines at a time disappear, and the job simply went on, and finished.</p>
<p>Why’s it so easy here, and so difficult everywhere else? Because map looks only at its piece, and nothing else, and doesn’t change anything outside. So it doesn’t matter who does it, or when, or how often. The same thing will come out.</p>
<p>And what if the dead one wasn’t dead at all, and now there are two who’ve done the same piece? Each writes into a file of his own with some funny name, and only when he’s finished is it renamed to the right one. And renaming happens completely or not at all. So in the end there’s one of them there. You’ve used that trick for years, whenever you’ve saved a file properly.</p>

<h3>5. Waiting for the last one</h3>
<p>There’s something worse than being dead, and that’s being slow. A disk that’s dying but still works, at a thirtieth of its speed. Nobody notices anything. He does answer.</p>
${run('1,000 tasks for 100 computers, and two of those are thirty times slower. In the second round, at the very end, whoever’s free does the work of the last ones once more. How long does each take?', `
import random, heapq
def job(twice):
    rng = random.Random(3)
    slow = {7, 42}
    def takes(w):
        t = rng.uniform(.9, 1.1)
        return t * 30 if w in slow else t
    free = [(0, w) for w in range(100)]
    ends = []
    for _ in range(1000):
        now, w = heapq.heappop(free)
        ends.append(now + takes(w))
        heapq.heappush(free, (ends[-1], w))
    idle = min(free)[0]      # first one free
    if twice:
        ends = [min(e, idle + 1.1)
                for e in ends]
    return idle, max(ends)
for twice in (False, True):
    idle, end = job(twice)
    print(f'twice={twice!s:5}  first idle'
          f' {idle:5.1f}, all done {end:5.1f}')
`)}
<p>Everybody’s finished, and they’re standing around and waiting for two. So at the end, give the last tasks out a second time. Whoever’s first, wins. It costs a little extra work, and at Google, one of their sorting jobs took 44 percent longer without it.</p>
<p>You’ve met this before, by the way. It’s the same as asking a second server when the first one doesn’t answer quickly.</p>

<h3>6. One pile’s as high as a house</h3>
<p>Fifty piles, and the hash spreads the <i>words</i> evenly. But not the work! How often does “the” come up, and how often “aardvark”?</p>
${run('200,000 words, and the second most frequent comes half as often as the first, the third a third as often, and so on. Ten piles. How large’s the largest?', `
import random, zlib
from collections import Counter
rng = random.Random(5)
N = 10_000
words = rng.choices(
    [f'w{i}' for i in range(N)],
    [1 / (i + 1) for i in range(N)],
    k=200_000)
pile = lambda w: zlib.crc32(w.encode()) % 10
def show(name, pairs):
    size = Counter(pile(w) for w in pairs)
    print(f'{name:9} moved {len(pairs):7,}'
          f'  largest {max(size.values()):6,}'
          f'  smallest {min(size.values()):6,}')
show('as it is', words)
# 20 tasks; each adds up at home first
at_home = []
for t in range(20):
    at_home += Counter(words[t::20]).keys()
show('at home', at_home)
`)}
<p>So let everybody add up at home first, what he’s got himself. Then he doesn’t send “the, 1” five hundred times but “the, 500”, once. It’s called a <b>combiner</b>. Less to carry, and the piles are nearly even.</p>
<p>But that’s only allowed if it makes no difference in what order you put things together. Sums, yes. The largest, yes. And the average? The average of averages is wrong! Send the sum and the number, and divide at the very end.</p>
<p>And sometimes it can’t be helped. You want to put each order with its customer, and one customer has half of all the orders. The same thing again: to join two big tables, both get the same key, so that the customer and his orders land in the same pile. And then one pile has half of everything in it. So you split that one customer by hand, into ten, and give each of the ten a copy of his address. It’s ugly, and it’s done every day.</p>

<h3>7. And if it never ends?</h3>
<p>You’ve got your result, every night at three. And now somebody says, “I’d like to know how it is <i>right now</i>.”</p>
<p>So run it every hour. Every minute? At some point it isn’t finished before the next one begins. And you’re adding up the same old things over and over again, and only the last bit is new.</p>
<p>So turn it round. Keep the sum, and when something new comes, add it. The program never ends, since the data never ends. That’s called <b>streaming</b>, and the other one’s called <b>batch</b>. And it sounds like the same thing, only quicker.</p>
<p>It isn’t. In the pile, you knew when you’d seen everything. In the river, you never know. And all the trouble on the next pages comes from that one sentence.</p>
<p>And where does the river come from? From a log. Kafka’s one, and Kinesis at AWS. Things are written at the end, and they stay there for a while, and everybody who reads it has his own bookmark. So three different programs can read the same one without getting in each other’s way. And if you’ve made a mistake, you put your bookmark back to Monday.</p>

<h3>8. Two clocks</h3>
<p>Somebody’s playing your game on the subway. At 8:02 he wins. There’s no connection in the tunnel. At 8:09 he comes up the stairs, and his phone sends it.</p>
<p>So when did he win? At 8:02, of course. But your server saw it at 8:09. And if it only looks at its own clock, it’ll write it down under 8:09.</p>
${run('100 people play in each minute. One in five sends it later. Count them by when it arrived, and by when it happened.', `
import random
rng = random.Random(2)
ev = []
for minute in range(8):
    for _ in range(100):
        t = minute + rng.random()
        late = (rng.expovariate(1/3)
                if rng.random() < .2 else 0)
        ev.append((t, t + late))
def table(name, i):
    row = [sum(int(e[i]) == m for e in ev)
           for m in range(11)]
    print(f'{name:9}', *[f'{x:4}' for x in row])
table('happened', 0)
table('arrived', 1)
`)}
<p>By the time it arrived, it looks as if your game had slowly got more popular. And when it was over, somebody was still playing. Neither is true.</p>
<p>They’re called <b>event time</b> and <b>processing time</b>, and most wrong numbers that you’ll ever see on a screen come from somebody mixing them up. And there’s a nasty side to it. When your own program’s stopped for an hour and then catches up, the second clock says that all of it happened in one minute. So go by the first one, and have it written into the event, by whoever made it.</p>

<h3>9. Cut it up</h3>
<p>You can’t add up a river. You can only add up a piece of it. So you cut it into <b>windows</b>, and there are three kinds.</p>
${c(`fixed    |-----|-----|-----|-----|
sliding  |-----------|
               |-----------|
                     |-----------|
sessions |--| |-------|      |---|`)}
<p><b>Fixed</b> ones, each minute, each hour. Everything’s in exactly one of them. <b>Sliding</b> ones, “the last hour”, and a new one every five minutes. So everything’s in twelve of them. That’s what you want for an alarm.</p>
<p>And the third kind’s the most interesting. Somebody clicks around on your page. Then nothing for half an hour. And then he’s back. That’s two visits, and nobody’s told you where the first one ended. You only know it because <i>nothing</i> came. That’s a <b>session</b>, and each person has his own.</p>
<p>And they can grow together! You’ve got one from 8:00 to 8:10 and one from 8:50 to 9:00. Two visits. And then an event from 8:30 turns up, late. And now it was only ever one. So you’ve got to be able to merge two windows that you’d already kept apart. Everybody forgets that one. Not you, because it’s the next exercise.</p>

<h3>10. “Is that everybody?”</h3>
<p>It’s 8:10. May you send out the sum for 8:00 to 8:05? There might still be somebody in a tunnel.</p>
<p>You need somebody who says, “I think there’s nothing older than 8:05 on its way any more.” That’s a <b>watermark</b>. And how does he know? He doesn’t. He guesses. For example, “the latest that I’ve seen, minus two minutes”. Or he looks at how far each of the sources has got, and takes the slowest one.</p>
<p>And it can go wrong in both directions. If he’s too hasty, somebody comes late. And if he’s too careful, everybody waits. And it’s enough if <i>one</i> source is stuck, one single sensor in some cellar, and the whole river stands still, since he always goes by the slowest.</p>
<p>So you’ll never get it right with a watermark alone. That’s the most important sentence of the second paper. It sounds like giving up, and it’s the opposite. Once you’ve accepted that you never know whether you’ve got everything, you can think about what to do about it.</p>

<h3>11. “I was wrong, it’s more”</h3>
<p>What do you do about it, then? Say what you’ve got. And if something else comes, say it again.</p>
<p>So you’ve got to decide three things. <i>When</i> do you send something out? When the watermark’s passed, that’s the obvious one. Maybe already before that, every ten seconds, as a first estimate. And again when somebody’s late. <i>How long</i> do you wait for the late ones? You have to forget at some point, or your memory fills up. An hour? A day? After that, they’re gone, and you count how many that were. And <i>what</i> do you say then?</p>
<p>Say you’ve sent 51 and now there’s one more, with 9. You can say “9 more”. Or “60”. Or “take back the 51, it’s 60”. It depends on who’s listening! If it’s a screen that always shows the latest, 60 is fine. If it’s somebody who adds up everything that he gets, then with 60 he’ll have 111. He needs the 9. And if he’s already put the 51 into some group of his own, maybe even the wrong one, then he has to be able to take them out again. So he needs both.</p>
<p>In the exercise you always send both, the old one and the new one. Then everybody can take what he needs.</p>

<h3>12. Where was I?</h3>
<p>Your program’s read up to number 8,000, and it’s got all of the sums in its memory. And then it crashes. Now what?</p>
<p>If it saves its bookmark first and then the sums, and dies in between, then something’s missing. And if it saves the sums first and then the bookmark? Then it’ll read some of them again, and count them twice. That’s what most of them do, and it’s called “at least once”. You’ve met that with the queues, and there you wrote down each number that you’d already done.</p>
<p>And here there’s something simpler. Put the bookmark <i>in the same place</i> as the sums. Save them together, in one go. Either both are new, or both are old. And then it doesn’t matter when it dies. It starts up, reads “I’m at 7,500, and these were the sums”, and goes on. It reads those 500 again, but it’s forgotten that it had ever added them.</p>
<p>That’s all there is to the famous “exactly once”. Nobody delivers anything only once. It only looks like it from outside. And if you send an email for each of them, it’s over, because an email can’t be saved together with a bookmark.</p>

<h3>13. Many hands</h3>
<p>50,000 a second is too much for one program. So the log’s cut into <b>partitions</b>, and each of them’s a log of its own. And each program in your group gets a few of those. With twelve partitions there can be up to twelve that work, and a thirteenth would only watch.</p>
<p>And which event goes into which partition? You know that by now. By the key, and a hash. So everything from one person’s in the same partition, and one program sees all of it, and can add it up without asking anybody. And it’s in the right order. But <i>only</i> there. Between two partitions nobody promises you any order at all.</p>
<p>And if one of the programs dies, the others take over its partitions. Each has its own bookmark and its own sums, so they go along. You’ve built the same thing with the drawers, if you’ve done the project before this one.</p>
<p>And if later you want twenty partitions instead of twelve? Then the same person’s suddenly somewhere else. So take too many right from the beginning.</p>

<h3>14. So which one?</h3>
<p>Do you need it <i>now</i>? Really? Ask what would happen if the number were from last night. Very often, nothing at all would happen. And then a query in the night is so much easier. You can look at it, you can run it again, and if it was wrong you fix it and run it once more.</p>
<p>And for that, hardly anybody writes map and reduce by hand these days. You write SQL, and something like Spark or BigQuery or Athena turns it into maps and shuffles and reduces. But if it’s slow, you’ll see exactly those words in the plan, and you’ll know which pile’s too high. And for the river there’s Flink, and Kafka Streams, and Beam, and that’s the child of that second paper.</p>
<p>And if you need both? The quick number for the screen and the exact one for the bill? For a while people built everything twice, a fast one and a right one. And then there were two programs that were supposed to compute the same thing, and never did. Better one program, that can work on a pile as well as on a river. A pile’s only a river that stops, after all.</p>
<p>And whatever you do, keep the raw events. All of them, somewhere cheap. Because in half a year you’ll notice that you’ve always been counting something wrong. And then you can go back to the beginning, and do it all again.</p>
${more(`${a('https://pdos.csail.mit.edu/6.824/papers/mapreduce.pdf', 'The first paper')}, ${a('https://www.vldb.org/pvldb/vol8/p1792-Akidau.pdf', 'the second one')}, and ${a('https://www.oreilly.com/radar/the-world-beyond-batch-streaming-101/', 'the long article by its first author')}, with moving pictures. If you only read one, read that.`)}

<h3>15. Saying it out loud</h3>
${ask('How does MapReduce survive machines that die?', 'Map and reduce depend only on their input, so a task can simply run again somewhere else. A coordinator pings the workers and hands out the tasks of the dead ones once more, including finished maps, because their output was on the dead machine’s disk. Each task writes to a temporary file that’s renamed at the end, so two copies of the same task do no harm. And toward the end it starts second copies of the slow ones.', 'What changes if the map function uses random numbers?')}
${ask('What’s a watermark, and what do you do with late events?', 'It’s the system’s estimate that no events older than a certain time are still coming. It decides when a window’s result goes out. Since it’s a guess, I also set how long windows stay open for stragglers, and send a corrected result when one arrives, with the old value if somebody downstream adds things up. Whatever’s later than that is counted and kept aside, so that I can see whether the limit’s right.', 'One of your hundred sensors has been silent for an hour. What happens to your results?')}
${ask('Can you process each event exactly once?', 'Delivery can’t be exactly once, but the effect can. If the position in the log and the results are saved in one transaction, a crash goes back to a state in which both fit together, and the events since then are read again without being counted twice. For outputs that can’t take part in the transaction I need a key that makes repeating harmless. And producers number their events, so that sending again is recognized.', 'The result is an email. What now?')}`,
project: { name: 'rivercount', goal: 'The same numbers twice, once from a pile and once from a river, and they agree, whatever happens in between.', stages: [
 ['E6-1', 'the pile', '<p>Your engine, with real processes: one that hands out the work, and a few workers, and files in between. Take something large. All of Wikipedia’s titles, or the page views that Wikipedia publishes for each hour. And then kill one of the workers in the middle, and make another one very slow.</p>', ['The result’s the same with and without the dead one, byte for byte.', 'I know how much was shuffled, with and without adding up at home.']],
 ['E6-2', 'the visits', '<p>Take the log of a web server, your own, or a public one. Who was there, and for how long each time? And then shuffle the lines and do it again with your river version.</p>', ['Both give the same visits.']],
 ['E6-3', 'the tunnel', '<p>A small generator that makes events, and some of them come late, and a few come very late. And a page on which you can watch the sums of the last few minutes, and see them being corrected.</p>', ['There’s a number on the page for those that came too late.', 'I changed the lateness, and saw what it costs in memory.']],
 ['E6-4', 'shoot it', '<p>And now kill the program that adds up, a hundred times, at random moments. And at the end compare with the pile.</p>', ['Not one too many, and not one too few.', 'The README says in three sentences why that’s so.']]] },
tasks: {
'E6-1': { title: 'The two thousand lines', task: 'Somebody gives you two small functions, and you do all the rest: hand out the pieces, sort them into piles, and put together what belongs together.</p><p>“to be or not to be” and “be quick”, and two piles, by the length of the word. To, be and or go to pile 0. Not and quick to pile 1. And for “be” there’s [1, 1, 1].',
  hints: ['A <code>Map</code> doesn’t care what its keys are called. An object does.', 'For each task: collect by key first. Then combine, if there’s a combiner. And only then to the piles.', 'The order of tasks in the values comes by itself, if you go through the tasks one after the other.'],
  done: ['All checks pass.', 'I wrote three other pairs of functions for it, and one of them joins two tables.'] },
'E6-2': { title: 'How many visits?', task: 'In which windows is an event? And which events make up one visit, even if the one that connects them comes last of all?</p><p>Gap 10. There’s one at 0 and one at 16, so two visits. And now there’s one at 8. It’s 8 away from the first and 8 away from the second. So it was one, from 0 to 16.',
  hints: ['<code>windowsOf</code>: the last window that contains it begins at <code>Math.floor(at / every) * every</code>. And from there go back in steps.', 'In <code>add</code>, make the new event into a tiny session. Then find all sessions of this person that are less than the gap away, and melt them all together.', 'Keep the first and the last time of each session. The gap’s only added in the list.'],
  done: ['All checks pass.', 'I know which events would have to be kept if one could also be taken back.'] },
'E6-3': { title: 'Say it, and say it again', task: 'Add up, window by window. Wait until somebody says, “that’s probably everybody”. And if somebody turns up after that, correct yourself. But not for ever.</p><p>Size 10, lateness 20. There’s a 3 at time 5. The watermark’s at 12, so out it goes: 3. And then there’s a 4, from time 6. “It was 3, and it’s 7.”',
  hints: ['For each window: the sum, and what you’ve sent last, or <code>null</code>.', 'In <code>watermark</code>, first send and then forget. Otherwise you’ll forget something that nobody’s ever heard of.', 'There’s a window for which the watermark’s long past, but nobody had been in it before. What do you send then?'],
  done: ['All checks pass.', 'I can say who’d need the old value, and who wouldn’t.'] },
'E6-4': { title: 'Shoot it', task: 'A program that reads a log and adds up. It may die at any moment, even right after saving. And some events are in there twice.</p><p>It’s read three events, saved, and then died before it could tell anybody. The next one comes along. Where does it start?',
  hints: ['What has to be in there together? The sums, and how far you’ve got, and the last number of each producer.', 'If <code>save</code> throws an error, was it saved or not? You can’t know. And with a new worker that reads everything again, you needn’t know.'],
  done: ['All checks pass.', 'I tried it with two separate saves, and saw which check catches it.'] },
'E6-5': { title: 'With a pencil', task: 'Eight sums about piles and rivers.</p><p>To warm up: a day has 86,400 seconds. With a thousand events a second, that’s 86 million a day.',
  hints: ['Convert everything into megabytes and seconds first.'],
  done: ['I did all of them on paper first, and can explain the ones that I’d got wrong.'] },
'E6-6': { title: 'Three people want a number', task: 'The same events, and three people who each want something different from them. And it’s about money.',
  hints: ['Who of the three would rather have it quickly than exactly? And who the other way round?', 'The bill for June has gone out. And on the 9th of July, an event from June arrives. What now?'],
  done: ['I wrote it before I looked at the list, and marked it afterwards.'] } }
});
}
