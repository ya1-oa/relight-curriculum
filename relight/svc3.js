// Part 7, rewritten from the first line to the last (CP-0045): C3 queues, C4 a network, Z1 system design.
{
const { more, a, run, ask, tryit, talk, work, tb } = GROW, sh = t => `<pre>\n${t}\n</pre>`, eq = t => `<div class="scroll eq"><span>${t}</span></div>`;

/* ---------- C3 ---------- */
Object.assign(window.RES.C3, {
why: `A customer orders something, and your service has to send a mail, make an invoice and tell the warehouse. If the customer waits for all of it, the page is slow. So you write a note, “do this later”, and answer at once. The notes go into a queue, and another program works through them. This is simple until something crashes: then a mail is sent twice, or never. The first half of the module says what a queue such as Kafka promises, after its own documents. The second half builds the tools that make a thing happen exactly once: MIT’s 6.033, lectures 14 to 19.`,
lesson: `
<h3>1. Two ways to hand over work</h3>
<p>There are two kinds of queues, and people often confuse them.</p>
<p><b>A task queue</b> is like slips of paper on a nail. A worker takes one, does the job, and throws the slip away. Each job is done by one worker.</p>
<p><b>A log</b>, as in Kafka, is like a diary. Entries are written at the end, and <b>stay</b>, whether anybody has read them or not. Every reader has a bookmark, the <b>offset</b>: “I have got to entry 512”. So the mail program and the invoice program can both read everything, each at its own speed. And if you find a mistake in the invoice program, repair it, put its bookmark back, and let it read last week again.</p>
<p>So that several machines can share the work, Kafka divides a diary into several, called <b>partitions</b>. Which entry goes where? The <b>key</b> of the entry decides, for example the customer’s number:</p>
${run('Entries of one customer stay in order. What about entries of different customers?', `
import zlib
parts = {0: [], 1: [], 2: []}
def send(key, text):
    p = zlib.crc32(key.encode()) % 3
    parts[p].append(f'{key}:{text}')

for key, text in [('ana', 'order'),
        ('ben', 'order'), ('ana', 'pay'),
        ('eva', 'order'), ('ben', 'cancel'),
        ('ana', 'ship')]:
    send(key, text)
for p, entries in parts.items():
    print(p, entries)
`)}
<p>Within a partition the order is kept. <b>Between</b> partitions nobody promises anything. So choose the key such that everything which must stay in order has the same one.</p>
<p>Several workers form a <b>group</b>. Each partition is read by one of them. With 6 partitions at most 6 can work, and a seventh does nothing. When one comes or goes, the partitions are divided anew. Work that was half done may then be done again by somebody else.</p>
<p>(Newer versions of Kafka also have <b>share groups</b>, which work like the slips on the nail. They are good when the order doesn’t matter.)</p>
${tryit('All orders have the key “order”. What happens?', 'All land in the same partition. So one worker has to do everything, and the others have nothing to do. A key should be spread: the customer, or the order number.')}

<h3>2. At most once, at least once, and the crash in between</h3>
<p>A worker does two things with each entry: the work itself, and moving its bookmark. Between the two it can crash. (In the first stage of the project you see it.)</p>
${tb(['Order', 'After a crash in between', 'Name'], ['first the bookmark, then the work', 'the work is <b>never</b> done', 'at most once'], ['first the work, then the bookmark', 'the work is done <b>twice</b>', 'at least once'])}
<p>Is there a cleverer order? No. As long as these are two separate steps, there is a gap between them. The way out is to make them <b>one</b> step. If the result of the work goes into a database, write the number of the entry into the same database, in the same transaction (B3):</p>
${run('The same payment is delivered three times. What is the balance?', `
class DB:
    def __init__(self):
        self.balance, self.done = 0, set()
    def apply(self, id, amount):
        # one transaction: all or nothing
        if id in self.done: return 'known'
        self.balance += amount
        self.done.add(id)
        return 'booked'

db = DB()
for id, amount in [(1, 50), (2, 20),
                   (1, 50), (1, 50)]:
    print(id, db.apply(id, amount))
print('balance', db.balance)
`)}
<p>The entry is <b>delivered</b> several times, and its <b>effect</b> happens once. This is what people mean by “exactly once”. It is never a property of the queue alone. Your work has to help.</p>
<p><b>The same gap on the other side.</b> Your service stores an order and then sends an entry to the queue. If it crashes between the two, there is an order that nobody ever hears of. The remedy is a table called <b>outbox</b>. In the same transaction in which you store the order, you also write “to be sent” into it. Another program reads this table and sends, at least once.</p>
${tryit('The work is: send an email. A mail server has no transaction with your database. What do you do?', 'Exactly once is not possible here. Decide which mistake is better. Usually: note “I am going to send mail 17”, send, note “sent”. After a crash in between, a human or a rule decides. Some services accept a key, and recognise the second attempt.')}

<h3>3. A record that can never succeed</h3>
<p>Entry 513 is broken. The program tries, fails, tries again, fails. Entries 514 to 10,000 are waiting behind it. One bad entry has stopped everything. It is called a <b>poison message</b>.</p>
<p>So decide beforehand how many attempts an entry gets. After that, write it with its error into another place, the <b>dead letters</b>, move the bookmark, and go on.</p>
${run('Entry 3 is broken. Who else must wait?', `
entries = [(1, 'ana', 'open'),
           (2, 'ben', 'open'),
           (3, 'ana', '???'),
           (4, 'ben', 'pay'),
           (5, 'ana', 'close')]
dead, held, done = [], set(), []
for n, key, what in entries:
    if key in held:
        dead.append((n, 'waits for '
                        'an earlier one'))
        continue
    if what == '???':      # 3 attempts
        dead.append((n, 'broken'))
        held.add(key)
        continue
    done.append(n)
print('done:', done)
print('dead:', dead)
`)}
<p>Entry 5 belongs to the same customer as the broken one. If you carry it out, the account is closed although step 3 is missing. So where the order matters, hold back the later ones with the same key. The others go on.</p>
<p>And somebody has to <b>look</b> at the dead letters. An alarm when there are more than usual is a part of the system. Otherwise you have only built a more comfortable way to lose data.</p>
${tryit('An entry fails because the database is just being restarted. Should it go to the dead letters?', 'No. That is a passing error, and concerns all entries. Wait, longer each time, and try again. Dead letters are for errors that belong to the entry itself.')}

<h3>4. Lag, and what it hides</h3>
<p>How far behind is a worker? The newest entry minus the bookmark is the <b>lag</b>. A lag of 1,000: is that much? It depends on how quickly the work goes:</p>
${run('The same lag. How long does the last one wait?', `
def wait(lag, per_second):
    s = lag / per_second
    return f'{s:.0f} s' if s < 100 \\
        else f'{s / 3600:.1f} hours'
print('500 a second :', wait(1000, 500))
print('1 in a minute:', wait(1000, 1/60))
lag = 0
for hour in range(1, 4):
    lag += (600 - 500) * 3600
    print(f'600 come, 500 go, {hour} h:',
          lag)
`)}
<p>So also watch the <b>age</b> of the oldest entry that isn’t done yet. That is the number that customers feel. And if more comes than goes, no queue is large enough. It only delays the moment at which you notice.</p>
${tryit('The lag is 0 and has been for hours. All well?', 'Perhaps. Or nothing is coming in any more, because the program that sends has crashed. So also watch how many entries arrive per minute.')}

<h3>5. Atomicity: all of it or none of it</h3>
<p>Now the tools underneath. Lecture 15 begins with a bank: take 50 from Ana, crash. The 50 are gone. A group of steps should happen <b>completely or not at all</b>. This is called <b>atomic</b>. How do you build it on a disk that can stop at any moment?</p>
<p><b>First idea: a new copy.</b> Write the whole new state into another file, and rename it at the end. You know this trick (N4). It is right, but for changing 8 bytes you copy a gigabyte.</p>
<p><b>Second idea: a log.</b> Write only what changes, always at the end: “transaction 7: Ana from 100 to 50”. And when all is written: “transaction 7: <b>commit</b>”. This one line decides. Without it, the transaction never happened.</p>
<p>The lecture then makes it fast in three steps, and each causes a new problem:</p>
${tb(['Improvement', 'New problem after a crash', 'Remedy'], ['also keep the values in a table, so that reading is quick', 'the table contains values without a commit', '<b>undo:</b> go through the log from the end, and put the old values back'], ['keep the table in memory, so that writing is quick', 'values <b>with</b> a commit never reached the disk', '<b>redo:</b> go through it from the beginning, and write the new values again'], ['', 'the log gets longer and longer', '<b>checkpoint:</b> save the table, and cut off the old part of the log'])}
<p>One rule holds all of it together: <b>the log first, and the table afterwards.</b> Otherwise there would be a value in the table of which the log knows nothing, and nobody could take it back. This is called <b>write-ahead</b>.</p>
${run('What stood in the table when the power failed, and what is right?', `
log = [(1, 'ana', 100, 50),
       (1, 'ben', 0, 50), (1, 'commit'),
       (2, 'ana', 50, 10)]      # no commit
table = {'ana': 10, 'ben': 0}   # on disk
print('found   ', table)

done = {e[0] for e in log
        if e[1] == 'commit'}
for e in reversed(log):         # undo
    if len(e) == 4 and e[0] not in done:
        table[e[1]] = e[2]
print('undo    ', table)
for e in log:                   # redo
    if len(e) == 4 and e[0] in done:
        table[e[1]] = e[3]
print('redo    ', table)
`)}
<p>Transaction 1 was finished: Ben’s 50 were still missing in the table, and redo has brought them. Transaction 2 wasn’t: undo has taken it back. In the lab you write both, and cut the log.</p>
${tryit('The power fails a second time, during the repair. Is that bad?', 'No. Undo and redo write fixed values (“Ana is 50”), and not changes (“subtract 40”). So one can do them again from the beginning. They are idempotent.')}

<h3>6. Isolation: as if one at a time</h3>
<p>Two transactions at the same time must not spoil each other. The goal, as in B3: the result should be as if they had run one after the other. How do you find out if a mixed order was good?</p>
<p>Two steps are in <b>conflict</b> if they belong to different transactions, touch the same thing, and at least one of them writes. For each conflict draw an arrow from the earlier one’s transaction to the later one’s. <b>If the arrows form a circle, no order explains the result. If there is none, all is well.</b></p>
${run('Which of the two mixtures has a circle?', `
def arrows(steps):
    out = set()
    for i, (t, op, x) in enumerate(steps):
        for u, op2, y in steps[i + 1:]:
            if t != u and x == y \\
                    and 'w' in (op, op2):
                out.add((t, u))
    return sorted(out)

good = [(1,'r','x'), (1,'w','x'),
        (2,'r','x'), (2,'w','x'),
        (1,'r','y'), (1,'w','y'),
        (2,'r','y'), (2,'w','y')]
bad  = [(1,'r','x'), (2,'r','x'),
        (1,'w','x'), (2,'w','x')]
print(arrows(good))
print(arrows(bad))
`)}
<p>In the second, both have read x before anybody wrote it. One of the two changes gets lost. The arrows go in both directions: a circle.</p>
<p>Nobody wants to check that afterwards. So there is a rule that never lets a circle arise, <b>two-phase locking</b>: take a lock before each access, and after you have given back the first one, take no more. The lecture proves it by contradiction. In a circle, some transaction would have to take a lock after giving one back. In practice one keeps all locks until the end. If two wait for each other, one is stopped, and since it is atomic, that does no harm.</p>
${tryit('Two transactions only read x and y, in different orders. Is there a conflict?', 'No, at least one must write. So several readers may share a lock.')}

<h3>7. Atomic across machines: two-phase commit</h3>
<p>Ana’s account is on one server, and Ben’s on another. Each can do its own part atomically. But what if one says yes, and the other has crashed?</p>
<p>You need a <b>coordinator</b> and two rounds, as at a wedding:</p>
<ol><li>He asks everybody: “<b>can</b> you?” Whoever says yes has written everything to his disk, and has <b>promised</b> to be able to do it at any time, even after a crash.</li><li>If <b>all</b> have said yes, he writes “commit” into his own log. This is the moment of the decision. Then he tells everybody. If one says no or doesn’t answer, he decides “stop”.</li></ol>
${run('Who decides what, if somebody fails? Read the last case closely.', `
def run_it(answers, coordinator_dies):
    print('answers', answers)
    if not all(a == 'yes' for a in answers):
        return 'stop, all undo'
    prepared = 'both prepared, locks held'
    if coordinator_dies == 'before':
        return prepared + ', WAITING'
    if coordinator_dies == 'after':
        return ('waiting, until he is back '
                'and reads COMMIT in his log')
    return 'commit'

print(run_it(['yes', 'yes'], None))
print(run_it(['yes', 'no'], None))
print(run_it(['yes', None], None))
print(run_it(['yes', 'yes'], 'before'))
print(run_it(['yes', 'yes'], 'after'))
`)}
<p>Look at the fourth. A server has said yes, and the coordinator is gone. May it go back? No, perhaps “commit” was already decided. May it go on? No, perhaps not. It has to <b>wait</b>, and keep its locks. Everybody who wants this account waits too.</p>
<p>That is the price of two-phase commit. So between services one usually takes another way: each does its own part, writes to the outbox, and the next one does its part later (section 2). If something fails, it is set right again by an opposite booking (the saga from B3).</p>
${tryit('A server crashes after it has said yes. What must it do when it is back?', 'Look into its log. There stands “prepared”. So it has to take its locks again, and ask the coordinator what was decided. It may not simply forget.')}

<h3>8. Replication, and what it can’t do alone</h3>
<p>A disk lives for about 700,000 hours according to its maker. That is 80 years. So why care? Because you have a thousand of them. Then one fails about every month.</p>
<p>Two of everything helps, but costs twice as much. There is something cheaper, and it is a beautiful idea:</p>
${run('Disk b is broken. Can its content be found again?', `
a = b'lamp'; b = b'rain'; c = b'fog!'
def xor(*blocks):
    out = bytes(len(blocks[0]))
    for x in blocks:
        out = bytes(p ^ q
                    for p, q in zip(out, x))
    return out
parity = xor(a, b, c)
print('parity:', parity.hex())
print('b again:', xor(a, c, parity))
`)}
<p>One additional disk is enough for any number of others, as long as only <b>one</b> fails at a time. This is called <b>parity</b>. The variants have the name RAID: number 1 has two of everything, number 4 one disk only for parity, which has to work at every write, and number 5 spreads the parity over all.</p>
<p><b>Copying whole servers</b> is harder. A main server puts all changes in order and passes them on to a second one. It says “done” only when both have them. But if the line between the two is cut, each may think that the other is dead. Then there are two main servers, and two truths. The lecture’s answer: a third one, the <b>view server</b>, which alone decides who the main one is. R4 goes on from there.</p>
${tryit('Is RAID a backup?', 'No. It helps if a disk breaks. If somebody deletes a file, it is deleted on all disks at once. See C5.')}

<h3>9. The lab</h3>
<p>txlab has three parts. First the log: reading, undo and redo, and cutting. Then the arrows, an order that explains a mixture, and a checker for two-phase locking. Then two-phase commit, on a network that loses messages, repeats them and changes their order, while any of the machines may crash. The checker reads every message. So a “commit” that is sent before it stands in the log is found, even if all goes well in the end.</p>
${more(`${a('https://kafka.apache.org/documentation/#design', 'Kafka’s design')}, written by its developers, with a section on exactly the question of section 2.`)}

${work([
 '<b>Kill it.</b> In your project, stop the worker with <code>kill -9</code> 50 times at random moments. How many jobs were begun twice? How many had an effect twice?',
 '<b>Poison it.</b> Put a broken job between 100 good ones. What does your queue do before and after you have dead letters?',
 '<b>Too slow.</b> Let 10 jobs arrive in a second, and 8 be done. Draw the lag for ten minutes. What would your alarm say, and when?',
 '<b>Lose a disk.</b> Extend the program of section 8 to five disks, and try what happens if two fail.'], [
 'For three jobs in an app that you use: which mistake is worse, twice or never? How could each be made harmless?',
 'Write the log of a transfer with a crash at every place, and the result of the repair for each.',
 'Play two-phase commit with three people and slips of paper. Let the coordinator leave the room.'])}
${talk(
 ask('What does “exactly once” mean, and is it possible?', 'A queue can deliver at most once or at least once, because the work and the note that it is done are two steps, and a crash can fall between them. What I can reach is that the <b>effect</b> happens once: at least once delivered, and the work recognises repetitions, for example by storing the number of the message in the same transaction as the result. With effects outside of my database, such as a mail, I need a key that the other side knows.', 'Where do you store the numbers, and for how long?'),
 ask('When would you use Kafka, and when a simple queue?', 'A simple queue for jobs that are done once by one worker: mails, thumbnails. For the beginning, a table in the database is often enough. Kafka if several programs should read the same stream, if I want to read it again later, or if there is very much data with an order for each key. The price is more to run, and one has to think about partitions.', 'How do you choose the key? How many partitions?'),
 ask('An order needs changes in three services. How do you keep them consistent?', 'I avoid two-phase commit between services, because all wait if the coordinator fails. Each service does its part in its own transaction and writes an event to its outbox. The next one reacts to that. If a step fails, the earlier ones are undone by opposite actions. So for a while the states differ, and the user sees “in progress”. Every step has to be safe to repeat.', 'What does the customer see in the meantime? What if undoing fails too?'))}
`});

/* ---------- C4 ---------- */
Object.assign(window.RES.C4, {
why: `Two programs talk to each other over a network. It is slower than you think, it loses things, and it is shared with everybody else. The first half of this module is for the programmer: how to find messages in a stream, what to do with a sender that is too fast, and why the average says nothing. The second half goes into the network itself, after MIT’s 6.033, lectures 8 to 13: how a packet finds its way, and how millions of senders share the lines without anybody giving orders. You build all of it in a simulator.`,
lesson: `
<h3>1. Finding messages in a byte stream</h3>
<p>Your program sends “hello” and then “world”. The other side reads once. What does it get? Perhaps <code>hello</code>. Perhaps <code>helloworld</code>. Perhaps <code>hel</code>. The most common connection, <b>TCP</b>, carries a row of bytes in the right order. It doesn’t know that you have called “send” twice.</p>
<p>On your own machine it nearly always looks as if each send arrived as one piece. So this mistake survives every test at home, and appears at the first customer with a slow line.</p>
<p>You have to mark the borders yourself. There are two ways: a <b>sign at the end</b>, such as an empty line, which must not occur in the message itself; or a <b>length in front</b>.</p>
${run('The bytes arrive in pieces of 7. Does the reader find both messages?', `
def pack(msg):
    return len(msg).to_bytes(4, 'big') + msg

class Reader:
    LIMIT = 1000
    def __init__(self): self.buf = b''
    def feed(self, data):
        self.buf += data
        out = []
        while len(self.buf) >= 4:
            n = int.from_bytes(self.buf[:4],
                               'big')
            if n > self.LIMIT:
                raise ValueError('too long')
            if len(self.buf) < 4 + n: break
            out.append(self.buf[4:4 + n])
            self.buf = self.buf[4 + n:]
        return out

data = pack(b'hello') + pack(b'world!')
r = Reader()
for i in range(0, len(data), 7):
    piece = data[i:i + 7]
    print(piece, '->', r.feed(piece))
`)}
<p>Two details decide if it is good. The <code>while</code>: one piece may contain several messages. And the <b>limit</b>: four bytes can say “4 billion bytes follow”. If you reserve the memory for that before checking, a stranger has stopped your program with four bytes.</p>
${tryit('What if a message has the length 0? And if the connection ends in the middle of one?', 'Length 0 is an empty message, and allowed. If the connection ends with something left in the buffer, the last message is incomplete. That is an error, and must not be silently ignored.')}

<h3>2. When late is worse than lost</h3>
<p>If a packet is lost, TCP sends it again. Until it arrives, everything behind it has to wait, even if it is already there. For a file this is right. For a game it is wrong.</p>
<p>A game sends 20 times a second where the player stands. One message is lost. With TCP everybody waits, for at least one trip there and back, for example 80 ms, for a position that is <b>already out of date</b>. With <b>UDP</b> a new one comes after 50 ms, and the lost one doesn’t matter.</p>
${tb(['', 'TCP', 'UDP'], ['what you get', 'a row of bytes, complete and in order', 'single packets, each whole or not at all'], ['if something is lost', 'it waits and sends again', 'nothing, you notice it yourself'], ['if the receiver is slow', 'the sender is slowed down', 'packets are lost'], ['good for', 'pages, files, mail', 'games, calls, DNS (N9)'])}
<p>And what if one message <b>must</b> arrive in a game, such as “you have won”? Then number it, let the other side confirm it, and send it again if nothing comes. You build in a small piece of TCP where you need it.</p>
${tryit('A video call: TCP or UDP? And a film from a streaming service?', 'The call: UDP. A tenth of a second of missing picture is better than a delay. The film: usually TCP, because there is a store of several seconds, and a repeated packet arrives in time.')}

<h3>3. Slowing the sender down</h3>
<p>1,200 messages come in a second, and you manage 1,000. The other 200 wait in a list. It sounds harmless:</p>
${run('Each message has 1 KB. When are 2 GB of memory full?', `
waiting = 0
for second in range(1, 100000):
    waiting += 1200 - 1000
    if waiting * 1000 > 2e9:
        print('full after',
              round(second / 3600, 1),
              'hours')
        break
print('the last one waits',
      round(waiting / 1000 / 60),
      'minutes')
`)}
<p>After a few hours your program dies. Long before that it is useless, because every answer comes much too late. So there must be a way to say <b>“slower, please”</b> backwards. This is called <b>backpressure</b>. TCP has it built in: the receiver says how much room he has left, and the sender stops when it is used up.</p>
<p>In your own program use a queue with a <b>limit</b>. If it is full, whoever wants to add something has to wait. In Python’s asyncio, <code>await writer.drain()</code> does this for a connection. If you leave it out, the memory grows without a sound.</p>
<p>If waiting isn’t possible, there are two other honest ways: throw something away, or refuse at once with “429” or “503”. What isn’t a way is a queue without a limit. That is also a decision, only one that nobody has made.</p>
${tryit('A queue has room for 10,000 jobs, and you do 100 in a second. Is that a good size, if users wait for the answer?', 'No. The last one waits 100 seconds, and the user has long gone. Take as many as you can do in the time that somebody is willing to wait: for 2 seconds, 200.')}

<h3>4. One thread each, or one for all</h3>
<p>A server has 10,000 customers at the same time. Most of them do nothing at the moment.</p>
<ul><li><b>One thread for each.</b> A thread is a line of work of its own (P2). The program is easy to write, from top to bottom. But each thread needs memory of its own, and the system has to change between them.</li><li><b>One loop for all.</b> A single thread asks the system: “who has something for me?”, does a little, and goes on. Ten thousand sleeping customers cost nearly nothing. The price: if one task computes for a second, <b>all</b> others wait.</li></ul>
<p>So ask what your program does. Mostly <b>waiting</b>, for the network or a database: a loop. Mostly <b>computing</b>: as many threads or processes as there are cores, and no more.</p>
${tryit('A service makes thumbnails from photos, 200 ms of computing for each. Which way?', 'Computing, so processes, one for each core. If the loop did it, the whole service would stand still for 200 ms at each photo. Often one combines: a loop takes the requests and hands the photos over to the processes.')}

<h3>5. Percentiles</h3>
<p>“On average, our service answers in 30 ms.” That sounds good. Look at the numbers behind it:</p>
${run('99 answers take 10 ms, one takes 2,000. What does each number say?', `
import math
times = [10] * 99 + [2000]
def pct(p):
    s = sorted(times)
    return s[math.ceil(p * len(s) / 100)
             - 1]
print('average', sum(times) / 100)
print('p50', pct(50), ' p99', pct(99),
      ' max', max(times))
times += [2000]
print('with one more slow one:')
print('p50', pct(50), ' p99', pct(99))
one = .01
for calls in (1, 20, 100):
    print(calls, 'calls, slow page:',
          f'{1 - (1 - one)**calls:.0%}')
`)}
<p>No request took 30 ms. The average describes nobody. Better are <b>percentiles</b>. The 99th, p99, is the time that 99 of 100 answers stay below. It is computed by sorting, and taking the one at position p · n / 100, rounded up.</p>
<p>Why care about the slowest one in a hundred? Because a page asks many services. If each is slow in 1 of 100 cases and a page needs 20 of them, then 18% of all <b>pages</b> are slow. The rare case is a daily one.</p>
<p><b>Percentiles can’t be averaged.</b> Two servers have a p99 of 100 and 300 ms. Together it isn’t 200. You need the times themselves, or counts: how many below 10 ms, how many below 50, and so on. Counts can be added. That is why monitoring programs store such a <b>histogram</b>. It is only as exact as its steps.</p>
${tryit('With 50 measurements, which one is the p99?', 'Position 99 · 50 / 100 = 49.5, rounded up 50: the largest. With so few numbers, the p99 is just the maximum. For a useful one, you need many hundreds.')}

<h3>6. Following one request through many services</h3>
<p>A page is slow. Behind it stand seven services on twenty machines, and each writes its own log. Which lines belong to <b>this</b> page?</p>
<p>Give every request a long random number at the entrance, and pass it on to everybody who is asked because of it. Each writes it into every line of its log. Now one search finds everything. This is called <b>tracing</b>. Every piece of work also gets a number of its own, and the number of the one that has called it. So one gets a tree with times: a <b>trace</b>, made of <b>spans</b>.</p>
${run('Where does the time go? Read the tree.', `
spans = [('page', None, 0, 300),
         ('login', 'page', 5, 25),
         ('cart', 'page', 30, 290),
         ('prices', 'cart', 35, 60),
         ('stock', 'cart', 65, 280)]
def show(parent, depth=0):
    for name, p, start, end in spans:
        if p == parent:
            bar = ' ' * (start // 15) \\
                + '#' * ((end - start) // 15)
            print(('  ' * depth
                   + name).ljust(11), bar)
            show(name, depth + 1)
show(None)
`)}
<p>One look: stock is the problem. For passing it on there is a standard field, <code>traceparent</code>. It looks like this: <code>00-</code>, 32 digits for the whole request, 16 for the caller’s piece of work, and two for settings. If a damaged one arrives, begin a new trace, and don’t pass the damage on.</p>
${tryit('Each service makes up a new number, if none comes along. At which place must that not happen by mistake?', 'In the middle of the chain. If a service forgets to pass the number on, the tree is torn in two at this place, and everything behind it looks like a request of its own.')}

<h3>7. Routing: how a switch learns where to send</h3>
<p>Now into the network. It consists of many small machines, the <b>switches</b> (or routers), connected by lines. A packet arrives, and the switch has to decide: which line? For that it has a table: “for this goal, that way”. Who writes the table? Nobody. The switches find it out among themselves. There are two ways.</p>
<p><b>Everybody knows the whole map.</b> Each switch tells <b>all</b> others who its neighbours are. Then everybody has the whole map, and computes the shortest ways himself, with Dijkstra’s method from F4. This is called <b>link state</b>. It is robust, but with very many switches the messages become too many.</p>
<p><b>Everybody asks only his neighbours.</b> Each tells its neighbours: “I can reach these goals, at this cost”. You take the cheapest offer, add the way to the neighbour, and pass it on. Nobody knows the map. This is called <b>distance vector</b>. It is simple, but look what happens when a line breaks:</p>
${run('A – B – C in a row. The line B–C breaks. Follow the costs to C.', `
# A reaches C through B at cost 2
cost = {'A': 2, 'B': 1}
print('before:', cost)
cost['B'] = 99          # line broken
for round_ in range(1, 6):
    # B hears "A reaches C at cost ..."
    cost['B'] = min(99, cost['A'] + 1)
    cost['A'] = min(99, cost['B'] + 1)
    print('round', round_, cost)
print('split horizon: A tells B nothing')
print('about a way that goes through B')
`)}
<p>B believes A’s offer, and doesn’t know that A’s way goes <b>through B itself</b>. The two talk each other up, higher and higher. This is called <b>counting to infinity</b>. The simple remedy is <b>split horizon</b>: never offer somebody a way that you have from him. It helps here. In a circle of four switches, with one lost message, it can happen all the same, as the lecture shows.</p>
${tryit('Which of the two needs more memory, and which notices a broken line faster?', 'Link state needs the whole map in every switch. It also learns faster, because the news goes directly to all. With distance vector it goes from neighbour to neighbour, and may be wrong for a while.')}

<h3>8. Routing at Internet scale</h3>
<p>For the whole Internet neither is enough. Lecture 10 names three tricks:</p>
<ul><li><b>Pass on the whole way,</b> and not only its cost. If you find yourself in it, it is a circle, so don’t take it.</li><li><b>Two levels.</b> The Internet consists of large networks, each belonging to one organisation. First decide which network, and then the way within it.</li><li><b>Addresses in blocks.</b> “All addresses that begin with 18.0.0 are here” is one line, and not 256.</li></ul>
<p>Between the large networks the language is <b>BGP</b>. And here something surprising happens: the <b>shortest</b> way often doesn’t win, but the cheapest in money. These networks are companies. A <b>customer</b> pays its <b>provider</b>. Two equal ones agree to carry each other’s traffic for free, as <b>peers</b>. So everybody prefers a way through a customer (earns money), then through a peer (free), and at last through a provider (costs money). And he tells his peers only about his own customers. Why should he carry strangers for free?</p>
${tryit('You have two ways to a goal: through a customer with 5 stations, and through a provider with 2. Which one will your network take?', 'The one through the customer. He pays you. The length only decides between ways of the same kind.')}

<h3>9. Reliable transport and the window</h3>
<p>The network loses packets, sends some twice, and changes their order. How does TCP make a perfect row of bytes from this? Number the packets. The receiver confirms what he has. What isn’t confirmed within a certain time is sent again.</p>
<p>If you wait for the confirmation after <b>each</b> packet, it is right and very slow. From Los Angeles to London and back takes 140 ms, so you would send seven packets in a second. So send several before the first confirmation comes. How many may be on the way at once is the <b>window</b>, W.</p>
${run('A line with 10 million bits per second, 80 ms there and back. How large must the window be?', `
rate, trip = 10_000_000, 0.080
packet = 1250 * 8            # bits
need = rate * trip / packet
print('needed:', need, 'packets')
for W in (1, 20, 80, 160):
    speed = min(rate, W * packet / trip)
    print(f'W = {W:3}:',
          f'{speed / 1e6:5.2f} million bits')
`)}
<p>Speed times round trip is what <b>fits into the line</b>. With a smaller window it stands partly empty. With a larger one nothing gets faster. The surplus packets just wait in a queue somewhere.</p>
<p>This explains a riddle: you have an expensive, fast line, and a file from the other side of the world still comes slowly. The window is too small for the distance.</p>
${tryit('Your line becomes ten times as fast, and the window stays at 20 packets. How much faster is a download with an 80 ms trip?', 'Not at all. It is still 20 packets in 80 ms, 2.5 million bits per second.')}

<h3>10. Congestion control: AIMD</h3>
<p>How large should the window be, if you share the line with others? You don’t know how many they are, and it changes all the time. Nobody tells you. So every sender tries it out, by a rule with two halves:</p>
<ul><li>All goes well: one packet <b>more</b> in each round.</li><li>A packet is lost: <b>halve</b> the window.</li></ul>
<p>This is called <b>AIMD</b>: additive increase, multiplicative decrease. The surprising thing: if everybody does it, the line gets full <b>and</b> it is shared fairly, although nobody knows about the others:</p>
${run('One begins with 40 packets, and the other with 2. What happens to the difference?', `
a, b, room = 40, 2, 50
for step in range(1, 121):
    if a + b > room:      # both lose one
        a, b = a / 2, b / 2
    else:
        a, b = a + 1, b + 1
    if step in (1, 5, 6, 20, 40, 80, 120):
        print(f'{step:3}  a {a:5.1f}',
              f' b {b:5.1f}',
              f' apart {a - b:5.1f}')
`)}
<p>Why? Adding 1 to both doesn’t change the difference. Halving both <b>halves</b> it too. So with each loss, they come closer. If one <b>subtracted</b> a fixed number in place of halving, the difference would stay for ever.</p>
<p>TCP has two additions. At the beginning it <b>doubles</b> the window in every round, until it comes near the limit. This is called <b>slow start</b>, because one begins with a single packet. And it often notices a loss before the time is over: if the receiver confirms the same number three times more, one is missing, and it is sent again at once. If really nothing comes any more, the window falls back to 1.</p>
${tryit('A program opens 10 connections at once for one download, and another only one. How is the line shared?', 'By connections: ten elevenths and one eleventh. The fairness holds between connections, and not between people.')}

<h3>11. Inside the switch</h3>
<p>All this time the senders notice a problem only when a queue is full and packets are thrown away. Can the switch in the middle do more?</p>
<ul><li><b>Only when full</b> (drop-tail): simple. But the queue is always nearly full, so everything takes longer. And when it overflows, many senders lose something at the same moment, and all slow down in step.</li><li><b>Early</b> (RED): as the average queue gets longer, throw away single packets by chance, more and more. So senders slow down one after the other, and before it is full.</li><li><b>Mark in place of throwing away</b> (ECN): the packet gets a note “it is getting crowded”.</li></ul>
<p>And if there are several queues, who is next? If calls always go first, the others may starve. If everybody takes turns with one <b>packet</b>, those with large packets get more. A good solution is <b>deficit round robin</b>: everybody gets a credit of bytes in every round, saves what is left over, and may send as long as it lasts:</p>
${run('One sends packets of 1,500 bytes, and the other of 300. How many bytes does each get?', `
size = {'big': 1500, 'small': 300}
credit = {'big': 0, 'small': 0}
sent = {'big': 0, 'small': 0}
for round_ in range(100):
    for q in size:
        credit[q] += 500
        while credit[q] >= size[q]:
            credit[q] -= size[q]
            sent[q] += size[q]
print('deficit   ', sent)
print('by packets', {q: 100 * s
      for q, s in size.items()})
`)}
${tryit('Why is a very long queue in your router at home bad, although less gets lost?', 'Each packet has to wait behind all others. During a large upload, a call or a game then has a delay of a second. Losing a few packets early would be better.')}

<h3>12. Working around the architecture</h3>
<p>The Internet was made for “one machine asks another”. Some applications need more, and build it themselves. Lecture 13 has three examples:</p>
<ul><li><b>BitTorrent:</b> whoever loads a file also gives parts of it to others. So a popular file gets faster, and not slower. A list says who has which part. Because the machine with the list could fail, the list itself is now distributed over all.</li><li><b>Internet telephony:</b> your computer at home has an address that is valid only at home. Nobody can call it from outside. So both sides connect to a third one with a public address, which passes everything on.</li><li><b>CDNs</b> put copies of pages and films onto machines near the users. That shortens the trip, and by section 9 it is exactly what counts.</li></ul>
${tryit('Why does a page from a server in your own city open faster, even if your line isn’t faster?', 'Each question and answer needs a trip there and back. Opening a connection and a page takes several of them. 5 ms in place of 150 ms, five times, is 0.7 seconds.')}

<h3>13. The lab</h3>
<p>netlab builds the mechanisms of the lectures in a simulator: both ways of routing, a sender with a window that sends again, AIMD against others on the same line, and the three ways of the switch. The checker measures what the lectures claim: that the routes are right again after a failure, that without split horizon they count to infinity, and that two senders share a line nearly equally.</p>
${more(`${a('https://hpbn.co/', 'High Performance Browser Networking')}, a free book. Its first four chapters fit this module exactly.`)}

${work([
 '<b>See the way.</b> <code>traceroute example.com</code> shows the stations and their times. Where does it jump, and why there?',
 '<b>Feel the distance.</b> <code>ping</code> a server on your continent and one on another. Compute the largest speed with a window of 64 KB for each.',
 '<b>Fill your line.</b> Start a large upload, and measure ping at the same time. How long is the queue in your router?',
 '<b>Unfair.</b> In the program of section 10, let a subtract 10 in place of halving. Who wins?'], [
 'Sort the calls of a page that you use into “must be complete” and “late is worse than lost”.',
 'Draw a network with five switches, and compute the table of one of them by hand, in both ways.',
 'Explain to a friend why the average waiting time of a doctor says little.'])}
${talk(
 ask('What is the difference between TCP and UDP?', 'TCP gives me a complete row of bytes in order. It sends lost packets again, and slows the sender down if the receiver or the network can’t follow. UDP sends single packets, and doesn’t care. I take TCP nearly always. UDP when an old packet is worthless, as in games and calls, or for a single short question as in DNS. And TCP has no messages: I have to mark the borders myself.', 'What happens to a game if one TCP packet is lost?'),
 ask('Your service gets slow under load. What do you look at?', 'At p99 and not at the average, and separately for each step, with a trace. Usually a queue is growing somewhere: for threads, connections or a lock. If more arrives than is done, I limit the queue and refuse early, because a late answer is worth nothing. Then I find the step that is full, and make that one faster or give it more machines.', 'Why does it get slow so suddenly at about 80%? (F2b: 1 / (1 − load).)'),
 ask('How does TCP decide how fast to send?', 'It has a window: so many bytes may be on the way without confirmation. As long as nothing is lost, it grows by a packet in each round. At a loss it is halved. So all connections find a fair share by themselves. At the start it doubles in every round. The speed is at most the window divided by the round trip, so distance counts as much as the line.', 'What is bufferbloat? Why do newer methods look at delay and not only at loss?'))}
`});

/* ---------- Z1 ---------- */
Object.assign(window.RES.Z1, {
why: `“Design a service that shortens links.” You have 45 minutes, a board, and somebody who watches you think. This is the interview on system design, and it is also what you do at work, only with more time. There is no single right answer. What counts is the way: ask, compute, begin simply, find the weak point, and give reasons. This module teaches that way, and practises it with MIT’s 6.033, in which students design a complete system over a term, with hard numbers and a published rubric.`,
lesson: `
<h3>1. An order to work in</h3>
<p>The most common mistake is to begin to draw at once: a cache here, a queue there. Then somebody asks “why?”, and there is no answer. Work in this order. It fits on one board:</p>
<ol><li><b>What should it do, and how well?</b> List the operations. Then ask: how many users? How quick? What may be lost? What may be a little old? If nobody knows, assume something, and <b>say so</b>.</li><li><b>What follows from the numbers?</b> Requests per second, storage, traffic. Before you draw anything.</li><li><b>Which calls and which data are there?</b> And above all: by which key is each thing looked up?</li><li><b>What is the simplest system that can do it?</b> Often one server and one database. Follow one write and one read through it, from beginning to end.</li><li><b>What breaks first?</b> Go through the boxes with the numbers from step 2. Improve <b>only that one</b>.</li><li><b>What if a part fails?</b> For each: what does the user see, how do you notice it, how does it come back?</li></ol>
<p>Step 5 is what separates good designs from bad ones. A cache that no number has asked for is only one more thing that can fail.</p>
${tryit('“Design a chat.” Name five questions that you would ask first.', 'How many people use it, and how many at the same time? Only pairs, or groups, and how large? Must old messages stay for ever? What should happen if somebody is offline? Must everybody see the same order? Each answer changes the design.')}

<h3>2. Estimating</h3>
<p>Compute roughly. One or two digits are enough, because the question is “one machine or a hundred?”, and not “17 or 18?”. Three relations carry nearly everything:</p>
${eq('requests per second = requests per day / 86,400')}${eq('storage = things per day · bytes · days · copies')}${eq('L = λ · W')}
<p>For the first, remember: a million a day is about 12 in a second. That is little! But the peak is higher, so ask by how much.</p>
<p>The third is <b>Little’s law</b>. L is how many are inside at the same time, λ how many arrive per second, and W how long each stays. It holds for shops, motorways and servers:</p>
${run('200 requests in a second, each takes 50 ms. How many are being worked on at once? Are 8 workers enough?', `
def inside(per_second, seconds):
    return per_second * seconds
print('at once:', inside(200, .050))
for workers in (8, 10, 14):
    most = workers / .050
    print(workers, 'workers can do', most,
          'a second, load',
          f'{200 / most:.0%}')
print()
day = 5_000_000
print('5 million a day:',
      round(day / 86400), 'a second')
print('one year at 2 KB, 3 copies:',
      round(day * 2e3 * 365 * 3 / 1e12, 1),
      'TB')
`)}
<p>10 are inside at once. So 8 workers can’t do it, however long the queue is. With 10, every one of them would have to be busy in every moment, and each small wave has to wait (F2b). Plan room to breathe.</p>
<p>Why is the law true? Let everybody pay 1 cent for each second inside. Per second you earn L cents, since L people are inside. You can also count at the door: λ people come in a second, and each pays W in total. It is the same money.</p>
${tryit('A café has 30 seats, and people stay for 45 minutes. How many guests can come in an hour?', 'L = 30, W = 0.75 hours. λ = 30 / 0.75 = 40 guests an hour. For more, you need more seats or shorter stays.')}

<h3>3. What each part buys, and what it costs</h3>
<p>Every part that you draw solves a problem and brings one along. Learn both columns together:</p>
${tb(['Part', 'What it buys', 'What it costs'], ['<b>load balancer</b>', 'several equal servers share the work', 'a server may no longer remember anything between two requests'], ['<b>cache</b>', 'repeated reads are cheap', 'copies get old; if it is empty, everything hits the database'], ['<b>read copies</b>', 'more reading, and a spare', 'they are a little behind (E4)'], ['<b>shards</b>, the data divided among several', 'more writing and more data', 'questions over several shards are hard; one key can be very popular'], ['<b>queue</b>', 'waves are smoothed, slow work is done later', 'it takes longer, and things can come twice (C3)'])}
<p>With a cache, one number counts more than its speed: the <b>hit rate</b>, how often something is found in it.</p>
${run('What does a hit rate of 99% bring, compared with 90%?', `
def average(rate, hit=1, miss=50):
    return rate * hit + (1 - rate) * miss
for rate in (0, .5, .9, .99):
    print(f'{rate:4.0%}: {average(rate):5.2f}'
          f' ms, database sees'
          f' {1 - rate:4.0%}')
`)}
<p>From 90% to 99% sounds like a small step. For the database it is ten times less work. And that is also the danger: if the cache fails, it suddenly gets ten or a hundred times as much. Many large failures began like this.</p>
${tryit('A system has 50 requests in a second, and somebody has drawn 20 shards. What do you ask?', 'Which number asks for that? One ordinary database does thousands in a second. The shards make every question harder, and buy nothing.')}

<h3>4. Choosing between fresh and available</h3>
<p>Your data stands on two servers, and the line between them is cut. A request arrives at one of them. It has two possibilities: answer with what it has, perhaps with something old. Or refuse. There is no third. (E3 begins with this choice.) It is known as the <b>CAP theorem</b>: during a cut you can have either consistent answers or an answer always, but not both.</p>
<p>And when nothing is cut? Then the question is <b>time</b>. If you want to be sure that you have the newest value, you must ask another machine, and that is a trip there and back. Reading from the nearest copy is quicker.</p>
<p>Don’t decide this for the whole system, but for <b>each kind of data</b>:</p>
${tb(['Data', 'May be old?', 'Because'], ['the list of the best players', 'some seconds', 'nobody notices'], ['the text of an article', 'minutes', 'it rarely changes'], ['the balance, just before spending it', '<b>no</b>', 'otherwise it is spent twice'], ['my own comment, after I have sent it', 'not for <b>me</b>', 'I would send it again'])}
${tryit('For a system for concert tickets: which data must be fresh, and which not?', 'The map of the free seats may be some seconds old. The booking itself must be decided in one place, and there it is checked again. So the user sometimes hears “sorry, just sold”, but no seat is sold twice.')}

<h3>5. Which shard holds this key?</h3>
<p>One database isn’t enough any more, and you divide the data among four. Where does key k go? The simplest rule is <code>hash(k) % 4</code>. It spreads evenly. But when you add a fifth, nearly everything moves:</p>
${run('How many keys move from 4 to 5, and from 10 to 11?', `
import hashlib
def h(k): return int(hashlib.md5(
    str(k).encode()).hexdigest(), 16)
for n in (4, 10):
    moved = sum(h(k) % n != h(k) % (n + 1)
                for k in range(20000))
    print(f'{n} -> {n + 1}:',
          f'{moved / 20000:.0%} move,',
          f'needed: {1 / (n + 1):.0%}')
`)}
<p>With <b>consistent hashing</b>, only the necessary part moves. Servers and keys lie on a circle, and each key belongs to the next server on it. E3 builds this, with several places for every server so that the load is even. (If you haven’t done E3 yet, remember only this picture.)</p>
<p>The harder question is <b>which</b> key you take. For a chat: by user, or by conversation? If by user, the messages of a conversation are spread over many shards. If by conversation, reading is easy. But a group with a million members lands on one single server. Look at the most frequent question, and choose the key so that it needs one shard only.</p>
${tryit('An online shop divides its orders by date. What happens in December?', 'All new orders go to the same shard, and the others have nothing to do. By customer they are spread. Then “all orders of today” needs all shards, but this question comes rarely.')}

<h3>6. Writing a proposal</h3>
<p>In a company, you write a design down before anybody builds it. Such a paper is often called an <b>RFC</b>, a request for comments. Its purpose is that somebody finds the mistake while it costs an hour. Two parts are often missing:</p>
<ul><li><b>What we don’t do.</b> “This does not solve searching.” That saves half of the discussion.</li><li><b>How we bring it out, and how we go back.</b> (C5)</li></ul>
<p>And for each important decision, write down what you did <b>not</b> choose, and why. In two years somebody will ask. Such a short note about one decision is called an <b>ADR</b>, an architecture decision record: the situation, the decision, the alternatives, the consequences.</p>
<p><b>Drawings.</b> Draw one scale at a time. First your system as a single box, with the people and systems around it. Then the inside of this box: the parts that run by themselves. If a database, a class and a user stand side by side in one drawing, nobody knows what an arrow means. And write at every arrow <b>what</b> goes along it: “order, once per click”.</p>
${tryit('Write an ADR in four sentences for: “We store the jobs in our database and not in Kafka.”', 'Situation: 5 jobs in a second, one team, a PostgreSQL that is there already. Decision: a table for jobs. Alternative: Kafka, which would bring a second system that somebody has to run. Consequence: above some thousands in a second we have to think again, and we measure that.')}

<h3>7. Designing against a specification: 6.033’s design project</h3>
<p>Now a real task. In spring 2018, the students of 6.033 had to connect a campus: about 15,000 thermostats, 15,000 motion detectors and 1,000 cameras with one server. Nothing was vague. Every part had its numbers:</p>
<ul><li><b>Cameras</b> make 5 pictures in a second, with 28 KB each. At least 1 picture in a second has to be available, normally within five hours, and in an emergency within five seconds. All of it is kept for a week. A camera can store 4 GB itself.</li><li><b>Radio:</b> small packets of 20 bytes plus a head. There are three kinds of stations: for 10, 50 and 500 dollars, for 8, 16 and 64 connections. Every station on the way adds 100 ms.</li><li><b>The server</b> has 100 TB, and a queue for what arrives.</li></ul>
${run('Is 100 TB enough for a week of pictures, at 1 and at 5 in a second?', `
cameras, kb = 1000, 28
week = 7 * 86400
for rate in (1, 5):
    tb = cameras * rate * kb * 1e3 * week
    print(rate, 'per second:',
          round(tb / 1e12, 1), 'TB')
per_s = 5 * 28e3
print('a camera can keep',
      round(4e9 / per_s / 3600, 1), 'hours')
bits = cameras * kb * 1e3 * 8
print('traffic at 1 per second:',
      bits / 1e6, 'million bits/s')
`)}
<p>Before drawing a single line, three things are now clear. One picture in a second fits, and five don’t fit well: 84.7 of 100 TB for the cameras alone. A camera can bridge a failure of nearly eight hours. And all cameras together send 224 million bits in a second at the lowest rate, while the fastest radio station does 16 million. So 14 of these would be busy with nothing else.</p>
<p>The task also says what one should leave out. A large net in which every device passes on for others “will be a very difficult thing to justify”. Begin simply. Make it more complicated only where a <b>number</b> forces you.</p>
<p>And a small thing that changes results by 2.4%: is a KB 1,000 or 1,024 bytes? For networks usually 1,000, and for memory often 1,024. Say which you use.</p>
${tryit('How many of the 500-dollar stations (64 connections) are needed at least for 30,000 small devices, if each is connected directly? What do they cost?', '30,000 / 64 = 469. That is 234,500 dollars. So one looks at the cheaper stations in between. But 8 connections for 10 dollars also need a place further up, and every station costs 100 ms.')}

<h3>8. The report and how it is graded</h3>
<p>The report of this project has about 6,000 words in a fixed order: introduction (what is the problem, why is it hard, the design in brief), overview with a drawing, the design with every <b>why</b>, an evaluation, and a conclusion with open questions.</p>
<p>The evaluation has to answer questions with <b>numbers</b>: how long does data take until it arrives? When is the disk full? What limits the growth, and does it survive 5,000 more thermostats or 500 more cameras? How quickly does it react if a station fails? What does it cost?</p>
<p>And this is how the points are divided:</p>
${tb(['Points', 'For'], ['40', 'the design: every part described, all demands met, the limits explained'], ['35', '<b>reasons and evaluation:</b> decisions named and justified, numbers with their meaning for people'], ['25', 'presentation: structure, clear language, helpful drawings'])}
<p>So a third of the points is for reasons. “We use a queue” gives nothing. “Up to 300 messages arrive at once and we handle 100 a second, so the last one waits 3 seconds, and 5 are allowed” gives them. In an interview it is the same.</p>
${tryit('Improve this sentence: “We use a cache so that the system is scalable.”', 'For example: “90% of the reads ask for the same 1,000 articles. A cache of 50 MB keeps them, and the database sees 200 instead of 2,000 reads in a second. The price: a change is visible after up to 60 seconds, which is fine for articles.”')}

<h3>9. Reading a design: the systems critique</h3>
<p>The best way to learn designing is to read designs. The course has a list of questions for that, and you can use it for every paper and every blog article of a company:</p>
<ol><li>What is the system, and which problem or older system does it answer?</li><li>What are its parts, and how do they work together?</li><li>For each goal (simple, large, safe from failures, secure): does it matter here? Is it reached? <b>Where in the text is the evidence?</b></li><li>What are its limits?</li><li>Which goals mattered most to the authors, and what have they given up for them?</li></ol>
<p>The fifth is the most important one. Every design gives something up. If you can’t find what, you haven’t understood it yet. And be careful with claims. “It is highly scalable” is what the authors say. “They measured up to 1,800 machines” is something you can use.</p>
${tryit('Try it with Dynamo from E3: which goal came first, and what was given up?', 'That a write is always accepted, also during a failure. Given up: that all see the same. The application has to put different versions together.')}
${more(`${a('https://github.com/donnemartin/system-design-primer', 'the System Design Primer')}, a large free collection with solved tasks. Use it after you have tried a task yourself.`)}

${work([
 '<b>45 minutes.</b> Set a clock, and design a service for parking spaces on one sheet of paper. Record yourself speaking. Listen to it the next day.',
 '<b>Check an estimate.</b> Estimate how many requests in a second your own service can do. Then measure. How large was your error?',
 '<b>Switch off the cache.</b> In your project with the links, empty the cache under load. How long does it take until all is normal again?',
 '<b>Take something away.</b> Look at a design of yours or of somebody else, and remove one box. What gets worse, in numbers? If nothing, it can go.'], [
 'Design one system each week, always with the six steps: links, chat, delivery with a map, photos, tickets, search.',
 'Read an article of a company about its system, and answer the five questions from section 9 on one page.',
 'Write an ADR for a decision that you have really made in a project.'])}
${talk(
 ask('Design a service that shortens links.', 'I would first ask for numbers: say 10 million new links a month, and each is read 100 times. That is 4 writes and 400 reads in a second, and after five years 300 GB. So one database with a spare is enough. A link is a row with the code as key. For the code I take a number from the database in base 62, or a random one with a check. Reads dominate, and the links don’t change, so a cache pays. What breaks first? At a hundred times the load it is the reads, and then copies help. If the database is down, the cache still serves the popular links.', 'How do you prevent somebody from guessing links? How do you count clicks without slowing down the reading?'),
 ask('How do you decide between two designs?', 'I write down what has to be reached, with numbers, and look which of the two misses something. If both fit, I take the simpler one, because somebody has to run it at night. I ask what is hard to change later, usually the data and the interfaces, and think longest about those. And I say what would change my mind, for example ten times the load.', 'Tell me about a decision that was wrong. How did you notice?'),
 ask('Your system has ten times the users next year. What do you do?', 'I first look for what gives out first, by measuring: usually the database. Then the cheap steps: missing indexes, N + 1 questions, a cache for what is read often. Then a larger machine, which goes further than most people think. Then copies for reading. Dividing the data comes last, because it makes everything else harder. And I test with the expected load before it comes.', 'How do you test a load that you don’t have yet?'))}
`});
}
