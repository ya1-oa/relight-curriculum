// S2 as a book (CP-0049). See book1.js.
{
const { run, more, a, ask } = window.BOOKKIT;
const old = window.RES.S2.ex.find(e => e.id === 'S2-2').teach.match(/<pre class="run">[\s\S]*?<\/pre>/g); // the six programs, unchanged

BOOK('S2', {
why: `In the last module you took a file apart. In this one you ask it a question: which words does this book use most? The program that answers it is called <code>tally</code>. It’s the first one you’ll write that other people could install and use, with options and error messages and tests that run by themselves on GitHub. On the way there you go through everything a small program is built from, values and types, decisions, loops, functions, lists. You’ve probably used all of it. The point of this module is to know it well enough that you can look at ten lines and say what they’ll print, and be right. It follows the second lecture of CS50 and the Python reader from Code in Place.`,

order: '1 2 3 4 5 6 7 8 9 10 11 12 13 14 S2-1 S2-2 15 S2-3 S2-6 16 17 18 19 S2-7 20 21 S2-8 S2-4 22 S2-5 v',

lesson: `
<h3>1. Counting the words in a book</h3>
<p>Dickens starts a novel with “It was the best of times, it was the worst of times”. If you had to say which word he uses most in that sentence, you’d go along it with a pencil and make a mark beside each word. A program does the same thing, and it’s shorter than you’d expect:</p>
${run('Which words are there twice?', `
text = ('it was the best of times '
        'it was the worst of times')

counts = {}
for word in text.split():
    counts[word] = counts.get(word, 0) + 1

for word in counts:
    print(word, counts[word])
`)}
<p>That works on a sentence. Now think of handing it a whole novel. There are commas stuck to the words, so “times,” and “times” are counted separately. “It” with a capital isn’t “it”. The list comes out in no useful order and it’s thousands of lines long. If the file isn’t there, Python prints six lines of red text about it. And if somebody asks you whether it’s right, you’d have to say that it looks right.</p>
<p>Everything between this and a program you’d put your name on is what the module is about. It has thirty-odd pages, and at the end of them you type this and get a chart:</p>
<pre>
$ python3 tally.py -n 3 -w 24 book.txt
the ######################## 1631
and ############ 845
 to ########## 721
</pre>
<p>If you didn’t follow the program in the box, that’s all right. We’re going to take it apart word by word. The first thing to settle is what happens when you press Run.</p>

<h3>2. What Run does</h3>
<p>Your program is a text file. You could run <code>peek</code> on it and you’d see letters, the same as in a shopping list. The processor can’t do anything with that. It understands numbers that stand for very small steps, “put these two together”, “go back to that place”, and nothing else.</p>
<p>So somebody has to translate, and there are two ways to go about it. A C program is translated all at once, before it runs. The program that does this is a <b>compiler</b>, and it leaves you with a second file full of machine code:</p>
<pre>
make hello      translates hello.c
./hello         runs the result
</pre>
<p>Python translates while it goes. You start <code>python3</code>, it reads your file, and carries out what it says. That’s an <b>interpreter</b>.</p>
<p>It’s like a book in a foreign language. You can have it translated and printed, which takes a while and then reads quickly, and if you change a sentence you print it again. Or you sit beside somebody who reads it to you and translates as he goes. You can start right away, and it’s slower every time.</p>
<p>In truth Python cheats a little. It first turns your file into simple steps of its own and then carries those out, and you can ask to see them:</p>
${run('One line of work. How many steps do you think it takes?', `
import dis

def double(x):
    return x * 2

dis.dis(double)
print(double(21))
`)}
<p>You don’t need to learn what they’re called. Just notice that one line of yours is several steps for the machine, because a few modules from now, when two things happen at the same moment, it’ll matter that something can get in between them.</p>
${more(`${a('https://godbolt.org/', 'Compiler Explorer')} shows you the machine code for a piece of C while you type it.`)}

<h3>3. Reading the red text</h3>
<p>Sooner than you’d like, you press Run and it doesn’t. Let’s get that over with. This program is supposed to work out how long the words in a text are on average.</p>
${run('It will stop. Which line will it blame?', `
def average_length(words):
    total = 0
    for w in words:
        total = total + len(w)
    return total / len(words)

words = ['best', 'of', 'times']
print(average_length(words))
print(average_length([]))
`)}
<p>Most people see a block of red and look away. Read it, from the bottom up. The last line says what happened: <code>ZeroDivisionError</code>. It divided by zero. The lines above say where. It was in line 5, inside <code>average_length</code>, and line 9 had called it.</p>
<p>So the message points at line 5. But is line 5 wrong? It says: divide the total by the number of words, and that’s what an average is. What happened is that somebody asked for the average length of no words at all, and nobody had ever decided what the answer to that should be. It could be zero. It could be a message, “this file is empty”. Python can’t know which. You’d have to ask the person who wants the program, and very often that’s the most useful thing an error does. It shows you a question that you forgot to ask.</p>
<p>And did you see where the number 3.666 went? It was printed, above the red. Everything before the mistake had already been done. If those lines had been sending letters, some of them would be in the mail.</p>

<h3>4. Three ways to be wrong</h3>
<p>That error came while the program was running. There are two other kinds, and they behave quite differently.</p>
<p>If you forget a bracket or a colon, nothing runs at all. Python can’t make sense of the text and tells you the line where it gave up. That’s a <b>syntax error</b>. The place it names is often one line too late, because a missing bracket only becomes noticeable on the next line. They’re annoying and they’re harmless.</p>
<p>The one from the last page is a <b>run-time error</b>. It only happens when somebody comes along with an empty list, and that could be a year from now.</p>
<p>And then there’s this:</p>
${run('No red text this time. What’s the matter with it?', `
def average_length(words):
    total = 0
    for w in words:
        total = len(w)
    return total / len(words)

words = ['best', 'of', 'times']
print(average_length(words))
`)}
<p>It prints 1.666 and stops, perfectly satisfied. Line 4 throws the old total away and should have added to it. The answer is wrong and nothing on the screen says so. This is a <b>logic error</b>, and it’s the only one of the three that costs real money.</p>
<p>How would you notice? Four letters, two letters, five letters, that’s eleven, divided by three is 3.67. You’d have to have worked it out yourself. So before you trust a program, do one small case with a pencil. It takes a minute, and there’s no substitute for it.</p>

<h3>5. Names for values</h3>
<p>To find a mistake like that by reading, you need to be able to follow a program in your head. That starts with the equals sign, which is badly named, because it doesn’t say that two things are equal.</p>
<pre>
count = 0
count = count + 1
</pre>
<p>Your math teacher would have crossed out the second line. Read it from right to left. First work out the right side: count is 0, so it’s 0 + 1, which is 1. Then stick the name <code>count</code> on the result. A <b>variable</b> is that, a name stuck to a value, and you can peel it off and stick it to another one. When you want to ask whether two things are equal, you write two signs, <code>==</code>.</p>
<p>Here are five lines. Take paper, make a column each for a, b and c, and go through them one at a time. Write down a value only when a line changes it. Then press Run.</p>
${run('What are a, b and c at the end?', `
a = 3
b = a
a = a + 4
c = a * b
b = c - a
print(a, b, c)
`)}
<details><summary>If you got something else</summary><p>Look at line 3. When a becomes 7, b stays 3. It was given the value that a had at that moment, and there’s no string between them. So c is 7 · 3 = 21 and the last b is 21 − 7 = 14.</p></details>
<p>This is called tracing, and it’s dull, and it’s how good programmers read code that they don’t understand. On the whiteboard in an interview they’ll watch whether you do it.</p>
${more(`${a('https://pythontutor.com/visualize.html', 'Python Tutor')} draws the columns for you, for any program you paste in. In the next module you’ll build one yourself.`)}

<h3>6. What kind of thing is it?</h3>
<p>In S1 the character 7 and the number 7 turned out to be two different things. Python keeps track of that. Each value has a <b>type</b>, and the type decides what you can do with it.</p>
<div class="scroll"><table class="tb"><thead><tr><th>type</th><th>what for</th><th>for example</th></tr></thead><tbody><tr><td><code>int</code></td><td>whole numbers</td><td>1631</td></tr><tr><td><code>float</code></td><td>numbers with a point</td><td>3.67</td></tr><tr><td><code>str</code></td><td>text; it’s short for “string”, as in a string of characters</td><td>'times'</td></tr><tr><td><code>bool</code></td><td>yes or no</td><td>True</td></tr></tbody></table></div>
${run('One of these lines stops the program. Which?', `
print(7 / 2, 7 // 2, 7 % 2)
print('ha' * 3)
print(int('24') + 1)
print('24' + 1)
`)}
<p>The last one. Python won’t guess whether you meant 25 or 241, and it’s right not to. JavaScript does guess. It gives you 241, without a word, and you find out on somebody’s invoice.</p>
<p>When a person types <code>-w 24</code> after your program’s name, that 24 is text. Everything from outside is text, from the command line, from a form, from a file. So convert it once, right where it comes in, and refuse it there if it isn’t a number. After that you can stop wondering.</p>
<p>In C you have to write the type in front, <code>int width = 24;</code>, and the compiler then checks every use before the program ever runs. In Python the mistake waits until somebody gets to that line. That’s a real difference, and people argue about which is better. Dropbox began with plain Python, and a few years later went back and wrote types into four million lines of it.</p>

<h3>7. Numbers that run out</h3>
<p>At the end of <code>tally</code> there’ll be a count beside each word. In S1 a byte went from 255 to 0. Could that happen to a count?</p>
<p>In Python it can’t, since its whole numbers grow for as long as there’s memory. In most other languages an ordinary whole number has 32 bits, and half of the patterns are used for negative numbers, so the largest is 2,147,483,647. That’s a lot of words. It isn’t a lot of milliseconds.</p>
<p>Here is the airplane that I promised you. The Boeing 787 has units that control its generators, and each has a counter in it that ticks a hundred times a second, or so it appears from the arithmetic:</p>
${run('In how many days does it run out?', `
largest = 2147483647
seconds = largest / 100
days = seconds / 60 / 60 / 24
print(days)
`)}
<p>If all of them had been switched on together and then left on for 248 days, they’d have run over at the same moment and gone into a safe mode, and the plane would have had no electric power. Nobody was hurt. The maker found it in its own lab, and for a while the official remedy was the one your aunt uses on her television.</p>
<p>There’s another date like this in the calendar. A great many machines keep the time as the number of seconds since New Year 1970. In 32 bits, the last one is on 19 January 2038, at 3:14 in the morning and seven seconds. A second later it’s 1901.</p>
<p>So the thing to ask, whenever a number gets a fixed place, in a database column or a file or a message, is how large it can get, and what happens then.</p>

<h3>8. The missing cent</h3>
<p>Numbers with a point have a different weakness, and it’ll bite you sooner.</p>
${run('Is the first line True?', `
print(0.1 + 0.2 == 0.3)
print(0.1 + 0.2)
print(int(4.35 * 100))
`)}
<p>Try to write one third as a decimal number: 0.3333, and you never get to the end. In binary the same thing happens with one tenth. The machine has 64 bits for it and stores the nearest number that fits, which is a tiny bit off. Add a few of those and the error becomes visible. The last line is a price, $4.35. Times a hundred it comes to 434.99999999999994, <code>int</code> cuts off everything after the point, and a cent is gone.</p>
<p>One cent. On a million orders that’s ten thousand dollars, and an accountant will find it. That’s why money is kept as a whole number of cents, always, and turned into dollars only when it’s shown to somebody. In the lab you’ll write the function that reads “4.35” and gets 435, without ever touching a float.</p>
<p>And don’t compare two floats with <code>==</code>. Ask whether they’re close.</p>
${more(`${a('https://0.30000000000000004.com/', '0.30000000000000004.com')} has the same sum in dozens of languages. ${a('https://docs.python.org/3/tutorial/floatingpoint.html', 'Python’s chapter about it')} is short.`)}

<h3>9. The first yes wins</h3>
<p>Now decisions. A teacher wants to turn points into a word: 80 and up is “good”, 50 and up is “pass”, anything less is “fail”.</p>
${run('What does somebody with 90 points get?', `
def grade(points):
    if points >= 50:
        return 'pass'
    elif points >= 80:
        return 'good'
    else:
        return 'fail'

for p in [49, 50, 79, 80, 90]:
    print(p, grade(p))
`)}
<p>Nobody gets “good”, ever. Python goes down the questions in order and stops at the first one that’s true, and 90 is at least 50. The second question only gets asked about people for whom it’s false. Swap the two and it’s fixed.</p>
<p>The program is a small one, so you can see it. In a real one there are eleven questions, written by four people over three years, and one of them can never be reached.</p>
<p>Look at the numbers I tried it with: 49 and 50, 79 and 80. That’s on purpose. When this kind of thing goes wrong it goes wrong at the edge, because somebody wrote <code>&gt;</code> and meant <code>&gt;=</code>. Testing with 20 and 65 and 95 would have told you nothing.</p>

<h3>10. And, or</h3>
<p>You can join questions together. Say you want the words in which at least half of the letters are vowels:</p>
<pre>
if len(w) &gt; 0 and vowels / len(w) &gt;= 0.5:
</pre>
<p>What about a word with no letters? You’d expect the division by zero that you’ve already met. It doesn’t come. Python looks at the left side first, sees that <code>len(w) &gt; 0</code> is false, and knows that the whole thing is false whatever is on the right. So it doesn’t look.</p>
${run('Which of the two lines stops the program?', `
n = 0
print(n > 0 and 10 / n > 1)
print(10 / n > 1 and n > 0)
`)}
<p>Same questions, other order. The first is safe and the second isn’t. This is called <b>short-circuit</b> evaluation, and people rely on it all the time, mostly in the form “if there is a user, and that user is an administrator”. If you ever tidy up a line like that and turn it round, you’ve made a bug.</p>
${more(`${a('#res-F2a', 'F2a')} is about conditions that have grown out of hand, and how to make them shorter without changing what they mean.`)}

<h3>11. Again</h3>
<p>Counting words means doing the same small thing a hundred thousand times. There are two ways to say “again” in Python. The first is <code>while</code>, and you’ve met it:</p>
<pre>
i = 0
while i &lt; 3:
    print('beep')
    i = i + 1
</pre>
<p>It has three parts, and you can forget any of them. Something at the start, a question, and a step that brings you closer to the end. Leave out the last line and it beeps until you pull the plug. (In a terminal, hold Control and press C.)</p>
<p>When you know what you want to go through, <code>for</code> does all three for you. <code>for i in range(3)</code> gives you 0, 1 and 2. People complain that it stops before the 3. It’s so that <code>range(3)</code> gives you three things, and so that <code>range(len(words))</code> gives you exactly the places in the list, which begin at 0.</p>
<p>You can put a loop inside a loop. The inner one runs all the way through each time the outer one takes a step, and that’s how you get a chart:</p>
${run('How many # signs altogether?', `
counts = [4, 2, 1]
for n in counts:
    line = ''
    for i in range(n):
        line = line + '#'
    print(line)
`)}
<p>There’s <code>tally</code>’s output already, or the beginning of it. Python also lets you write <code>'#' * n</code>, and from now on you may.</p>

<h3>12. Until the answer is good</h3>
<p>A person is asked for a number and types “dog”. What now? You ask again. And then they type −1.</p>
<p>The first idea is an “if”: if the answer is bad, ask once more. But the second answer can be bad too, and so can the ninth. It has to be a loop, and it’s an odd one, because you can’t say beforehand how often it’ll run.</p>
${run('How many of the four answers does it use?', `
answers = ['-1', 'dog', '3', '5']

def ask():   # not a real keyboard
    return answers.pop(0)

while True:
    text = ask()
    if text.isdigit() and int(text) > 0:
        break
    print('no use to me:', text)
print('thank you:', int(text))
`)}
<p><code>while True</code> means “forever”, and <code>break</code> is the way out. When you come across a loop like that in somebody’s code, look for the way out first, and ask yourself whether it’s always reached. Here it depends on the person at the keyboard. A person gives up after a while. If it’s another computer that keeps answering “dog”, this runs until morning, so put a limit on it. In the lab, the function gets a number of tries, and after that it says None.</p>

<h3>13. Printing and giving back</h3>
<p>A <b>function</b> is a piece of program with a name. You’ve written a dozen of them by now. There’s one thing about them that trips up nearly everybody in the first month, and it’s this:</p>
${run('What will the third line say?', `
def show_sum(a, b):
    print(a + b)

def give_sum(a, b):
    return a + b

x = show_sum(2, 3)
y = give_sum(2, 3)
print(x)
print(y)
`)}
<p>The first 5 comes from inside <code>show_sum</code>. Then x is printed, and it’s <code>None</code>, which is Python’s word for nothing. <code>show_sum</code> told the <i>screen</i>. It didn’t tell you. <code>give_sum</code> handed the 5 back, quietly, and y has it.</p>
<p>If you call somebody and ask for the time, you want them to say it into the phone. Writing it on their own wall doesn’t help you.</p>
<p>So let your functions give things back, and do the printing in one place, at the very end. It sounds like a matter of taste. It isn’t quite. A function that gives something back can be used in a sum, sent over a network, or checked by a test. One that prints can only be looked at. Whatever a function does besides giving something back, printing, writing a file, changing a list, is called a <b>side effect</b>, and when people say a program is hard to test they usually mean that it’s full of them.</p>

<h3>14. What happens in the function</h3>
<p>One more, and you’ve got functions.</p>
${run('What are the two numbers?', `
def add_one(n):
    n = n + 1
    return n

n = 5
add_one(n)
print(n)
n = add_one(n)
print(n)
`)}
<p>There are two n’s. The one inside the function was made when the function started and thrown away when it finished, and the n outside never heard about it. Where a name can be seen is called its <b>scope</b>. It’s the reason that ten people can work on one program without calling each other up to ask whether anybody’s already using the name <code>total</code>.</p>
<p>Line 6 does add one. It works out 6, and then nobody takes the 6. Line 8 takes it.</p>
<p>Here’s what a call is, step by step. The values in the brackets are worked out. The function gets a clean sheet and writes its own names on it. It runs until it meets a <code>return</code>. The sheet is thrown away, and the result stands where the call stood, as though you had typed it there. You can check any program in this module with those four sentences and a pencil, and that’s what the next two pages ask you to do.</p>

<h3>15. A test is a program too</h3>
<p>You found those six by reading, and by trying inputs that you suspected. You could write the inputs down. Then you’d have them next week, when somebody has changed something.</p>
${run('One of the three fails. Is the program wrong, or the test?', `
import unittest

def longest(words):
    best = ''
    for w in words:
        if len(w) > len(best):
            best = w
    return best

class Longest(unittest.TestCase):
    def test_one(self):
        self.assertEqual(
            longest(['of']), 'of')
    def test_none(self):
        self.assertEqual(longest([]), '')
    def test_tie(self):
        two = ['best', 'time']
        self.assertEqual(
            longest(two), 'time')

unittest.main(exit=False)
`)}
<p>A <b>test</b> calls your function with something and compares the answer to one that you worked out yourself. If they agree, it’s silent.</p>
<p>The third one failed. “best” and “time” both have four letters, the program gives the first, and the test wanted the last. Which is right? Go back to whoever asked for the longest word, and they’ll say “huh”. Nobody had thought about it. The test found a hole in what was asked for, before anybody had built something on top of it. Make a decision, write it down, and let the program and the test both follow it.</p>
<p>That’s also the best argument for writing the tests <i>first</i>. While you write them you have to decide all these things, and you haven’t yet fallen in love with the code. On the next page you’ll do that once, properly.</p>

<h3>16. A second name for the same list</h3>
<p>The first part of the lab was about single values. A book is a lot of values, so now we need something to keep them in. A <b>list</b> keeps things in order. The first is number 0, so the last of n things is number n − 1, and if you ask for number n you get an error. (It’s the fence again.)</p>
<p>Lists have a habit that you have to know about.</p>
${run('What’s in a at the end?', `
a = ['it', 'was']
b = a
b.append('the')
print(a)
`)}
<p>You changed b, and a changed. With numbers, a few pages ago, that didn’t happen. So what’s different?</p>
<p><code>b = a</code> never copies anything. It puts a second name on the same thing. With numbers you don’t notice, because you can’t change a 3. You can only peel the name off and stick it to a 7. A list you <i>can</i> change, and when you do, everybody who has a name for it sees the change. It’s one house with two addresses. Paint the door and it’s painted, whichever street you come from.</p>
<p>If you want a house of your own, say so: <code>b = a.copy()</code>. And remember that handing a list to a function gives it a second name too. If the function sorts it, yours is sorted.</p>
<p>In every Python interview somebody asks about this, and now you can draw them the two arrows.</p>

<h3>17. Finding the words</h3>
<p>Strings are the opposite. You can’t change one, ever.</p>
${run('What does it print?', `
word = 'Times,'
word.lower()
print(word)
word = word.lower()
print(word)
`)}
<p>Line 2 makes a new string, all small letters, and then nobody picks it up. It’s the same mistake as calling <code>add_one</code> and leaving the 6 on the table. Every beginner makes it, and it gives no error.</p>
<p>The comma is still there. How do you get rid of it? You could remove commas, and then periods, and then you’d meet a semicolon, a quotation mark, a dash. The list never ends. Turn it round: say what a word <i>is</i>. It’s a run of letters. So go along the text one character at a time and collect letters, and when something comes that isn’t a letter, the word is finished.</p>
${run('One word is missing from the output. Which one, and why?', `
text = 'It was the best of times'
words = []
word = ''
for c in text.lower():
    if c.isalpha():
        word = word + c
    elif word:
        words.append(word)
        word = ''
print(words)
`)}
<p>“times” is missing. A word gets put into the list when the space after it arrives, and after the last word no space arrives. It’s the last fence post. Two lines after the loop repair it. In the lab the apostrophe makes it harder: “don’t” should stay one word, and in “the dogs’ dinner” it should not be part of anything.</p>

<h3>18. Looking it up by name</h3>
<p>Now you’ve got the words, a hundred thousand of them, and you want a count for each. The obvious way is to take the first word and go through all of them counting, then take the second and go through all of them again. That’s a hundred thousand times a hundred thousand steps, ten billion, and you’d be waiting for minutes. That’s one book. For a library you’d be waiting for years.</p>
<p>What did you do with the pencil? You kept a list on the side. For each word, you found its line on the list and added a mark. That takes one trip through the book, provided that you can find the line quickly. A <b>dictionary</b> does it for you. You give it a word and it gives you what you stored under it, and it takes about as long with ten entries as with ten million.</p>
${run('How often was “it” there?', `
words = ['it', 'was', 'the', 'best',
         'it', 'was', 'the', 'worst']
counts = {}
for w in words:
    if w not in counts:
        counts[w] = 0
    counts[w] = counts[w] + 1

print(counts)
print(counts['it'])
`)}
<p>That’s the program from the very first page, with one line written out longer. How can it be so quick without being sorted? It turns the word into a number and uses the number as the place to look, the way a coat check gives you a ticket and doesn’t need to know what your coat looks like. You’ll build one in F3.</p>
<p>If you take one habit away from this module into an interview, take this. When a solution goes through everything again and again, stop and ask: what is it that I keep looking for? Put that in a dictionary.</p>

<h3>19. Out of a file, one line at a time</h3>
<p>A text file is one long row of characters. The lines that you see are made by a character of their own, the newline, number 10. You saw it at the end of rows in <code>peek</code>, as <code>0a</code>.</p>
${run('What is the strip() for? Take it out and look.', `
f = open('book.txt', 'w')
f.write('It was the best of times,\\n')
f.write('it was the worst of times\\n')
f.close()

with open('book.txt',
          encoding='utf-8') as f:
    for line in f:
        print('[' + line.strip() + ']')
`)}
<p>Each line comes with its newline still attached, and <code>strip</code> takes it off. Going through the file this way, there’s never more than one line in memory, so it works for a book and it works for a file that’s bigger than your computer’s memory.</p>
<p>The <code>with</code> closes the file when the indented part is over, even if something in there goes wrong. And <code>encoding='utf-8'</code> says how the bytes are to be read. Leave it out and Python uses whatever your system prefers. On your Mac that’s UTF-8. On your colleague’s old Windows machine it may not be, and every é in the book turns into two strange characters. You know from S1 what he’ll be looking at.</p>
<p>That’s all the pieces. The second part of the lab puts them together: count, find the words, take the most frequent, draw the bars.</p>

<h3>20. Good manners for a command</h3>
<p>You now have functions that do the work. Around them goes a thin layer that deals with the outside world, and it has some manners to observe, because on the command line programs talk to each other.</p>
<p>What you type after the name comes in as a list of words, <code>sys.argv</code>. The result goes to <b>standard output</b>. Messages about problems go somewhere else, to <b>standard error</b>. On your screen you see both and can’t tell them apart. But when somebody writes <code>tally book.txt &gt; chart.txt</code>, the chart goes into the file and the complaint still shows up on the screen, where a person can read it. And when it’s finished, a program hands back a number, its <b>exit status</b>. Zero means it went well. Anything else means it didn’t.</p>
${run('What’s the exit status here? And with an empty list?', `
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
    status = main(['best', 'of', 'times'])
    print('status', status)
`)}
<p>The last three lines are the odd ones that I put off explaining in S1. Python sets <code>__name__</code> to <code>'__main__'</code> in the file that you started. If a test <i>imports</i> the file to get at <code>longest</code>, the name is something else, and nothing runs by itself. In a real tool the list would be <code>sys.argv[1:]</code>, and the last line <code>sys.exit(status)</code>.</p>
<p>See how <code>longest</code> knows nothing about any of this? It takes words and gives back a word. You can test it without a file, a screen or a keyboard. Keep the outside in one small function and everything else stays easy to test.</p>
${more(`${a('https://clig.dev/', 'the Command Line Interface Guidelines')} are a pleasant read about how a good tool behaves. ${a('#res-F1', 'F1')} shows what the shell does with the exit status.`)}

<h3>21. For whoever comes next</h3>
<p>CS50 marks every program three times. Is it correct? Is it well designed? The third is style: can somebody else read it?</p>
<p>Somebody else is mostly you, in half a year. Here are two versions of the same thing.</p>
<pre>
def f(x, y):
    r = []
    for i in x:
        if len(i) &gt;= y: r.append(i)
    return r

def long_words(words, min_length):
    result = []
    for word in words:
        if len(word) &gt;= min_length:
            result.append(word)
    return result
</pre>
<p>Python doesn’t care. You could put the second one in front of someone who’s never seen a program and she’d have a fair idea of what it does. A function does something, so give it a verb or say what it gives you. A list has several things in it, so its name is a plural, and then <code>for word in words</code> reads like English.</p>
<p>Comments are for what the code can’t say. <code># add one to i</code> above <code>i = i + 1</code> is noise. <code># the books have a license at the end, and it isn’t part of the story</code> saves somebody an afternoon.</p>
${more(`${a('https://peps.python.org/pep-0008/', 'PEP 8')} is how most people lay out Python. ${a('https://google.github.io/eng-practices/review/', 'How Google reviews code')} tells you what an experienced reader looks for.`)}

<h3>22. Saying it out loud</h3>
<p>Aloud first, then open the box. How it works, an example, what it costs, when it doesn’t work.</p>
${ask('What’s the difference between a = b and a copy?', 'Assignment gives the same object a second name. For numbers and strings you’d never notice, since they can’t be changed. For a list you do: if I append through one name, I see it through the other, and that includes a list I hand to a function. If I want them separate I make a copy. A plain copy only copies the outer list. If there are lists inside, both copies still share those, and I’d need a deep copy.', 'What happens with a default argument like cart=[]? (It’s made once, when the function is defined, and every call shares it. That was program 5.)')}
${ask('Find the ten most frequent words in a book.', 'I go through the words once and count them in a dictionary, which is about n steps for n words. Then I need the ten largest counts. Sorting the different words is fine for a book, it’s maybe ten thousand of them. If there were a hundred million different ones, I’d keep only the best ten in a small heap while I go through. Before I start I’d ask what counts as a word: capitals, apostrophes, numbers.', 'And for 100 GB of text? (Read it line by line; only the counts have to be in memory. If they don’t fit, split the words over several machines by their hash, so that each word is always counted in the same place.)')}
${ask('How would you store prices?', 'As a whole number of the smallest unit, so cents, together with the currency. Not as a float: a tenth has no exact form in binary, so 4.35 times 100 comes out just under 435, and cutting it off loses a cent. I convert the text once, where it comes in, and format it once, where it goes out.', 'What about splitting $10 three ways? (Somebody gets the extra cent, and you have to decide who. The three parts must add up to ten again.)')}
${ask('A counter will be read by a million devices. How large should it be?', 'I estimate how fast it grows and how long it has to last. At a hundred ticks a second, 32 bits with a sign last 248 days. With 64 bits it’s billions of years, for four bytes more. So I take 64, unless the messages have to be tiny, and then I write down what everyone does when it wraps round.', 'How would you change it on devices that are already out there?')}`,

project: { name: 'tally', goal: 'A command that counts the words of a book and draws the most frequent ones.', stages: [
 ['l11', 'the chart first', `<p>Start at the end, with the thing people will look at. Make a new folder, <code>tally</code>, and in it a file that draws bars for three words and three counts that you typed in yourself.</p>${run('The longest bar gets 20 signs. How long will the bar for 5 be?', `
words = ['the', 'and', 'to']
counts = [10, 5, 4]
width = 20
for i in range(3):
    n = counts[i] * width // counts[0]
    print(words[i], '#' * n, counts[i])
`)}<p>A count of 1,631 can’t be 1,631 signs wide, so the largest gets the full width and the others get their share of it. The bars don’t start in the same column yet, because the words have different lengths. <code>word.rjust(8)</code> puts spaces on the left until it’s eight wide. How wide should it be if you don’t know the words beforehand?</p>`, ['All the bars begin in the same column.', 'It still works when I change the three words and counts.']],
 ['S2-7', 'a whole book', `<p>Get a book as plain text from ${a('https://www.gutenberg.org/', 'Project Gutenberg')} and put your functions from the lab together: read it, find the words, count, draw.</p><p>Then look at the chart as though somebody else had made it. Gutenberg puts a license at the end of every book, and it has the word “Gutenberg” in it a few dozen times. Is there an “s” all by itself? A “chapter”? Decide what should happen to them, or at least know where they come from.</p>`, ['It draws the chart of a whole book.', 'I found one thing in the result that surprised me, and I know where it comes from.']],
 ['S2-8', 'somebody who hasn’t read the manual', '<p>Type what a stranger would type. No file name. A name that doesn’t exist. <code>-n abc</code>. An empty file. A photo.</p><p>Make a table with three columns: what you typed, what happened, what should have happened. If the answer to any of them is a page of red text, that’s your bug and not theirs. A good message says what’s wrong and what to do about it, in one line.</p>', ['I have a table with five wrong uses and the message for each.', 'Each message says what to do.']]] },

tasks: {
'S2-1': { title: 'Be the computer', task: 'Twelve little programs. Say what each one prints without running it. It’s the four sentences from the last page and a pencil: make a column for each name, and change it only when a line does.</p><p>If you’ve programmed for years you’ll be tempted to do this in your head. Do the first one like that and check it. Then get the pencil.',
  hints: ['A column for each variable, and a row for each line as it’s carried out.', 'For the one with 16 bits: how many different values are there, and how many of them make a second?'],
  done: ['I wrote all the answers down before I checked any.', 'For each one I got wrong, I wrote down what I had believed and what’s true.'] },
'S2-2': { title: 'Six programs that are wrong', task: 'Each of these runs, and each has one mistake in it. They all look fine on the example at the bottom, which is how mistakes get into real programs. Read each one, write down what you think is the matter, and find an input that shows it. Only then change something.', teach: ['The largest number in a list.', 'Is there an even number?', 'Throw out the empty lines.', 'How many pages do you need for n items, with ten on a page?', 'Shopping lists.', 'Ten percent off, from a hundred dollars up.'].map((t, i) => `<p><b>${i + 1}. ${t}</b></p>${old[i]}`).join(''),
  hints: ['1: which lists have nothing above 0 in them?', '2: how many numbers does it look at before it answers?', '3: try two empty lines next to each other.', '4: try 0, 10 and 11, and then look for one formula that’s right for all of them.', '5: call it twice, with two different customers.', '6: there are two things here. One is at the border. The other is what kind of number comes out.'],
  done: ['For each program I had an input that gives a wrong answer before I changed anything.', 'I tried each repaired one with the smallest input, and at the border.', 'I can say for each which of the three kinds of mistake it is.'] },
'S2-3': { title: 'Ten tests for a function that isn’t there', task: 'You’re going to write <code>cents</code>, which turns “12.34” into 1234. But first come ten tests for it.', teach: `
<p>These are the rules. There may be spaces around the amount. There’s at least one digit before the point. The point can be missing, so “12” is 1200. After a point there are one or two digits, so “12.3” is 1230. Anything else raises a <code>ValueError</code>. And no floats, for the reason you know.</p>
<p>For each rule, write one text that keeps it and one that breaks it. That gets you to ten quickly. Run them, and watch them all fail. Then write the function until they don’t.</p>
${run('How many tests does it take before you believe it?', `
import unittest

def cents(text):
    ...   # yours

class Cents(unittest.TestCase):
    def test_plain(self):
        self.assertEqual(
            cents('12.34'), 1234)
    def test_letters(self):
        with self.assertRaises(ValueError):
            cents('abc')
    # yours: at least eight more

unittest.main(exit=False)
`)}
<p>When they’re green, do something that feels wrong: break the function on purpose. Change a 2 to a 1. If no test complains, there’s a test missing. (What you type in this box isn’t saved, so keep it in a file of your own.)</p>`,
  hints: ['int() is more generous than you’d think. Try int("1_000") and int(" 5 ").', 'Cut the text at the point first. What does partition(".") give you when there’s no point?'],
  done: ['I had ten tests before I had the function, and each one says which rule it checks.', 'I broke the function three times on purpose, and each time a test noticed.', 'I know what it does with “1,50”, “-1”, “5.”, “.5” and nothing at all, and that’s what the rules say.'] },
'S2-6': { title: 'Lab, part 1: four short ones with traps', task: 'You’ve just written one of these, so three are left. <code>store</code> says what’s left of a number when you force it into so many bits: 300 into eight gives 44. <code>days_in_month</code> has to know about leap years, and the rule is stranger than most people think. <code>ask_until</code> is the loop with the dog in it, with a limit.</p><p>Paste your <code>cents</code> in first. The checker throws a few hundred texts at it. If it finds one that you hadn’t thought of, add it to your tests before you repair anything.',
  hints: ['store: what does the leftover of a division by 256 do to 256? To 257? To −1?', 'days_in_month: 1900 was not a leap year and 2000 was. Try 2023 and 2024 as well.', 'ask_until: how often should it ask if tries is 0?'],
  done: ['4 of 4 for part 1.', 'I can explain why 200 turns into −56 when it’s stored in 8 bits with a sign.', 'I wrote down what the checker found that my own tests had missed, or that there was nothing.'] },
'S2-7': { title: 'Lab, part 2: the inside of tally', task: 'Count the lines, words and bytes of a text. Find the words. Take the most frequent ones. Draw the bars. These four functions are the whole inside of your tool, and none of them opens a file or prints anything.</p><p>Do “to be or not to be” on paper first. How many lines is that? It’s one, you’d say. The Unix command <code>wc</code> says 0 if there’s no newline at the end, because it counts newlines. The checker wants what <code>wc</code> says. You can try it: <code>printf "to be" | wc</code>.',
  hints: ['words: collect letters until something comes that isn’t one. What has to happen after the last character?', 'top: you want the large counts first and the alphabet for ties. Sort by a pair, and think about a minus sign.', 'bars: what does count * width // largest give for a 1 when the largest is a thousand?'],
  done: ['4 of 4 for part 2.', 'I can say why counting takes about n steps, and where the sorting comes in.', 'I can say what my program does with an apostrophe at the start, in the middle and at the end of a word.'] },
'S2-8': { title: 'Lab, part 3: the outside of tally', task: 'Now the thin layer around it. <code>options</code> reads what was typed: <code>-n 5 -w 30 book.txt</code>. <code>tally</code> does the job from beginning to end, and says so politely if a file isn’t there.</p><p>You’ll see that <code>tally</code> gets handed its input and output and a function for reading files. It never touches the real ones. That’s how the checker can test it here, in a web page, where there are no files.</p><p>When it’s green, save it on your computer and use it:', teach: `<pre>
echo "to be or not to be" |
  python3 firstlab.py -n 2
python3 firstlab.py nofile
echo $?
</pre>
<p><code>$?</code> is the exit status of the last command. You should see a 1.</p>`,
  hints: ['options: an option takes the next word with it, so go through them with a counter and not with for.', 'One of three files is missing. What should happen to the other two?', 'If the call was wrong, nothing at all should be read. So what has to be finished before you open the first file?'],
  done: ['4 of 4 for part 3, and all three parts pass ten times in a row.', 'I used it in a terminal with a file, with a pipe, with a file that isn’t there, and with a wrong option.', 'I can explain why messages go to standard error.'] },
'S2-4': { title: 'For your GitHub: tally, from an empty file', task: 'You have a working tool from the lab. Now close it, open an empty file, and write it again.', teach: `
<p>That sounds like a punishment. It’s the quickest way to find out which parts you understood and which parts you got to work. When you’re stuck, look at the page and not at your old code.</p>
<p>It should do this:</p>
<pre>
tally.py [-n COUNT] [-w WIDTH] [FILE ...]
</pre>
<p>Without options it shows ten words, and the longest bar has forty signs. Several files are counted together. Without a file it reads what’s piped into it. Capitals don’t matter, and words with the same count come in alphabetical order. If a file can’t be read, it says so on standard error, counts the others, and ends with 1. If the call was wrong, it says so and ends with 2.</p>
<p>Some things aren’t in the rules, because they’re for you to decide. Is “well-known” one word or two? What about 1984? Put your answer in the README.</p>
<p>Build it in this order, with a commit for each: finding the words, counting, the most frequent, the chart, and then <code>main</code>. Your tests go into <code>test_tally.py</code>. And then let GitHub run them for you. Put this into <code>.github/workflows/tests.yml</code>:</p>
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
<p>Each time you push, GitHub starts up an empty computer, fetches your code, runs the tests, and puts a green or red mark beside the commit. It’s called <b>continuous integration</b>. For somebody deciding whether to interview you, that green mark says more than a paragraph about how much you care about quality.</p>
${more(`${a('https://docs.github.com/en/actions/tutorials/build-and-test-code/python', 'GitHub’s guide to testing Python')} has the current version numbers.`)}`,
  hints: ['Sort by a pair, with the count negative.', 'What should the bar look like if the largest count is 5,000 and this one is 3?', 'To test main, hand it a list. You don’t need a terminal.'],
  done: ['It works on a whole book, and with a pipe.', 'There are at least 15 tests, among them an empty file, a tie, a missing file and a wrong option. They run on GitHub, and they’re green.', 'The README says what a word is, and shows real output from a book that it names.', 'Somebody else used it on their own computer with nothing but the README, and I changed what they stumbled over.', 'I can explain each decision, and what I’d do for 100 GB of text.'] },
'S2-5': { title: 'Show somebody your tool', task: 'Record five minutes. Share your screen, run <code>tally</code> on a book, open the code, and explain it the way you would to somebody who might hire you. What goes in, what comes out, which part does what, and one thing that you decided and could have done differently.</p><p>Then ask yourself the three nastiest questions you can think of, and answer them on tape as well.',
  hints: ['For 100 GB: what has to stay in memory the whole time, and what only for a moment?', 'If ten machines each count a part, what do they have to tell each other at the end?'],
  done: ['I recorded it twice, and noted what I changed.'] }
}
});
}
