// B5 and B6 as books (CP-0056). See book1.js.
{
const { run, runjs, more, a, ask, OLD, box, c, tab } = window.BOOKKIT;
{
const o = OLD('B5');
BOOK('B5', {
why: `I’m going to show you a function that sorts a list. It passes its tests. It’s wrong, and the computer will find that out in less than a second, without knowing anything about sorting. In this module you’ll build the tool that does it. It makes up inputs by the thousand, and when one of them fails, it makes it smaller and smaller, until there’s nothing left but the mistake. Along the way we’ll talk about what to test, whether your tests are any good, and how to find a cause without changing one line after the other in the hope that it helps. It follows MIT’s 6.005, and the paper that started this kind of testing.`,
order: '1 2 3 4 5 B5-3 6 7 8 B5-1 9 B5-2 10 11 B5-4 12 B5-5 13 v',
lesson: `
<h3>1. It passes its tests</h3>
<p>Here’s the function. It’s one line long, and it has two tests, and both are fine.</p>
${run('And then chance has a go at it. What do the lists that fail have in common?', `
import random
def bad_sort(a):
    return sorted(set(a))

assert bad_sort([3, 1, 2]) == [1, 2, 3]
assert bad_sort([]) == []
random.seed(4)
for _ in range(1000):
    a = [random.randrange(50) for _ in
         range(random.randrange(12))]
    if len(bad_sort(a)) != len(a):
        print(a)
        break
`)}
<p>It took a handful of tries. But look at what it gives you. It’s a long list, and most of it has nothing to do with anything. If I hadn’t shown you the function, would you know from that list what’s wrong?</p>
<p>Make it smaller. Leave out a number, and see if it still fails. Leave out another. In the end you’ve got two numbers, and when you look at them you <i>see</i> it. That’s what your tool is going to do for you.</p>

<h3>2. 585 years</h3>
<p>Why not simply try everything? Take the easiest thing in the world, multiplying two numbers. With 32 bits each there are 2<sup>64</sup> pairs. At a billion a second, that’s 585 years.</p>
<p>All right, then a few at random. An engineer can do that with a bridge. If it holds a hundred tons, it’ll hold 99. But a program isn’t a bridge. It can be right for every number except one:</p>
${o.pre[0]}
<p>A million tries, and it’s found nothing. So chance is wonderful for some mistakes and useless for others. The rest you have to pick yourself, and you have to <i>want</i> it to fail. That’s hard, with your own program. You’re fond of it.</p>
<p>There’s a trick. Write the tests <i>before</i> the program. Then you think about what it should do, and not about what it happens to do. And you’ll find out early what nobody has decided. How many days does month 13 have?</p>

<h3>3. Twenty grams</h3>
<p>Postage: up to 20 grams it’s 1 euro, up to 50 it’s 2, and above that it’s 4. Which letters do you put on the scale?</p>
<p>There are three groups, so three letters: 10 grams, 30 and 80. It’s a good thought. In each group the program should do the same thing, so one of each is enough. But try that on these two:</p>
${o.pre[1]}
<p>10, 30 and 80 would have told you that both are fine. Mistakes live at the edges, because that’s where somebody had to decide between <code>&lt;</code> and <code>&lt;=</code>. So test on both sides of each edge, 20 and 21, 50 and 51.</p>
<p>And there are edges that nearly everything has. Zero, one, minus one. Nothing at all, and only one. The first and the last. Two that are equal.</p>
${box('“Find where a word is in a text, or say −1.” What would you try?', 'At the start, in the middle, at the end. Not there. There twice. The word longer than the text, and equal to it. And an empty word, in an empty text. What should come out for the empty word? Nobody’s decided that.')}

<h3>4. Every line ran</h3>
<p>There are tools that show you which lines have run during the tests. It’s called <b>coverage</b>, and people put the number on a badge. A line that’s never run hasn’t been tested, that’s for sure. And the other way around?</p>
${o.pre[2]}
<p>The first one ran every single line, and it looked at nothing. So a low number’s a warning, and a high one proves nothing.</p>
<p>When you look into the code to choose your tests, you’ll find edges that the description didn’t mention. Is there a special case for lists with fewer than ten? Then try nine and ten. But only test what was <i>promised</i>. If you test how it happens to do it, your test will break the next time that somebody tidies up, and nothing was wrong.</p>

<h3>5. Who’s testing the tests?</h3>
<p>Everything’s green. Is the program right, or are the tests asleep? You can find out. Break the program, and see if anybody says anything.</p>
${o.pre[5]}
<p>Each broken version’s called a <b>mutant</b>. Three of them were caught and one of them got away, and it’s telling you exactly which test you don’t have: nobody ever tried a value that was too large. All the labs in this course have been checked like this.</p>
<p>Now and then a mutant isn’t really broken, and it’s just another way to write the same. Then it’s right that nobody noticed.</p>
<p>In the next exercise it’s your turn. There are eight broken ones, and I won’t show them to you.</p>

<h3>6. What’s always true?</h3>
<p>Let’s go back to the machine that makes up lists. To use it, you can’t say “for this list, that should come out”. You don’t know the list. You have to say something that’s true for <i>all</i> of them.</p>
<p>For sorting: it’s in order. That’s true, and it isn’t enough. A function that always gives back an empty list is beautifully in order. So you need a second one, that it’s got the same things in it as before. Such a sentence is called a <b>property</b>, and finding good ones takes some practice. Four kinds will take you a long way:</p>
${o.tab[0]}
<p>I like the first best. Whenever you have a function that packs something and one that unpacks it, you’ve got a test that’s worth a hundred examples, and it’s one line.</p>
${box('“Cut a text into lines of at most 20 letters.” What’s always true?', 'No line’s longer than 20. And if you put them back together, you’ve got the same words in the same order. And what about a word with 25 letters? See, the property’s asking you.')}

<h3>7. Minus one</h3>
<p>And now the second half of the tool, and it’s the clever one. Something has failed. It’s a long ugly list. Make it smaller for as long as it still fails:</p>
${o.pre[4]}
<p>What’s left is <code>[-1]</code>. You don’t even have to look at the function. It fails for a single negative number. So it must start with something that’s larger than that, like a zero.</p>
<p>That’s called <b>shrinking</b>. All it does is try things. Leave one out. Halve one. If it still fails, keep that and start again, and if nothing smaller fails, you’re done.</p>

<h3>8. Same again, please</h3>
<p>Two small things decide whether anybody will want to use your tool. The first: if it found something yesterday and it’s green today, people will shrug. So it uses a fixed start for its random numbers, the <b>seed</b>, and prints that whenever something fails. Then you can have exactly the same again.</p>
<p>And the second: does it always end? It tries something smaller, and then something smaller than that. Make sure that “smaller” really always is. If 3 may become 2 and 2 may become 3, it’ll be at it all night.</p>
<p>The first tool of this kind was called QuickCheck, in 2000. In Python there’s Hypothesis, and it’s very good. You’ll write your own and then compare them.</p>
${more(`${a('https://hypothesis.readthedocs.io/', 'Hypothesis')}, the tool for Python.`)}

<h3>9. What time is it?</h3>
<p>How do you test something that depends on the clock? You can’t wait until evening.</p>
${o.pre[3]}
<p>It doesn’t <i>fetch</i> the clock. It’s given one. So the test gives it one that always says 7. That’s called a <b>stub</b>. And if you give it a store that really works, only in memory and not in a database, it’s a <b>fake</b>. This one small change is the difference between code that one can test and code that one can’t.</p>
<p>Be careful with fakes, though. It’s green with your fake, and then with the real database it isn’t. The fake never had a UNIQUE rule. So now and then run the same tests against the real thing.</p>

<h3>10. Green yesterday, red today</h3>
<p>Nobody’s changed anything. You run it again and it’s green. So you forget about it. A week later it happens again, and somebody says “oh, that one, just run it again”. And from then on nobody believes any of them.</p>
<p>It’s always the same reason. Something goes into that test that you don’t control.</p>
${o.tab[1]}
<p>The fourth one’s the most common. <code>sleep(1)</code> is plenty on your machine, and then there’s a day when the server’s busy. Don’t wait for a time. Wait for the <i>thing</i>: look every 10 ms whether it’s done, and give up after ten seconds. That’s quicker, too.</p>
${box('There’s a test that only ever fails between 11 p.m. and midnight. What do you suspect?', 'It works with “tomorrow”, from the real clock. Or two clocks are in different time zones, and in one of them it’s tomorrow already. Hand it the time, and try 11:30 on purpose.')}

<h3>11. Halve it</h3>
<p>Something’s wrong, and you don’t know why. A lot of people now change a line, and look if it’s better, and change another one. That can take days. And when it does work, they don’t know why either.</p>
<p>Do what a scientist would. Make it happen again, with something small. Look at what comes out, exactly, and what should have. Find something similar that <i>works</i>. Make a guess that explains both. And then do an experiment that could prove you <i>wrong</i>.</p>
<p>And halve. If your data goes through ten steps, look at it after the fifth. If it’s still right there, the first five are innocent. It even works with time:</p>
${o.pre[6]}
<p>A thousand versions, and ten tries. Git does that for you, with <code>git bisect</code>, and you’ll write it yourself. Also for when one of the versions won’t even start.</p>
<p>And when you’ve found it, don’t repair it before you can say <i>why</i>. “I added 1 and now it’s right.” Is it? Why was one missing? If the loop starts at the wrong end, you’re now reading past the other.</p>

<h3>12. Which version?</h3>
<p>“The tests are green.” Somebody ran them on Monday. On Tuesday he changed a tiny thing. On Wednesday it went out to the customers. So were they green?</p>
<p>For Monday’s code, yes. A result belongs to one version, and if you change a letter it says nothing any more. So keep a fingerprint with it:</p>
${o.pre[7]}
<p>Look at the third. It <i>couldn’t</i> run, perhaps because the database wasn’t there. That’s not passed, and it’s not failed. It’s a result of its own. If you count it as “well, nothing went wrong”, then one day all of your tests are being skipped, and everything’s a lovely green.</p>

<h3>13. Saying it out loud</h3>
${ask('How do you decide what to test?', 'I divide the inputs into groups in which it should behave alike, take one from each, and then both sides of every edge: empty, one, the limit and one more. Where I can say something that’s always true, like unpacking gives back what was packed, I let a tool make up the inputs. And to see if the tests are any good, I break the code on purpose and look whether one turns red. Coverage only tells me what I’ve forgotten.', 'There’s no time for all of it. What do you test first?')}
${ask('A test fails now and then. What do you do?', 'I don’t just run it again. Something goes into it that I don’t control: the clock, chance, the order of the tests, another thread, the network. I run it in a loop to see how often it fails, and then take those away one by one. Usually it’s a fixed sleep, and I replace it by waiting for a condition. Until it’s repaired I take it out of the build, with a note, so that people keep believing the others.', 'What if it’s the program that’s flaky, and not the test?')}
${ask('Tell me about a difficult bug and how you found it.', 'Tell a real one of your own, in this order: what one could see, how you made it happen again, what you believed first and why that was wrong, how you cut the search in half, what the cause was, and which test you wrote so that it can’t come back. Two minutes. The wrong guess is the most interesting part, so don’t leave it out.', 'What would have found it earlier?')}`,
project: { name: 'shrinker', goal: 'A test tool that finds a failing input and makes it as small as possible.', stages: [
 ['l1', 'by hand, once', '<p>Do it by hand with the list that came out of that program. Leave out one number, run it, and if it still fails, go on from there. If it doesn’t, put it back.</p><p>Write down each step. You’re writing the plan for your tool.</p>', ['My smallest list has two numbers.', 'I wrote down the steps that got me there.']],
 ['B5-1', 'on something that wasn’t made for it', '<p>Take your runner into a repository of its own. Then point it at three functions from your older projects. The word cutter from your shell. The numbers of any length. Anything that packs and unpacks.</p><p>I’d be a little surprised if you found nothing.</p>', ['Three of my older functions have a property.', 'I found a mistake, or I can say why I trust the result.']],
 ['l9', 'asleep or awake?', '<p>And now turn on your own tests. Change your program in ten places, one at a time. Make a <code>&lt;</code> into a <code>&lt;=</code>. Leave out a line. Add 1. Who notices?</p>', ['I have a table of ten changes, and who noticed each.', 'At least one new test came out of it.']],
 ['B5-5', 'before and after', '<p>The README begins with a failing input, before and after. That’s all anybody needs to see to understand what it’s for. Then explain how it makes things smaller, and what it can miss.</p><p>And let Hypothesis loose on the same function. Which of you finds the smaller one?</p>', ['README and tests are on GitHub, with one commit for each stage.', 'I explained out loud the difference between an example and a property.']]] },
tasks: {
'B5-3': { title: 'Eight impostors', task: 'There’s a function <code>median</code> that’s right, and there are eight that aren’t, and you can’t see those. You have eight tests. All eight have to be caught, and the right one has to pass.</p><p>Be somebody careless. He forgets to sort. He sorts the numbers as if they were words. He forgets about the empty list. When there are two in the middle, he takes one of them. For each thing that he could do, one test.',
  hints: ['How are 9, 10 and 2 sorted, if they’re words?', 'One of them changes the list that it was given. The harness notices that by itself.'],
  done: ['All checks pass.', 'For each test I know which mistake it’s for.', 'I can describe the one that was hardest to catch.'] },
'B5-1': { title: 'The machine that finds small things', task: 'Build it. A thousand random inputs, and when one fails, smaller and smaller, until only the core is left.</p><p>Play it through once. The claim is “no list has a number above 50 in it”, and it’s found [3, 77, 12]. Make that smaller, step by step. You should end up with [51], and not with [77]. Why?',
  hints: ['What can a whole number become? The target, halfway to the target, one step toward it.', 'For a list, leave something out first, and only then make one of them smaller.', 'Why does it always come to an end?'],
  done: ['All checks pass.', 'I wrote the fourth check’s property in Hypothesis, and put its example beside mine.'] },
'B5-2': { title: 'There and back', task: 'Save any Python value as text, and get exactly the same thing back. It sounds easy. Then come <code>-0.0</code>, and NaN, and some very large numbers, and a tool that’s looking for the one that breaks yours.</p><p>Take <code>json.dumps</code> and <code>json.loads</code> first and run the checker. It’ll find something in seconds. Look at it, and explain it to yourself, before you repair anything.', teach: `
<p>The values are <code>None</code>, true and false, whole numbers of any size, floats including <code>-0.0</code>, NaN and the infinities, any text, lists, and dictionaries with text as keys.</p>
<p>Python writes <code>NaN</code> and <code>Infinity</code>, and those aren’t JSON. So think of a format that stores the type together with the value. Values that are equal always have to give the same text, and if somebody hands you a text that’s no good, raise <code>ValueError</code>.</p>`,
  hints: ['<code>float.hex()</code> writes every finite float exactly.', 'What decides the order of the keys in a dictionary?'],
  done: ['4 of 4 from the checker.', 'I noted what the plain version failed on, in its smallest form.', 'I found the first whole number that goes wrong in JavaScript.'] },
'B5-4': { title: 'A thousand versions', task: 'Somewhere among a thousand versions, something broke. Find it with about ten tests, although some of the versions can’t be tested at all.</p><p>On paper, with eight versions, and all of them can be tested. Then again, and the one in the middle won’t build. Which one do you take now?',
  hints: ['One thing stays true all the time: <code>good</code> is good, <code>bad</code> is bad, and good comes before bad.', 'If you can’t test the middle, try the ones closest to it. When is there nothing left to try?'],
  done: ['All checks pass.', 'I worked out the largest number of tests for 1,000 versions, and then measured it.', 'I hid a mistake in a repository of mine, twenty commits back, and <code>git bisect run</code> found it.'] },
'B5-5': { title: 'Green, but for what?', task: '“All the tests are green.” For which version? Store the results with a fingerprint of the files. If a single letter changes, they don’t count any more.</p><p>Two files, one result, <code>pass</code>. Then change one letter. It has to say <code>stale</code>. Write that test before you write anything else.',
  hints: ['FNV-1a starts with 0x811c9dc5. For each byte, XOR, and then multiply by 16777619, with <code>Math.imul</code>. At the end, <code>&gt;&gt;&gt; 0</code> makes it positive.', 'Bytes, and not letters: <code>TextEncoder</code>.', 'In which order do you have to ask for the four verdicts?'],
  done: ['All checks pass.', 'I found two different sets of files that would have the same fingerprint if there were no zero byte after each path.'] }
}
});
}

{
const o = OLD('B6');
BOOK('B6', {
why: `You’re looking at your invoice, and the address ends with 8812. You’re curious, and you type 8813. And there’s somebody else’s invoice. You haven’t cracked anything. You haven’t guessed a password. Somebody just forgot to ask whether you may. Most break-ins are like that. So in this module you take your own service from B1, and you attack it. First each attack works, and then it doesn’t. You’ll store passwords so that a thief can’t do anything with them, you’ll build tokens that nobody can forge, and you’ll find two ways to make money out of nothing in a little bank. It follows MIT’s 6.858, and the demands of OWASP’s standard ASVS 5.0. And you try all of it on your own programs and nobody else’s.`,
order: '1 2 B6-5 3 4 5 B6-2 6 7 B6-3 8 B6-1 9 B6-4 10 11 12 B6-6 13 14 B6-7 15 B6-8 B6-9 16 v',
lesson: `
<h3>1. Who could it be?</h3>
<p>“Is it secure?” Nobody can answer that. MIT’s course begins with three other questions, and they’re a lot more useful. What should be true? “Only Ana can read her invoices.” What can the other one do? He can guess passwords and send whatever he likes, but he can’t walk into the computer center. And what’s stopping him?</p>
<p>It’s a strange kind of problem. That Ana <i>can</i> read her invoice, you show with one test. That nobody else can, in any way at all, means that you have to think of all the ways. And he only needs one.</p>
<p>Somebody once got into the mailbox of Sarah Palin, when she was running for vice president. He didn’t have her password. But the mail company would also let you in if you could answer a few personal questions, and hers could be looked up. Good lock on the front door, and the key under the mat.</p>
<p>So when you write down who could get in, start with the mat. “Forgot your password?” The people on the phone. The old version that nobody uses any more, and that’s still running.</p>

<h3>2. 8813</h3>
<p>Back to the invoice. There are three questions, and a yes to one of them says nothing about the others:</p>
${o.tab[0]}
<p>The program had asked the first and forgotten the second.</p>
${o.pre[0]}
<p>It’s one line, and it’s the most common hole there is in web services. In the standard it’s number 8.2.2. And notice what Ben gets when he asks for Ana’s. He gets a 404, the same as for one that doesn’t exist. “You may not see this” would have told him that it’s there.</p>
<p>Do it on the server. If you hide the button, you’ve hidden a button.</p>
${box('Somebody says: “Our invoices have long random names. Nobody can guess them.” Do you still need the check?', 'Yes. Addresses get around. They’re in mails, in the history of a shared computer, in logs.')}

<h3>3. A letter with a seal</h3>
<p>You’ve logged in. Now the browser asks for the next page, and the next. How does the server know that it’s still you? It gives you something to carry. One kind is called a <b>JWT</b>, and it’s three pieces of text with dots between them. The head, the content, “this is Ana, until six o’clock”, and a signature. The signature’s computed from the rest with a key that only the server has.</p>
${o.pre[1]}
<p>Eve wrote “admin” over “ana”. But she doesn’t have the key, so the seal doesn’t fit any more.</p>
<p>Everybody who’s holding it can <i>read</i> it, though. It’s only written in a funny alphabet. So don’t put anything in there that she shouldn’t know. A seal keeps people from changing a letter. It doesn’t keep them from reading it.</p>

<h3>4. Please use no lock</h3>
<p>In the head, the token says how it was signed: <code>alg</code>. So a program reads that, and then checks the signature in that way. It sounds sensible. And one day somebody sends a token that says <code>"alg": "none"</code>. No signature needed! And there were programs that said: all right.</p>
<p>That has really happened, and more than once. You’d never let a visitor tell you which lock to check. So believe nothing that’s in there before you’ve checked the seal, and decide yourself what you accept.</p>
<p>There are three more of this family. Some methods use two keys, a secret one to sign and a public one to check, and if you accept both kinds, he takes the public one and uses it as if it were the secret. Or the token says where you can fetch the key. How kind of it. Or it’s perfectly genuine, but it was made for another service. There’s a field for that, <code>aud</code>. Look at it.</p>

<h3>5. But I logged out!</h3>
<p>Ana logs out. Is her token dead now?</p>
<p>No. It has a good seal, and it says “until six”. If somebody copied it at five, it works until six. The server can’t take it back, because it doesn’t have it.</p>
${o.tab[2]}
<p>The other way is as old as the web: a random number, and a list on the server. To log out, cross it off. But then you have to look it up every time. So “nothing stored on the server” sounds wonderful until somebody wants to log out. In practice people mix the two. Tokens that only live for a few minutes, and a short list of the ones that were taken back.</p>

<h3>6. Log in with somebody else</h3>
<p>“This app would like to see your calendar.” You’d like that too. But you don’t want to give it your password. For this there’s OAuth, and it’s a little dance.</p>
<p>The app sends you to the people who have your calendar. There you log in, and say yes. They send you back to the app with a short code. And the app goes and exchanges that code for a token.</p>
<p>Why not hand over the token right away? Because on the way back it goes through your browser, and other programs may be listening there. All right, but then they could steal the code! And exchange it themselves. So at the very beginning, the app makes up a secret, and only shows its <i>hash</i>. And when it comes to exchange the code it has to show the secret.</p>
${o.pre[2]}
<p>Eve has the code and she’s seen the hash. She can’t get from the hash back to the secret. And the code only works once. That’s called <b>PKCE</b>.</p>

<h3>7. Two people with the same ticket</h3>
<p>With the token there often comes a second one, and with that the app can get new ones, for months. It’s worth stealing. How would you notice?</p>
<p>Each time that it’s used, you get a new one, and the old one’s dead. Now somebody turns up with a dead one. So two people have had a copy. Which of them’s the thief? You can’t tell. Maybe this one is. Or the thief was here an hour ago, and this is poor Ana.</p>
<p>So throw them both out. Everything in that family’s dead, and Ana has to log in again. The thief was happy for exactly as long as it took until she opened her app.</p>

<h3>8. “Invoice 17 was paid”</h3>
<p>The payment company wants to tell you something, so it sends a request to an address of yours. But <i>anybody</i> can send a request there. “Invoice 17 was paid, kind regards.” How do you know?</p>
<p>By a seal again. You both know a secret. They compute a value from the time and the text, you do the same, and you compare:</p>
${o.pre[3]}
<p>Five messages and only one got in. The second was a real one, sent again. The third was old. In the fourth, somebody took a real one and wrote a new time on it, and because the time’s under the seal as well, that didn’t work.</p>
<p>And the last one says exactly the same as the first! There’s one blank less in it. So take the bytes as they came, before some helpful library has read the JSON and written it out again in its own way. That costs somebody an afternoon every single day, I’d guess.</p>
<p>And compare with <code>compare_digest</code>. A normal comparison stops at the first wrong letter, so it’s a tiny bit quicker when the first is wrong than when the tenth is. If you can measure that, you can guess a seal letter by letter.</p>

<h3>9. When they say no</h3>
<p>Now it’s you who’s asking, and the other side says no. Do you try again? The number tells you:</p>
${o.tab[1]}
<p>Take the second. You get a 401, so you fetch a new token and try again, and you get a 401. So you fetch a new token. Somebody’s closed that account, and your program’s going to do this all night, and to the other side it looks like an attack. So do it once, and then stop, and tell a person.</p>
<p>And when you wait, wait a different time each time, by chance. You worked out why, in the module with the simulations. A thousand polite clients that all come back after exactly four seconds aren’t polite.</p>

<h3>10. What the thief of your database gets</h3>
<p>How do you store a password? Let’s go up some stairs, and look on each one at what he’s got when he steals the whole table.</p>
<p>Just as it is. Then he has all of them, and for most people he has their mail as well. As a hash, then. Better? He takes the ten million most common passwords, computes their hashes once, and looks up everybody. So for each user, add a few random letters before you hash it, and store them beside it. That’s called <b>salt</b>. Now his big list is worthless, and he has to start over for each person.</p>
<p>And then make it slow. Do the hash twenty thousand times. When you log in, you don’t notice fifty milliseconds. He needs ten million of those, for one person, and that’s six days.</p>
${o.pre[5]}
<p>The same password, twice. In the first way you can see it, and in the second you can’t. The salt isn’t a secret, by the way. He may know it. It only makes sure that he has to do the work for everybody separately.</p>
<p>For a real product take a library that’s been tested by people who do this for a living. Here you’re writing it to understand it.</p>

<h3>11. Two letters, one signature</h3>
<p>What exactly do you put your seal on? You’ve got a few fields, and you join them with <code>&amp;</code> and <code>=</code>, and sign that.</p>
${o.pre[6]}
<p>Those are two different things, and it’s the same text. So Eve calls herself <code>eve&amp;role=admin</code>, which is silly and harmless, and lets you sign it. And then she shows it to somebody who reads it the other way.</p>
<p>So write down how long each piece is, in front of it. Then there’s only one way to read it. You’ve done that with your numbers and your files all along. Here it’s the difference between a user and an administrator.</p>

<h3>12. Pay Eve fifty. Pay Eve fifty.</h3>
<p>A real message, with a real seal. Eve recorded it, and now she sends it again. Nothing about it is forged.</p>
<p>So you have to remember what you’ve already seen. But for how long? For ever? That’s a lot to remember. Here’s how Kerberos does it, the system that MIT uses for logging in. The time’s in the message. If it’s more than a few minutes old, no. And so you only have to remember the last few minutes, because anything older would be turned away anyway.</p>
<p>It’s pretty, isn’t it? One limit makes the other one small. But it also means that if your server’s clock is an hour slow, an old message is welcome again. So setting the clock is a matter of security, and nobody thinks of that.</p>

<h3>13. The servant of two masters</h3>
<p>There’s an old story about a compiler. It was allowed to write into its own folder, to keep some statistics there. A user told it: “Please write the output into this file.” And he named the file with the bills. <i>He</i> couldn’t write there. The compiler could, and it did.</p>
<p>It had used its own rights to do a favor for somebody who didn’t have them. It’s called the <b>confused deputy</b>. And your web service is one. It can read the whole database. When somebody asks it for number 8812, and it just goes and gets it, it’s the compiler.</p>
<p>Here’s a little bank, from a lab of that course. There are two ways to get rich in it. Find them before you run it:</p>
${o.pre[7]}
<p>If you send somebody minus fifty, you’ve taken fifty. And if you send something to yourself, the second line writes over the first, and it’s a present. Two lines repair it, and neither of them has anything to do with codes and ciphers. Somebody just had to sit there and ask, “what would I do if I were mean?”</p>

<h3>14. Data that becomes a program</h3>
<p>Somebody writes a comment under your article, and the comment’s <code>&lt;script&gt;…&lt;/script&gt;</code>. If you put it into the page as it is, it <i>runs</i>, for everybody who reads it. That’s called <b>XSS</b>. And it’s the same mistake in three languages:</p>
${o.tab[3]}
<p>You’ve seen it in the shell, and you’ve seen it with the line ends. Now with a database. Save this and run it:</p>
${o.pre[8]}
<p>The first one prints everybody. The second one prints nothing, because nobody has such a silly name. With the question mark, the text goes in on a separate road, and it never becomes part of the command.</p>
<p>Don’t try to fish out the bad words. Somebody removes “script” from <code>&lt;scrscriptipt&gt;</code>, and look what’s left. Turn <i>all</i> of it into harmless text. And put quotes around everything that you put into a tag, or else a blank’s enough to begin something new.</p>
${more(`${a('https://portswigger.net/web-security', 'The Web Security Academy')} has free exercises, on servers that are there to be attacked.`)}

<h3>15. What’s in the log?</h3>
<p>After a break-in, the log’s all you’ve got. Who did what, when, from where, and to which thing? But it’s also the first thing that a thief would like to have. Lots of people can read it, and nobody ever deletes it. So what’s wrong with this?</p>
<pre>log(f"login failed for {user} with {password}")</pre>
<p>Most failed logins are typos. So now you’ve got a file with everybody’s password, one letter off. And there’s a trick that hardly anybody thinks of:</p>
${o.pre[4]}
<p>He’s got a line end in his name, and he’s written his own line into your log. So everything that comes from outside has to be written in such a way that it can’t start a new line.</p>
<p>And go and look at your own repositories: <code>git log -p | grep -iE "secret|password|token"</code>. If you find a real one, it isn’t enough to delete it. It’s in the history. Change it.</p>
${more(`${a('https://owasp.org/www-project-application-security-verification-standard/', 'OWASP ASVS')}, the long list of what to ask for.`)}

<h3>16. Saying it out loud</h3>
${ask('How would you secure an API?', 'I’d begin with what has to be true and who might want to break it. Then for each request: who is it, may he do this with this very object, and is it well formed? All of that on the server, in one place that every request goes through, and somebody else’s object looks like one that doesn’t exist. Limits on attempts, parameters for SQL, no secrets in the log. And for every check there’s a test that sends what should be refused.', 'What’s the weakest way into your own last project?')}
${ask('How do you store passwords?', 'With a slow hash made for it, like Argon2, a random salt for each user, and the number of rounds stored beside it, so that I can raise it later. The salt makes a prepared list useless, and the slowness makes guessing expensive. Plus a limit on attempts at the door. And I’d look at the way for forgotten passwords, since that’s often the easier one.', 'You’ve got a million old ones with a fast hash. How do you get them over without asking everybody?')}
${ask('What is the difference between encryption, hashing and signing?', 'Encryption hides something, and with the key I get it back. Hashing makes a fingerprint, and there’s no way back. Signing shows that it came from somebody who has the key and that nobody changed it, and everybody can still read it. So passwords are hashed, a webhook’s signed, and a backup’s encrypted.', 'A token’s signed. What may you put into it?')}`,
project: { name: 'vault', goal: 'Your service from B1, now with users, rights, and a list of attacks that fail.', stages: [
 ['l1', 'draw the enemy', '<p>Take your chronoscope. Draw it as boxes: a browser, the service, the database. Wherever something comes in that somebody else has written, make a mark. And beside each mark write one sentence that begins with “Somebody could …”.</p><p>Everything in this project happens on your own machine, against your own code.</p>', ['My drawing has at least five marks.', 'I put them in order, by how bad it would be.']],
 ['B6-5', 'Ben asks for 17', '<p>Give it users, and let things belong to them. And then write the attack before you write the check. Ben asks for observation 17, and that’s Ana’s. He gets it. Good. Now you know that your test works.</p><p>Then write the check, in <i>one</i> place, and every request has to go through there. Somebody will add a new operation next year, and he’ll forget. So write a test that notices.</p>', ['The attack worked, and now it doesn’t.', 'A new operation without the check fails a test.']],
 ['B6-7', 'ten attacks', '<p>Build in what you’ve written in the lab. And then sit on the other side of the table. A token that’s been changed. One that’s too old. A message sent twice. SQL in a name. A script in a name. A path with dots. A thousand guesses. And three of your own, and those are the ones that I’d ask you about.</p>', ['All ten fail, and each has a comment that says what it’s trying.', 'There’s no password and no token in the log.']],
 ['B6-9', 'what it doesn’t protect against', '<p>The README has your drawing, the ten attacks, and a list of what you have <i>not</i> protected against. Say that it’s for learning, and that a real service should take a tested library for passwords and tokens.</p><p>And look through the history of the repository once more, before you make it public.</p>', ['README and tests are on GitHub, and there’s no secret in any commit.', 'I explained out loud the difference between “who are you?” and “may you do this?”.']]] },
tasks: {
'B6-5': { title: 'May she?', task: 'Ana and Ben both have an account. May Ana open Ben’s bill if she changes the number in the address? And is Ana’s password in your log? Two small functions, and each of them prevents a scandal.</p><p>Make a table. Viewer, editor and administrator across the top, and read, change and delete down the side. But there’s a question that comes before the whole table. Is it even the same company?',
  hints: ['Compare the company first. After that, most of it’s one line.', 'Go through the old structure and build a new one. What do you do when you meet a list?'],
  done: ['All checks pass.', 'I found three secrets that a list of field names wouldn’t catch.'] },
'B6-2': { title: 'The seal', task: 'A token says: “I’m Ana, and I’m an administrator.” Is that so? Check it in the right order, and don’t let it choose its own method.</p><p>Take the middle part of a token and decode it. You can read it! So can anyone. Only the third part protects it. Then write the checks, in the order of the contract. The first example is from the standard, RFC 7515.',
  hints: ['To get normal base64: <code>-</code> becomes <code>+</code>, <code>_</code> becomes <code>/</code>, and fill up with <code>=</code> to a multiple of 4.', '<code>crypto.subtle.verify</code> compares for you.'],
  done: ['All checks pass.', 'I decoded the example by hand.', 'I can say what somebody could do if I used the method that’s named in the token.'] },
'B6-3': { title: 'Tickets that work once', task: 'Two protections for logging in. A secret that shows that it’s still the same app, and tickets that only work once. If one’s used twice, somebody has stolen it, and then everybody’s out.</p><p>Draw the tickets as a chain: r1 → r2 → r3. Now somebody turns up with r1. What has to happen to r3? When you can answer that, you know what you have to store.',
  hints: ['With each one, store its family, and whether it’s been used.', 'Somebody comes with a used one. What happens to the newest in the family?'],
  done: ['All checks pass.', 'I wrote down two stories in which an old ticket turns up, a thief and a lost answer, and why the server can’t tell which it was.'] },
'B6-1': { title: 'Is it really them?', task: 'Anybody can send you a message and say that he’s the payment company. Check the seal, and that it isn’t an old one sent again.</p><p>Take a header apart on paper: <code>t=100,v1=abc,v0=def</code>. What do you need each part for, and which one do you ignore?',
  hints: ['There may be several <code>v1</code> in it. One of them has to fit.', 'Collect all the differences in one number, and compare that with 0 at the very end.'],
  done: ['All checks pass.', 'I can say why the time that <code>safeEqual</code> takes doesn’t tell anybody where the first difference is.'] },
'B6-4': { title: 'Again, or not?', task: 'The other side answers with an error. Try again, get a new token, or give up? Write that decision, for every case, politely, and so that it comes to an end.</p><p>It’s a table. 200, 401, 404, 429, 500, no answer. Put one word beside each: done, renew, stop, wait. The code <i>is</i> that table.',
  hints: ['The order of your questions matters: did it work, 401, his fault, too many tries, how long.', '<code>Retry-After</code> is a number of seconds, or a date. <code>Date.parse</code> reads the date.'],
  done: ['All checks pass.', 'I simulated 1,000 clients after ten seconds of outage, with chance and without, and drew the requests per second.'] },
'B6-6': { title: 'seclab, parts 1 and 2', task: 'Passwords that a thief can’t use. Tokens that nobody can forge. And a memory for messages that have been used.</p><p>Copy the starter once, and keep it, because you’ll go on with it. Two people have the same password. Why does something different have to be stored for each? If you can say that, write the first function.', teach: `
<p>For part 1, use <code>hashlib.pbkdf2_hmac</code> and <code>os.urandom</code>, and compare with <code>hmac.compare_digest</code>. Before you write it, decide what you’ll do when there’s an old record that says it only had 1,000 rounds, and how such a record could have come about.</p>
<p>For part 2, write <code>encode_fields</code> first. Convince yourself, before you run anything, that no two different dictionaries can ever give the same bytes. Then build the token on it. And for the memory of used messages, work out what keeps it from growing for ever.</p>`,
  hints: ['Each key and each value: its length in four bytes, and then its bytes.', 'You can forget a message once it’s older than the limit. Why?'],
  done: ['3 of 3 for part 1 and 3 of 3 for part 2.', 'I have two dictionaries that come out the same when they’re joined with &amp; and =, and I can argue that mine never do.', 'I worked out how many messages it has to remember at 1,000 a second and 300 seconds.'] },
'B6-7': { title: 'seclab, parts 3 and 4', task: 'A transfer that nobody can get rich with. A fetch that gives nothing away. And then two classic attacks that should bounce off.</p><p>With a pencil: Ana sends −5 to Ben. And then Ana sends 5 to herself. What’s in the accounts afterwards, in the bank on the page before?', teach: `
<p>In part 3, the checker tries every combination of three small accounts, unknown names and strange amounts. Two things always have to hold: no money comes from nowhere, and nobody loses any who hadn’t asked for it. In part 4 it takes your harmless text and reads it back with Python’s HTML parser, in the open and inside both kinds of quotes, and then it goes at your question to the database.</p>`,
  hints: ['Ask for the type with <code>type(amount) is int</code>, because <code>isinstance</code> also takes <code>True</code>.', 'Replace the &amp; first. Otherwise you’ll replace your own.'],
  done: ['3 of 3 for part 3 and 2 of 2 for part 4, and <code>python3 check_seclab.py all</code> passes ten times in a row.', 'I can say why a missing document and somebody else’s have to give the same error.'] },
'B6-8': { title: 'With a pencil', task: 'Thirteen questions about guessing, tokens and the bank.</p><p>To warm up: he tries a million a second, and passwords have three letters. 26³ is 17,576. So he needs a fiftieth of a second, and now do it with the numbers in the questions.',
  hints: ['If a question has 10 answers that are equally likely, that’s lg 10 bits.'],
  done: ['I checked every answer, and for each miss I found the step where it went wrong.'] },
'B6-9': { title: 'Something that you’ve really built', task: 'Take one real connection that you’ve built or used. A webhook, a login with somebody else, an upload. And then think as somebody who’d like to have what’s behind it. In under a page: what should be true, what can he do, and what’s stopping him?</p><p>Write the most valuable thing at the top of the sheet. What would a thief <i>want</i>? Then five sentences that begin with “I’ll send …”.',
  hints: ['For each of his messages there’s a check that refuses it, and a test that sends exactly that and makes sure that it’s refused.'],
  done: ['I wrote it before I looked at the list, and marked it afterwards.'] }
}
});
}
}
