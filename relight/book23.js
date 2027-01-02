// C1 and C2 as books (CP-0056). See book1.js.
{
const { run, runjs, more, a, ask, OLD, box, c, tab } = window.BOOKKIT;
{
const o = OLD('C1');
BOOK('C1', {
why: `“It works on my machine.” You’ve said it, I’ve said it. At the end of this module somebody takes your service, types one command on a computer that you’ve never seen, and it runs. That’s what containers are for. But lots of people use them for years without knowing what they are, and then they can’t say why their service drops requests every time there’s a new version. So we’ll go down underneath, with MIT’s 6.828 and its little operating system xv6. What’s a process? Why can’t one of them read another one’s memory? What happens to a file when the power goes? You’ll build a small version of each. What belongs to Docker itself comes from its manual.`,
order: '1 2 3 4 C1-1 5 C1-2 6 C1-4 7 C1-3 8 9 10 C1-5 11 C1-6 12 C1-7 C1-8 13 v',
lesson: `
<h3>1. Ten people in the middle of something</h3>
<p>You’ve got a new version. So the old one has to stop. And at this moment it’s answering ten requests. What becomes of them?</p>
<p>It depends on how you stop it. The system sends the program a short message, a <b>signal</b>, and there are two that matter:</p>
${o.tab[0]}
<p>Whoever stops your program sends the first. Then he waits a bit, ten seconds with Docker. And then he sends the second. So if your program doesn’t listen, those ten people get nothing, each time that you bring out a new version. Save this and try both:</p>
${o.pre[0]}
<p>The first one lets it finish. With the second you don’t even get a goodbye.</p>

<h3>2. Exactly ten seconds</h3>
<p>Somebody tells you: “It’s funny, every time I stop my container, it takes exactly ten seconds.” You can tell him what it is without looking.</p>
<p>The polite message isn’t getting through. In a container your program’s the first process, number 1, and Linux makes an exception for number 1. If it hasn’t said what to do with a signal, nothing happens. Anywhere else it would have been stopped.</p>
<p>Or it’s this, and it’s one line in the recipe:</p>
${o.pre[1]}
<p>The second one starts a shell, and the shell starts your program. So the message goes to the shell. And the shell doesn’t pass it on. Your program never hears a thing, and after ten seconds it’s dead.</p>

<h3>3. It isn’t a small computer</h3>
<p>So what <i>is</i> a container? People draw it as a little computer in a box. It isn’t. It’s an ordinary process, on your machine, and you can see it from outside with <code>ps</code>, like any other. Linux has done two things to it. It’s limited what it can <i>see</i>: its own files, its own network, its own processes. Those are called namespaces. And it’s limited what it can <i>use</i>, so much memory, so much of the processor.</p>
<p>That’s all. They all share one kernel, the heart of the operating system. A virtual machine brings its own and has to start it up first. That’s why a container’s there in a blink, and it’s also why a hole in the kernel is a hole in the wall between all of them.</p>

<h3>4. Sixty seconds, twenty times a day</h3>
<p>The files that it sees come from an <b>image</b>. An image is made of layers, one on top of another, one for each step in your recipe. And when you build again, Docker takes the old layers, as far as nothing’s changed. From the first step that <i>has</i> changed, it does everything over.</p>
<p>So you change one line of your code:</p>
${o.pre[2]}
<p>It’s the same steps, only in another order. First the list of the libraries, then install them, and then your code, because that’s what changes all day.</p>
<p>When a container runs, it gets one thin layer on top that it can write to, and when you delete the container, that’s gone. What should stay belongs in a <b>volume</b>.</p>
${box('Your recipe copies a key in, uses it, and deletes it in the next step. Is it gone?', 'No. It’s in the layer below, and anybody who has the image can take it out. There are secret mounts for that, which are only there during one step.')}

<h3>5. Connection refused</h3>
<p>Your service is in one container and the database in another. In your settings it says <code>localhost:5432</code>. It worked yesterday, on your machine. Now it says “connection refused”, and you’ve checked the port three times.</p>
<p><code>localhost</code> means “this machine here”. And for a container, that’s itself. There’s no database in there. What you want is the other one’s name, <code>db:5432</code>. Compose makes a network for your project, and in there the names work.</p>
${o.pre[3]}
<p>Look at the <code>ports</code>. The left number’s on your machine and the right one’s inside. The database doesn’t have any, because nobody from outside needs to talk to it. And look at the <code>127.0.0.1</code> in front. If you leave that out, it listens on <i>every</i> address that your machine has, also the one that the whole internet can reach. There are databases out there that became public because of those ten characters.</p>

<h3>6. Three days later</h3>
<p>The same image runs on your machine, in the tests, and for the customers. So whatever’s different has to come from outside, in environment variables. When do you read them?</p>
<p>If you read each one when you need it, the service starts up happily. Three days later the first customer wants an invoice, and it turns out that the setting for invoices isn’t there. So read them all at the very beginning, and if something’s wrong, don’t start:</p>
${o.pre[5]}
<p>It says everything that’s wrong, all at once. And it says that the secret’s too short. It doesn’t say what it <i>is</i>. That ends up in a log.</p>
${box('Should a missing setting have a default?', 'If it’s right everywhere, like port 8080, yes. For a secret, never. <code>password123</code> works perfectly, until somebody finds it in production.')}

<h3>7. How far did it get?</h3>
<p>“The site’s down.” A request goes through a lot of hands, and each one fails in its own way. So the way in which it fails tells you how far it got:</p>
${o.tab[1]}
<p>Go through it from the top and stop at the first one that isn’t right. What comes after that can’t be the cause. I know it’s tempting to go straight to the code. It’s yours, you know your way around in there. But if it says “connection refused”, your code never saw that request.</p>
${o.pre[4]}
<p>And here’s one that you’ll meet: from outside it’s refused, and from <i>inside</i> the container the same command works. Then your program’s only listening on 127.0.0.1, and in there, that’s only itself. It has to listen on <code>0.0.0.0</code>, and that means on everything.</p>

<h3>8. The smallest free number</h3>
<p>Now we’re going down the stairs. You’ve written a shell, so you’ve <i>used</i> fork, exec and wait. This time you’re on the other side of the counter. You’re the kernel.</p>
<p>Each process has a little table of its open files, and they have numbers. 0’s the input, 1’s the output, 2’s for errors. When somebody opens a file, he gets the smallest number that’s free. It’s such a small rule. Watch what it can do:</p>
${o.pre[6]}
<p>Close 0, and then open a file, and the file <i>is</i> the input. The program that runs afterwards doesn’t know. It reads from 0, as it always does. Every <code>&lt;</code> that you’ve ever typed in a terminal is that.</p>
<p>And a pipe is a bit of memory with two ends. Somebody who reads from it waits until something comes. He’s only told that it’s over when <i>all</i> the writing ends are closed. So if he still holds one himself, he’ll wait for himself until the end of time.</p>

<h3>9. They can’t even say it</h3>
<p>Two programs on the same machine. Why can’t one read the other’s memory? You might think that somebody checks. It’s better than that. It can’t even <i>name</i> it.</p>
<p>The addresses in a program aren’t real. Each one’s translated by the processor, and it uses a table that belongs to that process. If it isn’t in your table, it doesn’t exist for you. You’ve been here before, in the module about the processor.</p>
<p>How do you store such a table? A 32-bit program has about a million pages, and a list with a million entries for every little tool would be a waste. So it’s a tree with two levels. Ten bits choose a small table, ten bits choose the entry in it, and twelve are the place on the page.</p>
${o.pre[7]}
<p>The small tables that nobody needs aren’t there at all. A program that uses three pages in a row gets by with two tables, 8 KB. The long list would have been 4 MB.</p>

<h3>10. Copy a gigabyte? No.</h3>
<p>When a process calls <code>fork</code>, there are two of it afterwards. If it had a gigabyte of memory, does all of that have to be copied? And then the child calls <code>exec</code> and throws it all away?</p>
<p>So the kernel cheats. It gives both of them the <i>same</i> pages, and marks them all “don’t write here”. As long as both only read, nobody notices. When one of them does write, the processor complains, the kernel looks what it was, quickly copies that <i>one</i> page, and says: go on. It’s called <b>copy-on-write</b>, and it’s one of the prettiest ideas in the whole business. Put off the work until somebody really needs it. Most of the time nobody does.</p>
<p>You’re going to build this, and the checker counts every page. Afterwards there mustn’t be one too many.</p>
${more(`${a('https://github.com/mit-pdos/xv6-riscv-book', 'The book about xv6')}. It’s the newer version, for another processor, and there the tree has three levels.`)}

<h3>11. Half a file</h3>
<p>You save a file. For the disk, that’s several things: what’s in it, where its pieces are, its name in the folder, and which blocks are still free. And the power goes after the second. Now there’s a name in the folder, and it leads nowhere.</p>
<p>You know what comes now, don’t you? You’ve built it into your store, and here’s the same thing one floor down. First write everything into a special corner, the log. Then write <i>one</i> block that says “it’s complete, there are four, and they belong here and here”. Then copy them to where they belong. Then write “zero” into that one block.</p>
${o.pre[8]}
<p>Look at line 4. When the power came back the disk was half and half, one old and one new. And after the repair it’s right. And when the power goes <i>before</i> that one block’s written, it’s as if nothing had ever happened. Everything hangs on one block being written completely or not at all.</p>

<h3>12. A file with 140 blocks</h3>
<p>One more thing from down there, because it’s in the exercise. How does the system know where the pieces of a file are? There’s a small record for each file. In xv6 it has room for twelve numbers, and those are its first twelve blocks. And one more number, and that’s a block that’s full of numbers, 128 of them. So a file can have 140 blocks, and not one more.</p>
<p>It’s a tiny system. But how would you make that larger, without making the record any larger? Take a block full of numbers, and each of those is a block full of numbers. Then it’s 16,523. And the small files don’t pay anything for it, which is the nice part.</p>
<p>If you’d like to play with a real container for a bit: start one with <code>--memory 50m</code> and a program in it that wants 200 MB, and see what happens. Look for its process on your own machine, and compare the number that it has inside with the one outside. And take an image of yours, and make it three times smaller. <code>docker history</code> tells you what each layer costs.</p>

<h3>13. Saying it out loud</h3>
${ask('What is a container?', 'An ordinary process on the host, with its own view of files, network and processes, and with limits on memory and processor. It shares the kernel with everything else, so it starts at once, and a hole in the kernel can be a way out. Its files come from an image made of layers that never change, with a thin one on top that’s gone when the container’s removed. A virtual machine has a kernel of its own, so it’s better separated, and heavier.', 'Would you run a stranger’s code in one?')}
${ask('Your service loses requests at every release. Where do you look?', 'First whether the polite signal gets to my program at all. A CMD in shell form swallows it, and as process 1 it needs a handler. Then whether the handler stops taking new requests and finishes the old ones in under ten seconds. And then whether the thing in front stops sending me requests before I close. I’d make a request that takes five seconds, and stop it in the middle, to see it happen.', 'And what about requests that take a minute?')}
${ask('How does the operating system keep two programs apart?', 'With page tables. Every address that a program uses is translated by the processor, with a table that only the kernel may change. Memory of somebody else isn’t in it, so there’s no address for it. Each entry also says whether it may be written, and whether an ordinary program may use it at all. And for everything else, files, network, it has to ask the kernel.', 'Then how can two processes share memory if they want to?')}`,
project: { name: 'one command', goal: 'Your service starts on any machine with one command, and survives being stopped.', stages: [
 ['l2', 'three ways to go', '<p>Give your chronoscope a request that takes five seconds, so that you’ve got time. Start it, ask for that, and while it’s thinking, stop the service. Once with Ctrl-C, once with <code>kill</code>, and once with <code>kill -9</code>.</p><p>What does the one who asked get to see? Make a table. Then repair what should be repaired.</p>', ['I have the table, with all three.', 'With an ordinary kill, a request that’s running is still answered.']],
 ['C1-1', 'the first image', '<p>Write a Dockerfile for it. Then let your own checker have a look at it, the one that you’ve just written. It’ll be strict, because you were.</p><p>Note how large the image is, and how long it takes to build it a second time after you’ve changed one line of code. And then make both better.</p>', ['It runs in a container, and not as root.', 'I have size and time, before and after.']],
 ['C1-3', 'a bad day', '<p>Now it’s running with its database. Give it a really bad day, and each time write down what the one who’s asking gets to see. Stop the database for ten seconds. Throw the database’s container away, and start it again. Start everything without the password.</p>', ['I wrote down all three, and what happened.', 'If a setting’s missing, it doesn’t start, and it says why.']],
 ['C1-8', 'sit on your hands', '<p>Ask somebody to clone your repository and start it, on a computer that isn’t yours. And you sit beside him and say nothing. Nothing at all. It’s hard.</p><p>Whatever he asks goes into the README. If there’s nobody around, do it yourself, in an empty folder, and pretend you’ve forgotten everything.</p>', ['A fresh clone starts with one command.', 'I explained out loud what a container shares with its host, and what it doesn’t.']]] },
tasks: {
'C1-1': { title: 'Six bad habits', task: 'A Dockerfile says how your program’s packed. Write a tool that reads one and points out six typical mistakes, like a password that would be baked into it.</p><p>Write one yourself first, four lines, with two mistakes in it. Then, before any of the rules, write the part that puts lines back together when they go on in the next one. And then one rule after the other.',
  hints: ['Join the lines that go on, before anything else.', '<code>FROM build</code> may mean an earlier stage, and not an image. Remember the names that come after <code>AS</code>.'],
  done: ['All checks pass.', 'I ran <a href="https://github.com/hadolint/hadolint" target="_blank" rel="noopener">hadolint</a> over a Dockerfile of mine and put its complaints beside my own.'] },
'C1-2': { title: 'Who can reach whom?', task: '“Connection refused.” “Unknown name.” Those are two very different troubles. Write a function that says beforehand which of them it’ll be.</p><p>Draw two containers and your own computer. Then draw an arrow from the app to <code>localhost</code>. Where does it go? It goes back to the app. Make that arrow red.',
  hints: ['There are two questions, one after the other. Does that name lead anywhere from here? And is anybody listening there?', 'A published port matters for your own machine. Does it matter between two containers?'],
  done: ['All checks pass.', 'I tried the first check with real containers, and wrote down the message for each kind of failure.'] },
'C1-4': { title: 'Not without my settings', task: 'A program starts, runs for an hour, and then dies because something’s missing. Yours says at the very beginning all that’s missing. And while it’s complaining, it never gives away a password.</p><p>Three settings. One’s missing, one’s wrong, and one’s secret and wrong. Write down the three messages that you’d like to see. Then the function.',
  hints: ['Collect the errors in a list, and give it back at the end.', 'What may you say about a secret that has the wrong type?'],
  done: ['All checks pass.', 'I built the same into my service, and it’s called before it starts to listen.'] },
'C1-3': { title: 'Two of them, one command', task: 'Your service and its database start with one command. And then you break them, on purpose, and get your data back from a backup.</p><p>Start the database all by itself and write one row into it. Then <code>down</code>, and <code>up</code>. Is the row still there? Don’t go on until it is.', teach: `
<p>There are two services in <code>compose.yaml</code>. The database gets a volume with a name, in the folder that the image’s description tells you, and a health check with <code>pg_isready</code>. The service waits until the database is <code>service_healthy</code>, and has a health check of its own that asks the database too.</p>
<p>Then:</p>
<ol><li><code>docker compose kill api</code>. Does it come back? Look up what your restart policy says about that, and guess first.</li><li><code>down</code> and <code>up</code>. Is the data there? Which option of <code>down</code> would have deleted it?</li><li><code>pg_dump</code>, then a new, empty database, put it back in, and compare how many rows there are.</li></ol>`,
  hints: ['If <i>you</i> stop a container, that’s treated differently from when it crashes. To see a crash, end the process from inside.'],
  done: ['One command starts everything, from a fresh copy of the repository.', 'I have all three, with the commands, what came out, and what I’d guessed.', 'It doesn’t run as root, and <code>docker compose exec api id</code> shows it.'] },
'C1-5': { title: 'Be the kernel', task: 'Open files, new processes, pipes, and then the tables that give each program a memory of its own.</p><p>Copy the starter, and keep that copy for the next one. Then begin with the smallest free number. Every other part leans on it. Close 0, open a file, and it’s the input. Say out loud why a shell works like that. Then write it.', teach: `
<p><b>Part 1.</b> Write <code>_install</code> first. At the end comes <code>runcmd</code>, the shell’s share of it. For each program in the pipeline: fork, put the right things on 0 and 1 by closing and then opening or copying, close all the rest, and exec. Before you run the check for a pipeline, go through one with three programs on paper. Who’s holding which end, after each fork?</p>
<p><b>Part 2.</b> Here an entry of a table is a page number with a few marks. Write <code>walk</code>, <code>mappages</code> and <code>translate</code>. Then <code>copyuvm</code> and <code>freeuvm</code>. Then the trick: <code>cowfork</code> shares the pages and marks the writable ones “don’t write”, and <code>cowfault</code> makes a copy when somebody does. The checker counts pages. When both are gone, there mustn’t be a single one left.</p>`,
  hints: ['After it’s forked one program of the pipeline, the shell closes its own copy of that writing end right away.', 'A page that isn’t in <code>m.refs</code> has one user. Only put a number in when it’s shared.', 'The last one who’s still using a shared page doesn’t need a copy. He can have it.'],
  done: ['5 of 5 for part 1 and 5 of 5 for part 2.', 'I went through the pipeline with three programs by hand.', 'I worked out how many pages it saves when a process with 200 MB forks and the child calls exec right away.'] },
'C1-6': { title: 'Power cut, one floor down', task: 'The power goes in the middle of writing. Your file system has to be in the old state or in the new one, and never in between. The checker pulls the plug at every single write, and while you’re repairing too.</p><p>Write down all the writes for two blocks, in order. Then draw one line across the sheet. Above it the old state counts, and below it the new one. There’s exactly one place where that line can go.', teach: `
<p>If a write’s interrupted, it didn’t happen. Write <code>Log</code> in the order from the page before: into the log, then the one block with the count, then home, then the count back to zero. Then <code>bmap</code> makes the files larger: 11 blocks directly, one block full of numbers, and one block full of blocks full of numbers.</p>`,
  hints: ['If the repair is interrupted it’ll be done again. Copying the same block home twice does no harm.', 'If a block’s written twice in one go, it’s in the log once, with what came last.'],
  done: ['3 of 3 for part 3, and <code>python3 check_xvkernel.py all</code> passes ten times in a row with new seeds.', 'I have a list of all the writes for three blocks, with the line in the right place.'] },
'C1-7': { title: 'With a pencil', task: 'Ten questions about files, pages and the log.</p><p>To warm up: 0, 1 and 2 are open. Somebody closes 0 and then says <code>dup(2)</code>. What does he get back? The smallest free one. So it’s 0, and now the errors come in where the input used to be.',
  hints: ['For the ones about page tables, cut the address into 10, 10 and 12 bits first.'],
  done: ['I checked every answer, and for each miss I found the step where it went wrong.'] },
'C1-8': { title: 'The wall between them', task: 'Two containers on one computer. What keeps the one from reading the other’s memory? Explain it from the hardware up, in under a page. What do they share? Why’s a container there in milliseconds, and a virtual machine isn’t? And then one of them crashes while its database is writing a file. What decides whether the file’s old or new?</p><p>Draw it before you write. Two processes, a page table each, and both of them use the address 0. Where does each of them end up? Then half of the page is done.',
  hints: ['Who’s allowed to change a page table? Everything hangs on that.'],
  done: ['I wrote it before I looked at the list, and marked it afterwards.'] }
}
});
}

{
const o = OLD('C2');
BOOK('C2', {
why: `Your service runs on a stranger’s machine with one command. Now let it run on a machine that’s always on. Amazon’s cloud has hundreds of services with silly names, and for a normal web application you need about six of them: a network, something that spreads the requests, containers, a database, a place for files, and rights. Two questions cause nearly all the grief. Who may <b>connect</b> to whom? And who may <b>do</b> what? You can learn both on paper, with small programs, without paying a cent, and that’s how we’ll do it. In the end you’ve got a whole plan that’s been checked by your own code before anybody spends anything. The details come from AWS’s documentation, and they change, so look before you rely on a number.`,
order: '1 2 C2-2 3 4 C2-3 5 6 7 C2-1 8 9 C2-4 10 v',
lesson: `
<h3>1. A house with one front door</h3>
<p>You get a network of your own. It’s called a VPC. And you divide it into parts. Some can be reached from the street and some can’t. Think of a house. There’s one door to the street, and behind it there are rooms, and you wouldn’t put the safe next to the door.</p>
${o.pre[0]}
<p>In front, something takes the requests and passes them on. Behind it’s your app, two of it. And at the very back’s the database. Nobody out there can even <i>try</i> to guess its password, because there’s no way that leads to it.</p>
<p>If the app wants to call somebody outside, it needs something called a NAT gateway for that. It costs money by the hour, even when nobody’s using it. Remember that one. It’s where a lot of surprising bills come from.</p>

<h3>2. Silence</h3>
<p>In front of each of them there’s a guard with a list. It’s called a <b>security group</b>. What’s on the list may come in. And what isn’t? He doesn’t say no. He doesn’t say anything. So if you’ve forgotten a rule, you don’t get an error. You get a long, long wait.</p>
${o.pre[1]}
<p>The new worker can’t reach the database. One line’s missing.</p>
<p>Notice what’s in the rules. It doesn’t say “from 10.0.1.7”. It says “from APP”. Containers come and go, and each of them gets a new address. Who it <i>is</i> stays the same.</p>
${box('Why not just put the worker into the group APP?', 'It’d work. But then the one in front could reach it too, and it’d get everything that APP is given from now on. Give it a line of its own.')}

<h3>3. The recipe, the meal and the cook</h3>
<p>You have an image. What runs it is called ECS, and there are three words in there that everybody mixes up at first. The <b>task definition</b> is the recipe. Which image, how much memory, which port. A <b>task</b> is a meal that’s been cooked from it, one running copy. And the <b>service</b> is the cook. He makes sure that there are always four of them, and if one’s dropped on the floor, he makes another.</p>
<p>With something called Fargate you don’t have to look after the kitchen either.</p>
<p>And give each image the name of the commit that it was built from. One day somebody will ask you, in a hurry, “what’s running right now?”. You’ll want to have an answer that isn’t “the latest”.</p>

<h3>4. Nobody may go and nobody may come</h3>
<p>There’s a new version, and customers are using the old one. So you exchange them bit by bit. Two numbers say how: how many have to be running at the very least, and how many there may be at the most.</p>
${o.pre[2]}
<p>The first one needs twice the machines for a little while, and it’s always at full strength. The second doesn’t need anything extra, but for a while only half of them are working. Is there a time of day when that’s all right? And the third just stands there. You may not stop an old one, because then there’d be too few. You may not start a new one, because then there’d be too many. I’ve put that in because people really do set it like that and then wonder why nothing’s happening.</p>
<p>And turn on what they call the circuit breaker. If the new ones keep dying, it stops and goes back.</p>

<h3>5. Once in a while, for no reason</h3>
<p>The thing in front’s called a <b>load balancer</b>. It spreads the requests over those tasks that say they’re well. And when <i>it</i> has to answer with an error, the number tells you something:</p>
${o.tab[0]}
<p>And here’s a riddle that’s cost people weeks. Everything’s fine, and once in a while there’s a 502. Nobody can make it happen.</p>
<p>The load balancer keeps its connections open and uses them again. So does your app, but not as long. Say your app hangs up after five quiet seconds, and the load balancer only after sixty. Now and then it sends a request down the line in the very moment in which your app’s hanging up. Nobody did anything wrong. Let the app wait <i>longer</i> than the one in front, and it’s gone.</p>

<h3>6. There’s a button for that</h3>
<p>The database is PostgreSQL, and they run it for you. That’s called RDS. If you tick the box “Multi-AZ”, there’s a second one in another building, and it gets every change right away. If the first one dies the second takes over.</p>
<p>And your app? All of its connections break. Whatever was in the middle of a transaction is gone. So it has to connect again, and it has to try again. Does yours do that? You don’t know until you’ve tried. There’s a button for it in the console that makes the switch happen. Press it on a quiet afternoon, and not for the first time on the night when it’s real.</p>
<p>Files go into S3. You give it a name and some bytes, and it’s like an enormous dictionary. A good part of the famous leaks that you’ve read about were one of those that somebody had left open to the whole world. So shut that for the entire account, before you put anything in.</p>

<h3>7. One no is enough</h3>
<p>Every single call is checked. Who wants to do what, with which thing? The rights can be with the person, “this app may read here”, or with the thing, “this store may be read by that app”. And then there are three rules. To begin with, everything’s forbidden. If there’s a <i>no</i> anywhere, it’s no, whatever else it says. And otherwise one yes will do.</p>
${o.pre[3]}
<p>The third one’s allowed to read, and it still doesn’t get it, because it came without encryption, and there’s a no for that. It doesn’t matter how many people say yes.</p>
<p>There’s one more that you’ll need for the exercise. Somebody can have a ceiling over his rights, and it’s called a permissions boundary. What’s above the ceiling doesn’t count, even if a policy says yes.</p>

<h3>8. Star, star</h3>
<p>It’s eleven at night and it says “access denied”. You’ve tried six things. So you write <code>*</code> on <code>*</code>, everything on everything, and it works, and you go to bed.</p>
<p>What does it cost? Nothing at all. Until somebody gets into that app. And then he doesn’t have your app, he’s got your account. All the databases. All the backups. Give it what it needs: read in <code>photos/</code>, and write in <code>photos/new/</code>.</p>
<p>And each task has <i>two</i> roles. One’s for getting it started, fetching the image, reading the secrets. The other’s for your code while it’s running. If you take one for both because it’s less to type, then a hole in your code can read all the secrets as well.</p>
${more(`${a('https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_policies_evaluation-logic.html', 'How AWS decides')}, with the long version of the three rules.`)}

<h3>9. One word in the diff</h3>
<p>You can click all of this together. It’s fun, for an afternoon. And in half a year nobody knows what’s there, or why. So write it down as a program, and let that build it. With the CDK, <code>cdk diff</code> tells you what would change, <code>cdk deploy</code> does it, and <code>cdk destroy</code> takes it all away again.</p>
<p>Read the diff, every time. And look for one word: <b>replacement</b>. Some things can’t be changed while they exist. So a new one’s made, and the old one’s deleted. For a container that’s nothing. For a database, you’d have liked to know that beforehand.</p>
<p>Before you create anything at all, set an alarm at a few dollars. Then write a list of what you’re going to make, and take it all down on the same day.</p>
${more(`${a('https://aws.amazon.com/free/', 'What’s free')}, and for how long. Look before the last exercise.`)}

<h3>10. Saying it out loud</h3>
${ask('Describe how you would run a web application on AWS.', 'A network with a public and a private part, in two zones. In the public one only the load balancer, and in the private one the app as containers on ECS and a PostgreSQL on RDS with a standby. Security groups let the balancer talk to the app and the app to the database, and nobody else. Files are in a private S3 bucket, secrets in the secret store. The app’s role may do just what it needs. All of it’s written as code, and there’s an alarm on the bill.', 'What would you leave out, if it’s for twenty users? What does it cost a month?')}
${ask('Your site returns 502 now and then. What do you do?', 'A 502 means the balancer got to a task, and the task hung up or answered nonsense. So I look at whether tasks were dying or being replaced at those times, and at the app’s log. If nothing’s in there, I compare the times after which the two sides close a quiet connection. The app’s has to be longer. With a 503 I’d look for healthy tasks, and with a 504 for something slow or a rule that’s missing.', 'How would you prove that it was the timeout?')}
${ask('How does AWS decide if a request is allowed?', 'Everything’s forbidden at first. It collects all the policies that apply, on the person and on the resource. One explicit deny and it’s over. Otherwise it needs one allow, and the allow has to be under the permissions boundary if there is one. Across two accounts, both sides have to say yes.', 'How do you find out which policy said no?')}`,
project: { name: 'cloudplan', goal: 'A complete plan for running your web service on AWS, checked by programs before it costs a cent.', stages: [
 ['C2-2', 'what must never work', '<p>Draw the network for your own service. Then write its groups down as data, and make two lists. What has to work. And what must <i>never</i> work. Let your program check both.</p><p>The second list’s the better one. Phone to database. Worker to the outside. Go on until you have five.</p>', ['At least five forbidden connections are on the list, and all of them are refused.', 'The picture’s made from the same data, or checked against it.']],
 ['C2-1', 'two roles, as small as you can', '<p>Write the rights for your two roles. Start with nothing, and add a line only when something doesn’t work without it. Your own judge does the testing.</p><p>And now somebody’s broken into the app. He’s got the role that it runs with. What can he do? Write it down honestly.</p>', ['I know for each line what it’s needed for.', 'The role that the code runs with can’t read the secrets from the start.']],
 ['l9', 'what’s a day?', '<p>Write it as a CDK program, and run only <code>cdk synth</code>. That doesn’t need an account. Read what comes out. It’s long, and you should be able to say what each part’s for.</p><p>Then go to AWS’s price calculator and work out what it would cost in a month, and in one day.</p>', ['I can say for each part of it what it’s for.', 'I know the price of a day, and which part’s the most expensive.']],
 ['l12', 'the plan on GitHub', '<p>Put it up: the picture, the rules, the tests, and what it costs. If you did the last exercise as well, add a picture of it running, and what <code>cdk destroy</code> printed at the end.</p><p>And search the history for keys and account numbers before you press the button.</p>', ['There’s no key and no account number in it, and I looked in the history too.', 'I explained a 502 and a 503 out loud, with my own picture.']]] },
tasks: {
'C2-2': { title: 'May they talk?', task: 'May the web server talk to the database? And your laptop? Work it out from the rules.</p><p>Is 10.0.1.7 in 10.0.0.0/16? The 16 says that the first sixteen bits have to agree, and that’s the first two numbers. So yes. Write that for any number of bits, and then try /0 and /32, because those are where it’ll go wrong.',
  hints: ['An address is one number with 32 bits. Compare the first n of them, and use <code>&gt;&gt;&gt;</code>. What does JavaScript do if you shift by 32?', 'A rule can name a group. Whose groups do you look at then?'],
  done: ['All checks pass.', 'I drew the network for my service, with every rule on it.'] },
'C2-3': { title: 'Four out, four in', task: 'Exchange the old servers for new ones while customers are using them. Never too few, and never too many. Your function lists the steps.</p><p>Do it with coins. Four old ones, at least 50 percent, at most 100. You have to take two away first. Write down the pairs, [old, new], until you’re through.',
  hints: ['How many may you start? The maximum, minus what’s running. How many may you stop? What’s running, minus the minimum.', 'One of the limits is rounded up and the other one down. Which, and why?'],
  done: ['All checks pass.', 'I found a pair of percentages with which nothing can ever happen.', 'For my own service I know how low it gets during a release, and how many I’m paying for at the most.'] },
'C2-1': { title: 'The judge', task: 'Small rules decide who may do what. You write the judge. Nothing’s allowed unless somebody allows it, and one no beats every yes.</p><p>Three cases by hand. No rule fits. One says yes. One says yes and one says no. The answers are no, yes and no, and the whole exercise is in there. Then come the stars.',
  hints: ['Make a regular expression out of the pattern. Make everything harmless first, and then <code>*</code> becomes <code>.*</code> and <code>?</code> becomes <code>.</code>, and it has to fit the <i>whole</i> text.', 'Look for a no in <i>all</i> of them, before you look for a yes.'],
  done: ['All checks pass.', 'I wrote the two roles for my service as policies, with a reason for each line.'] },
'C2-4': { title: 'For real, for one day', task: 'Your service runs in the real cloud. You put it there with code, you let a broken version fail, and then you take all of it down again, so that it doesn’t cost anything.</p><p>But first the alarm on the bill. Then work out what a day costs. Only if that number’s all right with you, go on. If you don’t have an account, or don’t want one, go as far as <code>cdk synth</code> and say so. That’s a perfectly good place to stop.', teach: `
<p>Look up the prices of the load balancer, the NAT gateway, the tasks and the database. Then start with the piece that makes a service behind a load balancer, and refine it:</p>
<pre>vpc = ec2.Vpc(self, "Vpc", max_azs=2, nat_gateways=1)
cluster = ecs.Cluster(self, "Cluster", vpc=vpc)
patterns.ApplicationLoadBalancedFargateService(
    self, "Api", cluster=cluster, cpu=256, memory_limit_mib=512, desired_count=2,
    task_image_options=patterns.ApplicationLoadBalancedTaskImageOptions(
        image=ecs.ContainerImage.from_asset("."), container_port=8000),
    public_load_balancer=True)</pre>
<p>Add the database in the private part, a private store for files, the secrets, logs, and one alarm. Read <code>cdk diff</code> before each time. Then bring out a version whose health page answers 500, and watch whether the old one stays.</p>
<p>If you can’t deploy it, don’t say that you did. Write down how far you got.</p>`,
  hints: ['Is the circuit breaker switched on? <code>cdk synth</code> will tell you.'],
  done: ['I have a drawing of what was really there.', '<code>curl</code> got an answer from the load balancer, and the commit was in it.', 'I have the story of the release that failed.', 'I ran <code>cdk destroy</code>, and looked in the console for gateways, addresses and snapshots that were left behind.'] }
}
});
}
}
