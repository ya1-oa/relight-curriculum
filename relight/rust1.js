// The Rust part, written from the first line to the last (CP-0046): R0 the start, R1 ownership, R6 traits, R7 collections, R2 async, R8 a web service.
{
const { more, a, run, rs, sh, code, ask, tryit, talk, work, tb } = GROW;
const BOOK = 'https://doc.rust-lang.org/book/';

/* ---------- R0 ---------- */
Object.assign(window.RES.R0, {
why: `Why learn another language? Because Rust makes you say things that other languages only think about: who owns this memory, what if there is no value, what if it fails? If you forget one, the program isn’t compiled. That is tiring in the first two weeks, and after that it is a great relief. Programs in Rust are as fast as in C, and a whole class of bugs is missing. This module follows chapters 1 to 3, 6, 7, 9, 11 and 12 of the official book. You can try every program without installing anything: the link below it opens it in the Rust Playground.`,
lesson: `
<h3>The tools</h3>
<p>Install Rust with <code>rustup</code> (see the link at the end). Then you have <code>cargo</code>, which does everything: make a project, build it, test it, fetch libraries.</p>${code(`cargo new hello      # makes a folder with src/main.rs
cd hello
cargo run            # builds and starts it
cargo check          # only looks for mistakes, much faster
cargo test           # runs the tests
cargo build --release   # the fast version`)}
<p>While you write, use <code>cargo check</code> all the time. And read the messages. They are the best of all languages: they say what is wrong, show the place, and often give the repair as well.</p>
${rs('What does it print? And what does the compiler say if you leave out mut?', `
fn main() {
    let name = "Ada";
    let mut lamps = 3;
    lamps += 1;
    println!("{name} has {lamps} lamps");
}`)}
<p>Notice: a variable can’t be changed unless you say <code>mut</code>. That is the usual case, and not the exception.</p>

<h3>Values and types</h3>
<p>Every number has a fixed size: <code>u8</code> goes from 0 to 255, <code>i32</code> is a signed one with 32 bits, and <code>usize</code> is for lengths and positions. What happens if a sum is too large?</p>
${rs('Three ways to compute 250 + 10 in eight bits. What does each give?', `
fn main() {
    let a: u8 = 250;
    println!("{:?}", a.checked_add(10));
    println!("{}", a.wrapping_add(10));
    println!("{}", a.saturating_add(10));

    let price = 12;
    let size = if price > 10 { "large" }
               else { "small" };
    println!("{size}");
}`)}
<p>With a simple <code>+</code>, the program stops with a message, a <b>panic</b>, while you develop. In the fast version it goes round silently, from 255 to 0. So where it can happen, say what you mean, with one of the three.</p>
<p>And look at the <code>if</code>: it <b>has a value</b>. Nearly everything in Rust has one, also a block in braces: the last line without a semicolon is its result. So functions often have no <code>return</code>.</p>
${tryit('fn double(x: i32) -> i32 { x * 2; } doesn’t compile. Why?', 'The semicolon turns the value into a statement without a result. The function promises a number and gives nothing. Remove it.')}

<h3>Text</h3>
<p>There are two types for text, and everyone stumbles over them. A <code>String</code> <b>owns</b> its text, and can grow. A <code>&amp;str</code> only <b>looks</b> at a text that belongs to somebody else. Functions that only read take <code>&amp;str</code>.</p>
${rs('How long is “é”? And why doesn’t word[0] exist?', `
fn shout(s: &str) -> String {
    s.to_uppercase() + "!"
}
fn main() {
    let word = String::from("café");
    println!("{}", shout(&word));
    println!("{} bytes", word.len());
    println!("{} characters",
             word.chars().count());
    println!("{:?}", &word[0..3]);
}`)}
<p>The é takes two bytes (S1). So position 3 is a byte in the middle of the text, and position 4 in the middle of a letter. Rust won’t hand out half a letter, and therefore there is no <code>word[0]</code>.</p>

<h3>Errors are values</h3>
<p>In Python an error jumps out of any function, and nothing in its first line says so. In Rust it stands in the type of the result. <code>Result</code> is either <code>Ok(value)</code> or <code>Err(error)</code>. <code>Option</code> is <code>Some(value)</code> or <code>None</code>. You can’t get at the value without dealing with the other case.</p>
${rs('What does each of the three calls give?', `
fn sum(text: &str) -> Result<i64, String> {
    let mut total = 0;
    for (n, line) in text.lines().enumerate() {
        for w in line.split_whitespace() {
            let x: i64 = w.parse().map_err(
              |_| format!("line {}: {w:?}",
                          n + 1))?;
            total += x;
        }
    }
    Ok(total)
}
fn main() {
    println!("{:?}", sum("3 4\\n5"));
    println!("{:?}", sum("3\\n4 x"));
    match sum("") {
        Ok(n) => println!("empty: {n}"),
        Err(e) => println!("bad: {e}"),
    }
}`)}
<p>The small <code>?</code> does a lot: “if this is an error, give it back to my caller at once. Otherwise go on with the value.” So one sees at each place where a function may end early. And <code>match</code> must cover <b>every</b> case, or it isn’t compiled.</p>
<p>There is also <code>unwrap()</code>: “give me the value, and if there is none, crash.” In a test or a first draft that is fine. Not for a file whose name was typed by a user.</p>
${tryit('How do you say: take the number, or 0 if it isn’t one?', 'w.parse().unwrap_or(0). Harmless, because it can’t crash. But think about whether 0 is right, or if you are hiding a mistake.')}

<h3>Tests and output</h3>
<p>Tests stand in the same file as the code:</p>${code(`#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn empty_is_zero() { assert_eq!(sum(""), Ok(0)); }
}`)}
<p>Divide every program into two files from the beginning: <code>src/lib.rs</code> with all that thinks, and <code>src/main.rs</code> with a few lines that read, call and print. What is in main can’t be tested by other files. Results go to the normal output with <code>println!</code>, and messages to the other one with <code>eprintln!</code> (S3 says why).</p>
${more(`${a('https://www.rust-lang.org/tools/install', 'install Rust')}, ${a(BOOK, 'the book')}, and ${a('https://rustlings.rust-lang.org/', 'rustlings')}, small exercises in which you repair broken programs.`)}

${work([
 '<b>Read the errors.</b> Make five mistakes on purpose: forget mut, a semicolon too many, a missing case in match, a wrong type, an unknown name. Write down the number of each error.',
 '<b>Fast and slow.</b> Add up the numbers to a billion, with and without --release.',
 '<b>Where does it wrap?</b> let x: u8 = 255; add 1 to it, in both versions. (The compiler may see through you. Read the number from the input.)',
 '<b>Say it without unwrap.</b> Take a program with three unwraps, and make it end with a good message instead.'], [
 'Write the solution of your first S2 exercise once more, in Rust, with a test.',
 'Explain the difference between String and &str with books: owning one, and reading in the library.',
 'Which functions in your last Python program can fail, although their first line doesn’t say so?'])}
${talk(
 ask('How does Rust handle errors?', 'As values. A function that can fail returns a Result, and one that may find nothing an Option. The compiler makes me deal with both cases, with match or with the question mark, which hands the error to my caller. So the first line of a function says if it can fail. panic is for mistakes in the program itself, not for bad input.', 'When is unwrap acceptable?'),
 ask('What is the difference between String and &str?', 'String owns its bytes on the heap and can grow. &str is a view: an address and a length, into text that somebody else owns. Functions that read take &str, since both can be handed to them. Both hold UTF-8, so length means bytes, and one can’t take a single position as a letter.', 'What does it cost to turn one into the other?'),
 ask('Why would you use Rust for a project, and why not?', 'For it: no garbage collector, the speed of C, and the compiler rules out dangling pointers and data races. Good for parsers of foreign data, tools, servers with tight limits. Against it: it takes longer to write and to learn, compiling is slow, and for a web page with a database the language is seldom the bottleneck. I would ask who has to maintain it.', 'What would you rewrite in Rust in your last project, if anything?'))}
`});

/* ---------- R1 ---------- */
Object.assign(window.RES.R1, {
why: `In C you free memory yourself, and one day you free it twice. In Python a helper runs behind you and cleans up, which costs time. Rust does neither. The compiler finds out where each thing is no longer needed, and adds the cleaning up there. For this it needs three simple rules. They are the heart of the language, and in the first days you will fight with them. This module shows what they protect you from, with chapters 4, 8 and 10 of the book.`,
lesson: `
<h3>One owner</h3>
<p>Each value has exactly <b>one</b> owner. When the owner ends, the value is cleaned up. And if you give it to somebody else, you no longer have it:</p>
${rs('One line is commented out. What happens if you activate it?', `
fn eat(s: String) {
    println!("{s} eaten");
}   // s ends here: memory is freed

fn main() {
    let a = String::from("apple");
    let b = a;          // a moves into b
    // println!("{a}");  // error E0382
    println!("{b}");
    let c = b.clone();  // a second apple
    eat(b);
    println!("{c} is still here");
}`)}
<p>In Python, <code>b = a</code> gives two names for one thing (P1). Here the thing <b>moves</b>, and the old name is invalid. Why so strict? If both were valid, both would clean up at the end, and the same memory would be freed twice.</p>
<p>Simple values such as numbers are just copied, since there is nothing to clean up. And if you really want two texts, say so with <code>clone()</code>. It costs memory, and one can see it. But don’t write clone everywhere just so that the compiler is quiet. Ask first who should own the thing.</p>

<h3>Lending</h3>
<p>You don’t want to give a book away each time somebody wants to read it. So you <b>lend</b> it. <code>&amp;x</code> means: you may look. <code>&amp;mut x</code> means: you may also change it. And here is the most important rule of Rust:</p>
<p><b>As many readers as you like, or a single one who writes. Never both at the same time.</b></p>
${rs('Move the println! above the push. Why does it compile then?', `
fn longest(words: &Vec<String>) -> usize {
    words.iter().map(|w| w.len())
         .max().unwrap_or(0)
}
fn add(words: &mut Vec<String>) {
    words.push("lantern".to_string());
}
fn main() {
    let mut w = vec!["fog".to_string()];
    add(&mut w);
    println!("{}", longest(&w));

    // let first = &w[0];
    // w.push("rail".to_string());
    // println!("{first}");   // error E0502
}`)}
<p>What is wrong with the three lines at the end? The list may be full. Then <code>push</code> moves everything to a larger place (F3). And <code>first</code> would point to the old place, which now belongs to somebody else. In C++ this compiles, and usually even works, until it doesn’t. Rust sees that a reader is still there, and refuses the writer.</p>
<p>A loan ends with its <b>last use</b>. So the order of the lines decides.</p>
${tryit('Two threads want to change the same list. Does the rule help there as well?', 'Yes. Two writers at once are forbidden, so data races can’t be compiled. One has to put a lock around it, and the lock hands out the right to write to one at a time.')}

<h3>Lifetimes</h3>
<p>No loan may last longer than the thing itself. If the owner is gone and somebody still has the address, that is a <b>dangling</b> reference. The compiler checks it by comparing how long each lives:</p>
${rs('What is missing if you remove the three ’a?', `
fn longer<'a>(x: &'a str, y: &'a str)
    -> &'a str {
    if x.len() >= y.len() { x } else { y }
}
fn main() {
    let a = String::from("station");
    let r;
    {
        let b = String::from("lamp");
        r = longer(&a, &b).to_string();
        // without .to_string(): E0597,
        // b does not live long enough
    }
    println!("{r}");
}`)}
<p>The function gives back one of the two, and the compiler can’t know which. So you tell it: “the result is valid as long as <b>both</b> are.” That is what <code>'a</code> says, a <b>lifetime</b>. It makes nothing live longer. It is only a statement, and it is checked. With just one reference going in, you can leave it out.</p>

<h3>Slices, and reading bytes safely</h3>
<p>A <b>slice</b> <code>&amp;[u8]</code> is a view into a row of bytes: address and length. So you can hand on a piece of a message without copying it. Let us read a message whose first byte says how long it is. It comes from the network, so it may lie:</p>
${rs('What happens in each of the four cases? Which one would have crashed with buf[1..1 + n]?', `
#[derive(Debug, PartialEq)]
enum Next<'a> {
    Message(&'a [u8], usize),
    NeedMore,
    TooLong(usize),
}
fn read(buf: &[u8]) -> Next<'_> {
    let Some(&n) = buf.first() else {
        return Next::NeedMore };
    let n = n as usize;
    if n > 100 { return Next::TooLong(n); }
    match buf.get(1..1 + n) {
        Some(m) => Next::Message(m, 1 + n),
        None => Next::NeedMore,
    }
}
fn main() {
    println!("{:?}", read(b"\\x02hi\\x03yes"));
    println!("{:?}", read(b"\\x05he"));
    println!("{:?}", read(b""));
    println!("{:?}", read(b"\\xffabc"));
}`)}
<p><code>buf[1..6]</code> stops the program if the buffer is shorter. <code>buf.get(1..6)</code> gives an Option. For everything that comes from outside, use <code>get</code>. And the <code>enum</code> lists all possible results, so nobody can forget one.</p>

<h3>When things are dropped</h3>
<p>A file is closed, a lock is opened and memory is freed when the owner ends. The function for that is called <code>drop</code>. Its order can be watched:</p>
${rs('In which order do the four lines appear?', `
struct Lamp(&'static str);
impl Drop for Lamp {
    fn drop(&mut self) {
        println!("{} goes out", self.0);
    }
}
fn main() {
    let _a = Lamp("a");
    let _b = Lamp("b");
    let _ = Lamp("c");   // look closely
    println!("end of main");
}`)}
<p>Lamp c goes out <b>at once</b>. The name <code>_</code> alone keeps nothing, and <code>_b</code> does. With a lock this is a nasty mistake: <code>let _ = lock();</code> opens it again immediately, and the compiler hardly complains. At the end, the others go in reverse order.</p>
${more(`${a(BOOK + 'ch04-00-understanding-ownership.html', 'chapter 4 of the book')}, which one should read twice, and ${a('https://doc.rust-lang.org/error_codes/error-index.html', 'the list of all errors')} with explanations.`)}

${work([
 '<b>Collect errors.</b> Produce E0382, E0499, E0502 and E0597 yourself, each in the shortest possible program. Then repair each in two ways.',
 '<b>Count the copies.</b> Take a program with clone(). Remove one after the other. Which are really needed?',
 '<b>Lie about the length.</b> Send your reader 10,000 random byte strings. It must never crash.',
 '<b>The same in C++.</b> Write the example with first and push in C++, and run it with -fsanitize=address (X1).'], [
 'Draw boxes and arrows for let b = a; with a String, before and after.',
 'Explain “many readers or one writer” with a document in an office.',
 'For five functions of your own: do they need the thing itself, a look at it, or the right to change it?'])}
${talk(
 ask('Explain ownership in Rust.', 'Every value has one owner, and is freed when the owner ends. Assigning or passing it moves it, so there is never a second one who frees it too. Without giving it away, one can lend it: many may read, or one may write. The compiler checks all this, so it costs nothing while the program runs. It rules out double frees, use after free and data races.', 'What does it cost you as a programmer? What about a tree with pointers to the parent?'),
 ask('Why can’t you change a list while you hold a reference to an element?', 'Changing may move the elements to another place, and my reference would point to freed memory. The rule “readers or one writer” forbids it. I can finish using the reference first, keep the index instead, or copy the element. In C++ the same code compiles and fails now and then.', 'What is a lifetime annotation good for? Does it change the program?'),
 ask('How do you parse data from a stranger safely?', 'I treat every length as a lie until it is checked against a limit and against what is really there. I use get in place of indexing, and return an enum with all outcomes: a message, not enough yet, or a named error. No panic on bad input, because that would let anyone stop the server. And I test it with random bytes.', 'What is fuzzing?'))}
`});

/* ---------- R6 ---------- */
Object.assign(window.RES.R6, {
why: `You write a function that finds the largest number in a list. Next week you need it for texts, and then for dates. Do you write it three times? Rust has three ways to make one piece of code work for many kinds of things, and an experienced programmer knows what each costs. That is this module, after chapters 10, 13 and 18 of the book. The idea behind it, promises that others can rely on, is that of P4.`,
lesson: `
<h3>A bound is a precondition on a type</h3>
<p>A <b>trait</b> is a list of abilities: “can be compared”, “can be printed”. A function can demand them of a type it doesn’t know:</p>
${rs('What does the compiler say if you delete “: PartialOrd”?', `
fn largest<T: PartialOrd>(xs: &[T])
    -> Option<&T> {
    let mut best = xs.first()?;
    for x in xs {
        if x > best { best = x; }
    }
    Some(best)
}
fn main() {
    println!("{:?}", largest(&[3, 9, 4]));
    println!("{:?}",
        largest(&["fog", "rail", "lamp"]));
    println!("{:?}", largest::<f64>(&[]));
}`)}
<p><code>T: PartialOrd</code> reads: “for every type T that can be compared”. The function may use only what it has demanded, and the caller must bring it. Both sides are checked.</p>
<p>How fast is that? The compiler writes a <b>separate copy</b> of the function for each type that you use. Such code is called <b>generic</b>. It is as fast as if you had written each by hand. The price: longer compiling and a larger program.</p>

<h3>Deciding at run time</h3>
<p>And if a single list should hold <b>different</b> things? A circle beside a rectangle? Then one can’t decide while compiling. One puts each into a box, and beside it a small table that says where its functions are:</p>
${rs('One of the shapes comes from a user’s input. Why can’t this be done with generics alone?', `
trait Shape {
    fn area(&self) -> f64;
    fn name(&self) -> String { "shape".into() }
}
struct Circle(f64);
struct Rect(f64, f64);
impl Shape for Circle {
    fn area(&self) -> f64 {
        3.14159 * self.0 * self.0 }
    fn name(&self) -> String { "circle".into() }
}
impl Shape for Rect {
    fn area(&self) -> f64 { self.0 * self.1 }
}
fn main() {
    let all: Vec<Box<dyn Shape>> =
        vec![Box::new(Circle(1.0)),
             Box::new(Rect(2.0, 3.0))];
    for s in &all {
        println!("{} {:.2}", s.name(), s.area());
    }
}`)}
<p><code>dyn Shape</code> means: “some type with this trait, which one we learn while running”. Each call first looks into the table and then jumps. That takes one or two billionths of a second. For a thousand calls nobody notices it. In a loop with a hundred million it counts.</p>

<h3>A list of cases</h3>
<p>If you know all kinds in advance, there is a third way, and often it is the best: an <code>enum</code>.</p>${code(`enum Shape { Circle(f64), Rect(f64, f64) }
fn area(s: &Shape) -> f64 {
    match s {
        Shape::Circle(r)  => 3.14159 * r * r,
        Shape::Rect(w, h) => w * h,
    }
}`)}
<p>No box and no table, and the <code>match</code> must be complete. Which one should you take? Ask: <b>what will be added more often?</b></p>
${tb(['', 'a new kind (triangle)', 'a new ability (perimeter)'], ['<b>enum</b>', 'change every match', 'write one function'], ['<b>trait</b>', 'write one block', 'change every kind'])}
${tryit('A game has 5 kinds of enemies, fixed. New abilities come every week. And an editor in which strangers can add plug-ins?', 'The game: an enum. The editor: a trait with dyn, since the kinds aren’t known when it is compiled.')}

<h3>Traits you should implement</h3>
<p>Write above nearly each of your types: <code>#[derive(Debug, Clone, PartialEq)]</code>. Then it can be printed with <code>{:?}</code>, copied, and compared in tests. For output that people see, write <code>Display</code> by hand. If it should be a key in a map, add <code>Eq</code> and <code>Hash</code>, and derive both together, so that equal things have equal hashes (P1).</p>
<p>And <code>From</code> is a special one. If you say how to make your error from a foreign one, the <code>?</code> converts it by itself:</p>
${rs('Where is the foreign error turned into ours?', `
#[derive(Debug)]
enum ConfigError { Missing(String),
                   BadNumber(String) }
impl From<std::num::ParseIntError>
    for ConfigError {
    fn from(e: std::num::ParseIntError) -> Self {
        ConfigError::BadNumber(e.to_string())
    }
}
fn port(line: &str) -> Result<u16, ConfigError> {
    let (_, v) = line.split_once('=').ok_or(
        ConfigError::Missing("=".into()))?;
    Ok(v.trim().parse()?)
}
fn main() {
    println!("{:?}", port("port = 80"));
    println!("{:?}", port("port 80"));
    println!("{:?}", port("port = 99999"));
}`)}

<h3>A struct that borrows</h3>
<p>You want to go through the fields of a long line without copying each one. So your iterator holds a view into the text. Then it must say how long it is valid:</p>
${rs('The iterator is gone at the end. Why are the words still valid?', `
struct Words<'a> { rest: &'a str }
impl<'a> Iterator for Words<'a> {
    type Item = &'a str;
    fn next(&mut self) -> Option<&'a str> {
        let s = self.rest.trim_start();
        if s.is_empty() { return None; }
        let end = s.find(' ')
                   .unwrap_or(s.len());
        self.rest = &s[end..];
        Some(&s[..end])
    }
}
fn main() {
    let text = String::from("mind  the gap");
    let words: Vec<&str> =
        Words { rest: &text }.collect();
    println!("{words:?}");
}`)}
<p>The words point into the <b>text</b>, and not into the iterator. That is what the <code>'a</code> in the result says. Leave it out there, and the compiler assumes that each word is borrowed from the iterator. Then you couldn’t fetch the second while you hold the first.</p>

<h3>Closures</h3>
<p>A closure is a function that takes something with it from around (P1). Rust distinguishes three kinds, by what it does with what it took: it only reads (<code>Fn</code>), it changes it (<code>FnMut</code>), or it gives it away and can therefore run only once (<code>FnOnce</code>). If you write a function that takes one, demand as little as possible. If you call it only once, <code>FnOnce</code> is enough, and then everybody can use it.</p>
${more(`${a(BOOK + 'ch10-00-generics.html', 'chapter 10')} on traits and lifetimes, ${a(BOOK + 'ch18-02-trait-objects.html', 'chapter 18')} on dyn, ${a(BOOK + 'ch13-01-closures.html', 'chapter 13')} on closures.`)}

${work([
 '<b>Add a triangle</b> to both versions, and then a perimeter. Count the lines that you had to change in each.',
 '<b>Look at the size.</b> println!("{}", size_of::&lt;Box&lt;dyn Shape>>()) and the same for Box&lt;Circle>. Explain the difference.',
 '<b>Look into the machine.</b> Put the generic largest and one with dyn into the Compiler Explorer. Where is the jump through the table?',
 '<b>Leave out ’a</b> in next(). Read the message until you can explain it.'], [
 'For three programs of yours: which types would be an enum, and which a trait?',
 'Write the abilities that a “store” needs (save, load, delete) as a trait, with a sentence of promise for each.',
 'Explain the table of functions with a telephone list.'])}
${talk(
 ask('Generics, trait objects or enums: how do you choose?', 'If all kinds are known and stay so, an enum: no allocation, and the compiler finds every forgotten case. If the kind is known while compiling, but the caller chooses it, generics: as fast as handwritten code, but larger. If different kinds are in one list, or come from a plug-in, a trait object, with a jump through a table for each call. If speed matters, I look first at how many calls there are.', 'What can a trait not have if you want to use it with dyn?'),
 ask('What does monomorphization mean?', 'For each concrete type with which a generic function is used, the compiler makes a copy of its own. So calls are direct and can be optimised. In return the program gets larger and compiling slower. Java and TypeScript do it differently: there one version works for all.', 'When would the larger program be slower?'),
 ask('What does a lifetime on a struct say?', 'That it holds a borrowed view, and can’t live longer than what it looks at. I use this for parsers that don’t copy. If it gets complicated, or if the pieces must outlive the text, I let the struct own its data. The simpler version is often fast enough.', 'Why do beginners often fight with structs that borrow?'))}
`});

/* ---------- R7 ---------- */
Object.assign(window.RES.R7, {
why: `Most programs do the same few things all day: put things into collections, go through them, count, sort and take the best. You built the structures for that yourself in F3 and F4. Here you use the ones that come with Rust, and learn to do it in short, clear chains. And you test your fast version against a slow one that nobody can doubt, as in B5. The basis is chapters 8 and 13 of the book.`,
lesson: `
<h3>F3’s structures, under their Rust names</h3>
${tb(['You need', 'Take', 'It is'], ['a row of things', '<code>Vec</code>', 'a dynamic array'], ['a queue', '<code>VecDeque</code>', 'a ring: quick at both ends'], ['to find by name', '<code>HashMap</code>', 'a hash table'], ['names in order, or a range', '<code>BTreeMap</code>', 'a wide, balanced tree'], ['the largest, again and again', '<code>BinaryHeap</code>', 'a heap'])}
${rs('Run it three times. Which of the two maps always prints the same order?', `
use std::collections::{HashMap, BTreeMap};
fn main() {
    let text = "the fog the rail the lamp";
    let mut h = HashMap::new();
    let mut b = BTreeMap::new();
    for w in text.split(' ') {
        *h.entry(w).or_insert(0) += 1;
        *b.entry(w).or_insert(0) += 1;
    }
    println!("{h:?}");
    println!("{b:?}");
}`)}
<p>The hash table mixes with a secret number that is new at each start. So nobody can send you names that all land in one place (F3). That means: its order is different every time. If the output should always be the same, sort it, or take the BTreeMap.</p>

<h3>Iterators</h3>
<p>You can go through things with a loop, or with a <b>chain</b>. Both give the same machine code, more or less. The question is only which can be read more easily:</p>
${rs('Read the chain aloud. What does it compute?', `
fn main() {
    let temps = [("Oslo", 4), ("Rome", 21),
                 ("Cairo", 29), ("Bern", 12)];
    let warm: Vec<String> = temps.iter()
        .filter(|(_, t)| *t > 10)
        .map(|(c, t)| format!("{c} {t}"))
        .collect();
    println!("{warm:?}");

    let sum: i32 = temps.iter()
        .map(|(_, t)| t).sum();
    println!("{}", sum / temps.len() as i32);

    temps.iter().map(|x| println!("{x:?}"));
}`)}
<p>The last line prints <b>nothing</b>, and the compiler warns you. A chain is only a plan. It starts when somebody asks for the values: <code>collect</code>, <code>sum</code>, or a <code>for</code>. Such behaviour is called <b>lazy</b>.</p>
<p>And there are three ways to begin: <code>iter()</code> lends each element, <code>iter_mut()</code> lends it for changing, and <code>into_iter()</code> gives it away, so the list is gone afterwards.</p>
${tryit('You need the sum and the largest in one go, and must stop at a negative number. Chain or loop?', 'A loop. As soon as several values change along the way, a chain becomes a riddle.')}

<h3>Borrowed keys</h3>
<p>You add up amounts for each account, a million rows with 100 different names. If your map stores its own copy of each name, you have a million copies at first. It can also simply <b>look</b> at the text: a <code>BTreeMap&lt;&amp;str, i64&gt;</code>. The compiler makes sure that the text lives as long as the map.</p>
<p>And look once more at <code>*h.entry(w).or_insert(0) += 1</code> above. It means: “the place for w. If it is empty, put a 0 there. Then add 1.” One search, and not two.</p>

<h3>Money</h3>
${rs('Which of the five amounts are refused? Is “-0.50” right?', `
fn cents(s: &str) -> Option<i64> {
    let (neg, s) = match s.strip_prefix('-') {
        Some(r) => (true, r),
        None => (false, s) };
    let (e, c) = s.split_once('.')
                  .unwrap_or((s, "00"));
    if c.len() != 2 || e.is_empty()
       || !(e.to_owned() + c).bytes()
           .all(|b| b.is_ascii_digit()) {
        return None;
    }
    let v = e.parse::<i64>().ok()?
        .checked_mul(100)?
        .checked_add(c.parse().ok()?)?;
    Some(if neg { -v } else { v })
}
fn main() {
    println!("{}", 0.1 + 0.2 == 0.3);
    for s in ["12.34", "7", "-0.50",
              "0.999", "1e3"] {
        println!("{s:>6} {:?}", cents(s));
    }
}`)}
<p>Decimal numbers with a point aren’t exact in a computer (S2). So turn amounts into whole cents as soon as they come in. What doesn’t fit is refused, and not rounded. And look at −0.50: if you read the −0 and the 50 separately, the minus gets lost, because there is no −0. That mistake is in many programs.</p>

<h3>The k largest</h3>
<p>From a million numbers you want the ten largest. Sorting everything works, and is more than you need. Keep a small heap with ten. Its <b>smallest</b> is on top, and has to go whenever something larger comes (F3):</p>
${rs('The second half is a test. What does it compare, and why with so few different values?', `
use std::{cmp::Reverse,
          collections::BinaryHeap};
fn top(xs: &[u32], k: usize) -> Vec<u32> {
    let mut h = BinaryHeap::new();
    for &x in xs {
        h.push(Reverse(x));
        if h.len() > k { h.pop(); }
    }
    let mut v: Vec<u32> =
        h.into_iter().map(|r| r.0).collect();
    v.sort_by(|a, b| b.cmp(a));
    v
}
fn slow(xs: &[u32], k: usize) -> Vec<u32> {
    let mut v = xs.to_vec();
    v.sort_by(|a, b| b.cmp(a));
    v.truncate(k);
    v
}
fn main() {
    println!("{:?}", top(&[5, 1, 9, 7, 9], 3));
    let mut seed = 1u32;     // simple chance
    for _ in 0..10_000 {
        let mut xs = vec![];
        for _ in 0..seed % 9 {
            seed = seed.wrapping_mul(1103515245)
                       .wrapping_add(12345);
            xs.push((seed >> 16) % 5);
        }
        seed = seed.wrapping_add(7);
        assert_eq!(top(&xs, 3), slow(&xs, 3),
                   "{xs:?}");
    }
    println!("10000 random lists agree");
}`)}
<p>The slow version is so simple that one believes it. If both ever differ, you have a bug, and the list that shows it. Use few different values, so that many are equal: equal ones are where most mistakes hide. In exercise R7-3 the library proptest does this, and also makes the example smaller.</p>
${more(`${a('https://doc.rust-lang.org/std/collections/index.html', 'when to use which collection')}, and ${a('https://doc.rust-lang.org/std/iter/trait.Iterator.html', 'all methods of iterators')}. Skim it once; you will find things you have written by hand.`)}

${work([
 '<b>Loop against chain.</b> Add up the squares of the even numbers below 100 million both ways, with --release. Is there a difference?',
 '<b>Break top():</b> replace > k by >= k. How many random lists does the test need to notice it?',
 '<b>Count allocations.</b> A map with String keys against one with &str keys, for a million rows. Measure time and memory.',
 '<b>Sort by two things.</b> People by age, and with equal age by name. One line with sort_by_key and a tuple.'], [
 'For five tasks from your week: which collection, and why?',
 'Rewrite a program of yours that sorts everything only to take the first few.',
 'Write three statements that must hold for every sorted list.'])}
${talk(
 ask('How do you find the ten most frequent words in a large file?', 'I go through it line by line and count in a hash map, with entry. Then a heap of size ten with the smallest on top, so I don’t sort all words. That is n steps for counting plus about m log 10 for m different words. With equal counts I decide by the alphabet, so that the result is always the same. If the words don’t fit into memory, I divide them by their hash into files.', 'And with ten machines?'),
 ask('HashMap or BTreeMap?', 'HashMap if I only look up single keys: on average it takes the same time whatever the size. BTreeMap if I need the order, the next larger one, or a range, or an output that is always the same. The difference in speed is small for a few thousand entries, so there I take the one that makes the program simpler.', 'Why is the order of a HashMap different at each start?'),
 ask('What does lazy mean for iterators?', 'map and filter compute nothing. They only note what is to be done. The values are computed one by one when something asks for them. So a chain needs no lists in between, it can be endless, and take(5) stops all the work after five. One has to remember to consume it, or nothing happens.', 'What is the difference between iter and into_iter?'))}
`});

/* ---------- R2 ---------- */
Object.assign(window.RES.R2, {
why: `A server has 10,000 open connections, and nearly all of them are silent at any moment. A thread for each would need much memory. In P2 you met the idea: one worker who turns to somebody else whenever something has to wait. Here you do it in Rust with the library Tokio, and the compiler checks what several workers share. At the end stand two things that few people know: what really happens when something is cancelled, and how to test a waiting time of 30 seconds in no time.`,
lesson: `
<h3>A future does nothing by itself</h3>
${rs('In which order do the lines appear? Which line surprises you?', `
use tokio::time::{sleep, Duration};
async fn tea(name: &str, ms: u64) {
    println!("{name} starts");
    sleep(Duration::from_millis(ms)).await;
    println!("{name} ready");
}
#[tokio::main]
async fn main() {
    let a = tea("green", 50);
    println!("nothing has happened yet");
    a.await;
    tokio::join!(tea("black", 60),
                 tea("mint", 20));
}`)}
<p>Calling <code>tea(…)</code> doesn’t start anything. You get a <b>future</b>, a plan for something that will be ready later. Only <code>.await</code> gets it going. With <code>join!</code> both go on at the same time: while one waits, the other works.</p>
<p>How is that possible without a thread for each? The compiler turns each async function into a small machine with <b>states</b>, one for every <code>.await</code> (F1b). In it are only those variables that are still needed there. So a waiting task takes a few hundred bytes, and a thread needs memory for a whole stack.</p>
<p><code>tokio::spawn</code> starts a task that runs on by itself, perhaps on another thread. So it must <b>own</b> its data, or share it with <code>Arc</code>, a pointer that counts its owners. If you forget that, the program isn’t compiled.</p>
${tryit('You call an async function and forget the .await. What happens?', 'Nothing at all. The work isn’t done. Luckily the compiler warns you: “futures do nothing unless you .await or poll them”.')}

<h3>Reading frames</h3>
<p>From C4 you know: a network delivers a <b>stream</b>, without borders between messages. So you write the length in front. When reading, you must keep three endings apart:</p>
<ol><li>The stream ends <b>between</b> two messages. That is a normal goodbye.</li><li>It ends <b>in the middle</b> of one. Something was cut off: an error.</li><li>The length is larger than you permit. Refuse it <b>before</b> you reserve memory, or a stranger makes you reserve 4 gigabytes with four bytes.</li></ol>
${rs('Which of the three endings appears here?', `
use tokio::io::{AsyncRead, AsyncReadExt,
                AsyncWriteExt};
async fn frame<R: AsyncRead + Unpin>(r: &mut R)
    -> Result<Option<Vec<u8>>, String> {
    let mut len = [0u8; 4];
    let n = r.read(&mut len[..1]).await
             .map_err(|e| e.to_string())?;
    if n == 0 { return Ok(None); }
    r.read_exact(&mut len[1..]).await
     .map_err(|_| "cut in the length")?;
    let n = u32::from_be_bytes(len) as usize;
    if n > 1000 {
        return Err(format!("{n} is too long"));
    }
    let mut body = vec![0; n];
    r.read_exact(&mut body).await
     .map_err(|_| "cut in the message")?;
    Ok(Some(body))
}
#[tokio::main]
async fn main() {
    let (mut a, mut b) = tokio::io::duplex(64);
    a.write_all(b"\\0\\0\\0\\x03fog").await.unwrap();
    a.write_all(b"\\0\\0\\0\\x09ra").await.unwrap();
    drop(a);
    println!("{:?}", frame(&mut b).await);
    println!("{:?}", frame(&mut b).await);
    println!("{:?}", frame(&mut b).await);
}`)}
<p><code>duplex</code> is a pretend connection in memory. So you test all of this without a network.</p>

<h3>Limits</h3>
<p>With a <code>Semaphore</code> you let only a certain number work at the same time. You get a ticket, and it goes back by itself when it is dropped, even if the function ends early. With <code>timeout(duration, work)</code> you set a time.</p>
<p>The order matters: <b>first the ticket, then the clock</b>. Otherwise the time in the queue counts as well, and under a heavy load everything runs out of time before it has even begun.</p>

<h3>Cancelling means dropping</h3>
<p>When the time is over, what happens to the work? It is simply <b>dropped</b>. Nobody asks it, and no error arrives inside. It is never called again, and its variables are cleaned up. So at <b>every</b> <code>.await</code>, a function may end for ever:</p>
${rs('The money was taken away. Has it arrived?', `
use std::{sync::Mutex, time::Duration};
use tokio::time::{sleep, timeout};
static MONEY: Mutex<(i32, i32)> =
    Mutex::new((100, 0));
async fn transfer() {
    MONEY.lock().unwrap().0 -= 50;
    sleep(Duration::from_millis(50)).await;
    MONEY.lock().unwrap().1 += 50;
}
#[tokio::main]
async fn main() {
    let r = timeout(Duration::from_millis(10),
                    transfer()).await;
    println!("{r:?}");
    println!("{:?}", *MONEY.lock().unwrap());
}`)}
<p>50 have disappeared. So ask at each <code>.await</code>: if it stops <b>here</b>, what is half done? Then do both changes without an await in between, or put the work into a task with <code>spawn</code>, which runs to its end even if nobody waits for it any more.</p>
<p>The same trap is in reading: if you have read 2 of the 4 bytes of a length and are dropped, these 2 are lost, and everything after them is nonsense. So the half-read bytes belong in a buffer that lives longer than the one reading attempt.</p>

<h3>Sharing state</h3>
<p>All connections want to know who is present at the moment. There are two good ways:</p>
<ul><li><b>A lock:</b> <code>Arc&lt;Mutex&lt;HashMap&lt;…&gt;&gt;&gt;</code>. Simple, and right for short changes. The usual one from the standard library is enough, if you <b>never hold it across an <code>.await</code></b>.</li><li><b>An actor:</b> one task owns the table, and the others send it messages through a channel. It takes one after the other, so nothing can come in between. Good if a rule spans several steps, or if waiting is necessary in the middle.</li></ul>

<h3>A clock that jumps</h3>
<p>How do you test “after 30 seconds of silence, hang up”? Waiting for 30 seconds each time? Tokio can stop its clock. When all tasks are only waiting, it jumps forward to the next event:</p>
${rs('How long does this program really take?', `
use tokio::time::{self, Duration, Instant};
#[tokio::main(flavor = "current_thread",
              start_paused = true)]
async fn main() {
    let real = std::time::Instant::now();
    let t = Instant::now();
    let r = time::timeout(
        Duration::from_secs(30),
        std::future::pending::<()>()).await;
    println!("timed out: {}", r.is_err());
    println!("its clock: {:?}", t.elapsed());
    println!("quick: {}",
        real.elapsed() < Duration::from_secs(1));
}`)}
<p>30 seconds on its clock, and nearly none on yours. And the result is the same each time. In tests you write <code>#[tokio::test(start_paused = true)]</code>.</p>
${more(`${a('https://tokio.rs/tokio/tutorial', 'the tutorial of Tokio')}, in which you build a small Redis. Read “Select” twice, about cancelling.`)}

${work([
 '<b>Block the worker.</b> Put std::thread::sleep into one of several tasks, with current_thread. What do the others do?',
 '<b>Repair the transfer</b> in both ways: without an await in between, and with spawn.',
 '<b>Lie about the length:</b> send 0xFFFFFFFF. How much memory does your reader reserve?',
 '<b>10,000 connections.</b> Open them to your own server, all silent. How much memory does each one need?'], [
 'Draw the states of tea() as circles, and write into each one which variables are still needed.',
 'For the lost bytes: write down step by step how a timeout makes the next message unreadable.',
 'Lock or actor, for: a counter of visitors, a game table, a store of settings? Give a reason each time.'])}
${talk(
 ask('How does async work in Rust?', 'An async function returns a future, which does nothing until it is awaited. The compiler makes a state machine from it, with a state for each await. A runtime such as Tokio calls it, and when it has to wait for a socket or a clock, it turns to another one. So a few threads serve many connections. For computing it brings nothing, and something that blocks stops all others on that thread.', 'How is that different from asyncio in Python?'),
 ask('What happens when an async operation is cancelled?', 'In Tokio it is dropped: never called again, and its variables are cleaned up. No code of its own runs, except destructors. So each await is a place where the function can end for good. I look at what would be half done there. Changes that belong together happen without an await in between, or in a task of their own.', 'Why is read_exact inside a select dangerous?'),
 ask('How do you protect a server from bad clients?', 'A limit for connections, for the length of a message before memory is reserved, and for time: until the first byte, for a whole message, and for silence. The writing side needs a limit too, for a client that doesn’t read. Everything that is over a limit is counted, so that I see it. I test it with a client that sends one byte per second.', 'What happens if you hold a lock across an await?'))}
`});

/* ---------- R8 ---------- */
Object.assign(window.RES.R8, {
why: `You built a web service in Python in B1. Now you build the same one in Rust, with the library axum. The design stays: check what comes in, one place for errors, repeats do no harm. So you see what the language changes, and what it doesn’t. In the end you put both under the same load, and may be surprised. The rules come from P4 and B3, and the details from the documentation of axum and PostgreSQL.`,
lesson: `
<h3>Handlers and extractors</h3>
<p>In axum, a function answers a request. Its <b>parameters</b> say what it needs, and axum fetches that from the request. If it can’t, the function isn’t called at all, and the client gets an error with a number beginning with 4.</p>${code(`// Cargo.toml: axum = "0.8", tokio = { version = "1", features = ["full"] },
//             serde = { version = "1", features = ["derive"] }
use axum::{extract::Path, routing::{get, post}, Json, Router};
use serde::{Deserialize, Serialize};

#[derive(Deserialize)]
struct NewBooking { bench: u32, from: u32, to: u32 }   // hours
#[derive(Serialize)]
struct Booking { id: u32, bench: u32, from: u32, to: u32 }

async fn create(Json(b): Json<NewBooking>) -> Json<Booking> {
    Json(Booking { id: 1, bench: b.bench, from: b.from, to: b.to })
}
async fn show(Path(id): Path<u32>) -> String {
    format!("booking {id}")
}

#[tokio::main]
async fn main() {
    let app = Router::new()
        .route("/bookings", post(create))
        .route("/bookings/{id}", get(show));
    let l = tokio::net::TcpListener::bind("127.0.0.1:3000").await.unwrap();
    axum::serve(l, app).await.unwrap();
}`)}
<p>Send <code>{"bench": "two"}</code>, and create is never called. But <code>from: 11, to: 10</code> gets through, since both are numbers. The <b>form</b> is right, and the <b>meaning</b> isn’t. So make a second type that can’t be wrong:</p>
${rs('How could somebody make a Slot that ends before it begins?', `
mod slot {
    #[derive(Debug, Clone, Copy)]
    pub struct Slot { from: u32, to: u32 }
    impl Slot {
        pub fn new(from: u32, to: u32)
            -> Result<Slot, String> {
            if from >= to {
                return Err(format!(
                  "ends at {to}, begins at {from}"));
            }
            Ok(Slot { from, to })
        }
        pub fn overlaps(&self, o: &Slot) -> bool {
            self.from < o.to && o.from < self.to
        }
    }
}
use slot::Slot;
fn main() {
    let a = Slot::new(10, 12).unwrap();
    println!("{:?}", Slot::new(11, 10));
    for (f, t) in [(11, 13), (12, 14), (8, 20)] {
        let b = Slot::new(f, t).unwrap();
        println!("{f}-{t} {}", a.overlaps(&b));
    }
}`)}
<p>Not at all. The fields are private, and there is only one way in. Every function that receives a Slot can rely on it, without checking again. This is P4’s rule for types, and here the compiler guards it.</p>

<h3>One error type</h3>
<p>Your service can fail in four ways: bad input, not found, a conflict, or a fault of its own. Write that down once as an <code>enum</code>, and say in <b>one</b> place what the client gets:</p>
${rs('What does the client learn about the last one, and what stays inside?', `
#[derive(Debug)]
enum ApiError {
    BadInput(String),
    NotFound,
    Conflict(String),
    Internal(String),
}
fn answer(e: &ApiError) -> (u16, String) {
    match e {
        ApiError::BadInput(m) => (400, m.clone()),
        ApiError::NotFound =>
            (404, "not found".into()),
        ApiError::Conflict(m) => (409, m.clone()),
        ApiError::Internal(m) => {
            eprintln!("LOG id=77 {m}");
            (500, "our fault, id=77".into())
        }
    }
}
fn main() {
    for e in [ApiError::BadInput("no name".into()),
              ApiError::NotFound,
              ApiError::Conflict("taken".into()),
              ApiError::Internal(
                "db pw=hunter2 refused".into())] {
        println!("{:?}", answer(&e));
    }
}`)}
<p>In axum you put this function into <code>impl IntoResponse for ApiError</code>. And with <code>From</code> (R6) errors of the database become an ApiError by themselves, so that <code>?</code> is enough everywhere. A fifth kind added later? Then the match isn’t complete, and the compiler shows you the place.</p>

<h3>Storage behind a trait</h3>
<p>Your handlers shouldn’t know if the data is in PostgreSQL. So write down what a store can do, as a trait, and build it twice: in memory, for quick tests, and with the database. Then write the tests <b>once</b>, and run them against both. For if the one in memory allows two equal bookings and the real one doesn’t, your quick tests are lying.</p>
<p>The library sqlx has something special: it checks your SQL <b>while compiling</b>, against a real database. A misspelled column isn’t compiled.</p>
${tryit('Your store in memory uses a HashMap behind a lock. Which of the database’s promises does it not keep?', 'Surviving a restart, and several changes in one transaction, unless you hold the lock during all of them. Write down what the trait promises, so that nobody relies on more.')}

<h3>Safe to repeat</h3>
<p>The phone sends a booking, and the answer gets lost in a tunnel. So it sends it again. Now there are two bookings. You know the remedy from B1: the client sends a <b>key</b> with it, and with the same key it gets the same answer.</p>
<p>In PostgreSQL this happens in <b>one</b> transaction: insert the key (it is unique); if it was there already, read the stored answer and return it; if not, do the work and store the answer. If two equal requests come at the same time, the second waits until the first is finished, and then finds the key. If you made two transactions of it, a crash in between would leave a key without an answer, and the client would never get one.</p>

<h3>Limits around every route</h3>
<p>Every request first goes through several layers, like an onion. In axum such a layer is called <b>middleware</b>: a limit for the size, a time limit, a number for each request in the log. The order counts. The size limit must come before anything that reads the body, and the number before anything that writes to the log.</p>
<p>And think of R2: if the time is over, your handler is <b>dropped</b> at an <code>.await</code>. An open transaction is rolled back, which is good. A mail that has been sent isn’t.</p>

<h3>Is it faster?</h3>
${run('The new handler is ten times faster. How much does the user notice?', `
def total(db, code): return db + code
for db in (0.1, 1, 4, 20):
    old, new = total(db, 1), total(db, .1)
    print(f'database {db:4} ms: {old:.1f}',
          f'-> {new:.1f} ms,',
          f'{old / new:.1f} times')
`)}
<p>If the database takes 4 ms, ten times faster code brings 5 ms down to 4.1. Say that too when you show your numbers. Where Rust helps clearly: memory, the slowest one percent (there is no garbage collector that stops everything), and work that really computes. Compare fairly: same machine, same data, same load, both as a finished build.</p>
${more(`${a('https://docs.rs/axum/latest/axum/', 'the documentation of axum')}, and ${a('https://github.com/launchbadge/sqlx', 'sqlx')}.`)}

${work([
 '<b>Send nonsense.</b> Text for a number, an empty body, 50 MB, a missing field. Which part answers each time, and with which code?',
 '<b>Press twice.</b> 20 equal requests with one key at the same moment. There must be one booking and 20 equal answers.',
 '<b>Overlap.</b> 20 overlapping bookings with different keys at once. Exactly one may succeed. Who decides that, your code or the database?',
 '<b>Let the time run out</b> in the middle of a transaction. What is in the table afterwards?'], [
 'Write the four kinds of errors for a service that you use, with the codes.',
 'Compare the code of B1 and this one: which lines have disappeared, and which are new?',
 'Explain to your team in half a page when a rewrite in Rust would pay.'])}
${talk(
 ask('How do you design errors in a web service?', 'One type with the few kinds that the client can distinguish, and one place that turns them into codes and texts. Errors from below are converted there. The client gets what helps him, and for our own faults only a number under which the details stand in the log. Nothing from the database goes out. In Rust the compiler checks that I haven’t forgotten a case.', 'What is the difference between 400, 409 and 422?'),
 ask('How do you prevent double bookings?', 'The database decides, not my code. If I check first and then insert, another request can come in between. For equal starts a unique constraint is enough. For overlapping times PostgreSQL has an exclusion constraint. The loser gets a 409. For repeats of the same request there is a key as well, stored in the same transaction as the booking.', 'What does the client do with a 409?'),
 ask('Your team wants to rewrite a Python service in Rust. What do you say?', 'I ask what the problem is and measure first. If most of the time is spent in the database, little will change. If memory, a slow tail or real computing is the problem, it can pay, and perhaps only for that part. Then I would build one route in both and compare under the same load, including how long the building took.', 'How would you move over without an interruption?'))}
`});
}
