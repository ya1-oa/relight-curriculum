// P3 and P2 as books (CP-0053). See book1.js.
{
const { run, runjs, more, a, ask, OLD, box, c, tab } = window.BOOKKIT;
{
const o = OLD('P3');
BOOK('P3', {
why: `You type “cat” into a search field. For a moment you see cats. Then the cats are gone, and you’re looking at results for “ca”, which you never wanted. Nothing crashed. There’s no error anywhere. It only happens now and then, mostly when the network’s bad, and never on the developer’s own machine. In this module you build a search field that can’t do that, however slow the network is. For this you need to know in which order things happen in JavaScript, and it’s not the order in which they’re written. And you’ll find out what TypeScript does for you, and what it doesn’t, because a lot of people think it’s guarding a door that it has never even seen.`,
order: '1 2 3 P3-1 4 5 6 7 8 P3-4 9 10 P3-2 11 P3-3 12 13 v',
lesson: `
<h3>1. Three lines</h3>
<p>Three lines of JavaScript, each of them prints one letter. Write down the order before you run it.</p>
${o.pre[0]}
<p>C, B, A. Exactly backwards, and the A was supposed to come after <i>zero</i> milliseconds. What’s going on?</p>
<p>JavaScript only ever does one thing at a time, and it finishes what it’s started. Whatever else comes along, a click, a timer that’s run out, an answer from a server, has to sit down in the waiting room. When the present job is done, and only then, the next one gets called in.</p>
<p>So <code>setTimeout(f, 0)</code> doesn’t mean “now”. It means “as soon as there’s nothing else, please”. And our three lines are still one job. C is part of it. A has to wait until it’s over.</p>

<h3>2. The special waiting room</h3>
<p>And B? It was waiting too, and it came before A, although A had been there first.</p>
<p>There are two waiting rooms. In the big one sit timers, clicks, and data from the network. They’re called <b>tasks</b>. In the small one sits everything that comes after a <b>promise</b>, a thing that will have a value one day, and they’re called <b>microtasks</b>. And those with the small room have priority. Whenever a job is finished, everybody in the small room gets served first, and also whoever has just come in. Only when it’s empty does one from the big room get a turn.</p>
<p>The thing that goes round and calls them in is the <b>event loop</b>.</p>
<p>This has a good side. Nobody can interrupt you in the middle of a function. You don’t need any locks for that, and you’ll appreciate it after the next module. It has a bad side too. If one job calculates for three seconds, nobody gets called in for three seconds. No click works, no picture moves. The page is dead, and the user hits the button another eleven times, and all eleven clicks are sitting in the waiting room.</p>
${box('A microtask that always adds another microtask. What happens to the timers?', 'They never get a turn, and the page is frozen. The small room is never empty.')}

<h3>3. While the water boils</h3>
<p>You put water on, and while it’s heating up you set the table. That’s what <code>await</code> is for.</p>
${o.pre[1]}
<p>An <code>async</code> function runs like any other until it gets to its first <code>await</code>. There it steps aside, whoever called it goes on, and the rest of it sits down in the small waiting room. And it does that even if there’s nothing to wait for. <code>await null</code> is ready at once, and “pasta in” still comes after “table set”.</p>
<p>So every <code>await</code> is a place where you let others go ahead. It’s a polite thing to do. It also means that, when you’re back, the world may have changed.</p>

<h3>4. Minus sixty</h3>
<p>There’s a hundred dollars in the account. Two people withdraw eighty each, at the same moment. The program checks whether there’s enough.</p>
${o.pre[2]}
<p>It checked, twice. The first one looked, saw a hundred, and then it waited. While it waited, the second one looked, and saw a hundred as well. Then both took their eighty.</p>
<p>And this is with a single thread, where nobody can interrupt you. Nobody did. You stepped aside yourself, in the middle, between looking and taking. This kind of bug is called a <b>race</b>, and the next module has it in its full glory. Here the rule’s simple. Between checking something and changing it, don’t <code>await</code>.</p>
<p>There’s another thing that goes wrong with <code>await</code>, when you want to do something for each in a list. These three look alike:</p>
${c(`for (const x of xs) await f(x);
await Promise.all(xs.map(f));
xs.forEach(async x => { await f(x) });`)}
<p>The first does one after the other. The second starts all of them at once and waits until all are done. The third starts all of them and waits for nobody, so the next line runs while nothing’s finished, and if one fails, you’ll never hear of it.</p>
${box('You have 500 addresses to fetch. Which of the three?', 'None of them. One after the other takes forever, and 500 at once is an attack. You want eight at a time, and that’s what the next module builds.')}

<h3>5. The i that everyone shares</h3>
<p>You know this one from Python.</p>
${runjs('Two loops that look the same. Are they?', `
const out = [];
for (var i = 0; i < 3; i++)
  out.push(() => i);
console.log(out.map(f => f()));

const good = [];
for (let j = 0; j < 3; j++)
  good.push(() => j);
console.log(good.map(f => f()));
`)}
<p>A function keeps the variable, and not what was in it at the time. <code>var</code> makes one variable for the whole function, and when you look at it in the end, it’s 3. <code>let</code> makes a new one in every round.</p>
<p>So: <code>const</code> wherever you can, <code>let</code> where something has to change, and <code>var</code> never. If you see a <code>var</code> in somebody’s code, it’s from before 2015, or he learned it from something that was.</p>

<h3>6. Two equals signs too few</h3>
<p>Guess each of these before you look. I’ll wait.</p>
${o.pre[4]}
<p><code>==</code> doesn’t just compare. If the two are of different kinds, it first turns them into something else, by rules that nobody has ever been able to remember. An empty list equals false. So always write three. The one place where two are useful is <code>x == null</code>, which is true for null and for undefined and for nothing else.</p>
<p>And the numbers! <code>[10, 9, 1].sort()</code> gives 1, 10, 9. Without being told otherwise, it sorts them as text, and “10” comes before “9” the way “ab” comes before “b”. If your list only has numbers below ten in the test, you’ll find out from a customer.</p>

<h3>7. “Believe me”</h3>
<p>Now TypeScript, which is JavaScript with types written in. A tool goes through your code before it runs, checks that everything fits together, and finds a lot. Then it takes all the types out again. What actually runs is plain JavaScript, without a trace of them.</p>
${o.pre[5]}
<p>What does <code>as Task</code> do? It sounds as if it made a task out of something. It does nothing at all. It tells the tool: believe me, this is one. And the tool believes you. Then the server has a bad day and sends <code>{"error": "busy"}</code>, and two lines further on your program falls over, in a place that has nothing to do with it.</p>
<p>So the types prove that your own pieces fit together. About what comes in from outside they know nothing, and they can’t. The tool was finished and gone before the first byte arrived.</p>

<h3>8. Somebody at the door</h3>
<p>So put somebody at the door who really looks.</p>
${o.pre[6]}
<p>It goes in as anything and comes out as a task, or not at all. Everything behind that door can relax. Nobody in there has to ask again whether there’s a title.</p>
<p>It’s the same idea as in <code>csvdoctor</code>. And look at the message. “id: whole number, got "2"”, with the quotes, so you can see that it’s a text. Whoever gets that at two in the morning will think kindly of you.</p>
<p>In TypeScript, the parameter has the type <code>unknown</code>, which means that you can’t do anything with it before you’ve looked. There are libraries like zod that write such functions for you. Write two of them by hand first, and you’ll know what you’re getting.</p>
${box('The last one had <code>admin: true</code> in it and got through. Is that good?', 'Here it is. The function copies only the id and the title, so the rest stays outside. If you passed on x itself, admin would travel on into your program, and one day somebody would use it. For a form that a person fills in, it can be better to refuse fields that you don’t know, since they’re mostly typing errors.')}

<h3>9. Loading, and failed, and done</h3>
<p>A page that loads something usually has three variables: <code>loading</code>, <code>error</code> and <code>data</code>. So what does it mean if loading is true and there’s an error and there’s data as well? It doesn’t mean anything. But somebody forgot to set one of them back, and now the page shows a list with an error message above it and a little wheel that turns until you close the window.</p>
<p>Three switches have eight positions, and only three make sense. So don’t use three switches. Use one value that says which case it is, and that carries only what belongs to this case:</p>
${o.pre[7]}
<p>You can’t write down “ok” without data. There’s no way to <i>say</i> it. And in each branch the tool knows which fields are there.</p>
<p>The line with <code>never</code> is my favorite. Suppose that somebody adds a fourth case next year, “offline”. Then that line stops compiling, in every place that has forgotten about it. The tool walks him through the whole program, one place after another. Mathematicians would call this a union of disjoint sets. In TypeScript, it’s a <b>discriminated union</b>.</p>

<h3>10. Steps that aren’t allowed</h3>
<p>The same thing helps with something that lives longer. A job waits, runs, and is done, or it fails and is tried again. In each state it has other things to say for itself. One that’s running has no result yet, and one that failed has a reason.</p>
<p>If you keep all of it in one object with six fields, you’ll get jobs that are running and have a result from last time. If each state has its own fields, and only those, such a job can’t exist.</p>
<p>And then there are the steps between them. From “done”, nothing leads back to “running”. Write one function that takes a state and an event and gives you the next state, and that refuses everything else. There’s one door again, and everybody has to go through it. You know this from <code>remindme</code>, and here you’ll add the fields.</p>

<h3>11. Back to the cats</h3>
<p>So why did the search field show you the wrong thing?</p>
${o.pre[8]}
<p>You typed “ca”, and a question went out. You typed a t, and another one went out. The second answer came back after 20 milliseconds, and there were your cats. Then the first answer arrived, late, out of breath, and did what it had been told to do. It put its results on the page.</p>
<p>Each of the two did its job. Nobody asked whether anyone still wanted to know.</p>
<p>So give every question a number. When an answer comes, look whether it’s the one you asked last. If not, drop it. That’s one line, and it makes the result right. Set <code>safe</code> to true and see.</p>
<p>You can also cancel the old question when a new one goes out. There’s a thing called <code>AbortController</code> for that. It saves work, for you and for the server. But don’t rely on it alone. The old answer may have arrived already and be sitting in the waiting room, and then there’s nothing left to cancel.</p>
${more(`${a('https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Using_promises', 'MDN on promises')} and ${a('https://www.typescriptlang.org/docs/handbook/2/narrowing.html', 'the TypeScript handbook on narrowing')}.`)}

<h3>12. Things to break</h3>
<p>Make a page with a button and something that moves, a little animation in CSS will do. Let the button start a loop that calculates for three seconds. What stops? What doesn’t? Then cut the work into pieces with <code>setTimeout</code> in between, and try again.</p>
<p>Repair the account with the minus sixty, and leave both of the waits in there. There’s more than one way.</p>
<p>If you’ve got a TypeScript project, turn on <code>"strict": true</code> and count the errors. Then search it for the word <code>as</code>, and ask at each one: who checked that?</p>
<p>And explain the two waiting rooms to somebody who doesn’t program, with a real doctor’s office. If she asks why the people in the small room always go first, you’ve explained it well.</p>

<h3>13. Saying it out loud</h3>
${ask('Explain the event loop.', 'JavaScript runs one piece of work at a time, to the end. Timers, clicks and network answers wait in a queue of tasks. What follows a promise waits in a second queue, the microtasks. After each piece of work, all microtasks are run, including new ones, and then the next task. So a promise callback comes before a timer with zero milliseconds. And a long calculation blocks everything, including clicks and drawing.', 'What would you do with a calculation that takes three seconds? (A worker, or cut it up.)')}
${ask('Can there be races in JavaScript, with only one thread?', 'Yes, at every await. Between checking something and changing it, other code can run, and then the check is out of date. Two withdrawals can both see enough money. Or an old search answer arrives after the new one and overwrites it. I check and change without an await in between, or I give requests a number and only accept the latest.', 'And if there are two servers running the same code? (Then the database has to do it, in one step.)')}
${ask('What does TypeScript guarantee?', 'That my own code is consistent with the types I wrote, before it runs. At run time they’re gone. Data from a server, a file or a user isn’t checked at all, and “as” just switches the checking off. So at the border I check by hand or with a library, and turn unknown into a real type. After that the types are worth something.', 'When is “as” all right? What’s the difference between any and unknown?')}`,
project: { name: 'livesearch', goal: 'A search field in a page that never shows a wrong answer, however slow the network is.', stages: [
 ['l3', 'a really bad server', `<p>You’ll never see the bug if everything’s fast. So start with a server that isn’t. It answers after some random time, and now and then it doesn’t:</p>${runjs('Run it several times. In which order do the answers come?', `
const words = ['cat', 'car', 'cart', 'dog'];
function server(q) {
  return new Promise((ok, no) =>
    setTimeout(() => Math.random() < 0.2
      ? no(Error('server busy'))
      : ok(words.filter(w =>
          w.startsWith(q))),
      Math.random() * 300));
}
for (const q of ['c', 'ca', 'cart'])
  server(q).then(
    r => console.log(q, r),
    e => console.log(q, e.message));
`)}<p>Run it until the answer for “c” comes last. Somebody typing “cart” would now be looking at the results for “c”. That’s your bug, and you can call it up whenever you like. Save this server. It’s the most useful part of the project.</p>`, ['I’ve seen a wrong order with my own eyes.']],
 ['P3-4', 'it lies, too', '<p>Now let your server send nonsense from time to time. A number where there should be a text, a missing field, something that isn’t JSON. Put your function at the door, and let every answer go through it.</p><p>Nonsense should turn into an error with a name, something that the page can show later on.</p>', ['Nonsense never gets past this one function.', 'The message says which field was wrong.']],
 ['P3-3', 'the field and the list', '<p>Now the page. A field, and a list under it. Number the questions. Cancel the old one. And don’t send a question for every key, wait until nobody has typed for 250 milliseconds.</p><p>What the page shows is always one of four things: searching, results, nothing found, or an error. Keep it in <i>one</i> value, so that it can’t ever be two of them.</p>', ['However fast I type, it never shows results for an older word.', 'The four can’t appear together.']],
 ['l12', 'let them try to break it', '<p>Put it on GitHub Pages, and add a slider that says how slow the network is, and another one for how often it fails. Then anyone can try to make it show the wrong thing.</p><p>That’s a good thing to have in an interview. You hand over the phone, say “type fast”, and they’re playing with your work while you explain it.</p>', ['The page works on a phone.', 'I can explain the wrong order in one minute, with a drawing.']]] },
tasks: {
'P3-1': { title: 'In which order?', task: 'Small programs with timers and promises. Write down in which order they print, and only then look.</p><p>Make three columns on your paper: now, small room, big room. Put each <code>console.log</code> into one of them as you go through the program. Then read the columns from left to right.',
  hints: ['First the present job to its end. Then everybody in the small room, and also whoever comes in meanwhile. Then one from the big room.'],
  done: ['I wrote all eight down before I looked.', 'For each one I got wrong, I know which room the line was sitting in.'] },
'P3-4': { title: 'The man at the door', task: 'A text comes in from the network and says that it’s a task. Believe nothing. Go through it field by field, and if something’s wrong, say exactly where: <code>$.tags[1]: expected string</code>.</p><p>Start with two inputs: something that isn’t JSON at all, and <code>[]</code>, which is perfectly good JSON and not an object. Both have to give you an error and not a crash.</p><p>What you give back is a <i>new</i> object with only the fields that you know.',
  hints: ['Only <code>JSON.parse</code> goes into the <code>try</code>.', '<code>typeof null</code> and <code>typeof []</code> both say "object".', '<code>Number.isInteger</code> is false for a text, for NaN and for 1.5.'],
  done: ['All checks pass.', 'I can say where “as” is fine, and where only looking will do.', 'I wrote the signature in TypeScript, so that one can’t read <code>value</code> before one has asked for <code>ok</code>.'] },
'P3-2': { title: 'The life of a task', task: 'Waiting, running, done, failed, tried again, canceled. Your function gets a state and an event, and gives back the next state, or refuses. After three attempts, it’s over.</p><p>There are six arrows that are allowed. Draw them first. Then give each state only the fields that belong to it: one that’s running has no result, and one that’s done has.',
  hints: ['Make a new object for each state. If you copy the old one with <code>...</code>, you drag along fields that don’t belong there.', 'Two decisions, one inside the other: the state, then the event.'],
  done: ['All checks pass.', 'I have the drawing, with the event on each arrow and the condition on <code>retry</code>.', 'I wrote the same thing as a union in TypeScript, added a state, and read what the compiler told me.'] },
'P3-3': { title: 'Only the last one counts', task: 'Write something that you can wrap around any request. If it’s called again, the older call doesn’t count any more. And a second one that tries again a few times and can be stopped.</p><p>Do it without canceling first. Each call gets a number, and when the answer comes, compare. That alone makes the result right. Then add the canceling on top, which saves work.</p><p>An <code>AbortController</code> has a <code>signal</code> that you pass along with the work, and an <code>abort()</code> that says “never mind”. The work has to listen for it. If it doesn’t, its answer comes anyway. That’s why you need both.',
  hints: ['<code>Object.assign(new Error("aborted"), { name: "AbortError" })</code>', 'For <code>retrying</code>, let each attempt race against a promise that fails when the signal goes off.', 'Call <code>fn</code> right away. If it only starts one microtask later, the next call may cancel it before it has begun to listen.'],
  done: ['All checks pass.', 'I drew the first check as a line in time: two calls, the cancel, two answers, and which one’s shown.', 'I found a case where the cancel alone wouldn’t have helped.'] }
}
});
}

{
const o = OLD('P2');
BOOK('P2', {
why: `There are two hundred pages to download. One after the other takes a minute and a half. Most of that time your program does nothing but wait. So start them all at once? Then the server on the other end thinks it’s being attacked, and it’s right. In this module you write a command that gets them eight at a time, that’s polite when something fails, and that you can stop in the middle without breaking anything. And you’ll meet the nastiest kind of bug there is, the one that shows up once in a thousand runs and hides when you look. You’ll build a little machine in which you can replay it as often as you like, which is more than most people have who have to deal with it. That part follows MIT’s 6.828 and the book about its small operating system, xv6.`,
order: '1 2 3 4 P2-1 5 6 P2-3 7 P2-4 P2-2 8 9 10 11 12 P2-5 P2-6 P2-7 13 14 P2-8 v',
lesson: `
<h3>1. One cook or two</h3>
<p>You’re cooking by yourself. While the water heats up, you cut the onions. Two things are going on, and there’s only one of you. That’s called <b>concurrent</b>. If a friend comes in and cuts the carrots, two things really are happening at the same moment. That’s <b>parallel</b>, and for that you need two cooks.</p>
<p>So before you reach for anything, ask what your program does all day. Does it <i>wait</i>, for a disk or a server? Then one cook’s enough, if he’s well organized. Does it <i>calculate</i>? Then being organized doesn’t help, and you need more cooks.</p>
<p>Downloading is waiting. You can measure it, with <code>time</code>, and you know what the difference between real and user means. For our two hundred pages, it’ll be something like ninety seconds against one.</p>

<h3>2. Three ways in Python</h3>
${o.tab[0]}
<p>Why does only one thread at a time get to run Python? Because there’s a lock around the whole of Python, called the <b>GIL</b>. It protects Python’s own bookkeeping, and whoever wants to run a line has to hold it. So four threads that calculate take turns, and it isn’t any faster than one. It’s often slower. But a thread that’s <i>waiting</i> lets go of it, and that’s why threads are fine for downloads.</p>
<p>(Since 3.13 there’s also a Python without that lock. Not everything works with it yet.)</p>
<p>If you want to calculate on all cores, take processes. Each one has its own Python and its own memory, and so they can’t get in each other’s way. They also can’t see each other’s things, so you have to send everything back and forth, and that has its price.</p>
${box('You want to shrink 1,000 photos, and a library written in C does the work. Threads or processes?', 'Try threads first. Many such libraries let go of the lock while they calculate. Then the threads really run side by side, and you don’t have to send the pictures around. Measure both.')}

<h3>3. A doorman</h3>
<p>Save this as <code>fetch.py</code> and run it on your own machine. It doesn’t fetch anything yet. It only sleeps, as if it did.</p>
${o.pre[0]}
<p>Seven names, and each takes 0.2 seconds. One after the other, that’s 1.4. It says 0.6. Three at a time makes three rounds.</p>
<p>The <code>Semaphore(3)</code> is a doorman who lets in three, and everybody else waits outside until somebody leaves. You’ve met him in F1b, between the camera and the encoder. The <b>task group</b> is there to see that nobody gets lost. The program doesn’t go past the end of that block until all of them are done. And if one fails, it stops the others. Without it, they’d go on somewhere in the background, and you’d find out from the electricity bill.</p>
${box('100 downloads, half a second each, at most 8 at a time. How long?', '100 / 8 is 12.5, so 13 rounds, and that’s 6.5 seconds. One after the other it would be 50.')}

<h3>4. Two ways to ruin it</h3>
<p>There’s only one cook, so there are two things that you mustn’t do.</p>
<p>Don’t fall asleep at the stove. If one of the tasks calls <code>time.sleep(1)</code>, or calculates something for a second, all the others stand still. It doesn’t step aside, so nobody else gets a turn. It’s the frozen page from the last module. Every <code>await</code> is a place where others can go ahead, and a long stretch without one is a traffic jam.</p>
<p>And don’t swallow the word “stop”. When a task is canceled, it isn’t shot. It gets an error, <code>CancelledError</code>, at its next <code>await</code>, so that it has a chance to put things away. If you’ve got an <code>except:</code> around it that catches everything, it catches this one too, and then your task simply can’t be stopped. You press Ctrl+C, and it goes on.</p>

<h3>5. One plus one is one</h3>
<p>Two threads are counting visitors. For each visitor, they do <code>count += 1</code>. It’s a single line. What could go wrong?</p>
<p>It isn’t a single step. It’s three. Read the number, add one, write it back. And between any two of them, somebody else may be running. In the real world that happens once in a while, when you’re not looking. So here’s a little machine where you can make it happen. Each “thread” is a generator, and after every step it steps aside. Dice decide who goes next, and the same seed gives the same dice.</p>
${run('Two threads, each adds 1 three times. Is it always 6?', `
import random

def adder(mem):
    for _ in range(3):
        x = mem['n']        # read
        yield
        mem['n'] = x + 1    # write
        yield

def play(seed):
    rng = random.Random(seed)
    mem = {'n': 0}
    threads = [adder(mem), adder(mem)]
    while threads:
        t = rng.choice(threads)
        try:
            next(t)
        except StopIteration:
            threads.remove(t)
    return mem['n']

results = [play(s) for s in range(1000)]
for n in sorted(set(results)):
    print(n, results.count(n), 'times')
`)}
<p>Mostly it isn’t 6. Both read a 2, both work out 3, both write 3, and a visitor is gone. It’s called a <b>race condition</b>, since it depends on who gets there first. In a real program there’s much less time between the two steps, so it may go wrong once in a million. That’s worse. You’ll never see it, and your customer will.</p>
<p>How many could be lost at most? It’s a nice puzzle. The answer’s not 3.</p>

<h3>6. A rule for the key</h3>
<p>So put a lock around it. Only one can hold it, and the others wait: <code>with lock: count += 1</code>.</p>
<p>People say “this lock protects that variable”. It’s a bit more subtle. There are two accounts, with 200 dollars together, and a transfer. First it’s taken out of one, and then it’s put into the other, and in between there are 190 dollars in the world. The rule “together it’s 200” is broken for a moment. That’s all right, as long as nobody looks. So what a lock protects is a <i>rule</i>. You may break it while you’re holding the key, and it has to be true again when you give the key back.</p>
<p>From this you get the rest. Everybody who touches those accounts needs the key, also somebody who only wants to <i>read</i>. And if a rule is about two things, one key has to cover both.</p>
<p>And if you need two keys? Ann sends money to Bob, and at the same moment Bob sends some to Ann. Ann’s transfer holds the key to her account and waits for his. Bob’s holds his and waits for hers.</p>
${run('In which order of the keys can they block each other forever?', `
import itertools

def stuck(plan, wants):
    held, pos = {}, [0, 0]
    for t in plan:
        if pos[t] < 2:
            key = wants[t][pos[t]]
            if key not in held:
                held[key] = t
                pos[t] += 1
        if pos[t] == 2:
            for k in wants[t]:
                held.pop(k, None)
    return min(pos) < 2 and len(held) == 2

plans = list(itertools.product(
    (0, 1), repeat=8))
for name, wants in [
        ('A B and B A', ['AB', 'BA']),
        ('A B and A B', ['AB', 'AB'])]:
    n = sum(stuck(p, wants)
            for p in plans)
    print(name, 'stuck in', n,
          'of', len(plans))
`)}
<p>If everybody always takes the keys in the same order, say, the account with the smaller number first, there can’t be a circle of people waiting for each other. It’s one line of code, and it’s the whole cure for a <b>deadlock</b>.</p>

<h3>7. All back at once</h3>
<p>A server’s overloaded and sends errors to a thousand clients. All of them are well-behaved programs. They wait for exactly one second and try again. What happens?</p>
${o.pre[2]}
<p>A thousand in the same tenth of a second. It’s knocked down again, and again after the next second, by nothing but good manners.</p>
<p>So wait longer each time, 0.1 seconds, then 0.2, 0.4, 0.8, up to some limit. That’s called <b>exponential backoff</b>. And roll dice for how much of it you really wait, so that they don’t all come back together. That’s <b>jitter</b>.</p>
<p>And ask whether it makes sense at all. If the page doesn’t exist, it won’t exist in two seconds either. If you were sending money, be sure that sending it twice does no harm. And stop at some point. There’s a kind of outage that consists of nothing but programs trying again.</p>

<h3>8. The key itself</h3>
<p>How does one build a lock? You’ve got a place in memory, 0 for free and 1 for taken. So: look whether it’s 0, and if it is, write a 1.</p>
<p>You see it by now, don’t you? That’s two steps. Two threads look, both see a 0, and both write a 1. We’ve built a lock with the same hole in it that it’s supposed to close.</p>
<p>You can’t get out of this with cleverness alone (well, one can, and it’s painful). So every processor has an instruction that does both at once. You hand over a 1, and you get back what was there before, in a single step that nobody can get into. If you got a 0, the lock was free, and it’s yours. If you got a 1, it was taken already, and your 1 has changed nothing. Try again.</p>
<p>That’s a <b>spinlock</b>, since you go round and round until you get it. It’s one line, and everything else in the world that’s called a lock is built on top of it. You’ll write it in the lab.</p>

<h3>9. The one who slept forever</h3>
<p>Going round and round is fine for a microsecond. If you have to wait for a picture from a camera, it’s silly. You’d rather sleep and have somebody wake you up.</p>
<p>Read this slowly. The encoder looks for a picture. There’s none. So it’s going to sleep. But before it’s quite asleep, the camera puts a picture there and calls out, “wake up!”. Nobody’s sleeping yet, so nobody hears. And then the encoder falls asleep. There’s a picture right in front of it, and nobody’s ever going to call again.</p>
<p>It’s called a <b>lost wakeup</b>. Looking and falling asleep would have to be one step. And they can be, with a lock. Hold the key while you look, and give it to the one who puts you to sleep. He lets go of it only when you’re safely asleep. The camera needs the key to put a picture there, so it can’t get in between.</p>
${o.pre[4]}
<p>In Python, that’s a <code>Condition</code>. And look at the <code>while</code>. Why isn’t it an <code>if</code>? Perhaps two were woken up, and the other one was faster and has taken the picture. So look again when you’re awake. Always.</p>

<h3>10. What’s a thread, really?</h3>
<p>How can a processor leave one thread and go on with another? What does it need to remember?</p>
<p>Very little. Where it was in the program, and what was in the registers. It writes those down, loads the ones of the other thread, and goes on there as if nothing had happened. That’s called a <b>context switch</b>. You’ve been looking at it all along: a generator stops at <code>yield</code>, and knows where it was.</p>
<p>So the only question is who decides when. With threads, a clock interrupts you, a hundred times a second or more, at any place whatever, in the middle of a <code>count += 1</code>. With asyncio, nobody interrupts you. You step aside yourself, at an <code>await</code>. That’s why races between threads can be anywhere in your program, and in asyncio only where an <code>await</code> is. It’s the best argument for asyncio that I know, and it has nothing to do with speed.</p>

<h3>11. How many keys?</h3>
<p>One big lock for everything is simple, and it’s right. Only one can work at a time, though, so your eight threads stand in line.</p>
<p>One key for each account lets many work at once. Now you have a thousand keys, an order to keep, and a few new ways to make mistakes. In between there’s everything you like. A hash table with a hundred places could have ten keys, one for each ten.</p>
<p>Start with one. Then measure how long people stand in line for it. In most programs the answer is “hardly ever”, and you’re done, and you’ve saved yourself a lot of trouble. And if it isn’t, first look at what’s being done while somebody holds it. Very often there’s a log entry being written to a disk in there, or a call to another server, and if you move that out, the line is gone.</p>

<h3>12. The little machine</h3>
<p>The lab’s called <code>xvthreads</code>, and it’s a grown-up version of the machine with the dice. Each thread is a generator, and it steps aside after every single step on the memory. The checker runs your code in hundreds of orders. When it finds one that goes wrong, it prints it, and you can go through it with two fingers, one for each thread.</p>
<p>In the real world nobody gives you that. You get a report that says “sometimes the count is off”, and there’s no way to make it happen again. So enjoy this while it lasts. When you’ve followed a dozen of those printouts, you’ll start to see such holes in ordinary code just by reading it, and there aren’t many people who can.</p>
${more(`${a('https://pdos.csail.mit.edu/6.828/2023/xv6/book-riscv-rev3.pdf', 'The xv6 book')}, the chapters on locks and on scheduling. It’s short and very clear.`)}

<h3>13. Things to try</h3>
<p>Count with two <i>real</i> threads, a million times each, with a function call between the reading and the writing. Is it right? Try another version of Python, if you have one. They don’t all behave the same.</p>
<p>Put a <code>time.sleep(1)</code> into one of ten asyncio tasks, and see what the other nine do.</p>
<p>In the lab, turn the <code>while</code> around the sleep into an <code>if</code>. Which seed catches you?</p>
<p>And with a pencil: two threads, each of them reads and writes once. There are six orders. Write them all down. In how many is one of the two lost? It’s more than people think, and there’s a question about it waiting for you.</p>

<h3>14. Saying it out loud</h3>
${ask('Threads, processes or asyncio: how do you choose?', 'I ask whether the program waits or calculates. For a lot of waiting, thousands of connections, asyncio, if the libraries support it. For some waiting with ordinary libraries, threads. For calculating in Python, processes, because of the lock around the interpreter. Then I measure, because a library in C may let go of that lock, and then threads are enough. And if one after the other is fast enough, I leave it.', 'What does a process cost compared with a thread? What blocks an asyncio program?')}
${ask('What’s a race condition, and how do you find one?', 'The result depends on the order in which things happen to run. The usual form is read, calculate, write, with somebody else in between. You rarely find it by testing, so I look at everything that’s shared and changed, and ask who holds which lock. To prove it, I put a pause between the reading and the writing, and then it happens every time. There are tools too, like ThreadSanitizer for C and C++.', 'How do you repair it if the two are on different servers?')}
${ask('What’s a deadlock, and how do you avoid it?', 'Some wait for each other in a circle, and each holds what the next one needs. I avoid it with a fixed order: everybody takes the locks in the same one. I hold them briefly, and never while I’m waiting for the network. If I can’t have an order, I use a timeout, give everything back and start again.', 'Your service hangs. How do you find out whether it’s a deadlock? (Look at what each thread is waiting for.)')}`,
project: { name: 'fetchmany', goal: 'A command that downloads a long list of pages: quickly, politely, and so that you can stop it.', stages: [
 ['P2-1', 'eight at a time', '<p>First you need somebody to download from, and it shouldn’t be a stranger. Start a small server on your own machine that answers each page after a random time. Python’s <code>http.server</code> will do, with a <code>sleep</code> in it. Let it write down how many requests it has open at each moment.</p><p>Then get 200 pages from it, eight at a time at most.</p>', ['The server’s own notes never show more than 8 at once.', 'It’s at least five times as fast as one after the other.']],
 ['P2-4', 'when it goes wrong', '<p>Make your server worse. One in ten requests fails, and now and then it’s overloaded for ten seconds and refuses everything. Now your command has to try again, longer and longer, with dice.</p><p>Which errors are worth another try, and which aren’t? Make a list, and give a reason for each.</p>', ['A page that doesn’t exist is asked for only once.', 'After the ten seconds, the requests don’t all come back together. I looked at it in the server’s notes.']],
 ['P2-6', 'Ctrl+C', '<p>Press it in the middle. What’s on the disk now? There mustn’t be a file that’s only half there, because the next run would think it’s finished. So write into a file with another name first, and rename it when it’s complete. Renaming happens in one step.</p><p>And when it’s started again, it only gets what’s missing.</p>', ['I stopped it ten times at random moments, and in the end everything was there.', 'There’s never a half file, at no moment.']],
 ['l13', 'the curve with the bend', '<p>How long do 200 pages take with 1 at a time, 2, 4, 8, up to 64? Draw it. At first it gets twice as fast each time. Then it bends. Find out what’s in the way, and write that under the curve in the README, in three sentences.</p>', ['The README has the curve and explains the bend.', 'I can say out loud why I took asyncio, threads or processes.']]] },
tasks: {
'P2-1': { title: 'A hundred things, eight at a time', task: 'Fetch a hundred things, never more than eight at once. If one of them fails, stop the others. If all of it takes too long, give up. And the results come back in the order in which you asked, and not in the order in which they arrived.</p><p>Write it without any limit first, with <code>gather</code>, and run the checks. Add the doorman. Run them again. Then the errors, then the time. If you do all of it at once you won’t know which of the four went wrong.',
  hints: ['The doorman stands around each single fetch, the group around all of them, and the time limit around the group.', 'A task group raises an <code>ExceptionGroup</code>. The real errors are in <code>.exceptions</code>.'],
  done: ['5 of 5 from the checker.', 'I wrote down, step by step, what happens to the others when one fails.', 'I thought about what the caller would have to do if the results came in the order of arrival.'] },
'P2-3': { title: 'Break it, then repair it', task: 'First you make the mistake on purpose. Two real threads count together, and at the end some are missing. Then you repair it. And then a transfer between two accounts in which nobody waits forever.</p><p>It’s surprisingly hard to get it to go wrong, in real life. Help it a little: read the number, call <code>time.sleep(0)</code>, write it back plus one. Now it fails nearly every time, and you have something that you can repair and <i>see</i> that it’s repaired.',
  hints: ['Reading, adding and writing all have to be under the same lock.', 'Money goes from B to A. Which account do you lock first?', 'And if both accounts are the same one?'],
  done: ['6 of 6 from the checker.', 'I copied the line that the checker prints without the lock, and wrote down an order of steps that loses one.', 'I can prove that a fixed order of the keys makes a circle impossible.'] },
'P2-4': { title: 'Try again, politely', task: 'Something fails, so try again. But wait longer each time, by some random amount, and not forever. With a base of one second, the longest waits are 1, 2, 4, 8 and so on, up to a limit.</p><p>How do you test a thing that waits for minutes? It gets its <code>sleep</code> handed in, from outside, and the dice as well. In the test, you hand in a <code>sleep</code> that only makes a note of the number. Then the whole test takes no time. Write that test before the function.',
  hints: ['<code>except retry_on:</code> takes a tuple of classes.', 'If there are n tries, how many waits are there?'],
  done: ['4 of 4 from the checker.', 'I can explain what a thousand clients do to a server that’s just come back, with the dice and without.', 'I listed four HTTP codes that are worth another try, and four that aren’t, with reasons.'] },
'P2-2': { title: 'Six guesses, six measurements', task: 'There’s a job that waits and a job that calculates. Do twenty of each: one after the other, with 8 threads, and with 8 processes. That’s six numbers. Guess all six before you start anything, and work the guesses out on paper.</p><p>The first one’s easy. Twenty times 0.1 seconds of waiting, one after the other, is 2 seconds. With 8 threads it’s three rounds, so 0.3. For the one that calculates, think about how many cores you have, and about the lock around Python.</p><p>The waiting job is <code>time.sleep(0.1)</code>, and the other one <code>sum(i * i for i in range(2_000_000))</code>. Use <code>ThreadPoolExecutor(8)</code> and <code>ProcessPoolExecutor(8)</code>, and measure each ten times. On Windows and Mac, the processes need <code>if __name__ == "__main__":</code> around the start. Leave it out once and read the error, so that you’ll recognize it.',
  hints: ['<code>time.perf_counter()</code> for the time, and <code>statistics.quantiles(data, n=20)[18]</code> for the 95th percentile.'],
  done: ['I have a table with the median and the 95th percentile for all six, the version of Python, the system and the number of cores.'] },
'P2-5': { title: 'Lab, parts 1 and 2: the key, and the sleeper', task: 'In part 1 you build a lock out of that one instruction that swaps. In part 2 you put threads to sleep and wake them up, without anybody sleeping forever.</p><p>Copy the starter and run part 1 before you’ve changed anything. Keys disappear! The checker prints the order in which it happened. Take two fingers and follow it until you see where one gets lost. Spend some time on that. It’s the best thing in this module.</p><p>Each thread is a generator. <code>yield from</code> calls another one, and each <code>load</code>, <code>store</code>, <code>xchg</code> or <code>faa</code> on a <code>Cell</code> is one step, after which anybody else may run. For part 2, write down the order with the lost wakeup before you write <code>sleep</code>. Your code has to make that order impossible. <code>sched()</code> is given to you: you call it with the lock of the process table in your hand and your state set to SLEEPING, and when it comes back, somebody has woken you, and you’re holding the lock again.',
  hints: ['<code>while (yield from xchg(lk.locked, 1)) != 0: pass</code> is the whole of taking a spinlock.', 'In <code>sleep</code>, take the lock of the process table before you let go of the caller’s.', 'A barrier that waits until the count is back at zero breaks if somebody fast comes round again. Wait for the number of the round to change.'],
  done: ['4 of 4 for part 1 and 4 of 4 for part 2.', 'I wrote down, step by step, the order that loses a key and the one that loses a wakeup.', 'I can say why reading needs no lock once all the writing is over, and what changes if both happen at the same time.'] },
'P2-6': { title: 'Lab, part 3: take a number', task: 'With your first lock, whoever’s lucky gets in, and somebody could wait all day. At the bakery you take a number. Build that. And then the doorman himself, a counter at which one waits if it’s at 0.</p><p>There are two numbers at a bakery: the one on the next ticket, and the one on the board. Write down who changes which. When you’ve done that, you’ve got the whole lock.</p><p><code>faa</code> gives you a number and counts on, in one step. The checker notes down every ticket and looks whether they really went in by turns.',
  hints: ['Waiting only means reading the board. Only the one who leaves changes it.'],
  done: ['3 of 3 for part 3, and <code>python3 check_xvthreads.py all</code> passes ten times in a row.', 'I wrote the camera and the encoder again with <code>asyncio.Semaphore</code> and ran them.', 'I thought about which of the two locks causes more traffic between the processors, and why.'] },
'P2-7': { title: 'With a pencil', task: 'Ten questions about races and locks. For those about the order of steps, write all the orders down. Two threads with two steps each have six, and that’s quickly done: A1 A2 B1 B2, A1 B1 A2 B2, A1 B1 B2 A2, and three more that start with B.',
  hints: ['There are only six. List them.'],
  done: ['I checked every answer, and for each miss I found the step where it went wrong.'] },
'P2-8': { title: 'The one who slept forever, twice', task: 'Somebody’s asleep, because he was woken up a moment too early. Explain it on one page, and do it twice: as it happens in a small operating system, and as you could build it in Python without noticing.</p><p>Make two columns, one for the one who waits and one for the one who wakes. Put the steps below each other in the order in which it goes wrong. That table is half of your page.',
  hints: ['Python’s <code>Condition.wait</code> lets go of its lock and takes it again, just as <code>sleep</code> does in xv6.'],
  done: ['I wrote it first and marked it afterwards.'] }
}
});
}
}
