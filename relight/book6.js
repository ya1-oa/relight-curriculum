// F2a as a book (CP-0051). See book1.js.
{
const { run, more, a, ask, OLD, box, c, tab } = window.BOOKKIT;
const o = OLD('F2a');
const book = 'https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-spring-2015/resources/mit6_042js15_textbook/';

BOOK('F2a', {
why: `Somebody tidies up a condition in a program. <code>not (a and b)</code> becomes <code>not a and not b</code>, which looks nicer, and the tests pass. It means something else now, and it’ll be found out by a customer. In this module you build a small tool that would have caught it. To do that you need to know exactly what “and”, “or” and “if” say, what the opposite of a sentence is, and how you can be sure of something for all cases when you’ve only looked at a few. That’s logic, and it’s the part of mathematics that programmers use every hour without calling it that. It follows the first four chapters of the book for MIT’s 6.042, Mathematics for Computer Science. You don’t need any mathematics to begin.`,

order: '1 2 3 4 5 6 F2a-1 7 8 9 10 11 12 F2a-2 13 14 15 16 17 F2a-3 F2a-4 F2a-6 18 F2a-5 v',

lesson: `
<h3>1. Forty tests, all green</h3>
<p>Here’s a formula that makes prime numbers, numbers like 7 or 41 that nothing divides except 1 and themselves. Put in n = 0, 1, 2 and so on.</p>
${run('How far does it work?', `
def prime(n):
    return n > 1 and all(
        n % d for d in range(2, n))

for n in range(45):
    value = n * n + n + 41
    if not prime(value):
        print('n =', n, 'gives', value)
        break
    print(value, end=' ')
`)}
<p>41, 43, 47, 53, and on it goes. Forty times in a row, a prime. If this were a function of yours, and you’d tested it with forty inputs, you’d have gone home happy. At n = 40 it gives 1,681, which is 41 · 41.</p>
<p>It can be a lot worse. Around 1770 Leonhard Euler was convinced that no three fourth powers add up to another fourth power. Nobody could find an example for two hundred years. Then somebody did, and the smallest number in it is 95,800. You could have tested that one at random until the end of your life.</p>
<p>So trying things out tells you about the things that you tried. That’s worth a lot, and you’ll go on doing it. But if somebody asks “does it work for <i>every</i> input?”, you need something else, and it starts with saying exactly what you’re claiming.</p>

<h3>2. And, or</h3>
<p>Take two small statements that are either true or false. “It’s raining.” “The window’s open.” Mathematicians call them <b>propositions</b>. You can join them into a bigger one, and whether the big one is true depends only on the small ones. There are four cases, so you can write them all down:</p>
${tab(['P', 'Q', 'P and Q', 'P or Q'], [['true', 'true', 'true', 'true'], ['true', 'false', 'false', 'true'], ['false', 'true', 'false', 'true'], ['false', 'false', 'false', 'false']])}
<p>That’s a <b>truth table</b>, the same thing you made for the gates in F1. There’s one surprise in it, in the first row. “Or” is true if both are. At a restaurant, soup or salad means one of them, and in a program <code>or</code> means at least one. If you want exactly one, you have to say so. That’s xor.</p>
<p>Everybody writes these words differently. You’ll meet all of them, so here they are once:</p>
${o.tab[1]}
<p>The fourth row has a word in it that isn’t in most programming languages, and it causes more trouble than all the others together. It’s “if”. I don’t mean the <code>if</code> that starts a block. I mean “if P, then Q” as a statement, one that somebody might tell you, and that might be true or false.</p>

<h3>3. If the disk is full</h3>
<p>The manual says: if the disk is full, the service sends a warning. When would that be a lie? Only on a day when the disk is full and no warning comes. On all other days it’s all right. On a day when the disk isn’t full, nobody has broken any promise, whether a warning came or not.</p>
${run('In how many of the four rows is it False?', `
def implies(p, q):
    return (not p) or q

for p in [True, False]:
    for q in [True, False]:
        print(p, q, implies(p, q))
`)}
<p>So “if P then Q” is false in just one row, and it’s the same as “not P, or Q”. It feels odd that the sentence counts as true when P is false. Think of it as a rule, though, and not as a story. A list of requirements is a list of such rules, and all of them have to hold all the time, also the ones that have nothing to say today.</p>

<h3>4. The wrong way round</h3>
<p>From the rule about the disk you can make two others by turning it round, and one of them is right and the other is how people lose a day.</p>
<p>No warning was sent. So the disk wasn’t full. That’s right. If it had been, there’d have been a warning. “If not Q, then not P” says exactly the same as the original, and it has the same table. It’s called the <b>contrapositive</b>.</p>
<p>A warning was sent. So the disk was full? The rule never said that. Perhaps the service also sends one when the memory is full. “If Q, then P” is a different claim, the <b>converse</b>, and it doesn’t follow.</p>
<p>Now listen to somebody hunting a bug. “A bad cable causes timeouts. We’ve got timeouts. So it’s the cable.” It sounds like reasoning. It’s the converse. They’ll change the cable, and tomorrow there are timeouts.</p>
<p>Everyday language makes it harder, because it often means both. “If you don’t finish your homework, you can’t watch TV.” Every child hears a promise in there about what happens if he does. When you read a requirement with an “if” in it, ask whether the other direction is meant as well. Half of the time the person who wrote it hasn’t thought about it.</p>

<h3>5. Turning a condition over</h3>
<p>You have <code>a > 3 and b <= 5</code>, and you want the opposite, for the other branch. What is it?</p>
<p>When does it fail that both are true? As soon as one of them isn’t. So it’s <code>a <= 3 or b > 5</code>. Each part has been turned round, and the “and” has become an “or”. In the same way, the opposite of “a or b” is “not a and not b”. These two rules are named after Augustus <b>De Morgan</b>, and now you know what went wrong in the introduction. Somebody pushed the “not” inside and forgot to change the word in the middle.</p>
<p>And the opposite of “if P then Q”? There’s only one row in which the rule is broken: P, and not Q. That’s what a test of this rule has to look for. The disk is full, and no warning.</p>
<p>When you aren’t sure that two conditions are the same, you don’t have to think hard. There are only so many cases.</p>
${o.pre[1]}
<p>Change something in <code>after</code> and it’ll show you a case where the two disagree. With three names there are 8 cases, with ten 1,024, with twenty a million. It doubles with each one, so this is fine up to twenty or so, and hopeless at sixty. We’ll need something better for that, and it’s closer than you’d think.</p>

<h3>6. Can all of this be true?</h3>
<p>Here are five requirements, from the textbook. They were written for the message system of a file server.</p>
${tab(null, [['1', 'If the file system isn’t locked, new messages are queued.'], ['2', 'If it isn’t locked, messages go to the buffer.'], ['3', 'It isn’t locked exactly when the system works normally.'], ['4', 'If messages aren’t queued, they go to the buffer.'], ['5', 'Messages don’t go to the buffer.']])}
<p>Each of them sounds reasonable. Is there any way to fulfil all five? You could try all combinations. Or you start with the one that leaves you no choice, which is number 5. Nothing goes to the buffer. Then look at 2, the other way round: if nothing goes to the buffer, it must be locked. By 3, then, the system isn’t working normally. By 4, messages are queued.</p>
<p>So it can be done, in one way. The file system is always locked and the system never works. It’s safe to say that nobody wanted this, and you couldn’t see it in any single line.</p>
<p>Did you notice how you did it? You took a rule that forces something, wrote down what follows, and that forced the next thing. You never guessed. When nothing’s forced any more, you guess one, carry on, and go back if you run into a wall. That’s how a sudoku works, and it’s how a kind of program called a <b>SAT solver</b> deals with thousands of variables. Whether there’s a method that’s <i>always</i> fast is the most famous open question in computer science, and F5 tells you what hangs on it. You’ll write the simple version in the lab.</p>
<p>For the solver every rule has to be an “or” of simple things, a <b>clause</b>. For the rules above that’s easy, since “if P then Q” is “not P, or Q”. For longer ones there’s a trick: give every “and” and “or” in the formula a name of its own. Say x stands for “P and Q”. Then write one clause for each row of its table:</p>
${o.tab[3]}
<p>If all four hold, x can’t be anything else than “P and Q”. Do that for each piece, and the list only gets as long as the formula was.</p>

<h3>7. Everybody has a server</h3>
<p>Requirements rarely talk about one thing. They say “every request” and “some server”. Compare these two:</p>
<p>For every request there’s a server that answers it.</p>
<p>There’s a server that answers every request.</p>
<p>The words are nearly the same. In the first one, each request can have a server of its own. In the second, one poor machine has to do them all. And in plain English, “every request is answered by a server” could be either. If you write that in a design document, somebody’s going to build the other one.</p>
<p>Mathematicians have two signs for this. ∀ means “for all” and ∃ means “there is at least one”. They’re called <b>quantifiers</b>, and what matters about them is the order. ∀ request ∃ server lets the server depend on the request. ∃ server ∀ request doesn’t. In Python they’re <code>all(…)</code> and <code>any(…)</code>, one inside the other.</p>
<p>The second sentence implies the first one. If one server does everything, then each request has one. To show that it doesn’t go the other way, you build a tiny world where the first is true and the second isn’t. Two requests, two servers, each server answers one. Done. This is called a <b>counter model</b>, and in the lab you’ll write a program that finds them.</p>

<h3>8. The opposite of a promise</h3>
<p>“All backups can be read.” What’s the opposite? A lot of people say “no backup can be read”. But the promise is broken as soon as there’s a single one that can’t. So when a “not” moves past “for all”, it turns into “there is”, and the other way round.</p>
<p>With two of them, flip both:</p>
${o.tab[4]}
<p>Look at the last row, because it’s where people go wrong. For a user to have a bad moment now and then doesn’t break this promise at all. It says only that there’s some time at which the page loads.</p>
<p>This isn’t a word game. The opposite of a requirement tells you what a failed test has to show you. If you can’t say what the opposite is, nobody can test it, and it’s not a requirement yet. It’s a wish.</p>

<h3>9. All zero of them</h3>
<p>What’s <code>all([])</code>? There’s nothing in the list. Are all of them good?</p>
${o.pre[2]}
<p>True. If you think that’s strange, try to show me one that’s not good. “For all” is only false if there’s an example against it, and an empty list has no examples of anything.</p>
<p>It’s sensible, and it bites. Somebody renames the folder with the tests. The build finds no tests, runs all zero of them, and says that all tests passed. The light is green for weeks. So when a program reports that everything’s fine, let it also say how many things it looked at. You did that in <code>tally</code>, back when we got “0 errors” out of a log that wasn’t there.</p>

<h3>10. In or out</h3>
<p>You’ve used sets in Python. In mathematics a <b>set</b> is the same: a bunch of things, and the only question you can ask is whether something’s in it. Nothing is in it twice, and there’s no order.</p>
<p>And because “is it in there?” is a yes-or-no question, everything you know about “and” and “or” works here too. x is in A ∪ B, the <b>union</b>, if it’s in A or in B. It’s in the <b>intersection</b> A ∩ B if it’s in both. And A − B is “in A and not in B”. So you’ve got De Morgan for sets, for nothing. If you ever forget a law about sets, ask when some x is on the left side, ask when it’s on the right, and compare.</p>
${box('Try it: A is {1, 2, 3} and B is {2, 3, 4}. What are A ∪ B, A ∩ B and A − B?', '{1, 2, 3, 4}, {2, 3} and {1}.')}
<p>How many subsets does a set of n things have? For each thing you decide, in or out. That’s one bit for each, so there are as many as there are rows of n bits, 2<sup>n</sup>. Counting one thing by turning it into another that you already know how to count is a trick worth remembering.</p>

<h3>11. Who has what</h3>
<p>Ann has a laptop and a phone. Bob has a phone. Cem has nothing, and there’s a tablet that nobody owns. Write it as pairs, and it’s a <b>relation</b>:</p>
${o.pre[3]}
<p>Draw it. People on the left, devices on the right, an arrow for each pair. Now go along the dots and count arrows. How many leave each person? How many arrive at each device? There are five words for what you might find, and they’re used so much that it’s worth learning them:</p>
${o.tab[5]}
<p>Ours is none of the five. Ann has two arrows, Cem has none, the phone gets two, the tablet gets none. Notice that you couldn’t have found out about Cem or the tablet from the list of pairs. They aren’t in it. A table of orders will never tell you about the customers who didn’t order anything.</p>
<p>Now a proof without any formula. If a function sends every file to a number of 16 bits, there are 65,536 possible numbers. Give it 65,537 files. Each has one arrow, and there aren’t enough places for them, so two arrows must arrive at the same one. No cleverness helps. It’s called the <b>pigeonhole principle</b>, and it’s also why no program can make <i>every</i> file shorter: there are fewer short files than long ones.</p>

<h3>12. One arrow after another</h3>
<p>We know who has which device. Suppose we also know that the laptop runs Linux and the phone Android. Which systems does Ann use? Follow her arrows to the devices, and then their arrows onward. Linux and Android. Bob: Android.</p>
<p>You’ve made a new relation out of two old ones by walking along both. It’s called their <b>composition</b>. If you’ve ever written this, you’ve done it for a living:</p>
${o.pre[5]}
<p>A table in a database is a relation, the join is a composition, and the word “relational” in relational database means exactly that. When Edgar Codd proposed it in 1970, he was taking this page and suggesting that one could run a company on it.</p>
${more(`Chapter 4 of ${a(book, 'the 6.042 textbook')} (a free PDF) goes on from here. The database modules start with this idea too.`)}

<h3>13. A proof is an argument that holds</h3>
<p>Now for the real question. How do you show something for all cases, when there are infinitely many?</p>
<p>With a chain of steps, where each one is safe: if what you had before is true, so is what you have now. That’s all a <b>proof</b> is. There’s nothing in it that you don’t do when you explain to somebody why his plan can’t work.</p>
<p>The plain way to show “if P then Q” is to start with P and walk to Q. Sometimes it’s easier to walk from the other end. I want to show that if a number isn’t a fraction, its square root isn’t one either. “Isn’t a fraction” gives me nothing to calculate with. So take the contrapositive: if the root <i>is</i> a fraction, m/n, then the number is m²/n², and that’s a fraction as well. Finished, in one line.</p>
<p>And sometimes it’s easiest to split up. Six people are in a room. I claim that you’ll find three who all know each other, or three who are all strangers. Pick one, call her Xenia. There are five others, so at least three of them she knows, or at least three she doesn’t. Say she knows three. If two of those know each other, there’s your three, with her. If none of them do, they’re three strangers. If she doesn’t know three of them, the same argument works with the words exchanged. It’s true for any six people on earth, and I haven’t met any of them.</p>
<p>When you split into cases, say why there aren’t any others. In programs the forgotten case is where the bug lives.</p>

<h3>14. Suppose it weren’t so</h3>
<p>The third way is the one from detective stories. Suppose that he did it. Then he’d have had to be in two places at once. So he didn’t.</p>
<p>The most famous one is about two and a half thousand years old. I claim that √2 isn’t a fraction. Suppose it were, n/d, and suppose we’ve already canceled whatever can be canceled. Square it: n² = 2d². So n² is even, and then n is, because the square of an odd number is odd. An even number squared can be divided by 4. So 2d² can be divided by 4, d² is even, and so is d. Both even? But we’d canceled everything. That’s impossible, and so there was no such fraction.</p>
<p>This is a <b>proof by contradiction</b>. It’s powerful, and a bit dangerous, because if you make a mistake somewhere you’ll also arrive at something impossible, and you’ll be delighted.</p>

<h3>15. The smallest one that fails</h3>
<p>The fourth way is the one I’d like you to keep. Suppose that something goes wrong for some numbers. Then there’s a <i>smallest</i> one for which it goes wrong. And for everything below, it’s fine.</p>
<p>I claim that every whole number above 1 can be made by multiplying primes. Suppose not. Take the smallest one that can’t, and call it m. It isn’t a prime, or it’d be finished already. So it’s a · b, with both of them smaller than m. But everything below m is fine. So a is made from primes, and b is, and then so is m. It wasn’t a failure at all.</p>
<p>In F2 you’ll see the same thing from the other side, as induction. And you’ve already used it, in the lab of F1. When a program fails on nine thousand lines, look for the smallest input that still fails. Nothing in it is superfluous any more, and it usually tells you what’s wrong.</p>

<h3>16. Proofs that aren’t</h3>
<p>You can write something that looks exactly like a proof and is nonsense. It’s worth collecting a few of those, since they fail in the same ways as code reviews.</p>
<p>All horses have the same color. One horse has the same color as itself. Now suppose that it’s true for any group of n horses, and take n + 1. Take one away, and the rest have the same color. Put it back and take away another: again the same color. So they all have the same one. Where’s the mistake?</p>
${box('Think before you open it.', 'With two horses. Take one away, one is left; put it back, take away the other, one is left. The two groups have no horse in common, so nothing connects their colors. From two on, every step is fine. The very first one isn’t. Always try the step with the smallest numbers.')}
<p>Here’s another one. Let a = b. Then a² = ab, so a² − b² = ab − b², so (a − b)(a + b) = (a − b) · b, so a + b = b. With a = b = 1 we get 2 = 1. The last step divides by a − b, and that’s zero. There was a condition on that step, “if it isn’t zero”, and nobody mentioned it.</p>
<p>And the third kind starts with what it wants to show, turns it around until something true comes out, and stops, satisfied. But you can get from false to true: square 1 = −1. Find your proof backwards, by all means, everyone does. Then write it forwards and see whether each step still holds.</p>
<p>And watch out for the word “clearly”. It tends to stand exactly where the author wasn’t sure.</p>

<h3>17. For somebody who wasn’t there</h3>
<p>The textbook gives some advice on how to write a proof, and it’s the best advice I know on how to write a design document.</p>
<p>Say at the start how you’re going to go about it. Write whole sentences. Use a sign where it helps, and only after you’ve said what it stands for. If you need the same step several times, pull it out and give it a name, as you would with a function. At the end, say what you’ve shown. And decide what your reader is going to accept without a reason. If you’re not sure he will, give the reason.</p>
<p>In the lab you’ll go one better. Several of the proofs from these pages turn into programs. If a proof says “take one person, look at the other five”, then that’s a function that finds the three people, and it’ll work for any six you give it. A proof by cases is a chain of ifs. The one with the smallest failure is a loop that makes something smaller. There’s less of a difference between proving and programming than people think.</p>
${more(`Section 1.9 of ${a(book, 'the textbook')} has the advice in full.`)}

<h3>18. Saying it out loud</h3>
${ask('Can you simplify this? not (a and not b) or b', 'Push the not inside: “not a, or b”. Then there’s “or b” once more, which adds nothing. So it’s <code>not a or b</code>, and that’s “if a then b”. Then I’d check it with the four cases, and I’d leave a test behind that compares the old condition with the new one.', 'When would you not simplify? (When the long form says what the business rule says, and the short one doesn’t.)')}
${ask('How can you be sure that this function is right for all inputs?', 'With examples alone I can’t. If there are few enough inputs, I try them all. Otherwise I say what should be true for every input, and give an argument, usually by cases, where I also say why there are no more cases. For a loop, I look for something that stays true in every round. In practice I add random tests that compare it with a slow and simple version, and they’re good at finding what my argument forgot.', 'What would you do if the random test finds a failure with 500 elements? (Make it smaller.)')}
${ask('The requirement says: every project has an administrator. Is that enough?', 'It leaves things open. May one person be the administrator of several projects? Can there be two? What if the administrator leaves the company, and what about a project that’s just being created? I’d write it as: for every project, at any time, there’s at least one active user who is its administrator. The opposite is a project and a moment without one, and so I know what to test: remove the last administrator and see what happens.', 'Is “there is an administrator for all projects” the same sentence?')}`,

project: { name: 'samecond', goal: 'A tool that finds out if two conditions in a program mean the same.', stages: [
 ['l5', 'your own pair', `<p>You’ve seen a program that compares two conditions. Here’s the one from the introduction:</p>${run('In which cases do they differ?', `
from itertools import product

def first(a, b):
    return not (a and b)

def second(a, b):
    return not a and not b

for a, b in product([False, True],
                    repeat=2):
    same = first(a, b) == second(a, b)
    print(a, b, 'same' if same
          else 'DIFFERENT')
`)}<p>Repair the second one until all four rows agree. Then find a condition with three names in some code of yours, write it in a second way, and compare the two.</p>`, ['I know how to turn over “a and b” without looking.', 'I compared two versions of a condition from my own code.']],
 ['l9', 'read a condition as text', '<p>Right now you have to write a function for each condition. Your tool should take them as text. Python can read its own language for you: <code>ast.parse("a and not b", mode="eval")</code> gives you a tree, and <code>ast.dump</code> prints it. Look at a few of those first.</p><p>Then write a function that walks through the tree and collects the names. Allow names, and, or, not, True, False, and nothing else. Whatever else turns up gets a polite refusal.</p><p>Why be so strict, when there’s a function called <code>eval</code> that would do it in one line? Because <code>eval</code> runs whatever it’s given, and one day it’ll be given <code>__import__("os")</code> and something nasty after it. Write the test for that before you write the code.</p>', ['From “(a or b) and not a” I get the names a and b.', 'A text that would start a program is refused, and there’s a test for it.']],
 ['F2a-2', 'the first difference', '<p>Put the two together. Take two texts, collect the names in both, go through all the cases, and stop at the first one where they differ. Print it. One example convinces a colleague faster than the words “not equivalent”.</p><p>Then see how long it takes with 10, 15 and 20 names. Predict 30 before you give up waiting.</p>', ['It shows a case in which the two differ, or says that they’re the same.', 'I wrote down my prediction for 30 names.']]] },

tasks: {
'F2a-1': { title: 'Lab, part 1: formulas', task: 'Your program is going to understand logic. It’ll say whether “P or not P” is always true, push a “not” inside, turn a formula into clauses, and then solve them like a sudoku.</p><p>A formula is either a name, or a word like “and” with smaller formulas in it. So each function looks at what it’s got, and calls itself for the smaller ones. Do “P and Q” with its four rows first.</p><p>For <code>clauses</code>, take the table for x = “P and Q”, and get one clause from each row on paper. For <code>solve</code>, use the five rules about the file server, and note at each step which rule left you no choice.',
  hints: ['push_not: give a helper a second argument, “is this turned over?”. It saves you a lot of cases.', 'clauses: “if P is true and Q is false, then x is false” is an <i>or</i> of three things.', 'solve: when a variable gets a value, some clauses are finished and others get shorter. What does it mean when one gets empty?'],
  done: ['5 of 5 for part 1.', 'I wrote the clauses for x = (P xor Q) on paper, with the row that each one comes from.', 'My own <code>solve</code> found the answer for the five rules.'] },
'F2a-2': { title: 'Lab, part 2: all, some, and who has what', task: '“Everybody has a friend” and “there’s somebody who’s everybody’s friend”. Your program will go through all small worlds until it finds one in which the first is true and the second isn’t, and show it to you. Then it’ll sort relations into the five kinds, and join two of them.</p><p>Draw such a world with two people first. It’s what your program should come up with.',
  hints: ['holds: the first quantifier is a loop. What’s left is the same question with one variable less.', 'counter_model: how many relations are there on 3 things?', 'then: sort the second relation by its first half before you start.'],
  done: ['5 of 5 for part 2.', 'I found two counter models by hand before the program did: for “symmetric and transitive, so reflexive”, and for “for every x some y” against “one y for all x”.', 'I can say why <code>kinds</code> needs to be told A and B, and not only the pairs.'] },
'F2a-3': { title: 'Lab, part 3: proofs that run', task: 'Find the step at which a false induction breaks. Make a failing input as small as it goes. And turn three proofs into functions that do what the proof promises, among them the six people in the room.</p><p>Begin with the horses. Go through the argument with one horse and then with two, and write down where it breaks. Your first function looks for exactly that.',
  hints: ['trio: five questions about one person, and then three more at most.', 'teams: how many teams of the second kind can you need at most? Which exchange leaves the number of people the same?', 'always: a search that goes outward step by step meets the states in the order of their distance. Remember where you came from.'],
  done: ['5 of 5 for part 3, and <code>python3 check_prooflab.py all</code> passes ten times in a row.', 'In <code>trio</code> there’s a note at each line that says which case it is.', 'I can say why <code>shrink</code> stops, by naming the thing that gets smaller.'] },
'F2a-4': { title: 'With a pencil', task: 'Sixteen questions about statements, their opposites, and counting. For an opposite, write the sentence down with “for all” and “there is” first, and then flip them one after the other from the left.</p><p>One to warm up. What’s the opposite of “all the lamps are on”? “All the lamps are off” is the answer most people give. It only takes one lamp that’s off.',
  hints: ['For the rules, begin with the one that leaves no choice.'],
  done: ['I got all 16 in the end, and wrote a line about each one that I had wrong.'] },
'F2a-6': { title: 'For your GitHub: finish samecond', task: 'The tool works. Now make it something that you’d use yourself.', teach: `
<pre>
$ python3 samecond.py \\
  "not (a and b)" "not a and not b"
different: a=False b=True
  first:  True
  second: False
</pre>
<p>For more than twenty names, going through all the cases takes too long. But you’ve written a solver. Two conditions are the same exactly if “the first differs from the second” can never be satisfied. So build that formula, turn it into clauses, and let <code>solve</code> look for an answer. If it finds one, that’s your counterexample. If there’s none, they’re the same.</p>
<p>Then go hunting. Take a project that you use, look for a condition that somebody has rewritten, and put both versions in. Show what you found in the README, even if they turned out to be the same. A tool with a real example beside it says a lot more than one with <code>a</code> and <code>b</code>.</p>
<p class="more">More: ${a('https://docs.python.org/3/library/ast.html', 'the ast module')}.</p>`,
  hints: ['The tree has only five kinds of nodes that you allow. One short function that calls itself will do.'],
  done: ['It’s right for at least ten pairs, half of them equal, and these are my tests.', 'Input such as <code>__import__("os")</code> is refused, and a test shows it.', 'I tried it on a condition from a real project, and the README shows it.', 'I can explain what happens with 30 names.'] },
'F2a-5': { title: 'What did he mean?', task: 'Here’s a request of the kind that you’ll get at work.</p><p>“If a payment fails, the customer gets an e-mail, and every failed payment is retried by a worker unless it has been refunded, and there is always someone who is informed.”</p><p>It sounds clear, and it has at least four meanings. Find the places, say which meaning you’d choose and whom you’d ask, and write it again so that a test can tell whether it’s been fulfilled.</p><p>Underline every word that two people could argue about. “Fails.” “Somebody.” “Always.” “Unless.” Then, for each of them, write down two ways to read it.',
  hints: ['Read it as somebody who wants to do as little as possible and still be able to say that he did it.', 'What does it say about a day on which no payment failed?'],
  done: ['I wrote it first and marked it afterwards.'] }
}
});
}
