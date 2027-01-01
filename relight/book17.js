// N1 and X3 as books (CP-0054). See book1.js.
{
const { run, runjs, more, a, ask, OLD, box, c, tab } = window.BOOKKIT;
{
const o = OLD('N1');
BOOK('N1', {
why: `Your language runs, and it’s slow, since it thinks about each line again every time it gets there. In this project you write something that thinks once. It reads a program and writes another one, for a machine, and then it’s done and goes home. That’s a compiler. Yours writes WebAssembly, a small format of bytes that every modern browser can run at nearly the speed of C, so what you write here runs on your phone the same evening. You’ll write out a file byte by byte, and when one of them is wrong, the browser will refuse it and tell you where. The method comes from Robert Nystrom’s “Crafting Interpreters”, and the format from the official specification.`,
order: '1 2 3 4 N1-1 5 6 7 8 9 N1-2 10 N1-3 11 12 N1-4 13 N1-5 v',
lesson: `
<h3>1. Forty-four bytes</h3>
<p>Here’s a complete program. Save it as <code>first.mjs</code> and run <code>node first.mjs</code>.</p>
${c(`const b = new Uint8Array([
  0,97,115,109, 1,0,0,0, // "\\0asm", 1
  1,5, 1,96,0,1,127,     // type
  3,2, 1,0,              // one function
  7,5, 1,1,102,0,0,      // export "f"
  10,6, 1,4,0, 65,42, 11 // body: 42
])
const m =
  await WebAssembly.instantiate(b)
console.log(m.instance.exports.f())`)}
<p>It prints 42. Those numbers in the middle are a program, and a machine has just run it. There’s no text in there, and nobody has parsed anything. That’s what your compiler will write.</p>
<p>Change the 42 to a 43. Fine, it says 43. Now change it to 100. What do you get? It’s −28, and that’s a very good question to start with, because the answer’s two pages away and it’s where most people get stuck for a day.</p>

<h3>2. A pile of plates</h3>
<p>What does the machine on the other side know? It doesn’t know <code>while</code>, and it has no idea of names. It has a pile. You can put a number on top. And you can tell it to take the top two, add them, and put the sum back. For 2 + 3 · 4:</p>
${o.pre[1]}
<p>No brackets, and nobody had to know that multiplication comes first. The order of the instructions says it all. A machine that works like this is called a <b>stack machine</b>, and WebAssembly, <b>Wasm</b> for short, is one.</p>
<p>Your job is to say things like “while n isn’t zero, add it to s” in the words of that machine. The lab gives you the finished tree of a program, so you don’t have to parse again. You’ve done that.</p>
${box('Which instructions work out (2 + 3) · 4?', 'push 2, push 3, add, push 4, mul. Only the order has changed.')}

<h3>3. Why 100 gave −28</h3>
<p>A Wasm file’s full of numbers, and most of them are small. So they’re written the way you know from Git. Seven bits in each byte, and the top bit says that there’s more. Only, this time the lowest seven come first. 300 is 2 · 128 + 44. So first the 44 with the top bit set, AC in hex, and then 02.</p>
<p>And negative numbers? They’re in two’s complement, so −1 is all ones, as far as you like. But how does the reader know that it’s negative, when all he has is seven bits? He looks at the highest of those seven, bit 6. If it’s a 1, he fills up with ones to the left.</p>
<p>Now take 100. In binary it’s 1100100. Seven bits, it fits, and no further byte is needed. And bit 6 is a 1. So he fills up with ones and reads 100 − 128. There’s your −28.</p>
${run('Which of these come back wrong from the careless version?', `
def signed(n, careless=False):
    out = []
    while True:
        b = n & 127
        n >>= 7
        sign = b & 64
        done = (n == 0 and not sign
                or n == -1 and sign)
        if careless:
            done = n in (0, -1)
        out.append(b if done else b | 128)
        if done:
            return bytes(out)

def read(data):
    n = shift = 0
    for b in data:
        n |= (b & 127) << shift
        shift += 7
    if b & 64:
        n -= 1 << shift
    return n

for n in (2, 63, 64, 300, -1, -64, -65):
    d = signed(n)
    print(n, d.hex(' '), read(d),
          '| careless',
          read(signed(n, True)))
`)}
<p>So you may only stop when nothing’s left <i>and</i> bit 6 says the right thing. Only 64 and −65 go wrong here. If you test it with 1, 5 and 300, everything’s fine, and a week later your compiler makes a program in which 64 sheep are −64 sheep. Test at the edges.</p>

<h3>4. Boxes in boxes</h3>
<p>Every Wasm file starts with the same eight bytes: a zero, the letters asm, and the version. Then come sections. Each has a number that says what it is, then its length, then what’s in it. Since the length is in front, a program can step over a section that it’s never heard of. We need four:</p>
${o.tab[0]}
<p>But you can’t write a length before you know what’s coming. So you build from the inside out. First the instructions of a function. Then the function, with its length in front. Then the section, with its length in front of that.</p>
${o.pre[3]}
<p>Those are the bytes from the first page, made by a program. Two small helpers do nearly all of the work. One puts a length in front of something, and the other puts the number of things in front of a list. Use them everywhere, and never, ever write a length by hand. You’d be changing five numbers each time you add one instruction, and you’d forget the fourth.</p>

<h3>5. Left, right, sign</h3>
<p>Now the compiler. How do you translate a tree like 2 + 3 · 4? With one rule, and it’s so short that you might not believe it. Translate the left side. Translate the right side. Then write the sign.</p>
${o.pre[4]}
<p>It calls itself for the parts, and a number’s simply put on the pile. Three lines.</p>
<p>Why is it always right, even for a tree with a thousand nodes? Because the code for each piece leaves exactly <i>one</i> more number on the pile than there was before. For a number that’s clear. For a sum, the left side leaves one, the right side leaves one, and <code>add</code> takes two and leaves one. So if it’s true for the parts it’s true for the whole. That’s the row of dominoes from F2, and you’ve just proved a compiler correct. A small one, but still.</p>

<h3>6. The browser counts too</h3>
<p>The people who made Wasm turned that argument into a check. Before anything runs, the browser goes through each function once and keeps count of what’s on the pile. If an instruction would reach for something that isn’t there, or if there’s something left over at the end, the whole file is refused.</p>
<p>That’s strict, and it’s a gift, twice over. While it’s running nobody has to check any more, which is part of why it’s so fast. And for you it means that if you forget an <code>add</code>, you don’t get a wrong answer on a Tuesday in March. You get a message, right away, with a place in it.</p>
${box('How high does the pile get for 1 + (2 + (3 + 4))? And for ((1 + 2) + 3) + 4?', 'Four, and two. In the first one, all the left sides are lying there and waiting for their right ones.')}

<h3>7. No more names</h3>
<p>In the finished file variables don’t have names. They have numbers. First the parameters, 0, 1, 2, and then all the others. <code>local.get 0</code> puts number 0 on the pile. The compiler remembers which name has which number, and when it’s done it forgets all of them.</p>
<p>What about an x inside that hides an x outside? You need the little tables with links again. But there’s a nice difference. In your interpreter they were there while the program ran. Here they’re only there while you translate. In the result, there are simply two different numbers.</p>
${c(`let x = 1;                  // number 0
if (1) { let x = x + 10; }  // number 1
return x;                   // number 0`)}
<p>Look at the second line. Which x is on the right? The one outside, since the new one isn’t there yet. So translate the right side <i>first</i>, and only then put the new name into the table. The other way round, you’d be reading number 1, which still has a zero in it.</p>

<h3>8. You can only leave</h3>
<p>A real processor can jump anywhere. Wasm can’t, and that’s on purpose. There are only blocks, and all you can do is leave one. If you leave a <code>block</code>, you go on behind its end. If you leave a <code>loop</code>, you go back to its beginning. (Yes, “leave” is an odd word for that.) <code>br 0</code> leaves the innermost one around you, <code>br 1</code> the one around that, and <code>br_if</code> only does it when the number on the pile isn’t zero.</p>
<p>A <code>while</code> has to do both, get out when it’s over and go back after each round. So it takes two, one inside the other:</p>
${o.pre[6]}
<p><code>i32.eqz</code> asks “is it zero?”, and turns true and false around. Go through it with a condition that’s false right from the start. It gives 0, <code>eqz</code> makes a 1 of it, and <code>br_if 1</code> is out of there. The body never runs.</p>
<p>Why are they so strict about jumping? Because of the counting. If you could come to the same place from anywhere, the pile might have a different height each time. Like this, one pass over the code is enough.</p>
${box('You’d like to add <code>break</code>. You’re in a while, and in there you’re in an if. Which number does <code>br</code> need?', '0 would leave the if, 1 would go round the loop again, and 2 gets you out. So 2. An if is a block too, and that’s what people forget. The compiler has to count how many it’s opened since the while.')}

<h3>9. The one further down</h3>
<p>To call a function, put the arguments on the pile, and then <code>call</code> with the function’s number. They turn into its variables 0, 1 and 2.</p>
<p>But what if it’s defined further down? You don’t know its number yet. And two functions may call each other, so sorting them doesn’t help. So go over the program twice. The first time, only collect the names and hand out the numbers. The second time, translate what’s in them.</p>
<p>And you get a present with it. If somebody mistypes a name, or forgets an argument, you notice while you’re translating, before anything runs. Python only tells you when it gets to that line, and that may be in three weeks.</p>
<p>One more thing. Every function has to leave one number on the pile. What if somebody’s forgotten his <code>return</code>? Write <code>i32.const 0</code> at the very end, always. If there was a return before it, nobody ever gets there.</p>

<h3>10. Three ways to be too clever</h3>
<p>If the program says 60 * 60 * 24, you could work that out yourself, and write 86,400. Then the machine doesn’t have to do it a million times. It’s called <b>constant folding</b>, and it’s the smallest of all optimizations. What could go wrong with it? Three things.</p>
${o.pre[8]}
<p>The machine calculates with 32 bits. 100,000 · 100,000 runs over, and it gives 1,410,065,408. If you work it out with ordinary JavaScript and write down ten billion, your “faster” program has another result. And it gets nastier, as the third line shows. JavaScript has only 53 bits for a whole number, so with large ones the last digits are gone <i>before</i> you cut. There’s a function for it, <code>Math.imul</code>.</p>
<p>The second is an error that disappears. 1 / 0 stops the program. If you put some number there, a program that used to stop goes on with nonsense. So leave it alone.</p>
<p>And the third is <code>f() * 0</code>. That’s zero, isn’t it? But maybe f prints something. Or never ends.</p>
<p>The same results, the same errors, the same effects. Whenever you swap a piece of code for a better one, ask those three. Most bugs in the optimizing parts of big compilers are one of them.</p>
${box('May you turn x * 2 into x + x? And f() * 2 into f() + f()?', 'The first, yes. The second calls f twice.')}

<h3>11. Four hundred strangers</h3>
<p>How do you know that it’s right? The lab writes four hundred random programs. Each one goes through your compiler, and also through a simple interpreter that’s slow, and so plain that you can believe it. Then the results get compared. Real compilers are tested like this.</p>
<p>When one fails, it may be forty lines long. Don’t start reading it. Take out a statement and see whether it still fails. Then another. At the end there are usually two or three lines left, and you’ll see it at a glance. You even know how to let a program do that for you.</p>
${more(`${a('https://webassembly.github.io/spec/core/binary/index.html', 'The binary format')} in the specification, and ${a('https://developer.mozilla.org/en-US/docs/WebAssembly', 'MDN on WebAssembly')}.`)}

<h3>12. Things to try</h3>
<p>Take the output for a function with a loop in it, and write down for each byte what it means. All of them. It takes an hour, and after that it’s only a file.</p>
<p>Take one <code>i32.add</code> out of the output. What does the browser say? And when, when it’s loading the file or when it’s running it?</p>
<p>Does folding really make anything faster? Measure a loop with and without. If you don’t see a difference, find out why. (You’re not the only compiler in the room.)</p>
<p>And test your numbers with everything from −70,000 to 70,000. It takes less than a second, and then you never have to think about it again.</p>

<h3>13. Saying it out loud</h3>
${ask('What does a compiler do?', 'It translates a program into another language, usually that of a machine, with the same meaning. First it reads the text into a tree, and works out which variable and which type each name has. Then it generates code, often by going through the tree, left side, right side, operator. In between most compilers improve the program: constants worked out, unused things removed, values kept in registers. Since it sees the whole program beforehand, it finds errors before anything runs.', 'How’s that different from an interpreter? Where does a JIT fit in?')}
${ask('What is WebAssembly, and when would you use it?', 'A compact binary format for a simple stack machine, which browsers check once and then turn into machine code. So code from C, C++ or Rust runs in a page at nearly its normal speed, in a closed box. I’d use it for heavy calculation, such as pictures, video, physics or games, or to bring an existing library to the web. Not for changing the page, since each call between it and JavaScript costs something.', 'Why can it be checked in a single pass? (You can only leave blocks, so the height of the stack is known everywhere.)')}
${ask('How do you test a compiler?', 'With random programs, against something simple that I trust, for example an interpreter for the same language. If they disagree, I let the computer shrink the program. Then there’s a collection of small programs for the edges: numbers around 64 and 128, overflow, division by zero, variables that hide others, loops that never run. And every bug that was ever found gets its own test.', 'What if the two agree, and are both wrong?')}`,
project: { name: 'wasmc', goal: 'A compiler that turns your programs into a file that any browser can run.', stages: [
 ['l4', 'the smallest one, explained', '<p>Take the forty-four bytes from the first page, and go through them with what you know now. Point at each one and say what it is.</p><p>Then repair the 100. Two bytes, E4 and 00. But if you only put those in, it still won’t run. Which two lengths have to change as well?</p>', ['I can point to each section in the bytes.', 'It prints 100, and I know which other bytes I had to change.']],
 ['N1-2', 'a race', '<p>Write a program in your language that counts the primes below a million, and compile it. Write the same one in plain JavaScript. And run it through the slow interpreter that the lab uses to check you.</p><p>Before you start the clock, write down who’ll win, and by how much. People are usually wrong about the second place.</p>', ['All three give the same answer.', 'I have a table with the times, and my guess beside it.']],
 ['N1-3', 'a page for everybody', '<p>One web page. A box for the program, a button, the result, and below it the bytes that your compiler made, in hex, like in <code>peek</code>. Put it on GitHub Pages.</p><p>If there’s a mistake in the program, the message has to appear on the page, with its line.</p>', ['It works on my phone.', 'A program with a mistake in it shows a message with the line.']],
 ['N1-5', 'something that it couldn’t do', '<p>Build the feature from your page, and let the random programs go looking for mistakes in it. Then the README: one small program, its tree, and its bytes, with a word of explanation for each. That picture is the best thing you can show anyone who asks what a compiler does.</p>', ['The README has a link to the page, and the tests run on GitHub.', 'I told the way from a line of text to a running instruction out loud.']]] },
tasks: {
'N1-1': { title: 'Lab, part 1: numbers, and the frame', task: 'The short numbers first, without a sign and with one. Then the frame around them, so that a browser accepts the file.</p><p>300 in binary is 10 0101100. Take the last seven bits, set the top bit for “there’s more”, then the rest. With that example you’ve got the whole function. For the one with a sign, test 63, 64, −64 and −65 before you believe it.',
  hints: ['One function puts a length in front of something. Use it everywhere.', 'With a sign, look at what’s left <i>and</i> at bit 6 of the byte that you’re about to write.'],
  done: ['4 of 4 for part 1.', 'I wrote out the 44 bytes on paper before I ran anything.'] },
'N1-2': { title: 'Lab, part 2: the compiler', task: 'A program with loops and functions goes in, and bytes come out that the browser runs at full speed.</p><p>Do 1 + 2 by hand: 41 01, 41 02, 6A. Then a function that does this for every sum. And then go on with one kind of statement at a time, and run the checks each time.',
  hints: ['One function for expressions and one for statements. Each of them gives back a list of bytes.', 'A pile of tables from names to numbers, and a single counter for the whole function.', 'If the browser refuses your file, make the program smaller until it’s the smallest one that’s still refused.'],
  done: ['6 of 6 for part 2.', 'I wrote down the numbers of all the variables in the example with the two x’s.'] },
'N1-3': { title: 'Lab, part 3: working it out beforehand', task: 'If the program says 2 * 3, you may write a 6. If it says <code>f() * 0</code>, you may not write a 0.</p><p>Make a list: what may one work out beforehand, and what not? Then look for an example <i>against</i> each of your rules. If you find one, the rule was wrong.',
  hints: ['Do the parts first and then look at the whole.', 'There are two divisions that have to stay. Which?'],
  done: ['3 of 3 for part 3.', 'I know by how many bytes one of my own programs got shorter.'] },
'N1-4': { title: 'With a pencil', task: 'Eight questions about bytes and jumps. Write down what’s on the pile after each instruction.</p><p>One to begin with: 100 without a sign fits into seven bits, so it’s one byte. 200 doesn’t, so two. The borders are at 128 and 16,384.',
  hints: ['When you count bytes, write out every one of the section, also its length.'],
  done: ['I got all 8 in the end, and wrote a line about each one that I had wrong.'] },
'N1-5': { title: 'Something that it can’t do yet', task: 'Choose one: <code>for</code> loops, or <code>and</code> and <code>or</code> that don’t look at their right side when they needn’t, or texts. Write a page before any code. What does it mean exactly, which bytes does it turn into, and how would the random programs notice a mistake in it? Then build it.</p><p>Take <code>and</code>. What should <code>0 and f()</code> do? Write down three odd cases like that.',
  hints: ['For <code>and</code>: what’s on the pile if the right side is skipped?'],
  done: ['I wrote it before any code, and marked it afterwards.'] }
}
});
}

{
const o = OLD('X3');
BOOK('X3', {
why: `You’ve made a language and a compiler, and in this last one of the series you’ll make something small and beautiful: a calculator with names in it, one that points at your mistake with a little arrow. I’d like you to take away the ideas that are behind all such programs, because you’ll need them in places where nobody says “language”. A search box that understands AND and OR. A formula in a spreadsheet. The console of your game. There’s one trick in here that replaces ten functions by a single one, and once you’ve seen it you won’t want to write parsers in any other way. The grammars come from MIT’s 6.005, and the trick is from Vaughan Pratt, by way of Robert Nystrom’s book. If you haven’t done the last two projects, that’s fine too. Everything you need is here.`,
order: '1 2 3 4 X3-1 5 6 X3-2 7 X3-3 8 X3-4 9 v',
lesson: `
<h3>1. Words, and where they were</h3>
<p><code>total &lt;= 3*x</code>. You see total, less or equal, three, times, x. Your program sees twelve characters. So the first thing is always to put letters together to words, <b>tokens</b>, and this time we’ll let patterns do it.</p>
${o.pre[0]}
<p>Swap the two in <code>&lt;=|&lt;</code> and run it again. Now it finds a <code>&lt;</code> and then doesn’t know what to do with the <code>=</code>. The longest one has to come first.</p>
<p>And look at the numbers at the end of each line. That’s where each word stood. It costs you nothing to keep them, and without them all you’ll ever be able to say is “error”. With them it’s “line 1, column 3: I don’t know what to do with this $”. People judge a whole language by that.</p>

<h3>2. Somebody has to count</h3>
<p>Can you check with patterns like these whether the brackets in <code>((3))</code> are right? You’d have to count how many are open, and a pattern can’t count, not without a limit. You proved that in <code>minigrep</code>.</p>
<p>So describe the language with rules that may use themselves:</p>
${o.pre[1]}
<p>An expression is a number, or a bracket, an <i>expression</i>, and a bracket. That’s called a <b>grammar</b>. Turn the rule into a function, and it calls itself. And who’s counting the open brackets now? The calls that haven’t come back yet. The pile of plates from F1 does it for you.</p>

<h3>3. Five minus three minus one</h3>
<p>It’s 1. You go from left to right. But if a rule just says “expression minus expression”, then 5 − (3 − 1) = 3 would be fine as well. So a grammar has to say two more things. Who holds on more tightly? Times before plus. And in a row of the same sign, where do you start? With minus on the left. With powers on the right: 2<sup>3<sup>2</sup></sup> is 2<sup>9</sup>.</p>
<p>You know one way to get that right, a function for each level. Sums are made of products, products are made of powers, and so on. JavaScript has about twenty levels. So to read a single 7, twenty functions call each other, one after the other, and each one says “not mine, ask him”. It works, but it’s a bit silly.</p>

<h3>4. Pratt’s trick</h3>
<p>In 1973, Vaughan Pratt had a better idea. Give each sign a number for how tightly it holds on. Then one function’s enough.</p>
${run('Predict the trees. Then make minus start on the right, and look at the first one again.', `
POWER = {'+': 1, '-': 1, '*': 2, '^': 3}

def parse(tokens, least=0):
    t = tokens.pop(0)
    if t == '(':
        left = parse(tokens)
        assert tokens.pop(0) == ')'
    elif t == '-':
        left = ('neg', parse(tokens, 3))
    else:
        left = t
    while tokens and POWER.get(
            tokens[0], -1) >= least:
        op = tokens.pop(0)
        p = POWER[op]
        nxt = p if op == '^' else p + 1
        left = (op, left,
                parse(tokens, nxt))
    return left

for s in ('5 - 3 - 1', '1 + 2 * 3 ^ 2',
          '( 1 + 2 ) * 3', '2 ^ 3 ^ 2'):
    print(s, ' ', parse(s.split()))
`)}
<p>Go through 5 − 3 − 1 slowly, with a finger. You read the 5. There’s a minus, with strength 1. So you need a right side, and you call yourself and say: “get me one, but don’t touch anything weaker than 2”. That call reads the 3, sees a minus with strength 1, and says “not for me”. It comes back with just the 3. You’ve got 5 − 3. And the loop goes on, and there’s the next minus.</p>
<p>Now change the <code>p + 1</code> to <code>p</code>. The call would have said “strength 1? sure”, and taken 3 − 1 along. One little plus decides whether 5 − 3 − 1 is 1 or 3. And for the power, it’s just what you want.</p>
${box('Put in a comparison, so that <code>1 + 2 &lt; 3 * 4</code> works. Which strength does it get?', 'Below plus, so that the sums are finished first. Move the others up: 1 for the comparison, 2 for plus and minus, 3 for times, 4 for the power. You only changed a table.')}

<h3>5. The arrow</h3>
<p>What should it say when something’s wrong? Three things: what you expected, what was there, and where. “1:9: expected ) but the text ended.” And then draw an arrow under the place. You’ll see that it changes how the whole program feels.</p>
<p>And after that? If you stop at the first mistake, somebody with five of them has to start your program five times. So skip ahead until you’re somewhere you know your way around, after the next semicolon say, and go on from there. But don’t complain about things that are only wrong because of the first mistake. Nobody’s ever been grateful for a list of ninety errors with one cause.</p>
<p>Think about when each kind can be found at all. A missing bracket, while you’re reading. A name that nobody knows, before it runs. A division by zero, only when it happens. The earlier, the better for everyone.</p>

<h3>6. Which x?</h3>
<p>Your calculator gets names. <code>x = 3</code>, and then <code>f(a) = a * x</code>. Now there may be an x where f was written, and another one where f is called. Which one counts?</p>
${o.pre[3]}
<p>If you’ve done the language project, you know it. A function looks where it was <i>written</i>. So it has to hold on to that table, even when everyone else has left. Nearly every language does it like that. Some old ones didn’t. In those, what a function meant depended on who called it, and people wrote whole books about how to stay alive in them.</p>
<p>The mean thing is that if you take the wrong table, most of your tests still pass. So write the test with the two x’s first.</p>

<h3>7. Flat is faster</h3>
<p>You can work out a formula directly on the tree. But each node of it is somewhere else in memory, and you know since F1 what that costs. So if the same formula gets used a million times, turn it into a flat list of instructions first.</p>
${run('Keep track of the pile in your head for 3 * (y + 1), with y = 4.', `
def compile_(t):
    if isinstance(t, tuple):
        op, l, r = t
        return (compile_(l) + compile_(r)
                + [(op,)])
    return [('push' if isinstance(t, int)
             else 'load', t)]

def execute(code, env):
    stack = []
    for op, *arg in code:
        if op == 'push':
            stack.append(arg[0])
        elif op == 'load':
            stack.append(env[arg[0]])
        else:
            r, l = stack.pop(), stack.pop()
            stack.append({
                '+': l + r, '-': l - r,
                '*': l * r}[op])
        print(f'{op:5}{str(*arg):3}',
              stack)
    return stack.pop()

tree = ('*', 3, ('+', 'y', 1))
print(execute(compile_(tree), {'y': 4}))
`)}
<p>Left side, right side, sign. Each piece leaves one more number on the pile, and so it always comes out right.</p>
<p>And which of the two that come off is the right-hand one? The first. It was put there last. With a plus you’d never notice if you had them the wrong way round. You remember what to test with.</p>
<p>Python does just this, by the way. Try <code>import dis; dis.dis(lambda y: 3 * (y + 1))</code> on your own machine. You’ll be able to read it.</p>

<h3>8. While you’re typing</h3>
<p>Your editor colors your code as you type. It can’t read ten thousand lines again at each key. And there’s something worse. While you’re typing, your program is nearly always <i>wrong</i>. There’s a bracket open, a name that’s half there. And it’s supposed to make sense of that.</p>
<p>So it keeps the old tree. You’ve changed one character, in one place. Only what touches that place is read again, and all the rest of the tree is used once more. It’s the same idea as in Git, where one changed file makes a few new objects and everything else stays. It’s called an <b>incremental parser</b>, and the one in many editors is called Tree-sitter. In the last exercise you’ll let it loose on a real file, and measure what it saves.</p>
${more(`${a('https://tree-sitter.github.io/tree-sitter/', 'Tree-sitter')}, and once more ${a('https://craftinginterpreters.com/', 'Crafting Interpreters')}, chapters 4 to 6, 11 and 17.`)}

<h3>9. Saying it out loud</h3>
${ask('How does a parser know that multiplication comes before addition?', 'Either it’s in the grammar: a sum consists of products, and each level has its own function that calls the next stronger one. Or each operator has a number for its strength, and one function takes a right side that only contains stronger operators. That’s Pratt’s method. For operators that group to the left, the right side has to be strictly stronger, and for those that group to the right, equal is enough.', 'Go through 5 − 3 − 1 with it. What changes for 2 ^ 3 ^ 2?')}
${ask('Users of your product want to type formulas. How do you build it?', 'Not with eval, since that would run whatever they type. I’d write down a small grammar: numbers, names, operators, and a list of allowed functions. A scanner that keeps positions, a Pratt parser, a tree. Then check the names before anything runs, so that the message comes when they save and not at night. And limits on the length and the depth, because the formula comes from strangers. Good messages matter more than speed here.', 'The same formula runs over a million rows. What now? (Compile it once to a flat list, or to SQL.)')}
${ask('Why do editors use something other than the compiler’s parser?', 'Because the text is usually wrong while somebody’s typing, and because there’s no time to read it all again for each key. An incremental parser keeps the old tree, reads only what the change touches, and puts an error node where it can’t make sense of something, so that the rest still works. A compiler wants a correct program, and may take its time.', 'What can a syntax tree not tell you? (Which function a call really reaches, or what type something has.)')}`,
project: { name: 'calc', goal: 'A calculator for formulas with names, whose error messages point at the right place.', stages: [
 ['X3-1', 'the arrow', `<p>Take your parser, and let it draw a little arrow under the mistake:</p>${c(`> 3 * (4 + )
           ^ expected a number,
             a name or (`)}<p>Then type ten wrong formulas, as silly as you can, and see whether the arrow’s always where you’d have put it yourself.</p>`, ['Ten wrong formulas, and the arrow’s right each time.', '<code>2^3^2</code> gives 512, and <code>5-3-1</code> gives 1.']],
 ['X3-2', 'names and functions', '<p>Add <code>x = 3</code>, and then functions, like <code>f(a) = a * x</code>. And what should happen to f if somebody changes x afterwards? There are two sensible answers. Choose one, write it down, and make a test of it.</p>', ['A function can call itself.', 'An unknown name is reported, with its place.']],
 ['X3-3', 'two ways, one answer', '<p>Work out each formula twice, on the tree and with your flat list. If they ever differ, print the formula and stop. Let that run over 10,000 random ones. Then measure which is quicker, for one that’s used once and for one that’s used a million times.</p>', ['10,000 random formulas, and no difference.', 'I put a mistake in on purpose, and it was found.']],
 ['X3-4', 'show it', '<p>Make it a command that remembers what you typed, or a small web page. In the README, put one example with the arrow, and the grammar, in ten lines. And check that the grammar in the README really is what the program does.</p>', ['The grammar in the README is the one in the program.', 'I explained Pratt’s trick out loud, with 5 − 3 − 1.']]] },
tasks: {
'X3-1': { title: 'A parser with one function', task: 'A calculator that reads formulas. <code>1 + 2 * 3</code> turns into <code>(+ 1 (* 2 3))</code>, and <code>1 +</code> gives you a message that points at the right place.</p><p>Only numbers and plus at first. Then give each sign its strength. The test for the order is <code>5 - 3 - 1</code>, and it has to turn into <code>(- (- 5 3) 1)</code>.',
  hints: ['Let the scanner note the line and the column, and add one last token for the end.', 'For a sign with strength p, the right side is read with p or with p + 1. Which of the two starts on the left?'],
  done: ['All checks pass.', 'I wrote down the grammar, with the strength of each sign.', 'I did <code>1 - 2 - 3</code> and <code>2 ^ 3 ^ 2</code> by hand, with the calls that were open at each moment.'] },
'X3-2': { title: 'From a calculator to a language', task: 'Names, blocks, conditions, loops, and functions that remember where they were written. It’s small, and it’s a whole language.</p><p>Start with <code>let x = 2; print x * 3;</code>, which has to give [6]. Then blocks. And for functions, the test is a counter that gives 1, 2, 3.',
  hints: ['A function is its parameters, its body, and the table in which it was <i>made</i>.', '<code>return</code> has to get out of several things at once. What in JavaScript can do that?'],
  done: ['All checks pass.', 'I wrote a program with a function that gives back another one, and drew the tables while it runs.', 'I wrote a small simulation in my own language, and it prints each step.'] },
'X3-3': { title: 'Tree against list', task: 'The same formula, worked out in two ways: directly on the tree, and with simple instructions and a pile. For thousands of random formulas, both have to give the same.</p><p>Do <code>2 - 3</code> by hand: push 2, push 3, sub. Which one’s on top? Then the function for plus and minus, and only then the rest.',
  hints: ['What’s on the pile after the left side, after the right side, and after the sign?'],
  done: ['All checks pass.', 'I wrote the instructions for <code>(a + 2) * -b</code> by hand, with the pile after each.', 'I timed a million rounds with both.', 'I made a version that works out constant parts beforehand, and it still agrees on all the random ones.'] },
'X3-4': { title: 'What your editor does all day', task: 'Use the library that’s in many editors, and measure what it saves not to read everything again.', teach: `
<p>Install the Python or JavaScript version of Tree-sitter, with the grammar for JavaScript. Read a file of three lines first, print the tree, and find out what a function is called in there. Then take a big one, for instance <code>js/tb/engine3d.mjs</code> from your own site, walk through the tree, and list each function and method with its line.</p>
<p>Then change one character in the middle. Tell the old tree about it with <code>edit</code>, parse again with the old tree in hand, and compare the time with reading everything from scratch. A hundred times each, and take the middle one.</p>`,
  hints: ['<code>changed_ranges</code> shows you what’s different between the two trees.'],
  done: ['I have the list of functions with their lines.', 'I have both times, with the size of the file.', 'I found something about the code that the tree can’t tell me.'] }
}
});
}
}
