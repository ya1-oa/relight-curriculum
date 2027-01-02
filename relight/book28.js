// R2, R8, R10 and R11 as books (CP-0058). See book1.js.
{
const { run, runjs, more, a, ask, OLD, box, c, tab, rust } = window.BOOKKIT;
{
const o = OLD('R2');
BOOK('R2', {
why: `There’s a street with a thousand lamps, and each of them says “I’m here” once a second. If one of them goes quiet, you want to know within three seconds. That’s your next project. A thread for every lamp would be a lot of threads, and nearly all of them would be asleep. You’ve met the other way: one worker who turns to somebody else whenever he has to wait. Here you do it in Rust, with a library called Tokio, and the compiler’s watching what the workers share. And at the end there are two things that even people who’ve done this for years get wrong: what really happens when you cancel something, and how you test a waiting time of thirty seconds without waiting.`,
order: '1 2 3 4 R2-1 5 6 7 8 R2-3 9 R2-2 10 R2-4 11 12 v',
lesson: `
<h3>1. Nothing has happened yet</h3>
${rust('In which order do the lines come? Which one surprises you?', o.pre[0])}
<p>You call <code>tea</code>, and there’s no tea. “Nothing has happened yet” comes first. What you’ve got in your hand is a <b>future</b>, a recipe for tea. It only gets going when somebody waits for it, with <code>.await</code>.</p>
<p>And with <code>join!</code> there are two at once. Black starts, and then it has to wait, so mint starts. Nobody made a second thread for that.</p>
<p>What if you forget the <code>.await</code>? Then nothing happens, at all, ever. Luckily the compiler mentions it.</p>

<h3>2. A few hundred bytes</h3>
<p>How’s that possible, without a thread? You’ve seen a pipeline with its little registers in between. It’s rather like that. The compiler takes your function and cuts it up at each <code>.await</code>, and between the pieces it only keeps what’s still needed later. For <code>tea</code> that’s the name, and where it was.</p>
<p>So somebody who’s waiting takes a few hundred bytes. A thread needs room for a whole stack, even if it’s only standing there. With ten thousand of them you notice.</p>
<p>And if something should go on by itself, give it to <code>tokio::spawn</code>. Maybe it runs on another thread then. So it has to <i>own</i> what it’s using, or share it through an <code>Arc</code>, which is a pointer that counts how many people have it. If you forget that, it won’t compile, and the message is long. It’s right, though.</p>

<h3>3. Three ways for it to end</h3>
<p>The lamps send messages, and the network doesn’t know what a message is. So there’s a length in front. You’ve done this twice by now, in two languages. But this time look closely at how it <i>ends</i>, because there are three ways, and lots of programs mix them up.</p>
<p>It ends between two messages. Goodbye, all’s well. Or it ends in the middle of one, and then something’s been cut off, and that’s an error. Or the length’s larger than you’d allow. Say no before you go and get the memory, or somebody makes you reserve four gigabytes with four bytes.</p>
${rust('Which of the three do you see here?', o.pre[1])}

<h3>4. A network in a drawer</h3>
<p>Did you notice that there wasn’t any network in that? <code>duplex</code> is a pretend connection, in memory. You write in at one end, and at the other it comes out.</p>
<p>It’s the best thing about writing <code>R: AsyncRead</code> and not <code>TcpStream</code>. Your function doesn’t know what it’s reading from. So a test can give it something that hands over one single byte at a time, or cuts off at exactly the wrong place, and it can do that a thousand times a second. Try that with a real cable.</p>

<h3>5. First the ticket, then the clock</h3>
<p>Two hundred requests come in, and you only want to work on ten at a time. There’s something called a <code>Semaphore</code>, and it’s like the numbers at the butcher’s, only that there are ten of them, and when you leave, you give yours back. You don’t even have to remember that. When it’s dropped, it’s back.</p>
<p>And there’s <code>timeout</code>, which gives something a certain time. So which one comes first?</p>
<p>First the ticket. If you start the clock while they’re still standing in line, the time in line counts as well. And then, on a busy day, <i>everybody’s</i> time is up before it’s their turn. You’ll have a server that’s working at full speed and never gets anything done.</p>

<h3>6. Fifty dollars</h3>
<p>So the time’s up. What becomes of the one who was working? Does somebody tell him? Does he get an error?</p>
${rust('The money was taken from the one account. Has it arrived in the other?', o.pre[2])}
<p>Fifty are gone. Nobody told him anything. He was simply <i>dropped</i>, in the middle of a sentence, at the <code>.await</code>. He’s never called again. His things are cleaned up, politely, and the money’s nowhere.</p>
<p>That’s how it is with every single <code>.await</code> that you write. It may be the last thing that the function ever does. So ask yourself at each of them: if it stops right here, what’s half done?</p>

<h3>7. What to do about it</h3>
<p>There are two ways. Do both halves without an <code>.await</code> in between, and then there’s no place where he could be dropped. Or put the work into a task of its own, with <code>spawn</code>. That runs to the end, even if nobody’s waiting for it any more.</p>
<p>And there’s the same trap in a place where you’d never look. You’re reading a length, four bytes. Two of them are here. And now the time’s up. Those two bytes are gone, and they’re gone for good. So the next time somebody reads, he takes bytes 3 and 4 for the beginning, and from then on everything’s nonsense. What’s been half read belongs in a buffer that lives longer than the one who’s reading.</p>
<p>If you ever have to find out why a server starts talking gibberish on busy days, think of this page.</p>

<h3>8. Who owns the list?</h3>
<p>Everybody wants to know which lamps are on. There’s one list, and a thousand tasks. You could put a lock around it: <code>Arc&lt;Mutex&lt;HashMap&lt;…&gt;&gt;&gt;</code>. It’s simple, and for something short it’s right. There’s only one thing to watch. Never hold it across an <code>.await</code>. You’d be standing in the doorway with the key in your hand, waiting for a package.</p>
<p>Or you give the list to one single task. It’s <i>his</i>. And everybody else writes him letters. He takes one after the other, so nothing can ever come in between. That’s called an <b>actor</b>. It’s a bit more to write, and it’s good when one thing takes several steps.</p>
${box('A counter for visitors, a table in a card game, and the settings of the program. Lock or actor?', 'For the counter, a lock, or even less. For the card game an actor, because one move’s several steps and nobody may look in the middle. And the settings are read all the time and hardly ever changed, so take a lock that lets many people read at once.')}

<h3>9. Going home</h3>
<p>Somebody presses Ctrl-C. Your server has sixty guests. What now?</p>
<p>You know what it should do. Let nobody in any more, let everybody finish his sentence, and then close. With <code>tokio::select!</code> you can wait for several things at once: the next message, or the three seconds, or the signal. Whichever comes first, wins.</p>
<p>And the others? They’re dropped. So you’ve got the page with the two bytes again. Was somebody just in the middle of reading a message, when the signal came?</p>

<h3>10. Thirty seconds in no time</h3>
<p>“After thirty seconds of silence, hang up.” How do you test that? You could wait for thirty seconds, each time, and after a week you’ll have commented out the test.</p>
${rust('How long does this really take?', o.pre[3])}
<p>Thirty seconds on its clock, and next to nothing on yours. Tokio can stop the clock. When everybody’s only waiting, it just jumps ahead to the next thing that’s going to happen. And it comes out the same every time.</p>
<p>That’s the kind of thing that changes what you <i>dare</i> to build.</p>
${more(`${a('https://tokio.rs/tokio/tutorial', 'The tutorial of Tokio')}, in which you build a small Redis. Read the part about “select” twice.`)}

<h3>11. One who blocks</h3>
<p>Before you measure anything, do this once. Take a few tasks on one single thread, and in one of them write <code>std::thread::sleep</code>, the ordinary one. Everybody stands still. It’s the same mistake as in Python, and it looks just as innocent.</p>
<p>And then open ten thousand connections to your own server, and let all of them be silent. How much memory does each of them take? It’s a number that’s worth having in your pocket.</p>
<p>And when you compare it with your Python: same work, same machine, same number of clients, both built for speed. And is the client fast enough, or are you measuring <i>it</i>? Write down what has to be the same before you start.</p>

<h3>12. Saying it out loud</h3>
${ask('How does async work in Rust?', 'An async function returns a future, and that’s a small state machine with a state for each await. It does nothing until somebody polls it. A runtime like Tokio has a few threads and polls those that have something to do, and when one has to wait, it takes the next. So a waiting task costs a few hundred bytes. What mustn’t happen is that one of them blocks the thread, with a long calculation or an ordinary sleep.', 'When would you rather take threads?')}
${ask('What happens when an async operation is cancelled?', 'The future’s dropped at the await where it was. Nothing inside is told, it just doesn’t go on, and its variables are cleaned up. So whatever’s half done stays half done. I check at each await what that would mean, keep changes that belong together without an await between them, or move them into a spawned task. And bytes that are half read live in a buffer outside.', 'How do you clean up something that itself needs an await?')}
${ask('How do you protect a server from bad clients?', 'A limit on the number of connections, a largest message that’s checked before I get memory for it, a time limit for silence and for slow senders, and bounded queues, so that one who doesn’t read can’t fill my memory. Mistakes end that one connection and no other. And I test all of it with a pretend network and a clock that jumps.', 'And if there are ten thousand of them, each sending one byte a minute?')}`,
project: { name: 'lampd', goal: 'A server to which many lamps report, and which notices when one goes dark.', stages: [
 ['R2-1', 'one lamp', '<p>Write the server, and a pretend lamp that says something once a second. When the server hears from it, it prints a line.</p><p>Then make the lamp nasty. It sends its message one byte at a time, with a pause after each. And once it says that it’s about to send four gigabytes.</p>', ['A message that comes byte by byte still arrives in one piece.', 'If somebody announces 4 GB, he’s turned away at once.']],
 ['R2-3', 'who’s on?', '<p>Now start a thousand of them. And add a second port, and whoever connects there gets the list of all the lamps.</p><p>Who does the list belong to, a lock or an actor? Decide, and write down why. And then connect somebody who reads very, very slowly. Do the lamps notice?</p>', ['I’ve decided, and my reason’s in the code.', 'Somebody who reads slowly doesn’t slow down the lamps.']],
 ['R2-2', 'three seconds', '<p>Some of them go quiet, and some send nonsense. After three seconds without a word, a lamp counts as dark. Test that with the clock that jumps.</p>', ['The test for the three seconds takes no time at all.', 'One bad lamp doesn’t bother the others.']],
 ['l11', 'ten thousand', '<p>How much memory and how much of the processor do a thousand lamps need, and ten thousand? Put a table into the README, and a drawing: who are the tasks, and who writes letters to whom?</p>', ['The numbers in the README are from my own machine.', 'I explained out loud what happens when the time runs out in the middle of a message.']]] },
tasks: {
'R2-1': { title: 'Twenty at once', task: 'Messages over the network, and many connections at the same time. And then twenty requests, and one of them’s slow and one of them fails, and the others shouldn’t notice.</p><p>Write a message into a buffer and read it back. Then cut off the very last byte. Now it has to be an error. And it mustn’t just sit there and wait.', teach: `
<p>In a crate called <code>wire</code>, with Tokio, write <code>write_frame</code>, <code>read_frame</code> with a largest length, and <code>fetch_all</code>, just as the first lines of the checker say. It’ll hand you the bytes one at a time, in uneven pieces, and all at once. It cuts the stream in the length and in the message. And the twenty run on a clock that jumps.</p>`,
  hints: ['If it ends before the first byte of a length, that’s a goodbye. After the first byte it isn’t. So count what’s come.', '<code>join_all</code> gives back the results in the order in which you asked. Where does the limit go?'],
  done: ['4 of 4 from the checker.', 'I can say what becomes of the slow one when its time’s up, and what would be different with <code>tokio::spawn</code>.'] },
'R2-3': { title: 'A key, or letters', task: 'A lot of connections share one list of names. Do it with a lock. And then do it without: one task owns the list, and all the others write to it.</p><p>The test first. Ten tasks want the same name in the same moment, and exactly one of them gets it. Both of your versions have to pass that.',
  hints: ['A letter can have an envelope in it for the answer. It’s called <code>oneshot</code>.', 'Is there any place where you’re holding the lock across an <code>.await</code>?'],
  done: ['100 at once, with 10 names that are wanted twice, and the rule’s never broken, in both.', 'I wrote down where each of them could wait for ever, and which one I’d keep.'] },
'R2-2': { title: 'Sixty-four guests', task: 'A server for up to 64. When you stop it, it lets everybody finish, and then it closes. And a second program sees whether it can take it.</p><p>One guest, one message. Now press Ctrl-C while it’s answering. Does the answer still come? Write down what happens <i>now</i>, before you improve anything.', teach: `
<p>64 connections at most, and each message is sent back. If somebody’s said nothing for 30 seconds, he’s disconnected. On Ctrl-C nobody new comes in, what’s been started is finished, and then it ends. The client opens 50 connections and sends 1,000 messages on each.</p>`,
  hints: ['<code>tokio::select!</code> waits for the next message, the time and the signal, all at once. What becomes of a message that was half read?'],
  done: ['The client got back as many as it had sent.', 'I tested the 30 seconds with the clock that jumps.', 'I recorded how it goes home.'] },
'R2-4': { title: 'Really faster?', task: 'Is Rust really faster than Python here? Measure it, and be fair. The same work, the same computer, the same load.</p><p>Before anything else, write down everything that has to be the same. At least five things. Then write down your guess. And only then measure.',
  hints: ['<code>--release</code>.', 'Is the client fast enough, or are you measuring the client? Start two of them and see.'],
  done: ['I have messages per second, p50, p95 and the largest memory for both, and the versions.', 'My conclusion doesn’t go further than the numbers, and it names one thing that I didn’t measure.'] }
}
});
}

{
const o = OLD('R8');
BOOK('R8', {
why: `There’s a workshop with benches, and people book them by the hour. And it’s a bad day when two people turn up for the same bench at ten. You’re going to build the service that looks after that, in Rust, and it’ll never happen. You’ve built a web service before, in Python, and nothing that you learned there is wrong here: check what comes in, one place for the errors, and it mustn’t matter if somebody asks twice. So you’ll see what the language changes and what it doesn’t. And at the end you put the two next to each other, under the same load, and you may be surprised.`,
order: '1 2 3 R8-1 4 5 R8-2 6 R8-3 7 R8-4 8 9 v',
lesson: `
<h3>1. It’s never called</h3>
<p>Here’s a service with two addresses, in a library called axum. Read only the first lines of the two functions:</p>
${o.pre[0]}
<p>A function says what it needs, and it gets that, out of the request. <code>Json&lt;NewBooking&gt;</code>: I need a booking, as JSON. So what if somebody sends <code>{"bench": "two"}</code>? Then <code>create</code> is never called. He gets a 4-something, and your code doesn’t hear about it.</p>
<p>But from 11 to 10 comes right through. Those are two perfectly good numbers. It’s the meaning that’s wrong, and nobody’s checked the meaning.</p>

<h3>2. There’s only one door</h3>
<p>So make a second type, one that can’t be wrong:</p>
${rust('How could somebody make a <code>Slot</code> that ends before it begins?', o.pre[1])}
<p>He can’t. The two numbers are private, and there’s one single door, and somebody’s standing in it. So every function that’s given a <code>Slot</code> can just rely on it. You’ve done this in Python. There you had to trust people not to go around the door. Here the wall’s real.</p>
<p>And look at <code>overlaps</code>. From 10 to 12 and from 12 to 14 don’t overlap. It’s the half-open range again, and it’s one line.</p>

<h3>3. What they hear, and what you hear</h3>
<p>What can go wrong in your service? He sent nonsense. It isn’t there. The bench is taken. Or it’s your own fault. That’s four, so write four down. And then there’s one single place where it says what each of them turns into:</p>
${rust('What does the one who’s asking find out about the last one, and what stays inside?', o.pre[2])}
<p>He hears “our fault, number 77”. And you look for 77 in your log, and there it says that the database turned you away. With the password in it. He doesn’t have to know that.</p>
<p>And next year there’s a fifth. Then the <code>match</code> isn’t complete, and it won’t compile, and the compiler takes you to the place. If you’ve told it with <code>From</code> how to make one of those out of the database’s errors, a question mark’s enough everywhere else.</p>

<h3>4. Two stores, one test</h3>
<p>The functions that answer shouldn’t know where the data is. So write down what a store can do, as a trait, and build it twice. One’s in memory, for tests that take a millisecond. The other one’s PostgreSQL.</p>
<p>And then, and people forget this, run the <i>same</i> tests against both. If the one in memory lets you book the same bench twice, and the real one doesn’t, then your quick tests have been lying to you.</p>
<p>The library for the database is called sqlx, and it does something that I still find a bit uncanny. It checks your SQL while it’s <i>compiling</i>. Against a real database. If you’ve misspelled a column, you don’t have a program.</p>
${box('Your store in memory’s a HashMap with a lock. What can’t it promise that the database can?', 'It’s gone after a restart. And several changes at once, all of them or none, only if you hold the lock the whole time. So write down what the trait promises, and nobody will rely on more.')}

<h3>5. The same booking, twice, in the same moment</h3>
<p>Somebody books from his phone, in the elevator. The answer doesn’t come. So his phone sends it again. You know the remedy, he sends a key with it. But how does that look in a database?</p>
<p>It’s all in <i>one</i> transaction. Put the key in; it has to be unique. Was it there already? Then read the answer that’s stored with it, and send that. If not, do the work, and store the answer. And if both of them come at the very same moment? The second one tries to put in the same key, and the database lets it wait until the first is done. And then it finds the key, and the answer. You didn’t have to do anything.</p>
<p>If you’d made two transactions of it, you could crash between them. Then there’d be a key, and no answer. He could ask until Christmas.</p>

<h3>6. An onion</h3>
<p>Before a request gets to your function it goes through a few layers, like an onion. How large may it be? How long may it take? It gets a number, for the log. And then each of those is in one place, and nobody can forget it.</p>
<p>The order matters, and you can work it out. The size comes before anything that reads it. And the number comes before anything that writes to the log.</p>
<p>And if the time’s up, you know what happens now. Your function’s dropped, at an <code>.await</code>. If it was in the middle of a transaction, the database takes everything back, and that’s lovely. If it had just sent a mail, nobody’s going to take <i>that</i> back.</p>

<h3>7. Ten times faster</h3>
<p>You’ve rewritten it in Rust, and your code’s ten times faster. What does the one who’s booking a bench notice?</p>
${o.pre[3]}
<p>If the database takes four milliseconds, it was five, and now it’s 4.1. He notices nothing.</p>
<p>So say that, when you show somebody your numbers. And then say where it <i>does</i> help. It needs a lot less memory. The slowest one in a hundred is better, because there’s nobody who stops everything now and then to tidy up. And if there’s something to compute, it really computes.</p>
${more(`${a('https://docs.rs/axum/latest/axum/', 'The documentation of axum')}, and ${a('https://github.com/launchbadge/sqlx', 'sqlx')}.`)}

<h3>8. Be a nuisance</h3>
<p>And then go and be a nuisance. A word where there should be a number. Nothing at all. Fifty megabytes. Twenty times the same booking, with the same key, all at once: one booking and twenty equal answers. And twenty <i>different</i> people who all want bench 3 at ten. Only one may get it. Who decides that? If your answer’s “my code does”, look again at what happens between the looking and the writing.</p>
<p>And put the two services side by side, the old one and this one. Which lines aren’t there any more? Which ones are new? That’s a better comparison than any number.</p>

<h3>9. Saying it out loud</h3>
${ask('How do you design errors in a web service?', 'I list the kinds once, as one type: bad input, not found, conflict, our own fault. In one single place each of them gets its code and its message. The client learns what he can change. For our own fault he only gets a number, and the details are in the log under that number. In Rust the compiler makes sure that no case is forgotten, and errors from libraries are converted, so the code stays short.', 'What do you log, and what never?')}
${ask('How do you prevent double bookings?', 'Not by looking first and writing afterwards, since two people can look at the same time. The database has to decide: a constraint that forbids overlapping ranges for the same bench. Then exactly one insert goes through, and the other gets a 409. And so that a retry isn’t a second booking, each request carries a key that’s stored in the same transaction.', 'How would you do it if the database had no such constraint?')}
${ask('Your team wants to rewrite a Python service in Rust. What do you say?', 'First I’d ask what the problem is, and measure. If most of the time’s spent in the database, users won’t notice. It pays if it’s computing a lot, if memory’s expensive, or if the slowest one percent hurts. Against it: the time, everybody has to learn it, and a rewrite brings back old bugs. If it does pay, I’d move one part that’s easy to cut out, and compare the two under real traffic.', 'They want to do it because it’s more fun. Is that a reason?')}`,
project: { name: 'benchbook', goal: 'A web service in Rust for booking benches, that never gives one bench to two people.', stages: [
 ['R8-1', 'a table of everything', '<p>Write the addresses, the answers and the errors down as a table. And then build them, with the store in memory. You can test all of it without opening a port.</p><p>Look at each 500 and ask yourself whether you’d show that to a stranger.</p>', ['Each line of my table has a test.', 'When it’s a 500, nothing from inside is in the answer.']],
 ['R8-2', 'bench 3 at ten', '<p>Put PostgreSQL behind the same trait. And then twenty people want the same bench at the same moment. Do that a hundred times in a row.</p>', ['Exactly one wins, each time.', 'The same tests run against both stores.']],
 ['R8-3', 'and if the database is gone?', '<p>Limits for the size and the time. A number for each request. And a page that says whether the service is well.</p><p>Then stop the database. What does that page say? And what does somebody hear who’s trying to book?</p>', ['Without a database it still answers quickly, and it’s honest about it.']],
 ['l8', 'side by side', '<p>Put it next to your chronoscope. How many lines, how fast, how much memory, and how many evenings. Be fair to both of them.</p><p>And then write one sentence: “I’d take this one when …, and that one when …”.</p>', ['The README has the table, and my recommendation.', 'I explained out loud who prevents the double booking.']]] },
tasks: {
'R8-1': { title: 'All the errors through one door', task: 'A small web service. Everything that goes wrong comes together in one place, and becomes a decent answer there. And you test it without opening a port.</p><p>One address, and it always says 404, as JSON, with your own error. When that’s green, the rest’s only more of the same. Take the observations from your chronoscope, or the bookings for the benches.',
  hints: ['One enum for the errors, and one <code>IntoResponse</code>.', 'What has <i>he</i> done wrong, and what have you? His are the ones with a 4.'],
  done: ['There are tests for 200, 400, 404, 409 and 500, with <code>tower::ServiceExt::oneshot</code>.', 'With a 500 the answer says nothing about the inside, and the log does.'] },
'R8-2': { title: 'Ten phones in an elevator', task: 'The service keeps its data, in memory for the tests and otherwise in PostgreSQL. And whoever sends the same order twice gets one.</p><p>Write the test. The same key, twice, at the same time. One of them makes something, and both get the same answer. In memory first, and then with the database.',
  hints: ['The key’s unique in its table, and it goes in with the same transaction as the record.', 'If a unique rule’s broken, PostgreSQL says 23505. What should he get to hear?'],
  done: ['Both of them pass the same tests.', 'Ten equal requests at once make one record, and all ten get the same answer.'] },
'R8-3': { title: 'Look after yourself', task: 'A service has to protect itself. From something huge, and from something that never ends. And it has to be able to say how it is.</p><p>Send it 65 KB, and see what happens now. Then set the limit. The answer should be 413, and not a crash. The body may have 64 KB at most, a request may take five seconds, and the health page asks the database, too.',
  hints: ['In tower-http there’s <code>RequestBodyLimitLayer</code>, <code>TimeoutLayer</code> and <code>TraceLayer</code>. In which order do they act?'],
  done: ['One test gets a 413 for something that’s too large.', 'In another one a slow function’s stopped, and the test doesn’t take five seconds.', 'I can show the lines in the log for one request, from beginning to end.'] },
'R8-4': { title: 'The two of them', task: 'The same service in Python and in Rust, under the same load. What’s really different? And how much of it’s the database?</p><p>First measure an answer that doesn’t need the database. And then one that does. Look at how much is left for the language.',
  hints: ['Run the client on other cores, or on another machine.', 'Do both of them ask the same database? Then how much of the time’s that?'],
  done: ['I have requests per second, p50, p95, p99, processor and memory, with two different numbers of connections.', 'My conclusion also says how long each of them took to write.'] }
}
});
}

{
const o = OLD('R10');
BOOK('R10', {
why: `Your program starts another program. It’s one line. There are at least five ways in which that line can ruin your night. The file has a funny name, and suddenly it’s a command. The program never ends. Or it writes a gigabyte. It waits for you, and you’re waiting for it. Or you’ve stopped it, and its children are still running. We’ll go through all five of them, and then you’ll build a runner that knows them, and then you’ll write ten nasty little programs that try to get around it. The ideas come from MIT’s 6.828 and 6.858, and you’ve met most of them by now, from the other side.`,
order: '1 2 3 R10-1 4 5 6 R10-2 7 8 R10-3 9 R10-4 10 v',
lesson: `
<h3>1. A file with a funny name</h3>
<p>Somebody gives you the name of a file, and you’d like to count the words in it. There’s a program for that. And the name is <code>notes.txt; echo HACKED</code>.</p>
${rust('One of the two runs a second command. Which one?', o.pre[0])}
<p>The first. It went through a shell, and the shell saw a semicolon. You’ve <i>written</i> a shell, so you know what it does with one. In the second, each part’s handed over by itself and nobody interprets anything. So there’s a file with a silly name, and it isn’t there, and that’s all.</p>
<p>The <code>--</code> says that there are no more options from here on. That’s for somebody who calls his file <code>-rf</code>.</p>

<h3>2. What does it inherit?</h3>
<p>Look at <code>env_clear()</code> in there. When you start a program, it gets all of your environment variables. All of them! And where did you put the password for the database, when you did the right thing and didn’t write it into the code?</p>
<p>So take everything away, and give it only what it needs. And <i>which</i> programs may be started at all, that’s in a list, and the list’s in your code. It never comes with the request. “It’s only the name of the tool.” Yes, and tomorrow the name’s <code>bash</code>.</p>

<h3>3. 65 kilobytes</h3>
<p>The program has two ways to talk to you. One’s for results and one’s for complaints, and each of them’s a pipe. And a pipe isn’t endless. There’s room for about 64 KB in it, and then whoever’s writing has to wait until somebody reads.</p>
<p>So you read all the results first, and then all the complaints. That’s tidy:</p>
${o.pre[1]}
<p>It’s written its complaints, 64 KB, and it’d like to write more, and it’s waiting for you. You’re waiting for its results. And there you both stand, and you’re both very patient.</p>
<p>In your tests it’s fine, because they only complain a little. It happens on the day when something’s really wrong, and then there’s a lot to say.</p>
${box('It’s writing for ever, and you only want the first megabyte. May you just stop reading?', 'No, then it gets stuck. Keep the first megabyte, go on reading, and throw the rest away.')}

<h3>4. How did it go?</h3>
<p>A program can end in two ways. It says a number itself, 0 if all’s well and something else if not. Or it’s killed. It touched memory that it shouldn’t have, or you’d had enough of it. Then there isn’t any number, and in Rust <code>status.code()</code> says <code>None</code>.</p>
<p>So don’t just say “it failed”. “The test said no” and “the test fell off a cliff” are two very different things to hear at night. And there are two more. It took too long. And it never started at all, because there’s no such program. Four kinds of bad news, and each one wants something else from you.</p>

<h3>5. The dead have to be picked up</h3>
<p>Ten seconds are over, and you’ve had enough, and you kill it. Done?</p>
<p>Not quite. When somebody’s dead, he stays on the list until his parent’s asked how it ended. Until then he’s a zombie. He doesn’t eat anything, he’s just <i>there</i>. If your server never asks, the list fills up, and one day nobody can start anything any more. You know that from your shell.</p>
<p>Make one, it’s easy. Start something that ends at once, don’t ask, and look at it with <code>ps</code>. There’s a word beside its name.</p>

<h3>6. And the children?</h3>
<p>The program that you’ve killed had started two others. You’ve hit <i>him</i>. They’re still running. And one of them’s holding the end of your pipe, so you’re still waiting for it to be closed.</p>
<p>So before you start it, put it into a group of its own. Its children will be in there as well. And then you don’t send the signal to him, you send it to the whole group:</p>
${rust('The shell starts a second <code>sleep</code>. How long does this take, and what’s left over?', o.pre[2])}
<p>The minus in front of the number means “everybody in this group”. In a real program you’d call the system directly for that, with the library nix, and not through a shell. Here it does no harm, because the number comes from us and not from a stranger.</p>

<h3>7. Against whom?</h3>
<p>All of that’s good against somebody who’s clumsy. What about somebody who’s mean? He still has your files. He has your network. He’s running as <i>you</i>.</p>
<p>There’s a site on which anybody can run a bit of Python, and somebody made a list of forbidden words, <code>import os</code> and so on. How long do you think it took until somebody wrote <code>__import__("o" + "s")</code>? Don’t look for bad words. Build a room in which there’s nothing to steal. Another user, no network, no files, a little memory and a little time. That’s what the walls from the container module are for, or a virtual machine.</p>
<p>So write at the top of your README which of the two it’s for. A lot of people have promised the second and built the first.</p>

<h3>8. Nobody was there</h3>
<p>It’s the middle of the night and something’s failed. Nobody was watching. So let it write a diary. One line for each thing that happens: it started, it said something, it ended, it was killed. Each has the time on it, and a number for the run. Only ever write at the end.</p>
<p>And take a clock that can’t go backward for that. Otherwise, once a year, something ends before it began.</p>
<p>From those lines you can play the whole thing back in the morning, over coffee, like a film.</p>

<h3>9. Two hundred</h3>
<p>And what does it cost to start a program? Somebody will tell you that Rust’s much faster at that than Node. Measure it. Start one that does nothing, two hundred times.</p>
<p>You’ll find that most of the time isn’t yours at all. It’s the operating system that’s making a process, and it doesn’t care in which language you’ve asked. And if you start two hundred <i>at once</i>, it isn’t two hundred times as long. Why not?</p>
<p>It’s the same with a lot of comparisons. Before you say which of two things is faster, find out who’s doing the work.</p>
${more(`${a('https://doc.rust-lang.org/std/process/struct.Command.html', 'Command in the standard library')}, and ${a('https://man7.org/linux/man-pages/man7/pipe.7.html', 'the manual page about pipes')}, the part with “Pipe capacity”.`)}

<h3>10. Saying it out loud</h3>
${ask('How do you run a command from a server safely?', 'Without a shell, with each argument handed over by itself, and only programs from a list of mine. The environment’s cleared, and it has a directory of its own. It has limits for time, memory and output, and both pipes are read at once. It’s in its own process group, so that I can stop its children too, and I always wait for it. If the code comes from a stranger, all of that’s not enough, and it goes into a container without network or into a virtual machine.', 'What could still go wrong?')}
${ask('Your program hangs when the child writes much. Why?', 'Probably I’m reading one pipe to the end, and the child’s writing to the other. A pipe holds about 64 KB. When it’s full the child blocks, and I’m blocked on the first one. So I read both at the same time, with two threads or async, or send both to one place. And if I only want the beginning, I still go on reading and throw the rest away.', 'How would you prove that that’s what it is?')}
${ask('What is a zombie process?', 'One that’s ended, and whose parent hasn’t asked for its exit status yet. It uses no memory to speak of, but it keeps an entry in the process table, so enough of them stop new ones from starting. The parent has to wait for its children. If the parent ends, process number 1 takes over and picks them up. And in a container that’s my program, unless there’s a little init.', 'And an orphan?')}`,
project: { name: 'saferun', goal: 'A program that starts other programs with limits, and reports exactly what became of them.', stages: [
 ['R10-1', 'what became of it', '<p>Make a command out of it:</p><pre>saferun --time 5 --output 1M -- program arguments</pre><p>The answer’s JSON. How it ended, how long it took, and whether you cut off what it said.</p>', ['It ended, it failed, it crashed and it was killed: those are four different answers.']],
 ['R10-2', 'ten nasty little programs', '<p>Write ten of them. One talks for ever. One sleeps for ever. One has children, and one has grandchildren. One closes its pipes and goes on. One won’t listen to SIGTERM. Think of four more.</p><p>They’re your tests. After each of them, look with <code>ps</code> whether anybody’s still there.</p>', ['After each of the ten, nobody was left.', 'The time limit’s right to within half a second.']],
 ['R10-3', 'in the morning', '<p>Write each run down as a list of events. And then draw it, as a line in the terminal or on a little page: here it started, here it said something, and here it was all over.</p>', ['From the log alone, I can see why a run ended.']],
 ['l9', 'what it doesn’t do', '<p>At the very top of the README it says what it <i>doesn’t</i> protect you from. And then comes the table with the ten nasty ones. In that order.</p>', ['What it can’t do is at the top.', 'I explained the full pipe out loud, with a drawing.']]] },
tasks: {
'R10-1': { title: 'Only from my list', task: 'Your program starts others, but only those that are on your list, and with limits. And then it says exactly how it went.</p><p>Only <code>echo hi</code> at first, and give back what it says, and its number. Then something that isn’t on the list. And then somebody who never stops talking.', teach: `
<p><code>run(spec)</code> gets a program from a fixed list, its arguments, a directory, and how much it may say. It clears the environment. It gives back the exit code or the signal, what the program said, and whether that was cut off.</p>`,
  hints: ['<code>Command</code> hands over the arguments directly. Who’d interpret the semicolon?', '<code>Read::take(cap)</code> stops after so many bytes. And what does the program do when nobody’s reading any more?'],
  done: ['There are tests for: a normal end, an exit code that isn’t 0, something that isn’t on the list, somebody who says 100 MB, and an argument with <code>; rm</code> in it that arrives just as it was.'] },
'R10-2': { title: 'And all of its children', task: 'It’s hanging. After five seconds you stop it, and everything that it’s started as well. Nobody may be left.</p><p>Take a shell script that starts a <code>sleep 100</code> in the background. Stop the script. And now look with <code>ps</code>. Is the sleep still there? That’s the problem that you’re solving.',
  hints: ['<code>process_group(0)</code> puts it into a group of its own. Then send the signal to the group.', 'When it’s dead, somebody has to ask how it ended. What does <code>ps</code> show otherwise?'],
  done: ['I have a test with somebody who sleeps, and one with somebody who starts another.', 'I have what <code>ps</code> says afterwards.', 'There are four answers: it ended, it was killed by a signal, it took too long, and it never started.'] },
'R10-3': { title: 'Play it back', task: 'For each run, write down what happened, one line for each event. And on a small page you can play it back like a film.</p><p>Write the lines for a run that goes well, by hand. There are about four. Are they enough to tell the whole story? If not, what’s missing?', teach: `
<p>One line of JSON for each event. And then a small page in TypeScript that shows them, like the one for your live search.</p>`,
  hints: ['Give each event the time since the start, from a clock that never goes back.'],
  done: ['I played back a run that took too long. One can see it talking, and then the end.'] },
'R10-4': { title: 'Who does the work?', task: 'Start 200 small programs, from Rust and from Node. What does that cost? And who’s really doing it, your program or the operating system?</p><p>Measure one start, twenty times. Multiply by 200. And then measure all 200 at once, and explain why it isn’t the same.',
  hints: ['Give both the same limits. Otherwise you’re measuring the limits.'],
  done: ['I have the total, what one start costs, and the largest memory, for both.', 'With a program that does nothing, I know how much of it’s the system.'] }
}
});
}

{
const o = OLD('R11');
BOOK('R11', {
why: `There’s a big difference between “it works on my machine” and a program that a stranger finds, installs and trusts. It’s a craft of its own. Nobody teaches it, and people who hire notice within a minute who knows it. So you take your wordcount, that small honest thing, and bring it out into the world properly. With a version number. With somebody who checks each change while you’re asleep. With something that proves that it really comes from you. And then you’ll explain it in three minutes, and write the heart of it again, from an empty file. It goes with the Cargo book and chapter 14 of the Rust book.`,
order: '1 2 R11-1 3 4 R11-2 5 6 R11-3 7 8 R11-4 9 10 v',
lesson: `
<h3>1. Today and tomorrow</h3>
<p>You build it today. Somebody else builds it tomorrow. In between, one of your libraries has brought out a new version. Have you both got the same program?</p>
<p>Only if it’s written down exactly which versions. That’s what <code>Cargo.lock</code> is for. Put it into Git. And then build with this:</p>
${o.pre[0]}
<p>If it would have to change anything in that file, it refuses. So what you’ve tested is what you bring out. You had this with the images, where somebody built it once more “with the same code”.</p>
${box('Does everybody get the same <i>bytes</i> then?', 'No. They get the same versions. But the name of your folder can end up in there, and the time. If you want to promise the same bytes, build it in two different folders and compare the hashes.')}

<h3>2. Three lines from the internet</h3>
<p>And there are some lines that people copy from each other:</p>
${o.pre[1]}
<p>They’ll tell you that this makes it smaller, and faster. Does it? For <i>your</i> program? Don’t believe me either. There are eight ways to switch those on and off. Measure how large it gets, how long it takes to build, and how fast it runs. Then you’ll know which ones are worth it, and the next time somebody copies them you can ask him.</p>

<h3>3. Somebody’s script</h3>
<p>One day somebody will put your program into a script. And from that day on, everything about it’s a promise. What the options are called. What’s written where. And the number at the end, because that’s the only thing his script looks at:</p>
${o.tab[0]}
<p>“There were differences” isn’t an error. It’s an answer, and the answer’s no. And if he’s called you with nonsense, that’s something else again. So three numbers.</p>
<p>And results go to one place, and everything else goes to the other. Otherwise there’s a warning in the middle of his data, and he’ll find it in three months.</p>

<h3>4. He’s only reading one line</h3>
<p>Here’s a mistake that nearly every program makes at first. Save this, and run it in your terminal with <code>| head -1</code> behind it:</p>
${rust('What happens if you leave out the match?', o.pre[2])}
<p><code>head</code> takes its line and goes home. You’re still talking, and the pipe’s closed. That’s nobody’s fault. He’s heard what he wanted to hear. So stop talking, and go quietly. If you use <code>println!</code>, your program panics, and prints something ugly about a broken pipe.</p>
<p>And for the options, take the library clap. It writes the help for you. Then test the finished thing from outside, the way that somebody else would call it. A file that isn’t there. A path with a space in it. Nothing at all.</p>

<h3>5. While you’re asleep</h3>
<p>You’ll forget to run the tests. Not today. But one evening, when it’s only a small change. So let a machine do it, each time. This goes into <code>.github/workflows/ci.yml</code>:</p>
${o.pre[3]}
<p>It looks whether it’s formatted. It looks whether clippy’s got something to say. And then the tests, on three systems. If your README says that it runs on Windows, somebody should have tried.</p>
<p>And run the same three commands yourself before you push. It’s a lot quicker than waiting for a machine in another state to tell you that there’s a space too many.</p>

<h3>6. What does that long number prove?</h3>
<p>Beside a download there’s often a long number, and it says SHA-256. You work it out for your file, and it’s the same. What do you know now?</p>
${o.pre[4]}
<p>That it arrived in one piece. You don’t know who <i>made</i> it. If somebody can put another file on that page, he can write another number next to it as well. Look at the third line: both were exchanged, and everything’s in order.</p>
<p>For that you need a signature, made with a key that isn’t on that server. You’ll build one of those a little later on.</p>

<h3>7. A computer that’s never heard of you</h3>
<p>And now the most important test. Take a computer that doesn’t know your project. Download your own program, and do what your own README says. To the letter. Don’t be clever.</p>
<p>It won’t work. There’ll be a tool that you’ve had for years and forgotten about, or a folder that exists only on yours. Half of all the mistakes only show up there.</p>
<p>And an hour after you’ve brought it out, you’ll find a typo in the help. May you quickly exchange the file? No. Somebody’s already got the old one, and now there are two different programs that are both called 0.1.0. Make it 0.1.1. Numbers are free.</p>
${more(`${a('https://doc.rust-lang.org/cargo/reference/profiles.html', 'Cargo’s build settings')}, ${a('https://clig.dev/', 'a guide to good command lines')}, which is a pleasure to read, and ${a('https://docs.github.com/en/actions', 'GitHub Actions')}.`)}

<h3>8. Three minutes</h3>
<p>Somebody asks: “So what have you built?” You’ve got three minutes. Don’t tell him what it can do.</p>
<p>Who had which problem? How’s it built, in three sentences? What was the other way, and why didn’t you take it? What can go wrong, and how did you test that? One number that you’ve measured. And what would you do differently today? He isn’t interested in word counts. He’d like to see how you think.</p>
<p>And then the hard one. Close everything. Open an empty file, and write the heart of it again. Wherever you get stuck, that’s something that you’ve had in front of you for weeks and never really understood. Now you know what it is, and that’s worth more than the program.</p>

<h3>9. Somebody else’s release</h3>
<p>Before you bring out your own, look at three programs that you use all the time and that you’ve downloaded from somewhere. Is there a hash? A signature? Would anybody have noticed if the file had been exchanged last Tuesday? Would you?</p>
<p>And then look at what each of them wrote when the version changed. “Bug fixes and improvements.” You know by now what you’d rather have read there. What’s new, what’s different, and what do I have to do about it?</p>

<h3>10. Saying it out loud</h3>
${ask('How do you release a program?', 'A tag starts it. A machine checks it out clean, runs the tests, builds it with the lock file for each system, makes hashes, and puts it up, and if the tag and the version don’t match, it stops. I write down what’s changed for the people who use it. Then I install it on a computer that doesn’t know the project, only with the README. And I never exchange a file, I make a new version.', 'You find a security hole in version 1.2, and 2.0’s out already. What do you do?')}
${ask('What belongs in a good pipeline?', 'What people forget: format, lints, tests, on every system that I promise, with pinned versions. The quick things first, so that it says no within a minute. It builds exactly one artifact, and that’s what goes out. And it has to be reliable, because if it’s sometimes red for no reason, nobody looks any more. I can run the same commands at home.', 'It takes forty minutes. What now?')}
${ask('What does a checksum tell the user?', 'That the file he has is the one that the checksum was made for, so nothing was damaged on the way. Nothing about who made it, since whoever can exchange the file can exchange the number. For that there has to be a signature with a key that isn’t stored in the same place, and he has to know from somewhere which public key’s mine.', 'And where does he know that from?')}`,
project: { name: 'wordcount 1.0', goal: 'A real release of a program of yours, which a stranger can install and check.', stages: [
 ['R11-2', 'half a page of promises', '<p>Write down what other people may rely on. The options, what’s written where, and the numbers at the end. Half a page. Then a test for each sentence, and it starts the finished program, just as he would.</p>', ['Each sentence has a test.', '<code>| head -1</code> ends quietly.']],
 ['R11-3', 'not on my laptop', '<p>You make a tag, and that’s all you do. It’s checked, it’s built for three systems, it gets its hashes, and it’s out. Try that with a version 0.9.0 first, because it won’t work the first time.</p>', ['The files were built by the machine, and not by me.', 'If the tag and the version don’t agree, it stops.']],
 ['l7', 'say nothing', '<p>Find somebody, and a computer that’s never heard of it, and let him install it. He only has your README. And you sit there, and say nothing.</p><p>It’s terrible. Write down each place where he stops and scratches his head.</p>', ['Somebody else installed it without asking me anything.', 'I repaired the README in each place where he’d been stuck.']],
 ['l9', '1.0', '<p>Write down what’s changed since 0.9, in <code>CHANGELOG.md</code>, for somebody who uses it. And then bring out 1.0.</p><p>And then your three minutes. Record it, sleep on it, listen to it, and do it once more.</p>', ['Version 1.0 is on the page with the releases.', 'I listened to my recording, and did it again.']]] },
tasks: {
'R11-1': { title: 'Five ways to build it', task: 'The same program, built in different ways. Which one’s the smallest and which one’s the fastest? And was it worth it?</p><p>Make a table: how it’s built, how large it is, how long it took to build, and how long it runs. Fill in debug and release. And then guess the others, and write the guesses down. Take your wordcount, with and without <code>lto</code> and <code>strip</code>, and run the tests with <code>--locked</code>.',
  hints: ['For the times there’s <code>hyperfine</code>, or Criterion.'],
  done: ['The table’s full.', 'I know which settings I’ll keep, and why.', 'I made the lock file out of date on purpose, and saw what <code>--locked</code> does.'] },
'R11-2': { title: 'What may he rely on?', task: 'Somebody’s using your tool in a script. For him, the number at the end and what you say are a promise. Test the promise.</p><p>Make a list: what could somebody else’s script depend on? And for each point there’s a test that starts the real program.',
  hints: ['<code>clap</code> for the options, and <code>assert_cmd</code> and <code>predicates</code> for the tests.', 'Complaints go to the error output. What would break otherwise?'],
  done: ['The tests start the program and look at the number, the output and the errors, for good input, for bad input and for a file that isn’t there.', 'If an option and the settings file don’t agree, the help says who wins, and there’s a test for it.'] },
'R11-3': { title: 'Three systems and a number', task: 'Each change is tried on three systems. And whoever downloads your program can check that it arrived as it was sent.</p><p>Start with <code>cargo test</code> on one system, and get that green. Then the other two. The release comes last. Don’t try to write it all at once, it’ll take you twenty pushes.',
  hints: ['A matrix with <code>ubuntu-latest</code>, <code>macos-latest</code> and <code>windows-latest</code>.', 'What does a number from the same page prove, and what doesn’t it?'],
  done: ['I have a link to a run that’s green, and one to the version that came out.', 'I downloaded one of the files, checked its number, and started it on a computer without Rust.'] },
'R11-4': { title: 'An empty file, again', task: 'Explain one of your Rust projects in three minutes, and record it. And then open an empty file, and write the heart of it once more. If you can do both, it’s really yours. At the end, judge both honestly.</p><p>Write three words on a card: problem, decision, proof. Nothing else. And then press the button.',
  hints: ['Practice once with the card, and then without it.'],
  done: ['I have the recording.', 'The new version passes the old tests.', 'I wrote down where I’d been stuck, and how I got on.'] }
}
});
}
}
