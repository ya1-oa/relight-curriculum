// K1, K4, J1 and J2 as books (CP-0058). See book1.js.
{
const { run, runjs, more, a, ask, OLD, box, c, tab } = window.BOOKKIT;
{
const o = OLD('K1');
BOOK('K1', {
why: `There’s a quest in your Minecraft world that says “You have spoken with Bramble!”, and there’s no Bramble anywhere. You’re standing in an empty field. Where does that come from? Usually the program’s believed a little note, “is present: yes”, and never looked up. So you’re going to build a quest system that looks. It’ll find the places where a player would get stuck, before he’s even started playing. And it’ll give him his reward, once, even if the server goes down at the worst possible moment. We’ll do that as a simulation in JavaScript. We haven’t looked into the code of the game itself, so what’s really the matter with Bramble is something that you’ll have to find out. The ideas are from MIT’s 6.042J, chapter 5, and 6.033, lectures 15 and 16.`,
order: '1 2 3 K1-1 4 5 K1-2 6 7 K1-3 8 K1-4 9 10 v',
lesson: `
<h3>1. Three sage</h3>
<p>Find the herbalist. Bring her three sage. Done. That’s a quest, and you know what that is, from the traffic light. There are a few states, and you go from one to the next when something happens.</p>
<p>But not always. “Speak with her” should only count if she’s really there. So on each arrow there’s somebody standing who asks a question first, and if he doesn’t like the answer, you don’t get past. He’s called the <b>guard</b>. And I’d bet that it’s one of those who let you talk to an empty field. He asked the wrong question.</p>

<h3>2. What was, and what is</h3>
<p>There are two kinds of things that you can know, and in a program they look exactly alike.</p>
<p>“He finished step 2, yesterday.” That was, and nothing’s going to change it. Only you know that, so write it down. And then there’s “she’s alive, she’s three blocks away, and he’s got the sage in his bag”. That <i>is</i>. It’s true now, and in a second it may not be. Never write that down. Go and ask, each time.</p>
${o.pre[0]}
<p>And look at the last one. Her part of the world isn’t loaded. Is she there? The answer isn’t “no”. It’s “no idea”. And if you’ve got no idea, then do nothing at all. Don’t give him the quest, and don’t tell him that she’s dead, either.</p>

<h3>3. Somebody says so</h3>
<p>And then something happens. “The player has entered the grove.” Has he? That message may be a second old. He’s run through and he’s long gone. So somebody’s only <i>saying</i> it. When it gets to you, look where he is.</p>
<p>And “he’s spoken with somebody”, that isn’t enough. With whom? If you don’t ask, then he talks to some farmer about the weather, twenty blocks away from Bramble, and the quest goes on.</p>
<p>When all of your guards are right, you can say something like this: “Whoever’s got past the first step has spoken with her while she was there.” It’s true at the beginning, because nobody has. And if no arrow can make it wrong, it stays true. So go through the arrows with your finger, one after the other. It’s how you found the lying robot. And now and then your finger stops, and there it is, and you never even had to start the game.</p>

<h3>4. After three hours</h3>
<p>Here’s another way to make somebody angry. He’s been playing for three hours, and he’s in some state, and there’s no way out of it. Nothing that he does counts. He doesn’t know that. He thinks that he’s too stupid.</p>
<p>You can find that without playing. A quest’s only dots and arrows:</p>
${o.pre[1]}
<p>There’s a typo in it. And there’s a state that nobody’s ever going to see. And there’s the one from which there’s no way to the end. Two of them you find by walking forward from the start. But the last one, you find it by walking <i>backward</i>, from the end, against the arrows. Whoever you don’t meet on the way is stuck.</p>

<h3>5. There isn’t any sage</h3>
<p>What does it not find? An arrow that’s there and that nobody can ever take. Bring her three sage. And nowhere in the whole game is there any sage. The drawing’s perfect.</p>
<p>So you’d need another list, of what there is, and where. And then somebody puts in a wall, and the sage is behind it. At some point you’ll have to stop, and then somebody really does have to play it. But he’ll be looking for the interesting mistakes, and not for typos.</p>
<p>Let your checker run every time that you save something. It takes no time, and somebody’s three hours are at stake.</p>

<h3>6. There’s no right order</h3>
<p>And at the end there’s a reward. So there are two things to do. Note down that the quest’s done, and put ten coins into his bag. And the server goes down exactly in between.</p>
${o.tab[0]}
<p>So which one’s right? Neither. Sit with that for a moment, because it’s the reason for everything that comes now. There’s no right order. You can turn it around as often as you like.</p>

<h3>7. A note on the door</h3>
<p>You know what to do from the jobs in the cloud. First write down what you’re <i>going</i> to do, and that’s one single write. “He’s done, and he still gets ten coins.” Then give them to him. Then cross it out. And if you wake up after a crash, look at the note first.</p>
<p>And what if you’d just given them to him, and hadn’t crossed it out yet? Then you’d do it again. So the gift gets a name, and his bag remembers it. “I’ve had that one already.”</p>
${o.pre[2]}
<p>Ten, every time. The note alone wouldn’t have done it, and the names alone wouldn’t have, either. Take out one of them and see where there are suddenly 0 or 20.</p>
<p>And the name has to be made out of facts. This event, this quest. If you put the time into it, or a random number, then it’s got a different name after the crash. And he gets his coins twice, and he won’t tell you.</p>
${box('The bag’s getting fuller and fuller with all those names. When may one of them be forgotten?', 'When it can’t come again. Its note’s crossed out, and whoever sent the event knows that it’s arrived. In practice people wait for a good while longer than anything ever gets repeated, a day for instance, and then throw it away.')}

<h3>8. Three times in a row</h3>
<p>And now go back to Bramble. The real one. Before you repair anything, make it happen. Write down what you did, step by step, and do it again, and it has to go wrong again. And then a third time.</p>
<p>If it only happens now and then, you don’t know yet what makes it happen. Is it when you come from the north? When you’ve just logged in? When somebody else is near her? Keep at it. When you can do it three times in a row, you’ve nearly found it.</p>
<p>And if you can’t? Then say so, and don’t pretend. Write down what you’d put into the log, so that next time you’ll know more. That’s worth something, too.</p>

<h3>9. One minute</h3>
<p>Somebody asks you, “What’s the best bug that you’ve ever found?” And you’ve got a good one. There’s a field, and nobody’s in it, and the game says that you’ve just had a nice chat. One does want to know how that goes on.</p>
<p>So practice it. What did the player see? What did you think it was? What was it really? How do you know that it’s gone? You’ve got one minute. And be careful with one thing. Some of it you’ve checked in the real game, and some of it only in your simulation. Say which is which.</p>

<h3>10. Saying it out loud</h3>
${ask('Design a quest system.', 'Quests are data: states, transitions, and a guard on each. Progress is stored per player, and everything about the present, like position or inventory, is asked from the world at that moment, with “unknown” as a possible answer. Events are treated as claims and checked again. A validator looks for missing states, unreachable ones and dead ends before the quest ships. Rewards are granted with a stored plan and a name for each grant, so that a crash or a repeat can’t double them.', 'Two players do the same quest together. What changes?')}
${ask('How do you make sure that a reward is given exactly once?', 'There’s no order of the two writes that’s safe. So in one write I store the new progress and the intention, with a name made of player, quest and event. Then I grant it, and the receiver refuses a name that it’s seen. Then I clear the intention. After a crash I first finish whatever’s open. I test it by crashing at each single step.', 'The inventory can’t remember names. What now?')}
${ask('A quest sometimes goes on without the character being there. How do you find the bug?', 'I try to reproduce it and write down the steps. Then I list the transitions that could have fired and look at each guard: does it ask the world, or does it read a stored flag? Does it check which character, and where the player is now? I log the event and the values that the guard saw. When I’ve found it, I write a test that fails first, and then I look for the same mistake in the other quests.', 'You can’t reproduce it. What do you ship in the meantime?')}`,
project: { name: 'questkeeper', goal: 'A quest system whose quests can’t get stuck, can’t be fooled, and never pay twice.', stages: [
 ['l3', 'three quests', '<p>Write three quests down as data. One of them’s the one from your mod pack that goes wrong. And behind each guard, write one word, “was” or “is”.</p>', ['No guard that asks about now reads a note.']],
 ['K1-2', 'the examiner', '<p>Make a command out of your checker. It reads all of the quests, and if something’s wrong, it says what, and where. And let it draw each of them. There’s a small language for that, Mermaid, and GitHub draws it for you.</p>', ['It found a dead end that I’d built in.', 'It runs each time that I push.']],
 ['K1-3', 'ten thousand crashes', '<p>Random players, and they do random things, and the server keeps falling over. And at the very end you count the coins. If one’s too many, print the seed, so that you can have it once more.</p>', ['10,000 runs, and never a coin too many or too few.']],
 ['K1-4', 'the empty field', '<p>The README tells the story. What one saw, what it was, how you repaired it, and how you know. And what of that you’ve only seen in the simulation.</p>', ['I can tell the story in one minute.', 'I say what I checked in the simulation, and what in the game.']]] },
tasks: {
'K1-1': { title: 'Five reasons to say no', task: 'A quest. Talk to the smith, bring five pieces of iron, get a sword. You write the function that decides whether that step’s allowed right now.</p><p>For “talk” there are five conditions. Write them as sentences first, before you write any code. “The player’s close enough.” And for each of them a test in which only that one’s missing.',
  hints: ['Work out how many he’s killed now, first. And only then ask if he may go on.', 'Copy it before you change it.'],
  done: ['4 of 4 for part 1.', 'For each of the five, I know what strange thing a player would see without it.'] },
'K1-2': { title: 'No way out', task: 'Check a quest before anybody gets stuck in it. Is there a step that nobody can reach? Is there one that nobody can leave?</p><p>Draw a quest with four states, and build in a dead end. And then start at the finish and go backward, and mark each one from which you can get there. What’s left over?',
  hints: ['“Can one get to an end from here?” Turn all the arrows around, and start from the ends.'],
  done: ['3 of 3 for part 2.', 'I have a quest of my own with five states and a fork in it, and my checker’s happy with it.'] },
'K1-3': { title: 'Just then', task: 'The server goes down at the very moment that he’s getting his reward. Afterwards he mustn’t have nothing, and he mustn’t have two. The checker stops it at every possible place.</p><p>Write down the calls for one event, in order. And behind each of them: “it crashes here, and then …”. If it goes wrong somewhere, change the order on the paper, before you write any code.', teach: `
<p>The checker stops your engine at some call to the store or to the bag, just before it’s done or just after. Then it makes a new engine, and brings the same event once more.</p>`,
  hints: ['One record for each player’s enough: how far he is, which events are finished, and a plan.', 'If there’s a plan in the record, finish it before you do anything else.', 'Two quests can be waiting for the same event. The second one has to see the bag as the first one left it.'],
  done: ['5 of 5 for part 3, five times in a row.', 'I have my table: for each call, what a restart finds, and what it does then.'] },
'K1-4': { title: 'The real one', task: 'Look for a real quest in your mod pack that goes wrong. Find out why, and explain your repair so that a stranger would accept it. What does the player see, and how do you make it happen? Which arrow is it, and which guard, in which file and on which line? Which sentence that should always be true does it break? What did you change? And how would a test have found it?</p><p>Make it go wrong three times in a row, in the same way. If you can’t do that, you can’t show that it’s repaired, either.',
  hints: ['If you can’t make it happen, say so, and write down what you’d log in order to catch it.'],
  done: ['There are real names of files in it, and real lines.'] }
}
});
}

{
const o = OLD('K4');
BOOK('K4', {
why: `Your mod pack builds a house. Three hundred commands, one after the other, and there it is. Only that sometimes there’s half a house. There’s a door standing in a field. Or there are two houses, one inside of the other, and a cow in the wall. People with databases had exactly that problem in the seventies, and they solved it. You’ve even built what they came up with. So now you’ll use it for houses. In the end a house is either all there, or the meadow’s just as it was, with each flower where it had been. And I don’t know of a better way to explain a write-ahead log to somebody. Everybody can picture half a house.`,
order: '1 2 3 4 K4-1 5 K4-2 6 7 K4-3 8 K4-4 9 K4-5 10 v',
lesson: `
<h3>1. It counted to five</h3>
<p>How do you get half a house? Here’s the first way, and it’s the meanest one:</p>
${o.pre[0]}
<p>You send a command into a part of the world that isn’t loaded, and nothing happens. Nobody says anything. And your program’s been counting. Five sent, five done. “Your house is ready!”</p>
<p>You’ll see it again and again. A program that’s counted what it’s <i>said</i>, and thinks that it’s counted what’s been <i>done</i>.</p>

<h3>2. And two more ways</h3>
<p>The second one’s the server. It stops, in the middle of it, and what was still to be done was only in its memory. Then it comes back, and it doesn’t know that it had been building a house.</p>
<p>And the third one’s another player. He’s building, too, and he likes the same spot.</p>
<p>In the lab there’s a tiny world, and you can stop the server wherever you like in it. Whether it’s really those three in your game, we don’t know. Nobody here’s looked inside. But when you’ve done this, you’ll know how to find out.</p>

<h3>3. You can’t do it all at once</h3>
<p>What would you like to promise? That it’s completely there, or not at all. But nobody can put down 300 blocks in a single moment. The others will be watching it grow. So promise them the <i>end</i>. In the end, it’ll be one of the two.</p>
<p>You’ve done that with a file. You wrote a new one beside the old one, and then you swapped the names. That’s one step, and it’s beautiful. Can you do that with a meadow? A meadow doesn’t have a name that you could point somewhere else. It’s just where it is. So we’ll need the other way, and that one’s a diary.</p>

<h3>4. Look, don’t count</h3>
<p>But first, the builder himself. Here’s how he should go about it. Each time that it’s his turn, he compares the plan with the world. What’s different? He does some of that. And when nothing’s different any more, he’s done. He never counts.</p>
<p>Look how much that gives you. Blocks that were there before the server stopped? They’re right, so he leaves them alone. Somebody’s knocked a hole in the wall? It’s different, so he repairs it. The command that went into nowhere? It’s still different. One rule, and you’ve got all of them.</p>
<p>And if a part of it isn’t loaded, he can’t tell. You know that one. It’s “no idea”. So he waits, and he doesn’t say “done” before he’s seen every single block with his own eyes. And while he’s waiting for that one, he can go on with somebody else’s house.</p>

<h3>5. Somebody’s sign</h3>
<p>And now the diary. The rule’s one sentence. Write down what you’re going to do before you do it.</p>
<p>First: what’s going to stand where. From then on that house is going to be built, whatever happens. And then, before he puts down a block, he writes down what was there. There’s a sign, and somebody’s written AB on it. In a moment it’ll be gone, and the world won’t remember. And in the end he writes “done”.</p>
${o.pre[1]}
<p>It crashes at every possible place, and each time the AB comes back. Now set <code>LOG_FIRST</code> to false. He paints first and then writes it down. Nearly always that’s fine. And then there’s the one crash where there’s an X on the sign, and nobody’s noted that there was an A. It’s gone for good. Somebody had painted that.</p>

<h3>6. After the restart</h3>
<p>He wakes up, and he reads his diary from the beginning. Here’s a house that isn’t finished. So he goes on, and he can use the same rule as always. He looks at what’s different. That’s called <b>redo</b>. And if somebody had canceled it, he puts the old blocks back, and that’s <b>undo</b>.</p>
<p>He can do either of them twice. Putting the same block in the same place a second time doesn’t change anything. So if it crashes while he’s undoing, he’ll just undo it again.</p>
<p>And look at the little line with <code>undefined</code> in that program. After a restart he comes to a place and would like to write down what was there. But what’s standing there is his <i>own</i> block, from before. If he writes that down as “the old one”, then the real one’s lost. So he asks first if there’s something written down already.</p>

<h3>7. Two on one meadow</h3>
<p>And the neighbor? Each place belongs to one house at most, from the moment that somebody’s asked for it. If you’d like one that’s taken, you’re told right away. Before there’s a single block.</p>
<p>And when’s it free again? You cancel your house. “Canceled!” So now he can build there, can’t he? No. Not yet. Your walls are still standing. He’d start, and he’d write in his diary: “There was a wall here, before.” And a week later he cancels <i>his</i>, and puts everything back as it was. And there’s a wall in the middle of the meadow, and nobody knows whose it is.</p>
<p>So it’s only free when the last of the old blocks is back. In databases that’s called strict locking, and now you know what it’s for. It’s for that wall.</p>

<h3>8. Nobody’s going to read all that</h3>
<p>Each block makes a line, and a house has 300 of them. And there are a hundred houses a day. Work out how long that diary is after a year, and then how long the server takes when it starts, if it reads all of it. It’s more than a cup of coffee.</p>
<p>So you’ll want to throw some of it away. And then you hold a page in your hand, and you ask yourself, “Is anybody still going to need this?” A house that’s been finished for months. Who’d ever want to know what stood there before? Only somebody who wants to undo it. So you’ve got to decide how long he may.</p>
<p>And what if it crashes while you’re tidying up the very thing that protects you from crashes? That’s a lovely question. Think about it for a while.</p>
${more(`${a('https://web.mit.edu/6.033/www/', 'The page of 6.033')}, and in this course <a href="#res-B3">the ledger</a> and <a href="#res-R5">your own database</a>, where you’ve done the same for money and for keys.`)}

<h3>9. In the terminal</h3>
<p>And let people see it. Draw the world while it’s building. A letter for each block. There’s the floor, and the wall’s growing, and then the server dies. Everything stops. You wait for two seconds. And it comes back, and it just goes on.</p>
<p>That’s ten seconds of film, and there isn’t one word in it about databases. Show that to somebody who doesn’t program, and he’ll say, “well, of course it should do that.” And then show it to somebody who does, and he’ll ask you how.</p>

<h3>10. Saying it out loud</h3>
${ask('Explain write-ahead logging with an example.', 'Before I change something, I write into a log what I’m going to do. My example’s a builder in a game who puts up 300 blocks. He logs the plan, and for each place what stood there before he overwrites it, and at the end that it’s done. If the server stops, he reads the log and either finishes, by comparing plan and world, or puts the old blocks back. Both can be repeated without harm. If one painted first and logged second, there’d be one moment at which the old value’s lost.', 'Why’s that faster than writing everything straight to its place?')}
${ask('What does atomic mean, and how do you get it?', 'Completely or not at all, seen from outside, also after a crash. If I can switch in one step, I write a new copy and swap a name. If I can’t, I keep a log and finish or undo after a crash. It doesn’t say anything about what others see in between, that’s isolation, and for that I need locks or versions.', 'Can you make an email atomic?')}
${ask('How did you test this?', 'The world’s a simulation in which I can stop the server at each step. So I run the whole job once for every step, crash there, restart, and check that the house is complete or the ground’s as before. I do the same while it’s undoing, with areas that unload, and with several houses at once, at random, with a seed. And I break a rule on purpose, to see that a test notices.', 'What can’t your simulation show you?')}`,
project: { name: 'housebuilder', goal: 'A builder whose houses are complete in the end, or gone without a trace, however often the server stops.', stages: [
 ['l4', 'from a drawing', '<p>Draw a house in a text file, with a letter for each block. And let him build it, in your little world, in which parts keep coming and going.</p>', ['He never says “done” while there’s a block missing.']],
 ['K4-2', 'stop, everywhere', '<p>Stop the server after the first step. Then start again, and stop it after the second. And so on, to the end. Print a table: which step, what was there, and how it ended.</p>', ['On every line of the table it says “complete” at the end.']],
 ['K4-3', 'and now cancel it', '<p>Cancel it at every possible moment, too. And then ten houses at once, and a few of them would like the same place.</p>', ['After each time, the ground’s exactly as before.', 'If two overlap, one of them’s told so before the first block.']],
 ['K4-4', 'the film', '<p>Ten seconds, in the terminal. He’s building, it crashes, he goes on. And the README explains the diary, with that sign.</p>', ['One can see the crash in the film, and how it goes on.', 'I explained write-ahead logging out loud, with a house.']]] },
tasks: {
'K4-1': { title: 'Is it really there?', task: 'Your program builds houses in a world while others are playing in it. Each time it may only do a little, and now and then parts of the world are gone for a while. In the end, every block has to be right.</p><p>A house with six blocks, and he can do two at a time. Write down what’s standing after each turn. And then, after the second one, that part of the world’s gone. What do you have to remember?',
  hints: ['For each house, make a list of the places that are different from the plan. How long that is tells you nearly everything.', 'If <code>get</code> gives you null, that isn’t the same as a wrong block.'],
  done: ['4 of 4 for part 1.'] },
'K4-2': { title: 'And then it stops', task: 'The server stops in the middle of it. The new one reads the diary and goes on, whether the old one stopped just before a block or just after.</p><p>For one block there are three moments. It’s noted, it’s put down, it’s ticked off. Crash between each of them. What does the diary say then, and what does the world say?', teach: `
<p>The checker stops the server at step 1. Then, in a new run, at step 2. And so on, through the whole job, just before each step and just after it.</p>`,
  hints: ['Write one function that takes a line of the diary and changes what’s in memory. Use it when you write one, and again when you read it back.'],
  done: ['2 of 2 for part 2.', 'I made the table with the sign again, for a house of two blocks and with my own diary.'] },
'K4-3': { title: 'As if it had never been', task: 'Undo it. The house is gone, and everything’s as it was, even if the server crashes in the middle of that.</p><p>Before you put down a block, write down what was there. Now there are two houses on top of each other, and the first one’s undone. Why do you have to say no to the second one right from the start?',
  hints: ['Only undo the places for which there’s an old value in the diary. The others were never touched.'],
  done: ['4 of 4 for part 3, five times in a row.', 'I broke my own rule once, and wrote down the old value only after I’d painted. I know which check noticed.'] },
'K4-4': { title: 'With a pencil', task: 'Six sums. How long does the diary get, and how long does it take to start?</p><p>To warm up: 1,000 blocks, and 20 bytes for each. That’s 20 KB for one house. And now a year, with a hundred houses a day.',
  hints: ['Count the lines first, and then the blocks.'],
  done: ['I did all of them on paper first, and can explain the ones that I’d missed.'] },
'K4-5': { title: 'May I throw this away?', task: 'After a year, every building that anybody’s ever made is in that diary, and when the server starts, it reads all of it. How would you make it shorter? Say exactly which lines may go, and why. And then show that it’s safe, even if the server crashes while it’s being shortened.</p><p>Take one house that’s finished. Who’s ever going to need its lines again? So first decide how long somebody may still undo it.',
  hints: ['You’ve done this before, in the module about jobs, when the log of all the messages got too long.'],
  done: ['I wrote it before I looked at the list, and marked it afterwards.'] }
}
});
}

{
const o = OLD('J1');
BOOK('J1', {
why: `Unity gives you the picture, and the physics, and the sound. You only have to write what’s supposed to happen. That sounds wonderful. And then, three months later, there are eighty scripts, and if you touch the lamp, the jumping breaks. It’s hardly ever about Unity. It’s the same few questions each time. Does this belong into every picture, or into every step? Whose job is it? Is it code, or is it a number that somebody would like to change? So we’ll take those questions one by one, and at the end there’s a small game. One room, one person, three things that he can do. And it’s <i>finished</i>. It follows Jason Gregory’s book, 8.5 and 16.2, and for where to click there are Unity’s own lessons, because the buttons move with every version.`,
order: '1 2 3 J1-2 4 5 J1-1 6 7 J1-3 8 J1-4 9 10 v',
lesson: `
<h3>1. Two clocks</h3>
<p>Unity calls your script at two different speeds. There’s <code>Update</code>, and that’s once for each picture. Thirty times a second, or a hundred and forty-four, whatever the computer can do. And there’s <code>FixedUpdate</code>, and that’s always in steps of the same length, fifty a second if you don’t change anything. You’ve built that yourself, with the jar.</p>
<p>So you know already what belongs where. If something’s pushed or falls, that’s for the steady one.</p>
<p>And the keys? “Well, he’s jumping, so that’s physics, so I’ll ask for the key there, too.” And now and then you press, and nothing happens. Think about why, before you read on.</p>

<h3>2. He didn’t hear you</h3>
<p>“Has he pressed it just now?” That’s only true for one single picture. With 144 pictures and 50 steps a second, most of the pictures don’t have a step in them. So if you pressed it in one of those, then by the time somebody asks, it’s over.</p>
<p>So ask in <code>Update</code>, and <i>remember</i> it. “He’d like to jump.” And the next step finds the note, jumps, and throws it away. It’s two lines. And it’s the difference between a game that feels good and one where people say, “I did press it!” And they’re right.</p>

<h3>3. Ice, or glue</h3>
<p>Here’s one that you’ll find in a lot of tutorials. It looks completely harmless. In each picture, take nine tenths of the speed, and so he slows down nicely:</p>
${o.pre[0]}
<p>With thirty pictures there’s still four percent left after a second. With 144 there’s nothing at all. So on a slow computer he’s sliding as if on ice, and on a fast one he’s stuck to the floor. And you’ve only got the one computer, so you’ll never see it.</p>
<p>The other column has an e to the power of minus k times the time. It’s the same everywhere. Whenever you multiply something by a number, in every picture, think of this.</p>

<h3>4. The car that swims</h3>
<p>How do you sort all the things that there are in a game? At first it’s easy. There’s a vehicle. And there are two kinds of those, cars and boats. And then somebody wants a car that can swim. Where does that go?</p>
<p>So you move the swimming up, to the vehicle. And then there’s a door that one can also set on fire, like the car. After a year, the thing at the very top can do everything, and nobody dares to touch it.</p>
<p>Unity does it another way. A thing’s just an empty box, and you put parts into it. One can see it. One can push it. One can open it. And the car that swims has two parts for driving, and that’s that. And how does your sword know what it can hurt?</p>
${o.pre[1]}
<p>It doesn’t ask “What <i>are</i> you?” It asks “Can you be hurt?” A person can, and a barrel, and a door. The sword doesn’t want to know.</p>

<h3>5. Two seconds, or one and a half?</h3>
<p>How long does he have to wait until he can do that again? If that number’s in your code, then whoever’s making the game has to come to you, each time. “Could you make it one and a half? … No, two was better.”</p>
<p>So numbers go into a file of their own, and one can change them while it’s running:</p>
${o.pre[2]}
<p>And there’s a trap in there, and you’ve known it for a long time. A hundred monsters are all looking at the <i>same</i> file. If one of them writes into it, “I’ve only got 20 left”, then all of them have only got 20 left. And in the editor it stays like that, even after you’ve stopped the game. So they may only read it. What changes belongs to each one himself.</p>
${box('How strong it can be at most, how strong it is right now, and what it’s called. Where do those three go?', 'The most and the name go into the file, because they’re the same for all of that kind. What it has right now goes into the part of each one.')}

<h3>6. He’s been hit</h3>
<p>“Who was hit, and how hard?” That’s a rule. “There’s a crash, and the camera shakes.” That’s the show. Keep them apart, and nearly everything else will be easier.</p>
<p>The rule’s a very ordinary class, and it’s never heard of Unity. When something happens, it says so, and whoever’s interested can listen:</p>
${o.pre[3]}
<p>You can test that in a second. You don’t even have to start the game. And somebody can take out the sound and put in a better one, and nobody has to worry that people are harder to hurt now.</p>

<h3>7. The guard and the lamp</h3>
<p>And here’s how it goes wrong. There’s a guard, and he’s supposed to see you if you’re standing in the light. So somebody lets him look at how bright the lamp is, right now. And the lamp flickers. That was only meant to look nice.</p>
<p>And now it depends on the flickering whether he catches you. On a slow computer it flickers differently. “He didn’t see me yesterday!” The show’s become a rule, and nobody noticed when it happened.</p>
<p>So go through your game and ask of each thing: if I took out all the sound and all the sparks, would it still be the <i>same</i> game? If the answer’s no, you’ve found one.</p>

<h3>8. Somebody’s sweeping</h3>
<p>In C#, somebody tidies up after you. It’s very comfortable. But when he comes, everybody has to stand still for a moment. And if you make a new little thing for every spark, he has to come often, and the picture stutters.</p>
<p>You know what to do. You did it for the little phone. Used sparks go into a box, and the next time you take one out of there. And then it’s still got its old color, and it’s flying in the old direction. So clean it when you take it out, and not when you put it back. By then you’ve forgotten.</p>
<p>And only do all that if the profiler <i>tells</i> you that it’s the sweeping. It’s a nice trick, and it makes the code harder to read, and if it isn’t the sparks, you’ve got nothing for it.</p>

<h3>9. Finished</h3>
<p>How many games have you started? I’m not asking in order to be mean. I’d guess that there’s a drawer full of them. They’ve got a hero, and a map editor, and a really good inventory, and no end.</p>
<p>So this one’s going to be finished. One room. It begins, and there’s something to do, and then it’s over, and it says so. It takes five minutes to play. And somebody else plays it, all the way to the end, while you’re sitting on your hands.</p>
<p>It’s worth more than a big one that’s half done. And it’ll tell you something about the last ten percent, and nobody believes that until he’s done them.</p>
${more(`${a('https://learn.unity.com/pathways', 'Unity Learn')}, begin with “Unity Essentials”, and ${a('https://docs.unity3d.com/Manual/execution-order.html', 'the order in which Unity calls your functions')}.`)}

<h3>10. Saying it out loud</h3>
${ask('What is the difference between Update and FixedUpdate?', 'Update runs once per rendered frame, so at a varying rate. FixedUpdate runs in steps of equal length, for physics, so maybe not at all in one frame and twice in another. I read input in Update, because a press is only visible for one frame, store it, and use it in the next fixed step. Whatever moves in Update is multiplied by the time since the last frame, and for damping I use an exponential, not a constant factor.', 'Your character jitters although he moves in FixedUpdate. Why?')}
${ask('Why components and not inheritance?', 'Because things in games combine in ways that don’t form a tree. With inheritance, shared abilities wander up until the base class can do everything. With components, an object’s a set of parts, and other code asks for an ability through an interface, like “can this be damaged?”. I can add one in the editor without a new class. What it costs is that dependencies between parts are easy to overlook, so I keep them few and visible.', 'Two components need each other. What do you do?')}
${ask('How do you keep a Unity project testable?', 'The rules are plain C# classes with no reference to Unity, and time and randomness come in from outside. Those I test in edit mode, without a scene, in milliseconds. MonoBehaviours are thin: they pass input in and show what the model announces through events. Numbers are in ScriptableObjects and only read. Then there are a few play mode tests for what only shows up in the engine.', 'How do you get there with a project that isn’t like that?')}`,
project: { name: 'lampkeeper', goal: 'A small, finished game in Unity: one room, one person, three things that he can do.', stages: [
 ['J1-2', 'he does as he’s told', '<p>An empty room, and somebody who walks and jumps. Measure how high he jumps, with 30 pictures a second, and with 60, and with 144. And then hammer on the key, fifty times, and count.</p>', ['It’s the same height to within 1 percent.', 'Not one of the fifty was lost.']],
 ['J1-1', 'without Unity', '<p>Three things that he can do. He can light a lamp, for instance, and it costs him something. Write the rules as ordinary C#, with tests, and the time comes from outside.</p>', ['All of the tests run without a scene.', 'None of the numbers is in the code.']],
 ['J1-4', 'five minutes', '<p>Sounds, a beginning, and an end. Then make a build, for your computer or for the browser. And then go and get somebody, and sit on your hands.</p>', ['Somebody’s played it to the end, and I didn’t help.']],
 ['l9', 'on a shelf', '<p>Put it on itch.io, and the code on GitHub, and a video of thirty seconds. For each sound and each picture that isn’t yours, say whose it is, and what its license says.</p>', ['The link’s in my portfolio.', 'I explained out loud where the rule stops and the show begins.']]] },
tasks: {
'J1-2': { title: 'The same height', task: 'Somebody in Unity who jumps just as high on a slow computer as on a fast one.</p><p>Build it wrong first. Move him in <code>Update</code>, and forget about the time. Then set it to 30 pictures a second, and to 144, and measure how high he gets. And then repair it.', teach: `
<p>Work your way through Unity’s Junior Programmer course until you could write this by yourself. The keys are read in <code>Update</code>, and he’s moved in <code>FixedUpdate</code>.</p>`,
  hints: ['A key can be pressed between two steps. Remember it, and use it up in the next one.'],
  done: ['I recorded the jump with 30 and with 144 pictures a second, set with <code>Application.targetFrameRate</code>, and have both heights.', 'I know what happened when the jump was worked out in <code>Update</code>.'] },
'J1-1': { title: 'Not again so soon', task: 'A fireball costs him 30 mana, and he has to wait five seconds before he can throw another one. Write the rules without any engine, so that you can test them.</p><p>At time 0 he may. At 3 he may not. At 5 he may again. Write those three down as a test. And then there’s the short wait that they all have in common.',
  hints: ['For each thing that he can do, remember <i>when</i> it’ll be ready again. And one more of those for all of them together.', 'If there are several reasons to say no, which one comes first?'],
  done: ['All checks pass.', 'I have the same rule in Unity, as an ordinary class with a test that needs no scene. The numbers are in files, and the sparks are somewhere else.'] },
'J1-3': { title: 'Tell me when it changes', task: 'A bar that shows how he’s doing. It doesn’t keep asking. It’s told when something’s changed. And the rule for being hurt stands all by itself.</p><p>Write the class without anything from Unity. And three tests: he’s hit, he’s hit for more than he’s got, and he’s healed beyond the top.',
  hints: ['If your rule doesn’t come from <code>MonoBehaviour</code>, Unity’s Test Framework can run it in edit mode, without a scene.'],
  done: ['One of my tests fails if somebody forgets the armor, and I’ve seen it fail.', 'The bar only changes when it’s told to, and never looks by itself.'] },
'J1-4': { title: 'Is it really the sparks?', task: 'A lot of explosions, and the picture stutters. Find out why. If it’s the sweeping, use things again. And then make a program out of it that one can start.</p><p>Open the profiler, and look at the bad moment. Which line’s the tallest? If that one isn’t about making new things, a box full of old sparks won’t help you at all.',
  hints: ['There’s a column called GC Alloc, in the view for the CPU.'],
  done: ['I have the profiler before and after, with how much was made new in each picture.', 'I decided whether it was worth it, and I know which number decided it.', 'The build runs on another computer.'] }
}
});
}

{
const o = OLD('J2');
BOOK('J2', {
why: `There are three people in a room, and one of them opens the door. Two of them see it open. And the third one, whose computer the whole game’s running on, sees a closed door, and his friends walk through it. That’s a real bug, and lots of people have had it. You’re going to build that door in Unreal, and at the end it works for everybody, also for somebody who comes in ten minutes late. Unreal’s written in C++, and you know that. But it has its own rules on top, three of them mostly, and if nobody’s told you about them, you’ll be looking for the strangest things for days. They’re from Epic’s documentation, and that changes with the version, so there are links.`,
order: '1 2 J2-1 3 4 5 6 J2-3 7 J2-2 8 J2-4 9 10 v',
lesson: `
<h3>1. How does it know?</h3>
<p>You write a lamp, in C++, and it has a number for how bright it is. And then you look into the editor, and there’s a slider for it. How does the editor know about that? C++ doesn’t tell anybody what’s inside of a class, once it’s running.</p>
<p>So you put a mark on it, and before the compiler comes, there’s another tool, and that one reads the marks:</p>
${o.pre[0]}
<p>A lamp from 0 to 100, and nobody can enter 200. That’s for the designer, so that he can’t break anything by accident. And then there’s a mark at the very bottom, on a pointer that nobody will ever see in the editor. It looks as if somebody had been a bit too thorough. It’s the most important one of them all.</p>

<h3>2. After twenty minutes</h3>
<p>Unreal tidies up by itself. Every now and then it starts from what’s important, the world and so on, and goes along all the pointers. Whatever it gets to, stays. Everything else is thrown out.</p>
<p>All the pointers that it can <i>see</i>. And it only sees those with a mark:</p>
${o.pre[1]}
<p>The lamp’s still holding on to him! And he’s gone. You forgot one word. And what makes it so mean is that the tidying up only happens now and then. You try it, and it works. You try it again. And then somebody’s been playing for twenty minutes, and it crashes, somewhere else entirely.</p>
<p>So there are two worlds in there, side by side. Ordinary C++ lives by the rules that you know. And Unreal’s own things live for as long as somebody can find them. Never put one of those into a <code>unique_ptr</code>. Then there’d be two people who think that they’re responsible for it.</p>

<h3>3. Everybody has a copy</h3>
<p>Each thing that’s in the world is called an actor. And if three people are playing, there’s a copy of it on each of their computers, and there’s one more on the server. And only that one’s true. The others are like photographs.</p>
<p>If you put a mark on something, <code>Replicated</code>, then the server keeps sending it around. And if somebody changes his own copy? Nothing’s stopping him. He’ll see an open door, and nobody else will. And then the next message comes, and it’s closed again.</p>

<h3>4. He missed the explosion</h3>
<p>Think about what’s being sent. It’s how things <i>are</i>. It isn’t what’s happened. He’s at 100, he’s hit, and he’s at 50, and then he’s healed a bit, and he’s at 80. And if the next message only goes out now, then everybody else sees 80. They never knew that he was hit.</p>
<p>If they’re supposed to see it, you have to tell them, separately. “Now!”</p>
<p>And then somebody comes in late. What does he find? The door’s open, if “open” is something that <i>is</i>. And the explosion from a minute ago, that’s over. He won’t hear about it. So ask yourself about everything in your game: should somebody who comes in later know about this? If yes, then it has to be something that is.</p>

<h3>5. Whose door is it?</h3>
<p>So how does he open it? He has to ask the server. There are three kinds of calls that go over the wire:</p>
${o.tab[0]}
<p>And there’s one word in that table that’ll cost you an afternoon, if you read over it. “Belongs.” He may only call the server through something that’s <i>his</i>. His own figure is. And the door isn’t, it’s nobody’s. So he calls through the door, and nothing happens. There’s no crash, and your screen doesn’t say a thing.</p>
<p>So he does it through his figure. “I’d like to open this door.” And then the server looks. Is there such a door? Is he close to it, where <i>I</i> think that he is? Is he alive at all? Because he could be anybody, and he could be saying anything.</p>

<h3>6. The host sees a closed door</h3>
<p>Now you’ve got everything. Let’s go through it:</p>
${o.pre[2]}
<p>He asks. The server checks, and sets <code>bOpen</code> to true. That goes out to everybody, and when it gets to them, <code>OnRep_Open</code> is called, and the door swings open.</p>
<p>And on the server? Nothing <i>arrives</i> there. It was there already. So nobody calls that function, and if one of your friends is playing on that same computer, he’s looking at a closed door. So the server has to call it himself. It’s one call, in step 2. Somebody’s going to write to you one day, “it’s broken, but only for me, and I’m the host”. And you’ll smile.</p>

<h3>7. A hundred times too big</h3>
<p>And now bring in your station, the pieces from Blender. In that file it’s meters. In Unreal it’s centimeters. So before you bring in anything nice, bring in a cube. One meter. And look if it’s 100 wide.</p>
<p>And then put your figure next to it. If he’s up to its ankles, you know what’s happened. Or up to its knees, and then somebody’s forgotten to apply a scale. It takes you a minute, and then you can do all the others without thinking.</p>
<p>And walk against everything. A wall that one can see isn’t a wall that one bumps into. Those are two different things, and the second one’s called collision, and you’d like that to be a plain box.</p>

<h3>8. Which of them’s slower?</h3>
<p>It’s stuttering. There are two who are working on each picture, the processor and the graphics card, and they’re working side by side. So whoever’s slower decides. If the card takes 20 milliseconds and the processor takes 8, you can spend a month on your C++, and it’ll be just as slow as before.</p>
<p>So first ask which of them it is. Type <code>stat unit</code>, and it tells you. Or make the window half as large. If that doesn’t change anything, it wasn’t the card.</p>
<p>And don’t measure it in the editor. Or you’ll be measuring the editor. Make a proper build, and always stand in the same place.</p>
${more(`${a('https://dev.epicgames.com/documentation/en-us/unreal-engine/networking-and-multiplayer-in-unreal-engine', 'Epic about networks')}, and ${a('https://dev.epicgames.com/documentation/en-us/unreal-engine/unreal-object-handling-in-unreal-engine', 'about its objects')}.`)}

<h3>9. Side by side</h3>
<p>For your page, don’t film the door. Film <i>three</i> doors. Three windows next to each other, the host, a guest, and the one who came late. And then it opens, in all three. One doesn’t need to say anything.</p>
<p>And then there’s the cheater. He’s standing fifty meters away, and he asks for the door. It stays closed. Put the line from the server’s log below it. “Refused, too far.” You’d be surprised how many people will only remember that.</p>

<h3>10. Saying it out loud</h3>
${ask('Explain authority and replication in Unreal.', 'Every actor exists on the server and as a copy on each client, and only the server’s version counts. Properties marked as replicated are sent from the server to the clients, as state and not as events, so latecomers get the present value. A client asks for something with a server RPC on an actor that it owns, and the server checks that before it changes anything. Short effects go out as multicasts. And since an OnRep function doesn’t run on the server by itself in C++, I call it there by hand.', 'When would you use a multicast and when a replicated property?')}
${ask('Why does a UObject pointer need UPROPERTY?', 'The garbage collector finds live objects by following references that the reflection system knows about. An unmarked raw pointer’s invisible to it, so the object can be collected while I still hold the address. It crashes later, and only sometimes. If I don’t want to keep it alive, I use a weak pointer, which becomes null. And I never manage such an object with a unique_ptr or delete.', 'How would you find such a bug in a large project?')}
${ask('How do you find out why a scene is slow?', 'I measure in a packaged build, from a fixed place. stat unit shows game thread, render thread and GPU, and the largest is the limit. If it’s the GPU, I change the resolution to see whether it’s pixels or geometry. If it’s the game thread, I use Unreal Insights to find which ticks are expensive. Then I change one thing and measure again. And I have a budget to compare with, 16.7 ms for 60 frames.', 'It’s fast on average, and every few seconds it jerks.')}`,
project: { name: 'the open door', goal: 'A room in Unreal with a door that works for everybody: for the host, for guests, and for somebody who comes late.', stages: [
 ['J2-1', 'a lamp', '<p>Your first thing in C++ that turns up in the editor. Somebody can change how bright it is, and he can’t do it wrong.</p>', ['One can’t enter a value that’s outside the limits.', 'Every pointer to one of Unreal’s objects has its mark.']],
 ['J2-3', 'the door', '<p>The door, and how everybody’s doing, and the server decides both. Try it with a host and two guests, and one of them comes in late. And then be the cheater, and ask for a door that’s 50 meters away.</p>', ['All three see the same, also the host and the one who came late.', 'The far door stays closed.']],
 ['J2-2', 'your own walls', '<p>Bring in the pieces that you made in Blender, and build the room out of them.</p>', ['The cube of 1 m is 100 units wide.', 'The room’s made of my own pieces.']],
 ['l9', 'three windows', '<p>Measure it in a finished build. Change one thing, and measure it again. And then the video, with three windows side by side.</p>', ['One sees all three players at the same time.', 'I explained out loud why the host sometimes sees a closed door.']]] },
tasks: {
'J2-1': { title: 'Nobody can enter eleven', task: 'A thing in Unreal, written in C++, with values that a designer can change without ever touching your code. And he can’t set them to nonsense.</p><p>A lamp, and one value, how bright it is, from 0 to 10. If you can see that in the editor, and you can’t enter 11, you’ve understood the most important part.',
  hints: ['<code>UPROPERTY(EditAnywhere, BlueprintReadOnly, meta=(ClampMin="0"))</code>'],
  done: ['It compiles, and it’s in the editor, with groups that make sense, and with limits.', 'I made a Blueprint from it that only changes values.', 'I know what happens if <i>code</i> sets a value that’s outside of the limits.'] },
'J2-3': { title: 'Who’s been hurt?', task: 'Two players and one server. Only the server decides who’s hurt, and both of them see the same.</p><p>Do it wrong first. Let the one who’s hitting take it off himself. And then look at both windows. They don’t agree! And then move that decision to where it belongs.',
  hints: ['The editor can start several players at once, and it can pretend that the network’s slow.', 'What’s he <i>saying</i>? And what does the server already know?'],
  done: ['I recorded it with two players.', 'I forged a request, from too far away or for somebody who isn’t there, and it was refused. I have the line from the server’s log.', 'For each value that’s sent to everybody, I know why they need it.'] },
'J2-2': { title: 'From Blender', task: 'Bring your pieces from Blender into Unreal, and build a room out of them, without any gaps.</p><p>One piece first. Put your figure next to it. If it’s a hundred times too large, you’ve met the classic.',
  hints: ['Apply the scale in Blender before you export. What’s going to arrive if you don’t?'],
  done: ['I have a picture of a cube of one meter on Unreal’s grid.', 'Each piece has a simple shape to bump into, and I tried it by walking against it.', 'Each material’s there only once, and is given to the pieces by its name.'] },
'J2-4': { title: 'On somebody’s machine', task: 'Measure your scene on the computer that it’s meant for. Try two ways of doing something. And then make a program out of it that you can give to somebody.</p><p>Write down what you’re aiming for. 60 pictures a second, that’s 16.7 milliseconds for each. How much of that have you used up? And who’s used it, the processor or the card?',
  hints: ['<code>stat unit</code> first. And then Unreal Insights, if you need to know exactly.'],
  done: ['For both ways I have the times for the game, the drawing and the card, on a machine that I’ve named.', 'I know which of the three it depends on, and how I can tell.', 'It runs on another computer.'] }
}
});
}
}
