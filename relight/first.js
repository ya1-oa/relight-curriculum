// S2, first programs: values, decisions, loops, functions, collections, files and a finished tool. After CS50's lecture 1
// (Harvard, fall 2025) and the Python Reader of Stanford's Code in Place (2020).
{
const P = window.RESPLAN, R = window.RES;
P.modules.splice(P.modules.findIndex(m => m.id === 'F1'), 0, { id: 'S2', level: 'L1', title: 'First programs: values, decisions, loops, functions, a tool', track: 'Foundations', hours: null, project: 'Foundations', own: true, refs: [] });

const script = part => ({ file: 'check_firstlab.py', key: 'fl_check', starter: 'fl_starter', yours: 'firstlab.py', needs: 'Python 3.8 or later', web: true, run: `python3 check_firstlab.py ${part}` });

R.S2 = {
why: `You have written programs for years, so most of these words are familiar. The question here is if you can say exactly what they mean, predict what a program prints, and explain an error from its message. Interviews begin with this, and later modules build on it. The module follows the second lecture of CS50 and the Python Reader of Stanford’s Code in Place. At the end you have a small command-line tool that other people can use.`,
lesson: `
<h3>1. From your text to a running program</h3>
<p>A processor understands only numbers that stand for very small steps, such as “add these two”. That is <b>machine code</b>. What you write is <b>source code</b>. Something has to translate.</p>
<p>In C, a <b>compiler</b> translates the whole program first. You get a new file, and run that:</p>
<pre>
make hello      translate hello.c
./hello         run the result
</pre>
<p>In Python, the program <code>python3</code> reads your file and carries it out. It is an <b>interpreter</b>:</p>
<pre>python3 hello.py</pre>
<p>Both have advantages. The C program starts at once and runs fast, and many mistakes are found while it is translated. But it runs only on the kind of machine for which it was made. The Python file runs wherever there is a <code>python3</code>, and it is slower.</p>
<p>The border isn’t sharp. Python first translates your file into simple steps of its own, called <b>bytecode</b>, and then carries those out. You can look at them:</p>
<pre class="run" data-ask="How many steps do you expect for one line?">
import dis

def double(x):
    return x * 2

dis.dis(double)
print(double(21))
</pre>
<p class="more">More: <a href="https://godbolt.org/">Compiler Explorer</a> shows the machine code for any piece of C, while you type. <a href="https://docs.python.org/3/library/dis.html">Python’s dis module</a> lists what the steps mean. <a href="https://cs50.harvard.edu/x/weeks/1/">CS50’s week 1</a> is the lecture behind this module. F1 shows <a href="#res-F1">how a processor carries out its steps</a>.</p>

<h3>2. An error message is information</h3>
<p>Break a program on purpose, and read what happens. This one has a mistake:</p>
<pre class="run" data-ask="Which line will the message name?">
def average(numbers):
    total = 0
    for n in numbers:
        total = total + n
    return total / len(numbers)

print(average([4, 8]))
print(average([]))
</pre>
<p>Read the message from the bottom. The last line says <i>what</i> happened: <code>ZeroDivisionError</code>, a division by zero. The lines above say <i>where</i>: line 8 called <code>average</code>, and line 5 divided. The error became visible in line 5. But what is the cause? Somebody asked for the average of nothing. Now you have to decide what should happen then. That is a question for the person who wants the program, and not for Python.</p>
<p>There are three kinds of mistakes, and each is found in another way:</p>
<div class="scroll"><table class="tb"><thead><tr><th>kind</th><th>sign</th><th>found by</th></tr></thead><tbody><tr><td><b>syntax error</b></td><td>it doesn’t start: a bracket or a colon is missing</td><td>the translator</td></tr><tr><td><b>run-time error</b></td><td>it starts and then stops with a message</td><td>running it with this input</td></tr><tr><td><b>logic error</b></td><td>it runs, and the result is wrong</td><td>only you, by knowing the right result</td></tr></tbody></table></div>
<p>The third kind is the expensive one, because nothing tells you. So work out one result by hand before you trust a program.</p>
<p class="more">More: <a href="https://docs.python.org/3/tutorial/errors.html">Python’s chapter on errors</a>. In this course, <a href="#res-B5">B5</a> has a method for finding the cause.</p>

<h3>3. Values with a name</h3>
<p>A <b>variable</b> is a name for a value. The sign = doesn’t say that two things are equal. It says: work out the right side, then let the name on the left stand for the result.</p>
<pre>
count = 0
count = count + 1
</pre>
<p>As mathematics the second line would be nonsense. As a program it is clear. On the right: count is 0, so 0 + 1 = 1. Then count stands for 1. The question “are they equal?” is written with two signs, <code>==</code>.</p>
<p>To understand a program, write a table with a column for each variable and a row for each step. This is called <b>tracing</b>. Do it for this one before you run it:</p>
<pre class="run" data-ask="What are a, b and c at the end?">
a = 3
b = a
a = a + 4
c = a * b
b = c - a
print(a, b, c)
</pre>
<details><summary>The table</summary><div class="scroll"><table class="tb"><thead><tr><th>after</th><th>a</th><th>b</th><th>c</th></tr></thead><tbody><tr><td>a = 3</td><td>3</td><td></td><td></td></tr><tr><td>b = a</td><td>3</td><td>3</td><td></td></tr><tr><td>a = a + 4</td><td>7</td><td>3</td><td></td></tr><tr><td>c = a * b</td><td>7</td><td>3</td><td>21</td></tr><tr><td>b = c - a</td><td>7</td><td>14</td><td>21</td></tr></tbody></table></div><p>In the third step b stays 3. It got the value that a had, and has no connection to a.</p></details>
<p class="more">More: <a href="https://pythontutor.com/visualize.html">Python Tutor</a> draws this table for your own programs, step by step. <a href="https://codeinplace2020.github.io/pythonreader/en/variables/">Code in Place on variables</a>.</p>

<h3>4. What kind of value is it?</h3>
<p>Each value has a <b>type</b>. The type says which values are possible and what can be done with them.</p>
<div class="scroll"><table class="tb"><thead><tr><th>type</th><th>for</th><th>example</th></tr></thead><tbody><tr><td><b>int</b></td><td>whole numbers</td><td>42</td></tr><tr><td><b>float</b></td><td>numbers with a point</td><td>1.5</td></tr><tr><td><b>str</b></td><td>text, a “string” of characters</td><td>'42'</td></tr><tr><td><b>bool</b></td><td>yes or no</td><td>True</td></tr></tbody></table></div>
<p>The same sign does different things for different types. <code>3 + 4</code> adds. <code>'3' + '4'</code> joins two texts and gives '34'. And <code>3 + '4'</code> is an error in Python. In JavaScript it gives '34' without a word, and the mistake appears somewhere else.</p>
<pre class="run" data-ask="Which of these lines stops the program?">
print(7 / 2, 7 // 2, 7 % 2)
print('7' * 3)
print(int('7') + 1)
print(int('7.5'))
</pre>
<p>Everything that comes from outside is text at first: a form, a file, the words after a command. Convert it at the border, in one place, and refuse what doesn’t fit. Inside the program you can then rely on the type.</p>
<p>In C and many other languages you write the type down: <code>int n = 5;</code>. The compiler then checks each use before the program ever runs. In Python the value carries the type, and a mistake shows when the line is carried out. You can add types in Python too, <code>def double(x: int) -&gt; int</code>, and let a separate program check them.</p>

<h3>5. Numbers have limits</h3>
<p><b>Whole numbers run over.</b> In C an <code>int</code> usually has 32 bits. Half of the values are used for negative numbers, so the largest is 2,147,483,647. CS50 shows it with a game: you get one dollar and may double it, again and again. After 31 times the number no longer fits.</p>
<p>It happens outside the lecture hall too. A control unit in the Boeing 787 counted time, apparently in hundredths of a second, in such a number. 2,147,483,648 hundredths are 248.55 days. After 248 days of power without a break, the counter ran over and the unit went into a safe mode, and the airplane could lose its electric power. The first remedy was to switch it off and on again in time.</p>
<p>The next date of this kind is known. Many systems count the seconds since 1 January 1970. With 32 bits the last one is on 19 January 2038, at 03:14:07 UTC. One second later the clock says December 1901.</p>
<p>Python’s own whole numbers grow as needed. But a column in a database, a field in a file and a message in a network have a fixed size. So the question stays: how large can this become, and what happens then?</p>
<p><b>Numbers with a point are rounded.</b> A float has 64 bits, so it can’t hold every number. One tenth in binary is like one third in decimal: it never ends. The nearest possible value is stored.</p>
<pre class="run" data-ask="Is the first line True?">
print(0.1 + 0.2 == 0.3)
print(0.1 + 0.2)
print(int(4.35 * 100))

total = 0.0
for i in range(10):
    total = total + 0.1
print(total)
</pre>
<p>4.35 · 100 becomes 434.99999999999994, and <code>int</code> drops everything after the point: 434. A cent is gone. So amounts of money are stored as whole cents. And two floats aren’t compared with ==. You ask if their difference is small.</p>
<p>In C, dividing two whole numbers gives a whole number: <code>2 / 3</code> is 0. Python has two signs for the two meanings, <code>/</code> and <code>//</code>.</p>
<p class="more">More: <a href="https://docs.python.org/3/tutorial/floatingpoint.html">Python on floats</a>, a short and good chapter. <a href="https://0.30000000000000004.com/">The same sum in dozens of languages</a>. <a href="https://en.wikipedia.org/wiki/Year_2038_problem">The year 2038</a>.</p>

<h3>6. Decisions</h3>
<p>An <code>if</code> asks a question with the answer True or False. With <code>elif</code> and <code>else</code> you build a chain. The first question that is true wins, and the others aren’t asked.</p>
<pre class="run" data-ask="What does it print for 90?">
def grade(points):
    if points >= 50:
        return 'pass'
    elif points >= 80:
        return 'good'
    else:
        return 'fail'

for p in [49, 50, 79, 80, 90]:
    print(p, grade(p))
</pre>
<p>Nobody can ever get “good”. Everything from 80 up is also at least 50, and that question comes first. Put the narrow question before the wide one, and it works. Look at the test values too: 49 and 50, 79 and 80. Mistakes sit at the borders (is it &gt; or &gt;=?), so test the last value on one side and the first on the other.</p>
<p>Compare two numbers x and y. Smaller, larger, equal: are three questions necessary? No. If x isn’t smaller and isn’t larger, it is equal. The third question can only ever have one answer, so <code>else</code> is enough. An unnecessary question costs little time. But it makes a reader ask if there is a fourth case.</p>
<p><b>And, or, not</b> join questions. <code>x != 0 and 10 / x &gt; 1</code> is safe for x = 0: if the left part is false, the right part isn’t looked at. This is called <b>short-circuit</b> evaluation, and the order matters. Turned round, it divides by zero.</p>
<p class="more">More: <a href="https://codeinplace2020.github.io/pythonreader/en/booleans/">Code in Place on True and False</a>. <a href="#res-F2a">F2a</a> shows how to simplify a complicated condition without changing it.</p>

<h3>7. Loops</h3>
<p><code>while</code> repeats as long as its question is true. It has three parts, and each can be forgotten: the start, the question, and the step that changes something.</p>
<pre>
i = 0            start
while i &lt; 3:     question
    print('beep')
    i = i + 1    step
</pre>
<p>Without the step it never ends. In a terminal, Control and C together stop it. When the number of rounds is known, <code>for</code> does all three in one line: <code>for i in range(3)</code>. The values are 0, 1, 2. The end isn’t included. That is on purpose: <code>range(3)</code> has three values, and <code>range(len(x))</code> gives exactly the positions of a list x.</p>
<p>A loop inside a loop gives rows and columns. The inner one runs completely for each round of the outer one:</p>
<pre class="run" data-ask="How many # signs are printed in total?">
size = 4
for row in range(size):
    line = ''
    for column in range(row + 1):
        line = line + '#'
    print(line)
</pre>
<p>1 + 2 + 3 + 4 = 10. The size stands in one place, with a name. If the 4 were written twice, somebody would one day change only one of them.</p>
<p><b>Asking until the answer is good.</b> A user types −1 where a positive number is needed. Asking a second time isn’t enough, because the second answer can be wrong too. So it is a loop: ask, look at the answer, and leave the loop only when it is good.</p>
<pre class="run" data-ask="How many answers are used?">
answers = ['-1', 'dog', '3', '5']   # instead of a keyboard

def ask():
    return answers.pop(0)

while True:
    text = ask()
    if text.isdigit() and int(text) > 0:
        break
    print('not a number from 1 up:', text)
print('ok:', int(text))
</pre>
<p><code>while True</code> would run forever, and <code>break</code> leaves it. When you read such a loop, look for the way out first, and ask if it is always reached. If the answers come from another machine and not from a person, add a limit for the number of attempts.</p>
<p class="more">More: <a href="https://codeinplace2020.github.io/pythonreader/en/while/">while</a> and <a href="https://codeinplace2020.github.io/pythonreader/en/for/">for</a> in the Code in Place reader. <a href="#res-F2">F2</a> shows how to prove that a loop is right.</p>

<h3>8. Functions</h3>
<p>A <b>function</b> is a piece of program with a name. What you hand to it are its <b>arguments</b>. Inside, they have names of their own, the <b>parameters</b>. What comes back is the <b>return value</b>. Anything else that it does, such as printing, writing a file or changing a list, is a <b>side effect</b>.</p>
<pre class="run" data-ask="What is the third line of the output?">
def show_sum(a, b):
    print(a + b)

def give_sum(a, b):
    return a + b

x = show_sum(2, 3)
y = give_sum(2, 3)
print(x)
print(y)
</pre>
<p><code>show_sum</code> prints 5 and returns nothing. In Python “nothing” is a value of its own, <code>None</code>. So x is None, and you can’t go on calculating with it. <code>give_sum</code> prints nothing, and the caller decides what happens with the 5. The second kind is easier to use again, and easier to test. So let functions calculate and return, and print in one place at the edge of the program.</p>
<p><b>Names inside stay inside.</b> A variable that is made in a function exists only there, while the function runs. This is its <b>scope</b>. Two functions can both have an <code>n</code> without disturbing each other. Arguments are matched by their position and not by their name.</p>
<pre class="run" data-ask="Does n change?">
def add_one(n):
    n = n + 1
    return n

n = 5
add_one(n)
print(n)
n = add_one(n)
print(n)
</pre>
<p>What happens in a call, step by step: the arguments are worked out. The function gets a fresh set of names. Its lines run until a <code>return</code>. The result takes the place of the call, and the program goes on there. F1 shows how a processor does that with a stack.</p>
<p class="more">More: <a href="https://codeinplace2020.github.io/pythonreader/en/functions/">Code in Place on functions</a>.</p>

<h3>9. Many values: lists, strings, dictionaries</h3>
<p>A <b>list</b> holds values in order. The first has the number 0, and a list with n values ends at n − 1. <code>x[n]</code> is an error. A <b>slice</b> <code>x[1:3]</code> takes the values 1 and 2, again without the end.</p>
<p>A list can be changed. A string can’t: <code>s.upper()</code> gives a <i>new</i> string, and s stays as it was. If you don’t store the result, nothing has happened.</p>
<pre class="run" data-ask="What does the second line show?">
name = 'ada'
name.upper()
print(name)

a = [1, 2, 3]
b = a
b.append(4)
print(a)
</pre>
<p>The second one surprises many people. <code>b = a</code> doesn’t copy the list. Both names stand for the same list. In section 3 that didn’t matter, because a number can’t be changed, only replaced. If you need your own list, make one: <code>b = a.copy()</code>. The same happens when you hand a list to a function. If the function changes it, the caller sees the change.</p>
<p>A <b>dictionary</b> finds a value by a key, for example a count by a word. It does so in about the same time for ten entries and for ten million. Behind it is a <b>hash table</b>: the key is turned into a number, and the number says where to look.</p>
<pre class="run" data-ask="What is counts['the'] at the end?">
text = 'the cat and the dog and the bird'
counts = {}
for word in text.split():
    if word not in counts:
        counts[word] = 0
    counts[word] = counts[word] + 1

for word in sorted(counts):
    print(word, counts[word])
</pre>
<p>Compare this with going through the text again for each word. With 1,000 words that is 1,000 · 1,000 = a million steps. With the dictionary it is about 1,000. Many interview questions become easy with the thought “what do I want to look up quickly?”.</p>
<p class="more">More: <a href="https://codeinplace2020.github.io/pythonreader/en/lists/">lists</a>, <a href="https://codeinplace2020.github.io/pythonreader/en/strings/">strings</a> and <a href="https://codeinplace2020.github.io/pythonreader/en/dicts/">dictionaries</a> in the Code in Place reader. <a href="#res-F3">F3 and F4</a> build these structures yourself.</p>

<h3>10. Files</h3>
<p>A text file is a row of characters, with a newline character at the end of each line. Read it line by line, and only one line has to be in memory:</p>
<pre class="run" data-ask="Why strip()?">
with open('notes.txt', 'w', encoding='utf-8') as f:
    f.write('milk 2\\nbread 1\\n')

with open('notes.txt', encoding='utf-8') as f:
    for line in f:
        name, amount = line.strip().split(' ')
        print(name, int(amount) * 10)
</pre>
<p>Each line still has its newline at the end, and <code>strip</code> removes it. <code>with</code> closes the file in the end, also if there is an error in between. State the encoding, so that the program reads é the same way on every machine.</p>
<p>What does this program do with an empty line? With “sour cream 1”? Try it: put the lines into the first part. Real files contain such lines.</p>
<p class="more">More: <a href="https://codeinplace2020.github.io/pythonreader/en/filereading/">reading files</a>, and <a href="https://docs.python.org/3/tutorial/inputoutput.html">Python’s chapter on input and output</a>.</p>

<h3>11. Correct, well designed, readable</h3>
<p>CS50 marks every program by three measures. They are good questions for your own work, and for what an assistant hands you.</p>
<ul><li><b>Correct:</b> does it do what was asked, also for the empty list, the last value and the bad input?</li><li><b>Design:</b> does it avoid unnecessary work and repetition? If something changes, is there one place to change?</li><li><b>Style:</b> can somebody else read it? Do the names say what things are?</li></ul>
<p>For names, a simple rule helps. A function does something, so its name is a verb: <code>count_words</code>. A variable is something, so its name is a noun: <code>longest_word</code>. A list has a plural, and one value from it the singular: <code>for line in lines</code>. A comment says <i>why</i>. What the line does stands there already.</p>
<p class="more">More: <a href="https://peps.python.org/pep-0008/">PEP 8</a>, the usual style for Python. <a href="https://google.github.io/eng-practices/review/">How Google reviews code</a> shows what experienced people look for.</p>

<h3>12. A program that other people can use</h3>
<p>So far you ran small pieces. A tool on the command line has a few more agreements to keep:</p>
<ul><li>The words after its name are its arguments. Python has them in <code>sys.argv</code>, after the name itself.</li><li>Results go to <b>standard output</b>, messages about problems to <b>standard error</b>. So <code>tool file &gt; result.txt</code> stores the result, and you still see the messages.</li><li>At the end it gives a number, the <b>exit status</b>: 0 for success, and something else for a problem. Other programs look at it.</li></ul>
<p>The trick that makes it testable: put the work into functions that take values and return values. Keep the outside, meaning files, screen and arguments, in one small function.</p>
<pre class="run" data-ask="What is the exit status?">
import sys

def longest(words):
    best = ''
    for w in words:
        if len(w) > len(best):
            best = w
    return best

def main(args):
    if not args:
        print('usage: longest WORD ...',
              file=sys.stderr)
        return 2
    print(longest(args))
    return 0

if __name__ == '__main__':
    sys.exit(main(['bit', 'byte', 'word']))
</pre>
<p><code>if __name__ == '__main__'</code> means: only if this file is started directly. If a test imports the file, nothing runs by itself. In a real tool you hand over <code>sys.argv[1:]</code> in place of the fixed list.</p>
<p>A <b>test</b> is a program that calls yours and compares the result with one that you worked out yourself:</p>
<pre class="run" data-ask="One test fails. Is the program wrong, or the test?">
import unittest

def longest(words):
    best = ''
    for w in words:
        if len(w) > len(best):
            best = w
    return best

class Longest(unittest.TestCase):
    def test_one(self):
        self.assertEqual(longest(['a']), 'a')
    def test_none(self):
        self.assertEqual(longest([]), '')
    def test_tie(self):
        self.assertEqual(longest(['ab', 'cd']), 'cd')

unittest.main(exit=False)
</pre>
<p>Two words have the same length. Which one should it be? Nobody has said. The test has found a hole in the description, and that is worth as much as finding a mistake in the program. Decide, write the decision down, and make the program and the test agree.</p>
<p class="more">More: <a href="https://clig.dev/">Command Line Interface Guidelines</a>, on how a good tool behaves. <a href="https://docs.python.org/3/library/unittest.html">unittest</a>. <a href="#res-F1">F1</a> explains streams and pipes in the shell.</p>

<p><b>The lab.</b> <b>firstlab</b> below builds such a tool in three parts, in one Python file: values and decisions, text and lists, and the tool itself. Do the problem set and the six broken programs first.</p>

<h3>13. Explain it to an interviewer</h3>
<p>Again: aloud first, then open. How it works, an example, the cost, and when it fails.</p>
<details class="ask"><summary>“What is the difference between compiled and interpreted languages?”</summary><p><b>A strong answer.</b> A compiler translates the program into machine code before it runs. An interpreter carries it out while reading. The first gives speed and finds many mistakes early. The second gives a short way from the change to the result, and the same file runs on different machines. Really it is a property of the implementation: Python compiles to bytecode first, and Java and JavaScript engines translate often-used parts into machine code while the program runs.</p><p><b>What they may ask next.</b> Why is a loop in Python slower than in C? (For each step the interpreter has to find out what the types are and what + means for them.)</p></details>
<details class="ask"><summary>“How would you store prices?”</summary><p><b>A strong answer.</b> As whole numbers of the smallest unit, together with the currency, or as a decimal type. Not as a float: 0.1 has no exact form in binary, and 4.35 · 100 cut off gives 434. Then I would settle where rounding takes place. If 10.00 is divided among three, somebody gets 3.34. And I would look at the size of the field: 32 bits for cents end at about 21 million dollars.</p><p><b>What they may ask next.</b> Which currencies break your assumption? (The yen has no smaller unit in use, and some dinars have a thousand parts.)</p></details>
<details class="ask"><summary>“What happens when you pass a list to a function?”</summary><p><b>A strong answer.</b> The function gets another name for the same list, not a copy. If it appends something, the caller sees that. If it sets its parameter to a new list, the caller sees nothing. So a function should either change the list and return nothing, or leave it alone and return a new one, and the name should say which. Python’s <code>x.sort()</code> and <code>sorted(x)</code> are an example.</p><p><b>What they may ask next.</b> What about a list as the default value of a parameter? (It is made once, when the function is defined, and all calls share it.)</p></details>
<details class="ask"><summary>“Why use a dictionary, and when not?”</summary><p><b>A strong answer.</b> It finds an entry by its key in about constant time on average, because a hash says where to look. I use it for counting, for finding duplicates and for joining two lists by a key. It takes more memory than a list. It can’t answer “the next larger key”, for which I would keep things sorted. And the keys must not change.</p><p><b>What they may ask next.</b> What happens if two keys have the same hash? <a href="#res-F4">F4</a> builds that.</p></details>
<details class="ask"><summary>“Your counter will be read by a million devices. How large should it be?” (system design)</summary><p><b>A strong answer.</b> I estimate how fast it grows and how long it will live. At 100 ticks a second, 32 bits with a sign last 248 days. 64 bits last billions of years. The larger field costs 4 bytes in each record. Changing it later costs a new version of the format on all devices, so I take 64 bits now, or state what happens when it runs over and test it by starting the counter just below the limit.</p><p><b>What they may ask next.</b> How do you change the size when old and new devices have to talk to each other?</p></details>
`,
example: `
<p><b>One program in five versions: how long will the download take?</b> This is how CS50 builds a program: get something small to work, then ask what is wrong with it.</p>
<p><i>Version 1.</i> 700 megabytes at 50 megabits a second. There are 8 bits in a byte, so 700 · 8 / 50 = 112 seconds.</p>
<pre>print(700 * 8 / 50)</pre>
<p><i>Version 2.</i> What are 700 and 50? Give them names.</p>
<pre>
megabytes = 700
megabits_per_second = 50
print(megabytes * 8 / megabits_per_second)
</pre>
<p><i>Version 3.</i> It should work for other values, and be testable. So it becomes a function that returns something.</p>
<pre>
def seconds(megabytes, megabits_per_second):
    return megabytes * 8 / megabits_per_second
</pre>
<p><i>Version 4.</i> What if the speed is 0? The caller learns at once what was wrong, instead of seeing a ZeroDivisionError from somewhere inside.</p>
<p><i>Version 5.</i> Nobody wants to read “6720.0”. A second function turns seconds into “1 h 52 min”. It is separate, because calculating and showing change for different reasons.</p>
<pre class="run" data-ask="What does it print for 3599 seconds?">
def seconds(megabytes, megabits_per_second):
    if megabits_per_second <= 0:
        raise ValueError('the speed must be above 0')
    return megabytes * 8 / megabits_per_second

def as_text(s):
    minutes = round(s / 60)
    return f'{minutes // 60} h {minutes % 60} min'

print(as_text(seconds(700, 50)))
print(as_text(seconds(42000, 50)))
print(as_text(3599))
</pre>
<p>112 seconds become “0 h 2 min”, which is acceptable. And 20 seconds would become “0 h 0 min”, which isn’t. There is always a version 6. Write it.</p>`,
traps: [
 '= in place of ==, or the other way round. Python refuses the first in a condition. C and JavaScript accept it.',
 'Calling a method on a string and not storing the result.',
 'Two names for one list, and a change through one of them.',
 'A function that prints its result, so that nobody can use or test it.',
 'Catching every error and going on. The message that would have told you the cause is gone.',
 'Testing with one friendly value. Test the border, the empty input and the bad one.',
 'Accepting code from an assistant because it runs. It ran for one input.'
],
ex: [
 { id: 'S2-1', title: 'Problem set: be the computer', task: 'Say what each piece of Python prints, or answer the question. Use paper and a table, and no computer.', pset: { intro: '<p>Afterwards you can run them in any box above, and find out why.</p>', items: [
  { q: '<pre>x = 5\ny = x\nx = x * 2 + y\nprint(x)</pre>', ans: 15, abs: 0, sol: 'y is 5. Then x = 5 · 2 + 5 = 15.' },
  { q: '<pre>print(17 // 5 + 17 % 5)</pre>', ans: 5, abs: 0, sol: '17 // 5 is 3 and 17 % 5 is 2.' },
  { q: '<pre>print(\'2\' + \'3\' * 2)</pre>', ans: ['233'], sol: 'First the multiplication: \'3\' * 2 is \'33\'. Then the texts are joined.' },
  { q: 'How often is “go” printed?<pre>for i in range(3, 10, 2):\n    print(\'go\')</pre>', ans: 4, abs: 0, sol: 'i is 3, 5, 7 and 9. 10 isn’t included.' },
  { q: '<pre>n = 100\nk = 0\nwhile n > 1:\n    n = n // 2\n    k = k + 1\nprint(k)</pre>', ans: 6, abs: 0, sol: '100, 50, 25, 12, 6, 3, 1: six halvings. This is the logarithm to the base 2, rounded down.' },
  { q: '<pre>def f(a, b):\n    return a - b\n\na = 1\nb = 10\nprint(f(b, a))</pre>', ans: 9, abs: 0, sol: 'Arguments are matched by position. The first one is 10, the second one 1.' },
  { q: '<pre>a = [1, 2]\nb = a\na = a + [3]\nb.append(4)\nprint(len(a) * 10 + len(b))</pre>', ans: 33, abs: 0, sol: 'a + [3] makes a new list, so a is [1, 2, 3]. b still stands for the old list, which becomes [1, 2, 4].' },
  { q: 'How many # are printed?<pre>for i in range(4):\n    for j in range(i, 4):\n        print(\'#\')</pre>', ans: 10, abs: 0, sol: '4 + 3 + 2 + 1 = 10.' },
  { q: '<pre>def g(n):\n    if n > 10:\n        return 1\n    if n > 5:\n        return 2\n    return 3\n\nprint(g(5) * 100 + g(6) * 10 + g(11))</pre>', ans: 321, abs: 0, sol: 'g(5) is 3, because 5 isn’t greater than 5. g(6) is 2 and g(11) is 1.' },
  { q: '<pre>c = {}\nfor x in \'banana\':\n    c[x] = c.get(x, 0) + 1\nprint(c[\'a\'] * 10 + len(c))</pre>', ans: 33, abs: 0, sol: 'a appears 3 times, and there are 3 different letters: b, a, n.' },
  { q: 'A 16-bit number without a sign counts milliseconds. After how many whole seconds has it run over?', ans: 65, abs: 0, sol: 'It has 65,536 values, so it is back at 0 after 65.536 seconds.' },
  { q: 'What is the sum of the exit statuses for a tool of yours that succeeded once and was called wrongly once, if a wrong call gives 2?', ans: 2, abs: 0, sol: '0 + 2. Success is 0.' }
 ] }, done: ['All answers were written down before you checked them.', 'For each mistake you wrote one sentence: what did you believe, and what is true?'], hints: ['Make a column for each variable and a row for each line that is carried out.'] },
 { id: 'S2-2', title: 'Six programs with a mistake', task: 'Each program below runs, or nearly, and each has one mistake. Find it by reading, say which input shows it, and repair it.', teach: `
<p>First write down what you think is wrong. Only then run it.</p>
<p><b>1. The largest number.</b></p>
<pre class="run">
def largest(numbers):
    best = 0
    for n in numbers:
        if n > best:
            best = n
    return best

print(largest([3, 9, 4]))
</pre>
<p><b>2. Is there an even number?</b></p>
<pre class="run">
def has_even(numbers):
    for n in numbers:
        if n % 2 == 0:
            return True
        else:
            return False

print(has_even([4, 1]))
</pre>
<p><b>3. Remove the empty lines.</b></p>
<pre class="run">
def without_empty(lines):
    for line in lines:
        if line == '':
            lines.remove(line)
    return lines

print(without_empty(['a', '', 'b']))
</pre>
<p><b>4. Pages needed for n items, 10 on each page.</b></p>
<pre class="run">
def pages(n):
    return n // 10 + 1

print(pages(25))
</pre>
<p><b>5. Shopping lists.</b></p>
<pre class="run">
def add(item, cart=[]):
    cart.append(item)
    return cart

print(add('milk'))
</pre>
<p><b>6. A discount from 100 dollars up.</b></p>
<pre class="run">
def price(cents):
    if cents > 10000:
        cents = cents * 0.9
    return cents

print(price(20000))
</pre>`, done: ['For each program you found an input that gives a wrong result before you changed it.', 'Each has a repaired version, and you tried it with the smallest input and at the border.', 'You can say for each which of the three kinds of mistake it is.'], hints: ['1: which lists have no number above 0?', '2: how many numbers does it look at?', '3: try two empty lines in a row.', '4: try 0, 10 and 11. Then find one formula for all.', '5: call it twice.', '6: there are two things to look at. One is the border, the other is the type of the result.'] },
 { id: 'S2-3', title: 'Tests before the program: an amount of money', task: 'Write at least ten tests for a function that doesn’t exist yet. Then write the function.', teach: `
<p><code>cents(text)</code> turns an amount such as '12.34' into the whole number 1234. The rules: spaces around it are allowed. There is at least one digit before the point. The point may be missing. After a point come one or two digits, so '12.3' is 1230. Everything else raises <code>ValueError</code>. No float is used.</p>
<p>Write the tests first. For each rule you need a text that keeps it and one that breaks it. Then write the function, until all tests pass.</p>
<pre class="run">
import unittest

def cents(text):
    ...   # yours

class Cents(unittest.TestCase):
    def test_plain(self):
        self.assertEqual(cents('12.34'), 1234)
    def test_refuses_letters(self):
        with self.assertRaises(ValueError):
            cents('abc')
    # yours: at least eight more

unittest.main(exit=False)
</pre>
<p>Edits in these small boxes aren’t stored. Copy your work into a file of your own.</p>`, done: ['Ten tests or more were written before the function, and each names the rule that it checks.', 'You put a mistake into the function on purpose, and a test noticed it. Three times, with three different mistakes.', 'You know what your function does with \'1,50\', \'-1\', \'5.\', \'.5\' and an empty text, and it is what the rules say.'], hints: ['Python’s int accepts more than you might want: try int(\'1_000\') and int(\' 5 \').', 'Divide the text at the point first. What does partition give if there is no point?'] },
 { id: 'S2-6', title: 'firstlab part 1: values and decisions', task: 'Write four short functions: what a variable of fixed size holds, an amount in cents, the days of a month, and asking until the answer is good.', teach: `<p>For <code>store</code>, do 256, 200 and −1 with 8 bits on paper first. For <code>cents</code>, start with your function from S2-3. If the checker finds a text that your tests didn’t have, add it to your tests before you repair the function.</p>`, script: script(1), done: ['4 of 4 for part 1.', 'You can explain why 200 becomes −56 in 8 bits with a sign.', 'You wrote down which input the checker found that your own tests had missed, or that there was none.'], hints: ['store: what does the remainder of a division by 256 do to 256, 257 and −1?', 'days_in_month: try 1900, 2000, 2023 and 2024.', 'ask_until: how many questions are asked if tries is 0?'] },
 { id: 'S2-7', title: 'firstlab part 2: text, lists and dictionaries', task: 'Count the lines, words and bytes of a text, find its words, choose the most frequent ones, and draw a bar chart from signs.', teach: `<p>In a terminal, <code>wc file.txt</code> shows the same three numbers as your <code>count_text</code>. Compare them for a file of your own.</p>`, script: script(2), done: ['4 of 4 for part 2.', 'You can say why top needs about n steps for the counting, and where the sorting comes in.', 'You can say what words does with an apostrophe at the beginning, in the middle and at the end.'], hints: ['words: collect letters until something comes that isn’t one. What has to happen after the last character of the text?', 'top: sort by a pair. How do you make the larger count come first and the smaller word first?', 'bars: what does count * width // largest give for 1 of 1,000?'] },
 { id: 'S2-8', title: 'firstlab part 3: the tool around it', task: 'Read the options, put the parts together, and give the right message and exit status when something goes wrong.', teach: `<p><code>tally</code> is handed its input and output, and doesn’t open anything by itself. That is why the checker can test it without a terminal and without files. When it passes, save the file as <code>firstlab.py</code> on your computer and use it for real:</p><pre>
echo "to be or not to be" |
  python3 firstlab.py -n 2
python3 firstlab.py nofile
echo $?
</pre><p><code>echo $?</code> shows the exit status of the command before it.</p>`, script: script(3), done: ['4 of 4 for part 3, and all three parts pass ten times in a row.', 'You ran it in a terminal with a file, with a pipe, with a missing file and with a wrong option.', 'You can explain why messages go to standard error.'], hints: ['options: go through the words with a counter and not with for, because an option takes the next word too.', 'If one file is missing, which other files still have to be counted?', 'A wrong call must read nothing. So what has to be finished first?'] },
 { id: 'S2-4', title: 'For your GitHub: tally, a word counter', task: 'Build a tool that shows the most frequent words of any text as a bar chart, with your own tests, and publish it.', teach: `
<p>This is what it should do. (The numbers are invented.)</p>
<pre>
$ python3 tally.py -n 3 -w 24 book.txt
the ######################## 1631
and ############ 845
 to ########## 721
</pre>
<p><b>The rules.</b></p>
<ul><li><code>tally.py [-n COUNT] [-w WIDTH] [FILE ...]</code>. Without options: 10 words, and 40 signs for the longest bar.</li><li>Several files are counted together. Without a file it reads standard input, so <code>cat book.txt | python3 tally.py</code> works.</li><li>Capital letters don’t matter. Words with the same count stand in alphabetical order.</li><li>A file that can’t be read gives a message on standard error. The others still count, and the exit status is 1. A wrong option gives a message and the status 2.</li></ul>
<p>firstlab gives you the core. For your own repository, write it again from an empty file, without looking. That shows you what you have really understood. Then the decisions are yours.</p>
<p><b>What the rules leave open.</b> The lab has decided that “don’t” is one word. What about “well-known”, 1984, or a name like “C++”? Decide, and write it in the README. There isn’t one right answer, but there must be one.</p>
<p><b>How to divide it.</b> Four functions that only calculate: the words of a text; the counts; the most frequent ones in order; the lines of the chart. And one <code>main</code> for arguments, files and output. Build and test them in this order, one commit for each.</p>
<p><b>Let GitHub run your tests.</b> Put them into <code>test_tally.py</code>, and this into <code>.github/workflows/tests.yml</code>:</p>
<pre>
name: tests
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-python@v5
        with:
          python-version: '3.12'
      - run: python -m unittest
</pre>
<p>After every push GitHub starts a fresh machine, runs the tests and shows a green or a red mark. That is <b>continuous integration</b>. For somebody who looks at your repository, it says more than a sentence about testing.</p>
<p class="more">More: <a href="https://docs.github.com/en/actions/tutorials/build-and-test-code/python">GitHub’s guide to testing Python</a> has the current version numbers. A long text to try: any plain-text book from <a href="https://www.gutenberg.org/">Project Gutenberg</a>.</p>`, done: ['It works on a whole book, and with a pipe.', 'At least 15 tests, among them an empty file, a tie, a missing file and a wrong option. They run on GitHub and are green.', 'The README says what a word is, and shows real output from a named text.', 'A friend or a colleague used it on their own machine with only the README. You changed what they stumbled over.', 'You can explain each design decision, and what you would do for a text of 100 GB.'], hints: ['Sort by two things at once: a key that is a pair, with the count negative.', 'What does the shortest bar look like if the largest count is 5,000 and this one is 3?', 'For the tests of main, hand it its arguments as a list. Then you don’t need a terminal.'] },
 { id: 'S2-5', title: 'Say it: go through your tool', task: 'Record five minutes: show tally as you would in an interview, and defend it.', rubric: { prompt: 'Record it first. Then write down what you said and mark it. After that, ask yourself the three hardest questions that somebody could ask, and answer them.', points: ['One sentence says what it does and for whom', 'Names the parts and what goes in and comes out of each', 'Explains one decision and an alternative that you rejected, with the reason', 'Says why the counting takes about n steps and not n · n', 'Says which inputs are refused, and how the user notices', 'Shows a test that found a real mistake', 'Says what breaks first for 100 GB of text, and what you would change', 'States what an assistant wrote and what you wrote, if both apply', 'Doesn’t claim anything that you haven’t tried'] }, done: ['Recorded twice, with a note about what changed.'], hints: ['For 100 GB: what has to be in memory all the time, and what only for a moment?', 'Several machines could each count a part. What do they have to send to one another at the end?'] }
],
viva: { q: 'An assistant wrote a function for you, and it passes the example. How do you find out if you can use it?', points: ['State the input, the output and the rules first, independently of the code', 'Read it line by line, and trace it for a small input', 'Try the empty input, one item, the border, a bad type and a very large input', 'Write tests from the rules, and not from what the code does', 'Ask what it costs for n items, and if it changes what it was given', 'Look for errors that are caught and hidden', 'If you can’t explain a line, find out or replace it'] },
reads: ['cs50', 'pyreader'],
gate: 'firstlab passes ten times in a row. The problem set is right, or each mistake is explained. All six programs are repaired. tally is public, its tests run on GitHub, and somebody else has used it. You can explain types, scope, side effects and overflow aloud without notes.'
};
}
