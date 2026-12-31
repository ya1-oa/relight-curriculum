// F1 as a book (CP-0050). See book1.js. The rows of the tables and the measured times come from the older text.
{
const { run, more, a, ask, OLD, box, c, tab } = window.BOOKKIT;
const o = OLD('F1');

BOOK('F1', {
why: `Here’s something you can try on any computer. Take a square of 67 million numbers and add them up, row by row. Then add up the same numbers again, column by column. It’s the same number of additions and the same answer, and the second time takes about eighteen times as long. By the end of this module you’ll know why, all the way down to the wires, and you’ll have measured it on your own machine and drawn the curve. To get there you go through the two things under every program you’ll write. First the tools you work with all day, the shell and Git and a profiler, which are taught at MIT in a class called the Missing Semester, because nobody ever gets around to explaining them. Then the machine itself, after MIT’s 6.004, from a single gate up to a small processor that you build.`,

order: '1 2 3 4 5 F1-10 6 7 8 9 10 F1-9 11 12 13 F1-11 14 15 16 17 18 19 20 21 F1-4 22 F1-5 23 24 25 26 27 28 29 30 31 F1-6 F1-7 F1-12 32 F1-8 v',

lesson: `
<h3>1. What happens when you press Enter</h3>
<p>You’ve been typing commands for three modules, and something has been reading them. The window that shows the text is called the terminal, and it understands nothing. Behind it runs a program that takes your line apart and does something about it. That program is the <b>shell</b>, and the usual one is called bash.</p>
<p>Say you type this:</p>
${o.pre[0]}
<p>First the shell cuts the line at the spaces. The quotation marks tell it that <code>my notes</code> is one word, so there are three: <code>ls</code>, <code>-l</code> and <code>my notes</code>. If you leave the quotes out there are four, and <code>ls</code> goes looking for a file called “my” and another one called “notes”. A good share of the trouble that people have with shell scripts is this.</p>
<p>The first word is the name of a program. The shell has a list of folders, kept in a variable called <code>PATH</code>, and it goes through them in order until it finds a file with that name. Type <code>which ls</code> and it’ll tell you which one it found. Then it asks the operating system to start that file as a new <b>process</b>, hands it the other words, and waits until it’s finished.</p>
<p>A process is a program while it’s running. It has its own memory, and it remembers a few things about itself, one of them being which folder it’s in. If you start the same program twice you have two processes, and they don’t know about each other.</p>
${more(`${a('https://explainshell.com/', 'explainshell')} takes any command apart and explains each piece. ${a('https://missing.csail.mit.edu/2026/course-shell/', 'The Missing Semester’s first lecture')} is what the next few pages follow.`)}

<h3>2. The one that can’t be a program</h3>
<p>Now a riddle. Nearly every command is a program in some folder: <code>ls</code>, <code>grep</code>, <code>python3</code>, your own <code>tally</code>. But <code>cd</code> isn’t. You won’t find a file that does it. Why not?</p>
<p>Suppose there were one. You type <code>cd photos</code>. The shell starts it as a new process. The new process goes to the folder <code>photos</code>, very satisfied, and ends. And you? You’re still where you were, because the shell is a different process and its folder hasn’t changed.</p>
<p>So the shell has to do it itself, and a command like that is called a <b>built-in</b>. In the lab you’ll write a small shell, and this is the point where most people notice it for the first time, because their <code>cd</code> works perfectly and nothing happens.</p>

<h3>3. Zero means fine</h3>
<p>When <code>tally</code> was finished it handed back a number, and now you can see who gets it. The shell does. It keeps the last one in a variable with a strange name:</p>
${o.pre[1]}
<p>Zero for success, anything else for some kind of trouble. It seems the wrong way round until you think about it. There’s one way for things to go right, and a program may want to tell you about several ways in which they went wrong.</p>
<p>The shell uses it to decide what to do next. <code>a && b</code> runs b only if a went well. <code>a || b</code> runs b only if it didn’t. So this makes a folder and goes into it, but doesn’t go anywhere if it couldn’t be made:</p>
${c(`mkdir photos && cd photos`)}
<p>Every program decides for itself what counts as trouble. <code>grep zed names.txt</code> prints the lines with “zed” in them, and if there are none it says 1. Nothing is broken. It’s only telling you that it found nothing. Keep that in mind, because in a few pages it’s going to stop a script.</p>

<h3>4. Where the output goes</h3>
<p>A program doesn’t know that there’s a screen. It writes into something called stream 1, and the shell has connected stream 1 to the screen before the program started. There are three of these: 0 is where it reads from, 1 is for results, and 2 is for complaints. You used 1 and 2 in <code>tally</code>.</p>
<p>Since it’s the shell that does the connecting, you can ask for something else:</p>
${tab(null, [['<code>&gt; f</code>', 'results go into the file f, which is emptied first'], ['<code>&gt;&gt; f</code>', 'results are added to the end of f'], ['<code>&lt; f</code>', 'read from f and not from the keyboard'], ['<code>2&gt; f</code>', 'complaints go into f'], ['<code>2&gt;&amp;1</code>', 'complaints go wherever results are going right now']])}
<p>The last two words of that last row, “right now”, have cost people whole afternoons. You want everything in one file. Do you write <code>&gt; f 2&gt;&amp;1</code> or <code>2&gt;&amp;1 &gt; f</code>? The shell goes through them from left to right.</p>
<p>The first way, results are sent to f, and then complaints are sent to wherever results go, which is f. Good. The second way, complaints are sent to wherever results go, and that’s still the screen, and <i>then</i> results are sent to f. The complaints stay on the screen. Nothing is tied together. It copies the address and moves on, just as <code>b = a</code> did with a number.</p>
${o.pre[5]}

<h3>5. One small job each</h3>
<p>If the shell can connect a program to a file, it can connect it to another program. <code>a | b</code> starts both and lets b read what a writes. It’s called a <b>pipe</b>.</p>
<p>Here’s a file with six names, one per line: ann, bob, ann, cat, ann, bob. Which is the most frequent? You could write a small Python program. Or you could do this, adding one piece at a time and looking at what comes out:</p>
${o.pre[2]}
<p><code>uniq -c</code> joins equal lines and counts them, but only when they’re right beside each other, and that’s why there’s a <code>sort</code> in front of it. Then sort again, by number and backwards, and take the first line. Four small programs, and not one of them was written for this. You’ve just rebuilt the inside of <code>tally</code> in one line.</p>
${box('What does uniq -c print without the first sort?', 'Six lines, each with a 1. No two equal names stand beside each other in the original file.')}
<p>Now watch what happens when something goes wrong. The file <code>log</code> doesn’t exist:</p>
${o.pre[3]}
<p>It says there are 0 errors in the log, and it says that all went well. Both are lies. <code>grep</code> failed, <code>wc</code> counted the no lines that it got, and was happy, and the shell only passes on what the <i>last</i> program says. If this is in a script that checks something every night, you’ll sleep well for months.</p>
<p>That’s why careful scripts start with <code>set -euo pipefail</code>. The e stops the script when a command fails, the u complains about variables that were never set, and pipefail makes a pipe fail if any part of it did. There’s one exception, and it makes sense: a command on the left of <code>&amp;&amp;</code> or <code>||</code>, or after an <code>if</code>, is allowed to fail. You were asking. Otherwise our <code>grep</code>, finding no zed, would end the whole script.</p>
${more(`${a('https://www.shellcheck.net/', 'ShellCheck')} reads your script and tells you which of these you’ve fallen into.`)}

<h3>6. A name made from the contents</h3>
<p>You’ve been told to commit after every stage, and you have a folder called <code>.git</code> that you’ve probably never looked into. Let’s look. Git’s commands are famous for being confusing, and nearly all of the confusion goes away once you know what’s in that folder, because it’s surprisingly simple.</p>
<p>Suppose you wanted to keep every version of every file that you ever had. What would you call them all? <code>main-old.py</code>, <code>main-old2.py</code>? Git takes the bytes of the file and calculates a number from them, and that number is the name:</p>
${run('How many entries are in the store?', `
import hashlib

store = {}

def put(text):
    h = hashlib.sha256(text.encode())
    key = h.hexdigest()[:8]
    store[key] = text
    return key

print(put('hello'))
print(put('hello!'))
print(put('hello'))
print(len(store))
`)}
<p>Put in the same thing twice and you get the same name, so it’s only kept once. Change one character and the name is completely different. A calculation like this is called a <b>hash</b>. Git’s gives 160 bits, written as forty hex digits. Could two different files end up with the same one? In principle yes. The chance is so small that nobody plans for it.</p>
<p>Two good things come with it for free. A file that you haven’t touched in a hundred commits is stored once. And nothing in the store can be changed behind your back, since then its name would no longer fit it.</p>

<h3>7. Files, folders and commits</h3>
<p>There are three kinds of things in the store. A <b>blob</b> is the contents of a file, without its name. A <b>tree</b> is a folder: a list of names, and beside each name the hash of a blob, or of another tree. And a <b>commit</b> is a small note with the hash of one tree on it, the hash of the commit before, who, when, and your message.</p>
${o.pre[6]}
<p>Now change <code>main.py</code> and commit. There’s a new blob, with a new hash. So the tree for <code>src</code> has something different in it, and it gets a new hash. So does the tree above it, and so does the commit. The README hasn’t changed, so its blob is simply used again. Every commit is a complete picture of your project, and it costs you only what’s different.</p>
<p>It also tells you why you can’t edit a commit. If you change the message, the bytes are different, so the hash is different, so it’s another commit. When Git offers to “amend” one, it makes a new one and quietly walks away from the old.</p>
<p>Each commit knows the one it came from. Follow those pointers back and you get the whole history. Usually there’s one, the very first commit has none, and a merge has two. If you draw it with dots and arrows you’ll never find a way round in a circle, since a commit can only point at something that already existed. Mathematicians call such a drawing a <b>directed acyclic graph</b>. It’ll come up again and again, from build tools to airline schedules, usually as the three letters DAG.</p>

<h3>8. The only things that move</h3>
<p>Nobody wants to type forty digits. So Git lets you stick names on commits, and those are the only things in the whole system that ever move.</p>
<p>A <b>branch</b> is such a name. It’s a file with forty digits in it, and you can look at it:</p>
${c(`cat .git/refs/heads/main`)}
<p>That’s all a branch is. People are afraid to make one, as though it copied the project, and it’s a file of 41 bytes. <code>HEAD</code> is another name, and it says where you are at the moment, usually by naming a branch.</p>
<p>So when you commit, Git stores the blobs and trees that are new, stores a commit that points back to where you were, and then writes the new forty digits into the file for your branch. The history grew by one, and the sticky note was moved.</p>
<p>Next time a Git command frightens you, ask two things. Which new objects does it make? And which name does it move? There’s nothing else it can do.</p>
${more(`${a('https://git-scm.com/book/en/v2/Git-Internals-Git-Objects', 'the chapter on objects')} in the Git book has commands for looking at your own.`)}

<h3>9. Two people, one file</h3>
<p>You and somebody else started from the same commit on Monday. It’s Friday, and both of you have changed things. Git has to put it together. It has your version and theirs. Is that enough?</p>
<p>Take a file <code>b.txt</code> that you have and they don’t. What should happen to it? If it was there on Monday, they deleted it, and it should go. If it wasn’t, you added it, and it should stay. With only the two versions of Friday you can’t tell. You need Monday’s as well. The last commit that you have in common is called the <b>merge base</b>, and every merge is a comparison of three.</p>
<p>With three it’s easy. Only one of you changed something: take the change. Both made the same change: take it. Both changed it, differently: now a person has to look, and that’s a <b>conflict</b>. Git writes both versions into the file with <code>&lt;&lt;&lt;&lt;&lt;&lt;&lt;</code> and <code>&gt;&gt;&gt;&gt;&gt;&gt;&gt;</code> around them, and waits.</p>
${tab(['Monday', 'you', 'they', 'result'], [['old', 'old', 'new', 'new'], ['old', 'new', 'old', 'new'], ['old', 'new', 'new', 'new'], ['old', 'one', 'another', 'you decide'], ['old', 'deleted', 'old', 'deleted']])}
<p>A conflict feels like an accident. It’s Git telling you honestly that it doesn’t know what you two want.</p>
${more(`${a('https://learngitbranching.js.org/', 'Learn Git Branching')} is a game, and an hour of it is worth more than any chapter about merging and rebasing.`)}

<h3>10. Taking it back</h3>
<p>Three weeks ago somebody put in a commit that turns out to be bad, and there are forty good ones on top of it. How do you get rid of just that one?</p>
<p><code>git revert</code> does, with a trick that’s worth following once. It’s the same merge of three, with the roles handed out differently. Take the bad commit as Monday. “You” are the present state, with all forty commits. “They” are the commit just before the bad one. Seen from the bad commit, the only thing that “they” changed is that the bad part is gone. And “you” have everything that came later. Merge the two, and you have the present without the bad part. The result is a new commit, and nothing has disappeared from the history.</p>
<p><code>git reset</code> is quite another thing. It picks up the sticky note and puts it on an older commit. The later ones still exist, but no name leads to them any more. On a branch that only you have, that’s fine. On one that others are working on, it’s how you make enemies, because their work was built on commits that you’ve just dropped.</p>
<p>And if you did it by accident? The commits are still in the store. <code>git reflog</code> lists every place your notes have been in the last weeks. Find the hash, make a branch there, and breathe.</p>

<h3>11. Which of a thousand</h3>
<p>Git’s history is good for something else. Your program worked in October and it’s broken now, and there are a thousand commits in between. Which one did it?</p>
<p>You know how to do this. One end is good, the other is bad. Test the one in the middle. If it’s good, the damage was done later. If it’s bad, it was done there or earlier. Half of them are gone after one test, and after ten you’re holding the commit. It’s the phone book. Git will even do the bookkeeping, with <code>git bisect</code>.</p>
<p>What makes it work is a sentence that stays true the whole time: the left end is good and the right end is bad. Somewhere between a good one and a bad one, it has to change. As long as you never move an end without testing it, that sentence holds, and at the end the two are neighbors. In F2 you’ll meet such sentences again, under the name of invariants, and you’ll use them to prove that a loop is right.</p>
${run('How many tests for 1,000 commits?', `
bad_since = 733    # we don't know this
good, bad, tests = 0, 999, 0

while bad - good > 1:
    middle = (good + bad) // 2
    tests += 1
    if middle >= bad_since:
        bad = middle
    else:
        good = middle

print('first bad one:', bad)
print('tests:', tests)
`)}

<h3>12. Less and less of it</h3>
<p>The same idea works on the input. A customer sends you a file with nine thousand lines, and your program falls over on it. You won’t find out why by reading nine thousand lines.</p>
<p>Throw away half of the file and try again. Still broken? Good, you’ve got rid of half. Not broken? Put it back, and try the other half. When neither half works by itself, take smaller bites, a quarter, an eighth, down to single lines. When you can’t take away one more line without the problem going away, stop. What’s left is usually three or four lines long, and by then you mostly don’t need to look for the bug any more, because it’s looking at you.</p>
<p>When you report a bug to somebody else’s project, do this first. A report with four lines gets answered.</p>

<h3>13. Where the time goes</h3>
<p>Now the other kind of trouble. It works, and it’s slow.</p>
<p>Everybody has a theory about why, and the theory is nearly always wrong. So measure. The first tool is one word, <code>time</code>, in front of the command. In the lecture they did it with a program that fetches a web page:</p>
${c(`real  0.272 s
user  0.079 s
sys   0.028 s`)}
<p><b>Real</b> is what a clock on the wall says. <b>User</b> is how long the processor worked on the program, and <b>sys</b> how long it worked for the program inside the operating system. Together those are 107 milliseconds. What happened in the other 165? Nothing. It was waiting for the network. You could make that program’s code infinitely fast, and it would still take 165 milliseconds. A surprising amount of clever work goes into programs that are mostly waiting.</p>
<p>If the processor <i>is</i> busy, you need to know with what, and that’s what a <b>profiler</b> tells you.</p>
${o.pre[8]}
<p>Look at the column <code>tottime</code>, time spent in the function itself. Did you guess <code>slow</code>? It’s <code>count</code>, which <code>slow</code> calls three thousand times, and nobody ever looks at what it returns. Somebody left it in.</p>
<p>Profilers give you two numbers for each function, and it helps to keep them apart. One is the time in the function itself. The other counts everything that it called as well. <code>main</code> always has 100 percent of the second kind, which tells you only that <code>main</code> is running.</p>
${more(`${a('https://docs.python.org/3/library/profile.html', 'Python’s profilers')}, and ${a('https://missing.csail.mit.edu/2026/debugging-profiling/', 'the lecture')}.`)}

<h3>14. The same sum, eighteen times slower</h3>
<p>And sometimes the profiler points at a line, and you look at it, and there’s nothing wrong with it. Here’s that program from the beginning. It has a square of numbers, 8,192 by 8,192, and adds them up twice.</p>
${o.pre[17]}
<p>The two loops in the middle are twins. In the first, i is on the outside and in the second it’s j. You’d build it with <code>gcc -O1 cache.c -o cache</code>. On the machine where I tried it, the rows took 0.04 seconds and the columns 0.7. The sums were the same, to the last digit.</p>
<p>No amount of looking at the C will tell you why. It adds the same numbers. Whatever makes the difference is underneath, in the machine, and to understand it we have to know what the machine does with an instruction, how it does arithmetic at all, and where it keeps its numbers. That’s a longer walk, about fifteen pages, and it begins with something even smaller than an addition. We’ll come back to these two loops at the end of it.</p>

<h3>15. How much did I tell you?</h3>
<p>I’m thinking of a number from 0 to 7. You could find it with three questions: is it 4 or more, and then halve, and halve again. So if I just tell you “it’s 5”, I’ve told you as much as three yes-or-no answers. Three bits.</p>
<p>Now suppose I only say: written in binary, it has exactly two ones. That leaves 011, 101 and 110. You had eight possibilities and now you have three. That’s worth something, and it’s less than three bits. How much?</p>
<p>In 1948 Claude Shannon said how to measure it. If there were N possibilities and there are M left, all equally likely, you’ve learned log₂(N/M) bits. Here that’s log₂(8/3), about 1.4. (You know the logarithm from S1. It’s how often you can halve.) And if I then tell you which of the three it is, that’s another log₂ 3, about 1.6, and together they make 3, as they should.</p>
<p>When things aren’t equally likely, the rare ones tell you more. “It’s not snowing” in July is worth nothing to you. “It’s snowing” is news. Something with the probability p is worth log₂(1/p) bits. For p = 1/2 that’s 1 bit, for 1/8 it’s 3, and for something certain it’s 0.</p>
${run('How many bits is each of them worth?', `
from math import log2
for what, p in [('coin: heads', 1/2),
                ('die: a six', 1/6),
                ('one in 1000', 1/1000),
                ('certain', 1)]:
    print(what, round(log2(1 / p), 2))
`)}

<h3>16. The least it can take</h3>
<p>Say you have a wire, and down it come four letters, A, B, C and D. Half of them are As, 30 percent are Bs, and Cs and Ds are 10 percent each. How many bits do you need for each letter, on average?</p>
<p>Two would do: 00, 01, 10, 11. But an A isn’t worth two bits. It’s worth log₂ 2, which is one. A C is worth more than three. Work out what each is worth, and weigh it by how often it comes:</p>
${o.tab[4]}
<p>That’s 1.685 bits for each letter, on average, and it’s called the <b>entropy</b> of the source. Shannon proved that no code, however clever, can do with less in the long run. It’s one of those rare results that tell you when to stop trying.</p>
<p>It’s also why you can’t zip a file twice and have it shrink twice. And why this happens:</p>
${o.pre[10]}
<p>The text repeats itself, so it shrinks to almost nothing. The random bytes have no pattern, each one is worth its full eight bits, and the result even gets a little longer.</p>

<h3>17. Short words for frequent letters</h3>
<p>So how do you get close to 1.685? Give the A a short code and the rare ones long codes. Morse did it, with a single dot for E.</p>
<p>There’s a catch. Say A is 0, B is 1 and C is 01. You receive <code>01</code>. Is that a C, or an A and a B? Morse needed pauses between his letters. We don’t have any. It works if no code is the beginning of another one, and then the receiver always knows when a letter is complete. That’s called a <b>prefix-free</b> code.</p>
<p>The best one was found in 1951 by a student, David Huffman, who was supposed to write a term paper about it and couldn’t find one that he could prove was best. What he came up with takes a minute. Take the two rarest letters and tie them together, as if they were one letter with the sum of their probabilities. Then do it again with what you’ve got, and again, until there’s only one bundle.</p>
${c(`A .5   B .3   C .1   D .1
A .5   B .3   CD .2
A .5   BCD .5
ABCD 1`)}
<p>Now undo the knots from the top, and at each one say 0 for the left and 1 for the right. A is 0. B is 10. C is 110 and D is 111. On average that’s 0.5 · 1 + 0.3 · 2 + 0.1 · 3 + 0.1 · 3 = 1.7 bits, and the limit was 1.685. The last step in making a JPEG is this one.</p>
${box('Try it: read 0101100111.', '0, 10, 110, 0, 111. That’s A B C A D, and there’s no other way to read it.')}

<h3>18. Broken on the way</h3>
<p>Squeezing everything out has a disadvantage. If every bit matters, one that gets flipped on the way changes the message, and nobody notices. If 0 is “stop” and 1 is “go”, a single spark is enough.</p>
<p>So you put something back in, on purpose. Send every bit three times: 000 for stop, 111 for go. When 010 arrives, somebody has flipped the middle one, and it was surely “stop”. You can repair it without asking.</p>
<p>What matters is how far apart the valid words are. Count the places in which two words differ, and you have their <b>Hamming distance</b>. Between 000 and 111 it’s 3. With a distance of 1, a flipped bit gives you another valid word, and you can’t see that anything happened. With 2 you land between the words: you see that it’s wrong, but it could have come from either side. With 3 there’s a nearest one, and you go there.</p>
<p>The cheapest way to get a distance of 2 is a single extra bit, chosen so that the number of ones is even. It’s the <b>parity bit</b>. Files and network packets use longer versions of the same idea:</p>
${o.pre[11]}
<p>One bit was changed, and the check value is another number altogether. If you ever download something and compare a long row of digits with the one on the website, that’s what you’re doing.</p>

<h3>19. Below zero</h3>
<p>We need negative numbers before we can do arithmetic. There’s no minus sign on the street of bytes. Some of the patterns have to stand for numbers below zero, and you decide which.</p>
<p>The first idea is to take one bit for the sign. Then there are two zeros, a plus one and a minus one, and the adding gets complicated. What everybody uses is odder and much better. The leftmost bit counts as usual, but negatively. With four bits the places are worth −8, 4, 2 and 1:</p>
${o.tab[5]}
<p>That’s <b>two’s complement</b>. To change the sign of a number, flip all the bits and add 1. Five is 0101. Flipped it’s 1010, plus one is 1011, and that’s −8 + 2 + 1 = −5. (It works because a number plus its flipped self is all ones, and all ones is −1.)</p>
<p>Why would anybody want this? Add 5 and −3 the way you learned in school, carrying from right to left:</p>
${o.pre[12]}
<p>The carry at the front has no place to go and drops off, and what’s left is 2. The adding didn’t know that there was a negative number in it. So the machine needs one circuit for adding, and it’s right for both. That was the point.</p>
${run('The same two bytes, read in three ways. What do you expect?', `
data = bytes([255, 254])
print(int.from_bytes(data, 'big'))
print(int.from_bytes(data, 'big',
                     signed=True))
print(int.from_bytes(data, 'little',
                     signed=True))
`)}
${box('Try it: what’s 1100, with four bits? And its opposite?', '−8 + 4 = −4. Flip it, 0011, add one, 0100, and that’s 4.')}

<h3>20. One kind of brick</h3>
<p>So how does a circuit add? It’s made of <b>gates</b>. A gate has a few wires going in and one coming out, and what comes out depends only on what goes in. You can write everything there is to know about it in a small table:</p>
${o.tab[6]}
<p>AND is 1 if both are. OR if at least one is. XOR if they’re different. NAND is AND turned upside down, and it’s the odd one out, because out of NAND alone you can build all the others.</p>
<p>Connect both its inputs to the same wire. If the wire is 0, NAND gives 1, and if it’s 1, it gives 0. That’s NOT. Put a NOT behind a NAND and it’s an AND again. Put a NOT in front of each input and, if you go through the four rows, you’ll find you have an OR. XOR takes four of them, and I’ll leave that one to you.</p>
<p>This is how chips are really made. A factory gets very good at one or two kinds of brick, and prints a few billion of them.</p>
<p>You’ll need one more piece, and it’s a gate that chooses. It has two inputs, a and b, and a third, s. If s is 0, a comes out, and if s is 1, b does. It’s called a <b>multiplexer</b>, mux for short, and it’s the circuit’s way of saying “if”.</p>

<h3>21. Adding, column by column</h3>
<p>Take 0110 and 0011, and add them on paper. You go from right to left, and in every column you have three things to add up: the two digits, and whatever was carried over. Out of each column come two things, a digit for the result and a carry for the next one.</p>
${o.tab[7]}
<p>Read the sums from the bottom up: 1001. Six and three is nine.</p>
<p>A circuit for one column is called a <b>full adder</b>. The digit is 1 if an odd number of its three inputs are 1, which is two XORs. The carry is 1 if at least two of them are. Put 32 of these side by side, connect each carry to the next one’s input, and you can add numbers of 32 bits.</p>
<p>It has a weakness, and you can see it if you add 1 to −1, which is all ones. The first column carries, so the second one carries, so the third does, all the way through to the left, and nobody knows his answer until his neighbor is finished. It’s called a <b>ripple-carry</b> adder, after the way it runs along.</p>
<p>Here’s how to make it about twice as fast. Cut it in the middle. The left half is only waiting for one thing, the carry from the right half, and that can only be 0 or 1. So build the left half twice, let one assume 0 and the other 1, and have both ready. When the carry arrives, a mux picks the right one. You’ll find people doing the same thing at every level of computing: when you’re waiting to be told which of two things to do, and you’ve nothing else on, do both.</p>
${more(`${a('https://www.nand2tetris.org/', 'Nand to Tetris')} is a free course in which you go from this gate to a computer that plays Tetris.`)}

<h3>22. Subtracting with an adder</h3>
<p>We don’t need a circuit for subtracting. A − B is A + (−B), and −B is “flip the bits and add one”. XOR flips a bit when its other input is 1. So send every bit of B through an XOR, with one wire, call it <code>sub</code>, going to all of them. And the plus one? The first column has a carry input that nobody’s using. Connect <code>sub</code> to that as well. Now one wire turns the adder into a subtracter and back.</p>
<p>Comparing is only subtracting and then looking at the result. If A − B is all zeros, they’re equal. And if it’s negative, A is less than B. Isn’t it? Try 5 and −4 with four bits. The true difference is 9, and 9 doesn’t fit. What comes out is 1001, which reads as −7. It looks as if 5 were less than −4.</p>
<p>So the circuit gives you three small answers along with the result: Z if it’s all zeros, N if it looks negative, and V if it overflowed, meaning the result doesn’t fit and its sign can’t be trusted. When V is 1 the truth is the opposite of what N says. So “less than” is N XOR V. That’s what your computer works out, every time you write <code>&lt;</code>.</p>
<p>Put the adder in a box with the comparisons, AND, OR, XOR, and a row of muxes that can shift a number left or right, and let another mux choose which result comes out. That box is the <b>arithmetic logic unit</b>, or ALU. Everything that a processor calculates goes through it. In the lab you’ll build one, out of nothing but NAND.</p>

<h3>23. A very simple loop</h3>
<p>We’ve got a box that can calculate. Who tells it what to do?</p>
<p>A processor goes round in a loop that you could write in four lines. Fetch an instruction from memory. Do what it says. Move on to the next one. Again. It does that some billions of times a second and never does anything else.</p>
<p>MIT teaches it with a processor of its own, made up for the purpose, that’s small enough to understand completely. It’s called the <b>Beta</b>. There’s the memory, our long street, though the Beta always takes four bytes at once and calls them a <b>word</b>. There are 32 places inside the processor itself for a word each, called <b>registers</b>, R0 to R31. All the calculating is done on those. And there’s one more, the <b>program counter</b> or PC, which holds the address of the next instruction.</p>
<p>And the instructions? They’re words, like everything else. They lie on the same street as your data, and nothing marks them as instructions. If the PC points at them, they are. You may remember the attackers from S3, who write too far and make the machine jump into their own bytes. That’s how it’s possible.</p>
<p>R31 is a curious one. It’s always 0. You can write into it as much as you like. It turns out to be so useful to have a zero at hand that nearly every design has one.</p>

<h3>24. One instruction, by hand</h3>
<p><code>ADDC(R31, 3, R1)</code> means: take R31, add the constant 3, put the result into R1. Since R31 is zero, it’s a roundabout way to say R1 = 3. You read the target last. This form, with names and brackets, is <b>assembly language</b>, and a program called an assembler turns it into bits. You’re the assembler now.</p>
<p>The 32 bits are divided up like a form with four boxes. The first six say which operation it is, and for ADDC that’s 110000. Five for the target, because it takes five bits to name one of 32 registers. Five for the source. And sixteen for the constant.</p>
${o.tab[9]}
<p>Write them in one row, cut the row into fours, and read it in hex:</p>
${o.pre[14]}
<p>So the word is C03F0003. If somebody ran <code>peek</code> on a program for this processor, that’s what they’d find. You’d know what it means.</p>
<p>A constant of sixteen bits has to be added to a register of thirty-two. If it’s negative, you can’t just put zeros in front of it, since then it wouldn’t be negative any more. You fill up with copies of its first bit: 1101, which is −3, becomes 11111101, which is still −3. It’s called <b>sign extension</b>. Forget it in the lab, and every loop you write will jump to somewhere wild.</p>

<h3>25. A program, step by step</h3>
<p>This adds up 3 + 2 + 1.</p>
${o.pre[15]}
<p>The first two lines set things up. Then comes the loop: add, count down, and <code>BNE</code>, “branch if not equal”, which goes back to <code>loop</code> unless R1 is zero. Take your pencil. Write down the PC, R0 and R1 after each instruction, just as you did with the Python programs.</p>
${o.tab[12]}
<p>R0 has 6 in it, and the PC has walked off the end. That’s a program running, and there’s nothing going on in there beyond what you just did with the pencil. It does it faster.</p>
<p>All in all there are only three kinds of instructions. Some calculate with registers. Some carry a word between a register and memory: <code>LD</code> loads, <code>ST</code> stores. And some change the PC. Every <code>if</code>, every loop and every function call that you’ve ever written ends up as one of the third kind.</p>
${more(`Write a loop in C in ${a('https://godbolt.org/', 'Compiler Explorer')} and look for the instruction that jumps back. ${a('https://cpulator.01xz.net/', 'CPUlator')} runs programs for real processors in the browser, register by register.`)}

<h3>26. How far to jump</h3>
<p>Look at the word for that BNE: it’s 77E1FFFD. The last four digits are the constant, FFFD, and that’s −3. But the label is at address 8. Where does the −3 come from?</p>
<p>A branch doesn’t say where to go. It says how far, counted in instructions, from the one that comes after it. The BNE is at 0x10, so the next one would be at 0x14. Three words back from there is 0x08, where the loop starts.</p>
${c(`target = PC + 4 + 4 * constant
  0x08 = 0x10 + 4 + 4 * (-3)`)}
<p>There are two reasons for doing it like this. An address needs 32 bits and there are only 16 left in the word, and most jumps are short. And you can put the whole program somewhere else in memory without changing a thing in it, since every distance stays the same.</p>
<p>In the lab the checker tries forward jumps, backward jumps, and a jump to itself. If you’re off by one word, this formula is the place to look.</p>

<h3>27. There and back</h3>
<p>One thing is missing, functions. A function can be called from many places, and at the end it has to go back to wherever it was called from. How does it know?</p>
<p>The caller leaves a note. When the Beta branches it can write the address of the next instruction into a register, and by custom that’s R28, called LP. At its end the function says <code>JMP(LP)</code>.</p>
<p>That works until the function calls another function. The second call writes its own note over the first one, and now the way home is lost. You need a place for each call that isn’t finished yet, and you can’t say beforehand how many there’ll be. But they do finish in a particular order. The last one called is the first one done. So a pile of plates is enough: put one on top, and take from the top.</p>
<p>That’s the <b>stack</b>. It’s a piece of memory and a register, SP, that says where the top is. <code>PUSH</code> puts a register on it, <code>POP</code> takes one off. And now you know what the red text in Python was showing you, back in S2, and where the debugger’s <code>w</code> got its list. It was reading the pile.</p>
${run('What’s used up in the second call?', `
def down(n):
    if n == 0:
        return 0
    return 1 + down(n - 1)

print(down(100))
print(down(100000))
`)}
<p>A hundred thousand calls, none of them finished, each with its plate on the pile. A loop would have needed one.</p>

<h3>28. What’s on the plate</h3>
<p>For functions by different people to be able to call each other, everybody has to handle the pile in the same way. The agreement is called the <b>calling convention</b>, and on the Beta it goes like this.</p>
<p>The caller pushes the arguments, the last one first, and jumps. The function pushes LP, since it may call somebody itself. It pushes BP, a register that marks the bottom of the caller’s plate, and sets BP to the present top. Then it pushes every register that it’s going to use, does its work, puts the answer in R0, and takes everything off again in the opposite order.</p>
<p>Here’s <code>fact(3)</code> being called, with the pile starting at 0x100:</p>
${o.tab[13]}
<p>What’s the BP for? While the function works, the top of the pile moves up and down. BP stays put. So the first argument is always at BP − 12, in every function, however much is on the pile. The return address is at BP − 8. If <code>fact(3)</code> calls <code>fact(2)</code>, there’s a second plate exactly like it on top, and it doesn’t need any special rule for a function that calls itself.</p>
<p>Everything depends on one promise: when a function returns, all the registers are as it found them, except R0. It’s the robot again. Leave it how you found it. The checker in the lab fills the registers with junk, calls your function, and looks at every one of them afterwards.</p>

<h3>29. Memory is far away</h3>
<p>You can now follow both of the slow and the fast loop, instruction by instruction, and you’ll find that they do the same thing: work out an address, load a word, add it, count. Same number of instructions. So the difference must be in one of them.</p>
<p>It’s the load. Adding two registers takes one tick of the clock. Fetching a word from main memory takes a hundred ticks or more. In that time the processor could have done a hundred additions, and it stands there and waits.</p>
<p>So the builders put a small, fast memory between the two, called a <b>cache</b>. It keeps copies of what was used lately. If the word you want is in it, that’s a <b>hit</b>, and you have it almost at once. If it isn’t, that’s a <b>miss</b>, and somebody has to make the trip.</p>
<p>You wouldn’t think that a small one helps much. It does, because programs are creatures of habit. A loop runs the same few instructions a million times. An array is read from one end to the other. What’s been used will be used again, and so will its neighbors. How much it’s worth is easy to work out:</p>
${c(`average = time for a hit
        + share of misses * extra time`)}
<p>Say a hit costs 1 tick and a miss 100 more. With 90 percent hits the average is 1 + 0.1 · 100 = 11 ticks. With 99 percent it’s 2. So going from 90 to 99 makes your memory more than five times as fast, and that’s where most of the work of making programs fast goes, on all modern machines.</p>

<h3>30. Where would it be?</h3>
<p>The processor asks for an address. The cache has to say yes or no within a tick, so there’s no time to look around. It has to know at once where the word would be if it were there.</p>
<p>It uses the address itself. Take a cache with 8 lines, each holding 16 bytes. Write the address in binary and cut it into three parts. The last four bits say which of the 16 bytes. The next three say which of the 8 lines. And what’s left over, the <b>tag</b>, is written beside the line, because many addresses share a line, and you need to know whose bytes are in there at the moment.</p>
${c(`0x48 =   0  100  1000
        tag line  byte`)}
<p>To look something up, go to the line, compare the tag. The same means hit. Here are seven requests, starting with an empty cache. Cover the last column with your hand.</p>
${o.tab[14]}
<p>Look at the first four. The first is a miss, and it brings in 16 bytes, because that’s what a line holds. So the next three are already there when you ask for them. That’s where nearly all hits come from.</p>
<p>Then look at the last two. 0x40 and 0xC0 want the same line. They throw each other out, while seven other lines have nothing to do. A cache in which every address has exactly one place is called <b>direct-mapped</b>, and this is its weakness.</p>
<p>The way out is to give each address a small choice. Put the 8 lines in 4 pairs. An address decides on the pair, and within the pair it can go to either side. That’s <b>2-way set-associative</b>, and now 0x40 and 0xC0 sit next to each other in peace. If both places are taken, the one that wasn’t used for longer has to go. That rule is called LRU, for “least recently used”, and you’ll write it several times in this course.</p>

<h3>31. Back to the two loops</h3>
<p>Now you can explain it.</p>
<p>C stores a square row by row, one after the other along the street. An int is 4 bytes, and a line in a real cache holds 64, so 16 numbers fit into one line. Going along a row, you miss once, get 16 numbers, and the next 15 are free. Going down a column, the next number is a whole row further on, 32,768 bytes away. It’s in a different line. So you miss, use one number out of 16, and by the time you come back for its neighbor, 8,192 other lines have gone through, and it’s been thrown out.</p>
<p>So one loop goes to memory once for every 16 numbers and the other nearly every time. That’s the 0.04 and the 0.7. There’s nothing wrong with the code, and the only repair is to walk the other way.</p>
<p>What about writing? If the program changes a word in the cache, the memory still has the old one. You can write every change through at once, which is simple and slow. Or you mark the line as <b>dirty</b> and only write it back when it’s thrown out, which saves a lot of trips if a counter is changed a million times.</p>
<p>And why not make the lines a kilobyte long, and miss even less often? Because then there are fewer of them, each miss takes longer to fetch, and if you only wanted one number you’ve carried a lot for nothing. Sixty-four bytes is where most designers have ended up.</p>
<p>You can see all of this in a drawing. Go round and round in a small array and measure the time for one step. Make the array larger. As long as it fits into the cache it’s flat. Then there’s a step up, where it no longer fits. Most machines have three caches, one behind the other, so there are three steps. That drawing is your project, and you have everything you need for it.</p>
${more(`${a('https://ocw.mit.edu/courses/6-004-computation-structures-spring-2017/pages/c14/', 'MIT’s lecture on caches')}, with the slides. ${a('https://lwn.net/Articles/250967/', 'What every programmer should know about memory')} is long, and gets to the bottom of it.`)}

<h3>32. Saying it out loud</h3>
<p>The first one is asked everywhere, and it’s a gift. You can go as deep as they let you.</p>
${ask('What happens when you type a command and press Enter?', 'The shell splits the line into words, looks after quotes and variables, and sets up the redirects. If it’s a built-in like cd, it does it itself. Otherwise it goes through the folders in PATH until it finds the file. It makes a new process, and that process loads the program. The processor starts fetching its instructions, one word after another. The shell waits, and when the process ends it gets the exit status and shows the prompt again.', 'Why is cd built in? What does && look at? And for a pipe: both programs run at the same time, and the shell connects them before they start.')}
${ask('What’s a commit?', 'An object with the hash of a tree, the hashes of its parents, an author, a time and a message. The tree is the complete state of the project, and files that didn’t change are shared with earlier commits, because everything is stored under the hash of its contents. So a commit can’t be edited; amending makes a new one. A branch is only a name that points to a commit and moves on when I commit again.', 'What’s the difference between revert and reset? Why does a merge need the common ancestor?')}
${ask('How does a computer store −5?', 'In two’s complement: the top bit counts negatively. In eight bits −5 is 11111011. You get it by flipping the bits of 5 and adding one. The advantage is that the same adder works for positive and negative numbers and there’s only one zero. The range isn’t symmetrical: with 8 bits it’s −128 to 127, so −128 has no positive partner.', 'What happens when you add 1 to the largest number? How does the machine know that a result overflowed? (Two numbers with the same sign gave a result with the other one.)')}
${ask('Two programs do the same number of steps, and one takes twenty times as long. How can that be?', 'Usually it’s memory. An addition takes about one tick, and a trip to main memory a hundred or more. A program that goes through its data in order gets sixteen numbers with each trip, and one that jumps around gets one. I’d check with a counter for cache misses. Other candidates are waiting for a disk or a network, which shows up as real time being much more than user time, or branches that the processor guesses wrong.', 'How would you fix a loop that goes down the columns? What if you need both directions? (Work in small square blocks that fit into the cache. That’s in X2.)')}
${ask('A program got slow some time last month. What do you do?', 'First I measure, so that “slow” is a number that I can repeat. I compare real and user time to see whether it’s working or waiting. If I have a version from last month that’s fast, git bisect finds the change in about ten steps. If not, I use a profiler and look at the function with the most time of its own. I change one thing, measure again, and keep the measurement as a test.', 'What if it’s only slow for one customer?')}`,

project: { name: 'memspeed', goal: 'A measurement of your own machine that shows its caches as steps in a curve.', stages: [
 ['l13', 'a stopwatch you can trust', '<p>You’re going to measure things that take a billionth of a second. Before that, find out what your stopwatch is worth.</p><p>Write a small C program that adds up the numbers from 1 to 100 million, and measure it ten times with <code>clock_gettime</code>. Print the smallest time, the middle one and the largest. They won’t agree. Something else is always running on your computer.</p><p>Compile it with <code>-O2</code>. If it takes no time at all, the compiler has noticed that nobody looks at the sum, and thrown your loop away. Print the sum, and it has to do the work.</p>', ['I have ten times, and I know how far apart they are.', 'I decided which one I’ll report, and I can say why.']],
 ['l22', 'how much is 256 MB?', '<p>Your curve goes from 4 KB to 256 MB, doubling each time. Write the function that lists these sizes in a form that people can read, and beside each one how many numbers of 8 bytes fit into it. You’ve got the bits for it now: how many doublings is that?</p><p>Then look up how large the caches in your machine are. On Linux it’s <code>lscpu</code>, on a Mac <code>sysctl -a | grep cachesize</code>. You don’t know yet what they do. Write them down anyway, and mark in your list where you think something might happen.</p>', ['My list has 17 sizes.', 'I wrote my guess down before I measured anything.']],
 ['l31', 'a walk that nobody can guess', '<p>If you go through an array in order, the processor notices, and fetches the next piece before you ask for it. That’s kind of it, and it ruins the measurement. So go through it in a random order.</p><p>Let every place hold the number of the next place to visit. Shuffle the numbers, and link each to the one after it. Try it with 8 places first, and print the walk. It has to come through all 8 before it’s back at the start. The usual mistake makes three small circles, and then you walk round and round in one of them, and your memory looks marvelously fast.</p>', ['With 8 places the walk goes through all of them.', 'The same test passes for the largest size.']]] },

tasks: {
'F1-10': { title: 'Lab: a shell', task: 'You’re going to write the part of a shell that comes after the line has been cut into words. It runs commands, keeps the exit status, sends output where it should go, and understands <code>&amp;&amp;</code>, <code>||</code>, pipes and <code>set -e</code>. The commands themselves are given to you as functions.</p><p>First go and type <code>false | true; echo $?</code> into a real bash. It says 0. Then <code>set -o pipefail</code> and the same again. When you can explain both answers, start.</p><p>The checker’s rules were compared with bash on thousands of random lines. So if you think a check is wrong, type the line into bash and see. Keep two variables, where results go and where complaints go, and let each redirect change one of them.',
  hints: ['2&gt;&amp;1 copies the address that stream 1 has now. It doesn’t tie them together.', 'For set -e, let your function return two things: the status, and whether a failure here should stop the script.'],
  done: ['5 of 5 for part 2.', 'I wrote a script of my own that starts with <code>set -euo pipefail</code>, and it has one line in it that would have hidden a failure without it.'] },
'F1-9': { title: 'Lab: Git, from the inside', task: 'Write the functions that give a file, a folder and a commit their names, and get the same forty digits as the real Git. Then write the merge of three.</p><p>Start with a file. In any folder with Git in it, type <code>printf "hi\\n" | git hash-object --stdin</code> and keep the answer. Your <code>blob_id</code> has to say the same. If it doesn’t, you’ve probably forgotten that Git puts a small header in front of the contents: the word blob, a space, the length, and a byte that’s 0.</p><p>The folder has one surprise in it, which is how the names are sorted. For the merge, make the table with Monday in it first.',
  hints: ['The length in the header counts bytes, not characters.', 'Inside a tree the hash is 20 raw bytes, not 40 letters: <code>bytes.fromhex</code>.', 'A common ancestor isn’t the best one if another common ancestor can reach it.'],
  done: ['4 of 4 for part 1.', 'I made a real conflict in a scratch repository, resolved it, and can point to the base, mine and theirs.', 'I can explain in a paragraph why a commit can’t be edited.'] },
'F1-11': { title: 'Lab: three ways to corner a bug', task: 'The first bad version out of a thousand, the smallest input that still fails, and the function that eats up the time. You’ve seen all three. Now write them.</p><p>For the first one, take eight versions on paper, broken from number 5 on, and say which ones you’d test. Three tests are enough. Write down the sentence that has to stay true and look at it each time you move an end.',
  hints: ['If 0 is good and n − 1 is bad, there are n − 1 possible answers.', 'shrink: take away large pieces first and then smaller ones, and stop only when going through all the single items changes nothing.', 'If a function is in the same stack twice, it was still only running for one sample.'],
  done: ['3 of 3 for part 3.', 'I stopped one of my own programs at a breakpoint and copied out the call stack.', 'I timed one of my programs, and I can say how much of the time it was only waiting.'] },
'F1-4': { title: 'Everything from one gate', task: 'You get <code>nand</code> and nothing else. Build NOT, AND, OR and XOR from it, and then a half adder, which adds two bits and gives you a digit and a carry. You may not use <code>&amp;&amp;</code>, <code>!</code> or <code>if</code> on the inputs. The checks count your calls to <code>nand</code>, and XOR has to get by with four.</p><p>The first three are on the page about bricks. For XOR, let n be NAND(a, b), and write on paper what you get for NAND(a, n) and NAND(b, n) in all four rows. Then look at those last two columns together for a while.',
  hints: ['What is NAND(a, a)?', 'AND is only one gate away from NAND, and you already have that gate.', 'a or b is the same as: not (not a and not b).'],
  done: ['All checks pass.', 'I have the table for XOR by hand, with all the columns in between.', 'I worked out on paper how to make a full adder from two half adders and one more gate, and how many NANDs that takes.'] },
'F1-5': { title: 'Lab: information, and an ALU out of NANDs', task: 'Two parts. The first is about bits as information: entropy, Huffman’s code, Hamming distance, two’s complement. The second goes on from your gates to a 32-bit adder and then the whole ALU.</p><p>Before you write <code>huffman</code>, tie one together by hand. A pitcher throws a fastball 34 percent of the time, a slider 28, a change-up 14, a curveball 8, and something else 16. How long is the code for each? Your function should agree with you.</p><p>In the second part only <code>nand</code> may calculate anything. The checker replaces it with a broken one to see whether your adder breaks with it, so a stray <code>+</code> gets caught. Go in the order gates, full adder, 32 bits, ALU, and test each before you build on it. Write the table for V on paper first.',
  hints: ['In the heap, put a counter between the probability and the letters. Otherwise Python compares the letters when two probabilities are equal.', 'V: the subtraction overflowed if A and the flipped B have the same sign and the result has the other.', 'SRA fills up from the left with the old top bit, SHR with zeros.'],
  done: ['3 of 3 for part 1 and 4 of 4 for part 2.', 'I made the pitcher’s code by hand and compared its average with the entropy.', 'I can explain why “less than” is N XOR V, with two 32-bit numbers for which N alone would be wrong.'] },
'F1-6': { title: 'Lab: a processor, and a cache in front of it', task: 'This is the big one. You write <code>step</code>, which does one round of the loop: fetch, take apart, carry out, move on. Then you write a function in the Beta’s own language that calls itself, for the Fibonacci numbers. And then the cache, and the checker runs your program on your processor through your cache.</p><p>Start by cutting a word into its boxes. The operation is in bits 31 to 26, the target in 25 to 21, Ra in 20 to 16, Rb in 15 to 11, and the constant in 15 to 0. An assembler is given, so you can write <code>ADDC(R31, 3, R1)</code> and check that you find the 3.</p><p>For <code>fib</code>, draw the plate before you write a line: what’s at BP − 12, what’s at BP − 8, and where do your own registers go? For the cache, keep the lines of each set in the order in which they were last used.</p><p>Take a week over it, a piece at a time. Not many people who write software have done this.',
  hints: ['BEQ and BNE write PC + 4 into the target register whether they jump or not.', 'A word of 0 means halt. Any other operation that doesn’t exist goes to the fixed address for illegal instructions.', 'When a full set misses, the line that was used longest ago has to go, and if it’s dirty that costs a write.'],
  done: ['4 of 4 for part 3 and 4 of 4 for part 4, and <code>python3 check_beta.py all</code> passes ten times in a row.', 'I have a drawing of one plate of fib, with the distances from BP.', 'I counted the misses for a 2-way cache and for a direct-mapped one of the same size, and I can say where the difference comes from.'] },
'F1-7': { title: 'With a pencil', task: 'Twenty-one questions, from bits to caches. That’s several evenings. Do a handful, check them, and go on another day.</p><p>One to warm up. Of the eight numbers with three bits, two begin with 11. If somebody tells you that yours is one of those, you’ve gone from 8 possibilities to 2, and that’s log₂ 4, two bits.',
  hints: ['For the cache questions, write every address in binary and cut it into tag, line and byte before you do anything else.'],
  done: ['I checked every answer, and for each one I got wrong I know which step it was.'] },
'F1-12': { title: 'For your GitHub: memspeed', task: 'Now put it together and draw the curve.', teach: `
<p>Go through your random walk again and again, first in 4 KB, then 8, 16, and so on up to 256 MB. Divide the time by the number of steps. Use one step for every 64 bytes, so that each one needs a line of its own.</p>
<p>Put the size along the bottom, doubling at each mark, and the nanoseconds for one step up the side. If all goes well you get a flat part, a step, another flat part, another step, and then a long climb. Compare the places where it rises with the sizes that you wrote down. They should be close. If they’re not, you have something to find out.</p>
<p>The README needs the curve, what machine it is, the command to run it, and a paragraph for each step. Say how often you measured each size and which value you took. And write down one thing in the curve that you can’t explain yet. There’s always one.</p>
<p>When an interviewer asks what you know about performance, show them this. They’ve all heard of caches, and very few candidates have a picture of their own.</p>`,
  hints: ['If the time is zero, the compiler threw your loop away. Print the place where the walk ended.', 'For a random order that goes through everything, shuffle 0 to n − 1 and link each number to the one after it.'],
  done: ['It’s in C, C++ or Rust, and somebody else can build it with one command.', 'I measured each size several times, and the README says how I combined them.', 'The curve has at least two steps, and I explain them with the sizes of my own caches.', 'I wrote down one thing that I can’t explain yet.'] },
'F1-8': { title: 'x = a[i] + 1, all the way down', task: 'One line of C, on one page of paper. Which instructions does it become? Take the one that loads a[i]: how does the processor take the word apart, and how does it get the address? What does the cache do with that address, if it’s there and if it isn’t? And where’s the 1 added, and how does a carry get from one end of the number to the other?</p><p>Write the levels under each other first, one sentence for each. The ones where you hesitate are the ones to make longer. If you can fill this page without looking anything up, you know how a computer works, and I mean that quite literally.',
  hints: ['a[i] is at a + 4i, so something has to multiply by four first. Shifting left by two does it.'],
  done: ['I wrote it, and marked it with the list.'] }
}
});
}
