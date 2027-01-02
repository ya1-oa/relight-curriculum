// The cloud, W7: observability (CP-0060). Written from: Google's SRE book, chapter 6; the Prometheus documentation on histograms and naming; the overview of the OpenTelemetry specification; the SRE workbook on alerting.
{
const { run, runjs, more, a, ask, box, c, tab } = window.BOOKKIT;
NEWREF('sre6', 'Google, Site Reliability Engineering, chapter 6: Monitoring Distributed Systems', 'https://sre.google/sre-book/monitoring-distributed-systems/', 'Book', 'In full. Symptoms and causes, the four golden signals, and the questions to ask before an alert may wake anybody.');
NEWREF('promhist', 'Prometheus, Histograms and summaries', 'https://prometheus.io/docs/practices/histograms/', 'Documentation', 'The overview, and the part about why one can’t add up percentiles.');
NEWREF('otelspec', 'OpenTelemetry, Overview of the specification', 'https://opentelemetry.io/docs/specs/otel/overview/', 'Specification', 'The sections on traces, spans and context.');
window.NEWMOD('W7', {
 level: 'L15', title: 'Seeing what’s going on: metrics, traces and logs', track: 'Cloud', reads: ['sre6', 'promhist', 'otelspec'],
 gate: ['All checks in the page pass.', 'Somebody has broken your service without telling you how, and you found it from your own pictures.'],
 viva: { q: '', points: ['Latency, traffic, errors, saturation; failures measured apart from successes', 'Averages hide the tail; percentiles come from buckets, buckets can be added up, percentiles can’t', 'Counters only go up; take the rate of each first, and then the sum', 'Every combination of labels is a series of its own, so no user ids in labels', 'A trace is made of spans with a parent; the context has to be passed on by everybody', 'Logs as data, with the trace’s id, and without secrets', 'Alerts on symptoms, and dashboards for causes'] },
 ex: {
  'W7-1': { code: { contract: `<code>makeHistogram(bounds)</code>. <code>bounds</code> is a rising list of numbers; each is the upper edge of a bucket and belongs to it, and there’s one more bucket for everything above the last. → <code>{observe(x), counts, count, sum, merge(other), quantile(q)}</code>. <code>counts</code> is the list of how many are in each bucket (not added up), one longer than <code>bounds</code>. <code>merge</code> adds another histogram with the same bounds to this one; with other bounds it throws an <code>Error</code> and changes nothing. <code>quantile(q)</code> estimates as Prometheus does: take the rank <code>q · count</code>, and find the first bucket for which the number of values up to and including it is at least the rank, and which isn’t empty. In it, assume that the values are spread evenly between the lower edge (0 for the first one) and the upper edge: lower + width · (rank − number below) / number in it. If it’s the last bucket, return the last of the <code>bounds</code>. With no values: <code>NaN</code>.`,
   stub: `function makeHistogram(bounds) {\n  const all = [];\n  return {\n    counts: [], count: 0, sum: 0,\n    observe(x) { all.push(x); },\n    merge(other) {},\n    quantile(q) { return NaN; }\n  };\n}\n`,
   tests: [
    ['Into which drawer?', () => { const h = makeHistogram([10, 50, 100]); [1, 10, 11, 50, 99, 100, 101, 5000].forEach(x => h.observe(x)); return h.counts.join() === '2,2,2,2' && h.count === 8 && h.sum === 5372 }],
    ['In the middle of a drawer', () => { const h = makeHistogram([10, 50, 100]); for (let i = 0; i < 100; i++) h.observe(i < 50 ? 5 : 20); return Math.abs(h.quantile(.25) - 5) < 1e-9 && Math.abs(h.quantile(.75) - 30) < 1e-9 && Math.abs(h.quantile(.5) - 10) < 1e-9 && Math.abs(h.quantile(1) - 50) < 1e-9 }],
    ['Above the last edge, nobody knows', () => { const h = makeHistogram([10, 50]); [1, 900, 900, 900].forEach(x => h.observe(x)); return h.quantile(.99) === 50 && Number.isNaN(makeHistogram([1]).quantile(.5)) }],
    ['Two together', () => { const a = makeHistogram([10, 50]), b = makeHistogram([10, 50]), x = makeHistogram([10, 60]); a.observe(1); b.observe(20); b.observe(99); a.merge(b); let threw = false; try { a.merge(x) } catch (e) { threw = e instanceof Error } return threw && a.counts.join() === '1,1,1' && a.count === 3 && a.sum === 120 && b.count === 2 }],
    ['Never off by more than one drawer', () => { let s = 3; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647, B = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000]; for (let k = 0; k < 20; k++) { const h = makeHistogram(B), v = Array.from({ length: 500 }, () => Math.exp(rnd() * 6.8)); v.forEach(x => h.observe(x)); v.sort((p, q) => p - q); for (const q of [.1, .5, .9, .99]) { const real = v[Math.ceil(q * 500) - 1], e = h.quantile(q), i = B.findIndex(b => real <= b); if (!(e >= (B[i - 1] ?? 0) - 1e-9 && e <= B[i] + 1e-9)) return false } } return true }]] } },
  'W7-2': { code: { contract: `A counter only goes up, and begins at 0 again when its program is restarted. <code>increase(samples)</code>: <code>samples</code> are <code>[time in s, value]</code>, in order. Return by how much it went up: add up the differences between neighbors, and where the value has <i>fallen</i>, it was restarted, and everything that it shows now is new. With fewer than two samples return <code>null</code>. <code>rate(samples)</code> is that, divided by the seconds between the first and the last sample, or <code>null</code>. <code>errorRatio(servers)</code>: each of the <code>servers</code> is <code>{ok: samples, bad: samples}</code>. Return the share of the failures in all requests of all servers together: first the rate of each counter, and then the sums. Leave out a counter whose rate is <code>null</code>. If there were no requests, return 0.`,
   stub: `function increase(samples) {\n  return samples[samples.length - 1][1] - samples[0][1];\n}\nfunction rate(samples) {\n  return increase(samples);\n}\nfunction errorRatio(servers) {\n  return 0;\n}\n`,
   tests: [
    ['Going up', () => increase([[0, 100], [15, 130], [30, 160]]) === 60 && rate([[0, 100], [15, 130], [30, 160]]) === 2],
    ['Restarted', () => increase([[0, 100], [15, 130], [30, 10], [45, 40]]) === 70 && increase([[0, 5], [10, 0], [20, 5], [30, 2]]) === 7],
    ['Too little to say', () => increase([[0, 5]]) === null && rate([]) === null && rate([[3, 9]]) === null && rate([[0, 9], [10, 9]]) === 0],
    ['Of all servers', () => { const s = [{ ok: [[0, 0], [10, 90]], bad: [[0, 0], [10, 10]] }, { ok: [[0, 5000], [10, 300]], bad: [[0, 70], [10, 0]] }]; return Math.abs(errorRatio(s) - 10 / 400) < 1e-9 }],
    ['Nothing’s happened, or nothing’s known', () => errorRatio([]) === 0 && errorRatio([{ ok: [[0, 7], [9, 7]], bad: [[0, 1], [9, 1]] }]) === 0 && Math.abs(errorRatio([{ ok: [[0, 1]], bad: [[0, 0], [10, 5]] }, { ok: [[0, 0], [10, 5]], bad: [[0, 0]] }]) - .5) < 1e-9]] } },
  'W7-3': { code: { contract: `<code>explain(spans)</code>. Each span is <code>{id, parent, name, start, end}</code>, in any order; one has <code>parent: null</code>, and that’s the root. Return <code>{total, self, path, lost}</code>. <code>total</code>: how long the root took. <code>self</code>: for each <i>name</i>, how long spans of that name were working themselves, added up: the length of a span without the time in which at least one of its children was running. (Children may overlap each other, and may begin before or end after their parent; only what lies inside of the parent counts.) <code>path</code>: the names along which one has to look first: begin at the root, and go on to the child that <i>ends last</i>, again and again, until there’s none; if two end at the same time, take the one that began first. <code>lost</code>: the sorted ids of the spans whose parent isn’t in the list, and of everything below them. They don’t count for anything else.`,
   stub: `function explain(spans) {\n  const root = spans[0];\n  return { total: root.end - root.start, self: {}, path: [root.name], lost: [] };\n}\n`,
   tests: [
    ['One after the other', () => { const r = explain([{ id: 2, parent: 1, name: 'db', start: 10, end: 40 }, { id: 1, parent: null, name: 'web', start: 0, end: 100 }, { id: 3, parent: 1, name: 'mail', start: 50, end: 90 }]); return r.total === 100 && r.self.web === 30 && r.self.db === 30 && r.self.mail === 40 && r.path.join() === 'web,mail' && r.lost.length === 0 }],
    ['Side by side', () => { const r = explain([{ id: 1, parent: null, name: 'web', start: 0, end: 100 }, { id: 2, parent: 1, name: 'a', start: 10, end: 60 }, { id: 3, parent: 1, name: 'b', start: 30, end: 80 }, { id: 4, parent: 1, name: 'c', start: 35, end: 40 }]); return r.self.web === 30 && r.self.a === 50 && r.path.join() === 'web,b' }],
    ['The same question, forty times', () => { const s = [{ id: 'r', parent: null, name: 'web', start: 0, end: 410 }]; for (let i = 0; i < 40; i++) s.push({ id: 'q' + i, parent: 'r', name: 'select', start: i * 10, end: i * 10 + 10 }); const r = explain(s); return r.self.select === 400 && r.self.web === 10 }],
    ['Deeper, and over the edge', () => { const r = explain([{ id: 1, parent: null, name: 'web', start: 0, end: 50 }, { id: 2, parent: 1, name: 'pay', start: 20, end: 70 }, { id: 3, parent: 2, name: 'bank', start: 15, end: 60 }, { id: 4, parent: 1, name: 'x', start: 0, end: 70 }]); return r.self.web === 0 && r.self.pay === 10 && r.self.bank === 45 && r.path.join() === 'web,x' }],
    ['Somebody didn’t pass it on', () => { const r = explain([{ id: 'a', parent: null, name: 'web', start: 0, end: 10 }, { id: 'z', parent: 'gone', name: 'q', start: 1, end: 5 }, { id: 'b', parent: 'z', name: 'r', start: 2, end: 3 }, { id: 'c', parent: 'a', name: 'ok', start: 2, end: 3 }]); return r.lost.join() === 'b,z' && !('q' in r.self) && !('r' in r.self) && r.self.web === 9 }]] } },
  'W7-4': { pset: { items: [
    { q: 'A page asks 20 services, all at the same time, and waits for the last one. Each of them is slow in 1 percent of the cases. In what percentage of the cases is the page slow? Round to a whole number.', ans: 18, tol: 0, sol: '1 − 0.99²⁰ is 0.182.' },
    { q: 'A metric has the labels method (5), path (40), status (8) and server (30). How many series are that at the most?', ans: 48000, tol: 0, sol: '5 × 40 × 8 × 30.' },
    { q: 'It’s a histogram with 12 buckets, and each bucket, the sum and the count are series of their own. How many?', ans: 672000, tol: 0, sol: '48,000 × 14.' },
    { q: 'And now somebody adds the customer’s number, and there are 10,000 customers. How many thousand millions of series? Round to one decimal.', ans: 6.7, tol: 0.05, sol: '672,000 × 10,000 is 6.72 thousand million. That’s the end of your monitoring.' },
    { q: 'Each request writes 1.2 KB of logs, and there are 2,000 a second. How many gigabytes (million KB) a day?', ans: 207.36, tol: 0.5, sol: '2,000 × 1.2 × 86,400 = 207,360,000 KB.' },
    { q: 'You keep 1 percent of the traces, at random. A mistake happens 30 times a day. How many of those would you see on average?', ans: 0.3, tol: 0, sol: 'About one every three days. That’s why one keeps all those that failed.' },
    { q: 'Your goal is 99.9 percent in 30 days. At the moment 2 percent fail. How many days until the whole budget’s gone? One decimal.', ans: 1.5, tol: 0, sol: '20 times as fast as allowed, so 30 / 20.' },
    { q: 'Two servers. One answered 9,000 requests with an average of 20 ms, and the other one 1,000 with an average of 400 ms. What’s the average of all, in ms?', ans: 58, tol: 0, sol: '(9,000 × 20 + 1,000 × 400) / 10,000. And not 210. Averages can be put together if you know the numbers. Percentiles can’t.' }] } },
  'W7-5': { rubric: { given: `<p>09:40, a new version of the product page goes out. 10:05, somebody from support writes, “it’s slow for some people”.</p><ul><li>Requests: 900 a second, as always on a Friday.</li><li>Errors: 0.1 percent, as always.</li><li>Half of the requests: 80 ms, as before. 99 percent: 2.9 s, it was 300 ms.</li><li>Processor of the web servers: 35 percent. Of the database: 40 percent, it was 30.</li><li>Connections to the database: 100 of 100 in use, it was about 20.</li><li>A slow trace: the web server 2.9 s. In it 212 times <code>select * from review where id = …</code>, with 11 ms each, one after the other, and before the first one 480 ms in which nothing can be seen.</li><li>A quick trace: the same, with 2 selects.</li></ul>`, prompt: 'What’s going on? Say what you conclude from each of the lines, also from those that haven’t changed. Name the cause, how you’d prove it, and what you’d do in the next ten minutes and tomorrow. What’s the 480 ms? And which alert should’ve told you, before support did?', points: [
    'It’s a symptom in the tail: some requests, and not all; the median and the error rate say nothing’s wrong', 'Traffic is unchanged, so it isn’t the load; the time of the release fits', 'One query for each review (N+1): products with many reviews are slow, and those with two aren’t', 'The 480 ms are waiting for a free connection, since each slow request holds one for seconds and all 100 are in use; so others are slowed down, too', 'The processor isn’t the limit, so more web servers wouldn’t help and would make it worse for the connections', 'Proof: number of selects against the number of reviews; then go back to the old version, and see the p99 fall', 'Now: roll back. Tomorrow: one query for all, a limit, a test that counts the queries', 'An alert on the p99, or on the share of requests over 1 s, and a graph of the time spent waiting for a connection'] } } }
}, {
why: `“It’s slow for some people.” That’s all you get. You’ve got eleven services, and forty servers, and a hundred thousand lines of logs each minute. And now? You could log in to one of the servers and look around a bit. That used to work. What you’d really like is to be able to ask questions. Which people? Since when? And where does the time go? And for that, your programs have to have been writing down the right things <i>before</i> it happened. There are three kinds of those, and each of them can do something that the others can’t. You’ll build the heart of each one, and then somebody gives you a real mess, and you’ll read it like a doctor. It follows Google’s chapter about monitoring, and the manuals of Prometheus and OpenTelemetry.`,
order: '1 2 3 4 W7-1 5 6 W7-2 7 8 9 W7-3 10 11 12 W7-4 W7-5 13 v',
lesson: `
<h3>1. Three questions</h3>
<p>Is something wrong? Where is it? And why? Those are three different questions, and you need something different for each.</p>
<p>For the first one you need <i>numbers</i>, all the time. How many requests, how many errors, how long. They’re small, and you can keep them for years, and draw them. They’re called <b>metrics</b>. But a number doesn’t tell you who it was.</p>
<p>For the second one you need the way of <i>one</i> request, through all eleven services, with a stopwatch. That’s a <b>trace</b>.</p>
<p>And for the third, somebody has to have written down what he was doing. “Couldn’t read order 91, the address is empty.” That’s a <b>log</b>.</p>
<p>It’s easy to have far too much of the third and none of the other two, because <code>print</code> is always at hand. And then you read for hours.</p>

<h3>2. On average, it’s fine</h3>
${run('99 in a hundred take about 50 ms. One in a hundred takes 5 seconds. What’s the average, and how many are quicker than the average?', `
import random
rng = random.Random(1)
ms = [5000 if rng.random() < .01
      else rng.uniform(30, 70)
      for _ in range(10_000)]
mean = sum(ms) / len(ms)
ms.sort()
at = lambda q: round(ms[int(len(ms) * q)])
print('average     ', round(mean), 'ms')
print('half        ', at(.5), 'ms')
print('90 percent  ', at(.9), 'ms')
print('99.5 percent', at(.995), 'ms')
print('quicker than average:',
      f'{sum(m < mean for m in ms)/100:.0f} %')
`)}
<p>About a hundred milliseconds. That looks good on a slide. And there isn’t one single person who had to wait for a hundred milliseconds! Nearly all of them waited for fifty, and some of them for five seconds.</p>
<p>So don’t ask for the average. Ask, “how long does it take for 99 in a hundred?” That’s the 99th percentile, and everybody says <b>p99</b>. It’s the example from Google’s chapter, by the way, and they put it very drily. If you aren’t looking at how it’s spread out, then thinking that most of them are close to the average is only hope.</p>

<h3>3. Into drawers</h3>
<p>But how do you work that out? You’d have to keep all the times, and sort them. With two thousand a second, and for a month. Nobody does that.</p>
<p>So take a few drawers. Up to 10 milliseconds, up to 30, up to 100, up to 300, up to a second, up to three, and one for the rest. And for each request, put a line on the right one. That’s seven numbers, and it’ll always be seven, no matter how many requests there are. It’s called a <b>histogram</b>.</p>
<p>And where’s the p99? Count through the drawers until you’ve got 99 percent. So it’s in the one from 300 to 1,000, say. Where exactly in there? Nobody knows that any more. You pretend that they’re lying in there evenly, and take the right place. So it’s a guess, and it can be off by as much as the drawer’s wide. That’s why you put an edge exactly where it matters to you. If you’ve promised 300 milliseconds, then there has to be an edge at 300.</p>
<p>And the edges grow, each about three times the one before. At 10 milliseconds, 5 more are a lot. At 3 seconds, nobody cares.</p>
<p>There’s a newer kind where you don’t choose the edges at all. You only say how fine it should be, and it makes the drawers that it needs, and each is about ten percent wider than the one before. If your tools can do that, take it. Then you can change your promise next year without touching the program. You’ll still meet the old kind everywhere.</p>

<h3>4. You can’t average those</h3>
<p>There are two servers. One says, “my p99’s about 95 milliseconds”. The other one says, “mine’s 1,800”. So what’s the p99 of both together?</p>
${run('Take the middle of the two, or work it out with all of them. Is it the same?', `
import random
rng = random.Random(1)
a = [rng.expovariate(1/20)
     for _ in range(9000)]
b = [rng.expovariate(1/400)
     for _ in range(1000)]
p99 = lambda l: sorted(l)[int(len(l)*.99)]
print('server a     ', round(p99(a)))
print('server b     ', round(p99(b)))
print('the middle   ',
      round((p99(a) + p99(b)) / 2))
print('really       ', round(p99(a + b)))
def drawers(l, edges=(10, 30, 100, 300,
                      1000, 3000)):
    return [sum(x <= e for x in l)
            for e in edges]
print('drawers added',
  [x + y for x, y in
   zip(drawers(a), drawers(b))])
print('drawers of all', drawers(a + b))
`)}
<p>It isn’t the same, and it isn’t even a good guess. There’s no way to get it from those two numbers. It’s gone. So if you ever see a graph that’s called “average p99”, it may be drawn in beautiful colors, and it means nothing.</p>
<p>But look at the last two lines. The <i>drawers</i> you can add up. It’s exactly the same as if one had counted all of them together. So every server sends you its drawers, and you work out the percentile at the very end. That’s the whole secret, and it’s why one does it with drawers at all.</p>

<h3>5. The slow one always comes along</h3>
<p>“One in a hundred is slow. That’s not so bad.”</p>
<p>Your page asks twenty services, and it’s only done when the last one’s answered. Each of them’s slow once in a hundred times. And how often is your <i>page</i> slow? Work it out. All twenty have to be quick. 0.99, twenty times. It’s slow in 18 of a hundred. And with a hundred services, nearly two out of three.</p>
<p>So what’s rare for each of them is normal for whoever needs all of them. That’s why people who build these things down below care so much about their one in a thousand. To somebody above them, that’s every day.</p>

<h3>6. It only goes up</h3>
<p>How many requests a second? You’d think that the server counts for a second and then says, “812”. And if nobody’s asked him in that second, it’s lost.</p>
<p>So he counts, and never stops. 1,204,551. And every fifteen seconds somebody walks past and writes down what it says. And from two of those you get how many there were in between. And if he’s missed once, nothing’s lost, it’s only a bit coarser. It’s called a <b>counter</b>. Your electricity meter’s one.</p>
<p>And then the server’s restarted, and it’s at 0 again. And your graph shows minus eighty thousand requests a second. So if it’s gone <i>down</i>, it was a restart, and everything that it shows now is new.</p>
<p>And there’s one mistake that’s so common that you’ll be asked about it. You’ve got forty servers, and you add up their counters first, and then you take the difference. And one of them’s restarted. The sum goes down a little, or up a little less, and nobody notices anything except that the numbers are wrong. So first the rate of each, and then the sum.</p>

<h3>7. One label too many</h3>
<p>“812 a second” is nice. But from which page? And with which status? So you put labels on it: <code>path="/cart"</code>, <code>status="500"</code>. And now there’s a counter of its own for <i>each combination</i>. And you can ask, “only the errors, only the cart”. That’s wonderful.</p>
<p>And then somebody thinks, “it’d be good to see that for each customer”. And adds a label. And there are two hundred thousand customers. Times forty pages, times eight codes. Each of them’s a line that has to be kept in memory. Sixty-four million lines, and that’s how you kill your monitoring in an afternoon.</p>
<p>So only put something on it that has few values, and that you know beforehand. The method, the status, the <i>pattern</i> of the address, <code>/orders/:id</code> and not <code>/orders/91</code>. And where do the customers go? Into the traces and into the logs. They’re made for that.</p>

<h3>8. Four lines</h3>
<p>What do you draw, then? If you could only have four, Google says, take these. They call them the golden signals.</p>
${tab(['', 'The question', 'Careful'], [['<b>latency</b>', 'How long does it take?', 'keep the failures apart; an error’s often very quick, and then it looks as if all was well'], ['<b>traffic</b>', 'How much is going on?', ''], ['<b>errors</b>', 'How many go wrong?', 'also those that say 200 and have the wrong thing in them'], ['<b>saturation</b>', 'How full is it?', 'take what’ll run out first, and that isn’t always the processor']])}
<p>The fourth one tells you about tomorrow. The other three are about today. And look for the things that <i>nobody</i> thinks of, the ones that run out very quietly. Connections to the database. Open files. Places in a queue. The disk.</p>
<p>And those four for each service, always in the same order, always in the same place on the page. When it’s burning, you don’t want to be looking for anything.</p>

<h3>9. The way of one</h3>
<p>Somebody presses “buy”, and it takes 2.9 seconds. And there are six services involved. Whose fault is it? Ask them, and each will say, “I was quick”.</p>
<p>So the first one makes up a long number, and that’s the name of this whole journey. He writes down when he began. And when he calls somebody, he passes that number along, in a header: “This belongs to journey so-and-so, and I’m the one who’s sent you.” And the next one does the same. And at the end each of them sends his little piece somewhere, with a beginning and an end. Such a piece is a <b>span</b>. And since each of them knows who’d sent him, you can put them together:</p>
${c(`buy    |##############################|
 stock   |##|
 pay         |######################|
  bank         |################|
 mail                                |#|`)}
<p>You don’t need to read anything. You can <i>see</i> it. And you can see two more things that no log would ever tell you. There are gaps in which nobody’s doing anything. And sometimes there are forty little ones in a row, like a comb, and then somebody’s asking the database for each single line.</p>
<p>And it all depends on everybody passing on that number. If one of them forgets, the journey breaks in two there. And a queue’s where it’s forgotten most often. Put it into the message.</p>

<h3>10. Not every one of them</h3>
<p>If you keep every journey, you’ll soon have more of those than you’ve got data. So you only keep one in a hundred. Roll the dice right at the beginning, and everybody sticks to it, or else you’ve got half a journey.</p>
<p>But what you’re looking for is the rare one! The one that took five seconds. And the dice have thrown it away, in 99 of a hundred cases.</p>
<p>So decide at the <i>end</i>. Collect all the pieces for a moment, until the journey’s over. And then: it failed? Keep it. It was slow? Keep it. It was like all the others? One in a hundred will do. That’s called tail sampling, and it needs somebody who can hold on to all of it for a few seconds. It’s worth it, nearly always.</p>

<h3>11. A line that one can ask</h3>
<p><code>User 7 couldn't pay, something went wrong :(</code></p>
<p>Somebody will look at that one day, at night. What would you ask it? Which order? Which bank? What did they answer? And how often does that happen? And you can’t ask it anything, because it’s a sentence.</p>
<p>So write it as data:</p>
${c(`{"event": "payment_failed",
 "order": 91, "bank": "nordic",
 "answer": "timeout", "ms": 2000,
 "try": 3, "trace": "4bf92f35…"}`)}
<p>And now you can say, “all the <code>payment_failed</code> since nine, by bank”. And the last field’s the most important one. With that you can go from the line to the journey, and back again.</p>
<p>And there are things that don’t belong in there, ever. Passwords. Card numbers. The header with the token. They’re copied, and sent away, and kept for a year, and half of the company can read them. Don’t log “the whole request”. You’ll regret that.</p>

<h3>12. Shall I wake you?</h3>
<p>You’ve met that one, in the module about reliability, with the budget. Here’s only the other half. Google’s people write down what they ask themselves before anything’s allowed to ring. Is it urgent? Is it about real people, who are having trouble right now? And can I <i>do</i> something about it, and do I have to think while I’m doing it? If there’s one “no”, nobody’s woken.</p>
<p>“The processor’s at 90 percent.” So what? If everybody’s being served quickly, that’s just good value for money. Wake me if people are waiting. That’s the symptom. The processor’s the <i>cause</i>, maybe, and it belongs on the page that I look at when I’m awake.</p>
<p>And one more, and they call it from the outside. Everything’s green, no errors at all. Because nobody gets through to you any more! Your server can’t tell you that. So let somebody far away press “buy” once a minute, and ring if it doesn’t work.</p>
<p>And on AWS? CloudWatch keeps numbers and logs, and X-Ray keeps the journeys. And there’s OpenTelemetry, and that’s what I’d begin with. It’s one way of writing it all down that everybody understands, and where you send it, you can decide later. Most of it you don’t even write yourself. You install it, and it looks over the shoulder of your web server and your database.</p>
${more(`${a('https://sre.google/sre-book/monitoring-distributed-systems/', 'Google’s chapter')}, and read the story about Gmail near the end, ${a('https://prometheus.io/docs/practices/histograms/', 'Prometheus about drawers')}, and ${a('https://opentelemetry.io/docs/languages/python/getting-started/', 'OpenTelemetry for Python, the first half hour')}.`)}

<h3>13. Saying it out loud</h3>
${ask('What would you measure for a new web service?', 'For each endpoint the four golden signals: latency as a histogram, with failures apart, requests, errors, and the saturation of what runs out first, often the database connections. Traces with the context passed through every call and queue, sampled so that slow and failed ones are kept. Structured logs with the trace id. And one check from outside. Alerts only on what users feel, tied to the goal that we’ve promised.', 'You may only have one alert. Which one?')}
${ask('Why can’t you average percentiles?', 'A percentile says where a certain share of the values ends, and that depends on how they’re spread, which is lost once it’s only one number. Two servers with different traffic and different tails can have any combined p99 between them. So each server exports buckets, those are added up, and the percentile’s estimated from the sum. The error is at most the width of a bucket, so I put an edge at the value that we’ve promised.', 'How would you choose the buckets?')}
${ask('The p99 has risen, and nothing else has changed. How do you go about it?', 'First I narrow it down: which endpoint, which version, which region, since when, and what was released then. Then I compare a slow trace with a fast one of the same kind: one long span, many small ones, or a gap. A gap usually means waiting for a connection, a lock or a worker, so I look at the saturation of pools. Then one hypothesis, one test. If a release fits the time, I roll back first and find out why afterward.', 'The slow traces look just like the fast ones, only longer everywhere.')}`,
project: { name: 'lookout', goal: 'A service that you can ask questions, and a friend who breaks it without telling you how.', stages: [
 ['W7-1', 'four lines', '<p>Take one of your services. Measure the four signals for each address, with your own drawers, and give it a page <code>/metrics</code>. And then draw them. Prometheus and Grafana run in two containers, or you draw it yourself with a few lines of SVG.</p>', ['The four are in the same order for each address.', 'There’s an edge at the time that I’ve promised.']],
 ['W7-3', 'the way of one', '<p>Two services and a queue between them. Let the number travel along, also through the queue. And then a small program that draws the pieces, with # signs in the terminal if you like.</p>', ['The journey isn’t broken at the queue.', 'I found one thing in there that surprised me.']],
 ['l12', 'somebody from outside', '<p>A tiny program on another computer, and it does once a minute what your customers do. And one alert. Only one. It ought to ring when people are having trouble, and never otherwise.</p>', ['I switched the whole service off, and it rang.', 'It hasn’t rung for nothing for a week.']],
 ['W7-5', 'the friend', '<p>And now give somebody your computer for five minutes, and a list: slow down the database, fill the disk, forget to pass on the number, let one in fifty fail. He picks one. And you’re only allowed to look at your pictures. Write down how long it took you, and what you’d have needed.</p>', ['I found three out of three.', 'The README has the story of one of them, with the pictures.']]] },
tasks: {
'W7-1': { title: 'Seven drawers', task: 'Count the times into drawers, add two cabinets together, and then guess the percentiles from that.</p><p>The edges are 10, 50 and 100. There are four values up to 10, and four from 10 to 50, and two from 50 to 100. So ten. Where’s half? It’s the fifth one. So the first of the four in the second drawer. A quarter of the way, from 10 to 50. That’s 20.',
  hints: ['Count up as you go: how many up to here? The first time that it’s enough, that’s your drawer.', 'An empty drawer can’t be the one, even if the number fits exactly.'],
  done: ['All checks pass.', 'I compared my p99 with the real one for 10,000 values, with six drawers and with twenty.'] },
'W7-2': { title: 'The electricity meter', task: 'It only goes up, except when the power was off. Work out how much was used, and how much in a second. And then for all servers together, how many of their answers were errors.</p><p>100, 130, 10, 40. What’s happened? From 100 to 130, that’s 30. And then it’s at 10, so it was restarted, and 10 have come since. And then 30 more. So 70.',
  hints: ['In <code>errorRatio</code> use <code>rate</code> for each counter by itself. What goes wrong if you first add up the values of two servers and one of them was restarted?'],
  done: ['All checks pass.', 'I know what a counter misses, if the server was restarted twice between two visits.'] },
'W7-3': { title: 'Where did it go?', task: 'You get the pieces of a journey, in any order. Who was really working, and for how long? Where do you have to look first? And which pieces belong to nobody?</p><p>The web server took 100. It called a, from 10 to 60, and b, from 30 to 80, at the same time. How long was it busy by itself? Not 100 − 50 − 50.',
  hints: ['To find out how long at least one child was running: sort them by when they began, and then walk along, and remember how far you’ve got.', 'Cut the children off at the edges of the parent before that.', 'First find out who can be reached from the root. Everybody else is lost.'],
  done: ['All checks pass.', 'I fed it with a real trace from my own project.'] },
'W7-4': { title: 'With a pencil', task: 'Eight sums about tails, labels and budgets.</p><p>To warm up: three labels, with 4, 10 and 5 values. So at most 200 series.',
  hints: ['“None of them’s slow” is easier to work out than “at least one’s slow”.'],
  done: ['I did all of them on paper first, and can explain the ones that I’d got wrong.'] },
'W7-5': { title: '“It’s slow for some people”', task: 'Here’s everything that you have. Read it slowly, twice, before you write anything. And look at the lines where nothing’s changed, too.',
  hints: ['212 times 11 milliseconds. What’s that? And what’s left, until 2.9 seconds?', 'If a request holds on to a connection for 2.4 seconds, and there are 100 connections, how many such requests a second does it take until there are none left?'],
  done: ['I wrote it before I looked at the list, and marked it afterwards.'] } }
});
}
