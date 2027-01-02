// R0, R1, R6 and R7 as books (CP-0058). See book1.js.
{
const { run, runjs, more, a, ask, OLD, box, c, tab, rust } = window.BOOKKIT;
{
const o = OLD('R0');
BOOK('R0', {
why: `You’ve written a good many programs by now, in Python mostly, and here and there in C. So why another language? Because this one won’t let you be vague. Who does this memory belong to? What if there’s nothing there? What if it goes wrong? In other languages you think about those things when you’re in the mood. Rust doesn’t compile until you’ve answered. For the first two weeks that’s maddening, and after that you don’t want to go back. It’s as fast as C, and a whole family of bugs just isn’t there. You’ll begin with something small and honest, a copy of a program that’s been on every Unix machine for fifty years. You don’t have to install anything to try the examples. There’s a link under each of them that opens it in your browser. This goes with the first chapters of the official book.`,
order: '1 2 3 4 5 R0-1 6 7 8 R0-2 9 R0-3 10 11 v',
lesson: `
<h3>1. It won’t even start</h3>
${rust('What does it print? And what does the compiler say if you leave out <code>mut</code>?', o.pre[1])}
<p>Open it, run it, and then take out the <code>mut</code> and run it again. You’ll get an error, and I’d like you to read it, all of it. It says what’s wrong. It shows you the place, with a little arrow. And then it tells you what to type.</p>
<p>That’s how it’ll be from now on. In other languages an error is somebody shouting at you. Here it’s more like a patient colleague who’s a bit pedantic.</p>
<p>And what did it want? You’d said <code>let lamps = 3</code>, and then you changed it. If you want to change something, you have to say so beforehand. The usual case is that things stay what they are.</p>

<h3>2. One tool</h3>
<p>If you want it on your own machine, and at some point you will, there’s one installer, <code>rustup</code>. And then there’s one tool that does everything, and it’s called <code>cargo</code>:</p>
${o.pre[0]}
<p>While you’re writing, it’s <code>cargo check</code> that you’ll use all day. It doesn’t make a program. It only tells you what’s wrong, and it’s quick.</p>
<p>And remember the last one. Without <code>--release</code>, it’s a slow version that’s easy to look into. People have written angry articles about how slow Rust is, and then somebody asked them about that flag.</p>
${more(`${a('https://www.rust-lang.org/tools/install', 'Install Rust')}, ${a('https://doc.rust-lang.org/book/', 'the book')}, which is free and very good, and ${a('https://rustlings.rust-lang.org/', 'rustlings')}, little broken programs that you repair.`)}

<h3>3. 250 + 10</h3>
<p>Every number has a size. A <code>u8</code> goes from 0 to 255, an <code>i32</code> has 32 bits and a sign, and a <code>usize</code> is for lengths and places. So what’s 250 + 10, if it has to fit into eight bits?</p>
${rust('There are three ways to do that sum. What does each of them give?', o.pre[2])}
<p>“It doesn’t fit.” “All right, then it’s 4.” “As much as I can, so 255.” Each of the three is right for somebody. For a volume knob you want the last one.</p>
<p>And with a plain <code>+</code>? While you’re developing, the program stops and says so. In the fast version it goes around to 4, without a word. So where it could happen, say what you mean.</p>

<h3>4. Everything has a value</h3>
<p>Go back and look at the <code>if</code> in there. It’s on the right side of an equals sign! In Rust, an <code>if</code> <i>is</i> something. And so’s a block in braces. It’s whatever the last line in it is, as long as there’s no semicolon after it.</p>
<p>So you’ll see functions without a <code>return</code>. And once a week for the first month you’ll write this:</p>
<pre>fn double(x: i32) -> i32 { x * 2; }</pre>
<p>It won’t compile. It’s the semicolon. With it, that’s a statement, and it has no value, so the function promises a number and hands over nothing. Take it out.</p>

<h3>5. Half a letter</h3>
<p>There are two types for text. Everybody trips over that, and there’s no way around it, so let’s get it over with. A <code>String</code> <i>owns</i> its text, and can make it longer. A <code>&amp;str</code> only looks at a text that belongs to somebody else. One’s like buying a book, and the other’s like reading it in the library. If your function only wants to read, take <code>&amp;str</code>.</p>
${rust('How long is “é”? And why isn’t there a <code>word[0]</code>?', o.pre[3])}
<p>Five bytes and four letters. You’ve known that since your very first program. The é takes two. So if you ask for byte number 3, you get half a letter, and what would that be? In C you’d get it, and you’d have fun with it later. Rust doesn’t hand it out.</p>

<h3>6. Errors are just values</h3>
<p>In Python any function may blow up, and nothing in its first line warns you. Here it’s in the type. A <code>Result</code> is either <code>Ok</code> with a value in it, or <code>Err</code> with the error in it. An <code>Option</code> is <code>Some</code> value or <code>None</code>. And you can’t get at the value without doing something about the other case.</p>
${rust('What does each of the three calls give?', o.pre[4])}
<p>See the little <code>?</code> behind the brackets. It’s one character, and it says: “If that’s an error, I’m done here, give it to whoever called me. If not, go on with the value.” So at every place where a function might leave early there’s a mark that you can see.</p>
<p>And <code>match</code> has to cover every case. If you forget one, it won’t compile. Next year you’ll add a case, and the compiler will take you by the hand and lead you to every place that has to change.</p>

<h3>7. Just give it to me</h3>
<p>There’s a shortcut. <code>unwrap()</code> says: “Give me the value, and if there isn’t one, crash.” In a test, or on the first evening, that’s all right. But not for a file whose name somebody’s typed in. He’ll get it wrong, and your program will fall over and say something about a thread that panicked.</p>
<p>There’s also <code>unwrap_or(0)</code>. That can’t crash. But stop for a moment whenever you write it. Is 0 right, if that wasn’t a number? Or are you sweeping something under the rug?</p>

<h3>8. What’s a word, exactly?</h3>
<p>Your program counts lines, words and bytes, like the old <code>wc</code>. It sounds as if there weren’t anything to think about.</p>
<p>How many lines are in “to be”, when there’s no line end after it? You’d say one. <code>wc</code> says zero. It counts line <i>ends</i>. And what’s a word? Is a tab between two words? What about two spaces in a row? And what if it’s a photo, and not a text at all? It has to count that as well, without complaining. So you’re working with bytes and not with letters.</p>
<p>It’s a good exercise because there’s a right answer and you can look it up at any time. Type <code>printf 'to be' | wc</code>, and there it is.</p>

<h3>9. Two files from the start</h3>
<p>Put everything that thinks into <code>src/lib.rs</code>. And into <code>src/main.rs</code> only a few lines that read, call something, and print. Do that on the first day. It feels silly with forty lines. But what’s in <code>main</code> can’t be tested from anywhere else, and after half a year it’s all in <code>main</code>.</p>
<p>The tests can live in the same file as the code:</p>
${o.pre[5]}
<p>Results go out with <code>println!</code>, and anything that’s only a message with <code>eprintln!</code>. You had that in the module about the terminal. If somebody writes <code>wordcount a.txt > out</code>, he doesn’t want your complaints in there.</p>

<h3>10. Make five mistakes</h3>
<p>Before you go on, make some mistakes on purpose. It’s the fastest way to get to know that pedantic colleague. Forget a <code>mut</code>. One semicolon too many. Leave a case out of a <code>match</code>. Hand over the wrong type. Use a name that isn’t there. Each one has a number, like E0384, and with <code>rustc --explain E0384</code> it’ll give you a whole page about it.</p>
<p>Then add up the numbers to a billion, with <code>--release</code> and without, and look at the clock.</p>
<p>And look at the last thing that you wrote in Python. Which of its functions can fail, without saying so in their first line? I’d guess it’s most of them.</p>

<h3>11. Saying it out loud</h3>
${ask('How does Rust handle errors?', 'There are two kinds. What’s expected, a missing file or a bad number, is a Result in the return type, and the caller has to deal with it. The question mark passes it on. What can only be a mistake in the program panics. So I can see from a function’s first line whether it can fail. In a library I give errors a type of their own, and in main I turn them into a message and an exit code.', 'When’s unwrap all right?')}
${ask('What is the difference between String and &amp;str?', 'A String owns its text on the heap, can grow, and frees it at the end. A &amp;str is a view, an address and a length, into text that belongs to somebody else. So functions that only read take &amp;str, and then they work with both. Both are UTF-8, so lengths are in bytes, and there’s no indexing by number, because that might cut a letter in half.', 'When would you return a &amp;str from a function?')}
${ask('Why would you use Rust for a project, and why not?', 'For things that have to be fast and mustn’t crash, and that will live for a while: parsers, servers, tools, anything that reads data from strangers. It’s as fast as C without the memory bugs, and a big change is less scary, because the compiler finds what I’ve forgotten. Against it: it takes longer to write and to learn, and it builds slowly. For a script or a quick experiment I’d take Python.', 'Your team knows no Rust. What would convince you anyway?')}`,
project: { name: 'wordcount', goal: 'A small, honest copy of the Unix program wc: your first program in Rust that somebody else could use.', stages: [
 ['l8', 'only the counting', '<p>Start it with <code>cargo new wordcount</code>, and write one function, <code>count(text: &amp;[u8])</code>, in <code>src/lib.rs</code>. Lines, words, bytes. No files yet, and no printing.</p><p>Then write five tests, and be mean. Nothing at all. Only spaces. No line end at the end. Ten line ends. And ask the real <code>wc</code> each time who’s right.</p>', ['A text without a line end at the end is counted as <code>wc</code> counts it.', 'I have five tests with texts that were chosen to be nasty.']],
 ['R0-2', 'twenty files', '<p>Now it’s a command. Several files, one line for each, and the sum at the end. If one of them isn’t there, it says so, on the error output, and goes on with the next.</p><p>And then run both over twenty files of yours, the real one and yours, and compare them with <code>diff</code>.</p>', ['The numbers agree with <code>wc</code> for 20 files.', 'If a file’s missing, the exit code isn’t 0.']],
 ['R0-3', 'let them nag', '<p>Divide it into a library and a very thin <code>main</code>. Then run <code>cargo fmt</code>, and that puts all the braces where they belong, and nobody in the whole world has to argue about it.</p><p>And then <code>cargo clippy</code>. It’ll tell you what an experienced person would have written. Read each one until you know why.</p>', ['<code>main.rs</code> has fewer than 30 lines.', 'clippy has nothing more to say.']],
 ['l10', 'yours', '<p>A README, a license, and an example of what it prints. It’s a small thing. But it’s written in Rust, it’s correct down to the last byte, and it’s yours.</p>', ['A stranger can build it and use it.', 'I explained out loud what the question mark does.']]] },
tasks: {
'R0-1': { title: 'An empty file', task: 'Close all your tabs. Then write a small program in Rust, starting from nothing. It should have a function with types, an <code>if</code> whose value you use, a <code>match</code> on a number with ranges in it, a <code>while</code>, a <code>for</code> over a list, a <code>Vec</code> that grows, and a few tests.</p><p>It doesn’t matter what it does. It’ll be harder than you think, and that’s all right. Write that list on paper and tick things off. If you’re stuck, write down the <i>question</i> first, and only then look it up. That sheet’s what you’ll practice next.',
  hints: ['<code>rustc --explain E0308</code> explains an error by its number.'],
  done: ['It compiles, and its tests pass.', 'I wrote down each error that I got, and what had caused it.'] },
'R0-2': { title: 'Nobody can tell them apart', task: 'Count lines, words and bytes, so exactly that nobody can tell yours from the real one. Also when a file’s missing.</p><p>Only the counting first, for <code>b"to be\\n"</code>: one line, two words, six bytes. Ask <code>printf \'to be\\n\' | wc</code>. Then the files, and then what goes wrong.', teach: `
<p>In a crate called <code>wordcount</code>, <code>src/lib.rs</code> has:</p>
<pre>#[derive(Debug, PartialEq)]
pub struct Counts { pub lines: usize, pub words: usize, pub bytes: usize }
pub fn count(input: &amp;[u8]) -&gt; Counts
pub fn run(paths: &amp;[String], out: &amp;mut dyn std::io::Write, err: &amp;mut dyn std::io::Write) -&gt; i32</pre>
<p>A line’s a newline character. A word’s the longest stretch of bytes that aren’t white space, and white space is: space, tab, newline, vertical tab, form feed and carriage return. For each file, <code>run</code> writes “lines words bytes path” and a newline. For each one that it can’t read, it writes an error with the name. If there was one of those it returns 1, and otherwise 0. And then there’s a small program that calls it.</p>`,
  hints: ['All you need to remember is whether you’re inside a word.', '<code>match std::fs::read(p) { Ok(d) =&gt; …, Err(e) =&gt; … }</code>'],
  done: ['5 of 5 from the checker.', 'For three files of mine it says the same as <code>LC_ALL=C wc</code>, and one of them isn’t a text.'] },
'R0-3': { title: 'Move out', task: 'The program’s growing. Divide it into modules, show only what others need, and then test the finished thing from outside, as somebody would who’s just typed its name.</p><p>Take the function that counts and move it into <code>src/count.rs</code>. The compiler won’t like it. Read each of its complaints to the end, and do what it says, until it’s happy.',
  hints: ['In such a test, <code>env!("CARGO_BIN_EXE_wordcount")</code> is where your program is.'],
  done: ['<code>cargo test</code> runs the tests inside, the checker, and one of mine that starts the program on a temporary file.', 'I have one thing that’s <code>pub</code>, one that’s <code>pub(crate)</code> and one that’s private, and I know why.'] }
}
});
}

{
const o = OLD('R1');
BOOK('R1', {
why: `In C you clean up the memory yourself, and one day you clean it up twice. In Python somebody runs along behind you and cleans up, and that takes time. Rust does neither. It finds out while it’s compiling where each thing isn’t needed any more, and puts the cleaning up there. For that it has three rules. They aren’t hard, and you’ll fight with them for about a week, and everyone does. In this module I’ll show you what they’re protecting you from, so that you at least know what you’re fighting for. And you’ll build a tool that takes a recorded stream of messages apart without copying a single byte, and that nobody can crash, whatever he sends. It goes with chapters 4, 8 and 10 of the book.`,
order: '1 2 3 4 R1-1 5 6 R1-2 7 R1-3 8 R1-4 9 10 v',
lesson: `
<h3>1. The apple</h3>
${rust('There’s one line that’s commented out. What happens if you take the slashes away?', o.pre[0])}
<p>In Python, <code>b = a</code> gives you two names for the same thing. You’ve built a picture of that, with arrows. Here it’s different. The apple <i>moves</i>. It’s b’s now, and a has nothing, and if you ask a for it, it won’t compile.</p>
<p>Why so strict? Somebody has to throw the apple away at the end. If it belonged to both of them, they’d both do it, and then the same piece of memory would be given back twice. In C that’s a bug that people look for with a flashlight for two weeks. So every value has exactly one owner, and when he’s gone, it’s gone.</p>
<p>A number’s just copied. There’s nothing to throw away.</p>

<h3>2. Clone, clone, clone</h3>
<p>If you really want two apples, say <code>clone()</code>. It makes a second one, and that costs something, and you can see it in the code.</p>
<p>And you’ll find out quickly that it makes the compiler be quiet. “Use of moved value.” <code>.clone()</code>. Quiet! So you put it everywhere, and it works, and your program spends its day copying.</p>
<p>It’s all right for the first week. But each time that you’re about to type it, ask yourself: who should <i>own</i> this? Mostly, nobody wanted to own anything. Somebody only wanted to have a look.</p>

<h3>3. Lending</h3>
<p>You don’t give a book away each time that somebody wants to read a page. You lend it. <code>&amp;x</code> means: you may look at it. And <code>&amp;mut x</code> means: you may write in it. And then there’s one rule, and it’s the most important one in the whole language. As many people as you like may be reading. Or one person’s writing, and then <i>nobody’s</i> reading.</p>
${rust('Move the last <code>println!</code> above the <code>push</code>. Why does it compile then?', o.pre[1])}
<p>What’s so bad about those three lines at the end? You’ve built such a list yourself. When it’s full, everything moves to a larger place. And <code>first</code> is still pointing at the old one, and somebody else lives there now. In C++ that compiles. It even works, most of the time. It works on your machine, and in the tests.</p>
<p>And a loan’s over when it’s been used for the last time. That’s why it helps to move the line.</p>

<h3>4. He’s already left</h3>
<p>One more thing can go wrong with lending. Somebody still has the address, and the owner’s gone. So the compiler looks at how long everybody lives:</p>
${rust('What’s missing if you take out the three <code>\'a</code>?', o.pre[2])}
<p>The function gives back one of the two, and from outside you can’t tell which. So you have to say it: what I’m giving you is good for as long as <i>both</i> of them are. That’s all that the <code>'a</code> means. It’s called a <b>lifetime</b>. It doesn’t make anything live longer. It’s a note that you write down, and the compiler checks whether it’s true.</p>
<p>Most of the time you don’t have to write it, because there’s only one it could be.</p>

<h3>5. A window</h3>
<p>And now it starts to pay. A <code>&amp;[u8]</code> is an address and a length. It’s a window onto a row of bytes that belongs to somebody else. So you can cut a message into pieces and hand them around, and nobody’s copied anything. In C you’d do that too, and then you’d lie awake. Here it’s the compiler who lies awake.</p>
<p>So let’s read a message. The first byte says how long it is. And it comes from the network, so it may be lying.</p>
${rust('What happens in each of the four cases? Which of them would have crashed with <code>buf[1..1 + n]</code>?', o.pre[3])}
<p>If you write <code>buf[1..6]</code> and there aren’t six, the program stops. If you write <code>buf.get(1..6)</code>, you get an Option, and then you have to think about it. For everything that comes from outside, take <code>get</code>.</p>

<h3>6. All the ways in which it can be wrong</h3>
<p>Look at the top of that program again. <code>enum Next</code>. There’s a message, or I need more, or it’s too long. Those are all the things that can happen, and they’ve each got a name, and whoever calls this has to deal with all of them.</p>
<p>In your own C you gave back −1. And what did −1 mean? It was in a comment. So write down the whole list first, before the function. Nothing there. An unknown kind. Longer than I’d allow. Not proper text. When you have that list, the function’s nearly written.</p>

<h3>7. What does copying cost?</h3>
<p>You’ve got a text with 50 megabytes, and you’d like all the long words in it. You can make a list of Strings, or a list of windows.</p>
<p>Work it out before you measure. A String’s three numbers, the address, the length and how much room there is, and that’s 24 bytes. And then there’s the word itself, somewhere else, and for that somebody had to go and ask for memory. A window’s two numbers, 16 bytes, and that’s it. With a million words, that’s a million trips to ask for memory, or none.</p>
<p>But the list of windows is only good as long as the text’s still there. If you want to let go of the text and keep three of the words, then copy those three. That’s what clone’s for.</p>

<h3>8. Last one out</h3>
<p>When an owner’s gone, his thing’s thrown away. A file’s closed. A lock’s opened. And you can watch it:</p>
${rust('In which order do the four lines come?', o.pre[4])}
<p>The lamp c goes out at once! An underscore all by itself doesn’t hold on to anything. <code>_b</code> does, though. It’s one letter of difference, and with a lock that’s a mean one: <code>let _ = lock();</code> locks it and opens it again right away, and it looks so harmless.</p>
<p>And at the end they go in the opposite order. The last one that came is the first to go. So if b is using something of a’s, it’s always gone before a is.</p>
${more(`${a('https://doc.rust-lang.org/book/ch04-00-understanding-ownership.html', 'Chapter 4 of the book')}. Read it twice. And ${a('https://doc.rust-lang.org/error_codes/error-index.html', 'the list of all the errors')}, each with an explanation.`)}

<h3>9. Collect them</h3>
<p>Here’s something that helps more than reading. Make these four errors yourself, each in the shortest program that you can think of: E0382, E0499, E0502 and E0597. Then repair each of them, in two different ways. After that they’re old acquaintances.</p>
<p>And send your reader ten thousand random pieces of rubbish. It may say no ten thousand times. It may not fall over once.</p>
<p>And if you want to see what you’ve been spared, write the example with <code>first</code> and <code>push</code> in C++.</p>

<h3>10. Saying it out loud</h3>
${ask('Explain ownership in Rust.', 'Every value has one owner, and when the owner goes out of scope it’s dropped. Assigning or passing it moves it, and the old name can’t be used any more. If I only want to use something, I borrow it: any number of shared references, or a single mutable one, and none of them may outlive the owner. All of that’s checked while compiling, so there’s no garbage collector, no double free and no data race.', 'And if something really does belong to two?')}
${ask('Why can’t you change a list while you hold a reference to an element?', 'Because adding something may move the whole list to a larger place, and then the reference points at memory that’s been given back. Rust sees that a shared borrow’s still in use and refuses the mutable one. I can use the element before I change the list, copy it, or remember its index.', 'What would happen in C++?')}
${ask('How do you parse data from a stranger safely?', 'I work on a slice and never index directly. Each read goes through get, or a small function that returns a Result. A length is compared with a limit, and then with what’s left. Every way in which it can be wrong is a case in an enum, and nothing panics. Then I let random bytes at it, and check that whatever it accepts is written back the same.', 'What if the length is right, and the content’s nonsense?')}`,
project: { name: 'framepeek', goal: 'A tool that takes a recorded stream of messages apart and shows each one, without copying a byte.', stages: [
 ['l5', 'invent one', '<p>Make up a format. One byte says what kind it is, two say how long, and then comes what’s in it. Write a small program that makes a file with a hundred such messages.</p><p>And then put the format on a sheet, as a table, so that somebody who’s never talked to you could write a reader for it.</p>', ['Somebody else could write a reader from nothing but my table.']],
 ['R1-2', 'take it apart', '<p>Now the reader. One line for each message: where it is, what kind, how long, and how it begins. If one’s damaged, it says where, and it doesn’t fall over.</p><p>Then take your file and change random bytes in it. Ten thousand times.</p>', ['10,000 files with random changes, and it never panicked.', 'The messages are windows, and nothing was copied.']],
 ['R1-4', 'a switch', '<p>Let it put the messages somewhere, through your trait. In memory, or in a file. Something on the command line decides, and the rest of the program doesn’t notice.</p>', ['The same tests run against both.']],
 ['l9', 'three that cost me', '<p>In the README, show what it prints for a good file and for a damaged one. And then write down three errors that the compiler gave you and that really cost you time. What was it right about, each time?</p>', ['My three errors are in the README, with an explanation.', 'I explained “many readers, or one who writes” out loud, with my own code.']]] },
tasks: {
'R1-1': { title: 'Will it compile?', task: 'Rust turns away programs that would go wrong later. Guess for each: does it compile, and what does it print? And if it doesn’t, why not?</p><p>At each line ask who it belongs to now. Draw an arrow, and move it when the thing’s handed on. Somebody without an arrow can’t use it. Write for example <code>error E0382</code>, and if it prints several words, put single spaces between them.',
  hints: ['A loan’s over when it’s used for the last time, and not at the end of the block.'],
  done: ['I wrote all of them down before I looked.', 'For each that I got wrong, I know which rule it was.', 'I repaired each one that was turned away, and it still does what it was meant to do.'] },
'R1-2': { title: 'Ping, move, say', task: 'Bytes come in from the network, and you make messages out of them. And each way in which that can go wrong gets a name of its own.</p><p>Do the smallest one first. A ping, and that’s one single byte. Get that one green, both ways. And then nothing at all. What’s that? <code>Truncated</code>.', teach: `
<p>In a crate called <code>frames</code>:</p>
<pre>#[derive(Debug, PartialEq, Clone)]
pub enum Msg { Ping, Move { id: u16, dx: i8, dy: i8 }, Say(String) }
#[derive(Debug, PartialEq)]
pub enum DecodeError { Truncated, UnknownTag(u8), TooLong(usize), BadUtf8 }
pub const MAX_SAY: usize = 1024;
pub fn encode(m: &amp;Msg) -&gt; Vec&lt;u8&gt;
pub fn decode(buf: &amp;[u8]) -&gt; Result&lt;(Msg, usize), DecodeError&gt;</pre>
<p><code>decode</code> gives back the message, and how many bytes it used. The first byte’s the kind. 0 is Ping, and there’s nothing after it. 1 is Move: the <code>id</code>, big end first, and then <code>dx</code> and <code>dy</code>, a byte each. 2 is Say: a length in two bytes, big end first, and then that many bytes of UTF-8. If the length’s more than <code>MAX_SAY</code>, it’s <code>TooLong</code>. If bytes are missing, it’s <code>Truncated</code>, and never a panic.</p>`,
  hints: ['<code>u16::from_be_bytes([hi, lo])</code>', 'Write a little function <code>take(b, n)</code> with <code>b.get(..n)</code> in it. Then every read’s a <code>Result</code>.'],
  done: ['5 of 5 from the checker.', 'I can point at the place where it asks for memory, and know how <code>Say(&amp;\'a str)</code> would avoid that.'] },
'R1-3': { title: 'Copies and windows', task: 'Find the long words in a text. Once by copying them, and once by only pointing at them. And then measure it.</p><p>Write the one with <code>Vec&lt;String&gt;</code>. Then change only the type that it gives back, to <code>Vec&lt;&amp;str&gt;</code>, and then just do what the compiler tells you.',
  hints: ['How large is a <code>String</code>, how large is a <code>&amp;str</code>, and what does each word cost on top of that? Write down your guess first.', '<code>std::time::Instant</code>, and five runs of each.'],
  done: ['There’s a test that both of them find the same words.', 'I have time and memory for a file of 50 MB, in release mode.', 'I know of a case where I’d give back new strings all the same.'] },
'R1-4': { title: 'Two drawers, one handle', task: 'There are two stores, one in memory and one in a file, and they look the same from outside. The rest of your program doesn’t know which one it’s talking to.</p><p>Write the trait, and the one in memory, and then a test that takes <i>any</i> store. And then the file has to pass the very same test.', teach: `
<pre>trait Store {
    fn get(&amp;self, k: &amp;str) -&gt; Option&lt;String&gt;;
    fn put(&amp;mut self, k: &amp;str, v: &amp;str) -&gt; std::io::Result&lt;()&gt;;
}</pre>
<p>The second one writes each change at the end of a file, and when it’s opened it reads that from the top. You’ve built one of those in Python.</p>`,
  hints: ['<code>fn check&lt;S: Store&gt;(s: &amp;mut S)</code>'],
  done: ['There’s one test function, and both pass it.', 'A test closes the file, opens it again, and everything’s there.', 'I know why <code>get</code> takes <code>&amp;self</code> and <code>put</code> takes <code>&amp;mut self</code>.'] }
}
});
}

{
const o = OLD('R6');
BOOK('R6', {
why: `Your game needs weather. Today it’s always foggy, because you only want to see if the fog looks right. Tomorrow it comes out of a table, and next week out of a random number. The rest of the game shouldn’t have to know. Rust has three ways to say “something that can do this, and I don’t care what it is”, and people who’ve worked with it for a while know what each of them costs. So you’ll build your weather with all three, and then somebody adds one more, and you’ll see which of them you’d rather have taken. It goes with chapters 10, 13 and 18 of the book.`,
order: '1 2 R6-2 3 R6-4 4 5 R6-3 6 R6-1 7 8 v',
lesson: `
<h3>1. The largest of anything</h3>
<p>You write a function that finds the largest number in a list. Next week you need it for words. And then for dates. Are you going to write it three times?</p>
${rust('What does the compiler say if you take out <code>: PartialOrd</code>?', o.pre[0])}
<p>A <b>trait</b> is a list of things that something can do. “It can be compared.” “It can be printed.” And <code>T: PartialOrd</code> says: this works for any type at all, as long as it can be compared. The function may only use what it’s asked for, and whoever calls it has to bring that. It’s a contract, and both sides are checked.</p>
<p>Is that slow? No. The compiler makes a separate copy of the function for each type that you use it with. It’s as if you’d written it three times after all, only you didn’t have to. So the program gets a bit larger, and building it takes a bit longer.</p>

<h3>2. A circle and a rectangle</h3>
<p>But now you want <i>one</i> list with different things in it. Circles and rectangles, in whatever order somebody clicked on them. While it’s compiling, nobody can know what’s in third place.</p>
<p>So put each of them into a box. And beside it goes a little note that says where its functions are.</p>
${rust('One of those shapes comes from what a user typed. Why can’t you do that with the way from the last page?', o.pre[1])}
<p><code>dyn Shape</code> means “something that can do that, and we’ll see what it is when we get there”. At each call it looks at the note and then goes where it says. That takes a billionth of a second or two. If you do it a thousand times, who cares? If you do it for every pixel, you will.</p>

<h3>3. What’s coming next?</h3>
<p>And there’s a third way, and often it’s the best one. If you know all the kinds beforehand, just list them:</p>
${o.pre[2]}
<p>There’s no box and no note, and if you forget one, it doesn’t compile. So which one do you take? Don’t ask which is the most elegant. Ask what’ll be <i>added</i> more often:</p>
${o.tab[0]}
<p>Your weather has three kinds, and maybe there’ll be a fourth one day. But each week you’ll think of something new that you’d like to ask it. Will it rain tonight? How far can one see? Then take the list. If it’s an editor and strangers write plug-ins for it, you can’t list them, because you don’t know them. Then take the trait.</p>

<h3>4. Manners</h3>
<p>There’s a line that you’ll write above nearly every type of yours: <code>#[derive(Debug, Clone, PartialEq)]</code>. Then you can print it, copy it, and compare it in a test. It’s like teaching it to say good morning.</p>
<p>And one trait’s a little special. It’s called <code>From</code>. If you tell it once how to make <i>your</i> error out of somebody else’s, then the question mark does it for you from then on:</p>
${rust('Where’s the foreign error turned into ours?', o.pre[3])}
<p>There’s no line that says so. It’s in the <code>?</code> after <code>parse()</code>. It saw that this was the wrong kind of error, and looked if anybody had said how to turn it into the right kind.</p>

<h3>5. Mind  the gap</h3>
<p>Now you’re reading the weather out of a file. A line is long, and you’d like to go through its fields without copying each of them. So you need something that remembers what’s left of the line, and it’s only got a window on it. Then it has to say for how long that window’s good:</p>
${rust('At the end, the thing that cut up the text is gone. Why are the words still good?', o.pre[4])}
<p>Because they’re windows onto the <i>text</i>, and not onto the one who’s cutting. That’s what the <code>'a</code> in the answer says. If you leave it out there, the compiler thinks that each word’s been borrowed from the cutter. Then you couldn’t have the second while you’re still holding the first, and you’d get an error that you’ll read four times.</p>
<p>Leave it out once, on purpose, and read it four times.</p>

<h3>6. Ask for as little as you can</h3>
<p>And there’s one thing left in the chapter, functions that you hand over to other functions. They can take something along from where they were made. You’ve seen that in Python. Rust looks at what they <i>do</i> with what they’ve taken along. Does it only look at it? That’s <code>Fn</code>. Does it change it? <code>FnMut</code>. Or does it give it away? Then it can only run once, and that’s <code>FnOnce</code>.</p>
<p>So if you write something that takes a function, ask for as little as you can. If you’re only going to call it once, say <code>FnOnce</code>, and then everybody can hand you his.</p>
<p>It’s the same with everything in this module, really. Ask for little, and promise only what you’ll keep.</p>
${more(`${a('https://doc.rust-lang.org/book/ch10-00-generics.html', 'Chapter 10')} about traits and lifetimes, ${a('https://doc.rust-lang.org/book/ch18-02-trait-objects.html', 'chapter 18')} about dyn, and ${a('https://doc.rust-lang.org/book/ch13-01-closures.html', 'chapter 13')} about functions that take something along.`)}

<h3>7. A triangle</h3>
<p>Before you leave, do this one. Take the two programs with the shapes, and add a triangle to each. Then add a question to each: how long is the way around it? Count how many lines you had to touch, and in how many places. It’s the table from before, only now it’s in your fingers.</p>
<p>And print <code>size_of::&lt;Box&lt;dyn Shape&gt;&gt;()</code>, and then the same for <code>Box&lt;Circle&gt;</code>. One’s twice as large as the other. You know what the second half is for.</p>

<h3>8. Saying it out loud</h3>
${ask('Generics, trait objects or enums: how do you choose?', 'If the type’s known while compiling, generics: no cost at run time, but a copy for each type. If I need different ones in one list, or strangers can add some, a trait object, with one indirect call each time. If I know all the kinds and they rarely change, an enum, since the compiler shows me every place when I add one. So the question is what’s added more often, kinds or operations.', 'Would you change your mind for performance?')}
${ask('What does monomorphization mean?', 'The compiler makes a separate copy of a generic function for each type it’s used with, and each of them is optimized as if written by hand. So it’s as fast as it gets, and calls can be inlined. The price is build time and the size of the program.', 'How would you make the program smaller again?')}
${ask('What does a lifetime on a struct say?', 'That it contains a reference, and so it mustn’t outlive what it’s referring to. It’s the same lifetime on the values that it gives out if they point into the original and not into the struct. Then I can keep them after the struct’s gone.', 'When would you rather give the struct its own copy?')}`,
project: { name: 'skies', goal: 'A generator of weather for your game, with several sources that can be exchanged.', stages: [
 ['l1', 'always foggy', '<p>What does your game want to know? How much fog there is at a certain minute, how hard it’s raining, and where the wind’s from. Write that down as a trait, and keep it short.</p><p>Then make two. One always says the same thing, and that’s the one that you’ll use in every test from now on. The other one has a table for the day.</p>', ['There’s a test that runs with the one that’s always the same.', 'The trait has three functions at most.']],
 ['R6-4', 'and a third', '<p>Add one that’s random, from a seed. From the exercise you’ve got both versions, the list and the open one. Only one of them stays. Which?</p><p>Write it down on half a page: what you’ve decided, and why, and what would make you change your mind.</p>', ['The decision says what’s going to be added more often.', 'The same seed gives the same weather.']],
 ['R6-3', 'Tuesday', '<p>Read the table for the day from a CSV file, with your own reader that doesn’t copy anything. If a line’s wrong, it says which one, and what’s in it.</p>', ['A wrong line’s reported, with its number and what it says.']],
 ['l7', 'a strip of sky', '<p>Print a whole day as one line of characters. One for each quarter of an hour, with something light for clear, and something dark for fog. Put three days below each other.</p><p>That’s the picture for the README.</p>', ['The strip’s in the README.', 'I explained out loud the difference between the three ways.']]] },
tasks: {
'R6-2': { title: 'Does it matter?', task: 'The same function twice. Once it’s built separately for each type, and once it only finds out while it’s running. Which is faster, and does anybody notice?</p><p>Write down your guess for pieces of 4 KB and for pieces of 16 bytes. In which of those does the call hardly count, compared with the work?', teach: `
<pre>trait Source { fn next_chunk(&amp;mut self) -&gt; Option&lt;&amp;[u8]&gt;; }</pre>
<p>One source is in memory and the other one’s a file. One function is generic over <code>S: Source</code>, and the other takes <code>&amp;mut dyn Source</code>. Try both sizes, in release mode.</p>`,
  hints: ['How many calls are there for 1 GB, in each case?', 'If the compiler knows which function it’ll be, it can put it right into the loop. What can it do then, besides saving the call?'],
  done: ['Both give the same checksum.', 'I have four times, and worked out from them what one call costs.'] },
'R6-4': { title: 'The fourth one', task: 'The weather comes from somewhere. Write that once as a list of kinds, and once so that anybody can add one. And then add a fourth, and see which was the better choice.</p><p>There’s one that’s always the same, one that’s random from a seed, and one that’s read from a file. Start both versions with just one. And then, for each one that you add, write down which lines you had to touch. That list is the result.',
  hints: ['Who’ll be adding them, you, or somebody who can’t change your list?'],
  done: ['Both versions work.', 'For the fourth, I have every place that had to change, and I know which of them the compiler pointed out.', 'I’ve decided, and can say why.'] },
'R6-3': { title: 'Without copying anything', task: 'Read a line of a table and copy nothing. The fields are windows onto the line, and they’re good for as long as the line is.</p><p>Take <code>a,b,c</code>, without any quotes. Write something that remembers what’s left. And then write the test in which you keep a field after that something is gone.', teach: `
<p>Write <code>struct Fields&lt;'a&gt;</code>, and make it an <code>Iterator&lt;Item = Result&lt;&amp;'a str, FieldError&gt;&gt;</code>. A field may be in quotes. If there’s a doubled quote inside of it, you can’t give it back without copying. So report an error.</p>`,
  hints: ['Each field’s a piece of the <i>line</i>, and never of something that your struct owns.'],
  done: ['There are tests for an empty field, for a comma in quotes, for a quote that’s never closed, and for a comma at the very end.', 'I put all the fields into a <code>Vec&lt;&amp;str&gt;</code>, dropped the iterator, and used them.', 'I know what the compiler says if the field is tied to <code>&amp;self</code>.'] },
'R6-1': { title: 'Will it compile? Again', task: 'Traits and lifetimes this time. What does the compiler let through, and what doesn’t it?</p><p>At each <code>&amp;</code>, ask whether the thing that it points at lives long enough. Put a bracket where it’s born, and a bracket where it dies. And if it prints several words, put single spaces between them.',
  hints: ['With <code>dyn</code>: could there be one table of functions that’s right for every type?'],
  done: ['I wrote all of them down before I looked.', 'I repaired each one that was turned away, with the smallest change that I could find.'] }
}
});
}

{
const o = OLD('R7');
BOOK('R7', {
why: `Where does all the money go? You’ve asked yourself that, and your bank can tell you, if you can read what it gives you: a file with a thousand lines. So you’ll write a command that reads it, and says who you’ve been giving it to. On the way there you’ll do what most programs do all day long. Put things into a collection, go through them, count, sort, take the best few. You’ve built those collections yourself. Here you take the ones that come with Rust, and learn to say in one sentence what used to be a loop. And then you’ll distrust all of it, and let the machine look for the mistake. It goes with chapters 8 and 13 of the book.`,
order: '1 2 3 R7-1 4 5 6 R7-2 7 R7-3 8 v',
lesson: `
<h3>1. Old friends with new names</h3>
<p>You’ve met all of these. You’ve built most of them.</p>
${o.tab[0]}
${rust('Run it three times. Which of the two always prints the same order?', o.pre[0])}
<p>The second one. It’s a tree, so it’s in alphabetical order, always. The first one’s different each time, and that’s on purpose. You remember what happens if somebody sends you names that all land in the same drawer. So each time that your program starts, it mixes them with a new secret number.</p>
<p>So if somebody’s going to look at your output, and compare it with yesterday’s, sort it. Or take the tree.</p>

<h3>2. Read it out loud</h3>
<p>You can go through things with a loop. Or you can write it as a chain:</p>
${rust('Read the first chain out loud, like a sentence. What does it work out?', o.pre[1])}
<p>“From the temperatures, take those over 10, write each as a name and a number, and collect them.” It’s a sentence. And it isn’t slower than a loop. Mostly it turns into the very same instructions.</p>
<p>And what did the last line print? Nothing. The compiler’s even warned you. A chain’s only a <i>plan</i>. Nobody does anything until somebody asks for the values, with <code>collect</code> or <code>sum</code> or a <code>for</code>. It’s the button that says “next”, and nobody’s pressed it. They call that <b>lazy</b>.</p>

<h3>3. When not to</h3>
<p>Once you’ve got the hang of it you’ll want to write <i>everything</i> as a chain. There’ll be one that’s nine lines long, with three brackets inside of each other, and you’ll be proud of it. And in March you won’t know what it does.</p>
<p>“I need the sum and the largest, in one go, and I have to stop at the first negative one.” That’s a loop. As soon as several things are changing along the way, a chain’s a riddle.</p>
<p>There are three ways to begin one, by the way. <code>iter()</code> lets you look at each of them. <code>iter_mut()</code> lets you change them. And <code>into_iter()</code> gives them away, and afterwards the list’s gone. If the compiler says something about a moved value and a loop, that was it.</p>

<h3>4. A million copies of “Ana”</h3>
<p>You’re adding up amounts for each name. There are a million rows, and a hundred different people. If your map keeps its own copy of each name, then for each row you make one, look it up, and throw it away. That’s a million trips for memory.</p>
<p>But the names are already there, in the text that you’ve read. The map can just <i>look</i> at them, <code>BTreeMap&lt;&amp;str, i64&gt;</code>. Then there are no copies. In C you’d be afraid to do that, because who knows if the text’s still there? Here somebody knows.</p>
<p>And go back to this line on the first page, because you’ll write it a thousand times: <code>*h.entry(w).or_insert(0) += 1</code>. “The place for w. If there’s nothing in it, put a zero there. Then add one.” It looks it up once, and not twice.</p>

<h3>5. Minus fifty cents</h3>
<p>And now the amounts. They come as text, and you make whole cents out of them, right at the door. You know why.</p>
${rust('Which of the five are turned away? And is “-0.50” right?', o.pre[2])}
<p>It takes care of something there that’s wrong in a lot of programs. “−0.50”. You take it apart at the point, and you read the front as a number. −0. And that’s 0, because there isn’t a minus zero, and the minus is gone. And then you add 50, and somebody who owed you fifty cents has just been given fifty cents. So look at the minus first, all by itself.</p>
<p>And what doesn’t fit is turned away. It isn’t rounded. If it says 0.999, then I don’t know what that means, and neither do you.</p>

<h3>6. The largest five</h3>
<p>You want the five largest. You could sort all million of them, and take the first five. That works. But you’ve put 999,995 of them into perfect order for nothing.</p>
<p>Keep a little heap with five in it, and turn it upside down, so that the <i>smallest</i> of the five’s on top. He’s the one who has to go when somebody larger comes along.</p>
${rust('The second half of it’s a test. What does it compare? And why are there so few different numbers in it?', o.pre[3])}

<h3>7. Somebody slow and honest</h3>
<p>Look at what that test does. There’s <code>top</code>, which is clever. And there’s <code>slow</code>, which just sorts everything, and is so simple that you believe it. And then ten thousand random lists, and both have to say the same. If they don’t, you’ve got a mistake, and you’ve got the list that shows it.</p>
<p>And there are only five different numbers in it, so that there are lots of equal ones. Equal ones are where the mistakes are hiding. With a million different numbers, you’d never have two the same, and it’d be green for years.</p>
<p>Change <code>&gt; k</code> to <code>&gt;= k</code> and see how long it takes until it’s caught. There’s a library for this, and it also makes the list smaller. You’ve built one.</p>
${more(`${a('https://doc.rust-lang.org/std/collections/index.html', 'Which collection when')}, and ${a('https://doc.rust-lang.org/std/iter/trait.Iterator.html', 'everything that a chain can do')}. Skim the second one. You’ll find things in there that you’ve written by hand.`)}

<h3>8. Saying it out loud</h3>
${ask('How do you find the ten most frequent words in a large file?', 'I go through it line by line and count in a hash map. The map only needs room for the different words. Then a heap with ten, the smallest on top, so it’s the number of words times log of ten and not a full sort. Equal counts are ordered by the word, so that the result’s always the same. If not even the different words fit, I’d split the file by hash first and count each part.', 'And if it’s a stream that never ends?')}
${ask('HashMap or BTreeMap?', 'A hash map’s quicker for looking up single keys, and has no order, in Rust even a different one each time. A BTreeMap is in order, so it can give me ranges, the smallest, and a stable output, and each step costs a bit more. I take the hash map when nobody sees the order, and the tree for everything that’s printed or that needs “from here to there”.', 'Why’s the order different each time?')}
${ask('What does lazy mean for iterators?', 'That a chain of map and filter doesn’t do anything until something at the end asks for values. Then each element goes through the whole chain before the next one starts, so there are no lists in between, and with take it stops early. The trap’s that a map on its own, just for its side effect, never runs.', 'When would you collect in the middle?')}`,
project: { name: 'purse', goal: 'A command that reads your bank’s export and shows where the money goes.', stages: [
 ['l5', 'read it, or refuse it', '<p>Get an export from your bank and look at it. It’ll be stranger than you think. Then make up one of your own that looks the same, with invented names, and use only that from now on. Never put the real one into the repository. Not even for a minute.</p><p>Read rows with a date, a name and an amount.</p>', ['“1.234,50” and “1234.50” are both understood, or turned away with a clear message.', 'There’s no real bank data in the repository, and not in its history either.']],
 ['R7-2', 'three reports', '<p>How much for each name. The five largest. And the most that you’ve spent in any thirty days in a row.</p><p>Each of them’s a function that gives something back, and none of them prints. Then you can test them.</p>', ['The sums in the first report add up to the sum of all the rows.', 'It prints the same each time.']],
 ['R7-3', 'doubt yourself', '<p>For each of the three, write somebody slow and honest. Then let them compete on random data. Did it find anything? Be glad if it did.</p>', ['They agree in 100,000 random cases.', 'I wrote down the smallest case that ever went wrong.']],
 ['l8', 'line them up', '<p>Make a neat table of it, with the numbers lined up on the right, so that one can read it at a glance. In the README, explain in three sentences why you count in cents.</p><p>And then run it on your real one, at home, by yourself.</p>', ['The README has an example, from invented data.', 'I explained the heap for the largest five out loud.']]] },
tasks: {
'R7-1': { title: 'Side by side', task: 'Four small functions, each of them once as a loop and once as a chain. And then decide for each which one you’d rather read a year from now.</p><p>The sum of the even ones in [1, 2, 3, 4] is 6. As a loop, and then with <code>filter</code> and <code>sum</code>. Say the chain out loud.', teach: `
<p>They are: the sum of the even numbers. The places of the words that are longer than n. Neighbors that are more than d apart, with <code>windows(2)</code>. And the largest so far, at each place.</p>`,
  hints: ['<code>scan</code> carries something along the chain.'],
  done: ['Both versions agree on random input.', 'For each of the four, I know which one I’d keep, and why.'] },
'R7-2': { title: 'Rows of money', task: 'A list of payments. Read them, add them up for each account, find the three largest, and work out the sum of the last few minutes, without keeping everything in memory.</p><p>The amounts first. “12.3” is 1230, “-0.05” is −5, and “1.234” is an error. Mind the minus with a zero behind it.', teach: `
<p>In a crate called <code>rows</code>, write <code>Row</code>, <code>parse_rows</code>, <code>totals</code>, <code>top_k</code> and <code>Window</code>. The first lines of the checker say exactly what they look like.</p>
<ul><li>An amount may have a minus, and two places after the point at most. Everything else is an error <code>"amount"</code>, with its line.</li><li><code>top_k</code> gives the largest first, and if two are equal, by name. It never holds more than k while it’s going through the list.</li><li><code>Window::new(span)</code> keeps what’s later than the newest time minus <code>span</code>. <code>push</code> turns away anything that’s older than the newest.</li></ul>
<p>Run the checker in release mode. It gives <code>top_k</code> two million of them.</p>`,
  hints: ['In a heap of <code>Reverse((count, Reverse(name)))</code>, who’s on top?', 'Keep the sum, and take away what falls out of the window.'],
  done: ['5 of 5 from the checker.', 'I know what <code>top_k</code> costs, and what a <code>push</code> costs on average.', 'I measured it against a full sort.'] },
'R7-3': { title: 'Always true', task: 'Say what’s always true, and let the computer look for an example against it.</p><p>One sentence: “If I write an amount and read it again, it’s the same.” Then put in a mistake, on purpose, and see whether it’s found.', teach: `
<p>There’s a crate for it, <code>proptest</code>. An amount that’s been written and read again is the same. The totals of all accounts add up to the sum of all the rows. And <code>top_k</code> says the same as somebody who sorts everything.</p>`,
  hints: ['<code>proptest! { #[test] fn name(v in prop::collection::vec(any::&lt;i64&gt;(), 0..100)) { … } }</code>'],
  done: ['All three are true.', 'I have a version that’s broken on purpose, and the small example that it found.'] }
}
});
}
}
