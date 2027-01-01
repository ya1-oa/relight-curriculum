// The cloud, W1: load balancing and overload (CP-0059). NEWMOD adds a module that never had an older text, and hands its words to BOOK.
// Written from: Brooker, Timeouts, retries and backoff with jitter; Yanacek, Using load shedding to avoid overload, and Implementing health checks (Amazon Builders' Library, 2019);
// Google's SRE book, chapters 20, 21 and 22; the AWS pages on target group attributes, health checks and target tracking.
{
const P = window.RESPLAN;
window.NEWMOD = (id, m, b) => {
  P.modules = P.modules.filter(x => x.id !== id);
  P.modules.push({ id, level: m.level, title: m.title, track: m.track, project: m.track, hours: null, own: true, refs: [] });
  window.RES[id] = { why: '', lesson: '', example: '', traps: [], ex: Object.entries(m.ex).map(([k, x]) => ({ id: k, title: '', task: '', hints: [], done: [], ...x })), viva: m.viva, reads: m.reads, gate: m.gate };
  window.BOOK(id, b);
};
const ref = window.NEWREF = (id, title, url, kind, assignment) => { P.refs[id] = { id, title, url, kind, assignment } };
P.levels.push(['L15', 'The cloud', 'AWS and the machinery around it: load, caches, DynamoDB, events, Terraform, Kubernetes, measuring, regions and the bill.', 'C2, C3 and C5.']);
ref('blretry', 'Brooker, Timeouts, retries, and backoff with jitter', 'https://aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/', 'Article', 'In full. It is short, and nearly every sentence is a decision that somebody had to make.');
ref('blshed', 'Yanacek, Using load shedding to avoid overload', 'https://aws.amazon.com/builders-library/using-load-shedding-to-avoid-overload/', 'Article', 'In full. Look for the difference between throughput and goodput.');
ref('blhealth', 'Yanacek, Implementing health checks', 'https://aws.amazon.com/builders-library/implementing-health-checks/', 'Article', 'The four kinds of checks, and the part about failing open.');
ref('srelb', 'Google, Site Reliability Engineering, chapters 20 to 22', 'https://sre.google/sre-book/addressing-cascading-failures/', 'Book', 'Chapter 22 in full, and then 20 and 21: balancing, overload, and failures that spread.');

const { run, runjs, more, a, ask, box, c, tab } = window.BOOKKIT;
window.NEWMOD('W1', {
 level: 'L15', title: 'Load balancing and overload', track: 'Cloud',
 reads: ['blretry', 'blshed', 'blhealth', 'srelb'],
 gate: ['All checks in the page pass.', 'You have pushed a server of your own beyond its limit, and you have the curve.'],
 viva: { q: '', points: ['Least outstanding requests, or the better of two at random, beats taking turns when requests cost different amounts', 'A server that fails quickly attracts traffic; recent errors have to count as load', 'Local checks may take a server out; checks of shared dependencies may not, or the whole fleet goes at once', 'Goodput: what was answered in time. Under overload a long queue turns all work into waste, so refuse early and cheaply', 'Retries multiply by layer; limit the tries, give retries a budget, back off with jitter, retry in one layer only', 'Recovery needs less load than before the failure: cut traffic, fix the cause, ramp up slowly'] },
 ex: {
  'W1-1': { code: { contract: `<code>makeBalancer(names, {random, memoryMs})</code> → <code>{pick(now), done(name, now, ok)}</code>. <code>pick</code> chooses two <i>different</i> servers: the first is <code>names[Math.floor(random() * n)]</code>; then one more call of <code>random()</code> chooses in the same way from the list without the first. It returns the one with the lower load, and the first one if both are equal. The load of a server is the number of requests that it was given and that aren’t done, plus the number of its failures (<code>ok === false</code>) in the last <code>memoryMs</code>: a failure at time t counts as long as <code>now - t &lt; memoryMs</code>. With a single server, <code>pick</code> returns that one without calling <code>random</code>.`,
   stub: `function makeBalancer(names, { random, memoryMs }) {\n  return {\n    pick(now) { return names[0]; },\n    done(name, now, ok) {}\n  };\n}\n`,
   tests: [
    ['Two at random, and the one with less to do', () => { const r = [0, 0, 0, 0, .99, .99]; let i = 0; const b = makeBalancer(['a', 'b', 'c'], { random: () => r[i++], memoryMs: 1000 }); return b.pick(0) === 'a' && b.pick(1) === 'b' && b.pick(2) === 'c' && i === 6 }],
    ['What’s done doesn’t count any more', () => { const b = makeBalancer(['a', 'b'], { random: () => 0, memoryMs: 1000 }); b.pick(0); b.done('a', 5, true); return b.pick(6) === 'a' && b.pick(7) === 'b' }],
    ['A failure counts like work, for a while', () => { const b = makeBalancer(['a', 'b'], { random: () => 0, memoryMs: 1000 }); b.pick(0); b.done('a', 5, false); const x = b.pick(6); b.done(x, 7, true); const y = b.pick(1004); b.done(y, 1004, true); return x === 'b' && y === 'b' && b.pick(1005) === 'a' }],
    ['One server is no choice', () => { const b = makeBalancer(['only'], { random: () => { throw new Error('asked') }, memoryMs: 1 }); return b.pick(0) === 'only' && b.pick(1) === 'only' }],
    ['A broken server gets very little', () => { let s = 7; const random = () => (s = s * 16807 % 2147483647) / 2147483647, names = [...'abcdefghij'], b = makeBalancer(names, { random, memoryMs: 1000 }), ends = []; let bad = 0; for (let t = 0; t < 5000; t++) { for (let i = ends.length; i--;) if (ends[i][0] <= t) { b.done(ends[i][1], t, ends[i][1] !== 'd'); ends.splice(i, 1) } const n = b.pick(t); if (n === 'd') bad++; ends.push([t + (n === 'd' ? 1 : 20), n]) } return bad < 100 }]] } },
  'W1-2': { code: { contract: `<code>waitFor(attempt, {base, cap, random})</code>: how long to wait after the attempt with this number has failed (the first is 1): <code>random()</code> times the smaller of <code>cap</code> and <code>base · 2<sup>attempt − 1</sup></code>. <code>makeBudget({max, perSuccess})</code> → <code>{success(), mayRetry(), tokens}</code>: it starts full, with <code>max</code> tokens. Each success adds <code>perSuccess</code>, up to <code>max</code>. <code>mayRetry()</code> takes one token and returns <code>true</code> if there’s at least one, and otherwise takes nothing and returns <code>false</code>. <code>tokens</code> can be read. <code>shouldRetry({status, method, attempt, maxAttempts}, budget)</code>: <code>false</code> once <code>attempt &gt;= maxAttempts</code>; only for status 429, 502, 503, 504 or 0 (no answer); a <code>POST</code> only for 429 and 503, since with the others it may have been done; and then the budget decides, and it’s asked last.`,
   stub: `function waitFor(attempt, { base, cap, random }) {\n  return base;\n}\nfunction makeBudget({ max, perSuccess }) {\n  return { tokens: max, success() {}, mayRetry() { return true; } };\n}\nfunction shouldRetry({ status, method, attempt, maxAttempts }, budget) {\n  return status !== 200;\n}\n`,
   tests: [
    ['It doubles, up to the cap', () => { const o = { base: 100, cap: 1000, random: () => 1 }; return [1, 2, 3, 4, 5, 50].map(n => waitFor(n, o)).join() === '100,200,400,800,1000,1000' }],
    ['Anything from nothing to that', () => { const o = r => ({ base: 100, cap: 1000, random: () => r }); return waitFor(3, o(0)) === 0 && waitFor(3, o(.5)) === 200 }],
    ['The budget runs out, and fills up again', () => { const b = makeBudget({ max: 2, perSuccess: .5 }); const first = [b.mayRetry(), b.mayRetry(), b.mayRetry()].join(); b.success(); const half = b.mayRetry(); b.success(); const t = b.tokens, one = b.mayRetry(); for (let i = 0; i < 99; i++) b.success(); return first === 'true,true,false' && !half && t === 1 && one && b.tokens === 2 }],
    ['Which ones are worth it', () => { const yes = { mayRetry: () => true }, q = (status, method = 'GET', attempt = 1) => shouldRetry({ status, method, attempt, maxAttempts: 3 }, yes); return [429, 502, 503, 504, 0].every(s => q(s) === true) && [200, 400, 403, 404, 409, 500].every(s => q(s) === false) && q(503, 'POST') && q(429, 'POST') && !q(504, 'POST') && !q(502, 'POST') && !q(0, 'POST') && !q(503, 'GET', 3) && q(503, 'GET', 2) }],
    ['Nothing’s taken from the budget for nothing', () => { let n = 0; const b = { mayRetry() { n++; return true } }; shouldRetry({ status: 404, method: 'GET', attempt: 1, maxAttempts: 3 }, b); shouldRetry({ status: 503, method: 'GET', attempt: 3, maxAttempts: 3 }, b); shouldRetry({ status: 504, method: 'POST', attempt: 1, maxAttempts: 3 }, b); return n === 0 && shouldRetry({ status: 503, method: 'GET', attempt: 1, maxAttempts: 3 }, { mayRetry: () => false }) === false }]] } },
  'W1-3': { code: { contract: `<code>serve(requests, {workers, ms, maxQueue, newestFirst})</code>. <code>requests</code> is sorted by time, each <code>{at, patience}</code>: it arrives at <code>at</code>, and nobody’s waiting for it any more after <code>at + patience</code>. There are <code>workers</code> that each need <code>ms</code> for a request. If one is free, it starts at once; if none is, the request joins the queue, and if there are already <code>maxQueue</code> in it, it’s refused. When a worker gets free, it takes from the front of the queue, or from the back with <code>newestFirst</code>. Before it starts, it looks at the clock: if <code>now + ms &gt; at + patience</code>, the request is dropped without any work, and it takes the next one at the same moment. At equal times, workers that get free come before requests that arrive. Return <code>{good, refused, dropped, busy}</code>: how many were answered in time, refused, dropped, and the milliseconds worked by all workers together. An arriving request that starts at once is checked against the clock as well.`,
   stub: `function serve(requests, { workers, ms, maxQueue, newestFirst }) {\n  return { good: 0, refused: 0, dropped: 0, busy: 0 };\n}\n`,
   tests: [
    ['One worker, one after the other', () => { const r = serve([{ at: 0, patience: 100 }, { at: 1, patience: 100 }, { at: 2, patience: 100 }], { workers: 1, ms: 10, maxQueue: 9 }); return r.good === 3 && r.refused === 0 && r.dropped === 0 && r.busy === 30 }],
    ['The queue’s full', () => { const r = serve([0, 1, 2, 3].map(at => ({ at, patience: 1000 })), { workers: 1, ms: 10, maxQueue: 1 }); return r.good === 2 && r.refused === 2 && r.busy === 20 }],
    ['Nobody’s waiting any more: no work', () => { const r = serve([{ at: 0, patience: 50 }, { at: 1, patience: 15 }, { at: 2, patience: 50 }], { workers: 1, ms: 10, maxQueue: 9 }); return r.good === 2 && r.dropped === 1 && r.busy === 20 && serve([{ at: 0, patience: 5 }], { workers: 1, ms: 10, maxQueue: 9 }).dropped === 1 }],
    ['At the same moment, first the one who gets free', () => { const r = serve([{ at: 0, patience: 99 }, { at: 10, patience: 10 }], { workers: 1, ms: 10, maxQueue: 0 }); return r.good === 2 && r.refused === 0 }],
    ['Two workers', () => { const r = serve([0, 0, 0, 0].map(at => ({ at, patience: 20 })), { workers: 2, ms: 10, maxQueue: 9 }); return r.good === 4 && r.busy === 40 }],
    ['In a rush, no work’s wasted, oldest or newest first', () => { const q = Array.from({ length: 2000 }, (_, i) => ({ at: i * 5, patience: 100 })), o = { workers: 1, ms: 10, maxQueue: 1e9 }, old = serve(q, o), neu = serve(q, { ...o, newestFirst: true }); return old.good + old.dropped === 2000 && neu.good + neu.dropped === 2000 && old.good > 980 && neu.good > 980 && old.busy === old.good * 10 }],
    ['Agrees with a slow and simple one', () => { let s = 5; const rnd = n => (s = s * 16807 % 2147483647) % n; for (let k = 0; k < 60; k++) { let t = 0; const q = Array.from({ length: 30 }, () => ({ at: t += rnd(8), patience: 5 + rnd(60) })), o = { workers: 1 + rnd(3), ms: 5 + rnd(20), maxQueue: rnd(6), newestFirst: !!rnd(2) }; let good = 0, refused = 0, dropped = 0, busy = 0, end = [], line = []; const start = (r, now) => { if (now + o.ms > r.at + r.patience) { dropped++; return false } good++; busy += o.ms; end.push(now + o.ms); return true }; for (let now = 0; now < 5000; now++) { end = end.filter(e => e > now); while (end.length < o.workers && line.length) start(o.newestFirst ? line.pop() : line.shift(), now); for (const r of q) if (r.at === now) { if (end.length < o.workers) start(r, now); else if (line.length < o.maxQueue) line.push(r); else refused++ } } const m = serve(q, o); if (m.good !== good || m.refused !== refused || m.dropped !== dropped || m.busy !== busy) return false } return true }]] } },
  'W1-4': { code: { contract: `<code>makeScaler({target, min, max, holdMs})</code> → <code>{step(now, running, metric)}</code>, which returns how many machines there should be. The wish of a moment is <code>running · metric / target</code>, rounded up, and kept between <code>min</code> and <code>max</code>. If the wish is larger than <code>running</code>, return it at once. Otherwise return the <i>largest</i> wish of the last <code>holdMs</code>, the present one included (a wish from time t counts while <code>now - t &lt; holdMs</code>), but never more than <code>running</code>. If <code>metric</code> is <code>null</code>, nobody knows anything: return <code>running</code>, and remember no wish.`,
   stub: `function makeScaler({ target, min, max, holdMs }) {\n  return {\n    step(now, running, metric) { return running; }\n  };\n}\n`,
   tests: [
    ['More, right away', () => { const s = makeScaler({ target: 50, min: 2, max: 20, holdMs: 300 }); return s.step(0, 4, 75) === 6 && s.step(10, 6, 51) === 7 }],
    ['Between the limits', () => { const s = makeScaler({ target: 50, min: 2, max: 8, holdMs: 1 }); return s.step(0, 6, 100) === 8 && s.step(10, 8, 0) === 2 }],
    ['Fewer, but only after a while', () => { const s = makeScaler({ target: 50, min: 1, max: 99, holdMs: 300 }); return s.step(0, 10, 50) === 10 && s.step(100, 10, 20) === 10 && s.step(200, 10, 25) === 10 && s.step(300, 10, 20) === 5 && s.step(399, 5, 50) === 5 }],
    ['Never more because of the past', () => { const s = makeScaler({ target: 50, min: 1, max: 99, holdMs: 1000 }); s.step(0, 10, 100); return s.step(10, 12, 50) === 12 }],
    ['Nobody knows', () => { const s = makeScaler({ target: 50, min: 1, max: 99, holdMs: 100 }); return s.step(0, 7, null) === 7 && s.step(1, 7, 10) === 2 }]] } },
  'W1-5': { pset: { items: [
    { q: 'A request takes 200 ms, and 300 come in each second. How many are being worked on at the same time, on average?', ans: 60, tol: 0, sol: '300 × 0.2. That’s Little’s law, and you’ve met it in the chapter about waiting.' },
    { q: 'One server answers 500 requests a second before it breaks, and at the worst hour there are 4,200. You want to survive it if two servers are gone. How many do you need?', ans: 11, tol: 0, sol: '4,200 / 500 is 8.4, so 9 that work. And two more.' },
    { q: 'They’re in three zones, equally many in each, and now a whole zone may go. 4,200 requests, 500 each. How many do you need in all?', ans: 15, tol: 0, sol: 'The two zones that are left need 9, so 5 in each, and three times 5.' },
    { q: 'A phone, a gateway and a service each try 4 times. The database fails every time. How many times is it asked for one tap on the phone?', ans: 64, tol: 0, sol: '4 × 4 × 4.' },
    { q: 'And if only the service retries?', ans: 4, tol: 0, sol: 'Four. The others pass the bad news on.' },
    { q: 'There are 100 workers, and a queue for 1,000. Each request takes 100 ms. The queue’s full. How many milliseconds does the last one in it take, with its own work?', ans: 1100, tol: 0, sol: '1,000 in front of it, 100 at a time, so 10 rounds of 100 ms. And then its own.' },
    { q: 'You’re first told of a broken server after 2 failed checks, one every 30 seconds. At the worst, for how many seconds does it still get requests? Count from just after a good check, and don’t count the time a check takes.', ans: 60, tol: 0, sol: 'The first bad one comes after 30 s, and the second one after 60.' },
    { q: 'A client gives up after 1,000 ms. The gateway has spent 150 ms, and passes on the time that’s left, minus 50 ms for the way back. How many milliseconds does the service get?', ans: 800, tol: 0, sol: '1,000 − 150 − 50.' },
    { q: 'You may lose 1 request in 1,000 to timeouts that were too short. Which percentile of the answer times do you take as the timeout?', ans: 99.9, tol: 0, sol: 'The one below which 999 of 1,000 are. Amazon’s article starts just like that.' }] } },
  'W1-6': { rubric: { prompt: 'Say what happened, in the order in which it happened, and why it didn’t stop by itself. Then say what you’d do in the first ten minutes, and what you’d change in the week after, in which order, and how you’d test that it helps.', points: [
    'The trigger (the release that emptied the cache) and the reason why it went on (retries, and a queue full of requests that nobody was waiting for) are kept apart', 'The load on the database is worked out: what the cache used to keep away, and what the retries multiply', 'The health check that asks the database took healthy servers out, and made it worse', 'First ten minutes: cut the traffic to a small part, or switch the retries off, and let it come back slowly while the cache fills; starting more servers alone would hurt the database', 'The week after: a retry budget in one layer, a short queue with a deadline, a health check that’s only local, a release that doesn’t empty the whole cache', 'A load test beyond the limit, with an empty cache, and a number that decides whether it has worked', 'Something that isn’t known is called unknown'] } } }
}, {
why: `Your service runs on AWS, and there are two of it behind a load balancer. And one Friday evening there are ten times as many people as usual. What happens? You’d like to say, “it gets a bit slower”. That isn’t what happens. What happens is that it’s slow, and then people press the button again, and then it’s gone, and it <i>stays</i> gone, even when the people have left. Companies with very clever engineers have had that, and some of them wrote down what they’d learned. This module follows three articles from Amazon and three chapters from Google’s book about keeping things running. And you’ll see all of it happen, in little programs, before you build the parts that prevent it.`,
order: '1 2 3 4 W1-1 5 6 7 8 W1-4 9 10 W1-3 11 12 13 W1-2 14 15 W1-5 W1-6 16 v',
lesson: `
<h3>1. Ten cashiers</h3>
<p>There are ten cashiers in a supermarket, and somebody’s standing at the entrance to the checkouts, and he tells each customer where to go. That’s a load balancer. How should he do it?</p>
<p>“You to number 1, you to number 2, you to number 3 …” It’s fair, it’s simple, and he doesn’t even have to look up. It’s called <b>round robin</b>, and AWS’s load balancer does exactly that if you don’t tell it anything else.</p>
<p>And then there’s the lady with two full carts at number 4. He doesn’t look up, so he sends the next one to number 4 as well, when it’s number 4’s turn. And that man’s only got a bottle of milk.</p>
<p>So that’s the whole question of this first part. Is it worth it to look up?</p>

<h3>2. Look up</h3>
${run('Ten servers, and one request in twenty takes 200 ms instead of 8. Look at the unlucky ones, on the right. Which way of choosing is the best?', `
import random, heapq
def serve(how, n=20000):
    rng = random.Random(1)
    free = [[0]*4 for _ in range(10)]
    busy = [[] for _ in range(10)]
    t, turn, took = 0, 0, []
    for i in range(n):
        t += rng.expovariate(1.5)
        for b in busy:
            while b and b[0] <= t:
                heapq.heappop(b)
        if how == 'random':
            s = rng.randrange(10)
        elif how == 'in turn':
            s = turn = (turn + 1) % 10
        elif how == 'least':
            s = min(range(10),
                    key=lambda k: len(busy[k]))
        else:                # best of two
            a, b = rng.sample(range(10), 2)
            s = (a if len(busy[a])
                 <= len(busy[b]) else b)
        cost = 200 if rng.random() < .05 else 8
        w = min(range(4),
                key=lambda k: free[s][k])
        end = max(t, free[s][w]) + cost
        free[s][w] = end
        heapq.heappush(busy[s], end)
        took.append(end - t)
    took.sort()
    return [round(took[int(n * q)])
            for q in (.5, .99, .999)]
print('             half  99%  99.9%')
for h in ('random', 'in turn',
          'best of 2', 'least'):
    a, b, c = serve(h)
    print(f'{h:10} {a:5}{b:6}{c:6}')
`)}
<p>Half of them don’t notice anything, whatever you do. Eight milliseconds. But look at the one in a thousand. If he doesn’t look up, that one waits half as long again, behind somebody with two full carts. If he does look up, there’s nobody in front of her.</p>
<p>So send each request to the one who’s got the fewest open. On AWS it’s called “least outstanding requests”, and it’s one setting.</p>
<p>And there’s something in the third line that I find astonishing. He didn’t look at all ten. He picked two at random, and took the better one. And it’s almost as good.</p>

<h3>3. Why two is enough</h3>
<p>Why would anybody want only two, if it’s so easy to look at ten?</p>
<p>Because there isn’t only one man at the entrance. There are a hundred gateways, and each of them only knows what <i>he’s</i> sent where. He doesn’t see what the others are doing. So suppose that they get a list every second. “Number 7 has nothing to do!” And all hundred of them read that, and for one second everybody sends everything to number 7.</p>
<p>If each of them picks two at random, they pick different ones. Nobody’s running after the same news. You lose a tiny bit, and you never get the stampede.</p>
<p>And Google found out something else, and it’s a little sad. In their big services they counted open requests like that, each client only his own, and the busiest server still had twice as much to do as the laziest. Because open requests aren’t work. Most of them are only waiting for somebody else. What helped was that each server <i>said</i> how busy he was, in every answer that he sent, and the clients listened.</p>

<h3>4. The quickest of them all</h3>
<p>One of the ten is broken. Every request that he gets, he answers after one millisecond: “Error.” And the others need twenty.</p>
<p>Who’s got the fewest open requests, all the time?</p>
${run('Server 7 is broken, and very quick. What part of all the requests does he get in each case?', `
import random
def lost(how, memory=0):
    rng = random.Random(2)
    ends = [[] for _ in range(10)]
    errs = [[] for _ in range(10)]
    bad = turn = t = 0
    for i in range(20000):
        t += rng.expovariate(4)
        for k in range(10):
            ends[k] = [e for e in ends[k]
                       if e > t]
            errs[k] = [e for e in errs[k]
                       if e > t - memory]
        if how == 'in turn':
            s = turn = (turn + 1) % 10
        else:
            load = [len(ends[k]) + len(errs[k])
                    for k in range(10)]
            s = rng.choice([k for k in
                range(10)
                if load[k] == min(load)])
        if s == 7:
            bad += 1
            ends[s].append(t + 1)
            errs[s].append(t)
        else:
            ends[s].append(t + 20)
    return f'{bad / 200:5.1f} %'
print('in turn            ', lost('in turn'))
print('least open         ', lost('least'))
print('errors count, 1 s  ',
      lost('least', 1000))
`)}
<p>Sixty percent! With taking turns it would’ve been ten. He’s swallowing everything, because he’s so wonderfully quick. Google calls it a sinkhole, and at Amazon they say black hole, and both of them learned about it the hard way.</p>
<p>And the repair’s so small that you could miss it. Count his recent errors as if they were open requests. Then he looks busy. You’re going to build that one now.</p>

<h3>5. “Are you well?”</h3>
<p>Better still, take him out. So every few seconds somebody asks each server: “Are you well?” It’s called a health check. On AWS it’s every 30 seconds, if you don’t change it, and two bad answers in a row and he’s out.</p>
<p>And what does he have to look at before he says yes? You could only ask whether he’s there at all. That one with the errors would’ve said yes. He <i>was</i> there. So look a bit deeper. Can he write to his disk? Does the real program answer, and is there something sensible in it?</p>
<p>And then somebody has a really good idea. “He should also try the database! If he can’t get to the database, he’s no use to anyone.” It sounds so right. Think about it for a moment before you go on. There’s one database.</p>

<h3>6. All of them, at once</h3>
<p>The database has a hiccup. Ten seconds. And every single server says, truthfully, “I’m not well”. And so all of them are taken out. And now your whole site’s gone, also the half of it that doesn’t even need the database. It took them ten seconds to get well, and it’ll take a few minutes until they’re all back in.</p>
<p>So there’s a rule. What may take a server out is only what’s wrong with <i>him</i>. His disk, his memory, his own process. If it’s something that he shares with all the others, tell somebody, ring a bell, but don’t let it empty the house.</p>
<p>And there’s a last line of defense. If <i>all</i> of them say that they’re ill, AWS’s load balancer doesn’t believe it, and sends requests to all of them anyway. It’s called <b>failing open</b>. If everybody in the room has a fever, it’s probably the thermometer.</p>
${box('A server’s terribly busy, and so he answers the health check too late. What happens then?', 'He’s taken out, in the very moment when you need him most. And the others get his work, and then the next one’s too late. So the answer to “are you well?” has to go first, before all the other work, and there has to be a worker who’s free for it.')}

<h3>7. How many do you need?</h3>
<p>Find out what one of them can do. Don’t guess. Push him until he breaks, and go on pushing, because you’d like to know <i>how</i> he breaks. Say that it’s 500 a second. And your worst hour has 4,200. So that’s nine.</p>
<p>And now one of them’s being updated, and another one’s disk is full. So you need eleven. And if they’re in three different buildings, and you’d like to survive it if one of the buildings goes dark, then it’s fifteen. That’s what it costs, and now you can tell somebody why.</p>
<p>Or you could let a machine do that for you. At night there are three and in the evening there are fifteen, and you only pay for what’s there. It works like the thermostat on the wall. “Keep them at 50 percent.” If they’re hotter than that, turn some on.</p>

<h3>8. The thermostat</h3>
${run('The crowd comes at minute 10, three times as many as before. A new machine takes 3 minutes to start. How many requests are lost if we aim at 50 percent, and how many at 80?', `
from math import ceil
def hour(target, warm=3, hold=10):
    n, coming, lost = 4, [], 0
    log, wish = [], []
    for m in range(40):
        n += sum(k for t, k in coming
                 if t == m)
        load = 900 if 10 <= m < 25 else 300
        busy = min(100, load / n)   # percent
        lost += max(0, load - n * 100) * 60
        due = sum(k for t, k in coming
                  if t > m)
        w = ceil(n * busy / target)
        wish = (wish + [w])[-hold:]
        if w > n + due:
            coming.append((m + warm,
                           w - n - due))
        elif max(wish) < n:
            n = max(wish)
        log.append(n)
    return log, lost
for target in (50, 80):
    log, lost = hour(target)
    print('aim at', target, 'percent')
    print(' ', *log[:20])
    print(' ', *log[20:])
    print('  lost', lost)
`)}
<p>At 80 percent it’s nearly four times as many that were lost. And look at why. They’re at 100 percent, all of them, and it can’t get any hotter than that. So the thermostat can’t see <i>how much</i> is missing. It only thinks, “a little more”. And then it waits for three minutes, and then a little more again.</p>
<p>So the cold is what you’re paying for. It’s the three minutes until somebody comes. If your machines start quickly, you can aim higher.</p>
<p>And did you see that it goes up at once, and down only after ten minutes? If it went down just as quickly, it’d be going up and down all evening.</p>

<h3>9. Busy, and nobody’s served</h3>
<p>But those three minutes are still there. There’s more coming in than you can do. What does a server do then, if nobody’s told him anything? He’s polite. He says, “please take a seat”, to every one of them.</p>
${run('The server can do 100 a second. People wait for one second, and then they leave. What gets done if 110 come? And with a waiting room that has only 80 chairs?', `
from collections import deque
def good(load, chairs):
    line, ok = deque(), 0
    for tick in range(600):  # tenths of a s
        for _ in range(load // 10):
            if len(line) < chairs:
                line.append(tick)
        for _ in range(10):  # 100 a second
            if line:
                came = line.popleft()
                if tick - came <= 10:
                    ok += 1
    return ok // 60
print('come  no limit  80 chairs')
for load in (50, 90, 100, 110, 150, 300):
    print(f'{load:4}{good(load, 10**9):10}'
          f'{good(load, 80):11}')
`)}
<p>Read that second column again. 100 come, and 100 are served. 110 come, and it’s <i>nineteen</i>. He’s just as busy as before! He’s working as hard as he can. But everybody that he gets to has been sitting there for more than a second, and has gone home.</p>
<p>So there are two words that you have to keep apart. How much he does, that’s the throughput. And how much of it was any <i>use</i> to somebody, people call that <b>goodput</b>.</p>

<h3>10. Say no</h3>
<p>And now the third column. He’s got 80 chairs, and when they’re taken he says, “I’m sorry, we’re full”, right at the door. And he serves a hundred a second, even if three hundred come. It’s called <b>load shedding</b>, and it’s probably the most useful thing in this module. It feels rude. It’s the only way that anybody gets anything.</p>
<p>There are a few things that make it better. Saying no has to be cheap, so do it first, before you’ve looked up who it is. Look at the clock before you start. If somebody’s left already, don’t cook for him. And when it’s full, think about who you’re turning away. There’s somebody with his credit card in his hand, and there’s a robot that’s reading your pages for a search engine. And somebody who’s on the last step of three should get through before somebody who’s on the first. Otherwise you’ve done two steps for nothing.</p>
<p>And there’s an odd one. When it’s really crowded, take the <i>newest</i> first. It’s unfair. But he’s the one who’s still there.</p>
${box('You turn people away as soon as the processor’s at 60 percent. And your thermostat starts new machines at 70 percent. What happens?', 'Nothing. It never gets to 70. You’re turning people away for ever, and the thermostat thinks that everything’s fine. Amazon warns about just that. So turn people away later than you call for help.')}

<h3>11. Try again</h3>
<p>“No.” And what do they do, all those who’ve been told no? They press the button again. And so does your program.</p>
<p>A phone asks a gateway, and the gateway asks a service, and the service asks a database. And each of them’s been told by somebody careful, “if it doesn’t work, try it four times in all”. And now the database says no. How often has it been asked, for one single tap on a phone? Four times four times four. <b>Sixty-four.</b></p>
<p>And it had said no because it had too much to do.</p>
<p>So only <i>one</i> of them may try again, and that’s whoever’s right above the one who said no. All the others just pass it on.</p>

<h3>12. It doesn’t get well again</h3>
<p>I’d like you to see the worst one of all. There are 80 requests a second, and the server can do 100. Everything’s fine. And then, at second 10, he’s gone for three seconds. Somebody tripped over a cable. And at second 13 he’s back, as healthy as ever. Saying no costs him a fifth of a real answer.</p>
${run('How long does it take until everything’s as it was? Watch the last two lines.', `
def storm(tries):
    later, out = {}, []
    for s in range(60):
        now = later.pop(s, {})
        now[1] = now.get(1, 0) + 80
        room = 0 if 10 <= s < 13 else 100
        n = sum(now.values())
        good = (room - .2 * n) / .8
        good = max(0, min(n, good))
        for k, x in now.items():
            if k < tries:
                d = later.setdefault(s+1, {})
                d[k+1] = x * (1 - good / n)
        out.append(round(good))
    return out
print('answered in second')
print('tries   9  11  13  15  20  30  59')
for tries in (1, 3, 4, 8):
    o = storm(tries)
    print(f'{tries:5}', *(f'{o[i]:3}' for i in
          (9, 11, 13, 15, 20, 30, 59)))
`)}
<p>With four tries, it’s a bit of a mess for a few seconds. And with eight tries, it never comes back. The cable’s in again, and the server’s healthy, and there are only 80 people, and he could do 100. And he’s answering <i>nobody</i>. He’s spending all day saying no to people who are asking again because he’d said no.</p>
<p>You can wait for as long as you like. You can restart him. He’ll go down again. It only ends if you take most of the people away, and then let them back in, slowly. Google’s book says it plainly. If the whole thing’s crashing, let one percent in.</p>

<h3>13. Not all at the same time</h3>
<p>So you tell your program to wait before it tries again. One second, and then two, and then four, and then eight. That’s kind of you. And a thousand phones lost their connection in the same moment. So they all wait for one second. And then they all come back. At the same time.</p>
${run('A thousand clients, and five tries each. What’s the largest number in one tenth of a second?', `
import random
def busiest(wait):
    rng, hits = random.Random(4), {}
    for client in range(1000):
        t = 0
        for k in range(5):
            t += wait(k, rng)
            b = int(t * 10)
            hits[b] = hits.get(b, 0) + 1
    return max(hits.values())
print('1 second each time ',
      busiest(lambda k, r: 1))
print('1, 2, 4, 8, 16     ',
      busiest(lambda k, r: 2**k))
print('anything up to that',
      busiest(lambda k, r:
              r.uniform(0, 2**k)))
`)}
<p>Waiting longer didn’t help at all! They’re still marching in step, only more slowly. What helps is a bit of chance. Wait for <i>anything</i> between nothing and four seconds. It’s called <b>jitter</b>.</p>
<p>And do it with everything that runs on the hour, too. There are an awful lot of programs in this world that wake up at midnight.</p>
<p>And then give your program some pocket money. Each answer that it gets puts a tenth of a coin into the jar, and trying again costs one coin. If nearly everything works, there’s always enough in there. And if nothing works, the jar’s empty after a moment, and it’s quiet. That’s a <b>retry budget</b>, and it would’ve saved the man with the cable.</p>

<h3>14. I can’t wait any longer</h3>
<p>And one more, and then you’ve got all of them. Always say how long you’ll wait. Not “until something comes”. If you wait forever, and there are a hundred of you, then one day all hundred are waiting for the same dead server, and nobody’s left to do anything.</p>
<p>How long, then? Look at how long it usually takes. If you can live with giving up too early once in a thousand times, take the time in which 999 out of a thousand are done.</p>
<p>And pass it on! The phone waits for one second. You’ve used up 150 milliseconds of that. So you tell the next one, “I need it in 800”. And he tells the next one. And then somewhere deep down, somebody looks at the clock and says, “That’s over already”, and he doesn’t even start. If nobody tells him, he’ll work on it for ten seconds, and very thoroughly, and then he’ll hand it to somebody who isn’t there.</p>

<h3>15. Going home</h3>
<p>You’re bringing out a new version, so the old servers have to go. If you just switch one off, then everybody that he was talking to gets an error.</p>
<p>So he says, “Nobody new for me, please. I’ll just finish with these.” Google calls that a lame duck. On AWS it’s the deregistration delay, and it’s 300 seconds if you don’t change it. For a small web service that’s rather long, and it’s why your releases take forever. If your slowest request takes ten seconds, give it thirty.</p>
<p>And your program has to play along. First somebody sends it a signal, SIGTERM. It stops taking new ones, finishes the old ones, and then it goes. If it ignores that, somebody pulls the plug a little later, and he won’t ask.</p>
${more(`${a('https://aws.amazon.com/builders-library/using-load-shedding-to-avoid-overload/', 'Amazon about saying no')}, and ${a('https://sre.google/sre-book/addressing-cascading-failures/', 'Google about failures that spread')}. Those two are the best that there is about this.`)}

<h3>16. Saying it out loud</h3>
${ask('Which load balancing algorithm would you choose, and why?', 'Round robin if the requests cost about the same and the servers are alike. Otherwise least outstanding requests, since one expensive request shouldn’t collect others behind it. If there are many balancers with old information, the better of two random ones, so that they don’t all run to the same server. Errors have to count as load, or a broken server that fails fast attracts everything. And I’d look at the p99 and not at the average, since that’s where the difference is.', 'And with connections that stay open for hours?')}
${ask('Your service is overloaded. What should it do?', 'Refuse early and cheaply what it can’t finish in time, so that what it accepts is still answered quickly. That means a short queue, a deadline that travels with the request, and priorities: health checks first, then people, then robots. Throughput isn’t the goal, goodput is. At the same time it scales out, and the threshold for refusing has to be above the one for scaling. And callers retry in one layer only, with a budget, backoff and jitter.', 'How do you test that it really behaves like that?')}
${ask('The cause is repaired, and the service still doesn’t recover. Why?', 'Because the overload feeds itself. Retries keep the load above what it can do, queues are full of requests that nobody’s waiting for, caches are empty, and servers that come back are hit by everything at once. So I cut the load far below normal, to a small percentage if necessary, let it stabilize and warm up, and raise it slowly. Afterward I take away whatever kept it going: unlimited retries, long queues, and health checks that take out busy servers.', 'How do you cut the traffic, in practice, on AWS?')}`,
project: { name: 'frontdoor', goal: 'A small load balancer with everything that it needs on a bad day, and a storm to prove it.', stages: [
 ['W1-1', 'the man at the entrance', '<p>Write a small program that takes HTTP requests and passes them on to three others, which you start yourself. It picks the better of two. And then break one of the three, so that it answers with an error at once, and watch who gets how many.</p>', ['I can see how many requests each of them got.', 'The broken one gets very few.']],
 ['W1-3', 'we’re full', '<p>Now give it a small waiting room and a clock. And then push it, far beyond what it can do. There are tools for that, <code>hey</code> and <code>k6</code> for instance, or you write a loop. Draw two lines: how many came, and how many were answered in time.</p>', ['The second line stays flat when I push harder.', 'I have the same picture without the waiting room, for comparison.']],
 ['W1-2', 'three seconds of darkness', '<p>Write a client that tries again. First a stupid one, and then a good one. And then switch off all three servers for three seconds, in the middle of it all. How long does it take until everything’s back to normal, with each of the two?</p>', ['I have both times.', 'My good client has a budget, and I saw it run empty.']],
 ['l15', 'on GitHub', '<p>Write it up, with the pictures. And put down three numbers that you’ve chosen: how many chairs, how long you wait, how often you try again. And for each of them, why. Somebody’s going to ask.</p>', ['My three numbers each have a reason, and it’s a measurement.', 'I explained out loud why the service didn’t come back by itself.']]] },
tasks: {
'W1-1': { title: 'The better of two', task: 'Pick two servers at random, and take the one that’s got less to do. And whoever’s failed lately looks as if he were busy.</p><p>Do it with three servers on paper. a has two open, b has none, c has one. You pick a and c. Who gets it? And then b fails three times in a row. What’s his load now?',
  hints: ['To get a second one that’s different, make a list without the first, and pick from that.', 'For each server, keep a number for what’s open and a list of the times when he failed. When may you forget a time?'],
  done: ['All checks pass.', 'I changed the memory to 0, and looked at what the last check says then.'] },
'W1-4': { title: 'Up quickly, down slowly', task: 'How many machines should there be? It’s like a thermostat. If it’s too hot, more, and right away. If it’s too cold, fewer, but wait a while first.</p><p>There are 4 machines at 75 percent, and you’d like to have 50. So 4 · 75 / 50 is 6. And now there are 6, and it’s at 20 percent. That’s 3. But five minutes ago you still wanted 6, so you wait.',
  hints: ['Keep a list of pairs, when and how many. Throw out what’s too old.', 'What if somebody else has already taken machines away? Then an old wish is larger than what’s running.'],
  done: ['All checks pass.', 'I tried it with a load that jumps up and down every minute, once with holdMs and once without.'] },
'W1-3': { title: 'We’re full', task: 'A server with a few workers and a waiting room. When all the chairs are taken, he says no. And if somebody’s gone already, he doesn’t start.</p><p>One worker, and each takes 10. They come at 0, 1 and 2, and there’s one chair. The first one starts. The second sits down. And the third? And then the second one only wants to wait for 15. He came at 1, so until 16. When would he be done?',
  hints: ['Keep a list of the times when the workers get free, and always look at the smallest first.', 'Before you let anybody in at time t, finish everything that happens up to t. And at the end, when nobody comes any more?', 'If somebody’s dropped, no time has gone by. The worker’s still free, so take the next one.'],
  done: ['All checks pass.', 'I drew goodput for 50 to 300 percent of what he can do, for no limit, a short queue, and the newest first.'] },
'W1-2': { title: 'Shall I try again?', task: 'When, how often, and whether at all. And there’s a jar with coins in it, so that your program stops asking when nothing works.</p><p>A payment was sent with POST, and no answer came. Was it done? You don’t know! So you mustn’t send it again. But with “503, I’m overloaded” he’s telling you that he didn’t start. That one you may.',
  hints: ['For large numbers of attempts, 2 to the power of that gets enormous. The smaller of the two takes care of it.', 'Ask the jar last. Otherwise you’ll pay for something that you wouldn’t have done anyway.'],
  done: ['All checks pass.', 'I put the budget into the program with the storm, and eight tries don’t kill it any more.'] },
'W1-5': { title: 'With a pencil', task: 'Nine sums about servers, chairs and patience. You’ll do sums like these at a whiteboard, while somebody’s watching, so do them by hand.</p><p>To warm up: 100 requests a second, and each takes half a second. So at any moment there are 50 of them being worked on.',
  hints: ['How many are in there = how many come in a second × how long they stay.'],
  done: ['I did all of them on paper first, and can explain the ones that I’d got wrong.'] },
'W1-6': { title: 'Friday, 18:04', task: 'Here’s what somebody wrote down that evening.</p><p>18:00, a new version goes out, and all 12 servers restart. Each of them has a cache in its memory, and normally 90 percent of the questions are answered out of that. There are 1,000 questions a second, and the database can do 400. 18:01, the database is at 100 percent. Answers take 9 seconds. The gateway waits for 2 seconds and then tries again, three times in all, and the app on the phone does the same. 18:03, the health check, which asks the database, fails on 8 of the 12 servers. 18:04, everything’s dark. 18:20, they go back to the old version. It doesn’t help.',
  hints: ['How many questions a second reached the database at 17:59? And at 18:01, if you count the tries?', 'Going back to the old version restarts all of them again.'],
  done: ['I wrote it before I looked at the list, and marked it afterwards.'] } }
});
}
