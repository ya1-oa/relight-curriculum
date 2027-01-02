// S1 as a book: one page after the other, each going on where the last one stopped (CP-0049).
// BOOK(module, {why, order, lesson, project, tasks}) replaces the text of a module. Checks, labs, answers and ids stay as they are.
{
const run = (ask, code) => `<pre class="run" data-ask="${ask}">\n${code.trim()}\n</pre>`;
const more = t => `<p class="more">More: ${t}</p>`;
const a = (u, t) => `<a href="${u}">${t}</a>`;
const ask = (q, ans, next) => `<details class="ask"><summary>“${q}”</summary><p>${ans}</p><p><b>What they may ask next.</b> ${next}</p></details>`;
// OLD(module) gives the programs and tables of the text that a book replaces, so that measured output is taken over unchanged.
const OLD = id => { const h = window.RES[id].lesson.replace(/(arb|eighb|ol|av)our/g, '$1or').replace(/\bcentre/g, 'center').replace(/\btrousers/g, 'pants'), all = re => [...h.matchAll(re)].map(m => m[0]); return { pre: all(/<pre[\s\S]*?<\/pre>/g), tab: all(/<div class="scroll"><table[\s\S]*?<\/table><\/div>/g) } };
const box = (sum, t) => `<details><summary>${sum}</summary><p>${t}</p></details>`;
const c = t => `<pre>\n${t.trim()}\n</pre>`;
const tab = (head, rows) => `<div class="scroll"><table class="tb">${head ? `<thead><tr>${head.map(x => `<th>${x}</th>`).join('')}</tr></thead>` : ''}<tbody>${rows.map(r => `<tr>${r.map(x => `<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const runjs = (ask, code) => run(ask, code).replace('data-ask', 'data-lang="js" data-ask');
// rust(question, pre): an old Rust program with its question and a link that opens it in the Playground.
const rust = (q, pre) => { const code = pre.replace(/^<pre[^>]*>\n?|<\/pre>$/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&').trim() + '\n'; return `<p class="snip-ask"><b>Before you run it: </b>${q}</p>${pre}<p class="more"><a href="https://play.rust-lang.org/?version=stable&amp;mode=debug&amp;edition=2021&amp;code=${encodeURIComponent(code).replace(/'/g, '%27')}">Run it in the Rust Playground</a></p>` };
// cpp(question, pre, extra flags): an old C++ program with its question and the line that builds it.
const cpp = (q, pre, x = '') => `<p class="snip-ask"><b>Before you run it: </b>${q}</p>${pre}<p class="more">Save it as <code>try.cpp</code>, and then: <code>g++ -std=c++20 -Wall ${x}try.cpp -o try &amp;&amp; ./try</code></p>`;
window.BOOKKIT = { runjs, run, more, a, ask, OLD, box, c, tab, rust, cpp };

window.BOOK = (id, b) => {
  const odd = window.RES[id].ex.filter(e => !b.tasks[e.id]).map(e => e.id); if (odd.length) throw new Error(id + ' has no new text for ' + odd);
 
  const r = window.RES[id]; const w = window.AW_ADD(id, b.lesson, b.order); r.book = true; r.why = b.why; r.lesson = w.lesson; r.order = w.order;
  for (const [k, t] of Object.entries(b.tasks)) { const e = r.ex.find(e => e.id === k); if (!e) throw new Error('no exercise ' + k); e.first = ''; delete e.given; delete e.teach; delete e.example; Object.assign(e, t) }
  window.PROJ_BOOK = { ...window.PROJ_BOOK, [id]: b.project };
  if (b.viva) r.viva = { ...r.viva, q: b.viva };
};

BOOK('S1', {
why: `You are going to write a program that shows what is really stored in a file. It is about forty lines long when it’s done, and to write it you need to know how a computer keeps numbers, letters and pictures, how to find one thing in a long list, and how to cut a job into pieces small enough to finish. Those three subjects are the first week of nearly every computer science degree. The order here follows the opening lecture of Harvard’s CS50 and the robot book from Stanford’s Code in Place. You don’t need to have programmed before. If you have, read it anyway, because interviews start here and most working programmers explain it badly.`,

order: '1 2 3 4 5 6 7 8 9 10 11 S1-1 12 13 14 15 16 17 18 S1-2 19 20 21 22 S1-3 23 S1-4 S1-5 24 S1-6 v',

lesson: `
<h3>1. What is in a file</h3>
<p>Think of the last photo you took. You can look at it, crop it and send it to somebody. What you can’t do is see what it’s made of, because every program that opens it turns it into a picture first and only then shows you anything.</p>
<p>The program you’ll write in this module doesn’t do that. It’s called <code>peek</code>. You give it the name of a file, any file, and it prints what is stored there. This is what it will print for the beginning of a picture:</p>
<pre>
00000000  89 50 4e 47 0d 0a 1a 0a
          00 00 00 0d 49 48 44 52
          |.PNG........IHDR|
</pre>
<p>(It’s one long row. I folded it to fit on a phone.) Right now it looks like noise. About a dozen pages from here you’ll be able to go along that row with your finger and say what each part is, and why the letters PNG turn up at the end of it when the rest is dots.</p>
<p>Unix has had a program like this for decades. It’s called <code>hexdump</code>, and people reach for it when a file won’t open, or when two lines look identical and the computer insists that they aren’t. At the end of the module you’ll run yours and theirs on the same files and compare the output.</p>
<p>Start with a file small enough to check by eye. The program below writes six characters into a file and then reads the file back twice.</p>
${run('The file holds “Hi, A!”. What will the second line look like?', `
f = open('note.txt', 'w')
f.write('Hi, A!')
f.close()

print(open('note.txt').read())
f = open('note.txt', 'rb')
print(list(f.read()))
`)}
<p>The first line comes back the way it went in. The second is six numbers. The letters <code>rb</code> made the difference: they stand for “read binary”, which tells Python to hand over what’s in the file and leave it alone.</p>
<p>So the numbers were there the whole time. When you read the file the normal way, Python looked each number up in a list and gave you the letter. Six characters, six numbers. Change the text, run it again, and see if you can tell which number belongs to the space.</p>

<h3>2. Which number is which letter</h3>
<p>The space was 32. You could work out the rest of the list the same way, one character at a time, but there’s a shorter road. Python has a function that tells you the number of a character, <code>ord</code>, and one that goes back, <code>chr</code>.</p>
${run('A is 65. What do you expect for B? And for a small a?', `
for c in 'ABCabc':
    print(c, ord(c))

print(chr(72), chr(105))
`)}
<p>The capitals run in order from A, 65, to Z, 90. The small letters start again at 97. This list was agreed on in America in the 1960s and it’s called <b>ASCII</b>. Nothing about the letter A makes it 65. A committee had to pick something, everybody stuck to it, and that’s why a file written on one machine can be read on another.</p>
<p>The digits are in the list too, and they catch people out. The <i>character</i> 7, the one you type, has the number 55. The <i>number</i> 7 is just 7.</p>
${run('What does each line print?', `
print(ord('7'))
print('7' + '1')
print(7 + 1)
`)}
<p>With quotation marks around them, 7 and 1 are characters, and adding characters puts them side by side: 71. Without, they’re numbers, and you get 8. Whatever a person types into a form arrives as characters. If you’ve ever seen a shopping cart add 2 and 2 and get 22, somebody forgot to convert.</p>
<p>Now look at 65 and 97 again. The distance between A and a is 32, and it’s 32 for B and b as well, and for every other pair. You’d think a committee would have put the small letters right after the capitals, at 91. To see why they left a gap you have to know how the machine writes 65.</p>
${more(`${a('https://man7.org/linux/man-pages/man7/ascii.7.html', 'the whole ASCII list')} fits on one screen. On a Mac or on Linux, type <code>man ascii</code> in the terminal.`)}

<h3>3. Counting with switches</h3>
<p>A computer’s memory is made of switches. Billions of them, very small, and each one is either off or on. There’s no switch that can be set to 65. So how do you store 65?</p>
<p>Try it with your hand. Normally you count to five on it, because every finger is worth one. Give the fingers different values. The thumb is worth 1, the next finger 2, then 4, 8 and 16, and to show a number you put up the fingers that add up to it. Five is the 4 and the 1. Nineteen is the 16, the 2 and the 1. With all five up you’ve reached 31, on one hand.</p>
<p>You already count like this on paper. In 325 the 3 is worth three hundred because of where it stands. Each place is worth ten times the one to its right, and that’s because there are ten digits to put in it. A switch has only two positions, so each place is worth twice the one to its right:</p>
<div class="scroll"><table class="tb"><thead><tr><th>64</th><th>32</th><th>16</th><th>8</th><th>4</th><th>2</th><th>1</th><th></th></tr></thead><tbody><tr><td>0</td><td>0</td><td>0</td><td>0</td><td>1</td><td>0</td><td>1</td><td>5</td></tr><tr><td>0</td><td>0</td><td>1</td><td>0</td><td>0</td><td>1</td><td>1</td><td>19</td></tr><tr><td>1</td><td>0</td><td>0</td><td>0</td><td>0</td><td>0</td><td>1</td><td>65</td></tr><tr><td>1</td><td>1</td><td>0</td><td>0</td><td>0</td><td>0</td><td>1</td><td>97</td></tr></tbody></table></div>
<p>Writing numbers this way is called <b>binary</b>, and one of these zeros or ones is a <b>bit</b>. Look at the last two rows. The capital A and the small a differ in one bit, the one worth 32. That’s what the gap in the list was for. A machine that wants to turn a small letter into a capital flips one switch, and in the 1960s that was worth leaving six places empty for.</p>
<details><summary>Try it on paper: write 37 in binary. Then read 101010.</summary><p>37 is 32 + 4 + 1, so 100101. And 101010 is 32 + 8 + 2, which is 42.</p></details>
${more(`${a('https://cs50.harvard.edu/x/weeks/0/', 'CS50, week 0')} does this with light bulbs on a stage.`)}

<h3>4. Eight at a time</h3>
<p>Memory isn’t handed out one switch at a time. It comes in groups of eight, and a group of eight bits is a <b>byte</b>. Each number that you saw in the file was one byte.</p>
<p>What’s the largest number a byte can hold? Turn everything on: 128 + 64 + 32 + 16 + 8 + 4 + 2 + 1 = 255. The smallest is 0, so there are 256 different bytes and no more. You’ll meet that number everywhere from now on. It’s why the red in a color goes from 0 to 255, and it’s why each part of an address like 192.168.0.1 never goes above 255.</p>
<p>Getting the bits of a number by hand is a matter of dividing by two and keeping what’s left over. Take 13.</p>
<pre>
13 / 2 = 6, left over 1
 6 / 2 = 3, left over 0
 3 / 2 = 1, left over 1
 1 / 2 = 0, left over 1
</pre>
<p>The first leftover is the bit on the far right, since it says whether the number is odd. Read the leftovers from the bottom up and you have 1101. Check it: 8 + 4 + 1 is 13.</p>
<p>In Python the leftover of a division is <code>n % 2</code>, and <code>n // 2</code> is the division with the leftover thrown away. So the program is the hand method written down:</p>
${run('255 is eight ones. What will 256 look like?', `
def bits(n):
    text = ''
    while n > 0:
        text = str(n % 2) + text
        n = n // 2
    return text

for n in [13, 65, 97, 255, 256]:
    print(n, bits(n))
`)}
<p>Add <code>print(bits(0))</code> at the bottom and run it once more. You get an empty line. The loop goes on while n is greater than 0, and 0 isn’t, so it never starts. The function is wrong for exactly one number out of all of them, and it happens to be the most common number in any file. Fix it before you turn the page. You’ll want to get used to trying 0, and the empty list, and the empty file, before anything else.</p>

<h3>5. When it doesn’t fit</h3>
<p>256 came out as a one and eight zeros. That’s nine bits, and a byte has eight.</p>
<p>So what happens when a byte is at 255 and something adds one? The ninth bit has nowhere to go. It’s dropped, and what stays behind is 00000000. The counter goes from 255 to 0, the way an old car’s odometer goes from 999999 to 000000.</p>
${run('What are the last three numbers?', `
counter = 252
for i in range(6):
    print(counter)
    counter = (counter + 1) % 256
`)}
<p>Python’s own numbers grow as long as they need to, so I had to fake it with <code>% 256</code>. In C, in the hardware, and in most file formats, it really happens. It’s called <b>overflow</b>. In 2015 the American aviation authority ordered the owners of one airliner to switch it off and on again regularly, because a counter in the power supply would overflow after 248 days. We’ll come back to that airplane in S2.</p>
<p>For numbers above 255 you use more than one byte. Two bytes side by side are sixteen places, and they reach 65,535. The left byte then counts 256s, the way the left digit in 47 counts tens:</p>
<pre>
 1   44     1 * 256 + 44 = 300
</pre>
<p>Remember the row on the first page? It had <code>00 00 00 0d</code> in the middle. That’s one number spread over four bytes. The first three are zero, so its value is whatever <code>0d</code> means, and that’s what we need next.</p>

<h3>6. Two characters for a byte</h3>
<p>If <code>peek</code> printed bytes in binary, sixteen of them would take 128 characters and nobody could read it. If it printed them the normal way, some would be one digit wide and some three, and the columns would wander.</p>
<p>There’s a third way that fits a byte exactly. Cut the eight bits in half. Four bits can be anything from 0 to 15, sixteen possibilities, so what we’d like is sixteen digits. We have ten. For the other six, people borrowed letters: A is 10, B is 11, and so on up to F, which is 15.</p>
<pre>
  255 = 1111 1111 = F F
   65 = 0100 0001 = 4 1
   13 = 0000 1101 = 0 D
</pre>
<p>This is <b>hexadecimal</b>, hex for short. The left digit counts sixteens and the right one counts ones, so 41 in hex is 4 · 16 + 1 = 65. And there’s the <code>0d</code> from the last page: thirteen.</p>
<p>One warning. 41 in hex and 41 in the ordinary way look the same on paper and are different numbers. Programmers put <code>0x</code> in front of the hex one, <code>0x41</code>, so that you can tell.</p>
<p>Try reading the start of the picture now. It began 89 50 4e 47.</p>
${run('Which three letters will it print?', `
print(0x50, 0x4e, 0x47)
print(chr(0x50), chr(0x4e),
      chr(0x47))
print(format(65, '02x'),
      format(13, '02x'))
`)}
<p>Every PNG file in the world starts with a byte that isn’t a letter and then the letters P, N, G. The last line shows how Python writes a number in hex: <code>format(n, '02x')</code>, where 02 means “always two characters wide, fill up with a zero”. That’s all you need for the first version of <code>peek</code>.</p>
<details><summary>Try it on paper: what is 0x2F? And 200 in hex?</summary><p>2 · 16 + 15 = 47. And 200 is 12 · 16 + 8, so C8.</p></details>

<h3>7. The letter that takes two</h3>
<p>Your first version works for anything typed on an American keyboard. Give it a word with an accent.</p>
${run('How many bytes will café have?', `
for word in ['cafe', 'café']:
    data = word.encode()
    print(word, len(word), len(data),
          data.hex(' '))
`)}
<p>Four characters, five bytes. The é has turned into <code>c3 a9</code>, and neither of those is in the ASCII list, which stops at 127.</p>
<p>ASCII was made for English. When other countries got computers they each made up their own list for the numbers from 128 to 255, and for a long time a French file opened on a Greek machine came out as soup. The way out was one list for everybody. It’s called <b>Unicode</b>, it has room for a little over a million characters, and in it A is still 65. The é is 233, the euro sign is 8,364, and 😂 is 128,514.</p>
<p>But 8,364 doesn’t fit into a byte. You could give every character four bytes and be done with it. Then an English text would be four times as long as it was, three quarters of it zeros, and a lot of old programs, which take a zero for the end of the text, would stop at the first letter. What people did was cleverer. Common characters take one byte and rare ones take up to four, and the bytes themselves tell you how many.</p>

<h3>8. How UTF-8 does it</h3>
<p>Here’s the difficulty. If characters have different lengths, how does the reader know where one ends? You find <code>c3</code> and then <code>a9</code>. Is that two characters or one?</p>
<p>The answer is in the first few bits. They’re reserved, and they say what kind of byte this is:</p>
<div class="scroll"><table class="tb"><thead><tr><th>the byte starts with</th><th>it is</th></tr></thead><tbody><tr><td>0</td><td>a whole character by itself</td></tr><tr><td>110</td><td>the first of two</td></tr><tr><td>1110</td><td>the first of three</td></tr><tr><td>11110</td><td>the first of four</td></tr><tr><td>10</td><td>not the first; it belongs to the one before</td></tr></tbody></table></div>
<p>The rest of the bits carry the character’s number. Do é by hand, with a pencil. Its number is 233, and in binary that’s 11101001. A one-byte character has seven free bits, and this needs eight, so it takes two bytes. Those have five free places and six free places. Fill them from the right:</p>
<pre>
number      00011 101001
pattern  110_____ 10______
bytes    11000011 10101001
hex         C3       A9
</pre>
<p>Which is what Python printed. This scheme is called <b>UTF-8</b> and nearly every web page uses it. Ken Thompson worked it out on a placemat in a New Jersey diner in 1992, and it has aged well. An old ASCII file is already a correct UTF-8 file, with nothing to convert. And if you land in the middle of a file, you can find the start of the next character: walk forward until a byte doesn’t begin with 10.</p>
<p>These are the four patterns with the range of numbers each is for. You’ll need the table in the lab.</p>
<div class="scroll"><table class="tb"><thead><tr><th>number, in hex</th><th>bytes</th></tr></thead><tbody><tr><td>0 to 7F</td><td>0xxxxxxx</td></tr><tr><td>80 to 7FF</td><td>110xxxxx 10xxxxxx</td></tr><tr><td>800 to FFFF</td><td>1110xxxx 10xxxxxx 10xxxxxx</td></tr><tr><td>10000 to 10FFFF</td><td>11110xxx 10xxxxxx 10xxxxxx 10xxxxxx</td></tr></tbody></table></div>
<details><summary>Try it on paper: € is 20AC. Which bytes?</summary><p>20AC is between 800 and FFFF, so three bytes, with 4 + 6 + 6 free places. In binary it is 0010 000010 101100. That gives 1110<b>0010</b> 10<b>000010</b> 10<b>101100</b>, which is E2 82 AC.</p></details>
${more(`${a('https://www.rfc-editor.org/rfc/rfc3629#section-3', 'section 3 of the UTF-8 standard')} is one page long and you can now read all of it. ${a('https://www.cl.cam.ac.uk/~mgk25/ucs/utf-8-history.txt', 'Rob Pike’s letter about the placemat')} is there too.`)}

<h3>9. How long is a text?</h3>
<p>After the last page you’d say: it depends on whether you mean characters or bytes. That’s nearly right.</p>
${run('One picture of a family. How long does Python say it is?', `
family = '👨‍👩‍👧'
print(family)
print(len(family), 'characters')
print(len(family.encode()), 'bytes')
for c in family:
    print(hex(ord(c)))
`)}
<p>It’s five characters. A man, a woman and a girl, and between them the character 200D, twice, which is invisible and means “join these two”. Your phone sees the five and draws one picture. So there are three answers to the question, and the third is what a person would say, looking at the screen: one.</p>
<p>It matters the day you build a sign-up form. The database allows 20 bytes for a name, you check for 20 characters, and somebody called Zoë with a long last name gets an error that you can’t reproduce. Or the database cuts the name off at 20 bytes, in the middle of the ë, and from then on the page shows a black diamond with a question mark. You’ve seen that diamond. Now you know who put it there.</p>

<h3>10. The same three bytes</h3>
<p>Take the bytes 72, 73 and 33. Read as text they say <code>HI!</code>. Read as the red, green and blue of a dot on the screen, they’re a dark, muddy yellow. Read as one number, the way we did with 300 a few pages ago, they’re 4,737,313.</p>
${run('Will all three lines come from the same bytes?', `
data = bytes([72, 73, 33])
print(data.decode())
print('red', data[0], 'green', data[1],
      'blue', data[2])
print(data[0] * 65536 + data[1] * 256
      + data[2])
`)}
<p>There’s nothing in the bytes that says which reading is right. The program that opens the file has to know beforehand. Usually it looks at the end of the file’s name, .txt or .png, and that’s only a label that anybody can change. Rename a photo to <code>photo.txt</code>, open it in an editor, and the editor will dutifully look up every byte of the sky in its list of letters.</p>
<p>That’s why formats like PNG put a few fixed bytes at the front. A careful program ignores the name and checks those.</p>
<p>It’s also enough to work out how big things are. A picture is a grid of dots, each with three bytes for its color. A phone photo of 4,000 by 3,000 dots comes to 4,000 · 3,000 · 3 = 36 million bytes. If you look, the file on your phone is about 3 million. The rest has been squeezed out, partly by throwing away what your eye wouldn’t notice, and F1 shows how the squeezing is done.</p>

<h3>11. Rows of sixteen</h3>
<p>You have the pieces. Before you write the real thing, look at exactly what it should print. This is <code>hexdump -C</code> on a file with twenty bytes in it, with the rows folded again:</p>
<pre>
00000000  48 69 2c 20 63 61 66 c3
          a9 21 20 49 74 20 77 6f
          |Hi, caf..! It wo|
00000010  72 6b 73 0a
          |rks.|
00000014
</pre>
<p>The number on the left is a position: how many bytes come before this row. It’s in hex as well, so the second row starts at 10, which is sixteen. In the middle are the bytes. On the right are the same bytes once more, looked up in the ASCII list, with a dot for anything that isn’t a visible character. That’s why the é shows up as two dots. The last line has only a position, and since it’s where the next byte would go, it’s also the size of the file: 14 in hex, twenty.</p>
<p>The one fiddly bit is the last row. It has four bytes and not sixteen, and the bar on the right should still stand under the bar above. So you build the middle part first, and then fill it up with spaces to the full width:</p>
${run('Where does the bar stand in the second row?', `
def row(part):
    middle = ''
    for b in part:
        middle += format(b, '02x') + ' '
    return middle.ljust(24) + '|'

print(row(b'Hi, cafe'))
print(row(b'rks'))
`)}
<p>I used eight bytes in a row to keep it narrow. Eight bytes at three characters each is 24, and <code>ljust(24)</code> puts spaces on the right until the text is that long. Take the <code>ljust</code> out and run it again, so that you know what it saves you from.</p>
<p>Now it’s your turn. The next page is the first lab.</p>

<h3>12. Two prices</h3>
<p>Here’s what the thing is good for. A shop has a list of prices, somebody has pasted a line into it from a web page, and since then one product can’t be found.</p>
${run('Do these two look the same to you?', `
a = 'price: 5'
b = 'price:\u00a05'
print(a == b)
`)}
<p>You can stare at those two lines all afternoon. Add two more and look at the bytes:</p>
${run('Which byte is different?', `
a = 'price: 5'
b = 'price:\u00a05'
print(a.encode().hex(' '))
print(b.encode().hex(' '))
`)}
<p>The first has <code>20</code> before the 5, an ordinary space. The second has <code>c2 a0</code>. You can take that apart now: it starts with 110, so it’s the first of two, and the number inside is A0, 160. That character is the “no-break space”. It looks exactly like a space and tells the browser not to start a new line there. Web pages are full of them, and they come along when you copy.</p>
<p>Most bugs of the kind “it’s right there and it says it isn’t” end like this one. When the screen and the computer disagree, look at the bytes.</p>

<h3>13. What kind of file is this?</h3>
<p>You’ve now looked at real files with your own tool, and you’ve seen that the first few bytes give most of them away. It would be nice if <code>peek</code> said so: “this is a PNG picture”.</p>
<p>With three kinds you’d write three ifs. The program that does this on Unix, <code>file</code>, knows thousands. Suppose you had such a list, sorted, a thousand entries long, and four bytes in your hand:</p>
<pre>
25504446  PDF document
47494638  GIF picture
504b0304  ZIP archive
89504e47  PNG picture
... and 996 more
</pre>
<p>How do you find yours? And how long does it take? For a thousand entries it hardly matters, since a computer does that before you’ve lifted your finger. But the same question comes back with a million customers and a billion messages, and there it’s the difference between an answer and a spinning wheel. So we’ll leave <code>peek</code> alone for a few pages and think about looking things up.</p>
${more(`${a('https://en.wikipedia.org/wiki/List_of_file_signatures', 'a long list of first bytes')}. A ZIP file starts with PK, after Phil Katz, who invented it. Try <code>peek</code> on a Word document and you’ll find his initials.`)}

<h3>14. One page at a time</h3>
<p>Leave the computer out of it for a moment and take a phone book, a thick paper one with a thousand pages, and look for one name.</p>
<p>You could start at page 1 and turn until you get there. Nobody does, but it works. If the name is on page 1 you’re done at once, and if it’s near the end you’ll turn a thousand pages.</p>
<p>Or you turn two pages at a time and you’re through in half the time. Is that right, though? You might flip straight past the page with the name on it. It’s still fine as long as you notice: when you land on a page where the names come after yours, go back one. Somebody who forgets this last step has a search that finds half of the people in the book, and it’ll pass every test in which the name happens to be on an even page.</p>
<p>A list of steps like this, exact enough that a machine could follow it, is an <b>algorithm</b>. We have two, and one of them was wrong until we repaired it.</p>
${run('For the last page of 1,000: how many looks each?', `
def one_by_one(page):
    looks = 0
    at = 0
    while True:
        looks += 1
        if at == page:
            return looks
        at += 1

for page in [0, 499, 999]:
    print('page', page, 'looks',
          one_by_one(page))
`)}

<h3>15. Tear it in half</h3>
<p>What do you really do with a phone book? You open it somewhere in the middle. You’re looking for Moore and you’ve landed at K. So Moore isn’t in the left half. You could tear that half off and throw it away.</p>
<p>What’s left is a phone book with 500 pages, and you do the same to it. Then 250. Then 125, 62, 31, 15, 7, 3, 1. That’s ten times opening the book, and then you’re holding the one page where Moore has to be, if he’s listed at all.</p>
<p>In a program you don’t tear anything. You keep two numbers, the first page that could still have the name and the first page after it that couldn’t, and you move them toward each other.</p>
${run('How many lines will it print for 1,000 pages?', `
page = 700
low, high = 0, 1000
while low < high:
    middle = (low + high) // 2
    print('pages', low, 'to', high - 1,
          'look at', middle)
    if middle == page:
        break
    if middle < page:
        low = middle + 1
    else:
        high = middle
`)}
<p>Follow the first three lines with your finger. The page it looks at is always the middle one, and after each look, half of the book is gone. Try other pages. Try 0 and 999. It never takes more than ten.</p>
<p>This is <b>binary search</b>, and if you only remember one algorithm from this course, make it this one. Hardly anybody has to write it at work, since every language comes with one. Interviewers ask for it anyway, because it’s ten lines long and there are so many ways to get those ten lines slightly wrong.</p>

<h3>16. What happens when the book gets thicker</h3>
<p>Ten looks against a thousand is nice. What happens with a bigger book is the real story.</p>
<div class="scroll"><table class="tb"><thead><tr><th>pages</th><th>one by one</th><th>two by two</th><th>halving</th></tr></thead><tbody><tr><td>1,000</td><td>1,000</td><td>500</td><td>10</td></tr><tr><td>2,000</td><td>2,000</td><td>1,000</td><td>11</td></tr><tr><td>1,000,000</td><td>1,000,000</td><td>500,000</td><td>20</td></tr><tr><td>1,000,000,000</td><td>1,000,000,000</td><td>500,000,000</td><td>30</td></tr></tbody></table></div>
<p>Double the book and the first two ways take twice as long. The third takes one more look, because the first look throws the extra half away again. For a billion pages it’s thirty.</p>
<p>How many times can you halve a number before you’re down to one? For 1,000 it’s about ten, because ten twos multiplied together make 1,024. Mathematicians call this the <b>logarithm</b> to the base 2 and write log₂ 1,000. You needn’t be afraid of the word. It’s the number of times you can tear the book.</p>
<p>Now you can see why programmers put “one by one” and “two by two” in the same drawer, even though one is twice as fast. Buy a computer that’s twice as fast and the difference between them is gone. There’s no computer you can buy that makes up for the difference between a billion and thirty.</p>
<p>Halving has a price, and people forget to mention it. It only works because the book is sorted. Somebody had to sort it, and whenever a new customer signs up, somebody has to squeeze the name in at the right place. If you need to look for one thing, once, in a heap that isn’t sorted, go through the heap. If you’re going to look a million times, sort first. A database makes the same bargain when you tell it to build an index: each new row costs a bit more, and each search costs next to nothing.</p>
${more(`${a('https://cs50.harvard.edu/x/weeks/3/', 'CS50’s week on algorithms')} is about searching and sorting. ${a('https://use-the-index-luke.com/', 'Use The Index, Luke')} is a free book about database indexes, for later. In this course, ${a('#res-F2', 'F2')} proves that binary search is right.`)}

<h3>17. In words first</h3>
<p>You’ll write the three searches yourself in a minute. Before that, write the third one down in plain English. Programmers call this <b>pseudocode</b>, and it has no rules except that every line must mean one thing.</p>
<pre>
1  open the book in the middle
2  if the name is on this page
3      you have found it
4  else if the name comes earlier
5      keep the left half, go to 1
6  else
7      keep the right half, go to 1
</pre>
<p>Read it the way a machine would, which is to say without helping. Look for somebody who isn’t in the book. You halve and halve and there’s one page left, and she’s not on it, and you keep the left half of one page, which is no pages. Go to line 1: open the book in the middle. What book?</p>
<p>There’s a line missing, and it has to go at the top:</p>
<pre>0  if there are no pages left, say no</pre>
<p>Lines 5 and 7 then go to 0 and not to 1. You’ve just fixed a bug that would have made the program hang, and you did it before there was a program. It cost a minute. Finding the same thing afterwards, in code that hangs only for customers who don’t exist, costs an evening.</p>
<p>Two questions catch most of these. After every “if”: what if not? After every “go back”: what makes this stop?</p>

<h3>18. What programs are made of</h3>
<p>Look at those eight lines again. Everything that a programming language has to offer is already in them. There are things to do, like “open the book”; in a program these are <b>functions</b>. There are forks, “if” and “else”, called <b>conditions</b>. At each fork stands a question that can be answered with yes or no, and such a question is called a <b>Boolean expression</b>, after George Boole, who worked out the algebra of yes and no in the 1850s. “Go to 0” is a <b>loop</b>. And “the book”, which means something different after each round, is a <b>variable</b>.</p>
<p>That’s nearly the complete list, in Python and C and in all the others. They spell it differently. When you read a program that you don’t understand, look for these five first, and you’ll find that you do understand most of it.</p>
<p>So here is the lab for the three searches. Write down in words what each of them does if the name isn’t there, and then translate your words.</p>

<h3>19. The fence</h3>
<p>Back to <code>peek</code>. You’ve got rows of sixteen. How many rows does a file with 16 bytes have? And one with 17?</p>
<p>Think of building a fence. It’s ten yards long, with a post every yard. How many posts do you buy? Most people say ten. You need eleven, because there’s a post at both ends. Ten gaps, eleven posts.</p>
<p>Programs get this wrong all the time, in both directions. Here’s one that should put a mark on every place in a row of five:</p>
${run('How many places get a mark?', `
row = [0, 0, 0, 0, 0]
place = 0

while place < len(row) - 1:
    row[place] = 1
    place = place + 1

print(row)
`)}
<p>The last one stays empty. The loop asks “can I still move?” and stops at the end, but there are four moves between five places, so it runs four times. The fifth mark has to be made after the loop. Or you change the question to <code>place &lt; len(row)</code>. Do one of the two, then try it on a row with one place, and on an empty row. One of your two repairs works on the empty row and the other one doesn’t.</p>
<p>It’s called an <b>off-by-one</b> error, or a fencepost error, and you find it with the smallest cases you can think of. For <code>peek</code> those are files with 0, 1, 15, 16, 17 and 32 bytes.</p>

<h3>20. A robot that can’t turn right</h3>
<p>By now <code>peek</code> does several jobs. It reads a file, cuts it into rows, writes the bytes, writes the letters, counts. If all that is in one long function it still works, and in three months you won’t want to touch it. How do you cut a program into pieces?</p>
<p>Stanford teaches this with a robot, and it’s a good way, because when a robot goes wrong you can watch it. The robot’s name is Karel. It lives on squared paper with walls around the edge, and it knows four things: move forward one square, turn left, pick up a beeper, put one down. A beeper is a small round thing that beeps.</p>
<p>It can’t turn right. But if it turns left three times it’s facing right:</p>
<pre>
def turn_right(robot):
    robot.turn_left()
    robot.turn_left()
    robot.turn_left()
</pre>
<p>That’s a small thing to do and it changes the robot for good. From here on it can turn right. You write <code>turn_right</code> and never think about the three turns again, the same way you say “make coffee” without going through the filter and the kettle. The word for this is <b>abstraction</b>. It sounds grand, and it means giving something a name so that you can stop thinking about how it’s done.</p>
${more(`${a('https://compedu.stanford.edu/karel-reader/docs/python/en/chapter1.html', 'the Karel book')} is short and free, and there’s a robot in it that you can drive in the browser.`)}

<h3>21. Pretend it’s already done</h3>
<p>You can build upward like that, from small words to larger ones. You can also start at the top. Here’s a job for the robot: on some squares of the bottom row there are towers of beepers, some high, some low. Bring them all to the lower right corner and come home.</p>
<p>That’s too much to hold in your head. So write it as though somebody had already done the hard parts for you:</p>
<pre>
def tidy(robot):
    collect_tower(robot)
    while robot.front_is_clear():
        robot.move()
        collect_tower(robot)
    put_everything_down(robot)
    go_home(robot)
</pre>
<p>Read it aloud. It’s a program and it’s also just what you’d tell a person. Two of the functions don’t exist yet, and that’s fine, they’re smaller than the job you had a minute ago. Now write <code>collect_tower</code>. If that’s too much as well, do the same thing again: up the tower, picking up; turn round; come down.</p>
<p>Cutting a job up like this is called <b>decomposition</b>. A piece is about right when you can say in one sentence what it does, and when you can see all of it without scrolling. (And do you see the fence? The first <code>collect_tower</code> stands before the loop. That’s the extra post.)</p>

<h3>22. Leave it how you found it</h3>
<p>There’s one mistake that nearly everybody makes with this robot, and it’s worth making slowly.</p>
<p>You write <code>collect_tower</code>. You try it on one tower. The robot climbs up, picks everything up, and stops at the top. It works. You put it into <code>tidy</code>, and the first tower goes well. Then the robot moves “forward”, and forward is up, and it walks into the ceiling.</p>
<p>So where’s the bug? The error comes from <code>move</code>, in <code>tidy</code>. But <code>tidy</code> is fine. What’s wrong is that <code>collect_tower</code> left the robot at the top of a tower facing the sky, and the loop took for granted that it would be back on the ground facing right.</p>
<p>The cure is to write two lines above every function before you write the function:</p>
<pre>
# Before: on the bottom row, facing right.
# After:  the tower is in the bag, and the
#         robot is where it was, facing right.
</pre>
<p>They’re called the <b>precondition</b> and the <b>postcondition</b>. In a loop, what’s true after one round has to be what the next round needs. If you have that written down, you can check it with a pencil.</p>
<p>The same thing happens far away from robots. A function opens a file and forgets to close it. Another one switches the database to a different time zone and doesn’t switch it back. Everything’s fine there, and something breaks an hour later in a place that has nothing to do with it. The third part of the lab is this robot, and those towers.</p>

<h3>23. It works. Would you want to change it?</h3>
<p>Your tool is right now, the robot has gone home, and there’s one more thing to look at before you publish anything. Here are three programs that do the same.</p>
${run('All three print the same thing. Which one would you rather change?', `
# one
print('beep')
print('beep')

# two
for i in range(2):
    print('beep')

# three
def beep(times):
    for i in range(times):
        print('beep')

beep(2)
`)}
<p>They’re all correct. Now somebody wants “ding”. In the first program you change two lines, and in a real program it’s forty, spread over nine files, and you miss one. In the second you change one line. In the third you also change one line, and everybody who calls <code>beep</code> gets the new sound without knowing that anything happened.</p>
<p>So there are two questions to ask about code, and CS50 asks them every week. Is it correct? And is it well designed? You answer the first with tests. For the second, think of a change that’s likely, and count the places you’d have to touch. Try it on <code>peek</code>: suppose somebody wants rows of eight in place of sixteen. How many places is that?</p>
<p>If you let an AI write the code, you’ll get one of these three in a second, and all of them pass the test. Somebody still has to look at it and say that the first one is going to be a nuisance next year. In an interview, that somebody is supposed to be you.</p>

<h3>24. Saying it out loud</h3>
<p>Knowing something and being able to say it are two different skills, and in an interview only the second one counts. Say each answer aloud before you open the box. It’ll feel silly. Do it anyway, and notice where you start to mumble, because that’s what you don’t know yet.</p>
<p>What helps is to have an order: how it works, an example with real numbers, what it costs, and when it doesn’t work.</p>
${ask('What’s the difference between linear and binary search?', 'Linear search goes through the items one after the other, so for a million items it’s up to a million looks. Binary search looks at the middle one and drops the half where the item can’t be, so for a million it’s at most twenty. It needs the items to be sorted, and it has to be able to jump to the middle. For a single search in unsorted data I’d just go through it. If I search often, I’d sort once, or use a hash table if I only ever need exact matches.', 'How do you find the first of several equal items? Why doesn’t this work on a linked list? (You can’t jump to the middle.) Where does a database do it? (In an index, which has hundreds of branches at each step and not two.)')}
${ask('What happens when you save text to a file?', 'Each character has a number in Unicode, and an encoding turns the numbers into bytes. With UTF-8 the ASCII characters take one byte and the others take two to four. The file has only the bytes in it. If whoever reads it assumes a different encoding, an é comes out as Ã©. So the encoding has to be written down somewhere or agreed on.', 'A user’s name is cut off and there’s a black diamond at the end. What happened? (It was cut after a number of bytes, in the middle of a character.)')}
${ask('How do you start on a problem you’ve never seen?', 'I say what goes in and what should come out, and I ask about what isn’t clear. How big is it, is it sorted, can it be empty? Then I do a small one by hand. I write the steps down in words, the simplest way first, and say what it costs. If that’s too slow I look for work that’s being done twice. Then I write the code, and test it with the smallest cases.', 'They give you a problem, and watch whether you do that.')}
${ask('You have a billion records. How would you search them?', 'First I’d ask what I’m searching by, and how often the data changes. If it’s by one exact key, an index does it: sorted, a billion is about thirty halvings, and in practice it’s four or five steps, because a block on disk holds hundreds of keys. If it doesn’t fit on one machine, I split the keys over several and need a rule that says which machine has which. Searching for a word inside texts needs a different structure, a list of records for every word. Every index makes writing slower, so I’d only build the ones I need.', 'What if one machine gets most of the searches?')}`,

project: { name: 'peek', goal: 'A command that shows the bytes inside any file: pictures, music, programs.', stages: [
 ['l6', 'the first row', `<p>Make a folder called <code>peek</code> and put a file <code>peek.py</code> in it. It starts out this small. A text goes in and its bytes come out:</p>${run('What does it print for the letter A?', `
text = 'Hi, A!'
line = ''
for b in text.encode():
    line += str(b) + ' '
print(line)
`)}<p>Change it so that the bytes come out in hex, two characters each. You saw how on the last page. Work out one of them on paper first, and check that the program agrees with you and not the other way round.</p><p>Then type <code>git init</code> and make your first commit. The history of this folder is going to be on your GitHub, and people do look at how a project grew.</p>`, ['A comes out as 41, and the space as 20.', 'I worked out one byte on paper first.']],
 ['S1-1', 'open a real file', '<p>Take <code>hexdump</code> from the lab and put it into <code>peek.py</code>. Up to now it has only seen text that you typed. Give it a file: <code>open(name, \'rb\').read()</code> gives you the bytes.</p><p>Try a photo, a PDF, and a program. The photo will be long, so print only the first five rows. Look at the first four bytes of each and write them down. You’ll need them two pages from here.</p>', ['peek shows a photo without an error.', 'I wrote down the first four bytes of three kinds of files.']],
 ['l19', 'six small files', '<p>Make the six files from the last page. This makes the one with 16 bytes: <code>open(\'f16\', \'wb\').write(bytes(16))</code>.</p><p>Before you run <code>peek</code> on them, write down how many rows each one should give. Remember that the size at the end is a line too, except for the empty file, where <code>hexdump</code> prints nothing at all. If one of your numbers is wrong, find out whether it was you or the program.</p>', ['All six give the number of rows that I wrote down first.', 'I kept the six files, and can run them again after each change.']]] },

tasks: {
'S1-1': { title: 'Lab, part 1: from numbers to a hex dump', task: 'Four functions. The first writes a number in any base from 2 to 16, so 13 in base 2 is <code>1101</code>. It’s the page about dividing by two, with the 2 replaced. The second goes the other way. The third gives the UTF-8 bytes of a character, and the fourth is <code>hexdump</code>.</p><p>Write the first one, press Run part 1, and read what the first red line says. It tells you what it tried and what it got back. Don’t write all four before you run anything.</p><p>For <code>utf8</code> you have to cut a number into groups of six bits. <code>n % 64</code> gives you the last six and <code>n // 64</code> throws them away. That’s the same trick as before, with 64 where the 2 was.',
  hints: ['Which number gives no digits at all, because the loop never starts?', 'Going the other way, from the left: you’ve read 10 and the next digit is 1. What do you do with what you have so far, before you add the 1?', 'In the hex dump, build the middle part first, then fill it up with spaces to its full width. Don’t forget the extra space after the eighth byte.'],
  done: ['4 of 4 for part 1.', 'I worked out the bytes of € on paper, and my function agrees.', 'I can go along one row of the dump and say what each part is.'] },
'S1-2': { title: 'Lab, part 2: three ways to find a name', task: 'The checker holds a book that you can’t see into. You can call <code>look(5)</code> and it tells you the name on page 5, and it counts how often you do that. Write the three searches. It’ll try the first page, the last page, a name that isn’t there, and a book with no pages.</p><p>Start with the slow one and get it green. For the third, draw a book of five pages, put a finger on <code>low</code> and one on <code>high</code>, and play it through once before you type.',
  hints: ['Two at a time, five pages: which ones do you look at? Write the numbers down. What about page 4?', 'In the third search, low is the first page that could still have the name, and high is the first one after it that can’t.', 'If it runs forever, print low and high in each round. They’ll stop moving, and you’ll see why.'],
  done: ['3 of 3 for part 2.', 'For each search I can say what it does when the name is missing, and how it notices.', 'I can say in one sentence why a book twice as thick costs the third search one look more.'] },
'S1-3': { title: 'Lab, part 3: the robot and the towers', task: 'Five functions for the robot, from <code>turn_right</code> up to <code>tidy</code>. The small ones are used by the larger ones, so go in order.</p><p>Before each function, write the two comment lines: what has to be true before, and what will be true after. Then look for the case that’s going to hurt. A row that’s one square long. A tower of height zero. A tower that goes all the way to the ceiling, so that the robot bumps its head before it runs out of beepers.',
  hints: ['Lay a row on paper in a world that’s one square wide. How many beepers? How many moves?', 'How does the robot know that it’s at the top, if the tower touches the ceiling?', 'After one round of the loop in tidy, where is the robot, and which way is it facing?'],
  done: ['4 of 4 for part 3.', 'None of my functions is longer than about six lines.', 'I tried a tower of height 0 and one up to the ceiling before the checker did.'] },
'S1-4': { title: 'With a pencil', task: 'Thirteen short questions, for paper. Do them away from the computer if you can; it only checks your answers. Most of them are things you’d be embarrassed not to know in an interview, like how many values fit into ten bits.</p><p>Here’s one to warm up. <code>1011</code> in binary: write 8, 4, 2, 1 above the digits, add up the ones that are on, and you have 8 + 2 + 1 = 11.',
  hints: ['For the bytes of a text, write under each character how many bytes it takes, using the table on the UTF-8 page.', 'For halving, write the sizes down until you reach 1, and count them.'],
  done: ['I wrote all the answers down before I checked any.', 'For each one I got wrong, I know which step it was.'] },
'S1-5': { title: 'For your GitHub: finish peek', task: 'Now make it something that a stranger can use. Your functions are all there. What’s missing is the part that reads the command line, and this is how it usually looks in Python:', teach: `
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
<p><code>sys.argv</code> is what was typed after <code>python3</code>, cut into words. If there isn’t exactly one file name, the program says how it should be called and gives back 2, which is how a command tells the shell that it was used wrongly. The last two lines look odd, and S2 explains them.</p>
<p>Then put it next to the real one. On a Mac or on Linux:</p>
<pre>
python3 peek.py photo.png > mine.txt
hexdump -C -v photo.png > real.txt
diff mine.txt real.txt && echo same
</pre>
<p><code>diff</code> prints the lines that are different. If it prints nothing, you’ve written a program that does what a standard Unix tool does, byte for byte. Try your six small files, a picture and a program.</p>
<p>After that, add one thing that <code>hexdump</code> doesn’t have. It could say what kind of file it is, from the first bytes. It could color the bytes that belong to one character. It could read a large file in pieces, so that a movie doesn’t have to fit into memory.</p>
<p>Last comes the README, and it’s the only part that most visitors will read. Say in one sentence what it does. Show how to run it, and show a few lines of what comes out. Say how you tested it, and what it can’t do. That last one makes people trust the rest.</p>
${more(`${a('https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-readmes', 'GitHub on READMEs')}, and ${a('https://docs.python.org/3/library/argparse.html', 'argparse')}, if you want options such as <code>-n 64</code>.`)}`,
  hints: ['If only the last line is different, look at the total, and at the empty file.', 'If text files work and pictures don’t, look at how you open the file.'],
  done: ['For five different files it gives the same as hexdump -C -v, and the README says which five.', 'The repository is public, and its commits show how the program grew.', 'I found something in a real file that surprised me, and the README has a sentence about it.', 'I can explain every line without looking anything up.'] },
'S1-6': { title: 'Tell somebody how a computer finds a name', task: 'Take two minutes and explain to somebody who doesn’t program how a machine keeps a list of names, and how it finds one of them so fast. Record it on your phone. Start with something they can picture, like the phone book.</p><p>Then listen to it once, which nobody enjoys, and record it again.',
  hints: ['If you catch yourself saying “basically”, you’ve skipped a step.'],
  done: ['I recorded it, listened to it, and recorded it again.', 'I told it to a person, and they could tell it back to me.'] }
}
});
window.RES.S1.viva = { ...window.RES.S1.viva, q: 'Somebody at work says: “The search is slow. Let’s buy a faster machine.” What do you ask them first? And what do you tell them?' };
}
