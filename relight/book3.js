// S3 as a book (CP-0049). See book1.js. The outputs of C programs and the times were measured for the first version of this module.
{
const { run, more, a, ask } = window.BOOKKIT;

BOOK('S3', {
why: `When you were going through programs with a pencil, writing down what each line changed, you probably thought that a computer could do that for you. It can. In this module you build the program that does it, <code>stepper</code>. It’s a small debugger, and there aren’t many people who’ve written one. To understand what it shows you, you also need to look under Python for once, at the memory where the lists and strings are kept. For that we’ll read some C, because C hides very little. You don’t have to know any. Each line gets explained. The module follows the third lecture of CS50.`,

order: '1 2 3 4 5 6 7 8 9 10 11 12 S3-1 13 14 15 16 S3-2 17 18 S3-3 S3-4 S3-5 S3-6 19 S3-7 v',

lesson: `
<h3>1. Four bricks</h3>
<p>This program is supposed to build a column of three bricks.</p>
${run('Count them.', `
def column(height):
    i = 0
    while i <= height:
        print('#')
        i = i + 1

column(3)
`)}
<p>There are four. You may have seen why before you even pressed Run. Pretend that you didn’t, and that the program has three thousand lines, because I want to go slowly over what you do next.</p>
<p>Start by saying what’s wrong, in numbers. “I expected three and got four.” It sounds too obvious to say. But listen to how people ask for help: “it doesn’t work”. Nobody can look for that. You can look for a fourth brick.</p>
<p>Then get the program to tell you what it’s doing in there. Change the line to <code>print('#', i)</code> and run it again. Beside the bricks you now see 0, 1, 2 and 3. So i got as far as 3, and the loop let it in. That leaves only one line to suspect, the one with the question in it.</p>
<p>Putting prints into a program is the oldest way of looking inside. People will tell you it’s primitive. They all do it.</p>

<h3>2. Say it before you try it</h3>
<p>You change <code>&lt;=</code> to <code>&lt;</code>, run it, three bricks, done. In between there’s a step that most people leave out, and it’s the one that makes you better at this.</p>
<p>Before you press Run, say what you’re going to see. “If I’m right, the last i will be 2.” Then look. If it’s 2, you understood it. If it’s something else, then your picture of the program was wrong, and that’s worth more than the repair, since the same wrong picture is behind the next three bugs as well.</p>
<p>The other way is to change things until it works. You make it a &lt;, you make it height − 1, you start at 1, and one of the combinations gives three bricks. It works, and you don’t know why, and next month it’ll be back.</p>
<p>There’s an old trick for when you’re stuck. Take some object on your desk, traditionally it’s a rubber duck, and explain the program to it, out loud, one line at a time. “Here i is zero. Here it asks whether i is at most height.” Somewhere in the middle you’ll hear yourself say something that isn’t true. In your head you can skip a line because you know what it does. When you’re talking, you can’t.</p>
${more(`${a('https://cs50.harvard.edu/x/weeks/2/', 'CS50’s week 2')}, which has a duck in it too. ${a('#res-B5', 'B5')} is about bugs that take days.`)}

<h3>3. Stopping the clock</h3>
<p>Prints have a drawback. Each time you want to know something else, you have to change the program and start over. A <b>debugger</b> lets you stop a program in the middle, walk around in it, and then let it go on.</p>
<p>Python comes with one, called <code>pdb</code>. Here it is with the four bricks. What I typed stands after <code>(Pdb)</code>.</p>
<pre>
$ python3 -m pdb column.py
(Pdb) b 4
Breakpoint 1 at column.py:4
(Pdb) c
-&gt; print('#')
(Pdb) p i
0
(Pdb) c
#
-&gt; print('#')
(Pdb) p i
1
</pre>
<p><code>b 4</code> puts a <b>breakpoint</b> on line 4, which means: stop when you get there. <code>c</code> is “continue”. It runs until it reaches the line, and then it waits. The arrow points at the line that’s about to run and hasn’t yet. <code>p i</code> prints i. And so on, once around the loop each time you type c.</p>
<p>Two more letters, and you know enough to use it. <code>n</code>, for next, runs one line. <code>s</code>, for step, also runs one line, but if there’s a function in it, it goes inside with you. When you trust a function you use n and step over it. When you don’t, you use s. If you get lost, <code>w</code> shows you where you are: this function, called from that one, called from that one. That list is the <b>call stack</b>, and you’ve seen it before. It’s what Python prints in red when something goes wrong.</p>
<p>Your editor very likely has all this with buttons. You click in the margin to set a breakpoint. The buttons say “step over” and “step into”, and now you know what they mean.</p>
${more(`${a('https://docs.python.org/3/library/pdb.html', 'all of pdb’s commands')}, and ${a('https://missing.csail.mit.edu/2026/debugging-profiling/', 'the lecture on debugging')} from MIT’s Missing Semester.`)}

<h3>4. How it does that</h3>
<p>Now stop and think about what just happened. A program was in the middle of running, and another program held it by the collar and looked through its pockets. How’s that possible?</p>
<p>In Python there’s a door for it. You can leave a function with Python and say: before you run any line, call this first.</p>
${run('How often is the line inside the loop reported?', `
import sys

def total(n):
    s = 0
    for i in range(n):
        s = s + i
    return s

def watch(frame, event, arg):
    if event == 'line':
        print('line', frame.f_lineno,
              dict(frame.f_locals))
    return watch

sys.settrace(watch)
total(3)
sys.settrace(None)
`)}
<p><code>sys.settrace</code> is the door. From then on Python calls <code>watch</code> before every line and hands it a <b>frame</b>, which is the clean sheet of paper from the last module, the one a function gets when it’s called. The frame knows the line number, and it knows all the names on the sheet.</p>
<p>Read the output slowly. In the first row there’s only n. There’s no s yet, because line 4, which makes it, is only <i>about</i> to run. Each row shows the state before the line. You’re looking at the table that you drew with a pencil, and it took about fifteen lines to get it.</p>
<p>That’s a debugger. Everything else is comfort, and you’ll add the comfort in the third part of the lab. Before that I’d like you to see what’s under the names. What <i>is</i> s, really? Where is it kept? Python won’t tell you, so we’ll go down one floor.</p>

<h3>5. What a compiler does all day</h3>
<p>Here’s a whole program in C.</p>
<pre>
#include &lt;stdio.h&gt;

int main(void)
{
    printf("hello, world\\n");
}
</pre>
<p><code>main</code> is where it begins. The <code>int</code> in front says that it gives back a whole number, which is the exit status you know from <code>tally</code>, and <code>void</code> says it takes nothing. <code>printf</code> prints. The <code>\\n</code> is the newline, which C doesn’t add for you. Curly brackets do what indenting does in Python.</p>
<p>You turn it into a program with <code>gcc hello.c -o hello</code>. That looks like one thing and it’s four.</p>
<p>First the line with <code>#include</code> is replaced by another file, copied in, all of it. That file has the first line of <code>printf</code> in it, the part that says what goes in and what comes out, so that the compiler knows how to call it. My six lines had become 832.</p>
<p>Then the real translating is done, from C into <b>assembly</b>, which has one short word for each thing that the processor can do. Then those words are turned into numbers. That’s machine code, and it’s in a file that ends in <code>.o</code>.</p>
<p>And it still can’t run, because somewhere in it stands “now call printf”, and there’s no printf in the file. I didn’t write one. Somebody else did, years ago, and it’s lying around finished in a library on your computer. The last step is to join the two, and the program that does it is called the <b>linker</b>.</p>
<p>So: copy in, translate, turn into numbers, join. You can go years without thinking about it. The day you need it is the day it goes wrong.</p>
${more(`${a('https://godbolt.org/', 'Compiler Explorer')} shows you the assembly beside your C. ${a('https://www.onlinegdb.com/online_c_compiler', 'OnlineGDB')} runs C in the browser, on a phone too.`)}

<h3>6. Three complaints</h3>
<p>These are real messages, from three broken versions of a small program.</p>
<pre>
expected ';' after expression
</pre>
<p>The translator couldn’t read your text. There’s a semicolon missing. It’s a syntax error, like a forgotten colon in Python.</p>
<pre>
call to undeclared library function 'printf'
</pre>
<p>This text is fine. But it calls something that the compiler has never heard of. The <code>#include</code> line is missing, so nobody told it what <code>printf</code> looks like.</p>
<pre>
undefined reference to 'average'
</pre>
<p>That one confuses people for hours. The compiler was happy. It had been told that there’s a function called <code>average</code> somewhere, and it took your word for it. Then the linker went to get it, and it wasn’t anywhere. Either you never wrote it, or it’s in a file or a library that you forgot to mention. There’s no point in staring at your code when you see “undefined reference”. The code is all right. Something hasn’t been brought along.</p>
<p>When there are forty messages, read the first. The other thirty-nine are often just its echo.</p>

<h3>7. A very long street</h3>
<p>Now for the memory itself. In S1 it was made of bytes. Imagine them as houses along a street, a few billion of them, all on one side, numbered from 0. The number of a house is its <b>address</b>. In each one lives a single byte.</p>
<p>That’s all there is. There are no lists on this street and no strings and no names. When a program says <code>int n = 5;</code>, the compiler picks some empty houses, remembers their address, and whenever you say n it goes there.</p>
<p>How many houses does something need? In C that depends on the type:</p>
<div class="scroll"><table class="tb"><thead><tr><th>type</th><th>bytes</th><th>what for</th></tr></thead><tbody><tr><td><code>char</code></td><td>1</td><td>one character</td></tr><tr><td><code>bool</code></td><td>1</td><td>yes or no; a bit would do, but bits don’t have addresses</td></tr><tr><td><code>int</code></td><td>4</td><td>whole numbers up to about two billion</td></tr><tr><td><code>long</code></td><td>8</td><td>large whole numbers (4 on Windows)</td></tr><tr><td><code>double</code></td><td>8</td><td>numbers with a point</td></tr></tbody></table></div>
<p>So that’s where the 2,147,483,647 came from that stopped the airplane. It’s what fits into four houses, when half of the patterns are kept for numbers below zero.</p>

<h3>8. The small end first</h3>
<p>Put the number 1,000 into four bytes. You did this with 300 in S1: it’s 3 times 256, and 232 left over. So the bytes are 3 and 232, and two zeros. In which order do they go into the houses?</p>
<p>You’d probably write the big one first, the way you write numbers. Nearly every computer on your desk or in your pocket does the opposite, and starts with the smallest part:</p>
${run('What are the four bytes of 1000? And of 65536?', `
def show(n):
    b = n.to_bytes(4, 'little')
    print(n, list(b))

for n in [72, 1000, 65536]:
    show(n)
`)}
<p>It’s called <b>little-endian</b>, little end first. (The name comes from <i>Gulliver’s Travels</i>, where two nations go to war over which end of an egg to open.) You’ll notice it in <code>peek</code>, whenever a program has written a number straight from memory to a file and it looks backward. The PNG file from S1 has its 13 written as 00 00 00 0d, with the big end first. The people who made that format had to pick one, and they picked the other.</p>
<p>And what’s in a house before you put something there? Whatever the last tenant left. In C, if you write <code>int n;</code> and forget to give it a value, n is what happened to be lying around, 32,764 in the lecture. That’s known as a <b>garbage value</b>. The mean thing about it is that it’s often 0. Then your program works, on your machine, on that day. Turn on the compiler’s warnings with <code>-Wall</code> and it’ll tell you. Python simply doesn’t let you do it.</p>

<h3>9. Side by side</h3>
<p>You have three scores, 72, 73 and 33. You could give each its own name, and with three hundred of them you’d regret it. In C you’d write this:</p>
<pre>int scores[3] = {72, 73, 33};</pre>
<p>That’s an <b>array</b>: three ints, one right after the other, with one name for all of them. Here’s where they were when I asked the machine:</p>
<pre>
scores[0]   0x7ffcfeeedc00
scores[1]   0x7ffcfeeedc04
scores[2]   0x7ffcfeeedc08
</pre>
<p>Don’t be put off by the long numbers. They’re addresses in hex, and only the last digit changes: 0, 4, 8. Each int takes four houses, so the next one starts four further on.</p>
<p>So how does the machine find <code>scores[2]</code>? It doesn’t look for it. It works out where it must be: start, plus two times four. If you ask for number three million, it’s start plus three million times four, and that takes exactly as long. One multiplication, one addition, and you’re at the door.</p>
<p>That’s also why we count from 0. The number in the brackets says how far you have to walk, and to get to the first one you don’t walk at all.</p>
<details><summary>Try it: an array of doubles starts at address 1,000. Where’s number 25?</summary><p>A double takes 8, so it’s 1,000 + 25 · 8 = 1,200.</p></details>
<p>Binary search, back in S1, opened the book in the middle and never said how it got there. This is how. On anything that isn’t lying side by side, you’d have to walk.</p>

<h3>10. One house too far</h3>
<p>There are three scores. What’s <code>scores[3]</code>?</p>
<p>Python stops you: <code>IndexError</code>. C does the sum. Start plus three times four, and it goes to that house and takes what’s in it. The house belongs to somebody else, or to nobody. C doesn’t ask.</p>
<pre>
int scores[3] = {72, 73, 33};
int sum = 0;
for (int i = 0; i &lt;= 3; i++)
    sum += scores[i];
printf("%i\\n", sum);
</pre>
<p>It’s the four bricks again. The <code>&lt;=</code> lets i go up to 3, so four numbers are added and not three. (<code>i++</code> adds one to i, <code>+=</code> adds to sum, and <code>%i</code> is where the number goes in the printed text.)</p>
<p>I ran it. It printed 178. Work it out: 72 + 73 + 33 is 178. It’s right. The fourth house happened to have a 0 in it.</p>
<p>That should worry you more than a crash would. The program is wrong, and every test you could think of says that it’s right. Then somebody adds a variable, or buys a new computer, and there’s a 5 in that house.</p>
<p>There’s a tool for this and it’s free. Compile with <code>-fsanitize=address,undefined</code>, and the program checks every step it takes along the street:</p>
<pre>
over.c:8:22: runtime error: index 3 out
of bounds for type 'int [3]'
</pre>
<p>Use it on every line of C that you ever write.</p>
<p>And this is not only about sums. In 2014 it came out that you could ask a great many of the world’s web servers to repeat a word back to you, tell them that the word was 64,000 letters long, and they’d send you the word and then whatever was in the next 64,000 houses. Passwords, keys, other people’s mail. It was called Heartbleed, and it was a missing check for a length. If you can <i>write</i> too far instead of read, you can change what’s in those houses, and with some skill take over the machine. That’s a <b>buffer overflow</b>.</p>
${more(`${a('https://heartbleed.com/', 'heartbleed.com')}, by some of the people who found it. ${a('https://clang.llvm.org/docs/AddressSanitizer.html', 'AddressSanitizer')} is the tool.`)}

<h3>11. Where does a text end?</h3>
<p>Text goes on the street like everything else, one character to a house. <code>HI!</code> is 72, 73, 33. But an array in C has no idea how long it is. It’s only a place where something starts. So how does <code>printf</code> know when to stop printing?</p>
<p>Somebody decided, around 1970, that every text ends with a byte that is 0. Not the character 0, which is 48, but the plain number. So <code>HI!</code> takes four houses, and the last has a 0 in it. It’s called <b>NUL</b>. Printing means: go along, print what’s there, stop at the 0.</p>
${run('In the second row the 0 after HI! is missing. What gets printed?', `
def show(memory, at):
    text = ''
    while memory[at] != 0:
        text = text + chr(memory[at])
        at = at + 1
    print(text)

good = [72, 73, 33, 0, 66, 89, 69, 0]
bad = [72, 73, 33, 66, 89, 69, 0]
show(good, 0)
show(bad, 0)
`)}
<p>It walks right into the next text and prints that too. You’ve seen this happen, on some old website, when a name was followed by a row of nonsense.</p>
<p>It means that when you copy a text of five letters you need room for six. A great many security holes began with somebody who counted five. In the lab you’ll write a copy that can’t do that, no matter how long the text is.</p>

<h3>12. Counting to the end, again</h3>
<p>There’s a second price for not writing down the length. If you want to know how long a text is, you have to walk to the end of it. C has a function for that, <code>strlen</code>, and it’s nothing but a walk. For a million letters it’s a million steps.</p>
<p>That’s fine once. Look at where people put it:</p>
<pre>
for (int i = 0; i &lt; strlen(s); i++)
    s[i] = 'b';
</pre>
<p>The question <code>i &lt; strlen(s)</code> is asked before every round. So for each letter that gets changed, somebody walks the whole length of the text and back. I measured it, against a version that counts once before the loop and remembers:</p>
<div class="scroll"><table class="tb"><thead><tr><th>letters</th><th>counting each time</th><th>counting once</th></tr></thead><tbody><tr><td>100,000</td><td>0.10 s</td><td>under 0.0001 s</td></tr><tr><td>200,000</td><td>0.40 s</td><td>under 0.0001 s</td></tr><tr><td>400,000</td><td>1.65 s</td><td>under 0.0001 s</td></tr></tbody></table></div>
<p>Look down the middle column. Twice the text, four times the time. Whenever you see that, there’s a loop hidden inside a loop.</p>
<p>You’ll probably never write this in C. You’ll write it in some other language, in other clothes. A page lists thirty orders and asks the database for the customer’s name, once for each. Or a function reads the settings file, and it’s called for every row. It’s fine in the demo with five rows. So when something’s slow, find the loop and ask what it does again each time around that it could have done once.</p>
<p>That’s enough street. The first part of the lab is a street with a few hundred houses, and you’re the compiler.</p>

<h3>13. What grade is this?</h3>
<p>Now something with text that’s more fun. In 1975 Meri Coleman and T. L. Liau looked for a way to tell which school grade could read a text, one that a machine could work out. They didn’t have the machine understand anything. They counted letters and sentences. Long words and long sentences are harder, and it turned out that this is nearly enough:</p>
<pre>
grade = 0.0588 * L - 0.296 * S - 15.8

L = letters for every 100 words
S = sentences for every 100 words
</pre>
<p>Try it on our Dickens, and on something from a first reader.</p>
${run('Which of the two gets the higher grade?', `
def grade(text):
    words = len(text.split())
    letters = sum(c.isalpha()
                  for c in text)
    ends = sum(c in '.!?' for c in text)
    L = letters / words * 100
    S = ends / words * 100
    return 0.0588 * L - 0.296 * S - 15.8

print(grade('It was the best of times, '
            'it was the worst of times.'))
print(grade('The dog ran. The cat sat. '
            'It was hot.'))
`)}
<p>The second comes out below zero, which you can read as “before first grade”. Dickens gets about 1, and that tells you what the formula is worth: those are short words, and it has no notion of what they mean. It was made for whole pages of schoolbooks, and on those it does well.</p>
<p>Notice how they got there. They wanted something that a machine can’t measure, and they found something beside it that a machine can. When somebody tells you a computer has “rated” a text or a person, ask what it counted.</p>

<h3>14. Caesar’s letters</h3>
<p>Julius Caesar wrote to his generals in a cipher, so that a captured messenger was no use to anyone. According to Suetonius he moved each letter three places along the alphabet, so A became D and B became E. When you get to X you start again at A.</p>
<p>“Meet me at nine” turns into “Phhw ph dw qlqh”. The receiver knows the number, 3, and moves everything back. The number is the <b>key</b>.</p>
<p>You have all you need to write that. Letters are numbers. Call A 0 and Z 25, add the key, and if you run over the end, come round again, which is what the leftover of a division does: <code>(24 + 3) % 26</code> is 1, so Y becomes B.</p>
${run('This one moves by 13. What happens if you do it twice?', `
def move(text, key):
    out = ''
    for c in text:
        if 'a' <= c <= 'z':
            n = ord(c) - ord('a')
            n = (n + key) % 26
            c = chr(n + ord('a'))
        out = out + c
    return out

secret = move('meet me at nine', 13)
print(secret)
print(move(secret, 13))
`)}
<p>Thirteen is half of twenty-six, so doing it twice brings you home. People used it on the early internet to hide the ends of jokes.</p>
<p>My version leaves capitals alone. Yours, in the lab, has to handle them, and keys such as −3 and 1000. Try to do it without writing everything twice.</p>

<h3>15. Reading other people’s mail</h3>
<p>You’ve found one of these letters and you don’t have the key. What do you do?</p>
<p>There are only twenty-five keys that change anything. Try them all and one of the results will be English. You can see which one at a glance. It’s called <b>brute force</b>, and with twenty-five keys it hardly deserves the name.</p>
<p>But you’re going to write a program that does it, and a program can’t see at a glance what’s English. What could it count? Think of the grade formula. In ordinary English about 13 letters in every hundred are an E. T comes next, with 9, then A and O. Q and Z are nearly nothing. So count the letters in each of the twenty-six results, and take the one whose counts look most like that.</p>
${run('Which letter is the most frequent? What does that tell you?', `
secret = ('wkh wudlq ohdyhv dw qlqh dqg '
          'wkh ohwwhu lv xqghu wkh vhdw')
for c in sorted(set(secret)):
    n = secret.count(c)
    if n > 3 and c != ' ':
        print(c, n)
`)}
<p>H, and then W. If H is really E, everything has been moved by three. Check it with the W: three before W is T, the second most frequent letter in English. Now go back three with each letter and read the message.</p>

<h3>16. A bigger lock on the same door</h3>
<p>Twenty-five keys are too few. So take more. Write the alphabet in any order you like, all scrambled, and use that: A becomes the first letter of your list, B the second. How many orders are there? 26 for the first place, 25 for the second, and so on down. Multiply it out and you get about 4 with 26 zeros after it. Nobody will ever try them all, on any computer.</p>
<p>And it doesn’t help. E is still the most frequent letter, whatever it’s called now. The three-letter group that comes up everywhere is still “the”. Arab scholars wrote down how to read such letters in the ninth century. In 1586 Mary, Queen of Scots, wrote in a cipher of this kind, with a few extra signs, about a plan to have Queen Elizabeth killed. Elizabeth’s people had a man who could count letters. Mary was beheaded the following February.</p>
<p>So you need a great many keys, and that isn’t enough by itself. The secret text mustn’t show any pattern at all. Modern ciphers stir the text so thoroughly that every E comes out different. The one that nearly everybody uses, AES, is completely public. You can read exactly how it works, and people have been trying to break it for twenty-five years, in the open, for fame. That’s <i>why</i> it’s trusted.</p>
<p>There’s a rule in this for your working life. Never make up your own encryption. You’ll look at it and won’t be able to read it, and that only proves that <i>you</i> can’t.</p>
${more(`${a('https://en.wikipedia.org/wiki/Babington_Plot', 'the Babington plot')}, which is the story of those letters. ${a('#res-F2', 'F2')} builds the kind of cipher in which you can publish the key. ${a('#res-B6', 'B6')} is about storing passwords.`)}

<h3>17. A C program that listens</h3>
<p>One more visit to C, so that you’ve seen where <code>sys.argv</code> comes from. Later you’ll write one like this yourself.</p>
<pre>
int main(int argc, char *argv[])
{
    if (argc != 2)
    {
        fprintf(stderr, "usage: %s NAME\\n",
                argv[0]);
        return 1;
    }
    printf("hello, %s\\n", argv[1]);
    return 0;
}
</pre>
<p>You can read nearly all of it. If there isn’t exactly one name, complain on standard error and give back 1. Otherwise greet and give back 0. It’s <code>longest</code> from the last module with different brackets.</p>
<p>What’s new is the first line. An array doesn’t know its length, so <code>main</code> gets two things: <code>argc</code>, how many words there are, and <code>argv</code>, the words. The star means “address of”. A text is a place on the street where characters begin, so <code>char *argv[]</code> is a row of addresses, one for each word. The first word is the program’s own name. That’s why it compares with 2.</p>
<pre>
$ ./greet Ada
hello, Ada
$ ./greet
usage: ./greet NAME
$ echo $?
1
</pre>
<p>Python does all this for you, every time it starts. It’s written in C itself. When you typed <code>sys.argv</code>, you were looking at this row of addresses through a window.</p>

<h3>18. Taking notes that stay true</h3>
<p>Back upstairs, to your debugger. You have a <code>watch</code> that prints. What you want is one that takes notes, so that afterwards you can ask questions: which line made s a 3? How often did the loop go round?</p>
<p>So put each row in a list and don’t print it. There’s one trap in that, and you’ve been warned about it.</p>
${run('Two notes were taken, one before the change. What do they say?', `
notes = []
words = ['it']

notes.append(words)
words.append('was')
notes.append(words)
print(notes)

notes = []
words = ['it']
notes.append(repr(words))
words.append('was')
notes.append(repr(words))
print(notes)
`)}
<p>The first note was changed after it was written. What went into the list was the second name for the same house, and then somebody painted the door. In a debugger that’d be a disaster, since every row would show you the end.</p>
<p><code>repr</code> gives you a text that describes the value, as you’d type it into a program. A text can’t change. So the second set of notes is right. When you write down something that’s moving, take a photograph.</p>
<p>Then comes the question of what has changed from one row to the next, and that’s only comparing two dictionaries. And one more thing, which is easy to forget. Whatever happens in the program that you’re watching, even if it crashes, you have to take your hand off its collar at the end. Python has a word for “whatever happens”: <code>finally</code>.</p>

<h3>19. Saying it out loud</h3>
<p>Same as always. Say it, then open the box.</p>
${ask('How do you go about finding a bug?', 'I say exactly what I expected and what I got. Then I make it happen every time, with the smallest input I can find. I form an idea of where it is and look at a value that would prove me wrong, with a print or a breakpoint. If I was wrong, I’ve still ruled out half of the program. When I’ve found it I write a test that fails, repair it, and see the test go green. Then I ask where else I made the same mistake.', 'What if it only happens in production? What if it goes away when you add a print? (Then it’s likely about timing, or about reading memory that isn’t yours.)')}
${ask('Why is getting an item out of an array so fast?', 'Because the machine doesn’t search. The items lie side by side and are all the same size, so the address is the start plus the index times the size. That’s one multiplication and one addition whether it’s item 3 or item 3 million. It only works if they’re the same size and next to each other. In a linked list each item only knows where the next one is, and you have to walk.', 'What about inserting at the front? (Everything has to move one along.) How can a Python list hold things of different sizes? (It holds their addresses, and those are all the same size.)')}
${ask('What’s a buffer overflow?', 'A program writes past the end of the space it set aside, because it didn’t check a length. In C nothing stops it. It overwrites whatever is next to it, which may be another variable or the address where the function is supposed to return to. Somebody who chooses the input carefully can make it jump into code of their own. You prevent it by checking lengths at the border, by using languages that check every index, and by testing with sanitizers.', 'And reading too far? (That was Heartbleed: nothing is destroyed, but secrets leak.)')}
${ask('Our page got slow when customers got more data. Where do you look?', 'I’d compare the time for a small customer and one with twice the data. If it takes four times as long, something is being done again for each item, and I look for a query or a search inside a loop. The usual repair is to get everything at once and put it in a dictionary, or to work the value out once before the loop. If the time only doubles, then it’s honest work, and I’d think about showing less at once.', 'How would you catch this before the customers do? (A test that counts the queries, or runs with a lot of data.)')}`,

project: { name: 'stepper', goal: 'A tool that shows a program running: each line, and what it changed.', stages: [
 ['l4', 'point it at something of yours', '<p>Make a folder, <code>stepper</code>, and put <code>watch</code> in it. Now give it a function that you’ve written yourself, one from <code>tally</code> for example, with a short text.</p><p>Before you run it, take a pencil and do the first five rows by hand. Then compare. If you and the program disagree, one of you is wrong, and it’ll be interesting either way.</p>', ['I can explain why the name isn’t there yet in the row of the line that makes it.', 'My first five rows by hand agree with the program’s, or I know why they didn’t.']],
 ['l18', 'only what changed', '<p>A row with every variable in it is hard to read once there are more than three. So keep the last row, compare, and print only what’s new or different.</p><p>Write that comparison as a function by itself: two dictionaries in, a list of changes out. Give it three tests, one with a new name, one with a changed value, one where nothing happened. It’ll take you ten minutes, and it’s the piece that everybody will want to see.</p>', ['The comparison has at least three tests.', 'A loop that goes round ten times is easy to read now.']],
 ['S3-3', 'catch one', '<p>Take one of the six wrong programs from the last module, or better, some old program of your own that was broken and you never quite knew why. Run it under your debugger. Go down the rows until you find the first value that’s wrong. That’s the line.</p><p>Save this output. A table in which one can see the mistake happen is the best thing that your README can start with.</p>', ['I found the row in which a real mistake happens.', 'I saved the output for the README.']]] },

tasks: {
'S3-1': { title: 'Lab, part 1: you are the compiler', task: '<code>M</code> is a street of a few hundred bytes. You put whole numbers into it, four bytes each, small end first, and get them out again. You find out how long a text is by walking to its 0. And you copy a text into a room that may be too small for it, without ever touching a byte outside.</p><p>Do 1,000 with a pencil first, it’s 232, 3, 0, 0. Then −2. It’s stored as 2³² − 2, and when you write that in four bytes you’ll see that there’s a system to it. For the copy, draw the text <code>HI!</code> starting at address 5, and mark where the 0 is.',
  hints: ['put_int: the leftover of a division by 256 is the first byte. What’s left for the next one?', 'Check the address before you store the first byte. Afterwards it’s too late.', 'copy: there’s room for 5 bytes. How many letters is that?'],
  done: ['5 of 5 for part 1.', 'I can say what my copy does if there’s room for a single byte.', 'I can explain why average has to be told how many numbers there are.'] },
'S3-2': { title: 'Lab, part 2: grades and secrets', task: 'First, make all the letters of a text capital, right there on the street. Then the grade formula, with the words that go around it. Then Caesar’s cipher, with capitals and with any key at all. And then <code>crack</code>, which gets a secret text, no key, and has to give you the message.</p><p>For <code>crack</code> you have twenty-six candidates and a table of how often each letter occurs in English. Give each candidate a score. It helps to imagine that you don’t speak a word of English yourself, and all you have is the table.',
  hints: ['shift: turn the letter into 0 to 25 first, and back into a letter at the very end.', 'crack: a text with a lot of e, t and a in it should score high, and one with a lot of q, x and z low.', 'grade: what counts as a letter? What does a hyphen or a digit do to your counts?'],
  done: ['4 of 4 for part 2.', 'My crack has read a message that somebody else encrypted for me.', 'I tried how short a message can get before crack is wrong, and wrote the number down.'] },
'S3-3': { title: 'Lab, part 3: your own debugger', task: 'Now for the real one. <code>steps</code> runs a function and takes notes. <code>changes</code> goes through the notes and says which line changed what, and from what to what. <code>counts</code> says how often each line ran.</p><p>You have <code>watch</code> already. What’s left are the difficult cases. The function may call other functions, and you only want notes on the first. It may call itself. It may crash, and then you have to clean up behind it. Take them one at a time, in this order.',
  hints: ['The function that you hand to settrace hears about every call. For which one should it return something?', 'If you keep a list as a list, your notes will change behind your back.', 'What has to happen at the end even if f raises an error?'],
  done: ['4 of 4 for part 3, and all three parts pass ten times in a row.', 'I used it to find a mistake in a function of my own.', 'I can explain why the values are kept as text.'] },
'S3-4': { title: 'With a pencil', task: 'Twelve questions about addresses, bytes and steps. Draw the street, write the numbers under the houses, and most of them answer themselves.</p><p>One to warm up: an array of ints starts at 200. Number 0 is at 200 and number 1 at 204. Number 3 is at 212.',
  hints: ['Draw the bytes and write the addresses above them.'],
  done: ['I wrote all the answers down before I checked any.', 'For each one I got wrong, I know which step it was.'] },
'S3-5': { title: 'For your GitHub: finish stepper', task: 'Make it a command that anybody can point at a small Python function:', teach: `
<pre>
$ python3 stepper.py demo.py total 3
line  code               changed
   1  s = 0              s = 0
   2  for i in range(n)  i = 0
   3      s = s + i
   2  for i in range(n)  i = 1
   3      s = s + i      s = 1
...
result: 3
</pre>
<p>It loads the file, calls the function with what you typed after it, and prints one row for each line that ran, with the text of the line and what it changed.</p>
<p>You’ll have to decide a few things. The 3 on the command line is text: when should it become a number, and when should it stay? What do you do with a loop that goes round a million times? If the function crashes halfway, is the table up to there worth showing? (I’d say that’s when it’s worth the most.)</p>
<p>Put one warning in the README: the tool <i>runs</i> the file you give it. So don’t give it a file from somebody you don’t trust.</p>
<p>When somebody asks you in an interview what you’ve built, this is a good one to bring up. It’s small enough to explain completely in five minutes, everybody has used a debugger, and hardly anybody knows how one works.</p>
${more(`${a('https://docs.python.org/3/library/sys.html#sys.settrace', 'sys.settrace')} in the manual, and ${a('https://pythontutor.com/visualize.html', 'Python Tutor')} if you want ideas.`)}`,
  hints: ['linecache.getline gives you a line of a file by its number.', 'ast.literal_eval turns the text 3 into a number without running anything.'],
  done: ['It shows three different functions correctly, and I checked one table by hand.', 'It has its own tests, and they run on GitHub.', 'The README starts with a table from a real run in which one can see a mistake happen.', 'I can explain how Python calls my function, and why the program gets slower.'] },
'S3-6': { title: 'For your GitHub: the same thing in C', task: 'Take one function that you’ve already written in Python and write it in C, as a small command. Caesar’s cipher is a good choice, <code>./caesar 3 "Meet me"</code>, or the word count.', teach: `
<p>You know what the program should do, so you can give all your attention to the language. On a phone, ${a('https://www.onlinegdb.com/online_c_compiler', 'OnlineGDB')} is enough to start with. On a computer:</p>
<pre>
gcc -Wall -Wextra -g \\
    -fsanitize=address,undefined \\
    caesar.c -o caesar
</pre>
<p>The first two turn on the warnings. Take each one seriously until you can explain why it’s harmless, and then change the code anyway so that it goes away.</p>
<p>When it works, compare it with your Python version on twenty texts, with a small script. Then break it. Put a <code>&lt;=</code> into the loop over the text and see who notices: the compiler, the sanitizer, your tests, or nobody. Write the answer in the README. It’s a small experiment, and most people who write C for a living have never done it.</p>`,
  hints: ['atoi turns a word into a number, but for “banana” it says 0 and doesn’t complain. Look at strtol, or check the characters yourself.', 'A char with a sign can’t hold more than 127. What’s z + 25?'],
  done: ['It compiles without a warning and runs without a word from the sanitizers.', 'A wrong call gives a message on standard error and an exit status that isn’t 0.', 'A script compares it with my Python version on at least 20 texts, one of them empty.', 'The README says which mistake I put in on purpose, and who found it.'] },
'S3-7': { title: 'Tell it from the beginning', task: 'Three minutes, recorded. You type a small C program, and a little later there’s output on the screen. What happened in between? Go through it in order, with one tiny program as your example, and at each step say what can go wrong there and what the message looks like.',
  hints: ['Take the program that adds three scores. It has everything in it.'],
  done: ['I recorded it twice, and noted what I changed.'] }
}
});
window.RES.S3.viva = { ...window.RES.S3.viva, q: 'A C program has worked for two years. Then the compiler is updated, and it crashes. Somebody on the team says the new compiler is broken. What do you think has happened, and what do you do next?' };
}
