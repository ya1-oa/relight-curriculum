// S3, under the hood: debugging, what a compiler does, memory, arrays, strings, arguments, ciphers. After CS50's lecture 2
// (Harvard, fall 2025) and its problems Readability and Caesar. All output of compilers and debuggers comes from real runs.
{
const P = window.RESPLAN, R = window.RES;
P.refs.cs50.assignment = 'S1 follows lecture 0, S2 lecture 1 and S3 lecture 2, all from fall 2025 and read in full as transcripts. S3 also uses the texts of the problems Readability and Caesar. Lectures 3 to 10 and the written notes are linked, but have not been read for this course yet.';
P.modules.splice(P.modules.findIndex(m => m.id === 'F1'), 0, { id: 'S3', level: 'L1', title: 'Under the hood: debugging, memory, arrays and strings', track: 'Foundations', hours: null, project: 'Foundations', own: true, refs: [] });
const script = part => ({ file: 'check_memlab.py', key: 'me_check', starter: 'me_starter', yours: 'memlab.py', needs: 'Python 3.8 or later', web: true, run: `python3 check_memlab.py ${part}` });

R.S3 = {
why: `Python hides the machine from you. That is pleasant until something is slow, crashes, or has a security hole, and then you need to know what lies below. This module opens the hood. You learn to look into a running program, see what a compiler really does, and find out how lists and texts lie in memory. It follows the third lecture of CS50, which uses C, because C hides very little. You don’t need to know C: each line is explained. At the end you build a small debugger of your own.`,
lesson: `
<h3>1. Finding a mistake, step by step</h3>
<p>This program should print a column of 3 bricks. It prints 4.</p>
<pre class="run" data-ask="Which values does i have when a brick is printed?">
def column(height):
    i = 0
    while i <= height:
        print('#')
        i = i + 1

column(3)
</pre>
<p>Perhaps you see the mistake at once. In a program of 3,000 lines you wouldn’t. So let’s practise the method on a case that is easy.</p>
<p><b>First, say exactly what is wrong.</b> Expected: 3 bricks. Got: 4. “It doesn’t work” gives you nothing to search for.</p>
<p><b>Then make the inside visible.</b> Change the line to <code>print('#', i)</code> and run it again. You see 0, 1, 2, 3. So the loop goes one round too far, and the question in <code>while</code> is the suspect. It should be <code>&lt;</code>. Printing values like this is the oldest tool, and still a good one.</p>
<p><b>Before each try, say what you expect.</b> “If I’m right, i will be 3 in the last round.” If you see something else, your idea was wrong, and you have learned something. If you only change things until it works, you haven’t.</p>
<p>And there is the rubber duck. Explain the program aloud, line by line, to a thing on your desk. While speaking you often hear yourself say something that isn’t true. It sounds silly, and it works, because you can’t skip a line when you speak.</p>
<p class="more">More: <a href="https://cs50.harvard.edu/x/weeks/2/">CS50’s week 2</a>, the lecture behind this module. <a href="https://rubberduckdebugging.com/">Rubber duck debugging</a>, the short version. In this course, <a href="#res-B5">B5</a> has a complete method for hard cases.</p>

<h3>2. A debugger stops the time</h3>
<p>With many prints you change the program, run it, change it again. A <b>debugger</b> is a program that runs yours and can stop it at any line. Then you look around, and let it go on.</p>
<p>The place where it stops is a <b>breakpoint</b>. Python’s debugger is called <code>pdb</code>. This is a real session with the program above, saved as column.py. What you type stands after (Pdb):</p>
<pre>
$ python3 -m pdb column.py
(Pdb) b 4
Breakpoint 1 at column.py:4
(Pdb) c
-> print('#')
(Pdb) p i
0
(Pdb) c
#
-> print('#')
(Pdb) p i
1
</pre>
<p>(Shortened.) The command <code>b 4</code> sets a breakpoint at line 4. <code>c</code> continues until it is reached. <code>p i</code> prints i. The arrow shows the line that comes <i>next</i>. It hasn’t run yet.</p>
<div class="scroll"><table class="tb"><thead><tr><th>pdb</th><th>meaning</th></tr></thead><tbody><tr><td>n</td><td><b>next</b>: run this line, and stop at the next one</td></tr><tr><td>s</td><td><b>step</b>: the same, but if the line calls a function, go inside</td></tr><tr><td>c</td><td>continue to the next breakpoint</td></tr><tr><td>p x</td><td>print the value of x</td></tr><tr><td>w</td><td>where am I? shows the open calls</td></tr><tr><td>q</td><td>quit</td></tr></tbody></table></div>
<p>The difference between next and step is worth remembering. If you trust a function, step over it. If you suspect it, step into it.</p>
<p>In C the tool is <code>gdb</code>, and the ideas are the same. In editors such as VS Code you click beside a line to set a breakpoint, and the buttons are called step over and step into. The list of open calls is the <b>call stack</b>. For our program, gdb shows it like this: column was called by main.</p>
<pre>
(gdb) backtrace
#0  column (height=3) at column.c:6
#1  0x... in main () at column.c:11
</pre>
<p>How can a debugger do this? In Python it asks the interpreter to call it before each line. In the lab you use the same door and write a small one yourself.</p>
<p class="more">More: <a href="https://docs.python.org/3/library/pdb.html">pdb’s commands</a>, <a href="https://sourceware.org/gdb/current/onlinedocs/gdb.html/Sample-Session.html">a sample session with gdb</a>, and <a href="https://missing.csail.mit.edu/2026/debugging-profiling/">the Missing Semester lecture on debugging</a>.</p>

<h3>3. What happens when you compile</h3>
<p>Here is a complete program in C:</p>
<pre>
#include &lt;stdio.h&gt;

int main(void)
{
    printf("hello, world\\n");
}
</pre>
<p><code>main</code> is the function that runs first. <code>int</code> before it says that it returns a whole number. <code>void</code> in the brackets says that it takes nothing. <code>printf</code> prints, and <code>\\n</code> is the newline. The curly brackets hold what belongs to main.</p>
<p>The command <code>clang hello.c -o hello</code> makes a program from it. (<code>gcc</code> works the same way, and <code>make hello</code> calls one of them for you.) We say “compile”, but these are four steps:</p>
<ol>
<li><b>Preprocess.</b> The line <code>#include</code> is replaced by the contents of the file stdio.h. It holds the first lines of printf and others: name, inputs, output. Such a first line without a body is a <b>prototype</b>. Our 6 lines become 832 lines.</li>
<li><b>Compile.</b> The C text is translated into <b>assembly</b>: one short word for each step of the processor, such as <code>movq</code> or <code>callq</code>. It depends on the kind of processor.</li>
<li><b>Assemble.</b> The words become numbers, the machine code. The result is called an object file, hello.o. Here it has 1,248 bytes.</li>
<li><b>Link.</b> Somebody else wrote printf, and its machine code is in a library. The linker joins the pieces. The finished program has 16,008 bytes.</li>
</ol>
<p>Why should you know this? Because an error message tells you at which step it stopped. These three are real:</p>
<div class="scroll"><table class="tb"><thead><tr><th>message</th><th>step</th><th>what is missing</th></tr></thead><tbody><tr><td>expected ';' after expression</td><td>compile</td><td>a semicolon. The text isn’t correct C.</td></tr><tr><td>call to undeclared library function 'printf'</td><td>compile</td><td>the prototype. The line with #include was left out.</td></tr><tr><td>undefined reference to 'average'</td><td>link</td><td>the function itself. It was promised by a prototype, but nobody wrote it, or its library wasn’t named.</td></tr></tbody></table></div>
<p>If there are many messages, begin with the first one. The later ones are often only its consequences.</p>
<p>Can you go back from the machine code to the source? Only in part. Names and comments are gone, and a <code>for</code> and a <code>while</code> can give the same steps. So it takes much time, but it isn’t impossible. Never put a password into a program and think that nobody will find it.</p>
<p class="more">More: <a href="https://godbolt.org/">Compiler Explorer</a>: paste the program and see step 2 beside it. <a href="https://www.onlinegdb.com/online_c_compiler">OnlineGDB</a> runs C in the browser, also on a phone, with a debugger. <a href="https://beej.us/guide/bgc/">Beej’s Guide to C</a> is a free and friendly book.</p>

<h3>4. Memory is one long row</h3>
<p>The memory of a computer is a row of bytes. Each has a number, its <b>address</b>: 0, 1, 2 and so on, into the billions. A variable is a few bytes at some address. How many depends on the type. On the machine where this was tested:</p>
<div class="scroll"><table class="tb"><thead><tr><th>type in C</th><th>bytes</th><th>for</th></tr></thead><tbody><tr><td>bool</td><td>1</td><td>true or false. One bit would do, but a byte is the smallest piece that has an address.</td></tr><tr><td>char</td><td>1</td><td>one ASCII character</td></tr><tr><td>int</td><td>4</td><td>whole numbers up to about 2 billion</td></tr><tr><td>long</td><td>8</td><td>large whole numbers (4 bytes on Windows)</td></tr><tr><td>float</td><td>4</td><td>numbers with a point, about 7 digits</td></tr><tr><td>double</td><td>8</td><td>the same, about 16 digits</td></tr></tbody></table></div>
<p>The number 72 as an int takes four bytes. On nearly all computers today the lowest byte comes first: 72, 0, 0, 0. This order is called <b>little-endian</b>. The number 1,000 is 3 · 256 + 232, so its bytes are 232, 3, 0, 0.</p>
<pre class="run" data-ask="What are the bytes of 1000? And of 65536?">
def show(n):
    print(n, list(n.to_bytes(4, 'little')))

for n in [72, 1000, 65536]:
    show(n)
</pre>
<p><b>What stands in memory before you store something?</b> Whatever was there before. In C, a variable inside a function that you haven’t given a value holds such a leftover. It is called a <b>garbage value</b>. In the lecture’s debugger, a fresh variable showed 32,764. Next time it may be 0, and the program seems to work. That is why compilers warn about it (use <code>-Wall</code>, which turns the warnings on), and why most newer languages don’t allow it.</p>

<h3>5. Arrays: many values side by side</h3>
<p>You have three scores: 72, 73 and 33. Three variables, score1, score2 and score3, would do. For 300 students they wouldn’t. An <b>array</b> is one name for many values of the same type that lie directly beside each other:</p>
<pre>
int scores[3] = {72, 73, 33};
</pre>
<p>The number in square brackets, the <b>index</b>, picks one: <code>scores[0]</code> is 72 and <code>scores[2]</code> is 33. This is what the machine printed for the addresses of the three:</p>
<pre>
scores[0]   0x7ffcfeeedc00
scores[1]   0x7ffcfeeedc04
scores[2]   0x7ffcfeeedc08
</pre>
<p>Each is 4 higher than the one before, because an int has 4 bytes. So the machine doesn’t search for number i. It calculates:</p>
<div class="scroll eq"><span>address of scores[i] = start + 4 · i</span></div>
<p>One multiplication and one addition, for the third value as for the three millionth. That is why access by index always takes the same time. It also explains why counting starts at 0: the index says how far to go from the start.</p>
<details><summary>Try it: an array of doubles starts at address 1,000. Where is number 25?</summary><p>A double has 8 bytes, so 1,000 + 8 · 25 = 1,200. It fills the bytes 1,200 to 1,207.</p></details>
<p><b>The average.</b> (72 + 73 + 33) / 3 is 59.33. But C prints 59, because dividing two whole numbers gives a whole number and drops the rest. Write <code>/ 3.0</code>, and the calculation is done with fractions.</p>
<p><b>An array in C doesn’t know its length.</b> If you hand it to a function, the function learns only where it starts. So you hand over the length too: <code>average(scores, 3)</code>. A list in Python stores its length beside the values, and so <code>len</code> has nothing to count.</p>

<h3>6. One step too far</h3>
<p>What happens at <code>scores[3]</code>, which doesn’t exist? Python stops with an IndexError. C calculates start + 12 and reads whatever is there. This program adds up the scores, with a <code>&lt;=</code> where a <code>&lt;</code> belongs:</p>
<pre>
int scores[3] = {72, 73, 33};
int n = 3;
int sum = 0;
for (int i = 0; i &lt;= n; i++)
    sum += scores[i];
printf("%i\\n", sum);
</pre>
<p>(<code>i++</code> adds 1 to i, <code>+=</code> adds to sum, and <code>%i</code> stands for the whole number that follows.) It read four numbers, and one wasn’t its own. When we ran it, it printed <b>178</b>. That is the right answer! The fourth value happened to be 0. On another day, on another machine, it is something else.</p>
<p>So a correct result doesn’t prove that a program is correct. There is a tool for exactly this. Build the program with <code>-fsanitize=address,undefined</code>, and each access is checked while it runs:</p>
<pre>
$ gcc -g -fsanitize=address,undefined \\
      over.c -o over
$ ./over
over.c:8:22: runtime error: index 3 out
of bounds for type 'int [3]'
</pre>
<p>Use it for every C program that you write. It makes the program slower, so you use it for testing.</p>
<p><b>When it is worse than a wrong sum.</b> Reading too far can hand somebody else’s data to a stranger. In 2014 the Heartbleed bug did that: a web server was asked to send back more bytes than it had received, and it sent what lay beside them in memory. <i>Writing</i> too far is a <b>buffer overflow</b>. It changes other variables, and attackers can use it to take over the program. That is a main reason why languages such as Rust, Go, Java and Python check each index.</p>
<p class="more">More: <a href="https://heartbleed.com/">Heartbleed</a>, by the people who found it. <a href="https://en.wikipedia.org/wiki/Buffer_overflow">Buffer overflows</a>. <a href="https://clang.llvm.org/docs/AddressSanitizer.html">AddressSanitizer</a>. In this course, <a href="#res-B6">B6</a> is about security.</p>

<h3>7. A string is an array of characters</h3>
<p>The text HI! in C is an array of characters: 72, 73, 33. But how long is it? The array doesn’t know its length, so the text marks its own end. After the last character comes a byte with the value 0. It is written <code>\\0</code> and called <b>NUL</b>. So HI! takes four bytes. Real output:</p>
<pre>
4 bytes: 72 73 33 0
</pre>
<p>Don’t confuse it with the digit '0', which is the number 48.</p>
<p>All functions for strings rely on this mark. printf prints characters until it meets a 0. If the 0 is missing, it goes on into the next variable:</p>
<pre class="run" data-ask="What does the second call print?">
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
</pre>
<p><b>The length costs something.</b> The function <code>strlen</code> in C counts until it finds the 0. For a text of a million characters, that is a million steps. Now look at this loop, which goes through a text:</p>
<pre>
for (int i = 0; i &lt; strlen(s); i++)
    s[i] = 'b';
</pre>
<p>The question <code>i &lt; strlen(s)</code> is asked again in every round, so the whole text is counted in every round. We measured it, against a version that counts once, before the loop:</p>
<div class="scroll"><table class="tb"><thead><tr><th>characters</th><th>strlen in each round</th><th>counted once</th></tr></thead><tbody><tr><td>100,000</td><td>0.10 s</td><td>under 0.0001 s</td></tr><tr><td>200,000</td><td>0.40 s</td><td>under 0.0001 s</td></tr><tr><td>400,000</td><td>1.65 s</td><td>under 0.0001 s</td></tr></tbody></table></div>
<p>If the text is twice as long, the time is four times as long. That is the sign of n · n steps. A compiler can sometimes repair this by itself. Here it can’t, because the loop changes the text, and the length could change with it.</p>
<p>The same thing happens in every language, in other clothes: a query to a database inside a loop, or a file that is read again for each line. Ask what is done again in each round, and if it could be done once.</p>
<pre class="run" data-ask="How many steps are counted for 1000 characters?">
steps = 0

def length(s):          # like strlen
    global steps
    n = 0
    for c in s:
        steps = steps + 1
        n = n + 1
    return n

for size in [10, 100, 1000]:
    s = 'a' * size
    steps = 0
    i = 0
    while i < length(s):
        i = i + 1
    print(size, steps)
</pre>
<p>For 1,000 characters there are 1,001 questions, since the last one ends the loop. Each takes 1,000 steps, which gives 1,001,000.</p>
<p class="more">More: <a href="https://man7.org/linux/man-pages/man3/strlen.3.html">strlen</a> and <a href="https://man7.org/linux/man-pages/man3/string.3.html">all string functions of C</a>. <a href="https://en.wikipedia.org/wiki/Null-terminated_string">The history of the 0 at the end</a>, with its critics.</p>

<h3>8. Don’t write what already exists</h3>
<p>To turn small letters into capital ones, you can subtract 32 if the character is between 'a' and 'z'. You know why from S1. In C, <code>toupper</code> does this for you, and it leaves other characters alone. The first version of a program often has ten lines for something that a library does in one.</p>
<p>So before you write a small helper, look into the manual. But know how it works, for two reasons. An interviewer asks. And you have to know what it <i>doesn’t</i> do: <code>toupper</code> in its normal setting ignores é.</p>
<p>Write your own in order to learn. Use the tested one when others depend on it.</p>
<p class="more">More: <a href="https://manual.cs50.io/">CS50’s manual pages</a> explain the functions of C in plain words, with a switch for beginners.</p>

<h3>9. Words after the command</h3>
<p>S2 showed <code>sys.argv</code>. Here is where it comes from. In C, main can take two things: <code>argc</code>, the number of words, and <code>argv</code>, an array with the words. Each word is a string, and a string is an array. So <code>argv</code> is an array of arrays.</p>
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
<p><code>char *argv[]</code> is the way to write “an array of strings”. (The star means “address of”.) <code>%s</code> stands for a string. The name of the program is itself the first word, <code>argv[0]</code>. So for one name, argc is 2:</p>
<pre>
$ ./greet Ada
hello, Ada
$ echo $?
0
$ ./greet
usage: ./greet NAME
$ echo $?
1
</pre>
<p>What main returns is the exit status. <code>echo $?</code> shows it. 0 is success, and there are many numbers left for the many ways to fail. This is how a test on GitHub knows whether to turn red.</p>

<h3>10. Hiding a message</h3>
<p>You want to send a text that nobody on the way can read. You <b>encrypt</b> it: a <b>cipher</b> turns the plain text into something unreadable, and with the right <b>key</b> the receiver turns it back.</p>
<p>A very old cipher is named after Caesar. Move each letter by a fixed number of places. With the key 1, HELLO becomes IFMMP. With the key 3, “Meet me at nine” becomes “Phhw ph dw qlqh”. After Z you begin again at A. If A is 0 and Z is 25, this is a remainder:</p>
<div class="scroll eq"><span>new letter = (letter + key) mod 26</span></div>
<p>Take Y, which is 24, with the key 3: 24 + 3 = 27, and 27 mod 26 = 1. That is B. To decrypt, subtract the key.</p>
<pre class="run" data-ask="This one uses the key 13. What happens if you do it twice?">
import codecs

secret = codecs.encode('Meet me at nine', 'rot13')
print(secret)
print(codecs.encode(secret, 'rot13'))
</pre>
<p><b>How safe is it?</b> There are only 25 useful keys. Try them all, and one gives a readable text. This is called <b>brute force</b>.</p>
<p>So let’s take more keys. Write the 26 letters in any order you like, and replace A by the first, B by the second, and so on. There are 26 · 25 · 24 · … · 1 orders, about 4 followed by 26 zeros. Nobody can try them all. And yet such messages were already read centuries ago. In English about 12.7% of all letters are an E. So the most frequent sign in the secret text is probably an E, and THE is a frequent group of three. The text shows its pattern through the cipher.</p>
<p>So a large number of keys is necessary, but not enough. A modern cipher such as AES mixes the text so well that no pattern is left. It has at least 2¹²⁸ keys, a number with 39 digits. And its method is public. Everybody may examine it, and only the key is secret. Therefore: use a tested library, and never a cipher of your own.</p>
<p class="more">More: <a href="https://en.wikipedia.org/wiki/Frequency_analysis">reading a cipher by counting letters</a>. <a href="https://cs50.harvard.edu/x/psets/2/caesar/">CS50’s Caesar problem</a>, in C. (If you take CS50 for its certificate, do its problems separately and follow its rules on your own work.) <a href="#res-F2">F2</a> builds a cipher with a public key, and <a href="#res-B6">B6</a> says how to store passwords.</p>

<h3>11. Explain it to an interviewer</h3>
<details class="ask"><summary>“How do you debug a program?”</summary><p><b>A strong answer.</b> First I make it happen again, with the smallest input that shows it, and say what I expected and what I got. I form one idea about the cause and test it by looking: a log, a print or a debugger. If I have no idea, I halve the distance, in the data, the code or the history of versions. When it is repaired, I add a test that failed before. Then I ask if the same mistake is somewhere else. <i>Now tell about a real case of yours.</i></p><p><b>What they may ask next.</b> It only happens in production, and you can’t attach a debugger. What now? It disappears when you add a print. What does that tell you? (That time plays a part, or memory that wasn’t initialised.)</p></details>
<details class="ask"><summary>“What is the difference between an array and a linked list?”</summary><p><b>A strong answer.</b> The values of an array lie side by side, so the address of number i is start + size · i, and access is immediate. Going through it is fast, because the neighbour is already in the cache. Inserting in the middle means moving everything behind it. In a linked list each value stores where the next one is. Inserting is quick once you stand at the place, but reaching number i takes i steps, and each step may wait for the memory. In practice I begin with an array.</p><p><b>What they may ask next.</b> How can an array grow? (Take a new one of twice the size and copy. On average it costs little.) <a href="#res-F3">F3</a> builds that.</p></details>
<details class="ask"><summary>“What is a buffer overflow, and how do you prevent it?”</summary><p><b>A strong answer.</b> A program writes more into an area of memory than fits, because it doesn’t check the length, and overwrites what lies behind it. On the stack that can be the address to which the function returns, and then an attacker decides what runs next. I prevent it with a language that checks its indexes, or in C with functions that take the size of the target, with sanitizers in the tests, and with random inputs, called fuzzing. The operating system adds protection, but that only makes an attack harder.</p><p><b>What they may ask next.</b> Is reading too far harmless? (No. Heartbleed only read, and could reveal private keys.)</p></details>
<details class="ask"><summary>“This loop is slow. What do you look for?”</summary><p><b>A strong answer.</b> I look for work that is done again in each round and doesn’t change: a length, a query, opening a file, compiling a pattern. I measure with n and with 2n. If the time doubles, the loop is linear. If it is four times as long, there is a loop hidden inside. I would show it with strlen in the condition: 200,000 characters took 0.4 seconds and 400,000 took 1.65.</p><p><b>What they may ask next.</b> A page shows 50 orders, and for each it asks the database for the customer. How many queries are that, and how do you repair it? (51. One query with a join, or one for all 50 customers.)</p></details>
<details class="ask"><summary>“How would you send private messages between two users?” (system design)</summary><p><b>A strong answer.</b> First: private from whom? Against people on the network, TLS between the app and the server is enough. If the server itself mustn’t read them, the apps have to encrypt, and the server only passes the messages on. Then each device needs a pair of keys, and the hard questions begin: how do I know that this key is really yours, what happens with a second device, what if a phone is lost, and how can one search? I would use an existing protocol and its library. And I would say openly what stays visible: who writes to whom, and when.</p><p><b>What they may ask next.</b> Why isn’t it enough to encrypt the database? (The server has the key. It helps against a stolen disk, not against a server that was broken into.)</p></details>

<h3>12. The lab</h3>
<p><b>memlab</b> has three parts, in one Python file. In part 1 the memory is a row of bytes, and you store numbers and strings in it as C does. In part 2 you work out the reading level of a text, build Caesar’s cipher, and break it without the key. In part 3 you write a debugger that records each step of a function.</p>
`,
example: `
<p><b>At which school grade can this be read?</b> CS50 begins this lecture with three people who read aloud, and everybody hears that one text is for small children and another isn’t. How could a program notice?</p>
<p><i>Input and output.</i> In: a text. Out: a school grade. Long words and long sentences make a text harder. Both can be counted. The formula of Coleman and Liau turns them into a grade:</p>
<div class="scroll eq"><span>grade = 0.0588 · L − 0.296 · S − 15.8</span></div>
<p>L is the number of letters for each 100 words, and S the number of sentences for each 100 words. The numbers in the formula were found by comparing many texts whose grade was known.</p>
<p><i>By hand.</i> “The operator wrote the time of each train on a card. When a train was late, she lit a second lamp.”</p>
<div class="scroll"><table class="tb"><tbody><tr><td>words</td><td>21</td></tr><tr><td>letters</td><td>75</td></tr><tr><td>sentences</td><td>2</td></tr><tr><td>L</td><td>75 / 21 · 100 = 357.14</td></tr><tr><td>S</td><td>2 / 21 · 100 = 9.52</td></tr><tr><td>grade</td><td>0.0588 · 357.14 − 0.296 · 9.52 − 15.8 = 2.38</td></tr></tbody></table></div>
<p>So grade 2. Another text: “Distributed systems rarely fail completely; instead, individual components degrade unpredictably, and engineers investigate contradictory observations.” It has 15 words, 133 letters and one sentence. The result is 34.4, which is “16 or more”.</p>
<p><i>Divide it.</i> Three functions that count, and one that calculates. Each can be tested alone. In C, watch the division: with whole numbers, 75 / 21 is 3, and the result is wrong without any message.</p>
<p><i>What does it not see?</i> “Mr. Smith” counts as the end of a sentence. A text of long nonsense words gets a high grade. The formula measures two things that often go together with difficulty. It doesn’t measure if somebody understands the text. Ask that about every number on a dashboard.</p>
<p class="more">More: <a href="https://cs50.harvard.edu/x/psets/2/readability/">CS50’s Readability problem</a>, in C, and <a href="https://en.wikipedia.org/wiki/Coleman%E2%80%93Liau_index">the formula’s history</a>.</p>`,
traps: [
 'Changing several things at once. If it works then, you don’t know why.',
 'Reading the last error message of a compiler first. Begin with the first one.',
 'Trusting a C program because it printed the right result once. Run it with the sanitizers.',
 'Forgetting the byte for the 0 at the end. HI! needs 4 bytes.',
 'Dividing two whole numbers in C and expecting a fraction.',
 'Asking for the length, or for something from the database, again in every round of a loop.',
 'Inventing a cipher, or thinking that many possible keys make one safe.'
],
ex: [
 { id: 'S3-1', title: 'memlab part 1: numbers and strings in a row of bytes', task: 'Store and read whole numbers, take an average, measure a string, and copy one safely.', teach: `<p>Do 1,000 and −2 on paper first: which four bytes? For −2, store 2³² − 2. Then draw the row of bytes with the string HI! at address 5, and mark where the 0 stands.</p>`, script: script(1), done: ['5 of 5 for part 1.', 'You can say what your copy does if the room has one byte.', 'You can explain why average has to be told how many numbers there are.'], hints: ['put_int: the remainder of a division by 256 is the lowest byte. What is left after the division?', 'Check the address before you store the first byte.', 'copy: with room for 5 bytes, how many characters fit?'] },
 { id: 'S3-2', title: 'memlab part 2: reading levels and secrets', task: 'Change letters in place, work out the grade of a text, write Caesar’s cipher, and break it.', teach: `<p>Work out the example above with your own function, step by step, before you start the checker. For <code>crack</code>, think about this: you have 26 candidates. How would <i>you</i> notice the right one if you didn’t understand English and only had the table of frequencies?</p>`, script: script(2), done: ['4 of 4 for part 2.', 'Your crack reads a message that somebody else encrypted for you.', 'You tried how short a message can be before crack guesses wrong, and wrote the length down.'], hints: ['shift: turn the letter into 0 to 25 first, and back at the end.', 'crack: a text with many e, t and a should get a high number. A text with many q, x and z should get a low one.', 'grade: which counts change if a word has a hyphen or a digit?'] },
 { id: 'S3-3', title: 'memlab part 3: a debugger of your own', task: 'Record each step that a function takes, with the values of its variables. Then find out from the record who changed what.', teach: `<p>This is the table that you wrote by hand in S2, made by a program. The comment in the file explains <code>sys.settrace</code>. Begin with a small try, and look at what Python tells you:</p>
<pre class="run" data-ask="How often is the line with s = s + i reported?">
import sys

def total(n):
    s = 0
    for i in range(n):
        s = s + i
    return s

def watch(frame, event, arg):
    print(event, frame.f_code.co_name, frame.f_lineno)
    return watch

sys.settrace(watch)
total(2)
sys.settrace(None)
</pre>`, script: script(3), done: ['4 of 4 for part 3, and all three parts pass ten times in a row.', 'You used it to find a mistake in a function of your own.', 'You can explain why the values are stored as text and not as they are.'], hints: ['The function that you hand to settrace hears about every call. For which call does it return something?', 'A list that is stored as a list changes later, also in your record.', 'What has to happen even if f raises an error? Python has a word for that.'] },
 { id: 'S3-4', title: 'Problem set: addresses, bytes and steps', task: 'Work these out on paper.', pset: { intro: '<p>An int has 4 bytes, a char 1 and a double 8.</p>', items: [
  { q: 'An array of ints starts at address 200. At which address does the element with index 7 begin?', ans: 228, abs: 0, sol: '200 + 4 · 7 = 228.' },
  { q: 'How many bytes does an array of 50 doubles take?', ans: 400, abs: 0, sol: '50 · 8.' },
  { q: 'How many bytes does the C string "hello" take in memory?', ans: 6, abs: 0, sol: 'Five characters and the 0 at the end.' },
  { q: 'How many bytes does the empty C string "" take?', ans: 1, abs: 0, sol: 'Only the 0.' },
  { q: 'Which number do the bytes 44, 1, 0, 0 stand for, with the lowest byte first?', ans: 300, abs: 0, sol: '44 + 1 · 256 = 300.' },
  { q: 'What does C print for (7 + 8 + 9 + 9) / 4 if all are ints?', ans: 8, abs: 0, sol: '33 / 4 is 8.25, and the fraction is dropped.' },
  { q: 'A program is started with ./tool -n 5 notes.txt. What is argc?', ans: 4, abs: 0, sol: './tool, -n, 5 and notes.txt.' },
  { q: 'strlen stands in the condition of a loop over a text with 500 characters. How many characters does strlen look at in total? Count only the characters before the 0.', ans: 250500, abs: 0, sol: 'The condition is asked 501 times, and each time 500 characters are counted.' },
  { q: 'A loop takes 0.3 s for 10,000 items and 1.2 s for 20,000. How many seconds do you expect for 80,000?', ans: 19.2, abs: 0.05, sol: 'Twice the items take four times as long. 80,000 is 20,000 doubled twice: 1.2 · 4 · 4 = 19.2.' },
  { q: 'Encrypt XYLO with the key 5.', ans: ['CDQT'], sol: 'X 23 + 5 = 28, minus 26 is 2, C. Y becomes D, L becomes Q, O becomes T.' },
  { q: 'A text was encrypted with the key 7. Which positive key below 26 do you use to encrypt it again so that you get the plain text?', ans: 19, abs: 0, sol: '7 + 19 = 26, which is the same as not moving at all.' },
  { q: 'A page shows 30 products and asks the database once for the list and then once for each product. How many queries are that?', ans: 31, abs: 0, sol: '1 + 30.' }
 ] }, done: ['All answers were written down before you checked them.', 'For each mistake you know which step went wrong.'], hints: ['Draw the row of bytes and write the addresses above it.'] },
 { id: 'S3-5', title: 'For your GitHub: stepper, which shows a program running', task: 'Make a tool from part 3 that prints the table of variables for any small Python function, and publish it.', teach: `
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
<p>It loads the file, calls the function with the arguments, and prints for each step the line of the program and what it changed. This is what Python Tutor does with pictures, in your own words and small enough to explain completely in an interview.</p>
<p><b>Decide:</b> How are arguments read, so that 3 is a number and abc a text? What do you do with a loop of a million rounds? What if the function raises an error: is the table up to that point useful?</p>
<p><b>Say it in the README:</b> the tool runs the file that you give it. So use it only for code that you trust.</p>
<p class="more">More: <a href="https://docs.python.org/3/library/sys.html#sys.settrace">sys.settrace</a>, and <a href="https://pythontutor.com/visualize.html">Python Tutor</a> for ideas.</p>`, done: ['It shows at least three different functions correctly, and you compared one table with one made by hand.', 'It has your own tests, and they run on GitHub.', 'The README has a table from a real run, in which one sees a mistake happen.', 'You can explain how Python calls your function, and why the program gets slower.'], hints: ['Python’s linecache gives you a line of a file by its number.', 'ast.literal_eval turns the text 3 into a number, without running foreign code.'] },
 { id: 'S3-6', title: 'For your GitHub: one small program in C', task: 'Write one of your Python functions again in C, as a command that takes its words from argv, and test it with the sanitizers.', teach: `<p>Good candidates are Caesar’s cipher (<code>./caesar 3 "Meet me"</code>), the reading level of a file, or <code>wc</code>. On a phone, <a href="https://www.onlinegdb.com/online_c_compiler">OnlineGDB</a> is enough to begin with. On a computer:</p>
<pre>
gcc -Wall -Wextra -g \\
    -fsanitize=address,undefined \\
    caesar.c -o caesar
</pre>
<p><code>-Wall -Wextra</code> turns on the warnings. Treat each one as a mistake until you can explain it.</p>
<p>Then put a mistake in on purpose, such as a <code>&lt;=</code> in the loop over the text. See which tool notices it: the compiler, the sanitizer, your tests, or none.</p>`, done: ['It compiles without a warning, and runs without a message from the sanitizers.', 'Wrong calls give a message on stderr and an exit status that isn’t 0.', 'A script tests it against your Python version with at least 20 texts, among them an empty one.', 'The README says which mistake you put in on purpose, and which tool found it.'], hints: ['atoi turns a word into a number, but it says nothing about a word like banana. Look at strtol, or check the characters yourself.', 'A char can hold 127 at most if it has a sign. What is z + 25?'] },
 { id: 'S3-7', title: 'Say it: from the source to a crash', task: 'Record three minutes: what happens between typing a C program and seeing its output, and what can go wrong at each step?', rubric: { prompt: 'Record it first. Then write down what you said and mark it.', points: ['Names preprocessing, compiling, assembling and linking, and says what each one does', 'Gives a typical error for the compiler and one for the linker, and tells them apart', 'Explains how an array lies in memory, with the formula for an address', 'Explains what C does with an index that is too large, and what Python does', 'Says why a right result can come from a wrong program', 'Names a tool that finds such mistakes', 'Explains the 0 at the end of a string', 'Uses an example with real numbers'] }, done: ['Recorded twice, with a note about what changed.'], hints: ['Take one tiny program and follow it all the way.'] }
],
viva: { q: 'A C program has worked for two years. After an update of the compiler it crashes. A colleague says that the compiler is broken. What do you think, and what do you do?', points: ['Much more likely, the program always had a mistake that didn’t show: reading too far, a variable without a value', 'A new compiler puts variables in another order, so another neighbour is hit', 'Build it with all warnings and with the sanitizers, and run the tests', 'Make the smallest input or program that still crashes', 'Look at the call stack in a debugger', 'If it is really the compiler, the small program proves it, and belongs in a report', 'Repair it, add a test, and let the sanitizers run with every change'] },
reads: ['cs50'],
gate: 'memlab passes ten times in a row. The problem set is right, or each mistake is explained. stepper is public and tested. Your C program runs without a message from the sanitizers. You can explain arrays, strings and buffer overflows aloud without notes.'
};
}
