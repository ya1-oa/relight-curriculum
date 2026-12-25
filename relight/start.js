// S1, the beginning: information, algorithms and breaking a problem into parts. After CS50's lecture 0 (Harvard, fall
// 2025) and the Karel reader of Stanford's Code in Place. UTF-8 after RFC 3629, section 3.
{
const P = window.RESPLAN, R = window.RES;
P.refs.cs50 = { id: 'cs50', title: 'CS50 · Introduction to Computer Science (Harvard, David J. Malan)', url: 'https://cs50.harvard.edu/x/', kind: 'Course', assignment: 'S1 follows lecture 0 and S2 follows lecture 1, both from fall 2025 and read in full as transcripts. Lectures 2 to 10 and the written notes are linked, but have not been read for this course yet.' };
P.refs.karel = { id: 'karel', title: 'Karel the Robot learns Python (Stanford, Code in Place)', url: 'https://compedu.stanford.edu/karel-reader/docs/python/en/chapter1.html', kind: 'Book', assignment: 'Read in full for S1: chapters 1 to 9. The robot in startlab follows it, with Python methods instead of Karel’s own commands.' };
P.refs.pyreader = { id: 'pyreader', title: 'Python Reader (Stanford, Code in Place 2020)', url: 'https://codeinplace2020.github.io/pythonreader/en/functions/', kind: 'Book', assignment: 'Read in full for S2, except for a few lines that are missing from the web pages: intro, style, interpreter, variables, math, print, input, if, booleans, while, for, functions, lists, files, strings and dictionaries.' };
P.refs.rfc3629 = { id: 'rfc3629', title: 'RFC 3629 · UTF-8, a transformation format of ISO 10646', url: 'https://www.rfc-editor.org/rfc/rfc3629', kind: 'Standard', assignment: 'Sections 1 to 3 are read for S1. Section 3 has the table, and the steps in both directions.' };
P.modules.splice(P.modules.findIndex(m => m.id === 'F1'), 0, { id: 'S1', level: 'L1', title: 'The beginning: information, algorithms and small parts', track: 'Foundations', hours: null, project: 'Foundations', own: true, refs: [] });
const script = part => ({ file: 'check_startlab.py', key: 'st_check', starter: 'st_starter', yours: 'startlab.py', needs: 'Python 3.8 or later', web: true, run: `python3 check_startlab.py ${part}` });

R.S1 = {
why: `This module starts from nothing. You see how numbers, text and pictures become bits, how one problem can be solved in a slow way and in a fast way, and how a large task is divided into small ones. Much of it you use every day without having to explain it. Here you practise the explanation, because an interviewer asks for that. It follows the first lecture of Harvard’s CS50 and the robot book of Stanford’s Code in Place. The programs in the text can be run and changed right here.`,
lesson: `
<h3>1. Something goes in, something comes out</h3>
<p>You have a list of names and want to know if Ada is on it. The list and the name are the <b>input</b>. The answer, yes or no, is the <b>output</b>. A program is what stands between the two.</p>
<p>Say the input and the output first, for any problem. It sounds too simple to matter. But try it with “make the search better”. What goes in? What should come out? You can’t begin until you know.</p>
<p>So two questions come up again and again. How do we write the input and the output down, so that a machine can hold them? That is sections 2 to 6. And which steps lead from one to the other? That is the rest.</p>

<h3>2. Counting with two signs</h3>
<p>Count on the fingers of one hand, and you reach 5. Each finger only adds one. Now let the fingers have different values: 1, 2, 4, 8 and 16. Raise the ones that you need. For 5, raise the 1 and the 4. With all five raised you have 1 + 2 + 4 + 8 + 16 = 31.</p>
<p>You know this method already. In 123, the digits have the values 100, 10 and 1. The number is 1 · 100 + 2 · 10 + 3 · 1. The values go up by ten each time, because there are ten digits. That is the <b>decimal</b> system. A machine has switches that are off or on, so it has two digits, 0 and 1, and the values go up by two each time. That is the <b>binary</b> system:</p>
<div class="scroll"><table class="tb"><thead><tr><th>16</th><th>8</th><th>4</th><th>2</th><th>1</th><th>number</th></tr></thead><tbody><tr><td>0</td><td>0</td><td>1</td><td>0</td><td>1</td><td>4 + 1 = 5</td></tr><tr><td>0</td><td>1</td><td>0</td><td>1</td><td>0</td><td>8 + 2 = 10</td></tr><tr><td>1</td><td>1</td><td>1</td><td>1</td><td>1</td><td>31</td></tr></tbody></table></div>
<p>One such digit is a <b>bit</b>. Eight bits together are a <b>byte</b>. The largest byte is 11111111, which is 128 + 64 + 32 + 16 + 8 + 4 + 2 + 1 = 255. The smallest is 0. So a byte has 256 different values.</p>
<p>To find the bits of a number, divide by 2 again and again and write down what remains. For 13: 13 = 2 · 6 + 1, 6 = 2 · 3 + 0, 3 = 2 · 1 + 1, 1 = 2 · 0 + 1. The remainders are 1, 0, 1, 1. The first one belongs to the right end, so the number is 1101. Check: 8 + 4 + 1 = 13.</p>
<pre class="run" data-ask="What are the last two lines?">
def bits(n):
    text = ''
    while n > 0:
        text = str(n % 2) + text
        n = n // 2
    return text

for n in [1, 2, 3, 4, 13, 255, 256]:
    print(n, bits(n))
</pre>
<p><code>n % 2</code> is the remainder, and <code>n // 2</code> is the division without the remainder. Now try <code>bits(0)</code>. It gives nothing at all. The loop never runs, because 0 isn’t greater than 0. Zero, an empty list and an empty text are where many programs break, so try them first.</p>
<p><b>What if a number doesn’t fit?</b> Add 1 to the byte 255. The result, 256, is 100000000. That needs nine bits. If only eight are kept, 00000000 is left: the counter has jumped to 0. This is an <b>overflow</b>. S2 shows an airplane that had this problem.</p>
<details><summary>Try it: write 37 in binary, and read 101010</summary><p>37 = 32 + 4 + 1, so 100101. And 101010 = 32 + 8 + 2 = 42.</p></details>
<p class="more">More: <a href="https://cs50.harvard.edu/x/weeks/0/">CS50’s week 0</a> has the lecture as a video, with light bulbs. F1 goes on with <a href="#res-F1">negative numbers, and circuits that add</a>.</p>

<h3>3. Letters are numbers</h3>
<p>A machine has only bits, so for text people agreed on a list: each character has a number. The old American list is called <b>ASCII</b>. In it, A is 65, B is 66, and so on up to Z, which is 90. The small letters begin with a = 97. The digit characters 0 to 9 have the numbers 48 to 57.</p>
<p>So the text HI! is stored as 72, 73, 33. In bits: 01001000 01001001 00100001.</p>
<p>Look at the distance between a large and a small letter: 97 − 65 = 32. It is the same for all 26. And 32 is one binary digit. A is 01000001 and a is 01100001. A single bit makes the difference.</p>
<pre class="run" data-ask="What does the last line print?">
for c in 'HI!':
    print(c, ord(c), format(ord(c), '08b'))

print(chr(ord('G') + 32))
print('7' + '1', 7 + 1)
</pre>
<p><code>ord</code> gives the number of a character, <code>chr</code> goes the other way. In the last line, '7' in quotation marks is a character with the number 55. The plain 7 is a number. For the machine they are different things, and <code>+</code> does something different with them.</p>
<p class="more">More: the whole list is <a href="https://man7.org/linux/man-pages/man7/ascii.7.html">ascii(7)</a>. On Linux or a Mac, <code>man ascii</code> shows it.</p>

<h3>4. All the other letters: Unicode and UTF-8</h3>
<p>ASCII has 128 characters. It has no é, no €, no 日 and no 😂. <b>Unicode</b> is one list for all writing systems, with room for a bit more than a million characters. A is still 65. The number of é is 233, of € is 8,364, and of 😂 is 128,514.</p>
<p>These numbers are usually written in <b>hexadecimal</b>: a system with 16 digits, 0 to 9 and then A to F for 10 to 15. The values of the places are 1, 16, 256 and so on. The reason is practical. Sixteen is 2 · 2 · 2 · 2, so one hexadecimal digit is exactly four bits, and a byte is always two digits. 255 is FF: 15 · 16 + 15. The number of é is E9, since 14 · 16 + 9 = 233. In Python and C you write 0xE9, so that nobody takes it for something else.</p>
<p>A byte ends at 255, so most characters need more than one. How does a reader know where one ends and the next one begins? The answer that nearly all of the web uses is <b>UTF-8</b>. The first bits of each byte say what it is:</p>
<div class="scroll"><table class="tb"><thead><tr><th>character number</th><th>bytes (x is filled with its bits)</th></tr></thead><tbody><tr><td>0 to 7F</td><td>0xxxxxxx</td></tr><tr><td>80 to 7FF</td><td>110xxxxx 10xxxxxx</td></tr><tr><td>800 to FFFF</td><td>1110xxxx 10xxxxxx 10xxxxxx</td></tr><tr><td>10000 to 10FFFF</td><td>11110xxx 10xxxxxx 10xxxxxx 10xxxxxx</td></tr></tbody></table></div>
<p>Do é by hand. Its number, E9, is above 7F and below 7FF, so it takes the second row, with 5 + 6 = 11 places. E9 in 11 bits is 00011101001. The first five are 00011, the last six 101001. Put them into the pattern: 110<b>00011</b> 10<b>101001</b>. In hexadecimal that is C3 A9.</p>
<p>The design has good properties, and you can read them from the table. An old ASCII text is already correct UTF-8. A byte that starts with 10 is never the start of a character, so you can jump into the middle of a file and find the next beginning. And the byte of a “/” never appears inside another character, so old programs that look for a “/” still work. (The numbers D800 to DFFF are kept free for another system, UTF-16, and aren’t characters.)</p>
<pre class="run" data-ask="How many characters and how many bytes does 'café' have?">
for text in ['cafe', 'café', '日本', '😂']:
    data = text.encode('utf-8')
    print(text, len(text), len(data), data.hex(' '))

family = '👨‍👩‍👧'
print(family, len(family))
</pre>
<p>The last line is a surprise. What looks like one picture is made from three people and two invisible joining characters: five characters in Unicode. “How long is this text?” has at least three answers: bytes, characters, and what a reader sees. If a field in a database has a limit of 20, you need to know 20 of what.</p>
<p class="more">More: <a href="https://www.rfc-editor.org/rfc/rfc3629#section-3">the standard for UTF-8, section 3</a>, is one page and very readable. <a href="https://docs.python.org/3/howto/unicode.html">Python’s Unicode guide</a> shows what to do with files. <a href="https://www.unicode.org/charts/">The charts</a> have every character.</p>

<h3>5. The same bytes, read three ways</h3>
<p>Take the three bytes 72, 73, 33. As text they say HI!. As the red, green and blue of one dot on a screen they are a dark yellow. As one large number they are 72 · 65,536 + 73 · 256 + 33 = 4,737,313.</p>
<p>Which is right? The bytes don’t tell you. The program that reads them decides. That is why files have endings such as .txt and .png, why a web server sends a Content-Type with every answer, and why a variable in many languages has a type.</p>
<p>Now everything else follows. A <b>picture</b> is a grid of dots, called <b>pixels</b>, with three bytes each. A photo with 4,000 by 3,000 pixels takes 4,000 · 3,000 · 3 = 36,000,000 bytes. A <b>video</b> is many pictures for each second. <b>Sound</b> is the position of the loudspeaker, measured many times: a CD has 44,100 measurements for each second, with 2 bytes each, for two loudspeakers. That makes 176,400 bytes a second.</p>
<p>The photo file on your phone has perhaps 3 million bytes, and not 36. It is <b>compressed</b>: written in a shorter way, and part of it is thrown away because the eye doesn’t miss it. F1 shows how a short code is built.</p>
<p>A program that shows the bytes of any file is called a hex dump. You will build one in the lab. This is what the standard Unix one, <code>hexdump -C</code>, shows:</p>
<pre>00000000  48 69 2c 20 f0 9f 98 82  |Hi, ....|</pre>
<p>(Shortened: a real line has 16 bytes.) On the left is the position, in the middle the bytes, on the right the same bytes as ASCII. You can see the four bytes of the 😂. When a file “looks right but doesn’t work”, this view shows you what is really there: an invisible character, a wrong line ending, two bytes where you expected one.</p>
<pre class="run" data-ask="Both texts look the same. Why does Python say False?">
a = 'price: 5'
b = 'price: 5'
print(a == b)
print(a.encode().hex(' '))
print(b.encode().hex(' '))
</pre>
<p>The second text has a “no-break space”, C2 A0, in place of the normal space, 20. Such characters come from web pages and word processors when somebody copies a line.</p>
<p class="more">More: <a href="https://en.wikipedia.org/wiki/List_of_file_signatures">the first bytes of many file types</a>. Every PNG begins with 89 50 4E 47, and the last three are the letters PNG.</p>

<h3>6. Finding a name in three ways</h3>
<p>A phone book has 1,000 pages, in alphabetical order. You look for one name.</p>
<p><b>The first way:</b> look at page 1, then page 2, and so on. It works. If the name is near the end, it takes about 1,000 looks.</p>
<p><b>The second way:</b> take two pages at a time. Now it is about 500 looks. But is it right? The name could be on a page that you skipped. If you notice that you have gone too far, you have to go back one page. With that repair it is right.</p>
<p><b>The third way:</b> open the book in the middle. The name comes earlier or later in the alphabet, so one half can’t contain it. Throw that half away. 1,000 pages become 500, then 250, 125, 62, 31, 15, 7, 3, 1. After at most 10 looks you are done.</p>
<p>Each of these is an <b>algorithm</b>: a list of exact steps that solves a problem. The last one is called <b>binary search</b>. Compare what they cost when the book grows:</p>
<div class="scroll"><table class="tb"><thead><tr><th>pages</th><th>one by one</th><th>two by two</th><th>halving</th></tr></thead><tbody><tr><td>100</td><td>100</td><td>50</td><td>7</td></tr><tr><td>1,000</td><td>1,000</td><td>500</td><td>10</td></tr><tr><td>1,000,000</td><td>1,000,000</td><td>500,000</td><td>20</td></tr><tr><td>1,000,000,000</td><td>1,000,000,000</td><td>500,000,000</td><td>30</td></tr></tbody></table></div>
<p>If the book becomes twice as thick, the first way costs twice as much, and so does the second. The third costs <i>one look more</i>. The number of times you can halve n is called the <b>logarithm</b> to the base 2, written log₂ n. For 1,000 it is just under 10, because 2 multiplied by itself ten times is 1,024.</p>
<p>That is why the first two are counted as the same kind and the third as a different kind. A computer that is twice as fast makes up for the factor 2. No computer makes up for the difference between 1,000,000,000 and 30.</p>
<pre class="run" data-ask="How often does each way look, for the last page of 1,000,000?">
def one_by_one(n, page):
    looks = 0
    for i in range(n):
        looks = looks + 1
        if i == page:
            return looks

def halving(n, page):
    low, high, looks = 0, n, 0
    while low < high:
        middle = (low + high) // 2
        looks = looks + 1
        if middle == page:
            return looks
        if middle < page:
            low = middle + 1
        else:
            high = middle

for n in [100, 1000, 1000000]:
    print(n, one_by_one(n, n - 1), halving(n, n - 1))
</pre>
<p>The table says 7, 10 and 20, and the program shows 6, 9 and 19. The table has the largest number that can occur. How many looks a particular page takes depends on where it lies. Page 50 of 100 is found at the first look.</p>
<p><b>There is a price.</b> Halving works only because the book is sorted. Somebody had to sort it, and has to keep it sorted when a name is added. For one search in an unsorted list, going through it once is the better way. An index in a database is the same trade: every write costs a little more, so that every search costs very much less.</p>
<p class="more">More: <a href="https://cs50.harvard.edu/x/weeks/3/">CS50’s week 3</a> is about searching and sorting. <a href="https://use-the-index-luke.com/">Use The Index, Luke</a> explains indexes in databases, for programmers. In this course: <a href="#res-F2">F2 proves that binary search is right</a>, and <a href="#res-F5">F5</a> is about costs.</p>

<h3>7. Write the steps before the program</h3>
<p>Before you write in a programming language, write the steps in plain words. That is <b>pseudocode</b>. It has no rules, except that each step has only one meaning.</p>
<pre>
1  open the book in the middle
2  if the name is on this page
3      you have found it
4  else if the name comes earlier
5      keep the left half, go to 1
6  else if the name comes later
7      keep the right half, go to 1
</pre>
<p>Read it as a machine would, without helping it. Is there a case that isn’t covered? There is. If the name isn’t in the book, the half becomes smaller and smaller until no page is left. Then step 1 tells you to open nothing. A line is missing at the beginning:</p>
<pre>0  if no pages are left, say no</pre>
<p>And lines 5 and 7 have to jump to 0, not to 1.</p>
<p>A missing case is one of the commonest reasons why a program hangs or stops with an error. After each “if”, ask what happens otherwise. After each loop, ask what makes it end.</p>
<p>The pseudocode already contains everything that programs are made of:</p>
<div class="scroll"><table class="tb"><thead><tr><th>part</th><th>what it does</th><th>in the steps above</th></tr></thead><tbody><tr><td><b>function</b></td><td>an action with a name</td><td>open, keep, say</td></tr><tr><td><b>condition</b></td><td>a fork in the road</td><td>if, else</td></tr><tr><td><b>Boolean expression</b></td><td>a question with the answer yes or no</td><td>the name comes earlier</td></tr><tr><td><b>loop</b></td><td>doing something again</td><td>go to 1</td></tr></tbody></table></div>
<p>Add <b>variables</b>, which are values with a name, and you have the parts of nearly every language. S2 goes through them one by one.</p>

<h3>8. A robot, and how to divide a task</h3>
<p>Stanford’s beginners learn with a robot named Karel. It lives on a grid with walls around it, and knows very little. It can move one place forward, turn left, pick up a beeper (a small round thing) and put one down. It can also answer questions, such as “is the way in front of me clear?”.</p>
<p>It can’t turn right. But three turns to the left end in the same direction. So you give that a name:</p>
<pre>
def turn_right(r):
    r.turn_left()
    r.turn_left()
    r.turn_left()
</pre>
<p>From now on the robot can turn right. You never have to think of the three turns again. That is <b>abstraction</b>: solve something once, give it a name, and use the name. The programs that you use every day are many layers of this.</p>
<p>It also works the other way round, from the top. The task is: on some columns stand towers of beepers. Bring them all to the lower right corner, and come home. That is too much for one thought. So write it as if the difficult part existed already:</p>
<pre>
def tidy(r):
    collect a tower
    while the way is clear:
        move
        collect a tower
    put everything down
    go home
</pre>
<p>Then solve “collect a tower”, and then “go home”. If one of them is still too big, divide it again. This is called <b>decomposition</b>. A good part does one thing, has a name that says what it does, and is short enough to understand at one glance.</p>
<p><b>What does each part promise?</b> For the parts to fit, you need to know two things about each: what must be true before it runs, the <b>precondition</b>, and what is true afterwards, the <b>postcondition</b>. For “collect a tower”:</p>
<ul><li>Before: the robot is in the bottom row and faces east.</li><li>After: the tower is in the bag, and the robot is where it was, facing east.</li></ul>
<p>The second sentence matters most. The part is used in a loop, so what holds after one round must be what the next round needs before it. If the robot stays at the top of the tower, the first round works, and the second fails. The mistake is in one place, and you see it in another.</p>
<p><b>Test each part before you use it.</b> First collect one tower. Then a tower of height 0, and one that reaches the ceiling. Then write the loop.</p>

<h3>9. The mistake with the fence</h3>
<p>A fence of 10 meters has a post at every meter. How many posts does it have? Eleven, because there is one at each end. Now let the robot put a beeper on every place of its row:</p>
<pre class="run" data-ask="The row has 5 places. How many get a beeper?">
row = [0, 0, 0, 0, 0]
place = 0

def clear():
    return place < len(row) - 1

while clear():
    row[place] = row[place] + 1
    place = place + 1

print(row)
</pre>
<p>The last place stays empty. For 5 places there are 5 beepers, but only 4 moves between them. The loop runs once for each <i>move</i>. One beeper has to be put down outside the loop, before it or after it. Repair the program, and then try it with a row of only one place.</p>
<p>This is the <b>fencepost error</b>, also called off by one. You find it by trying the smallest case: one place, one page, one row in the table.</p>
<p class="more">More: <a href="https://compedu.stanford.edu/karel-reader/docs/python/en/chapter6.html">the Karel book on loops and this mistake</a>, and <a href="https://compedu.stanford.edu/karel-reader/docs/python/en/chapter8.html">its chapter on dividing a task</a>. You can drive the robot in the browser there.</p>

<h3>10. It works. Is it also good?</h3>
<p>A door has to beep three times. Here are three programs:</p>
<pre class="run" data-ask="All three print the same. Which one do you want to change next year?">
# version 1
print('beep')
print('beep')
print('beep')

# version 2
for i in range(3):
    print('beep')

# version 3
def beep(times):
    for i in range(times):
        print('beep')

beep(3)
</pre>
<p>All three are <b>correct</b>: they do what was asked. They are not equally well <b>designed</b>. If the sound should become “ding”, version 1 has to be changed in three places, and one day somebody forgets one. In version 2 there is one place. In version 3 there is also a name, so other parts of the program can use it and don’t need to know how it works.</p>
<p>So ask two questions about each program that you write. Is it correct? And if the requirement changes, in how many places do I have to change it?</p>
<p><b>Why this matters when an assistant writes the code.</b> An assistant gives you version 1, 2 or 3 in a second. You decide what goes in and what comes out, notice the missing case, choose between 1,000 looks and 10, and see that the last fence post is missing. If you can’t judge that, you can only hope.</p>

<h3>11. Explain it to an interviewer</h3>
<p>Say your answer aloud, in about a minute, before you open the box. A good answer has four parts: how it works, an example with numbers, what it costs, and when it fails.</p>
<details class="ask"><summary>“What is the difference between linear and binary search?”</summary><p><b>A strong answer.</b> Linear search looks at the items one after the other, so on average at half of them if the item is there. Binary search looks in the middle of a sorted list and drops the half that can’t contain the item. For a million items that is at most 20 looks. It needs sorted data and direct access to the middle. So for one search in unsorted data I would go through it once. For many searches I would sort it, or use a hash table, which S2 explains, if I need only exact matches.</p><p><b>What they may ask next.</b> How would you find the first of several equal items? Why doesn’t it help on a linked list? (You can’t jump to the middle.) Where does a database do this? (In a B-tree index, which has hundreds of branches at each step and not two.)</p></details>
<details class="ask"><summary>“What happens when you store text in a file?”</summary><p><b>A strong answer.</b> Each character has a number in Unicode, and an encoding turns the numbers into bytes. In UTF-8 an ASCII character takes one byte and others take two to four. The file holds only the bytes. If the reader assumes another encoding, é turns into Ã©. So the encoding has to be stated or agreed on.</p><p><b>What they may ask next.</b> A user’s name is cut off in the middle and the page shows a �. What happened? (The text was cut after a number of bytes, inside a character.)</p></details>
<details class="ask"><summary>“How do you start with a problem that you haven’t seen before?”</summary><p><b>A strong answer.</b> I say the input and the output, and ask about what isn’t clear: how large, sorted or not, can it be empty? I do a small example by hand. I write the steps in words, with the simplest way first, and say what it costs. Then I look for what it does again and again without need. After that I write the code, and test the smallest cases first.</p><p><b>What they may ask next.</b> They give you a problem and watch if you really do it.</p></details>
<details class="ask"><summary>“How would you search a billion records?” (system design)</summary><p><b>A strong answer.</b> First I ask by what, and how often the data changes. By one key and exactly: a hash index, or a sorted index with about 30 halvings, in practice about 4 steps, because each block on the disk holds hundreds of keys. If it doesn’t fit on one machine, I divide the keys among several and need a rule that says which machine has which key. By a word inside a text: another structure, a list of records for each word. Each index makes writing slower and takes space.</p><p><b>What they may ask next.</b> What happens when one machine gets most of the searches? In this course that is <a href="#res-N1">N1</a> and the modules after it.</p></details>

<h3>12. The lab</h3>
<p><b>startlab</b> has three parts, in one Python file: converting numbers and characters into bytes, with a hex dump; the three searches, where the checker counts your looks; and the robot with the towers. If your Python is rusty, read S2 first and come back.</p>
`,
example: `
<p><b>Another problem: guess the weight.</b> A friend thinks of a whole number from 1 to 100. After each guess you hear “higher”, “lower” or “right”. How many guesses do you need?</p>
<p><i>Input and output.</i> In: the answers of the friend. Out: the number.</p>
<p><i>The simple way.</i> 1, 2, 3 and so on. At most 100 guesses.</p>
<p><i>A better way.</i> Always guess the middle of what is left. Suppose the number is 77.</p>
<div class="scroll"><table class="tb"><thead><tr><th>left</th><th>guess</th><th>answer</th></tr></thead><tbody><tr><td>1 to 100</td><td>50</td><td>higher</td></tr><tr><td>51 to 100</td><td>75</td><td>higher</td></tr><tr><td>76 to 100</td><td>88</td><td>lower</td></tr><tr><td>76 to 87</td><td>81</td><td>lower</td></tr><tr><td>76 to 80</td><td>78</td><td>lower</td></tr><tr><td>76 to 77</td><td>76</td><td>higher</td></tr><tr><td>77 to 77</td><td>77</td><td>right</td></tr></tbody></table></div>
<p>Seven guesses, and it never takes more: 100, 50, 25, 12, 6, 3, 1.</p>
<p><i>The missing case.</i> What if the friend cheats? Then nothing is left, for example “76 to 75”. The program has to notice it and say so. Otherwise it goes on asking forever.</p>
<p><i>The same idea elsewhere.</i> A program worked in January and is broken now, and 1,000 changes lie between. Test the one in the middle. Ten tests find the change that broke it. Git has a command for this, <code>git bisect</code>, and F1 lets you build it.</p>`,
traps: [
 'Mixing up the character 7 and the number 7. Input from a file or a web form is text, until you convert it.',
 'Saying “the length of the text” without saying in what: bytes, characters, or signs that a reader sees.',
 'Using binary search on data that isn’t sorted. It gives a wrong answer without any error.',
 'Testing only with a name that is in the list. Try a missing one, an empty list, and a list with one item.',
 'A part that leaves the robot, the file or the connection in another state than the next round expects.',
 'Calling something fast. Say how many steps it takes for how many items.'
],
ex: [
 { id: 'S1-1', title: 'startlab part 1: bytes, characters and a hex dump', task: 'Convert numbers between bases, write the UTF-8 bytes of any character, and print a hex dump.', teach: `<p>Do 13, é (E9) and € (20AC) on paper first. For <code>utf8</code> you need to cut a number into groups of six bits. <code>n % 64</code> gives the last six, and <code>n // 64</code> drops them. If you know <code>&amp;</code> and <code>&gt;&gt;</code>, use those.</p>`, script: script(1), done: ['4 of 4 for part 1.', 'The bytes of € were worked out on paper, and the paper agrees with your function.', 'You can say what each part of a line of the hex dump means.'], hints: ['For to_base: which number gives no digits at all in a loop?', 'In from_base, reading 1011 from the left: what do you do with what you have so far when the next digit arrives?', 'In the hex dump, build the middle part first and fill it with spaces to its full width.'] },
 { id: 'S1-2', title: 'startlab part 2: three ways to search', task: 'Write the three searches. The checker counts how often you look, and looks at the ends of the book.', script: script(2), done: ['3 of 3 for part 2.', 'You can say for each search what happens if the name is missing, and how it notices.', 'One sentence: why doubling the book costs the third way one look more.'], hints: ['Two at a time: which pages do you look at in a book with 5 pages? Write the numbers down.', 'In the third search, keep two numbers: the first page that is still possible, and the first one after it that isn’t.', 'If the third search runs forever, let it print those two numbers.'] },
 { id: 'S1-3', title: 'startlab part 3: the robot and the towers', task: 'Teach the robot to turn right, lay a row, collect a tower, and tidy up a world.', teach: `<p>Write the condition before and the condition after as a comment above each function, in your own words. Then use the small functions inside the large ones.</p>`, script: script(3), done: ['4 of 4 for part 3.', 'None of your functions has more than about six lines.', 'You found out what your collect_tower does with a tower of height 0 and one up to the ceiling before the checker told you.'], hints: ['Lay a row on paper for a world that is only one place wide.', 'How does the robot know that it is at the top of the tower, if the tower touches the ceiling?', 'Where does the robot stand, and which way does it face, after one round of the loop in tidy?'] },
 { id: 'S1-4', title: 'Problem set: bits, sizes and steps', task: 'Work these out on paper, without a computer.', pset: { intro: '<p>Give plain numbers. A calculator is fine for the large ones.</p>', items: [
  { q: 'Which number is 110101 in binary?', ans: 53, abs: 0, sol: '32 + 16 + 4 + 1 = 53.' },
  { q: 'Write 90 in binary, with 8 digits.', ans: ['01011010'], sol: '90 = 64 + 16 + 8 + 2. With 8 digits: 01011010.' },
  { q: 'Which number is 2F in hexadecimal?', ans: 47, abs: 0, sol: '2 · 16 + 15 = 47.' },
  { q: 'How many different values do 10 bits have?', ans: 1024, abs: 0, sol: 'Each bit doubles the number of values: 2 multiplied by itself ten times.' },
  { q: 'A counter has one byte and shows 250. It counts 10 times. What does it show?', ans: 4, abs: 0, sol: '250 + 10 = 260. After 255 comes 0, so 260 − 256 = 4.' },
  { q: 'A is 65. Which number does the character K have?', ans: 75, abs: 0, sol: 'K is the 11th letter, 10 after A.' },
  { q: 'How many bytes does the text “5 € für 日” take in UTF-8? (The number of € is 20AC, of ü FC, of 日 65E5. The spaces count.)', ans: 14, abs: 0, sol: '5, f, r and the three spaces take 1 byte each, together 6. € takes 3, ü takes 2 and 日 takes 3. 6 + 3 + 2 + 3 = 14.' },
  { q: 'A picture has 1,920 by 1,080 pixels with 3 bytes each. How many bytes is that?', ans: 6220800, abs: 0, sol: '1,920 · 1,080 = 2,073,600 pixels, times 3.' },
  { q: 'A video shows 25 such pictures a second, without compression. How many seconds fit on 1,000,000,000 bytes? Round down.', ans: 6, abs: 0, sol: 'One second takes 155,520,000 bytes. 1,000,000,000 / 155,520,000 = 6.4.' },
  { q: 'A sorted list has 5,000 names. How many looks does halving need at most?', ans: 13, abs: 0, sol: '5000, 2500, 1250, 625, 312, 156, 78, 39, 19, 9, 4, 2, 1: thirteen sizes, one look for each.' },
  { q: 'The list grows from 5,000 to 40,000 names. How many looks more is that at most?', ans: 3, abs: 0, sol: '40,000 is 5,000 doubled three times. Each doubling costs one look.' },
  { q: 'A robot lays a beeper on each place of a row with 12 places. How often does it move?', ans: 11, abs: 0, sol: 'There are 11 steps between 12 places.' },
  { q: 'You print the pages 17 to 42 of a book, both included. How many pages are that?', ans: 26, abs: 0, sol: '42 − 17 + 1 = 26. The + 1 is the fence post.' }
 ] }, done: ['All answers were written down before you checked them.', 'For each mistake you know which step went wrong.'], hints: ['For the bytes of a text, write the row of the UTF-8 table under each character.', 'For halving, write the sizes down until you reach 1, and count them.'] },
 { id: 'S1-5', title: 'For your GitHub: peek, a hex viewer', task: 'Turn your hex dump into a command that other people can use, compare it with the real one, and publish it.', teach: `
<p><b>What it does.</b> <code>python3 peek.py FILE</code> prints the bytes of any file. Start with a file <code>peek.py</code> that contains your <code>to_base</code> and <code>hexdump</code>, and this end:</p>
<pre>
import sys

def main(args):
    if len(args) != 1:
        print('usage: peek.py FILE',
              file=sys.stderr)
        return 2
    with open(args[0], 'rb') as f:
        data = f.read()
    for line in hexdump(data):
        print(line)
    return 0

if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
</pre>
<p>'rb' means: read bytes, and don’t turn them into text. S2 explains the two lines at the end.</p>
<p><b>Compare it with the real tool.</b> On Linux or a Mac, in the terminal:</p>
<pre>
python3 peek.py photo.png > mine.txt
hexdump -C -v photo.png > real.txt
diff mine.txt real.txt && echo same
</pre>
<p>Try an empty file, a file with 16 bytes, one with 17, a picture and a program. If diff prints something, that is a bug or a difference to explain.</p>
<p><b>Then add one thing of your own.</b> For example: <code>-n 64</code> shows only the first 64 bytes; the file type is recognised by its first bytes; characters of several bytes get a color; or large files are read in pieces, so that a file of 10 GB doesn’t need 10 GB of memory.</p>
<p><b>The README</b> is what people see. Five short parts are enough: what it does, in one sentence; how to run it; an example with its output; how you tested it; what it can’t do.</p>
<p class="more">More: <a href="https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-readmes">GitHub about READMEs</a>, <a href="https://www.makeareadme.com/">Make a README</a>, <a href="https://docs.python.org/3/library/argparse.html">argparse for options</a>.</p>`, done: ['It gives the same as hexdump -C -v for five different files, and the README says which.', 'The repository is public, with a README of five parts and several commits that show how it grew.', 'You found something in a real file that surprised you, and wrote one sentence about it in the README.', 'You can explain every line without looking anything up.'], hints: ['If the last line differs, look at the total number of bytes and at an empty file.', 'If only text files work, look at how you open the file.'] },
 { id: 'S1-6', title: 'Say it: how does a computer find something?', task: 'Record two minutes: explain to somebody who doesn’t program how a machine stores a list of names, and how it finds one of them quickly.', rubric: { prompt: 'Record it first. Then write down what you said, in full, and mark it.', points: ['Says how a letter becomes a number, and a number becomes bits, with one real example', 'Says that the list has to be sorted, and why', 'Explains halving with real numbers, such as 1,000 pages and 10 looks', 'Says what happens if the list becomes twice as long', 'Says what happens if the name is missing', 'Names a disadvantage: sorting costs something, and so does every new name', 'Uses no technical word without explaining it', 'Is shorter than two minutes'] }, done: ['Recorded, listened to once, and recorded again.', 'You showed it to a person, and they could repeat the idea.'], hints: ['Begin with something that they can hold: a phone book, a dictionary, a shelf.'] }
],
viva: { q: 'A colleague says: “Our search is slow. Let’s buy a faster machine.” What do you ask, and what do you answer?', points: ['How many items are there, how are they searched, and how often does the list change?', 'If it goes through all items, a machine that is twice as fast only halves the time. When the data doubles, that gain is gone.', 'With a sorted index, doubling the data costs one step more', 'The price: every write has to keep the index up to date, and it takes space', 'First measure where the time goes. It might not be the search at all.'] },
reads: ['cs50', 'karel', 'rfc3629'],
gate: 'startlab passes ten times in a row. The problem set is right, or each mistake is explained. peek is public and agrees with hexdump on five files. You can explain bits, UTF-8 and binary search aloud without notes.'
};
}
