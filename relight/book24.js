// C3 and C4 as books (CP-0056). See book1.js.
{
const { run, runjs, more, a, ask, OLD, box, c, tab } = window.BOOKKIT;
{
const o = OLD('C3');
BOOK('C3', {
why: `Somebody orders a lamp. Now a mail has to go out, and an invoice has to be written, and the warehouse has to hear about it. If she waits for all of that, the page is slow. So you write a note, “do this later”, and tell her thank you. Somebody else goes through the notes. It’s lovely and simple, until he drops dead in the middle of one. Did the mail go out, or didn’t it? You’re going to build a queue that gets everything done, even if you keep shooting the workers. And then you’ll build what’s underneath: how a thing can happen completely or not at all, on one machine, and then on two. The first half follows Kafka’s own documents, and the second MIT’s 6.033, lectures 14 to 19.`,
order: '1 2 3 C3-2 4 5 C3-1 C3-4 6 C3-3 7 C3-5 8 9 10 C3-6 11 12 C3-7 13 C3-8 C3-9 14 v',
lesson: `
<h3>1. Send and tick</h3>
<p>The worker takes a note, sends the mail, and ticks it off. Two steps. And he can drop dead between any two steps that you’ll ever write.</p>
${run('In which order can the mail go out twice, and in which one never?', `
def work(order, dies_after):
    done, sent = False, 0
    for life in range(2):
        if done: break
        for i, step in enumerate(order):
            if step == 'send': sent += 1
            if step == 'tick': done = True
            if life == 0 \\
                    and i == dies_after:
                break
    return sent

for order in (['send', 'tick'],
              ['tick', 'send']):
    print(order, [work(order, d)
                  for d in (0, 1)])
`)}
<p>Send first, and if he dies in between, the next one doesn’t see a tick, and sends it again. Tick first, and if he dies in between, it’s ticked off, and nobody’s ever going to send it.</p>
<p>Twice, or never. Which one would you rather have? For a mail? And for a payment?</p>

<h3>2. There isn’t a better order</h3>
<p>There are two steps, and only two orders, and you’ve just seen both.</p>
${o.tab[0]}
<p>People have tried to be clever here for decades. Tick it with a pencil first, and then send, and then with a pen! Now there are three steps, and two gaps.</p>
<p>So the only way out is to make it <i>one</i> step. If the work’s something in a database, you can do that. Write down the number of the note in the same transaction as the work:</p>
${o.pre[1]}
<p>The note came three times, and it counted once. That’s what people mean when they say “exactly once”. No queue can do that for you. It can only bring you the thing again and again, and <i>you</i> have to notice that you’ve had it.</p>
${box('And the mail? A mail server isn’t in your transaction.', 'Then you can’t have exactly once. Decide which mistake is the smaller one. Usually you’d note “about to send number 17”, send it, note “sent”. If it died in between, a person or a rule has to decide. Some services take a key from you and recognize the second try.')}

<h3>3. An order that nobody hears of</h3>
<p>The same gap’s on the other side as well, and people forget that one. She orders the lamp. Your service stores the order, and then it puts a note into the queue. And dies between the two. There’s an order in the database, and nobody will ever send a lamp.</p>
<p>So don’t send it. Write it <i>down</i>. In the same transaction in which you store the order, put a line into another table: “to be sent”. That table’s called an <b>outbox</b>. And then there’s a small program that does nothing but look into it, and send. If that one dies, it sends something twice. And you’ve just learned how to live with twice.</p>

<h3>4. A nail, and a diary</h3>
<p>There are two kinds of queue, and people say “queue” to both.</p>
<p>One’s a nail with slips of paper on it. A worker takes one, does it, and throws the slip away. That’s what you’ve built. The other one’s a diary, and Kafka’s like that. You write at the end, and it all <i>stays</i>, no matter who’s read it. Each reader has his own bookmark. So the one who writes invoices and the one who sends mails both read the whole thing, each at his own speed.</p>
<p>And if you find out that the invoices have been wrong since last Tuesday? Repair the program, put its bookmark back to Tuesday, and let it read again. You can’t do that with a nail.</p>
<p>So is the diary always better? Hardly. It’s a lot more to look after. In a few pages you’ll have to decide that for yourself.</p>

<h3>5. Three diaries</h3>
<p>One diary’s too slow for a large shop, so Kafka makes several out of it. Who decides which entry goes into which one? The key does. It could be the customer’s number.</p>
${o.pre[0]}
<p>All of Ana’s are in one place, and they’re in order. Between her and Ben, nobody’s promised anything. So pick a key so that whatever has to stay in order has the same one. And don’t use the word “order” for all of them, or they’re all in one diary, and the other two workers are playing cards.</p>
<p>Each of these parts is read by one worker. With six parts, six of them can work at most, and a seventh is standing around. When somebody new comes, they’re dealt out again. And anything that was half done may be done once more by somebody else. But you don’t mind, because you’ve taken care of twice.</p>

<h3>6. The one that never works</h3>
<p>Number 513 is broken. The worker tries it, and it fails. He tries it again. It fails. Behind it, 9,000 good ones are waiting.</p>
<p>So decide beforehand how many chances somebody gets. Then put him aside, with the reason, and go on. They call that pile the dead letters.</p>
${o.pre[2]}
<p>Did you see number 5? It isn’t broken. But it’s Ana’s too, and number 3 was hers, and if you closed her account now, something would be missing. So hers wait. Ben’s don’t have to.</p>
<p>And somebody has to <i>look</i> at that pile. Otherwise you haven’t solved anything, and you’ve just built a more comfortable way to lose things.</p>
${box('It fails because the database is being restarted. Dead letters?', 'No. That’s nobody’s fault, and it’ll hit all of them. Wait, a bit longer each time, and try again. The pile’s for when it’s the letter that’s wrong.')}

<h3>7. A thousand behind. Is that bad?</h3>
<p>How far behind is he? The newest entry minus his bookmark. That’s the <b>lag</b>. A thousand! Is that a lot?</p>
${o.pre[3]}
<p>It’s a second, or it’s a quarter of an hour, or it’s most of a day. The number alone says nothing. What people feel is how <i>old</i> the oldest one is. So watch that.</p>
<p>And if the lag’s been zero for three hours, don’t lean back just yet. Maybe nothing’s coming in. Maybe whoever writes into it died at noon. Watch that as well.</p>
<p>And if more comes in than goes out, no queue on earth is large enough. It only takes longer until you notice.</p>

<h3>8. Ana’s fifty</h3>
<p>Now we’re going down the stairs again. You’ve been saying “in one transaction” as if that were nothing. How does that <i>work</i>? You take fifty from Ana. The power goes. How can a disk that may stop at any moment do something completely or not at all?</p>
<p>You could write the whole new state into another file, and rename it at the end. That’s right, and it’s how you’ve done it with Git. But to change eight bytes you copy a gigabyte.</p>
<p>So write only what changes, always at the end. “Number 7: Ana, from 100 to 50.” “Number 7: Ben, from 0 to 50.” And then: “Number 7: done.” That last line’s the one that decides. If it isn’t there, number 7 never happened. It doesn’t matter how much of it is lying around.</p>

<h3>9. Backward, and then forward</h3>
<p>But if you only have a log, you have to read the whole thing to find out how much Ana has. So keep a table as well. And keep it in memory, and only write it out now and then. Each of those makes it faster, and each of them makes a new mess after a crash:</p>
${o.tab[1]}
<p>So you go through the log twice. Once from the end, and you take back what was never finished. And then from the beginning, and you do again what was.</p>
${o.pre[4]}
<p>In the table it said that Ana had 10 and Ben had nothing. That was never true at any moment. Now it’s 50 and 50, and that’s right.</p>
<p>It works because of one rule: first the log, and <i>then</i> the table. If something were in the table that the log doesn’t know about, nobody could ever take it back.</p>
${box('And then the power goes again, in the middle of the repair.', 'Then you do it again. The log says “Ana is 50”, and not “take away 50”. You can write that as often as you like.')}

<h3>10. Arrows</h3>
<p>Two transactions at once, all mixed up. Was it all right? You know the demand: as if they’d gone one after the other. But how do you <i>check</i> that?</p>
<p>Draw arrows. Two steps get in each other’s way if they belong to different ones, if it’s about the same thing, and if at least one of them writes. Whoever was first gets an arrow to the other one. And then look. If there’s a circle, it wasn’t all right.</p>
${o.pre[5]}
<p>In the second, both had read x before anyone wrote it. So one of the two changes is lost. And there’s the circle, from 1 to 2 and from 2 to 1.</p>
<p>In your own database you took locks, first only taking and then only giving back. Now you can see why that works. For a circle, somebody would have to take one after he’s given one back. And that’s just what he isn’t allowed to do.</p>

<h3>11. A wedding</h3>
<p>Ana’s account is on one server, and Ben’s is on another. Each of them can do his own half, completely or not at all. But what if one of them has done his, and the other’s just died?</p>
<p>It goes like a wedding. Somebody asks each of them: “Will you?” Whoever says “I will” has written everything down beforehand, so that he <i>can</i>, whatever happens. And when all of them have said it, the one who’s asking writes one line in his book. In that moment it’s decided. And then he tells them.</p>
${o.pre[6]}
<p>It’s called <b>two-phase commit</b>.</p>

<h3>12. He’s left the room</h3>
<p>Look at the fourth of those again. Both have said “I will”. And the one who was asking is gone.</p>
<p>Can one of them go home? No. Maybe it was decided, and he just didn’t hear it. Can he say, well, then we’re married? No, because maybe it wasn’t. So he stands there. And he’s holding Ana’s account while he’s standing there, and anybody who wants something from Ana’s account is standing there too. If it takes an hour until the man’s back, it takes an hour.</p>
<p>That’s the price, and it’s why you don’t see it all that often between services. Most people do what you’ve already done: each does his own part, puts a line into his outbox, and the next one does his part a little later. And if it goes wrong somewhere, you set it right with another booking.</p>
<p>Play it once, with three people and slips of paper. And let the one who’s asking go to the kitchen in the middle of it.</p>

<h3>13. Lamp, rain, fog</h3>
<p>And what if the disk itself dies? It’ll last for 80 years, says the manufacturer. So why worry? Because you’ve got a thousand of them. Then it’s about one a month.</p>
<p>You could have everything twice. But there’s something much cheaper, and it still surprises me every time I see it:</p>
${o.pre[7]}
<p>One extra disk. And it doesn’t matter <i>which</i> of the others dies. Each of them can be worked out from the rest. It’s called <b>parity</b>, and with ten disks you still only need one more. As long as they’re kind enough to die one at a time.</p>
<p>Is that a backup? No. If somebody deletes a file, it’s deleted on all of them, right away.</p>
${more(`${a('https://kafka.apache.org/documentation/#design', 'Kafka’s design')}, written by the people who built it. There’s a part in it about sending and ticking.`)}

<h3>14. Saying it out loud</h3>
${ask('What does “exactly once” mean, and is it possible?', 'Between doing the work and noting that it’s done there’s always a gap, so a message can only be delivered at most once or at least once. What’s possible is that the <i>effect</i> happens once: I accept that it comes again, and store its number in the same transaction as the work. If the work’s outside my database, like a mail, I need the other side to recognize a key, or I have to live with one of the two mistakes.', 'How long do you keep those numbers?')}
${ask('When would you use Kafka, and when a simple queue?', 'Kafka when several readers need the same events, when I want to go back and read old ones again, or when there’s a lot and the order within a key matters. A simple queue, maybe even a table in my own database, when it’s jobs that somebody has to do once. It’s far less to run. And I’d start with that until I can say what it does badly.', 'What would make you change?')}
${ask('An order needs changes in three services. How do you keep them consistent?', 'Two-phase commit would do it, but all of them wait with their locks if the coordinator’s gone. So normally each does its own part in its own transaction, with an outbox, and the next one’s told. Every step can be repeated, and for each one there’s a step that undoes it. For a while they don’t agree, and I have to say what the customer sees in that time.', 'The second one says no. Walk me through what happens.')}`,
project: { name: 'jobs', goal: 'A queue for work that must be done, also when the worker dies in the middle.', stages: [
 ['l2', 'twice or never', '<p>Take a sheet and write down five things that a program might do later. Send a mail. Charge a card. Make a small version of a picture. Delete an account. Count a visitor.</p><p>For each: what’s worse, twice or never? And could you make it so that twice does no harm? For at least two of them that’s easier than it looks.</p>', ['I can explain the 2 and the 0 from that program.', 'I’ve decided for five kinds of work, each with a reason.']],
 ['C3-2', 'a queue in one file', '<p>Build it with SQLite. A table of jobs, with what state they’re in, and since when somebody’s been at it. A worker takes one in a transaction. If he hasn’t said anything for thirty seconds, somebody else may have it.</p><p>Start three of them. Give them a thousand jobs. And every few seconds, shoot one.</p>', ['All 1,000 are done at the end.', 'I counted how many were begun twice.']],
 ['C3-3', 'the pile', '<p>Now add some that always fail. After five tries, with longer and longer waits, such a one goes onto the pile, with its last error. And you get three commands: <code>jobs status</code>, <code>jobs failed</code> and <code>jobs retry ID</code>.</p>', ['A bad job doesn’t hold up the good ones.', 'I can see how many are waiting, and how old the oldest one is.']],
 ['C3-9', 'what it promises', '<p>In the README, say exactly what it promises: every job, <i>at least</i> once. And then show, with one example, how to write a job so that this is good enough.</p><p>How many does it do in a second, with one worker, two, four and eight? Guess where it stops getting better.</p>', ['README, numbers and tests are on GitHub.', 'I explained out loud why “exactly once” needs some help from the work itself.']]] },
tasks: {
'C3-2': { title: 'Down to the cent', task: 'Your program adds up payments, and it may crash at any moment. When it’s back, it gets some of them again. And at the end the balance has to be right, to the cent. The checker tries a hundred different ways of crashing.</p><p>There are three places where it can die: before it’s booked, after it’s booked, and after it’s noted where it was. For each of them: which ones come again? And what do you have to store <i>together</i>, so that you’ll know them when you see them?',
  hints: ['What comes first, the work or the bookmark? What does a crash in between do, in either order?', 'In the transaction, look at the id first.'],
  done: ['All checks pass.', 'I counted how often the starter’s wrong, and whether it loses or doubles.'] },
'C3-1': { title: 'The same, bit for bit', task: 'Kafka has a formula that says which part an entry goes into. Write it exactly like that. If you’re off by a single bit, two programs can’t find each other’s messages any more. The checks use the values from Kafka’s own source.</p><p>JavaScript calculates with floats, and you need whole numbers with 32 bits. So play with <code>Math.imul</code> and <code>&gt;&gt;&gt;</code> for five minutes first. Then translate the formula, one line at a time.',
  hints: ['<code>Math.imul</code> multiplies like Java’s <code>int</code>, and <code>&gt;&gt;&gt;</code> is the same in both.', 'The last one, two or three bytes are treated separately. In which order?'],
  done: ['All checks pass.', 'I know what happens to one customer’s order when somebody adds more parts.'] },
'C3-4': { title: 'Who gets which?', task: 'Seven parts and three workers. Deal them out exactly as Kafka does. And then count how many change hands when somebody new turns up.</p><p>7 is 2 + 2 + 2, and there’s one left over, and the first one gets it: 3, 2, 2. Now do it with two topics that have seven parts each. Who’s got more now, and how much more?',
  hints: ['Names are sorted as text. <code>c10</code> comes before <code>c2</code>.', 'For each topic by itself, the first n mod m workers get one more.'],
  done: ['All checks pass.', 'With ten topics of three parts and two workers, I know how many each of them gets, and why it isn’t fair.'] },
'C3-3': { title: 'Put it aside', task: 'One’s broken, and it fails every time. It mustn’t hold up the thousand behind it. Put it aside, with the reason, and go on. And be able to say how far behind you are.</p><p>A, B and C, and B is broken, and everybody gets three tries. Write down what’s done, what’s on the pile, and how often B was tried.',
  hints: ['Count the tries for each one, and keep the last error.', 'There’s one very old one waiting, and nothing else. Which of the two numbers shows you that?'],
  done: ['All checks pass.', 'I decided what I’d set an alarm on, how many are waiting or how old the oldest is, and at what number.'] },
'C3-5': { title: 'Do we need the big one?', task: 'Your chronoscope reads in large files of old measurements, and there’s a simple queue for that, called Celery. Everybody’s talking about Kafka. Should you change? Write down the decision: the situation, what you’ve decided, what else there was, and what follows from it. And try at least one of your claims.</p><p>Begin with what the present one does <i>badly</i>, with an example that’s really happened. If you can’t think of one, that’s already half of your answer.', teach: `
<p>Compare them by what matters here. What happens to the waiting work when a worker’s restarted? If there was a mistake in how you read the files, can you read last week’s again? What about the order within one sensor? How do you see that it’s piling up? And what does each of them take to run?</p>
<p>For the experiment you could stop a Celery worker in the middle of a job, once with <code>acks_late</code> and once without, and see what becomes of the job.</p>`,
  hints: ['Do you really need to read old ones again? What would it take with the queue that you’ve got?'],
  done: ['I have the commands from my experiment, and what came out.'] },
'C3-6': { title: 'Backward and forward', task: 'A database has crashed, and only its diary’s left. Bring back everything that was finished, and take back what was half done. And then find out whether several transactions got in each other’s way.</p><p>Write a diary yourself, six lines for two transactions, and one of them never finishes. Go through it backward, and cross out. Then go through it forward. And then write it.', teach: `
<p>Copy the starter once, and keep it for the next one. <b>Part 1:</b> <code>readFromLog</code> is when there’s nothing but the log. <code>recover</code> is the real thing. Whatever happened to be in the table at that moment, take back what wasn’t finished, the newest first, and then do again what was, the oldest first. <code>truncate</code> says which part of the log you still need after you’ve saved the table.</p>
<p><b>Part 2:</b> <code>conflictGraph</code> draws the arrows. <code>serialOrder</code> gives an order that explains it, or <code>null</code> when there’s a circle. And <code>follows2PL</code> checks whether everybody kept to the rules with their locks. The checker compares yours with one that simply tries every order.</p>`,
  hints: ['Something that’s never been written is 0.', 'You need everything from the first line of the earliest one that’s neither finished nor given up.', 'For the locks, remember who’s given back anything.'],
  done: ['5 of 5 for part 1 and 3 of 3 for part 2.', 'I have an example with two lines where it goes wrong if you take back the oldest first.'] },
'C3-7': { title: 'I will', task: 'Two banks have to book something, both of them or neither. Messages get lost, and come twice, and computers die at the worst possible moment. Write it so that it’s right in the end.</p><p>Write it as a play. “Will you?” “I will.” “Then do it.” And now let somebody drop dead after each sentence. What did he have to write down <i>before</i> he said it?', teach: `
<p>Each of them has a <code>log</code> that survives. Everything else is gone after a crash, and a new one’s made with the same log, and <code>recover()</code> is called. These are the rules. He writes <code>prepared</code> before he says yes. The one who asks writes down his decision before he tells anybody. He goes on telling them until they’ve said that they heard. And somebody who’s said yes never decides for himself. He keeps asking until he’s told.</p>
<p>The checker tries one disaster after the other, and then all of them at once, with lots of transactions. It reads every message. If a “commit” goes out before it’s in the log, you’ve failed, even if it all went well.</p>`,
  hints: ['If you’re asked a second time, give the same answer. If you’re told a second time, say again that you’ve heard.', 'If there’s no decision in the log when he comes back, he can safely say no. Why?', 'Somebody who’s waiting has to start asking again after a crash, too.'],
  done: ['8 of 8 for part 3, and <code>node check_txlab.mjs all</code> passes ten times in a row with new seeds.', 'I drew one run that went wrong: the messages, the crash, what was in the logs, and the line that was to blame.'] },
'C3-8': { title: 'With a pencil', task: 'Thirteen questions about diaries, orders and weddings.</p><p>To warm up. The diary says: 1 begins, 1 writes, 2 begins, 2 writes, 1 is done, crash. Who stays and who goes? 1 stays, and 2 is taken back.',
  hints: ['If it’s about two at the same time, draw the arrows before you answer anything.'],
  done: ['I checked every answer, and for each miss I found the step where it went wrong.'] },
'C3-9': { title: 'A wedding, or an outbox?', task: 'There’s one service for orders, with its own database. And there’s another for payments, and it has to charge the card exactly once. How do you keep them together? There are two ways: two-phase commit across both, or an outbox and a payment service that recognizes what it’s had. In under a page, say what happens in each when somebody dies at the worst moment. Who waits, and for how long? What does the customer see? And then decide.</p><p>Start with the worst moment. In both designs, let the network die exactly there, and write down what’s on her screen.',
  hints: ['For the wedding, go through the play again and let each of them die after each sentence.'],
  done: ['I wrote it before I looked at the list, and marked it afterwards.'] }
}
});
}

{
const o = OLD('C4');
BOOK('C4', {
why: `On your own machine everything arrives. Right away, in one piece, in the right order. And then your program meets a real network, and it’s slow, and it loses things, and it cuts your messages in half. So you’re going to build something nasty: a little program that sits between a client and a server and makes the line bad, just as bad as you tell it to. And then you put it in front of your own projects, and see which of them are still standing. The first half of this module is for somebody who writes programs. The second goes into the network itself, with MIT’s 6.033, lectures 8 to 13. How does a packet find its way? And how do millions of people share a line without anybody giving orders?`,
order: '1 2 C4-1 3 4 C4-5 5 6 C4-4 7 C4-2 8 C4-3 9 10 11 12 C4-6 13 14 C4-7 15 C4-8 C4-9 16 v',
lesson: `
<h3>1. Hel</h3>
<p>You send “hello”, and then you send “world”. The other one reads once. What does he get?</p>
<p>Perhaps <code>hello</code>. Perhaps <code>helloworld</code>. Perhaps <code>hel</code>. TCP, which is how nearly everything’s sent, carries bytes, one after the other, in the right order. And that’s all it knows. That you called <code>send</code> twice is between you and your computer.</p>
<p>On your own machine you’ll see <code>hello</code> every time. So you’ll think that you’ve understood it. And then the first customer with a bad line calls.</p>
<p>So you have to say yourself where something ends. Either there’s a sign at the end that never comes up in the middle. Or you write the length in front.</p>
${o.pre[0]}
<p>There are two things in there to look at twice. It’s a <code>while</code>, and not an <code>if</code>, because one piece can have three messages in it. And there’s a limit. Four bytes can say “four billion bytes are coming”. If you go and make room for that, a stranger’s knocked you out with four bytes.</p>

<h3>2. Yesterday’s position</h3>
<p>A packet gets lost. TCP notices that and sends it again. And until it’s there, everything behind it has to wait, even if it’s already arrived. If you’re loading a file, that’s exactly right. Nobody wants a file with a hole in it.</p>
<p>And now it’s a game. Twenty times a second it says where somebody’s standing. One of those gets lost. With TCP the whole game stands still, for 80 milliseconds or so, and waits for a position that’s old. With UDP nobody does anything, and 50 milliseconds later there’s a new one.</p>
${o.tab[0]}
<p>So it’s not about which one’s better. It’s about whether late is worse than lost.</p>
${box('In the same game, “you’ve won” has to arrive. What now?', 'Give it a number, have the other side say that it’s got it, and send it again if nobody does. You’re building a small piece of TCP, just where you need it.')}

<h3>3. 1,200 in, 1,000 out</h3>
<p>1,200 messages a second come in, and you get 1,000 of them done. The other 200 go onto a list. That doesn’t sound so bad.</p>
${o.pre[1]}
<p>It’s dead before the afternoon’s over. And it’s been useless since long before that. The last one in the line’s waiting for half an hour, and whoever sent it has gone home.</p>
<p>So you have to be able to say “slower, please”, and it has to travel <i>backward</i>, to where it’s coming from. That’s called <b>backpressure</b>. TCP can do it. The one who’s reading says how much room he’s got left, and when it’s zero, the other one stops.</p>

<h3>4. Say it out loud, or drop it</h3>
<p>In your own program, take a queue with a limit. If it’s full, whoever wants to put something in has to wait. With Python’s <code>asyncio</code> there’s one line for that on a connection, <code>await writer.drain()</code>. If you forget it, nothing happens. No error. Your memory just grows, quietly.</p>
<p>And if nobody <i>can</i> wait? Then there are two more honest ways. Throw something away. Or say “no, I’m full” right at the door, with a 503. What isn’t honest is a queue without a limit. That’s a decision as well, only nobody’s made it.</p>
${box('A queue has room for 10,000, and you do 100 a second. People are waiting for the answer. Is that a good size?', 'The last one waits a hundred seconds. He’s long gone. If people will wait for two seconds, make it 200.')}

<h3>5. Ten thousand sleepers</h3>
<p>There are ten thousand people connected to your server, and most of them aren’t doing anything. They’re reading. How do you look after all of them?</p>
<p>You could give each one a thread. It’s easy to write, from top to bottom. But ten thousand threads all need memory. Or there’s one single loop that asks the system “who’s got something for me?”, does a little, and asks again. Ten thousand sleepers cost next to nothing then. You’ve had that in your web server.</p>
<p>But in the loop, if one of them makes you <i>think</i> for a second, all the others wait. So ask yourself what your program’s doing most of the time. If it’s waiting, take a loop. If it’s computing, take as many processes as you have cores.</p>

<h3>6. In which order do they wake up?</h3>
<p>Before you build that queue, play it once. It has room for one thing. Somebody puts something in. Somebody else wants to, and it’s full, so he waits. Then a third one. Now somebody takes the thing out. Who’s next?</p>
<p>The one who’s waited longest. It sounds like a question of manners, and it is, but it’s also the only way in which nobody waits for ever.</p>
<p>And the other way around: it’s empty, and two people are standing there and want something. Then something comes in. Does it even have to go <i>into</i> the queue? You can hand it straight over. Can it happen that there’s somebody waiting to put something in and at the same time somebody waiting to get something out? If your code says yes, there’s a mistake in it.</p>

<h3>7. On average, thirty</h3>
<p>“On average, our service answers in 30 milliseconds.” That sounds good. Let’s see who got that.</p>
${o.pre[2]}
<p>Nobody. Ninety-nine people got ten and one person got two seconds. The average describes somebody who doesn’t exist.</p>
<p>So sort them, and say what 99 out of a hundred stay under. That’s called the 99th <b>percentile</b>, p99. And look at the last three lines. Why would you care about one in a hundred? Because your page asks twenty services. And then it’s one <i>page</i> in five.</p>
<p>You can’t average those, by the way. One server has a p99 of 100 and the other one 300, and together it <i>isn’t</i> 200. So monitoring programs keep counts: how many were under 10, how many under 50. Counts you can add.</p>

<h3>8. Whose line is this?</h3>
<p>A page is slow. Behind it there are seven services on twenty machines, and each of them writes a log. Which of those million lines belong to <i>this</i> page?</p>
<p>Give each request a long random number when it comes in at the door, and everybody who’s asked because of it gets the number too, and writes it into every line. Now it’s one search. And if each one also notes who asked him, and when he began and when he was done, you get a picture:</p>
${o.pre[3]}
<p>One look, and you know whom to call. It’s called a <b>trace</b>. There’s a standard for handing the number on, it’s a header with the name <code>traceparent</code>, and you’re about to take one apart.</p>
<p>It only takes one service in the middle that forgets to pass it on. Then the tree’s torn in two, and everything behind him looks as if it came out of nowhere.</p>

<h3>9. Nobody’s drawn a map</h3>
<p>Now let’s go into the network. It’s a lot of small machines with cables between them. A packet comes in on one, and the machine has to decide: which cable? It has a table for that. And who wrote the table?</p>
<p>Nobody did. They find it out among themselves. One way is that each of them tells <i>everybody</i> who its neighbors are. Then they’ve all got the whole map, and each one works out the shortest ways. You’ve written that, with the exits of a building.</p>
<p>The other way’s more modest. You only talk to your neighbors. “I can get to C, and it costs me 1.” “Good, then I can get to C through you, and it costs me 2.” And you tell that to <i>your</i> neighbors. Nobody ever sees a map, and in the end everybody knows where to go.</p>

<h3>10. Counting to infinity</h3>
<p>It’s pretty. And now a cable breaks. A, B and C stand in a row, and the cable between B and C is cut.</p>
${o.pre[4]}
<p>What’s happening there? B has lost its way to C. And then A says: “I can get to C, it costs me 2!” Wonderful, thinks B, then I’ll go through A. But A’s way goes through <i>B</i>. Neither of them knows that. So each of them thinks that the other one has a way, and it gets more and more expensive, and a packet would run back and forth between the two.</p>
<p>The remedy’s one sentence. Never offer somebody a way that you’ve got from him. It’s called split horizon. It helps here, and it doesn’t always. If there’s a ring of four of them and one message gets lost at the wrong moment, it can happen again.</p>

<h3>11. Who’s paying?</h3>
<p>For the whole Internet, neither of the two is enough. There are too many machines. So it’s done on two levels. The Internet’s made of big networks, and each belongs to some company. First you find out which network, and then the way inside it. And addresses come in blocks, so that “everything that starts like this is over here” is a single line.</p>
<p>And between the big ones something surprising happens. The shortest way often doesn’t win. Those are <i>companies</i>. One of them pays another to carry its traffic. Two that are about the same size do it for each other for free. So you’d rather send something through somebody who pays you, and then through somebody who does it for free, and only if there’s no other way through somebody who wants money from you. Even if he’s closer.</p>
${box('There’s a way through a customer, with 5 stations, and one through somebody that you pay, with 2. Which one does your network take?', 'The customer’s. He pays. The length only matters between two ways of the same kind.')}

<h3>12. An expensive line</h3>
<p>The network loses packets and mixes them up. How does TCP make a perfect row of bytes out of that? It numbers them. The other side says what it’s got. And what nobody’s confirmed after a while is sent again.</p>
<p>If you wait for a “got it” after each one, that’s right, and it’s terribly slow. From Los Angeles to London and back takes 140 milliseconds. Seven packets a second! So you send several before the first answer’s back. How many may be on their way is called the <b>window</b>.</p>
${o.pre[5]}
<p>Speed times the trip there and back, that’s how much fits into the line. If the window’s smaller, the line’s standing half empty. If it’s larger, nothing gets faster, and the extra ones are just waiting in a queue somewhere.</p>
<p>So there are people with a very fast and very expensive line, and a file from the other side of the world still crawls. They’ve paid for a wider road, and they’re still sending one truck at a time.</p>

<h3>13. One more, and then half</h3>
<p>And how large should it be if you don’t have the line to yourself? You don’t know who else is there. It changes all the time, and nobody tells you. So each one just tries it out. It’s going well? One more. Something got lost? Then there were too many, so take half.</p>
<p>That’s the whole rule. Now watch two of them. One’s a pig, with 40, and the other one’s only got 2:</p>
${o.pre[6]}
<p>They end up the same. Neither of them knows that the other one exists! If you add one to both, the distance between them doesn’t change. But when you halve both, you halve the distance, too. So each time that something’s lost, they’ve come a little closer. I think it’s one of the nicest things in all of computing. Millions of strangers, no police, and it’s fair.</p>
<p>At the start it goes faster, by the way. It doubles each round until it gets near the limit. That’s called slow start, and only somebody from the eighties could have called it that.</p>

<h3>14. The box in the middle</h3>
<p>The senders only notice that there’s a jam when something’s been lost. Could the box in the middle help?</p>
<p>The simple one throws things away when it’s full. But then it’s nearly <i>always</i> nearly full, so everybody waits. That’s what’s wrong when your video call dies because somebody’s uploading his vacation pictures. And when it overflows, they all lose something at the same moment and all slow down in step. A smarter one starts earlier, and now and then throws away a single packet, by chance. Then they slow down one after the other. Or it doesn’t throw it away at all. It puts a mark on it: “it’s getting crowded”.</p>
<p>And if there are several queues, who’s next? One packet each isn’t fair, if yours are five times as big. So everybody gets some credit in each round, and saves what’s left over:</p>
${o.pre[7]}
<p>By the byte it’s even. By the packet, the one with the big ones would have had five times as much.</p>

<h3>15. Closer</h3>
<p>So what do you do if somebody far away thinks your page is slow? You can’t make light go faster. But opening a page takes about five trips there and back. At 150 milliseconds that’s three quarters of a second before anything’s happened. Put a copy in his own city and it’s 25 milliseconds. That’s what a CDN is. It isn’t a faster line. It’s a shorter one.</p>
<p>Go and look at it. <code>traceroute example.com</code> shows you each station, and how long it takes to get there. Somewhere there’s a big jump, and that’s the ocean. And try this at home: start a large upload, and then <code>ping</code> something. You’re measuring how long the queue in your own router is.</p>
${more(`${a('https://hpbn.co/', 'High Performance Browser Networking')} is a free book, and its first four chapters go with this module.`)}

<h3>16. Saying it out loud</h3>
${ask('What is the difference between TCP and UDP?', 'TCP gives me a row of bytes, complete and in order. If something’s lost it’s sent again, and everything behind it waits. It also slows me down if the other side or the network can’t keep up. UDP sends single packets and promises nothing. So files and pages over TCP, and games and calls over UDP, because there late is worse than lost. And TCP doesn’t keep my messages apart, so I have to mark where each one ends.', 'A game over UDP has one message that must arrive. How do you do that?')}
${ask('Your service gets slow under load. What do you look at?', 'The p99 and not the average, and how it grows with the load. Then whether there’s a queue somewhere that keeps getting longer, since then more’s coming in than going out, and waiting won’t help. A trace shows me which service the time’s spent in. Then I put limits on the queues, so that it says no early and doesn’t die slowly, and only then do I make the slow part faster.', 'All the queues are empty and it’s still slow. What now?')}
${ask('How does TCP decide how fast to send?', 'It keeps a window, how many packets may be on their way. As long as it’s going well, it grows, and quickly at the start. When something’s lost, it’s halved. That way it feels its way up to what the line can carry, and several connections end up with about the same share, without knowing about each other. The receiver can also set a limit, with how much room it’s got.', 'Why’s a download from far away slow, even on a fast line?')}`,
project: { name: 'badline', goal: 'A small program between client and server that makes the network bad, so that you can see what holds.', stages: [
 ['l2', 'just pass it on', '<p>Before it can be nasty it has to be nice. Write a program that listens on a port, connects to a server for each client, and passes every byte on, in both directions. With <code>asyncio</code> it’s about 25 lines.</p><p>Put it in front of your own web server and open the page through it. Then send a really big file through, and compare the hashes.</p>', ['The page comes through, and nothing’s changed.', 'A file of 100 MB has the same hash on both sides.']],
 ['C4-2', 'and now be nasty', '<p>Give it some options. <code>--delay 200</code>, in milliseconds. <code>--jitter 100</code>, so that it’s different each time. <code>--rate 50k</code>, bytes a second. <code>--cut 0.05</code>, and then one connection in twenty breaks off in the middle.</p><p>Send 200 requests through for each of those and print the p50, the p95 and the p99, with the function that you’ve just written.</p>', ['The delay that I measure is the one that I asked for.', 'I have a table where the p50 looks fine and the p99 doesn’t.']],
 ['C4-3', 'who’s still standing?', '<p>Now put it between the parts of your own projects. Chronoscope and its client. A worker and his queue. The servers with the carts. Write down for each what you think will happen.</p><p>You’ll probably find somebody who waits for ever. Give every call a limit. And only try again where you know that twice does no harm.</p>', ['I found at least one weak spot in a project of mine, and repaired it.', 'Every call over the network in that project has a time limit.']],
 ['C4-9', 'normal, slow, broken', '<p>The README has one command and a table with three rows. And be honest about one thing: it can’t lose single packets, because TCP hides those from it. Your simulator from the lab can. Link to both.</p>', ['README and tests are on GitHub, with one commit for each stage.', 'I explained out loud what a client should do if no answer comes.']]] },
tasks: {
'C4-1': { title: 'Put it back together', task: 'Messages come over the network, and the network doesn’t know what a message is. It only knows bytes, in pieces of any size. In front of each message there’s its length, and you put it back together.</p><p>The message “hi” is 0 0 0 2 h i. Send it in three pieces: 0 0, and then 0 2 h, and then i. After which of them may you give something back?',
  hints: ['You’re in one of two situations. You’re waiting for the four bytes, or for the message.', '<code>DataView.getUint32(i, false)</code> reads the big end first.', 'If it’s too long, when do you say so, before its bytes have arrived or after?'],
  done: ['All checks pass.', 'I measured how long a message of one megabyte takes when it comes byte by byte, and I know how often my buffer’s copied.'] },
'C4-5': { title: 'A real one', task: 'A real server. It gets messages with their length in front, and answers in capital letters.</p><p>Write it the obvious way first, with <code>reader.read()</code>, and take whatever comes for a message. Then send “hello” in two halves. Look at what comes back. Now you know what <code>readexactly</code> is for.', teach: `
<p>Write <code>wire.py</code> with <code>async def handle(reader, writer)</code>. For each connection: read four bytes for the length, the big end first, then that many bytes, and answer with a message that has the same bytes in capital letters. If the length’s more than 1 MiB, close the connection.</p>
<p>Run the checker on the obvious version too, and see which of the checks it fails. Then use <code>readexactly</code> and <code>drain</code>. And only try this against your own server, on your own machine.</p>`,
  hints: ['<code>asyncio.IncompleteReadError</code> means that he left in the middle of a sentence. That’s not your mistake.', 'What does <code>drain</code> wait for?'],
  done: ['6 of 6 from the checker.', 'I know which checks the first version failed, and why.', 'I compared it with one that has a thread for each client, and have p50, p95, p99 and memory for both.'] },
'C4-4': { title: 'Slower, please', task: 'Somebody’s making things faster than somebody else can use them. If you let the pile grow, the program dies. So build a queue that makes the fast one wait.</p><p>It has room for one thing. Two <code>put</code> in a row, and the second one has to wait. Then a <code>get</code>. Who’s awake now, and in which order?',
  hints: ['Two lists of people who are waiting, one on each side. Can there be somebody in both at the same time?', 'If somebody’s already waiting to take something, does the thing have to go into the queue at all?'],
  done: ['All checks pass.', 'I worked out what happens to the memory without a limit, if 1,000 a second come in and 900 go out.'] },
'C4-2': { title: 'The unlucky one', task: '“100 milliseconds on average” hides the customer who waited for five seconds. Work out what the slowest one in a hundred sees. First exactly, and then from nothing but a few counts.</p><p>Take ten times, 1 to 10. The 50th percentile’s the fifth value, and the 95th is the tenth. Why the tenth? Work it out with the formula in the contract.',
  hints: ['You’re looking for the one at p/100 of the total. In which range is he, and how far into it?', 'And if he’s in the last range, which has no upper end? What can you say about him?'],
  done: ['All checks pass.', 'I know how far off the estimate can be, and how I’d choose the ranges for a limit that I care about.'] },
'C4-3': { title: 'A number that travels along', task: 'One request goes through five services, and there’s a number that goes with it. Read it from the header, check it, and pass it on.</p><p>Take the example from the checks and cut it into its parts with a pencil. Version, trace, parent, flags. That’s 2, 32, 16 and 2 characters, with a dash in between. Then write it.',
  hints: ['First the length, and whether the dashes are where they should be. Then each part.', 'In what you send on, which of the two ids is a new one?'],
  done: ['All checks pass.', 'I put OpenTelemetry into my service and a worker, and have a trace with both in it.'] },
'C4-6': { title: 'The network, parts 1 and 2', task: 'In part 1, machines find the way through a network, and nobody has a map. In part 2, your data arrives complete and in order, although packets get lost, come twice, and overtake each other.</p><p>Draw a triangle with a cost on each side. Each corner tells its neighbors what it knows. Do it round by round, on paper, until nobody has anything new to say. How many rounds was that?', teach: `
<p>Copy the starter once, and keep it for the next one. <b>Part 1.</b> <code>linkStateTable</code> works on the whole map, and it only uses a cable if both ends still say that it’s there. <code>DVNode</code> only talks to its neighbors. It remembers the first step and the cost, and with split horizon it leaves out what it’s got from the one it’s talking to. The checker makes random networks, compares everybody’s table with the shortest ways, cuts a cable, and looks again.</p>
<p><b>Part 2.</b> The <code>Receiver</code> hands over each number once and in order, and after every packet it says how far it’s got. The <code>Sender</code> never has more than <code>window()</code> on their way, has a timer for each, and when it hears the same number for the third time it sends again right away. When something fails, it prints a seed, and with <code>--seed</code> you get exactly the same again.</p>`,
  hints: ['If your way goes through somebody and he tells you something new, believe him, even if it’s worse. He <i>is</i> the way.', 'And if he stops mentioning a place?', 'The sender only moves on when somebody’s confirmed something new. Count how often you hear the same number, and start again when it moves.'],
  done: ['8 of 8 for part 1 and 6 of 6 for part 2.', 'I wrote down how many messages it took to count to infinity, with split horizon and without.'] },
'C4-7': { title: 'The network, parts 3 and 4', task: 'If everybody sends as fast as he can, nothing gets through at all. So your sender feels its way. A bit faster each time, and half as fast when something’s lost.</p><p>Draw the window. 1, 2, 4, 8, and at 16 something’s lost. What’s next? Go on drawing until you see the saw.', teach: `
<p><b>Part 3.</b> <code>AIMD</code> keeps <code>cwnd</code> and <code>ssthresh</code>. Below the threshold it’s one more for each confirmation, above it 1 / cwnd. Half at the third repetition, and back to one if the timer runs out. Your sender from part 2 takes it as <code>opts.cc</code>. The checker lets two of them share a line. It has to be busy at least 85 percent of the time, and it has to be fair, with a number of at least 0.95. That number’s (Σx)² / (n Σx²). It’s 1 if they all have the same, and 1/n if one of them has everything.</p>
<p><b>Part 4</b> is the box in the middle: throwing away early, leaving a mark, and the credit.</p>`,
  hints: ['Below the threshold, one more for each confirmation means twice as many in the next round.', 'If a queue’s empty, its credit’s gone. And if it’s skipped it doesn’t get any.'],
  done: ['5 of 5 for part 3 and 4 of 4 for part 4, and <code>node check_netlab.mjs all</code> passes ten times in a row.', 'I have a picture of the saw, from my own numbers.', 'I ran two of them with a queue of 4 packets and not 48, and I can explain what happened.'] },
'C4-8': { title: 'With a pencil', task: 'Twelve questions about ways, windows and queues.</p><p>To warm up: eight packets for each round trip, and a round trip takes 100 ms. So that’s 80 packets a second. With 1,000 bytes each, it’s 80 KB a second.',
  hints: ['If it’s about counting to infinity, make two columns, one for each of them, and a row for every message.'],
  done: ['I checked every answer, and for each miss I found the step where it went wrong.'] },
'C4-9': { title: 'Who should notice first?', task: 'The line’s full. Who should notice that first, the senders, or the box in the middle? The way it is, a sender only notices when something’s been thrown away. In under a page: what does that do to the waiting time, and to several of them at once? What changes if the box throws away early, or leaves a mark? Why’s that so hard to bring into the whole Internet? And where would you use it anyway? Argue with the runs from your own lab.</p><p>Look at your queue without any tricks. Is it nearly always full? And what does that mean for somebody who only wants to send one tiny packet?',
  hints: ['Run it with a long queue, and measure how long the packets stand in it.'],
  done: ['I wrote it before I looked at the list, and marked it afterwards.'] }
}
});
}
}
