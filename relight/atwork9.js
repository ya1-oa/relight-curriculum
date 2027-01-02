// At work: better programs, the tools you use, and distributed data (P1 to P4, N1 to N5, N8, N9, X3, E1 to E4).
// Written from the sources named in READING_AUDIT.md, section 9. What is called measured was run here (CP-0072).
{
const c = t => `<pre>\n${t.trim().replace(/&(?!(amp|lt|gt);)/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')}\n</pre>`;
AW('P1', {
words: [
 ['Reference, identity, equality', 1, 'Two labels on one suitcase. And two suitcases with the same things in them.'],
 ['Side effect, defensive copy', 2, 'You’ve changed something that belongs to somebody else.'],
 ['Shallow copy, deep copy', 3, 'The outside only, or everything that’s in it, too.'],
 ['Mutable default argument', 4, 'Made once, and then kept for ever.'],
 ['Hashable, frozen dataclass', 5, 'What can’t change may be a key.'],
 ['Closure, late binding', 6, 'It remembers the variable and not the value.'],
 ['Decorator', 7, 'Something around a function, without touching it.'],
 ['Generator, lazy evaluation, streaming', 8, 'One after the other, when somebody asks. So it fits into memory.'],
 ['Exception handling, exception chaining', 10, 'Catch it where somebody can do something about it, and say what it came from.'],
 ['Type hints, mypy, static analysis', 11, 'Notes that a program checks before it runs.'],
 ['Data validation, data quality', 12, 'What’s wrong, where, and what should be there instead.']],
real: `<p>In nearly every company, somebody gets a table from somebody else each week, and it’s got to go into the system. That’s your <code>csvdoctor</code>, and it’s a real job. Such tables are different each time, since there’s no proper standard for them. So these are the things that you’ve got to settle first:</p>
<table class="tb"><tr><th>Question</th><th>Why</th></tr>
<tr><td>Comma or semicolon?</td><td>Where the comma’s used for decimals, Excel writes semicolons.</td></tr>
<tr><td>Is 1.234 more than a thousand?</td><td>In Germany it is. Ask, and don’t guess.</td></tr>
<tr><td>Is 03/04 in March or April?</td><td>If no day’s above 12, you can’t tell from the file.</td></tr>
<tr><td>Is 00451 a number?</td><td>No. Postal codes, phone numbers and article numbers are texts.</td></tr>
<tr><td>May there be a line break in a field?</td><td>Yes. Open it with <code>newline=''</code>, and never split by lines yourself.</td></tr>
<tr><td>What does an empty field mean?</td><td>Nothing, zero, or “as before”? Those are three different things.</td></tr></table>
<p>And then it mustn’t stop at the first mistake. If there are 40, whoever sent it wants to hear about all 40 at once:</p>
${c(`def read(path):
    """Gives (line, row, errors), one by one."""
    with open(path, encoding='utf-8-sig',
              newline='') as f:
        r = csv.DictReader(f, strict=True)
        missing = NEEDED - set(r.fieldnames or ())
        if missing:
            raise BadFile(f'missing: {missing}, '
                          f'found: {r.fieldnames}')
        for row in r:
            yield r.line_num, row, check(row)`)}
<p>It’s a generator, so the file can be as large as it likes. And what happens if there are mistakes in it? There are two honest ways. Nothing gets in until everything’s right. Or the good ones get in, and the bad ones come back as a file with one more column, “what’s wrong”. Ask which one they’d like. Never let in the good ones quietly and only mention the rest in a log.</p>`,
ticket: { title: 'Customer B got customer A’s attachments', from: 'From support, urgent', text: '“Two customers say that they got invoices by email that aren’t theirs. It was the second and the third mail this morning. The first one was fine. Each one has all the attachments of the ones before it, as well as its own!”',
 done: ['No more mail goes out with the wrong attachments.', 'You know exactly who got what from whom.', 'The mistake’s found in the whole program, and a linter will find it from now on.'],
 answer: `<p><b>Stop the mails. Now.</b> Every minute, another one goes out with even more in it. And then tell whoever’s responsible for data protection.</p><p><b>“All the ones before it, as well as its own.”</b> So something’s collecting, and nobody empties it. And it begins again after a restart, that’s why it’s “this morning”. Look for a list that lives longer than one call:</p>${c(`def build_mail(to, attachments=[]):
    attachments.append(invoice_for(to))
    return Mail(to, attachments)`)}<p><b>There it is.</b> The <code>[]</code> is made once, when Python reads the line with <code>def</code>. All calls without a second argument share it. The first mail has one in it, the second has two.</p>${c(`def build_mail(to, attachments=()):
    return Mail(to, [*attachments,
                     invoice_for(to)])`)}<p><b>This one doesn’t change anything</b> that came from outside. That’s better than <code>None</code> and then a new list, because it also won’t touch a list that somebody hands in.</p><p><b>Why did nobody notice?</b> The test sends one mail. One! Always test with two in a row, and look whether the second one knows anything about the first.</p><p><b>Who got what?</b> You can work that out from the order in the log: number <i>n</i> got the ones from 1 to <i>n</i>, since the last restart. That’s the list for the data protection people.</p><p><b>And everywhere else?</b> Linters know this one. In Ruff it’s B006. Switch it on, and it’ll find two more.</p>` }
});

AW('P4', {
words: [
 ['Contract, precondition, postcondition', 1, 'What you need, and what you’ll give for it.'],
 ['Encapsulation, information hiding', 2, 'Nobody has to know how you do it. So you can change it.'],
 ['Liskov substitution', 3, 'Ask for no more and give no less, and nobody will notice that you’ve been swapped.'],
 ['Invariant, value object', 5, 'A thing that can’t be wrong.'],
 ['Single source of truth, derived data', 6, 'What can be worked out isn’t written down a second time.'],
 ['Adapter, port, hexagonal architecture', 7, 'A small piece for each foreign shape. Inside, there’s only your own.'],
 ['Pure core, dependency injection', 9, 'Deciding here, doing there. And what it needs is handed in.'],
 ['State machine, transition table', 10, 'What’s allowed next is in a table and not in twenty ifs.'],
 ['ADR', 11, 'Why we did it like this.'],
 ['Code review, refactoring', 12, 'Reading somebody else’s. And changing it without it doing anything different.'],
 ['Test double, mock, fake', 9, 'Something that stands in for the real one while you’re testing.']],
real: `<p>A program that’s easy to test looks like this. All that’s difficult is in the middle, and the middle doesn’t know anything about the world:</p>
${c(`# decide.py : no clock, no database, no net
def reminders(bills, today):
    for b in bills:
        late = (today - b.due).days
        if b.paid or late < 7:
            continue
        level = 'first' if late < 21 else 'last'
        if level not in b.sent:
            yield Reminder(b.id, b.email, level)

# run.py : does, and decides nothing
def main(db, mailer, today):
    for r in reminders(db.open_bills(), today):
        mailer.send(r)
        db.note_sent(r.bill_id, r.level)`)}
<p>For the first one, you need neither a database nor tomorrow. Thirty tests take a few milliseconds: paid, 6 days, 7, 20, 21, already sent. For the second one you need one or two with a real database, to see if the wires are plugged in the right way round. And then a single one through everything.</p>
<p>That’s the famous test pyramid: many small ones below, a few above. And there are two rules with it that help you every day. If a large test finds a mistake that no small one has found, write the small one. And if the small ones already cover something, don’t test it once more at the top.</p>
<p>And when do you put something into a class, or in between, or behind an interface? Not because there might one day be a second database. Do it when you’ve got the second one, or when you need it for a test. In a review, “What’s this layer for?” is a fair question, and “That’s how you do it” isn’t an answer.</p>`,
ticket: { title: 'Since February 1, nobody’s got a reminder', from: 'From bookkeeping, Tuesday', text: '“No reminders have gone out since yesterday. Last week it still worked. Nobody’s changed anything. By the way, in November some people got two.”',
 done: ['The reminders from yesterday are out, and nobody’s got two.', 'There’s a test for each of the days on which it goes wrong.', 'If it doesn’t run one day, it catches up the next.'],
 answer: `<p><b>“Nobody’s changed anything”</b> and “since the first of the month” sound like the calendar. Let’s look:</p>${c(`def due_for_reminder(bill):
    limit = bill.due.replace(
        month=bill.due.month + 1)
    return datetime.now().date() == limit`)}<p><b>What’s wrong with it?</b> January 29, 30 and 31 plus one month is an error, because there’s no February 30. In December it’s month 13. And <code>==</code>: if it doesn’t run on exactly this day, then never. On Monday there was a bill for the first time that had been due on January 31. It ended the whole run, and all the others behind it got nothing.</p><p><b>Today:</b> take the decision out, hand in the day, and run it for yesterday.</p>${c(`def due_for_reminder(bill, today):
    return (today - bill.due).days >= 30 \\
        and not bill.reminded`)}<p>Now you can try out any day of the year. And <code>&gt;=</code> with a note of what’s been sent means: if it was down yesterday, it catches up today. Nobody gets two, either.</p><p><b>But is it “a month” or “30 days”?</b> Don’t decide that by yourself. Ask bookkeeping. There may be something about it in the contract.</p><p><b>And November?</b> On the night when the clocks go back, half past one comes twice. A job that’s set to that time can run twice. So let it run at 4, or in UTC, and make it harmless to run it twice.</p><p><b>One broken bill mustn’t stop the others,</b> either. Each one by itself: if it fails, note it down, and go on. At the end: “412 sent, 1 failed”, and a number that isn’t 0.</p><p><b>The tests:</b> January 31, February 29, December 31, the day after a day on which it didn’t run, and twice in one day. Five lines each. With <code>datetime.now()</code> in there, none of them could be written.</p>` }
});

AW('P3', {
words: [
 ['Event loop, call stack', 1, 'One thing at a time, to the end.'],
 ['Microtask, promise', 2, 'The waiting room for those who get to go first.'],
 ['async/await', 3, 'While the water boils, you set the table.'],
 ['Race condition', 4, 'Who’s first decides what comes out. And it’s different each time.'],
 ['let, const, block scope', 5, 'A new one for each round.'],
 ['Strict equality, type coercion', 6, 'Two equals signs too few.'],
 ['any, unknown, type assertion', 7, 'I don’t care, I don’t know yet, and “believe me”.'],
 ['Runtime validation, Zod, schema', 8, 'Somebody at the door who really looks.'],
 ['Discriminated union, exhaustive check', 9, 'Loading, or failed, or done. And never two of them.'],
 ['Debounce, AbortController', 11, 'Wait until they’ve stopped typing, and call off the old question.'],
 ['Long task, jank', 12, 'It’s frozen for a moment, because something’s calculating.']],
real: `<p>A search field is on nearly every page, and it’s asked about in many interviews: “Build me one.” This is the part that matters, without any library:</p>
${c(`let current = null, timer = 0;
input.addEventListener('input', () => {
  clearTimeout(timer);
  timer = setTimeout(search, 200);
});
async function search() {
  current?.abort();
  const mine = current = new AbortController();
  const q = input.value.trim();
  if (!q) return show({ kind: 'empty' });
  show({ kind: 'loading', q });
  try {
    const r = await fetch(
      '/api/search?q=' + encodeURIComponent(q),
      { signal: mine.signal });
    if (!r.ok) throw new Error(r.status);
    const items = parseItems(await r.json());
    if (mine === current)
      show({ kind: 'done', q, items });
  } catch (e) {
    if (mine === current)
      show({ kind: 'failed', q });
  }
}`)}
<p>What’s in there? It waits for 200 milliseconds, so there isn’t a question for each letter. It calls off the old one. It looks whether the answer’s still wanted. It doesn’t trust what comes back. And each state is shown, including “failed”.</p>
<p>And then there’s the other half, which people often forget: somebody who uses it without a mouse, or without seeing it. For that there’s a pattern from the W3C that says what people expect. The field has <code>role="combobox"</code>, and says with <code>aria-expanded</code> whether the list’s open. The arrows go through the list, while the cursor stays in the field, and <code>aria-activedescendant</code> names the one that’s highlighted. Enter takes it. Escape closes the list. Nobody would think of all that by himself. That’s why you look it up, or take a library that’s done it already.</p>`,
ticket: { title: 'Some customers order twice', from: 'From support, with five examples', text: '“About one in two hundred orders is there twice, one second apart. The customers swear that they only clicked once. It’s mostly on phones, and in the evening.”',
 done: ['However often somebody clicks, there’s one order.', 'While it’s running, one can see that something’s happening.', 'The five have their money back.'],
 answer: `<p><b>They didn’t click once.</b> They clicked, nothing happened, and they clicked again. In the evening, the phone network’s slow, and the button looks the same as before. Anybody would do that. So it’s our mistake.</p><p><b>Look at it yourself.</b> In the developer tools, set the network to “Slow 4G”, and press. For three seconds, nothing happens. There you are.</p><p><b>What most people do:</b> <code>button.disabled = true</code>. That’s right, but only for the eye. It doesn’t help if the net breaks off after the order’s arrived, and the page tries again by itself, or the customer reloads.</p><p><b>So the page makes up a number</b> as soon as the cart’s shown, <code>crypto.randomUUID()</code>, and keeps it. Each attempt sends the same one. The server has a unique index on it. The second time, it gives back the order that’s already there. Now it can be sent ten times.</p>${c(`const key = cart.orderKey ??=
  crypto.randomUUID();
state = { kind: 'sending' };  render();
const r = await fetch('/api/orders', {
  method: 'POST', body,
  headers: { 'Idempotency-Key': key } });`)}<p><b>And the button says what’s going on:</b> “Sending…”. After five seconds: “It’s taking longer than usual. Please wait, we’ll only take your order once.” That sentence is true now, and that’s the nice thing about it.</p><p><b>If it fails,</b> the button comes back, with the same number. That’s what many forget, and then it’s “Sending…” for ever.</p><p><b>The test:</b> let the first answer get lost after the server’s stored it, and press again. One order. And in the browser: two clicks within ten milliseconds.</p><p><b>The five:</b> look for more, too. Same customer, same things, less than a minute apart. There’ll be more than five, since not everybody writes in.</p>` }
});

AW('P2', {
words: [
 ['Concurrency, parallelism', 1, 'Two things going on, or two cooks.'],
 ['GIL, free-threaded Python', 2, 'The lock around all of Python, and the version without it.'],
 ['I/O-bound, CPU-bound', 2, 'Does it wait, or does it calculate?'],
 ['Semaphore, connection pool, rate limit', 3, 'Only so many at once.'],
 ['Task group, structured concurrency', 3, 'Whoever starts something waits until it’s finished.'],
 ['Blocking call, cancellation', 4, 'The cook’s asleep. And “stop that, please”.'],
 ['Race condition, atomic', 5, 'One plus one is one.'],
 ['Mutex, critical section, deadlock', 6, 'One key. And two who each have the other one’s.'],
 ['Exponential backoff, jitter', 7, 'Wait longer each time, and not all for the same length.'],
 ['Spurious wakeup, condition variable', 9, 'Woken up, and it still isn’t your turn. So look again.'],
 ['Lock contention, granularity', 11, 'They’re all standing at the same door. Give them more doors.']],
real: `<p>“Get these 5,000 addresses” is a job that you’ll be given soon. This is how it looks if somebody’s done it before:</p>
${c(`async def get(client, url, gate):
    for n in range(4):
        try:
            async with gate:
                async with asyncio.timeout(10):
                    r = await client.get(url)
            if r.status_code not in RETRY:
                return url, r
            wait = retry_after(r)
        except (TimeoutError, httpx.HTTPError):
            wait = None
        await asyncio.sleep(
            wait or random.uniform(0, 2 ** n))
    return url, None

async def main(urls):
    gate = asyncio.Semaphore(8)
    async with (httpx.AsyncClient() as client,
                asyncio.TaskGroup() as tg):
        jobs = [tg.create_task(get(client, u, gate))
                for u in urls]
    return [j.result() for j in jobs]`)}
<p>Eight at a time, ten seconds for each, four attempts, and the wait’s outside of the gate, so that somebody who’s waiting doesn’t take up a place. <code>RETRY</code> is 429 and 500, 502, 503, 504. A 404 doesn’t get better if you ask again. And one that fails doesn’t stop the others.</p>
<p>The mistake that’s made most often with this is a single innocent line: something that waits without <code>await</code>. I’ve measured it, with 40 tasks of 50 milliseconds each:</p>
<table class="tb"><tr><th>In the task</th><th>All 40 together</th></tr>
<tr><td><code>time.sleep(0.05)</code></td><td>2.01 s</td></tr>
<tr><td><code>await asyncio.sleep(0.05)</code></td><td>0.05 s</td></tr>
<tr><td><code>await to_thread(time.sleep, 0.05)</code></td><td>0.36 s</td></tr></table>
<p>With the first one, everything stands still each time, and for everybody. <code>requests.get</code> does that, a database driver without async does it, and so does a large <code>json.loads</code>. The third one’s the way out if there’s no other library. It’s slower than the second since there are only a few threads.</p>`,
ticket: { title: 'The service hangs for seconds, and nobody knows why', from: 'From the team, with a graph', text: '“Since Monday, all requests to our Python service take up to four seconds now and then. Even <code>/health</code>, which does nothing at all! The processor’s nearly idle. The database’s fine. The load balancer’s already thrown out two of our instances.”',
 done: ['/health always answers in a few milliseconds.', 'You can name the line that it was.', 'If somebody does it again, a warning says so, with the place.'],
 answer: `<p><b>Even <code>/health</code> is slow.</b> That’s the clue. It doesn’t need anything, only its turn. So somebody’s holding up the whole loop. And the processor’s idle, so he isn’t calculating. He’s waiting, in the wrong way.</p><p><b>What came in on Monday?</b> Four changes. One of them: “Send a message to the chat when an order’s above 1,000”. With <code>requests.post(...)</code>. In the middle of an <code>async def</code>. And without a timeout. Usually the chat answers in 100 milliseconds. Now and then it takes four seconds.</p><p><b>Show it, and don’t just suspect it.</b> Python can tell you itself: start it with <code>PYTHONASYNCIODEBUG=1</code>, and it writes into the log whenever a step takes more than 100 milliseconds, and where. Or <code>py-spy dump --pid …</code> while it’s hanging. Then you see the line it’s stuck in.</p><p><b>Today:</b> <code>await asyncio.to_thread(requests.post, url, json=m, timeout=3)</code>. That’s one line, and the loop’s free again.</p><p><b>But does the customer have to wait for the chat at all?</b> No. His order’s in. So write the message into a table or a queue, and somebody else sends it. If the chat’s down for an hour, no customer will ever notice.</p><p><b>“Then I’ll just use <code>create_task</code> and not wait?”</b> Careful. If nobody holds on to the task, it can vanish in the middle. And if it fails, nobody hears about it until later. Keep it in a set, or use a task group.</p><p><b>So that it doesn’t come back:</b> Ruff has rules for blocking calls in async functions, ASYNC210 for this one. And measure how late the loop is: every second, sleep for 0.1 and look at how long it really took. Above 0.2, that’s worth an alert.</p>` }
});

AW('N3', {
words: [
 ['Quoting, word splitting', 4, 'Without quotes, one name becomes two.'],
 ['Command injection', 4, 'Somebody puts a semicolon into his name.'],
 ['fork, exec, wait', 6, 'Make a copy, turn into something else, and ask how it went.'],
 ['Exit code, signal', 7, 'The number at the end. Above 128, somebody killed it.'],
 ['File descriptor, redirection', 8, 'Where stream 1 goes is decided before it starts.'],
 ['Pipe, SIGPIPE, broken pipe', 12, 'The reader’s gone home.'],
 ['Zombie process, init', 13, 'It’s dead, and nobody’s asked how it died.'],
 ['Environment, inheritance', 9, 'What a child gets from its parents, and what it can’t give back.'],
 ['strace', 16, 'Watching what it asks the kernel for.'],
 ['POSIX, bash', 15, 'The standard, and the one that can do more.']],
real: `<p>You won’t write a shell at work. But you’ll start other programs from yours, and for that you need everything from this module. Here’s the most important line:</p>
${c(`# the shell reads what the customer typed:
subprocess.run(f"convert {name} out.png",
               shell=True)
# and now name is "a.jpg; rm -rf ~"

# no shell in between, name is one word:
r = subprocess.run(
    ["convert", "--", name, "out.png"],
    capture_output=True, text=True,
    timeout=30)
if r.returncode != 0:
    raise ConvertFailed(r.returncode,
                        r.stderr[-2000:])`)}
<p>With a list, there’s nobody who’d understand the semicolon. The <code>--</code> tells many programs, “From here on, there are only names,” so that a file that’s called <code>-rf</code> isn’t taken for an option. Check whether yours knows it. Then a time limit, and the complaint’s kept. In JavaScript it’s <code>execFile</code> and not <code>exec</code>.</p>
<p>And if it doesn’t come back in the normal way, the number tells you who it was:</p>
<table class="tb"><tr><th>Exit code</th><th>Meaning</th></tr>
<tr><td>1, 2</td><td>the program says that something’s wrong; 2 is often “wrong arguments”</td></tr>
<tr><td>126</td><td>found it, but it isn’t allowed to run</td></tr>
<tr><td>127</td><td>not found; look at PATH</td></tr>
<tr><td>130</td><td>Ctrl-C (128 + 2)</td></tr>
<tr><td>137</td><td>killed the hard way (128 + 9), often for lack of memory</td></tr>
<tr><td>139</td><td>it read where it mustn’t (128 + 11)</td></tr>
<tr><td>143</td><td>politely asked to stop (128 + 15)</td></tr></table>
<p>In Python, <code>returncode</code> is negative for a signal: −9 instead of 137.</p>`,
ticket: { title: 'It works when I type it, but not at night', from: 'From a colleague, on the second day', text: '“My backup script runs perfectly if I start it. I’ve put it into cron for 2:30. In the morning there’s no backup. No error either, nothing at all. I’ve checked the line in the crontab five times: <code>30 2 * * * backup.sh &gt; /backups/db-$(date +%F).sql</code>”',
 done: ['There’s a backup each morning, and it’s been restored once.', 'If there isn’t one, somebody hears about it on the same morning.', 'Your colleague knows the four differences between cron and his terminal.'],
 answer: `<p><b>There are four differences,</b> and here three of them strike at once.</p><p><b>One: PATH.</b> Cron doesn’t read your <code>.bashrc</code>. It finds <code>/usr/bin</code> and little else. <code>backup.sh</code> is in his home folder, so it’s 127, not found. Write the whole path, and inside the script as well.</p><p><b>Two: the percent sign.</b> In a crontab it means “new line”. So the command ends at <code>date +</code>. It has to be <code>\\%F</code>. Hardly anybody knows that, and it’s in the manual. Better still, have nothing in the crontab but the name of a script.</p><p><b>Three: the folder and the shell.</b> It starts in the home folder, and with <code>/bin/sh</code>, not with bash. So no <code>[[</code>, unless the script begins with <code>#!/bin/bash</code>.</p><p><b>Four: nobody’s watching.</b> What it says is sent by mail to somebody, if there’s any mail on the machine at all. Mostly there isn’t. That’s why it’s so quiet.</p>${c(`30 2 * * * /opt/backup/run.sh \\
  >> /var/log/backup.log 2>&1`)}<p>(In the crontab itself it has to be on one line.)</p><p><b>Don’t wait until tonight to try it.</b> Imitate cron: <code>env -i HOME=$HOME /bin/sh -c '/opt/backup/run.sh'</code>. Then you’ll see the error at once. It’s much quicker than waiting for half past two.</p><p><b>And half past two?</b> In spring, there’s a night without a 2:30, and then there’s no backup. In the fall, the hour before it comes twice. Take 3:30, or UTC.</p><p><b>The script</b> writes to a temporary file, checks that it isn’t empty and not much smaller than yesterday, and only then renames it. And at the end, it calls an address that raises an alarm if <i>nobody</i>’s called by four o’clock. Because what doesn’t run can’t complain.</p>` }
});

AW('N4', {
words: [
 ['Content-addressable storage', 1, 'The name’s the hash of what’s in it.'],
 ['Atomic rename', 2, 'Write it beside it, and then give it the right name.'],
 ['Tree, snapshot', 3, 'How everything looked at this moment. Git doesn’t store differences.'],
 ['Parent commit, DAG', 5, 'Where it came from.'],
 ['Path traversal, checkout', 6, 'A name that leads out of the folder.'],
 ['Packfile, git gc', 7, 'All of them in one file, and the similar ones as a recipe.'],
 ['Delta compression', 9, 'Like that one, but with another line seven.'],
 ['Shallow clone, partial clone, Git LFS', 10, 'Not all of it. And a place for the large things.'],
 ['git fsck, integrity', 11, 'Do all the names still fit what’s in them?'],
 ['Garbage collection, reachability', 12, 'What nobody can get to any more may go.']],
real: `<p>At work, hardly anybody looks inside <code>.git</code>. So you’ll be the one who’s called when it matters. Three cases come up again and again.</p>
<p>“The repository’s huge.” I’ve tried out what happens: I put in a video of 30 MB, committed it, and deleted it again in the next commit. Afterwards <code>.git</code> still had 29 MB, and it stays like that, also after <code>git gc</code>. It’s in the history, and everybody who clones gets it. With this you’ll find the culprits:</p>
${c(`git rev-list --objects --all \\
 | git cat-file --batch-check='%(objectsize:disk)
   %(objecttype) %(rest)' \\
 | sort -rn | head

30009170 blob video.mp4`)}
<p>(The part in quotes belongs on one line.)</p>
<p>“The build takes three minutes just for the checkout.” A build server doesn’t need the history. <code>git clone --depth 1</code> only gets the last state. Or, if it needs the history but not all the old files, <code>--filter=blob:none</code>. Then it gets those when it needs them.</p>
<p>“Something’s broken, Git says ‘bad object’.” Copy the folder first. Then <code>git fsck --full</code>. And since each thing’s name is its hash, you can take a missing one from any other copy, and you’ll know for certain that it’s the right one.</p>
<p>And your own programs can use the same idea. If you name a file after its hash, you can keep it in every cache for ever, you never store the same thing twice, and you notice if it’s been damaged. Docker’s images work like that, and so do the files of a website with letters like <code>app.3f9a1c.js</code> in their name.</p>`,
ticket: { title: 'The key to our AWS account was on GitHub', from: 'From GitHub, by mail, 11:20 a.m.', text: '“We’ve found a secret in your public repository.” A colleague writes underneath: “I deleted the line right away and pushed it, 10 minutes ago. Is that all right then?”',
 done: ['The key doesn’t work any more.', 'You know whether anybody used it, and for what.', 'The next key can’t even be committed.'],
 answer: `<p><b>No, it isn’t.</b> The line’s gone from the last state, and it’s still in the one before. Anybody can see it there. And there are programs that do nothing else but read new commits on GitHub, all day long. Ten minutes are a long time for them.</p><p><b>So the key’s known, and that can’t be undone.</b> Only one thing helps, and it comes before everything else: make it invalid. In AWS, deactivate it first and don’t delete it at once, so you’ll see what breaks. Then create a new one where it’s needed.</p><p><b>Has somebody used it?</b> CloudTrail shows everything that was done with this key. Look at all regions, not only at yours! What people like to do is start large machines somewhere in the world for mining coins. And look for new users and new keys, which they leave behind for themselves. If there’s anything: that’s an incident, and then you tell the boss and AWS.</p><p><b>Only now the history.</b> With <code>git filter-repo</code> you can take a file out of all commits. But then all of them get new names, and everybody has to clone again. And copies and forks still have it. With an invalid key, you can save yourself that. If it was customers’ data, you can’t.</p><p><b>Why was it in there?</b> “I only wanted to try it out quickly.” That’ll happen to everybody one day, so don’t be angry. Change the surroundings instead: no keys with a long life on laptops, but a login that lasts for a few hours. In the pipeline, a role instead of a key. <code>.env</code> in <code>.gitignore</code>.</p><p><b>And a lock in front of it:</b> GitHub can refuse a push with a key in it, that’s called push protection. And a small program that looks before each commit, such as gitleaks.</p><p><b>To your colleague:</b> “Good that you told us right away.” Mean it. The next one will only do the same if it was worth it for this one.</p>` }
});

AW('N8', {
words: [
 ['Regular expression, pattern matching', 1, 'A short text that describes many others.'],
 ['Precedence, grouping', 2, 'The star only belongs to what’s right in front of it.'],
 ['Backtracking', 3, 'Try it, and if it doesn’t work, go back and try the next one.'],
 ['Greedy, lazy', 4, 'As much as possible, or as little as possible.'],
 ['Catastrophic backtracking, ReDoS', 6, 'Thirty letters, and the server’s busy until tonight.'],
 ['NFA, DFA', 10, 'Everywhere at once, and a table for that.'],
 ['RE2, linear time', 8, 'An engine that can’t be made to hang.'],
 ['Backreference', 12, 'The same thing again. That can’t be done quickly in general.'],
 ['Differential testing', 13, 'Two that should agree, and a lot of random questions.'],
 ['Log search, ripgrep', 11, 'Quickly through many files.']],
real: `<p>Most people use this for searching in code and in logs. These few cover nine days out of ten:</p>
${c(`rg -n "TODO|FIXME" src/        # where?
rg -l "old_name"               # which files?
rg -w "id" -g '*.sql'          # whole words
rg -F "price[0]" src/          # no pattern
rg -v "GET /health" app.log \\
  | rg " 5\\d\\d " | head
rg -o "user=\\d+" app.log \\
  | sort | uniq -c | sort -rn | head`)}
<p>The last one’s a small report. Take out the piece, sort it, count the same ones, the largest first. “Which customers have the most errors?” is answered with that in ten seconds, before anybody’s opened a dashboard.</p>
<p>But in a program that gets texts from strangers, a pattern can be a danger. I tried this one, which looks harmless, and checks whether something consists of words: <code>^(\\w+\\s?)+$</code>. With a row of a’s and an exclamation mark at the end:</p>
<table class="tb"><tr><th>Letters</th><th>Time</th></tr>
<tr><td>20</td><td>0.07 s</td></tr>
<tr><td>24</td><td>1.0 s</td></tr>
<tr><td>28</td><td>16.7 s</td></tr></table>
<p>Two more letters, and it takes four times as long. With 40, it’d run for hours and hours. The same rule written differently, <code>^\\w+(\\s\\w+)*\\s?$</code>, needed half a millisecond for 5,000 letters. What’s the difference? In the first one, “aaaa” can be divided into words in many ways, and it tries them all. In the second there’s only one way.</p>
<p>So how do you recognize it? A repeat in a repeat, and nothing in between that’s <i>always</i> there.</p>
<p>And some things aren’t for patterns at all. HTML, JSON, CSV and program code have parsers. And for an email address, look for an @ and send a mail. That’s the only real test.</p>`,
ticket: { title: 'One comment stopped the whole website', from: 'From the night log, and from the boss', text: '“From 9:14 to 9:41 p.m., the site was down. All four servers were at 100 percent. There were fewer visitors than usual. We restarted them, and after two minutes it was the same again. Then it stopped by itself.”',
 done: ['You know what triggered it, and can repeat it on your machine.', 'The same text costs less than a millisecond now.', 'No single request can keep a server busy for minutes any more.'],
 answer: `<p><b>100 percent, and few visitors.</b> So it isn’t the number. A few requests are calculating for ever. And after the restart it’s the same again: somebody, or a retry, sends the same thing once more.</p><p><b>What was it doing?</b> If it’s still going on, look inside: a profile with <code>py-spy</code> or Node’s inspector. Otherwise look for the requests that began and never finished. Four of them are at 9:14, all to <code>POST /comments</code>, from the same customer. Was that an attack? The text is a row of 60 dashes, “-----------”, and then a smiley. He only wanted to draw a line.</p><p><b>Try it out:</b> put this text into a test, with a time limit. It hangs. In the function there’s a pattern that removes lines of decoration, <code>/^(-+\\s*)+$/</code>. A repeat within a repeat.</p><p><b>The repair:</b> <code>/^[-\\s]+$/</code>. That means nearly the same, and there’s nothing to divide up. (Nearly: it also takes a line of nothing but blanks. Does that matter here? No. But say it in the pull request.)</p><p><b>Are there more?</b> Certainly. There are linters that look for such patterns. Let one go through everything, and begin with those that get text from outside.</p><p><b>And a fence,</b> since you’ll miss one. Limit the length of the text <i>before</i> the pattern sees it. Or use an engine that can’t hang, RE2, which there is for most languages; it can’t do backreferences in return. And a time limit for each request that really ends it, and not just hangs up.</p><p><b>Why all four?</b> The load balancer got no answer, and gave it to the next one. A request that kills shouldn’t be repeated. That’s the second lesson of this evening, and perhaps the larger one.</p>` }
});

AW('N5', {
words: [
 ['Request, response, header, status code', 1, 'They only talk. And how it went is in the first line.'],
 ['Content-Length, chunked encoding', 4, 'How one knows where it ends.'],
 ['Reverse proxy, request smuggling', 5, 'The one in front. And two who don’t agree where it ends.'],
 ['Safe, idempotent', 6, 'Changes nothing. Or may be repeated.'],
 ['Path traversal, normalization', 7, 'Two dots, in all their disguises.'],
 ['ETag, conditional request, 304', 8, 'Has anything changed?'],
 ['Content negotiation, compression, Vary', 9, 'The same page, shorter, if you can unpack it.'],
 ['Range request', 10, 'Only the rest, please.'],
 ['Keep-alive, connection pool', 12, 'Don’t hang up.'],
 ['Header injection, CRLF', 13, 'A line end from a stranger.'],
 ['Slowloris, timeout', 14, 'The one who says nothing, and keeps the line busy.'],
 ['TLS termination', 16, 'Somebody else takes care of the encryption.']],
real: `<p>Your own server doesn’t belong on the internet by itself. Something stands in front of it that’s been doing this for twenty years. Often it’s nginx, and this is a file that you’ll meet in many companies:</p>
${c(`server {
  listen 443 ssl;
  server_name shop.example;
  ssl_certificate     /etc/tls/shop.pem;
  ssl_certificate_key /etc/tls/shop.key;
  client_max_body_size 20m;

  location /assets/ {
    root /srv/shop;          # no app needed
    add_header Cache-Control
      "public, max-age=31536000, immutable";
  }
  location / {
    proxy_pass http://127.0.0.1:8000;
    proxy_set_header Host $host;
    proxy_set_header X-Forwarded-For
      $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
    proxy_read_timeout 30s;
  }
}`)}
<p>It takes the longest beginning that fits. So pictures and scripts come straight from the disk, and everything else goes to your program. The three lines with <code>set_header</code> are there because your program otherwise thinks that every visitor is called 127.0.0.1 and comes without encryption.</p>
<p>If you change it: <code>nginx -t</code> checks the file, and <code>nginx -s reload</code> takes it over. The old workers finish what they’ve begun, and nobody notices. If there’s a mistake in the file, it stays with the old one.</p>
<p>And now a question that you’ll need more often than all the commands: <i>who</i> said that? A 502 comes from the one in front, because he didn’t get an answer. A 500 comes from your program. Look at the page, or at the header <code>Server</code>. If it says “nginx” at the bottom, you don’t need to look for the mistake in your own log, because the request never arrived there.</p>`,
ticket: { title: 'Large photos can’t be uploaded', from: 'From support, with a screenshot', text: '“Some customers can’t upload their photos. ‘Unexpected token &lt; in JSON’ is what it says. Small photos work. In our log there’s nothing at all about it. On the test system and on my machine, everything works.”',
 done: ['Photos up to 20 MB get through, at the real address.', 'If it’s larger, the customer reads a sentence that he understands.', 'There’s a test that goes through everything that stands in front.'],
 answer: `<p><b>There are three clues in there.</b> “Nothing in our log”: it didn’t get to us. “Small ones work”: a limit. And “&lt; in JSON”: the page expected JSON and got HTML. So somebody in front of us has answered, with a page of his own.</p><p><b>Ask him yourself:</b></p>${c(`head -c 3000000 /dev/zero > big.jpg
curl -i -F file=@big.jpg \\
  https://shop.example/api/photos

HTTP/2 413
server: nginx
<html> ... Request Entity Too Large`)}<p><b>There it is.</b> nginx lets through 1 MB if nobody’s said anything else. On your machine there’s no nginx, and that’s why it works there.</p><p><b>The repair’s one line,</b> <code>client_max_body_size 20m</code>, and only for this address, since nobody has to be able to send 20 MB to the login. Then <code>nginx -t</code>, and reload.</p><p><b>Is that all?</b> Go through the whole chain. CDN, load balancer, nginx, framework, the function that reads it. Each has a limit of its own, for size and for time. 20 MB from a phone in the countryside take a minute, and maybe the load balancer hangs up after 60 seconds. So try it out with a slow line, <code>curl --limit-rate 200k</code>.</p><p><b>For really large files,</b> don’t let them come through you at all. Your server signs an address, and the browser sends the photo straight to S3.</p><p><b>And the message.</b> “Unexpected token &lt;” isn’t for people. The page has to look at the status before it reads the JSON: with 413, “The photo’s larger than 20 MB”. And it could say so before it starts sending, since it knows the size. Even better: make it smaller in the browser. Nobody needs 48 megapixels of a lamp.</p><p><b>The test</b> runs against the real address after each release, with a file of 19 MB and one of 21.</p>` }
});

AW('N9', {
words: [
 ['Resolver, root, authoritative server', 1, 'Who asks around, where he begins, and who really knows.'],
 ['A, AAAA, CNAME, MX, TXT, NS', 2, 'Kinds of answers: address, another name, mail, text, and who’s responsible.'],
 ['TTL, caching', 2, 'How long one may remember it.'],
 ['NXDOMAIN, NODATA', 5, 'That name doesn’t exist. And it exists, but not with that.'],
 ['Glue record, delegation', 6, 'The address comes along, or you’d go round in circles.'],
 ['Primary, secondary, zone transfer', 7, 'Two of everything.'],
 ['Amplification, denial of service', 9, 'A small question, a large answer, and to the wrong address.'],
 ['Cache poisoning, DNSSEC', 10, 'A lie that’s remembered, and a signature against it.'],
 ['Negative caching', 12, 'Remembering a no.'],
 ['Truncation, TCP fallback, EDNS', 13, 'It doesn’t fit on the postcard.']],
real: `<p>“It’s always DNS,” people say when something’s broken, and they’re right surprisingly often. These are the questions that you can ask:</p>
${c(`dig +short shop.example         # address?
dig shop.example MX             # the mail?
dig shop.example NS             # who knows it?
dig @ns1.host.example shop.example
                                # from him directly
dig @1.1.1.1 shop.example       # from others
dig +trace shop.example         # all the way`)}
<p>If the responsible server gives the right answer and 1.1.1.1 gives the old one, nothing’s broken. Somebody just remembers it. The number in the second column is the seconds that he’ll go on doing that.</p>
<p>And these lines have to be there for a company’s domain:</p>
${c(`shop.example.      300 A     203.0.113.10
www                300 CNAME shop.example.
@                 3600 MX 10 mail.host.example.
@                 3600 TXT "v=spf1 include:_spf
                       .mailer.example -all"
key1._domainkey   3600 TXT "v=DKIM1; p=MIIB..."
_dmarc            3600 TXT "v=DMARC1; p=quarantine;
                       rua=mailto:dmarc@shop.example"
@                 3600 CAA 0 issue
                       "letsencrypt.org"`)}
<p>(The long ones belong on one line.) The three with “spf”, “DKIM” and “DMARC” say who may send mail in your name. If they’re missing, your order confirmations land in the spam folder, and anybody can write as you. And “CAA” says who may issue certificates for you.</p>
<p>There’s one more thing that isn’t in any manual: write down who pays for the domain, with which address, and when it runs out. If it was registered by somebody who left three years ago, then one Tuesday everything’s gone: website, mail, and the logins that go with it.</p>`,
ticket: { title: 'We’re moving the website on Friday', from: 'From the agency, Monday', text: '“The new website’s ready, and it’s at AWS. We’ll change the DNS on Friday at 4 p.m. and move the whole domain over to Route 53 at the same time. That’s only a few clicks. Anything we should look out for?”',
 done: ['Nobody notices anything except that the page looks new.', 'Mail arrives the whole time.', 'If something’s wrong, you’re back within a few minutes.'],
 answer: `<p><b>Two things at once, on a Friday afternoon.</b> Say that in a friendly way: first move the domain with everything as it is. Then, a week later, the new website. Each on a Tuesday morning. If something breaks, you’ll know which of the two it was.</p><p><b>What gets forgotten?</b> The mail! They only think of the website, and they’ve got two records. Ask the old provider for a list of <i>all</i> of them, a zone file. There are 23. Among them is the MX, the three lines against spam, and something called <code>_acme-challenge</code>. And an old <code>ftp</code> that somebody still uses on the first of the month.</p><p><b>Moving the domain:</b></p><ul><li>Create all 23 at the new place. Compare them one by one with <code>dig @old</code> and <code>dig @new</code>. A little loop does that.</li><li>Lower the TTL of the NS records, in both places, to a few minutes. It’s typically two days.</li><li>If there’s DNSSEC, take it off first. Otherwise, for many, the domain will simply be gone.</li><li><i>Wait two days.</i> So that even those who asked just before have forgotten the old number.</li><li>Then enter the new servers with the registrar. Keep the names of the old ones.</li><li>Look at traffic <i>and</i> mail. Send yourself one from outside. If anything’s wrong: back to the old ones.</li><li>After a few days, raise the TTL again. And only then cancel the old contract.</li></ul><p><b>The website, a week later:</b> lower the TTL of this one record to 60 the day before. Have the certificate ready at the new place. Try it out without DNS: <code>curl --resolve shop.example:443:203.0.113.20 https://shop.example/</code>. Then change it. And let the old one go on running for a few days, since some will keep on going there whatever the TTL says.</p><p><b>Why isn’t that “only a few clicks”?</b> It is. But one of them can’t be undone for two days.</p>` }
});

AW('N2', {
words: [
 ['Lexer, tokens', 2, 'From letters to words.'],
 ['Parser, AST, precedence', 3, 'From words to a tree.'],
 ['Associativity', 4, 'From the left, or from the right.'],
 ['Syntactic sugar, desugaring', 5, 'A nicer way of writing something that’s there already.'],
 ['Truthiness, nil', 6, 'What counts as no.'],
 ['Scope, environment', 7, 'Where a name’s looked up.'],
 ['Closure', 8, 'A function with a string tied to it.'],
 ['Static resolution, lexical scope', 10, 'It’s in the text, so decide it beforehand.'],
 ['Method, this, super, inheritance', 13, 'Whose, mine, and the one from above.'],
 ['Interpreter, bytecode, JIT', 15, 'Going through the tree, or something quicker.'],
 ['DSL, rules engine, sandbox', 1, 'A small language for one purpose, and a room around it.']],
real: `<p>Does anybody need that at work? More often than you’d think, only nobody calls it a language. “Customers should be able to set up their own rules.” “The price depends on a formula.” “A filter for the list, like in Gmail.” Then the same three ways are always on the table:</p>
<table class="tb"><tr><th>Way</th><th>Good</th><th>Bad</th></tr>
<tr><td>Fields to fill in</td><td>nobody can do anything wrong</td><td>at some point there are forty of them</td></tr>
<tr><td>A small language for expressions</td><td>nearly everything’s possible, and it always ends</td><td>somebody has to explain it</td></tr>
<tr><td>Real code from the customer</td><td>everything’s possible</td><td>everything’s possible</td></tr></table>
<p>For the middle one, you don’t have to write it yourself. There’s CEL, for instance, from Google. It’s used in Kubernetes and in the access rules of Google Cloud. An expression looks like this:</p>
${c(`order.total > 500.0 &&
order.country in ["US", "CA"] &&
!order.items.exists(i, i.fragile)`)}
<p>You say beforehand which names there are and of which type. Then an expression’s checked once, when the customer saves it, and after that it’s evaluated quickly as often as you like. It can’t open a file, and it can’t go on for ever, since there’s no loop that doesn’t end. That’s the whole point of it.</p>
<p>What you shouldn’t do is <code>eval</code>. “But we’ll filter out the dangerous words!” People have tried that for thirty years, and there’s always one more way out.</p>
<p>And if you do write one yourself after all, because it’s only plus, minus and brackets? Then you know now how it’s done: words, tree, walk. It’s 150 lines. Look at the size of the input and how deep the brackets go, put the position into every error, and write down the version of the language with each rule that’s saved.</p>`,
ticket: { title: 'Our customers want to write their own discount rules', from: 'From the product manager, Monday', text: '“Three large customers want to set up discounts by themselves, with conditions. One colleague says it’s easy: we let them type in a bit of JavaScript and run that on the server. It’d be finished by Wednesday. Good idea?”',
 done: ['Customers can write down the twelve rules that they’ve named.', 'No rule can do anything but give back a number, and none can take longer than a few milliseconds.', 'A wrong rule’s noticed while typing and not when somebody’s ordering.'],
 answer: `<p><b>“Finished by Wednesday” is true, and it’s the most expensive idea of the year.</b> Their code would run where the passwords of all the customers are. And <code>while(true){}</code> stops the shop for everybody. Node’s <code>vm</code> doesn’t help, by the way. Its documentation says that it isn’t a security mechanism.</p><p><b>First the rules, then the technology.</b> “Can you send me the rules that they’d like to have?” Twelve come. Ten of them are: amount above so much, or one of these countries, or from this group, then so many percent. Two are strange.</p><p><b>So maybe it’s enough to have a form</b> with “all of these conditions”? For ten, yes. It’d be a week, and nobody has to learn anything. Show that to the three. Two of them are happy with it. The third wants “10 percent, but at most 50 dollars, and not on top of another discount”. That’s an expression.</p><p><b>Then CEL, or something like it.</b> What the rule gets to see is decided by you: <code>order</code>, <code>customer.group</code>, <code>today</code>. What comes out is a number of cents, and your program checks it again: not below zero, not above the total. Never trust a rule to do that.</p><p><b>When saving:</b> parse and check the types, and say where it’s wrong: “Column 14: there’s no <code>order.totel</code>. Did you mean <code>order.total</code>?” And show what it’d have done with the last hundred orders. That helps people more than any manual.</p><p><b>When it’s running:</b> if a rule fails, there’s no discount, and the customer gets a message. The order goes through. And note for each order which rule gave which discount, in which version. Somebody’s going to ask in three months.</p><p><b>To the product manager:</b> “The form by next Friday, for two of the three. Expressions in three weeks. JavaScript never, and I’ll gladly tell the customer why: because then his competitor could do it as well.”</p>` }
});

AW('N1', {
words: [
 ['Compiler, compile target', 1, 'It translates. And what into.'],
 ['WebAssembly, stack machine', 2, 'A small processor that’s in every browser.'],
 ['LEB128, variable-length encoding', 3, 'Small numbers take up little room.'],
 ['Binary format, section', 4, 'Boxes in boxes, with their length written on them.'],
 ['Code generation, post-order', 5, 'Left, right, and then the sign.'],
 ['Validation, type safety', 6, 'Checked before it runs.'],
 ['Structured control flow', 8, 'You can’t jump just anywhere, only out.'],
 ['Calling convention, call frame', 9, 'How the arguments get there, and who tidies up.'],
 ['Constant folding, optimization', 10, 'Work it out beforehand. But only if it really stays the same.'],
 ['Fuzzing, differential testing', 11, 'Four hundred strangers.'],
 ['Sandbox, linear memory', 2, 'It sees its own memory and nothing else.']],
real: `<p>Where do you meet this at work? In pages that calculate a lot: Figma, video calls, CAD, games, emulators. And on servers that run other people’s code, because a Wasm module can do nothing at all that you haven’t handed to it.</p>
<p>The question that’ll be put to you is: “Would it be quicker in Rust?” You can find that out in an afternoon. I’ve tried it with a picture of 4 million dots that’s turned to gray. First in JavaScript, and then the same in C:</p>
${c(`// gray.c
unsigned char px[16000000];
unsigned char *buf() { return px; }
void gray(int n) {
  for (int i = 0; i < n * 4; i += 4) {
    int y = (px[i] * 77 + px[i+1] * 150
           + px[i+2] * 29) >> 8;
    px[i] = px[i+1] = px[i+2] = y;
  }
}

clang --target=wasm32 -O3 -nostdlib \\
  -Wl,--no-entry -Wl,--export=buf \\
  -Wl,--export=gray gray.c -o gray.wasm`)}
<table class="tb"><tr><th></th><th>Time</th></tr>
<tr><td>JavaScript</td><td>11.8 ms</td></tr>
<tr><td>Wasm, only calculating</td><td>4.3 ms</td></tr>
<tr><td>Wasm, with copying there and back</td><td>6.7 ms</td></tr></table>
<p>The file has 353 bytes. So it’s nearly three times as fast, but what reaches the user is less than twice, since the picture has to get into the other memory and out again. And JavaScript was already quick enough, because browsers translate such loops into real machine code themselves.</p>
<p>So when’s it worth it? If there’s a large library in C or Rust that you’d otherwise have to rewrite. If it calculates for a long time and rarely talks to the outside. If it always has to take the same time. And when isn’t it? If it mostly changes the page. Wasm can’t do that itself, it has to ask JavaScript each time.</p>`,
ticket: { title: 'The editor’s too slow. Let’s rewrite it in Rust!', from: 'From a motivated colleague, in the team meeting', text: '“Our picture editor stutters with large photos. I’ve done a prototype over the weekend: filters in Rust, as Wasm. I’d say, three months, and then it’s ten times as fast. Who’s in?”',
 done: ['You know where the time goes, with numbers.', 'Moving a slider feels smooth on a cheap phone.', 'Whether it’s rewritten has been decided by a measurement.'],
 answer: `<p><b>Take him seriously, and measure first.</b> He’s done something on his own on a weekend, and that’s worth a lot. “Great. Let’s look together at where the time’s going, and then we’ll know how much your filter would save.”</p><p><b>Record it,</b> with a real photo of 12 megapixels, on a cheap phone or with the processor slowed down six times. One move of the slider, 410 milliseconds:</p><table class="tb"><tr><th>What</th><th>ms</th></tr><tr><td>copying the picture for “undo”</td><td>140</td></tr><tr><td>filter</td><td>95</td></tr><tr><td>drawing it at full size</td><td>120</td></tr><tr><td>the rest of the page, drawn again</td><td>55</td></tr></table><p><b>So the filter’s 95 of 410.</b> If it took no time at all, it’d still be 315. You know that rule. It stutters because of the other three.</p><p><b>What to do, in order of gain:</b> while the slider’s moving, calculate a small picture, just as large as on the screen. That’s perhaps a tenth of the dots, and it makes everything cheaper at once. Only when it’s let go comes the large one. Copy for “undo” once at the beginning, and not for each step. Don’t redraw the rest of the page. And the large one’s calculated in a worker, so that the page stays alive. That’s a week.</p><p><b>Afterwards:</b> 30 milliseconds while moving. It’s smooth. And the large one takes 250, in the background.</p><p><b>And Rust?</b> Now it’d make those 250 shorter, perhaps by a third. Is that worth a second language, a second build, and somebody who knows it when he’s on vacation? Not at the moment. If next year there’s noise reduction, which takes four seconds, then it is. His prototype stays in the repository, with the measurement beside it.</p><p><b>To him:</b> “You’ve found the right spot, it was just the second-largest one. Do you want to take on the worker?” He’ll be glad. He wanted it to be fast, after all.</p>` }
});

AW('X3', {
words: [
 ['Tokenizer, source position', 1, 'Words, and where they were.'],
 ['Grammar, recursive descent', 2, 'The rules, and a function for each.'],
 ['Left-associative', 3, 'Five minus three minus one.'],
 ['Pratt parser, binding power', 4, 'Who holds on more tightly.'],
 ['Error recovery, diagnostics', 5, 'The arrow, and what should have been there.'],
 ['Scoping', 6, 'Which x?'],
 ['Flat AST, arena', 7, 'All in one list, close together.'],
 ['Incremental parsing, language server', 8, 'While you’re typing.']],
real: `<p>You’ll write parsers at work, small ones: for a search field that understands <code>status:open -label:bug</code>, for a configuration file, for the output of an old machine. And you’ll be judged by something else than speed. What happens if it’s wrong?</p>
<table class="tb"><tr><th>It says</th><th>It should say</th></tr>
<tr><td><code>SyntaxError</code></td><td>prices.conf:12:9</td></tr>
<tr><td>Unexpected token</td><td>expected a number after “max:”, found “ten”</td></tr>
<tr><td>Invalid value</td><td>“30” has no unit. Write 30s or 30m.</td></tr>
<tr><td>Unknown key</td><td>there’s no “tiemout”. Did you mean “timeout”?</td></tr></table>
<p>And it should look like this, so that one sees it at once:</p>
${c(`prices.conf:12:9: expected a number
   |
12 |   max: ten
   |        ^^^
   = try: max: 10`)}
<p>For that you need one thing, and you need it from the beginning: each word knows where it was. Adding it later is a lot of work.</p>
<p>The “did you mean” is short. You take the known names, count how many letters have to be changed, and if it’s at most two, you suggest it. Python has something that’s good enough:</p>
${c(`import difflib
difflib.get_close_matches(
    'tiemout', ['timeout', 'retries'], n=1)
# ['timeout']`)}
<p>And when shouldn’t you write one? If it’s JSON, YAML, TOML, CSV, a date, an address on the web, SQL. All of those have a parser that’s been through more than yours ever will. Even if the library seems large for three lines: take it.</p>`,
ticket: { title: 'The configuration was wrong, and nobody was told', from: 'From the team that runs it, after an incident', text: '“Last night, the service waited 30 <i>milliseconds</i> for the database instead of 30 seconds, and everything failed. In the file it said <code>timeout: 30</code>. In another place we have <code>max_conections: 50</code>, and that’s been ignored for a year. Can’t the program say something?”',
 done: ['A wrong file stops the program at the start, with a message that helps.', 'All mistakes are shown at once, each with its line.', 'The pipeline finds it before it’s rolled out.'],
 answer: `<p><b>It can, and it should.</b> Two mistakes are behind this, and both are in the program and not with the people who wrote the file. A number without a unit can mean anything. And an unknown name was silently ignored.</p><p><b>Units belong in there.</b> <code>timeout: 30s</code>. If it only says 30, that’s an error: “no unit, write 30s or 30ms.” Don’t guess! Even the best guess was wrong last night. Inside the program, it’s then a duration and no longer a number, so nobody can mix it up again.</p><p><b>Unknown names are an error,</b> too. “There’s no <code>max_conections</code>. Did you mean <code>max_connections</code>?” That’s strict, and it’ll annoy somebody. But a setting that’s ignored is worse than none at all, since everybody believes in it.</p><p><b>All at once.</b> Collect the mistakes, and don’t stop at the first. Otherwise somebody starts it five times.</p><p><b>At the start, and not in the night.</b> Read the whole file before the program takes the first request. If it’s wrong, end with a number that isn’t 0. Then the new version never becomes healthy, and the old one goes on running.</p><p><b>And before that:</b> <code>service --check-config prod.conf</code> reads and checks and does nothing else. It runs in the pipeline for every file. That’s a day’s work, and last night it would’ve been worth ten.</p><p><b>How do you introduce that?</b> Carefully! There’ll be other files with mistakes in them that nobody knows about. So in the first week it only warns. You go through the warnings together with the others. (That’s when <code>max_conections</code> turns up. And take care: if it suddenly works, there are 50 connections instead of 10. Is that all right with the database?) And from the second week on, it’s an error.</p>` }
});

AW('E1', {
words: [
 ['Append-only log', 1, 'Write everything down at the end.'],
 ['LSM tree, memtable, SSTable', 2, 'First in memory, then sorted on the disk, and later merged.'],
 ['Tombstone, snapshot', 3, '“Deleted” is written down as well.'],
 ['Checksum, corruption', 4, 'A number with which you notice that something’s been damaged.'],
 ['Bloom filter', 6, 'A friend who says “certainly not”.'],
 ['Compaction', 7, 'Merging, and throwing away what’s old.'],
 ['Manifest, atomic switch, fsync', 8, 'Which files count, and “is it really on the disk?”'],
 ['Write amplification, space amplification', 10, 'How often it’s written again, and how much lies around in vain.'],
 ['RocksDB, LevelDB, B-tree', 13, 'The two great families, and the one that’s inside many others.'],
 ['Write stall', 12, 'It can’t keep up with merging, and everybody has to wait.']],
real: `<p>You won’t be writing a storage engine in most jobs. You’ll be choosing one, or wondering why it’s behaving so strangely. RocksDB is such an engine, and it’s inside a good many databases. If you read about it, you’ll recognize every word: memtable, log, SST files, compaction, Bloom filter, manifest. That’s your project, only with a hundred knobs.</p>
<p>These are the ones that people really turn:</p>
<table class="tb"><tr><th>You see</th><th>It’s probably</th><th>What helps</th></tr>
<tr><td>Writing stops for seconds now and then</td><td>the merging can’t keep up</td><td>more threads for it, some of them only for emptying the memtable</td></tr>
<tr><td>The disk writes ten times what you write</td><td>write amplification</td><td>tiered (there it’s called “universal”); needs more space</td></tr>
<tr><td>Twice as much space as data</td><td>old versions</td><td>leveled, or wait for the next merge</td></tr>
<tr><td>Questions about things that don’t exist are slow</td><td>no filter, or one that’s too small</td><td>ten bits for each key</td></tr>
<tr><td>It gets slower each day, and a restart helps</td><td>somebody’s holding on to an old snapshot</td><td>find him</td></tr></table>
<p>And the question that’s asked first, “Which database should we take?” Begin with what you’ve got. If it’s PostgreSQL, and there are fewer than some thousands of writes a second, then stay with it. An engine of this kind is worth it if you write a great deal more than you read, if the data’s larger than memory and comes sorted by time, or if you need something inside your own program, with no server.</p>
<p>And ask one more question that decides a lot: what happens to the last second if the power goes? Each of them has a setting for that, and in some it’s set to “quick” at first.</p>`,
ticket: { title: 'We deleted half of it, and the disk’s fuller', from: 'From operations, 6:40 p.m.', text: '“The disk was at 86 percent. So I deleted all the events from before July, about half. That ran for an hour. Now it’s at 91 percent, and it’s rising! What’s going on? Should I delete more?”',
 done: ['The disk doesn’t run full tonight.', 'The space is really free afterwards.', 'Old events go away by themselves from now on, without anybody having to delete them.'],
 answer: `<p><b>Please don’t delete any more!</b> In this kind of store, each deletion is a new entry. “Event 4711: deleted.” So he’s written millions of small notes, and the old things are all still there. They’ll only go when the files with them and the files with the notes are merged.</p><p><b>And merging needs space itself.</b> It writes the new file first, and only then deletes the old ones. If the disk’s full before that, it can’t merge any more, and then it’s really stuck.</p><p><b>So tonight: make room first.</b> A larger disk, if it’s in the cloud. That takes five minutes and costs a few dollars. Or move something else away, old logs or backups. Stop whoever’s writing a lot and can wait.</p><p><b>Then start the merge on purpose,</b> for the range that was deleted, and in pieces: first January, then February. Look at the free space after each. It falls, and then drops back below where it was.</p><p><b>Is anybody holding on to it?</b> If there’s a backup or a long report with an open snapshot, nothing that it can still see is allowed to go. End that first, or nothing will be freed.</p><p><b>With PostgreSQL it’s different and similar,</b> by the way: deleted rows leave holes that are filled again later, but the file doesn’t get smaller. So “I’ll just delete something” rarely helps against a full disk.</p><p><b>For the future: don’t delete rows, throw away whole files.</b> The events are sorted by time. So one table for each month, and the oldest is dropped as a whole. That takes a moment and writes nothing. Many engines can do it by themselves, with a “time to live”.</p><p><b>And the alert</b> shouldn’t come at 86 percent but when it says “full in three days”. Then it’s a task for Tuesday morning and not for the evening.</p>` }
});

AW('E2', {
words: [
 ['Serialization, schema', 1, 'From things to bytes, and the description of it.'],
 ['Backward compatible, forward compatible', 1, 'The new one reads the old. And the old one reads the new.'],
 ['Protocol Buffers, field number', 2, 'A number instead of a name.'],
 ['Wire type, unknown field', 3, 'How long it is, even if you don’t know what it is.'],
 ['Reserved field', 5, 'This number’s been used. Never again.'],
 ['Avro, schema registry', 6, 'No names and no numbers, and a place where the descriptions are kept.'],
 ['Breaking change, compatibility check', 7, 'A program that says no before it goes out.'],
 ['Columnar storage, Parquet', 8, 'The table on its side.'],
 ['Dictionary encoding, run-length encoding', 9, 'Two thousand times Rome.'],
 ['Row group, predicate pushdown', 10, 'Not even looking.'],
 ['OLTP, OLAP', 12, 'Many small questions, or a few large ones.']],
real: `<p>As soon as two programs talk to each other, a file like this one lies between them. Most of what you need to know about it is in the comments:</p>
${c(`syntax = "proto3";
package shop.orders.v1;

message Order {
  reserved 3;            // was: discount
  reserved "discount";   // never again
  int64 id = 1;
  string city = 2;
  int64 total_cents = 4; // the unit's in the name
  Status status = 5;
  google.protobuf.Timestamp placed_at = 6;
}
enum Status {
  STATUS_UNSPECIFIED = 0;  // "I don't know"
  STATUS_PAID = 1;
  STATUS_SHIPPED = 2;
}`)}
<p>Why does the first one have to be “I don’t know”? If an old program gets a status that it’s never heard of, or none at all, it needs something honest to say. If 0 were “paid”, the order would be paid.</p>
<p>And there’s a sentence that people learn the hard way: two sides are never updated at exactly the same moment, not even if you do it at the same moment. One of them can be rolled back. So each change has to work with <i>both</i> versions of the other side.</p>
<p>For evaluating, you take something else. I wrote down 3 million orders once as CSV and once as Parquet, and asked DuckDB for the total of each city, with one thread:</p>
<table class="tb"><tr><th></th><th>CSV</th><th>Parquet</th></tr>
<tr><td>Size</td><td>144 MB</td><td>28 MB</td></tr>
<tr><td>Total of each city</td><td>0.53 s</td><td>0.03 s</td></tr>
<tr><td>Only for one day</td><td>0.51 s</td><td>0.008 s</td></tr></table>
<p>Look at the last row. With the CSV, it makes no difference that you only want one day out of thirty. It’s got to read everything to find it. In the other one, each block has its smallest and its largest day written on it, and the others aren’t even opened. That only works because the file’s sorted by day.</p>`,
ticket: { title: 'Since the release, some orders cost nothing', from: 'From the warehouse team, Tuesday, 10 a.m.', text: '“Our program shows a price of 0.00 for some orders since this morning. Not for all. We haven’t released anything for two weeks. You had a release at 9:30. Did you change something in the message?”',
 done: ['All orders have the right price, also those from this morning.', 'You know how many were affected, and whether anything was sent out with a wrong paper.', 'A change like this one can’t get through the pipeline any more.'],
 answer: `<p><b>Roll back first,</b> ask later. It’s 9:30’s release, and it can go back. But watch out: the new messages are still in the queue. They’re not wrong, they’re only in the new form, so the old programs must be able to read them as well.</p><p><b>What was changed?</b> <code>double price = 3</code> has become <code>int64 total_cents = 4</code>, “because of the rounding”. That’s quite right as an idea! And the old field was deleted. The warehouse looks for number 3, doesn’t find it, and then the rule is: a number that’s missing is 0. No error, no message. “Some” orders, because the release went out one machine at a time.</p><p><b>How it’s done without anybody noticing,</b> in four steps, and days can lie between them:</p><ul><li>Write both, 3 and 4.</li><li>Everybody who reads is changed: take 4 if it’s there, or else 3.</li><li>Look whether anybody still reads 3. Ask all of them, since you can’t see it.</li><li>Only then stop writing 3, and put <code>reserved 3</code> in.</li></ul><p><b>And zero.</b> In proto3, “0” and “not there” look the same at first. If the difference matters, and with a price it does, write <code>optional</code>. Then the reader can ask whether it was there, and complain instead of showing 0.00.</p><p><b>The damage:</b> all orders from 9:30 until the rollback. The right price is in your database, so send the messages again, with both fields. Ask the warehouse what was printed in the meantime. 14 papers say 0.00. Somebody can take those out of the boxes before the truck comes, if you call them now and don’t write an email.</p><p><b>For the pipeline:</b> there are programs that compare the new description with the last one and say no, for instance <code>buf breaking</code>. It would’ve said: field 3 was deleted. That’s ten lines of configuration.</p>` }
});

AW('E3', {
words: [
 ['Partition, CAP, availability', 2, 'The line’s cut. Answer anyway, or not?'],
 ['Eventual consistency', 2, 'They’ll agree at some point.'],
 ['Quorum, W + R > N', 3, 'Two out of three, and then two of them always overlap.'],
 ['Consistent hashing, virtual node', 4, 'Who’s responsible, without everything moving.'],
 ['Last write wins, clock skew', 6, 'Whoever has the later clock. And clocks are wrong.'],
 ['Version vector, conflict', 7, 'Had he seen it?'],
 ['CRDT', 10, 'Things that always come out the same, in whatever order.'],
 ['Tombstone, resurrection', 9, 'Something that was deleted comes back.'],
 ['Read repair, hinted handoff, anti-entropy', 15, 'Three helpers that bring the copies together again.'],
 ['Merkle tree', 14, 'Finding ten in a hundred thousand.'],
 ['Gossip protocol', 15, 'Each tells another one what he’s heard.'],
 ['Cassandra, DynamoDB', 16, 'What’s been made of it.']],
real: `<p>Cassandra’s the best-known relative of what you’ve built. Its documentation begins with the Dynamo paper, and then you’ll find everything again: ring, copies, gossip, trees of hashes. But in one place it’s gone a different way. It has no version vectors. The later time wins, for each column by itself. So the clocks have to be right, and if two people change the same thing at the same moment, one of them’s lost, without a word.</p>
<p>For each single question you choose how many have to answer:</p>
${c(`CREATE KEYSPACE shop WITH replication = {
  'class': 'NetworkTopologyStrategy',
  'us_east': 3, 'eu_west': 3 };

CONSISTENCY LOCAL_QUORUM;
SELECT * FROM carts WHERE customer = 81;`)}
<table class="tb"><tr><th>Level</th><th>Who has to answer</th><th>For</th></tr>
<tr><td><code>ONE</code></td><td>one copy</td><td>likes, views, sensors</td></tr>
<tr><td><code>LOCAL_QUORUM</code></td><td>two of three here</td><td>most things</td></tr>
<tr><td><code>QUORUM</code></td><td>most of all copies, everywhere</td><td>if it’s got to be right on both continents; slow</td></tr>
<tr><td><code>ALL</code></td><td>all of them</td><td>hardly ever; if one’s missing, nothing works</td></tr></table>
<p>It’s only a promise if writing and reading fit together. Writing with <code>ONE</code> and reading with <code>LOCAL_QUORUM</code> is 1 + 2, and that isn’t more than 3.</p>
<p>And before you take something like this, ask who’s going to run it. It wants at least three machines, a repair that runs regularly, clocks that are right, and somebody who knows what he’s doing. For most companies, PostgreSQL with a copy is better, or DynamoDB, where somebody else does all that.</p>`,
ticket: { title: 'Deleted addresses come back', from: 'From support, with three cases', text: '“Three customers asked us to delete their addresses. We did that, and checked it. Two weeks later, they got an advertisement, and the addresses were there again! One of them’s threatening us with a lawyer. Who’s putting them back in?”',
 done: ['What’s deleted stays deleted, and the three are really gone.', 'You’ve looked for others who’ve come back.', 'The repair runs regularly, and an alert comes if it doesn’t.'],
 answer: `<p><b>Nobody’s putting them back in.</b> The store does that by itself. And you’ve seen it on paper, with the pen that was suddenly in the cart again.</p><p><b>What happened?</b> Three copies. When it was deleted, one of them was away for a few hours. The other two wrote down “deleted”. Such a note isn’t kept for ever, though. In Cassandra it’s ten days if nobody changes that, and then it’s thrown away. The third copy still has the address, and nobody’s told it. On day eleven, the three compare notes. Two have nothing, and one has an address. “Oh, you’re missing something,” and it’s copied back to all of them.</p><p><b>So why didn’t anybody tell the third one?</b> There’s a helper for it, called repair, that compares all the copies. It has to run through completely <i>at least once within those ten days</i>. Look for it: it’s failed for five weeks, because a disk was full. Nobody was watching.</p><p><b>Today:</b> delete the three again, with all copies answering, <code>CONSISTENCY ALL</code>, so that nobody misses it. And then run the repair to the end. Not the other way round: a repair first would spread even more of the old things!</p><p><b>Who else?</b> Is there a list of all requests to delete? There has to be, for the lawyer alone. Go through it and look whether each of them’s really gone. If there isn’t one, that’s the next task, since it’s the only proof.</p><p><b>So that it stays like that:</b> repair every week, and an alert if the last successful one is older than seven days. If a machine was away for more than ten days, it isn’t simply switched on again. It’s emptied and filled anew.</p><p><b>And the advertisement</b> should ask at the last moment: is this person on the list of those who’ve said no? That’s a second lock, and it doesn’t depend on a database that’s got to agree with itself.</p>` }
});

AW('E4', {
words: [
 ['Logical clock, happens-before', 2, 'A clock that doesn’t know the time, but the order.'],
 ['Distributed lock', 3, 'Only one at a time, over several machines.'],
 ['Linearizable, strong consistency', 5, 'As if there were only one copy.'],
 ['Serializable, isolation', 7, 'As if they’d gone one after the other. That isn’t the same.'],
 ['Ambiguous result, timeout', 8, 'No answer. Did it happen?'],
 ['Jepsen', 9, 'Somebody who checks what databases promise.'],
 ['Read your writes, monotonic reads', 11, 'You see what you’ve just written. And it doesn’t go backwards.'],
 ['Causal consistency', 12, 'The question comes before the answer.'],
 ['Lease, fencing token', 14, 'Lent and not given. And a number that goes up.'],
 ['Clock skew, NTP', 16, 'How wrong the clocks are, and who sets them.'],
 ['TrueTime, commit wait', 16, 'A clock that admits it, and then waits a little.']],
real: `<p>“Is this database consistent?” If you ask the manufacturer, he’ll say yes. So ask differently. This is a list with which you can find out within an hour what you’re really getting. It works for a managed service just as well:</p>
<table class="tb"><tr><th>Question</th><th>Why</th></tr>
<tr><td>I write, and then I read somewhere else. Do I see it?</td><td>linearizable, or only later</td></tr>
<tr><td>Two change the same row. Is one of them lost?</td><td>which isolation level is set <i>at first</i>?</td></tr>
<tr><td>Is “serializable” really serializable?</td><td>in some, the word means less</td></tr>
<tr><td>What happens in the seconds after the leader’s died?</td><td>is something lost that was confirmed?</td></tr>
<tr><td>Does it depend on clocks? How wrong may they be?</td><td>and what does it do if they’re worse?</td></tr>
<tr><td>Has anybody independent checked it?</td><td>Jepsen has reports about many</td></tr></table>
<p>For the clocks, there are two very different answers. Google’s Spanner has atomic clocks, so they’re at most about 7 milliseconds apart. It waits that long after each write, and then the order’s certain. CockroachDB has to manage with ordinary ones, and those can be off by 100 to 250. Waiting that long each time would be too slow. So it’s the reading that’s sometimes repeated, whenever something lies in the doubtful stretch. And a machine whose clock is too far off switches itself off. The price is that it promises serializable, and not quite everything that Spanner does.</p>
<p>And in your own programs? You’ll need the lock most often, “this job may only run once”. And the smallest good solution is in the database that you’ve got already:</p>
${c(`-- one line for each run; whoever gets it in
-- does the work
INSERT INTO runs (job, day)
VALUES ('invoices', '2027-03-01')
ON CONFLICT DO NOTHING;
-- 1 row: it's yours.  0 rows: go home.`)}`,
ticket: { title: 'The invoices went out twice, although there’s a lock', from: 'From bookkeeping, March 1', text: '“All 3,100 customers got their invoice twice last night. You told us that couldn’t happen any more, because there’s a lock in Redis now! In the log, server A says ‘lock acquired’ at 2:00:00, and server B says it at 2:00:31.”',
 done: ['The customers have been told, and nobody’s charged twice.', 'You can explain how both could believe that they had the lock.', 'Even if two of them run at once, each invoice goes out once.'],
 answer: `<p><b>First the customers.</b> Was money taken twice, or is it only the mail? Only the mail, as you find out. Then one short sentence to all of them: “You got the invoice twice. It’s the same one, please only pay once.” Today, before they write in.</p><p><b>How could that be?</b> The lock’s valid for 30 seconds. That’s on purpose, so that it isn’t stuck for ever if A dies. But A wasn’t dead. It was only slow, as it always is on the first of the month. After 30 seconds the lock fell off, and B took it, quite correctly. And A didn’t notice anything and went on. Nobody made a mistake, and both ran.</p><p><b>“Then let’s make it ten minutes.”</b> Then it takes eleven one day. “Then A renews it every ten seconds.” Better. But if A’s frozen for 40 seconds, it renews nothing, wakes up, and sends. Between “I’ve got the lock” and “I’m sending” there’s always a gap, and you can’t close it with a clock.</p><p><b>So the lock only saves work.</b> It makes it rare for two to do the same thing. What’s right has to be decided at the place where it happens: for each invoice, a line in the database, unique.</p>${c(`INSERT INTO sent (invoice_id, kind)
VALUES ($1, 'mail') ON CONFLICT DO NOTHING;
-- 1 row? send.  0? somebody's got it already`)}<p><b>But if it dies between the line and the mail?</b> Then one’s missing. So give it a state, <code>sending</code> and <code>sent</code>. Whatever’s been on “sending” for more than ten minutes is looked at by a person, or it’s sent again with the same number, if the mail service knows such numbers. You can’t have both completely. Which would you rather have, two or none? For an invoice, ask bookkeeping.</p><p><b>Where the other side is a store of your own,</b> there’s the number that goes up. A has 33, B has 34. If A comes along late with its 33, it’s turned away.</p><p><b>To bookkeeping:</b> “The lock was like a sign on the door, ‘occupied’, that falls off after half a minute. Now each invoice has a stamp.”</p>` }
});
}
