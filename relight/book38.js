// The cloud, W4: functions, queues and events (CP-0059). Written from the AWS documentation on Lambda (execution environment, scaling, SQS event sources, asynchronous retries), SQS (visibility timeout, at-least-once delivery, FIFO logic, dead-letter queues) and Step Functions (error handling).
{
const { run, runjs, more, a, ask, box, c, tab } = window.BOOKKIT;
NEWREF('lambdaenv', 'AWS Lambda, the life of an execution environment, and how functions scale', 'https://docs.aws.amazon.com/lambda/latest/dg/lambda-runtime-environment.html', 'Documentation', 'The phases, and cold starts. Then the page on concurrency, with its pictures.');
NEWREF('lambdasqs', 'AWS Lambda with Amazon SQS, and handling errors', 'https://docs.aws.amazon.com/lambda/latest/dg/services-sqs-errorhandling.html', 'Documentation', 'Partial batch responses, and who tries again when.');
NEWREF('sqsguide', 'Amazon SQS, visibility timeout, FIFO delivery and dead-letter queues', 'https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-visibility-timeout.html', 'Documentation', 'The visibility timeout in full, and then the two others.');
window.NEWMOD('W4', {
 level: 'L15', title: 'Functions, queues and events', track: 'Cloud', reads: ['lambdaenv', 'lambdasqs', 'sqsguide'],
 gate: ['All checks in the page pass.', 'You can lose, double and reorder any message in your project, and the result’s the same.'],
 viva: { q: '', points: ['Concurrency is rate times duration; the limit’s shared by the whole account, and the database behind it feels it', 'A cold start: an environment is made, the code outside the handler runs; afterward it’s reused, with everything that was left in it', 'Who tries again depends on how it’s called: the caller, Lambda itself, or the queue', 'Visibility timeout longer than the work; a limit for the tries; a dead-letter queue with an alarm', 'Everything may come twice: a key, a conditional write, and a state for “in progress”', 'A chain across services: a saga with compensations, and a journal so that it can go on after a crash'] },
 ex: {
  'W4-1': { code: { contract: `<code>makeQueue({hiddenMs, maxReceives})</code> → <code>{send(body, now), receive(now, max), remove(receipt, now), extend(receipt, now, ms), dead}</code>. <code>send</code> returns an id. <code>receive</code> returns up to <code>max</code> messages that aren’t hidden, the ones sent first at the front, each as <code>{id, body, receipt, times}</code>; <code>times</code> says how often it has been received, this time included; <code>receipt</code> is new each time. From then on it’s hidden until <code>now + hiddenMs</code>, and at exactly that moment it can be seen again. A message that can be seen and has already been received <code>maxReceives</code> times isn’t handed out any more: <code>receive</code> puts <code>{id, body}</code> into the array <code>dead</code> instead, and it doesn’t count toward <code>max</code>. <code>remove</code> and <code>extend</code> only work with the <i>latest</i> receipt of a message, and only while it’s still hidden; <code>extend</code> hides it until <code>now + ms</code>. Both return <code>true</code> or <code>false</code>.`,
   stub: `function makeQueue({ hiddenMs, maxReceives }) {\n  const list = [];\n  return {\n    dead: [],\n    send(body, now) { list.push(body); return list.length; },\n    receive(now, max) { return []; },\n    remove(receipt, now) { return true; },\n    extend(receipt, now, ms) { return true; }\n  };\n}\n`,
   tests: [
    ['Sent, received, removed', () => { const q = makeQueue({ hiddenMs: 100, maxReceives: 3 }); const i = q.send('a', 0); q.send('b', 1); const [x, y] = q.receive(5, 10); return x.id === i && x.body === 'a' && x.times === 1 && y.body === 'b' && q.receive(6, 10).length === 0 && q.remove(x.receipt, 50) === true && q.receive(500, 10).map(m => m.body).join() === 'b' }],
    ['If nobody removes it, it comes back', () => { const q = makeQueue({ hiddenMs: 100, maxReceives: 9 }); q.send('a', 0); const x = q.receive(0, 1)[0]; const no = q.receive(99, 1).length, y = q.receive(100, 1)[0]; return no === 0 && y.times === 2 && y.id === x.id && y.receipt !== x.receipt }],
    ['Too late', () => { const q = makeQueue({ hiddenMs: 100, maxReceives: 9 }); q.send('a', 0); const x = q.receive(0, 1)[0]; const late = q.remove(x.receipt, 100); const y = q.receive(100, 1)[0]; return !late && !q.remove(x.receipt, 110) && q.remove(y.receipt, 120) && !q.remove(y.receipt, 121) && q.receive(999, 1).length === 0 }],
    ['“I need a little longer”', () => { const q = makeQueue({ hiddenMs: 100, maxReceives: 9 }); q.send('a', 0); const x = q.receive(0, 1)[0]; return q.extend(x.receipt, 90, 100) && q.receive(189, 1).length === 0 && q.remove(x.receipt, 189) && !q.extend(x.receipt, 189, 5) }],
    ['Put aside after so many times', () => { const q = makeQueue({ hiddenMs: 10, maxReceives: 2 }); q.send('bad', 0); q.send('good', 0); q.receive(0, 1); q.receive(10, 1); const r = q.receive(20, 1); return q.dead.length === 1 && q.dead[0].body === 'bad' && r.length === 1 && r[0].body === 'good' && q.receive(999, 9).every(m => m.body === 'good') }],
    ['The oldest first, and no more than asked for', () => { const q = makeQueue({ hiddenMs: 10, maxReceives: 9 }); for (let i = 0; i < 5; i++) q.send(i, i); const a = q.receive(10, 2).map(m => m.body).join(), b = q.receive(11, 2).map(m => m.body).join(), c = q.receive(20, 9).map(m => m.body).join(); return a === '0,1' && b === '2,3' && c === '0,1,4' }]] } },
  'W4-2': { code: { contract: `<code>makeOnce({holdMs, keepMs})</code> → <code>{begin(key, now), finish(key, token, result, now), fail(key, token)}</code>. <code>begin</code> returns <code>{go: true, token}</code> if the work has to be done, with a token that has never been given before; <code>{done: true, result}</code> if it was finished less than <code>keepMs</code> ago; and <code>{busy: true}</code> if somebody began less than <code>holdMs</code> ago and hasn’t finished or failed. Somebody who began longer ago is taken for dead, and the next one may go. <code>finish</code> stores the result only for the token that was given last for this key and isn’t used up, and returns <code>true</code> or <code>false</code>. <code>fail</code> with that token makes room at once, so that somebody else may try; with any other token it does nothing.`,
   stub: `function makeOnce({ holdMs, keepMs }) {\n  return {\n    begin(key, now) { return { go: true, token: 1 }; },\n    finish(key, token, result, now) { return true; },\n    fail(key, token) {}\n  };\n}\n`,
   tests: [
    ['Once, and then the same answer', () => { const o = makeOnce({ holdMs: 100, keepMs: 1000 }); const a = o.begin('k', 0), b = o.begin('k', 1); o.finish('k', a.token, 42, 5); const c = o.begin('k', 6); return a.go === true && b.busy === true && !b.go && c.done === true && c.result === 42 && o.begin('other', 6).go === true }],
    ['Also if the answer is nothing', () => { const o = makeOnce({ holdMs: 100, keepMs: 1000 }); const a = o.begin('k', 0); o.finish('k', a.token, undefined, 1); return o.begin('k', 2).done === true }],
    ['He died in the middle of it', () => { const o = makeOnce({ holdMs: 100, keepMs: 1000 }); const a = o.begin('k', 0), w = o.begin('k', 99), b = o.begin('k', 100); const late = o.finish('k', a.token, 'old', 101), ok = o.finish('k', b.token, 'new', 102); return w.busy && b.go && a.token !== b.token && late === false && ok === true && o.begin('k', 103).result === 'new' }],
    ['It didn’t work: the next one may', () => { const o = makeOnce({ holdMs: 100, keepMs: 1000 }); const a = o.begin('k', 0); o.fail('k', a.token); const b = o.begin('k', 1); o.fail('k', a.token); return b.go === true && o.begin('k', 2).busy === true && o.finish('k', a.token, 1, 3) === false }],
    ['Not kept for ever', () => { const o = makeOnce({ holdMs: 10, keepMs: 100 }); const a = o.begin('k', 0); o.finish('k', a.token, 1, 5); return o.begin('k', 104).done === true && o.begin('k', 105).go === true }]] } },
  'W4-3': { code: { contract: `<code>saga(steps, journal)</code>. Each step is <code>{name, run(), undo()}</code>. <code>journal</code> is an array that survives crashes; <code>journal.push(text)</code> writes a line, and after a crash <code>saga</code> is called again with the same array. Before a step runs, write <code>run NAME</code>, and after it <code>ran NAME</code>. If <code>run</code> throws, write <code>failed NAME</code>, and then undo all steps that have run, the last one first: before each <code>undo NAME</code>, afterward <code>undone NAME</code>. The step that failed isn’t undone. At the end write <code>done</code> or <code>gave up</code>, and return that word; if it’s there already, return it and do nothing. After a crash, go on where the journal stops: a step with <code>run</code> and without <code>ran</code> or <code>failed</code> is run again, and an undo without its end is done again. Nothing that’s been finished is repeated. A crash is anything that <code>journal.push</code> throws: let it through.`,
   stub: `function saga(steps, journal) {\n  for (const s of steps) s.run();\n  return 'done';\n}\n`,
   tests: [
    ['All goes well', () => { const j = [], did = []; const S = ['a', 'b'].map(name => ({ name, run: () => did.push(name), undo: () => did.push('-' + name) })); return saga(S, j) === 'done' && did.join() === 'a,b' && j.join('|') === 'run a|ran a|run b|ran b|done' }],
    ['The third one fails', () => { const j = [], did = []; const S = ['a', 'b', 'c', 'd'].map(name => ({ name, run: () => { if (name === 'c') throw new Error('no room'); did.push(name) }, undo: () => did.push('-' + name) })); return saga(S, j) === 'gave up' && did.join() === 'a,b,-b,-a' && j.join('|') === 'run a|ran a|run b|ran b|run c|failed c|undo b|undone b|undo a|undone a|gave up' }],
    ['Finished is finished', () => { let n = 0; const S = [{ name: 'a', run: () => n++, undo: () => n++ }]; return saga(S, ['run a', 'ran a', 'done']) === 'done' && saga(S, ['run a', 'failed a', 'gave up']) === 'gave up' && n === 0 }],
    ['A crash at each line, and it goes on', () => { for (const bad of [null, 'c', 'a']) for (let k = 0; k < 12; k++) { const lines = []; const world = new Set(); let writes = 0, crash = k; const journal = new Proxy(lines, { get(t, p) { if (p === 'push') return x => { if (writes++ === crash) { crash = -1; throw new Error('crash') } return t.push(x) }; const v = t[p]; return typeof v === 'function' ? v.bind(t) : v } }); const S = ['a', 'b', 'c'].map(name => ({ name, run: () => { if (name === bad) throw new Error('bad'); world.add(name) }, undo: () => { world.delete(name) } })); let r; for (let i = 0; i < 3 && !r; i++) try { r = saga(S, journal) } catch (e) { if (e.message !== 'crash') return false } if (r !== (bad ? 'gave up' : 'done')) return false; if (bad ? world.size !== 0 : world.size !== 3) return false; for (const n of ['a', 'b', 'c']) if (lines.filter(x => x === 'ran ' + n).length > 1 || lines.filter(x => x === 'undone ' + n).length > 1) return false } return true }],
    ['What was finished isn’t done again', () => { const did = []; const S = ['a', 'b', 'c'].map(name => ({ name, run: () => did.push(name), undo: () => did.push('-' + name) })); saga(S, ['run a', 'ran a', 'run b']); const x = did.splice(0).join(); saga(S, ['run a', 'ran a', 'run b', 'ran b', 'run c', 'failed c', 'undo b', 'undone b', 'undo a']); return x === 'b,c' && did.join() === '-a' }]] } },
  'W4-4': { pset: { items: [
    { q: 'A function takes 250 ms, and it’s called 1,200 times a second. How many run at the same time?', ans: 300, tol: 0, sol: '1,200 × 0.25.' },
    { q: 'The account allows 1,000 at once, and two functions have 400 and 250 reserved for themselves. How many are left for all the others?', ans: 350, tol: 0, sol: '1,000 − 400 − 250.' },
    { q: 'One of those others takes 2 seconds. How many calls a second can it do at the most, if it had all that’s left?', ans: 175, tol: 0, sol: '350 / 2.' },
    { q: 'The service behind it slows down, and now each call takes 10 seconds and not 2, and there are still 100 a second. How many would have to run at once?', ans: 1000, tol: 0, sol: '100 × 10. It was 200 before. That’s how a slow neighbor eats up your whole account.' },
    { q: 'Batches of 10 messages. In each tenth batch there’s one bad message, and the function throws. Of 1,000 messages, how many good ones come back into the queue after the first round?', ans: 90, tol: 0, sol: '10 batches fail, and in each of them there are 9 good ones.' },
    { q: 'And if it reports only the bad ones?', ans: 0, tol: 0, sol: 'Only the 10 bad ones come back.' },
    { q: 'The work takes up to 40 seconds for one message, and there are 10 in a batch, one after the other. How many seconds does a message have to stay hidden at least, so that nobody else gets it in the meantime?', ans: 400, tol: 0, sol: 'The last one has to wait for the nine in front of it. Take clearly more. AWS’s advice is a multiple of the function’s timeout.' },
    { q: 'A chain of five services, and each is up 99.9 percent of the time, independently. They’re called one after the other, and all are needed. In how many of 10,000 orders does one of them fail? Round to a whole number.', ans: 50, tol: 0, sol: '1 − 0.999⁵ is 0.00499.' }] } },
  'W4-5': { rubric: { prompt: 'Draw the way of one photo, from the phone to the email, and say for each arrow who waits for whom, who tries again if it fails, and what happens if it arrives twice. Then say what the user sees while it’s going on, where something lands that can’t be done, and who finds out about it.', points: [
    'The phone uploads directly to S3 with a signed address, and the web service doesn’t carry the bytes', 'The user gets an answer as soon as the photo’s safe, and not when everything’s done; he sees “in progress”', 'There’s a queue between the upload and the work, and its numbers are given: hidden for how long, how often, how many at once', 'Each step can be repeated: sizes are written under a name that comes from the photo, and the email has a key', 'The three sizes are made side by side, and it’s said how one knows that all three are done', 'The slow partner service gets a limit on how many calls run at once, and doesn’t eat the whole account', 'A dead-letter queue with an alarm, and a way to put things back after the repair', 'It’s said what it costs in waiting, and when a plain server would be simpler'] } } }
}, {
why: `Somebody uploads a photo. You need three smaller ones, and somebody has to look whether there’s anything in it that’s forbidden, and then there’s an email. Does he have to wait for all of that? And does there have to be a computer that’s running all night, in case that somebody uploads a photo at four? On AWS you can have a program without a computer. It sleeps, and it costs nothing, and if something happens it wakes up, and if a thousand things happen there are a thousand of it. That’s wonderful. And it’s got some habits that nobody tells you about. Messages come twice. Things are left lying around from last time. Somebody tries again, and it isn’t you. In this module you’ll build the three small parts that make it reliable.`,
order: '1 2 3 4 5 6 W4-1 7 8 W4-2 9 10 11 W4-3 12 W4-4 W4-5 13 v',
lesson: `
<h3>1. A program without a computer</h3>
<p>You write one function. It gets something, and it gives something back. You hand it to Amazon and go home. It’s called <b>Lambda</b>.</p>
${c(`def handler(event, context):
    photo = event['photo']
    make_small(photo)
    return 'ok'`)}
<p>And where does it run? You don’t know. When somebody calls it, they look for a place, put it there, and it runs. You pay for the time that it’s running, in thousandths of a second. If nobody calls, you don’t pay. And if two hundred people call at the same moment, there are two hundred of it, and each of them only looks after <i>one</i>.</p>
<p>That’s very different from your web server. That one has a hundred people at the same time, and if one of them’s doing something expensive, all the others notice. Here everybody has a small room of his own.</p>

<h3>2. Waking up</h3>
<p>But somebody has to get the room ready. They fetch your program, start Python, and run everything that stands <i>outside</i> of the function. The connection to the database, for instance. Only then does it begin. That’s a <b>cold start</b>, and it may take a tenth of a second or a few seconds.</p>
<p>And afterward they don’t clean up right away. The room’s still there, in case that somebody else comes. So how often does it happen?</p>
${run('The work takes 100 ms, and getting a room ready takes 800. A room’s kept for ten minutes. (I made up those numbers, Amazon doesn’t promise any.) Who suffers more, a small service or a large one?', `
import random
def day(rate, secs, crowd=0, keep=600):
    rng = random.Random(1)
    free, busy = [], []
    t = calls = cold = most = 0
    while t < secs:
        r = (crowd if crowd
             and 1800 <= t < 1810 else rate)
        t += rng.expovariate(r)
        calls += 1
        free += [e for e in busy if e <= t]
        busy = [e for e in busy if e > t]
        free = [f for f in free
                if t - f < keep]
        if free:
            free.remove(max(free))
            busy.append(t + .1)
        else:
            cold += 1
            busy.append(t + .9)
        most = max(most, len(busy))
    return (f'{calls:7} calls {cold:5} cold'
            f'{most:5} at once')
print('one in 20 minutes', day(1/1200, 86400))
print('one a second     ', day(1, 3600))
print('fifty a second   ', day(50, 3600))
print('... and a crowd  ', day(50, 3600, 1500))
`)}
<p>The small one! There’s somebody every twenty minutes, and nearly two out of three wait for the room. With fifty a second it’s hardly anybody. And then look at the last line. For ten seconds there’s a crowd, and all at once it needs over a thousand rooms, and every one of them’s cold.</p>
<p>If that hurts, keep your program small, and put everything that’s slow outside of the function, so that it’s only done once for each room. Or pay for a few rooms that are always warm.</p>

<h3>3. How many at once?</h3>
<p>A hundred a second, and each takes half a second. So fifty at once. You’ve done that sum with the cashiers.</p>
<p>And there’s a limit. A thousand, for all of your functions together, as long as you don’t ask for more. So suppose that one of them calls somebody else’s service, and that service gets slow. It used to take 200 milliseconds and now it takes 20 seconds. And the rooms fill up. A hundred a second times twenty is two thousand. And so that function, which only sends out birthday cards, has taken every single room in the house. And nobody can log in any more.</p>
<p>So give the important ones some that are reserved for them. And give the birthday cards a maximum.</p>
<p>And think of what’s <i>behind</i> it. You’ve got a thousand rooms, and in each of them somebody’s opening a connection to your PostgreSQL. It can take a hundred. Scaling isn’t always a gift. Sometimes you’re only passing the crowd on to somebody who can’t cope with it.</p>

<h3>4. What’s left from last time</h3>
<p>And here’s one that looks like a ghost:</p>
${run('Ana has two lamps and Ben has one. What does Ben see?', `
found = []               # outside!
def handler(event):
    for lamp in event['lamps']:
        found.append(lamp)
    return f"{event['who']}: {found}"
# the same room, one after the other
print(handler({'who': 'Ana',
               'lamps': ['red', 'blue']}))
print(handler({'who': 'Ben',
               'lamps': ['green']}))
`)}
<p>Ben sees Ana’s lamps. Because it’s the same room, and nobody’s cleaned up. And on your own computer it’s never happened, because there you started it anew each time. And out there it happens now and then, if Ben happens to come after Ana.</p>
<p>So there are two rules, and they sound as if they contradicted each other. What’s slow and the same for everybody, put it outside. And what belongs to one person, never.</p>
<p>And the files in <code>/tmp</code> stay there as well, by the way. It’s full after a while. “It always breaks after about six hundred photos.”</p>

<h3>5. Who tries again?</h3>
<p>It fails. What happens then? And now it gets confusing, because that depends on who’s called it:</p>
${tab(['Called', 'If it fails'], [['directly, and somebody’s waiting', 'nobody tries again, he gets the error'], ['“do that sometime”', 'Lambda tries twice more, after 1 and after 2 minutes, and then throws it away'], ['from a queue', 'it stays in the queue, and comes again after a while']])}
<p>The one in the middle is the dangerous one. Three times, and then it’s gone, and nobody’s heard anything. If you use that, say where the leftovers should go.</p>
<p>And did you notice? In two of the three cases, something gets called more than once without your doing anything. And it goes further. Even if everything went well, it may come twice. It says so, in both of the manuals.</p>

<h3>6. Hidden for a while</h3>
<p>So put a queue in between. SQS is one, and it’s one of the oldest things that Amazon has. Somebody puts messages in, and somebody takes them out. And what does “take out” mean? If it were gone right away, and then the one who’s taken it falls over, it’s lost.</p>
<p>So it isn’t taken out. It’s <i>hidden</i>. For thirty seconds, say. In that time he does his work, and then he says, “delete it”. And if he doesn’t say anything, it turns up again, and somebody else gets it. It’s called the <b>visibility timeout</b>.</p>
${run('The work takes 20 seconds on average, sometimes much longer, but never more than 120. How many are done twice if they’re hidden for 30, 60 or 121 seconds?', `
import random
def work(hidden, n=1000):
    rng = random.Random(5)
    runs = twice = 0
    for m in range(n):
        took = min(120, rng.expovariate(1/20))
        k = int(took // hidden) + 1
        runs += k
        twice += k > 1
    return runs, twice
print('hidden  runs  more than once')
for h in (30, 60, 121):
    print(f'{h:6}{work(h)[0]:6}'
          f'{work(h)[1]:8}')
`)}
<p>With thirty seconds it’s one in five. Nobody’s fallen over! They were only slow. And somebody else has started on the same one.</p>
<p>So it has to be longer than the longest work. But if it’s an hour and he really has fallen over, nobody notices for an hour. If you don’t know how long it takes, let him say now and then, “I’m still at it”. That makes it longer, each time.</p>

<h3>7. One bad apple</h3>
<p>There’s a message in there that your program can’t read. It falls over. The message comes back. It falls over. It comes back. That could go on for two weeks.</p>
<p>So count. After five times, put it aside, in another queue. It’s called a <b>dead-letter queue</b>, and you’ve built one with C3’s jobs. And then set an alarm on it, if there’s so much as one in there. A queue like that’s only any use if somebody <i>looks</i> into it, and nobody does that without being called.</p>
<p>And there’s a second trap. Your function doesn’t get one message, it gets ten at a time, because that’s cheaper. And the seventh one’s bad. If you raise an error now, all <i>ten</i> come back. And six of them had been done. So tell it exactly which ones didn’t work, and only those come back. It’s a setting, and it’s off unless you turn it on.</p>

<h3>8. Twice</h3>
<p>So it may come twice. Because somebody was slow, because there were ten of them, because the manual says so. And you’d like to send <i>one</i> email.</p>
<p>So each message needs a name that stays the same when it comes again. The number of the photo. And before you begin, you look whether that name’s been dealt with.</p>
<p>“Is it there? No. So I’ll do it, and then I write it down.” You know by now what’s wrong with that. There are two of them at the same time, and both of them look, and it isn’t there yet.</p>
<p>So write it down <i>first</i>. “I’ve begun with photo 88.” And only if nobody else has, and that’s the “only if” from the last module. And then you’re done, and you write that down as well, with the result.</p>
<p>And if he falls over in between? Then it says “I’ve begun” for ever. So there’s a time behind it. If he began more than five minutes ago and nobody’s heard anything, somebody else may have it. And he gets a new number, in case that the first one wakes up again. Yes, that’s him again, the man who’d fallen asleep.</p>

<h3>9. In the right order</h3>
<p>“Address changed to Lisbon.” “Address changed to Porto.” If those two come the wrong way round, somebody’s parcel goes to Lisbon.</p>
<p>An ordinary queue doesn’t promise you any order. There’s another kind that does, and it’s called FIFO. And now everybody waits for everybody, and that’s slow, isn’t it? So you put a name on each message, and only the ones with the same name have to keep in order. Take the number of the customer. His changes come one after the other. And what other customers are doing doesn’t matter to him at all.</p>
<p>It’s the same as with the partitions, in the module about logs. And if one of his gets stuck, then all of his that come behind it are stuck, too. That’s what order means. So think twice before you put anything aside there. If “Lisbon” goes into the other queue and comes back tomorrow, it overwrites “Porto”.</p>
<p>And often you don’t need any order at all. If there’s a version in the message, throw away whatever’s older than what you’ve got.</p>

<h3>10. Did you hear?</h3>
<p>There’s a new order. The warehouse wants to know about it, and the one who sends the emails, and the one who counts. So your shop calls all three of them? And next month somebody from marketing comes along, and you’ll have to change the shop again.</p>
<p>So the shop only says it out loud. “Order 91 was placed.” And whoever’s interested has put his own queue there, and gets a copy. On AWS that’s SNS or EventBridge. And if the emails are stuck, the warehouse doesn’t notice.</p>
<p>And look at how it’s written. “Was placed.” It’s something that <i>has</i> happened, and nobody can say no to that. “Send an email!” would be an order to somebody, and then the shop would have to know who he is.</p>
<p>What does it cost? Nobody can see the whole any more. You read the code of the shop, and there’s nothing there about a warehouse. And if you change what’s in the message, somebody that you’ve never heard of falls over. So treat it like an address that you’ve given to strangers. You may add something. You may not take anything away.</p>

<h3>11. Four in a row</h3>
<p>Book the flight, book the hotel, take the money, send the tickets. Four services, and each has its own database. And the third one says, “card declined”.</p>
<p>In one database you’d roll it back. Here the flight’s been booked, and it’s somebody else’s computer. So you have to call them and say, “I’m sorry, could you cancel that?” For each step, there’s one that makes up for it. And if one goes wrong, you go back through all of those that you’ve done, the last one first. It’s called a <b>saga</b>.</p>
<p>It isn’t the same as if nothing had happened! For two seconds, somebody else couldn’t have that seat. And for a letter that’s in the mailbox there’s no making up. So put whatever can’t be undone at the very end.</p>
<p>And whoever’s running all that can fall over as well. So he keeps a diary. “I’m booking the hotel.” “The hotel’s booked.” And if he wakes up and the last line says “I’m booking the hotel”, was it booked? He doesn’t know. So he does it again, and that’s why each step has to put up with being done twice. AWS has somebody who keeps that diary for you, and it’s called Step Functions. But you’ll build it yourself first. It’s thirty lines.</p>

<h3>12. When not</h3>
<p>If it’s busy all day, evenly, a small server that’s always on is cheaper, and by quite a lot. In the module about the bill you’ll work out from where on.</p>
<p>If it takes hours, there’s a limit. It was 15 minutes for years, and the page that I read for this said 30, so look it up. If somebody’s waiting for every millisecond, think of the cold rooms. And if you’ve got forty little functions that all call each other, and nobody knows any more in which order, then you’ve built one program, and spread it over forty places.</p>
<p>It’s best for things that happen now and then, or all at once, and where nobody’s standing there waiting. Photos. Bills at the end of the month. Whatever can be done “in a moment”.</p>
${more(`${a('https://docs.aws.amazon.com/lambda/latest/dg/lambda-concurrency.html', 'How functions scale')}, with pictures, ${a('https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-visibility-timeout.html', 'the page about hiding')}, and ${a('https://docs.aws.amazon.com/step-functions/latest/dg/concepts-error-handling.html', 'how Step Functions deals with errors')}.`)}

<h3>13. Saying it out loud</h3>
${ask('When would you use Lambda, and when containers?', 'Lambda for work that comes in bursts or rarely, that’s short, and where a cold start doesn’t hurt: events, files, schedules, small APIs. Containers for steady load, long connections, long tasks and large programs. I compare the cost at the real utilization, and I look at what’s behind it, since a thousand functions can open a thousand database connections. Both can sit behind the same queue, so the decision can be changed later.', 'How would you protect a PostgreSQL behind a Lambda?')}
${ask('A message is processed twice. Is that a bug?', 'No, the queue promises at least once, so my code has to expect it. Each message has a key that’s the same on every delivery. I claim the key with a conditional write, do the work, and store the result; a claim that’s too old can be taken over. Where the work itself can be written so that repeating does no harm, like setting a value and not adding to it, I prefer that. And the visibility timeout has to be longer than the work, or it’ll happen all the time.', 'The email was sent, and then the function crashed before it could note that. What now?')}
${ask('How do you handle a transaction across three services?', 'With a saga: a sequence of local transactions, each with a compensation, and a coordinator that writes down every step before and after. If one fails for good, it compensates the earlier ones in reverse. Steps and compensations are idempotent, because after a crash the last one’s repeated. What can’t be undone comes last. Others can see the state in between, so I mark things as pending.', 'And if a compensation fails?')}`,
project: { name: 'nightshift', goal: 'A photo service that does its work in the background, and loses nothing, whatever you do to it.', stages: [
 ['W4-1', 'somebody uploads a photo', '<p>A small web page where one can upload a photo, and it says “thank you” right away. The photo’s number goes into your queue. And a second program takes it out and makes three sizes. Kill the second program, in the middle of it, and start it again.</p>', ['After I’d killed it, the photo was still done.', 'The page says “in progress” until it is.']],
 ['W4-2', 'nobody gets two emails', '<p>When the three sizes are there, somebody gets an email. (A line in a file will do.) And now make it nasty. Deliver every message twice. Deliver them in the wrong order. Put a broken photo in between.</p>', ['There’s exactly one email for each photo.', 'The broken one lies aside, and something told me about it.']],
 ['W4-3', 'four in a row', '<p>And now it costs something. Take one credit, make the sizes, put it into the album, send the email. And if it fails, he gets his credit back. Crash it at every single line of the diary.</p>', ['In no case was a credit lost, and none was given back twice.']],
 ['l12', 'on AWS, or not', '<p>If you have an account, put it there: S3, SQS, two functions, and a limit on how many run at once. If not, there’s a program called LocalStack that pretends to be AWS. And then draw the way of one photo for the README, and write on each arrow who tries again.</p>', ['On each arrow it says who tries again, and how often.', 'I explained out loud what happens if it comes twice.']]] },
tasks: {
'W4-1': { title: 'Hidden, and not gone', task: 'A queue that doesn’t lose anything. What’s taken out is only hidden, and if nobody says “done” in time, it turns up again. And what’s come back too often is put aside.</p><p>On paper: hidden for 30. Somebody takes it at 0. At 29, is it there? At 30? Somebody else takes it at 30. And at 35 the first one says, “done!” What do you tell him?',
  hints: ['For each message, keep four things: when it’ll be seen again, how often it’s been taken, and its latest receipt. And what’s in it.', 'Walk through the list from the front, and decide for each that can be seen: aside, or out.'],
  done: ['All checks pass.', 'I let a worker that’s sometimes too slow run against it, and saw the same message in two places.'] },
'W4-2': { title: 'I’ve begun', task: 'The same job comes twice, or three times at once. It’s to be done one time, and everybody gets the same answer. And if somebody dies in the middle of it, somebody else may.</p><p>Draw the three states that a name can be in: nobody knows it, begun, finished. Which arrows are there? And where does the clock come in?',
  hints: ['“Finished with nothing” isn’t the same as “not finished”. Keep the state by itself, and not only the result.', 'If somebody fails, take away what he’d written, but only if it’s still his.'],
  done: ['All checks pass.', 'I know what may still happen twice, if somebody dies between the work and the note.'] },
'W4-3': { title: 'And back again', task: 'Several steps, and each can be undone. If one fails, all those before it are undone, the last one first. And there’s a diary, so that it can go on after a crash at any place.</p><p>a, b and c, and c fails. Write down the eleven lines of the diary before you write any code. And then crash behind each of them, with your finger. What does he have to do when he wakes up?',
  hints: ['Read the diary first and work out from it, for each step: has it run, has it been undone? And has one failed?', 'Then there’s only one loop forward and one loop backward, and each skips what’s been done. After a crash it’s the very same code.', 'Be careful with the error that a step throws, and the one that the diary throws. Only the first one’s to be caught.'],
  done: ['All checks pass.', 'I found a step in my own project that can’t be undone, and put it at the end.'] },
'W4-4': { title: 'With a pencil', task: 'Eight sums about rooms, batches and patience.</p><p>To warm up: 30 calls a second, and each takes 2 seconds. So there are 60 at once.',
  hints: ['How many at once = how many come in a second × how long they take. It’s always that one.'],
  done: ['I did all of them on paper first, and can explain the ones that I’d got wrong.'] },
'W4-5': { title: 'The way of a photo', task: 'People upload photos, 50,000 a day, and on Sunday evening there are 40 a second. Each has about 5 MB. From each of them you make three sizes, and that takes 4 seconds. Another company looks whether there’s anything forbidden in it. That takes 2 seconds, sometimes 30, and they don’t allow more than 20 at the same time. And then the owner gets an email, one.',
  hints: ['40 a second, and 2 seconds each. How many calls would that be at once, and how many may you make? So who has to wait, and where?'],
  done: ['I wrote it before I looked at the list, and marked it afterwards.'] } }
});
}
