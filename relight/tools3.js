// Part 5, rewritten from the first line to the last (CP-0043): N2 a programming language, N1 a compiler.
{
const { more, a, run, ask, tryit, talk, work, tb } = GROW, sh = t => `<pre>\n${t}\n</pre>`;

/* ---------- N2 ---------- */
Object.assign(window.RES.N2, {
why: `You have written programs for years. In this module you write the program that <b>runs</b> programs. The language is called Lox. It was designed by Robert Nystrom for his book <i>Crafting Interpreters</i>, and it has everything that you know from Python or JavaScript: variables, loops, functions, classes, inheritance. When you have built these things yourself, many riddles of other languages disappear: why a function remembers variables, what <code>this</code> is, and where the message “undefined variable” comes from. The module follows chapters 4 to 13 of the book.`,
lesson: `
<h3>1. Four passes</h3>
<p>This is a program in Lox:</p>${sh(`var a = 1;
while (a < 4) {
  print a;
  a = a + 1;
}`)}
<p>For your interpreter it is at first only a text, one character after the other. It works on it in four rounds, called <b>passes</b>:</p>
<ol><li><b>Scan:</b> put the characters together to small pieces, the <b>tokens</b>: <code>while</code>, <code>(</code>, <code>a</code>, <code>&lt;</code>, <code>4</code>.</li><li><b>Parse:</b> find out how the pieces belong together. The result is a tree.</li><li><b>Resolve:</b> find out for each name which variable it means.</li><li><b>Run:</b> walk through the tree and do what it says.</li></ol>
<p>Why not all at once? Because each pass can rely on the one before it. The parser never sees a comment, since the scanner has removed them. The last pass never sees a missing bracket. So each pass stays small, and you can test it alone.</p>
<p>That also explains why there are two kinds of errors. A missing bracket is found in pass 2, <b>before</b> anything has run. So the program prints nothing at all. Adding 1 to a text is found only when that line runs, and by then the program may have printed ten lines. You know both from Python: <code>SyntaxError</code> and <code>TypeError</code>.</p>
${tryit('A program has a print in line 1 and a missing bracket in line 9. Is line 1 printed?', 'No. The parser reads the whole program before the first line runs.')}

<h3>2. Tokens</h3>
<p>Go through the characters from left to right. Take as many as belong together, note what they are, and go on.</p>
${run('What happens with <=, with “classes”, and with 12.?', `
words = {'class', 'while', 'print'}
def scan(text):
    i, line, out = 0, 1, []
    while i < len(text):
        c, start = text[i], i
        if c == '\\n': line += 1
        if c.isspace():
            i += 1; continue
        if c.isdigit():
            while text[i:i+1].isdigit():
                i += 1
            if (text[i:i+1] == '.' and
                    text[i+1:i+2].isdigit()):
                i += 1
                while text[i:i+1].isdigit():
                    i += 1
            kind = 'number'
        elif c.isalpha():
            while text[i:i+1].isalnum():
                i += 1
            kind = ('word' if text[start:i]
                    in words else 'name')
        else:
            two = text[i:i+2]
            i += 2 if two in ('<=', '==') \\
                else 1
            kind = 'sign'
        out.append((text[start:i], kind))
    return out

for t in ('a<=3.5', 'classes class', '12.'):
    print(scan(t))
`)}
<p>Three rules settle nearly everything, and you can see them at work above:</p>
<ul><li><b>The longest piece wins.</b> <code>&lt;=</code> is one token and not two. <code>classes</code> is a name, although it begins with <code>class</code>. So first read the whole word, and only then ask if it is a special one.</li><li><b>Look ahead only as far as you must.</b> In <code>12.</code> the dot doesn’t belong to the number, since no digit follows. To know that, you look at two characters.</li><li><b>Count the lines everywhere,</b> also inside texts and comments. Otherwise every later message names the wrong line, and nobody trusts it any more.</li></ul>
${tryit('How many tokens are these, and which: print"a b"==c;', 'Five: print, "a b", ==, c and the semicolon. A blank inside a text belongs to the text. Blanks between tokens aren’t needed if it is clear without them.')}

<h3>3. The tree</h3>
<p><code>1 + 2 * 3</code> has five tokens in a row. But the multiplication belongs together first. A tree shows it:</p>${sh(`    +
   / \\
  1   *
     / \\
    2   3`)}
<p>To run it, begin at the bottom: 2 * 3, then 1 + 6. The brackets that you don’t write are in the shape of the tree.</p>
<p>How do you build it? With one function for each strength. <code>term</code> takes care of + and −, and <code>factor</code> of * and /. Each one first calls the function for the <b>next stronger</b> level, and then looks if one of its own signs follows. You saw this in the calculator of the project. Here it builds a tree:</p>
${run('Compare the two trees for 1 - 2 - 3. Which is right?', `
def parse(text, wrong=False):
    t = text.split()
    def factor():
        x = int(t.pop(0))
        while t and t[0] in '*/':
            x = (t.pop(0), x, int(t.pop(0)))
        return x
    def term():
        left = factor()
        while t and t[0] in '+-':
            op = t.pop(0)
            right = term() if wrong \\
                else factor()
            left = (op, left, right)
        return left
    return term()

print(parse('1 + 2 * 3'))
print(parse('1 - 2 - 3'))
print(parse('1 - 2 - 3', wrong=True))
`)}
<p>1 − 2 − 3 means (1 − 2) − 3 = −4. The loop does that: what it has built so far becomes the left side of the next. If <code>term</code> calls <b>itself</b> for the right side, you get 1 − (2 − 3) = 2. This is the most common mistake in part 2, and with + alone you never notice it.</p>
<p>For <code>a = b = 3</code> you want the opposite: first b = 3, then a. There the function does call itself.</p>
<p><b>Assignment has a difficulty.</b> You read <code>a.b.c</code>. Is it a value to be read, or a place to be written? You know only when the <code>=</code> comes. So read it as an ordinary expression. If <code>=</code> follows, look at what you have: is it a name, or a field of an object? Then turn it into a target. Otherwise it is an error, as in <code>1 + 2 = 3</code>.</p>
<p><b>for needs nothing new.</b> <code>for (A; B; C) D</code> means the same as <code>{ A while (B) { D C } }</code>. So the parser simply builds this second form. The later passes never hear of <code>for</code>. A form that is only a more convenient way to write another one is called <b>syntactic sugar</b>.</p>
${tryit('Which level is weaker, == or <? Think of a < b == c < d.', '== is weaker. It means (a < b) == (c < d): are the two comparisons both true or both false? So the function for == calls the one for <.')}

<h3>4. Values</h3>
<p>Your interpreter is written in JavaScript, and Lox has numbers, texts, true and false, and <code>nil</code> for “nothing”. JavaScript has them too. So can you leave the work to JavaScript, and use its <code>+</code> for Lox’s? Nearly. But the two languages have different opinions in some places, and there your interpreter would be wrong:</p>
${tb(['', 'Lox', 'JavaScript'], ['is 0 true? is "" true?', 'yes', 'no'], ['<code>1 == "1"</code>', 'false', 'true'], ['<code>"a" + 1</code>', 'an error', '<code>"a1"</code>'], ['<code>-"3"</code>', 'an error', '−3'])}
<p>So check the operands <b>before</b> each operation. The message needs the line of the <b>sign</b>, so the parser has to store it in the tree. Only <code>nil</code> and <code>false</code> count as false in Lox.</p>
<p><b><code>and</code> and <code>or</code> are special.</b> In <code>a and f()</code>, the function must not run if a is false. So you can’t first compute both sides, as with +. Look at the left one, and decide if you need the right one at all. And they give back one of the two <b>values</b>, not true or false: <code>nil or "x"</code> is <code>"x"</code>. Python does the same, and people use it for default values.</p>
${tryit('What does this print in Lox: print 0 or "x"; print nil or false;', '0, because 0 counts as true and the right side isn’t needed. Then false: the left side is false, so the result is the right one, whatever it is.')}

<h3>5. Environments</h3>
<p>Where do the variables live? In a table from names to values, called an <b>environment</b>. Every block <code>{ … }</code> gets a table of its own, with a link to the one around it. If a name isn’t in the innermost table, look in the next one, and so on outwards. At the end of the block, its table is dropped.</p>
<p>Now the interesting part: functions. What does this print?</p>${sh(`fun make() {
  var n = 0;
  fun count() { n = n + 1; print n; }
  return count;
}
var c = make();
c(); c();`)}
<p><code>make</code> has long ended when <code>c()</code> runs. Is n gone? No: it prints 1 and 2. A function consists of <b>two</b> things: its code, and a link to the table in which it was <b>made</b>. As long as the function exists, that table exists. A function together with this link is called a <b>closure</b>.</p>
${run('Two counters from the same function. Do they disturb each other?', `
class Env:
    def __init__(self, outer=None):
        self.vars, self.outer = {}, outer
    def find(self, name):
        if name in self.vars: return self
        if self.outer is None:
            raise NameError(name)
        return self.outer.find(name)

def make():               # a call of make
    env = Env(globals_)
    env.vars['n'] = 0
    return env   # what count holds on to

def count(env):           # a call of count
    here = Env(env)
    place = here.find('n')
    place.vars['n'] += 1
    return place.vars['n']

globals_ = Env()
c, d = make(), make()
print(count(c), count(c), count(d))
`)}
<p>When a function is called, make a new table for its parameters. Link it to the table where the function was <b>made</b>, and not to the one of whoever calls. That one line decides if your closures work.</p>
<p><b>return</b> has to leave several loops and blocks at once. The simplest way: throw a special exception that carries the value, and catch it where the function was called.</p>
${tryit('What goes wrong if the new table is linked to the caller’s table?', 'In the example, count would look for n at the place of the call, where there is none, or an unrelated one with the same name. What a name means would then depend on who calls. Some old languages worked like that, and programs in them were hard to understand.')}

<h3>6. A hole</h3>
<p>All that sounds finished. But try this program:</p>${sh(`var a = "global";
{
  fun show() { print a; }
  show();
  var a = "block";
  show();
}`)}
<p>Read it as a human. When <code>show</code> is written, there is only one a, the outer one. So it should print “global” twice. Your interpreter prints “global” and then “block”. A function that nobody has changed suddenly means something else!</p>
<p>Why? <code>show</code> holds on to the table of the block. At the first call this table has no a, so the search goes outwards. Then <code>var a</code> puts one into the <b>same</b> table. At the second call the search finds it.</p>
<p>The table answers the question “which a is there <b>now</b>?”. But the language asks: “which a did the <b>text</b> mean?”. The second question has the same answer every time the program runs. So you can answer it once, before the program starts.</p>
${tryit('Would it help to copy the table when a function is made?', 'No. The counter in the last section needs the real table: n has to change for everybody who shares it. A copy would repair this example and break that one.')}

<h3>7. Deciding before running</h3>
<p>This is the job of the third pass, the <b>resolver</b>. It walks through the tree once, without running anything. While it walks, it keeps a pile of the blocks that it is inside. When it meets a name, it looks through the pile from the inside to the outside, and counts: “the a that you mean is 2 blocks further out”. It writes this number into the tree.</p>
${run('How many steps outwards is each name? “-” means that it isn’t in any block.', `
# ('block', ...), ('var', name), ('use', name)
prog = ('block', ('var', 'a'),
         ('block', ('use', 'a'),
                   ('var', 'a'),
                   ('use', 'a')),
         ('use', 'b'))

def walk(node, pile):
    kind, *rest = node
    if kind == 'block':
        pile.append(set())
        for x in rest: walk(x, pile)
        pile.pop()
    elif kind == 'var':
        pile[-1].add(rest[0])
    else:
        for steps, block in enumerate(
                reversed(pile)):
            if rest[0] in block:
                print(rest[0], steps)
                return
        print(rest[0], '-')
walk(prog, [])
`)}
<p>The first a in the inner block gets the number 1, since at that point of the text the inner one doesn’t exist yet. When the program runs, it goes exactly one link outwards and takes the a there. It no longer searches, so it can’t find a wrong one.</p>
<p>This works under one condition: <b>the running program must make a table at exactly the places where the resolver has put a block on its pile.</b> If the resolver counts one block for a function and the interpreter makes two tables, one for the parameters and one for the body, all numbers are wrong by one. In this lab, and in the book, there is one for both.</p>
<p>Names outside of all blocks, the global ones, are the exception. A function may use a global that is defined further down in the file. So these are still looked up by name.</p>
<p>The resolver can also find mistakes that make no sense in any run: two variables with the same name in one block, a <code>return</code> outside of a function, or <code>var a = a;</code> in a block. For the last one it notes that a is <b>declared</b> but not yet <b>ready</b>.</p>
${tryit('Which later pass becomes faster because of this, and why?', 'Running. Going 2 links and taking the variable is quicker than asking three tables for a name. Real compilers go further and give every variable a fixed number, as N1 does.')}

<h3>8. Objects</h3>
<p>An object needs only two things: a link to its class, and a table with its own fields. For <code>o.name</code> look into the fields first. If it isn’t there, look for a method in the class, then in the class above it. So a field hides a method with the same name.</p>
<p>How does a method know which object it belongs to? <code>person.greet()</code> could simply hand it over. But in Lox you can also take a method and call it later:</p>${sh(`var g = person.greet;
g();`)}
<p>g still has to know its person. So taking a method from an object makes a <b>new function</b>: the same code, with one more table in between, and in this table stands one entry: <code>this</code> = the object. It is called a <b>bound method</b>.</p>
<p>And that is all. In the method, <code>this</code> is a variable like any other, one step outside of the parameters. The resolver finds it with its usual rule. You use the closures of section 5 again, and need nothing new.</p>
<p>(In JavaScript, <code>const g = person.greet; g()</code> forgets the person. This has cost people many evenings. Now you know what is missing.)</p>
<p>Calling a class makes an object, and runs its method <code>init</code> if there is one. The result is always the object, whatever <code>init</code> returns. A class takes as many arguments as its <code>init</code>, and that may come from the class above.</p>
${tryit('o.f = 1 and the class has a method f. What do o.f and o.f() give?', 'o.f is 1, because fields come first. o.f() is an error: 1 can’t be called.')}

<h3>9. super belongs to the text</h3>
<p>With <code>super.m()</code> a method calls the version from the class above. Above <b>which</b> class? Think before you read on:</p>${sh(`class A     { m() { return "A"; } }
class B < A { m() { return "B"; }
              t() { return super.m(); } }
class C < B { }
print C().t();`)}
<p>The object is a C. The class above C is B. So “the class above the object’s class” would give “B”. But the word <code>super</code> stands <b>in the text of B</b>, and the class above B is A. The right answer is “A”.</p>
<p>With the wrong rule it gets worse. If C had no m and B’s m called <code>super.m()</code>, it would find B’s m again, and call itself for ever.</p>
<p>So <code>super</code> is one more thing that the text decides, as in section 7. When the class B is made, add a table with <code>super</code> = A, and let B’s methods link to it. The object stays the same: the method is found in A, and bound to the present <code>this</code>.</p>
${run('Python has the same rule. Check it. What if C also has an m?', `
class A:
    def m(self): return 'A'
class B(A):
    def m(self): return 'B'
    def t(self): return super().m()
class C(B):
    pass
print(C().t(), C().m())
`)}

<h3>10. What it costs</h3>
<p>Your interpreter walks through the tree again each time a line runs. In a loop with a million rounds, it asks a million times “is this a plus or a minus?”, although the answer never changes. A name that is k blocks further out costs k steps. A call of a method makes two tables.</p>
<p>A compiler asks these questions once. You write one in N1. The second half of the book does the same for Lox: it translates the tree into a row of simple instructions, and collects memory that nobody uses any more. CPython works like that too.</p>
<p><b>How you know it is right.</b> The checker writes random programs, each in Lox <b>and</b> in JavaScript. In the JavaScript version, every variable has a name of its own, so there can’t be any doubt which one is meant. If the outputs differ, your resolver is wrong. The repository of the book also has 265 small Lox programs, most with a comment that says what should come out.</p>
${more(`the whole book is free to read: ${a('https://craftinginterpreters.com/contents.html', 'Crafting Interpreters')}. Chapters 4 to 13 belong to this module.`)}

${work([
 '<b>Break the rule for blocks.</b> In your finished interpreter, make a second table for the body of a function. Which of the checks fail, and why these?',
 '<b>How slow is it?</b> Write the Fibonacci numbers in Lox and in JavaScript, and compare the time for the 27th.',
 '<b>Other languages.</b> Write the program from section 6 in Python (with functions in place of blocks) and in JavaScript with <code>let</code>. What do they print?',
 '<b>Better messages.</b> Give five programs with a mistake to a friend. Does your message help to find it? Change the worst one.'], [
 'Draw the tables with their links for the counter from section 5, at the moment of the second call.',
 'Write the grammar rule and the function for a new sign: <code>%</code>, as strong as *.',
 'Explain on half a page, to somebody who knows Python, what a closure is. Without the word “closure” in the first five sentences.'])}
${talk(
 ask('What is a closure?', 'A function together with the variables of the place where it was made. Inside, it is a pair: the code, and a link to the table with these variables. The table stays alive as long as the function does. So a counter works without a global variable. The classic trap is a loop that makes functions: if they all share one variable, all of them see its last value.', 'How does JavaScript’s let avoid that? What does a closure cost in memory?'),
 ask('What happens between the text of a program and its result?', 'The text is cut into tokens, and these are put into a tree by the rules of the grammar. Then names are connected with variables, and often types are checked. After that either somebody walks through the tree and does what it says, or it is translated into simpler instructions, for a virtual machine or for the processor. Errors in the first steps are found before anything runs.', 'Is Python compiled or interpreted? (Both: into bytecode, which an interpreter runs.)'),
 ask('You have to read a small configuration language. Regular expressions, or a parser?', 'As soon as things can be nested, a parser, because a regular expression can’t count brackets. I would write it by hand with one function for each rule. That is about a hundred lines, and gives good error messages with a line number. But first I would ask if JSON or TOML is enough, since every language of one’s own has to be learned by somebody.', 'How would you test it? How do you protect it against hostile input?'))}
`});

/* ---------- N1 ---------- */
Object.assign(window.RES.N1, {
why: `An interpreter reads your program and does what it says. A <b>compiler</b> does something else: it translates your program into instructions for a machine, and then it is no longer needed. Here you write one. Its output is a WebAssembly file, a small binary format that every modern browser runs, nearly as fast as compiled C. In the end your own language runs on your phone. The method is from Robert Nystrom’s <i>Crafting Interpreters</i> and from X3, and the format from the WebAssembly specification, chapter 5.`,
lesson: `
<h3>1. What X3 left out</h3>
<p>This is the kind of program that you will translate:</p>${sh(`fn sum(n) {
  let s = 0;
  while (n) { s = s + n; n = n - 1; }
  return s;
}`)}
<p>The machine on the other side knows nothing about <code>while</code> or about names such as <code>s</code>. It knows small instructions: “put 5 on the stack”, “add the top two”, “jump if this is not zero”. The compiler has to say the first in the words of the second.</p>
<p>A <b>stack</b> is a pile: you put something on top, and you take from the top. A machine that computes with one needs no names for intermediate results. For 2 + 3 · 4:</p>
${run('Follow the pile. How deep does it get at most?', `
code = [('push', 2), ('push', 3),
        ('push', 4), ('mul',), ('add',)]
pile = []
for op in code:
    if op[0] == 'push':
        pile.append(op[1])
    else:
        b, a = pile.pop(), pile.pop()
        pile.append(a * b if op[0] == 'mul'
                    else a + b)
    print(str(op).ljust(12), pile)
`)}
<p>If you did X3, you wrote such a machine and a compiler for expressions. If not, this example is enough. What is new here: the machine is one that others have built, with a published description. It is called <b>WebAssembly</b>, or Wasm. Browsers translate it into real machine code before they run it. And they are strict. If a single byte is wrong, the file is refused with a message.</p>
<p>The language is small: whole numbers with 32 bits, variables, <code>if</code>, <code>while</code> and functions. The lab gives you the finished tree of a program. So you begin directly with translating. (N2 shows how a text becomes a tree.)</p>
${tryit('Which instructions compute (2 + 3) · 4?', 'push 2, push 3, add, push 4, mul. The order of the instructions replaces the brackets.')}

<h3>2. Numbers of any length</h3>
<p>A Wasm file is full of small numbers: lengths, positions, constants. With four bytes for each, three would nearly always be zero. So they are written with as many bytes as they need. You know the idea from N4: in each byte, seven bits belong to the number, and the top bit says “another one follows”. Here the lowest seven bits come first. The format is called <b>LEB128</b>.</p>
<p>Take 300. In base 128 it has two digits: 300 = 2 · 128 + 44. First the 44, with the top bit set: 44 + 128 = 172, or <code>AC</code> in base 16. Then the 2: <code>02</code>. So 300 becomes <code>AC 02</code>.</p>
<p><b>Negative numbers</b> are where nearly everybody gets stuck. They use the same digits, in the form from F1: −1 has all bits set. How does the reader know if the number is negative? It looks at bit 6 of the last byte, the highest one that belongs to the number. If it is 1, all bits above are filled with 1.</p>
<p>That has a consequence for the writer. When may you stop? When nothing is left <b>and</b> bit 6 says the right sign. Take 64. In seven bits it is <code>1000000</code>: bit 6 is set. If you stop there, the reader sees −64. So one more byte is needed: <code>C0 00</code>.</p>
${run('Which of these numbers comes back wrong from the careless version?', `
def signed(n, careless=False):
    out = []
    while True:
        b = n & 127
        n >>= 7
        sign = b & 64
        done = (n == 0 and not sign
                or n == -1 and sign)
        if careless: done = n in (0, -1)
        out.append(b if done else b | 128)
        if done: return bytes(out)

def read(data):
    n = shift = 0
    for b in data:
        n |= (b & 127) << shift
        shift += 7
    return n - (1 << shift) if b & 64 else n

for n in (2, 63, 64, 300, -1, -64, -65):
    good, bad = signed(n), signed(n, True)
    print(n, good.hex(' '), read(good),
          '| careless:', read(bad))
`)}
<p>64 and −65 go wrong. If you test only with 1, 5 and 300, you never see it. Test the <b>edges</b>: 63, 64, −64, −65.</p>
${tryit('In the first stage of the project, 42 became 100 and the result was −28. Now explain it.', '100 is 64 in base 16, so bits 1100100: bit 6 is set, and no byte follows. The reader fills up with ones and gets 100 − 128 = −28. The right bytes would be E4 00.')}

<h3>3. The file</h3>
<p>Every Wasm file begins with the same eight bytes: a zero, the letters <code>asm</code>, and the version 1. Then come <b>sections</b>. Each has a number that says what it is, its length, and its content. Because the length stands in front, a program can jump over a section that it doesn’t know. Four are enough for us:</p>
${tb(['Number', 'Section', 'What is in it'], ['1', 'types', 'how many inputs and results a function has'], ['3', 'functions', 'which type each function has'], ['7', 'exports', 'which functions can be called from outside, and their names'], ['10', 'code', 'the variables and instructions of each function'])}
<p>Within a section, every list begins with the number of its entries.</p>
<p>So each length has to be known <b>before</b> the content is written. How do you do that? Build from the inside to the outside: first the instructions of a function, then the function with its length in front, then the section with its length in front. A small helper does nearly all of the work:</p>
${run('These bytes are the program from the first project stage. Which parts do you recognise?', `
def sized(data):
    return bytes([len(data)]) + data
def listed(items):
    return bytes([len(items)]) \\
        + b''.join(items)
def section(number, items):
    return bytes([number]) \\
        + sized(listed(items))

body = bytes([0, 65, 42, 11])
file = (bytes(1) + b'asm'
    + bytes([1, 0, 0, 0])
    + section(1, [bytes([96, 0, 1, 127])])
    + section(3, [bytes([0])])
    + section(7, [sized(b'f')
                  + bytes([0, 0])])
    + section(10, [sized(body)]))
for i in range(0, len(file), 8):
    print(file[i:i + 8].hex(' '))
`)}
<p>(This works only for lengths below 128. In the lab you use your numbers from section 2.) In the body, 0 means “no more variables”, 65 is the instruction “put a constant on the stack”, 42 the constant, and 11 the end.</p>
${tryit('You add one instruction with two bytes to the body. Which other bytes change?', 'The length of the function and the length of section 10. Nothing else. That is why you should never write a length by hand, but let a function compute it.')}

<h3>4. Expressions</h3>
<p>How do you translate a tree such as 2 + 3 · 4? With one rule, which calls itself: <b>translate the left side, translate the right side, then write the sign.</b> For a number: put it on the stack.</p>
${run('Which instructions come out for (1 + 2) * (3 - 4)?', `
names = {'+': 'i32.add', '-': 'i32.sub',
         '*': 'i32.mul'}
def compile_(e):
    if isinstance(e, int):
        return [f'i32.const {e}']
    op, left, right = e
    return (compile_(left)
            + compile_(right)
            + [names[op]])

tree = ('*', ('+', 1, 2), ('-', 3, 4))
print('\\n'.join(compile_(tree)))
`)}
<p>Why is that always right, however large the tree? Because the code for every part leaves <b>exactly one</b> value more on the stack than before. For a number that is clear. For a sum: the left side leaves one, the right side leaves one, and <code>add</code> takes two and leaves one. It is the proof by induction from F2: if it holds for the parts, it holds for the whole.</p>
<p>Wasm makes a check from this. Before a program runs, the browser goes through every function once, and counts what is on the stack. If an instruction would find too little, or something is left at the end, the file is refused. So while it runs, nobody has to check any more. That is a part of why it is fast and safe.</p>
${tryit('How deep does the stack get for 1 + (2 + (3 + 4)), and how deep for ((1 + 2) + 3) + 4?', 'Four, and two. In the first, all left sides wait for their right ones. In the second, each sum is finished at once.')}

<h3>5. Variables</h3>
<p>In the finished file, variables have no names. They have numbers: first the parameters of the function, 0, 1, 2 …, and then all others. The <b>compiler</b> remembers which name has which number. The instructions are <code>local.get 0</code> and <code>local.set 0</code>.</p>
<p>What about blocks? An inner <code>x</code> can hide an outer one. For this the compiler keeps tables with links, as N2’s interpreter does. The difference: N2 needs them while the program runs. Here they exist only during the translation, and disappear afterwards. In the result, two different variables simply have two different numbers:</p>${sh(`let x = 1;                      // number 0
if (1) { let x = x + 10; ... }  // number 1
return x;                       // number 0`)}
<p>Look at the second line. Which x stands on the right? The outer one, because the new one isn’t there yet. So translate the right side <b>first</b>, and only then enter the new name in the table. The other order would read number 1, which still contains 0.</p>
<p>A trap that is easy to overlook: a variable is set to 0 once, when the function is called. <b>Not</b> again for each round of a loop. In our language that does no harm, since every <code>let</code> has a value. In a language where <code>let x;</code> means 0, the compiler would have to write the 0 itself.</p>
${tryit('A function has 2 parameters, and 3 variables in different blocks. Which numbers are used? Could two variables share one?', '0 and 1 for the parameters, 2, 3 and 4 for the others. If two blocks stand one after the other, their variables are never alive at the same time, so they could share a number. Good compilers do that. The lab doesn’t ask for it.')}

<h3>6. Jumps that can only leave blocks</h3>
<p>A real processor can jump to any instruction. Wasm can’t, on purpose. There are only blocks, and you can only <b>leave</b> one.</p>
<ul><li><code>block … end</code>: whoever leaves it goes on <b>behind</b> it.</li><li><code>loop … end</code>: whoever “leaves” it goes back to its <b>beginning</b>.</li></ul>
<p>The instruction <code>br n</code> leaves the n-th block around you, counted from the inside and beginning with 0. <code>br_if n</code> does so only if the value on the stack isn’t 0.</p>
<p>A <code>while</code> needs both ways: out when the condition is false, and back after each round. So it takes two blocks, one in the other:</p>${sh(`block              ; 1: out of here
  loop             ; 0: back to here
    (condition)
    i32.eqz        ; turns true and false
    br_if 1        ; false: go out
    (body)
    br 0           ; next round
  end
end`)}
<p>(<code>i32.eqz</code> means “is it zero?”.) Go through it with a condition that is false at once: the condition gives 0, eqz makes 1 from it, and <code>br_if 1</code> leaves the outer block. The body never runs, as it should be.</p>
${run('A tiny machine with these blocks computes 4 + 3 + 2 + 1. Then try n = 0.', `
def loop_sum(n):
    s = 0
    steps = []
    # block
    while True:              # loop
        steps.append('test')
        if n == 0:           # eqz, br_if 1
            break            # out of block
        s += n; n -= 1       # body
        steps.append('body')
        # br 0: back to the loop
    return s, steps

s, steps = loop_sum(4)
print(s, len(steps), 'steps')
print(loop_sum(0))
`)}
<p>Why this restriction? Because of the check from section 4. If you could jump anywhere, the stack might have a different height at the same place, depending on where you come from. With blocks, every jump ends at an edge, and the height there is known. So one pass over the code is enough.</p>
<p>The counting is the usual source of mistakes. An <code>if</code> is a block too. So a jump out of a while from inside an if has to count one more.</p>
${tryit('You want to add break. Inside a while, inside one if: which number does br need?', '0 would leave the if, 1 would go back to the loop, 2 leaves the outer block. So 2. The compiler has to count how many blocks it has opened since the while.')}

<h3>7. Functions</h3>
<p>For a call, put the arguments on the stack in order, and then write <code>call</code> with the number of the function. The arguments become its variables 0, 1, 2.</p>
<p>What if a function calls one that is defined further down? When you translate the first, you don’t know the number of the second. So go over the program <b>twice</b>. In the first round, collect only the names, the number of parameters, and give out the numbers. In the second, translate the bodies.</p>
<p>This also gives you a present. A wrong name, or too few arguments, is found while translating, before anything runs. In Python you learn that only when the line is reached, perhaps weeks later.</p>
<p>Every function must end with one value on the stack. What if the text just ends, without a <code>return</code>? Write <code>i32.const 0</code> at the very end, always. If a <code>return</code> stood before it, this place is never reached, and the check accepts it.</p>
${tryit('Two functions call each other. Is one round over the program enough if you sort them cleverly?', 'No. Whichever comes first needs the number of the other. So the numbers have to be given out before the first body is translated.')}

<h3>8. Folding constants</h3>
<p>If the program says <code>60 * 60 * 24</code>, the compiler can compute 86,400 itself. Then the machine doesn’t have to do it a million times. This is called <b>constant folding</b>. It sounds harmless. But the new program must mean <b>exactly</b> the same as the old one, and there are three ways to get it wrong.</p>
<ol><li><b>Another arithmetic.</b> The machine computes with 32 bits. 100,000 · 100,000 is there 1,410,065,408, because the rest runs over. JavaScript’s <code>*</code> gives 10,000,000,000. So the compiler has to compute as the machine does: in JavaScript with <code>Math.imul</code>.</li><li><b>An error that disappears.</b> <code>1 / 0</code> stops the program. If the compiler puts any number there, a program that failed before goes on with nonsense. So leave it as it is. The smallest number divided by −1 stops the machine too, because the result doesn’t fit.</li><li><b>Something that no longer happens.</b> <code>f() * 0</code> is always 0. May you write 0? Only if f does nothing else. It might print something, or never end. So the call has to stay.</li></ol>
${run('Which of the two results does the machine give? And why does the third line matter?', `
def wrap(n):
    n &= 0xffffffff
    return n - 2**32 if n >= 2**31 else n

print(100000 * 100000)
print(wrap(100000 * 100000))
# a float has 53 bits: low digits get lost
x = 123456789 * 987654321
print(wrap(x), wrap(int(float(x))))
`)}
<p>The third line shows a finer trap. JavaScript stores numbers with a limited precision, 53 bits. For large products it has <b>already lost</b> the last digits before you cut to 32 bits. The result is close to the true product, and completely wrong after cutting.</p>
<p>Most mistakes in the optimising parts of real compilers are one of these three. The rule behind it is useful whenever you replace one piece of code by another: same results, same errors, same effects.</p>
${tryit('May the compiler replace x * 2 by x + x? And f() * 2 by f() + f()?', 'The first, yes: also with 32 bits the results are equal. The second, no: f would be called twice. It would have to store the value first.')}

<h3>9. How you know it is right</h3>
<p>The main check of the lab writes 400 random programs. Each one goes through your compiler, and also through a simple interpreter. Then the results are compared. The interpreter is slow, but so simple that one can trust it. This way of testing has a name, a <b>test oracle</b> (B5), and real compilers are tested like this too.</p>
<p>When one fails, it is perhaps 40 lines long. Don’t begin to read. Make it smaller: remove a statement, and look if it still fails. Most of the time, two or three lines are left in the end, and then you see the mistake at once.</p>
${more(`${a('https://webassembly.github.io/spec/core/binary/index.html', 'the binary format')} in the WebAssembly specification. And ${a('https://developer.mozilla.org/en-US/docs/WebAssembly', 'MDN on WebAssembly')} shows how a web page loads such a file.`)}

${work([
 '<b>Read real output.</b> Compile a function with a loop, and write down for each byte what it means. (If you have the tool <code>wasm2wat</code> from the package wabt, compare.)',
 '<b>Break the check.</b> Remove one <code>i32.add</code> from the output. What does the browser say, and when: at loading or at running?',
 '<b>Does folding pay?</b> Measure a loop with <code>x * 60 * 60 * 24</code> with folding and without. If you see no difference, find out why. (The browser has a compiler too.)',
 '<b>Edges.</b> Test your numbers with every value from −70,000 to 70,000. It takes less than a second.'], [
 'Translate the function <code>sum</code> from section 1 by hand into Wasm instructions, and then compare with your compiler.',
 'Write the blocks for <code>if (a) { … } else { … }</code> with a while in the first part, and number all jumps.',
 'Your renderer computes brightness for every cell. Which expressions in it could a compiler compute in advance? Which only look like it?'])}
${talk(
 ask('What does a compiler do?', 'It reads a program, builds a tree from it, checks names and types, and writes an equivalent program in another language, usually machine code. In between it improves the program: it computes constants, removes what nobody needs, and keeps values in registers. The hard part is the word “equivalent”: same results, same errors, same effects.', 'What is the difference from an interpreter? What is a JIT compiler?'),
 ask('What is WebAssembly, and when would you use it?', 'A compact format for programs that browsers run nearly as fast as native code. It is a stack machine with blocks in place of free jumps, so that the browser can check a file in one pass before it runs. I would use it for heavy computing in the page, such as images, sound or physics, or to reuse a library written in C or Rust. For ordinary pages it isn’t worth it, since every contact with the page goes through JavaScript.', 'Why is it safe to run a stranger’s Wasm file?'),
 ask('How do you test a compiler?', 'I generate random programs and run each one twice: through the compiler, and through a simple interpreter that I trust. If the results differ, I make the program smaller automatically until only the core is left. In addition I test the edges by hand: numbers around 63 and 64, division by zero, empty loops, deeply nested blocks.', 'What if both have the same mistake?'))}
`});
}
