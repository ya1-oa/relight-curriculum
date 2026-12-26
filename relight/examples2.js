// "Another problem, worked out" and "Common mistakes", written anew (CP-0047) for the modules of parts 10 to 14.
{
const { run, js, rs, cc, sh, code, tb } = GROW, R = window.RES, set = (id, example, ...traps) => { R[id].example = example; R[id].traps = traps };

set('R0', `<p><b>A temperature with a unit.</b> People type “20C” or “68F”, and sometimes nonsense. We want degrees Celsius, or a message that helps.</p>
${rs('Which four different things can go wrong here? Find them in the text of the program.', `
fn celsius(s: &str) -> Result<f64, String> {
    let s = s.trim();
    let unit = s.chars().last()
        .ok_or("nothing was typed")?;
    let num = &s[..s.len() - unit.len_utf8()];
    let x: f64 = num.trim().parse().map_err(
        |_| format!("{num:?} is no number"))?;
    match unit {
        'C' | 'c' => Ok(x),
        'F' | 'f' => Ok((x - 32.0) * 5.0 / 9.0),
        u => Err(format!("unit {u:?}? C or F")),
    }
}
fn main() {
    for s in ["20C", "68 f", "", "warmC",
              "300K", "20°"] {
        println!("{s:>6} {:?}", celsius(s));
    }
}`)}
<p>Nothing typed, no number, a wrong unit. And the fourth is easy to miss: the last sign may take more than one byte, like °. With <code>s.len() - 1</code> we would cut into the middle of it, and the program would stop with a panic. <code>len_utf8()</code> says how many bytes it takes.</p>
<p>Look at the first line of the function. It says already that it can fail. And no test needs a file or a keyboard.</p>`,
'<code>unwrap()</code> on something that a user has typed.',
'Taking bytes for letters. “é” has two bytes.',
'Relying on the check for overflow. In the fast build it isn’t there.',
'All the logic in <code>main.rs</code>, where no other test can reach it.');

set('R1', `<p><b>Taking a line apart without copying.</b> A header line looks like this: <code>Host: hall.test</code>. We want both halves. How much memory do we need for that?</p>
${rs('None at all. What does the compiler say if you activate the block at the end?', `
fn split(line: &str) -> Option<(&str, &str)> {
    let (a, b) = line.split_once(':')?;
    Some((a.trim(), b.trim()))
}
fn main() {
    let line = String::from("Host:  hall.test");
    println!("{:?}", split(&line));
    println!("{:?}", split("no colon"));

    // let pair;
    // {
    //     let l = String::from("a: b");
    //     pair = split(&l);
    // }            // l ends here
    // println!("{pair:?}");   // E0597
}`)}
<p>Both results are <b>views</b> into the line. Nothing is copied. So they may not outlive it, and the compiler knows that. In C++ the last block would be translated without a word, and would print whatever is in this place by now.</p>
<p><b>And if you need the halves for longer?</b> Then make copies: <code>a.to_owned()</code>. That costs two small pieces of memory, and one can <b>see</b> it in the text. This is typical of Rust: it doesn’t forbid you to spend something. It only wants you to say so.</p>`,
'Writing <code>clone()</code> until the compiler is quiet. Ask first who should own it.',
'<code>buf[..n]</code> with an n from outside. Take <code>get(..n)</code>.',
'Reading a number of several bytes in the wrong order (S3).',
'Thinking that a lifetime makes something live longer. It only says how long it lives.',
'<code>let _ = lock();</code> The lock is open again at once. Write <code>_guard</code>.');

set('R6', `<p><b>One picture, three targets.</b> A picture of your renderer should go to the terminal, into a file, or into a test. It has 12,000 characters. How do you write that?</p>
<p><b>First attempt,</b> a trait with one function: put <b>one</b> character. As a generic, the compiler makes three copies and nothing is lost. As <code>dyn</code>, there are 12,000 jumps through the table for each picture. At 2 billionths of a second each, that is 24 millionths of a second, for a picture that has 16 thousandths. Nobody will ever notice. And one can choose the target while the program runs.</p>
<p><b>But look at the function itself.</b> Why one character at a time? Change it: put <b>a whole row</b>.</p>${code(`trait Target {
    fn put_row(&mut self, y: usize, cells: &[Cell]);
}`)}
<p>Now there are 60 calls and not 12,000. The question “generic or dyn?” has become unimportant. The terminal can send a row in one go, and the file can write it in one go.</p>
<p>So before you argue about how a function is called, ask <b>how often</b> it is called, and whether it has the right size. That usually brings more.</p>`,
'A generic function without a condition, and then wondering why > isn’t allowed.',
'Giving back two different types from one <code>impl Trait</code>.',
'Using a trait with <code>dyn</code> that has a function returning <code>Self</code>.',
'Tying the result to the reader in place of the text (section 5).',
'Making everything generic “in case we need it”. Compiling gets slow, and nobody can read it.');

set('R7', `<p><b>How many events were there in the last 60 seconds?</b> A service wants to know that at each request. The times arrive in order.</p>
${rs('Is the event at second 0 still counted at second 60?', `
use std::collections::VecDeque;
struct Window { times: VecDeque<u64> }
impl Window {
    fn add(&mut self, now: u64) -> usize {
        self.times.push_back(now);
        while let Some(&t) = self.times.front() {
            if t + 60 > now { break; }
            self.times.pop_front();
        }
        self.times.len()
    }
}
fn main() {
    let mut w = Window {
        times: VecDeque::new() };
    for t in [0, 10, 59, 60, 61, 200] {
        println!("{t:>3}: {}", w.add(t));
    }
}`)}
<p><b>How long does it take?</b> One call may remove a thousand. But each event is added once and removed once. So a million events cost a million removals altogether, and on average one each (F3).</p>
<p><b>The border.</b> At second 60, the event of second 0 is exactly 60 old, and here it no longer counts. Whether this is right depends on what was agreed. So test 59, 60 and 61, always.</p>
<p><b>And why t + 60 &gt; now, and not now − 60 &lt; t?</b> The numbers have no sign. At second 30, 30 − 60 would be a panic, or in the fast build a gigantic number. Bring it to the other side, and the danger is gone.</p>`,
'Sorting a million things to take the first ten.',
'Copying every key into the map, although one could look at it.',
'Money as <code>f64</code>.',
'Expecting that a heap is sorted when one goes through it. Only its top is certain.',
'A fast and a slow version that order equal things differently. The test complains, and nothing is wrong.');

set('R2', `<p><b>A lamp that falls silent.</b> Each lamp sends a message every second. If nothing comes for 3 seconds, it counts as dark. Four things can happen, and we write a branch for each:</p>${code(`match timeout(Duration::from_secs(3), frames.next()).await {
    Ok(Ok(Some(_))) => mark(Lit),        // a message
    Ok(Ok(None))    => break,            // it said goodbye
    Ok(Err(e))      => return Err(e),    // cut off, or nonsense
    Err(_)          => mark(Dark),       // 3 seconds of silence
}`)}
<p>It works in every test. And still, once a week a lamp sends complete nonsense, and the connection breaks. Why?</p>
<p><b>Look at the fourth branch.</b> When the time is over, <code>frames.next()</code> is thrown away. Perhaps it had already read 2 of the 4 bytes of a length. If these were in a variable <b>inside</b> next(), they are gone. The next attempt reads the other two and two of the following, and takes this for a length.</p>
<p><b>The repair:</b> what has been read is kept in <code>frames</code> itself, not in the function.</p>
<p><b>The test that finds it:</b> with the clock that jumps, send half a message, wait for four seconds, send the other half. The message must arrive whole. The ordinary test, “silent for three seconds, then dark”, would never have found this.</p>`,
'Believing that one <code>read</code> brings one message.',
'Reserving the memory first, and then checking the length.',
'Starting 10,000 requests at once. Set a limit.',
'Tasks started with <code>spawn</code> that nobody ever stops.',
'Holding an ordinary lock across an <code>.await</code>.');

set('R8', `<p><b>Booking a bench.</b> <code>POST /bookings {bench, from, to}</code>. What can come, and <b>who</b> says no?</p>
${tb(['Request', 'Answer', 'Who notices it'], ['from is a text', '422', 'the type, before our code runs'], ['ends before it begins', '400', 'Slot::new'], ['this bench doesn’t exist', '404', 'the database, by its reference'], ['already taken in this time', '409', 'the database'], ['the same request again', 'the first answer', 'the table of keys'])}
<p>Why does the <b>database</b> decide about the overlap, and not we? Because between our looking and our writing, another request can come in (P2). And why isn’t “bench and beginning only once” enough? 10 to 11 and half past ten to half past eleven have different beginnings and still overlap. PostgreSQL has a rule for that:</p>${sh(`EXCLUDE USING gist (bench WITH =, during WITH &&)`)}
<p>Read: no two rows may have the same bench <b>and</b> times that overlap. (For the = on a number it needs the extension btree_gist.)</p>
<p><b>The test.</b> 20 requests at the same moment, all for the same hour, with 20 different keys. One 201 and 19 times 409. Then 20 times the same key: 20 equal answers, and one row.</p>`,
'Taking “could be read” for “is right”.',
'Sending the error text of the database to the client.',
'Looking first with SELECT whether it is free, and then inserting.',
'No limit for size and time.',
'Comparing a debug build in Rust with a well-tuned Python.');

set('R10', `<p><b>Running the tests of students.</b> Limits: 30 seconds, and 1 MB of output. We try four programs:</p>
<p><b>1. Prints for ever.</b> We keep the first megabyte, and read on and throw away. After 30 s, we kill the group. Report: time over, output cut off.</p>
<p><b>2. Sleeps for 1,000 seconds.</b> Nothing to read. After 30 s it is killed. Report: time over, output complete, empty.</p>
<p><b>3. Starts a child that sleeps, and ends itself with 0.</b> The first program is finished after a millisecond. Everything fine? No, we are still waiting. The sleeping child has inherited the pipe, so it doesn’t close, and we read until the end of time. The remedy: when the main program is finished, wait a short moment more, and then kill the rest of the group.</p>
<p><b>4. Writes 200 KB of errors, and then “done”.</b> It gets through only if we read both pipes at the same time.</p>
<p>Most runners fail at the third. Check it by looking at the list of processes afterwards: is there still a <code>sleep</code> from your group? If your teacher or your company has such a runner, you now know the first thing that you would test. (On your own one, or after asking.)</p>`,
'Gluing the command together as a text and giving it to <code>sh -c</code>.',
'Letting the child inherit all environment variables, passwords included.',
'Reading first one pipe to its end, and then the other.',
'Killing without fetching. That leaves zombies.',
'Reporting “killed by a signal” as an ordinary failure.');

set('R11', `<p><b>wordcount 0.1.0 is released,</b> and an hour later somebody writes: “For my file it says 812, but wc says 815.”</p>
<p><b>Is it a mistake?</b> We look into our own description: what is a word? There it says “separated by blanks”. The file contains a rare sign, a vertical tab. wc counts it as a separator, and Rust’s <code>is_ascii_whitespace</code> doesn’t. So the description was too vague, and we promised to agree with wc. It is a mistake.</p>
<p><b>May we exchange the file quietly?</b> Nobody has noticed yet … No. This one person already has the old one. Then there would be two programs that both say “0.1.0”, and no hash would fit any more.</p>
<p><b>So 0.1.1.</b> First a test with this sign, which fails. Then the repair. Then the tag, and the machine does the rest: check, build for three systems, hashes.</p>
<p><b>One check has just paid off.</b> The job compares the tag with the version in <code>Cargo.toml</code>. We had forgotten to raise it. Without this check, the program would say <code>--version 0.1.0</code> for ever, and at the next message we wouldn’t know which one the person has.</p>`,
'Building a release on your own laptop.',
'Writing errors to the normal output, where the next program reads them as data.',
'“Runs on three systems”, and testing on one.',
'Publishing hashes that nobody has ever compared.',
'Listing features in the talk. Tell a decision.');

set('R3', `<p><b>Four entries, by hand.</b> a, b, c and d are the hashes of four receipts. N(x, y) is the hash of two together:</p>${sh(`            root = N(p, q)
           /              \\
     p = N(a, b)      q = N(c, d)`)}
<p><b>Prove that the third is included.</b> The server sends: “It has the number 2 (we count from 0), there are 4, and here are d and p.” Two hashes.</p>
<p><b>Check it.</b> Compute c from the receipt. The number 2 is <code>10</code> in binary. Read it from the right. 0 means: I am the left one, so N(c, d). That is q. Then 1: I am the right one, so N(p, q). Is it the root that I know? Then it is proved.</p>
<p><b>What if the number is wrong?</b> With 3 = <code>11</code> I would compute N(d, c), and get another root. So the number belongs to the proof. A number of 4 or more must be refused at once, since there are only 4.</p>
<p><b>A fifth one comes.</b> The new root is N(old root, e). The whole old tree is still in there, unchanged. That is how a log can prove that it has only ever <b>added</b> something, and never changed anything. The public lists of all certificates for websites work exactly like this.</p>`,
'Computing the hash of JSON, as if there were only one way to write it.',
'A signature without a label and without a counter.',
'Writing your own cryptography.',
'Treating leaves and inner nodes alike.',
'Doubling the last hash if the number is odd.',
'A reader that crashes on a huge length.');

set('R5', `<p><b>A highscore that survives a power cut.</b> Each entry: 4 bytes of checksum, 1 byte for the length of the name, the name, and 4 bytes for the points. After each one, <code>sync_data</code>.</p>
<p>The file has three entries of 17, 14 and 19 bytes, 50 altogether. Then Ada plays the game of her life, and in the middle of writing the power goes off. Of the 15 bytes of the fourth entry, 9 are on the disk.</p>
<p><b>Starting again.</b> The entries at 0, 17 and 31 are in order. At 50, the header says: 15 bytes. But only 9 are there. Stop. Ada’s record is gone, but she never saw “saved” either. We have promised nothing and broken nothing.</p>
<p><b>Now the step that is so easily forgotten:</b> cut the file off at 50. What if we don’t? The next entry lands at 59, behind the rubble. It is written correctly, secured, and confirmed. At the next start the reader stops at 50, as before. The entry at 59 is never found. This time we <b>did</b> promise it.</p>
<p>So the damage isn’t done by the crash, but by the program that carries on after it as if nothing had happened.</p>`,
'Believing a length before it is compared with the size of the file.',
'Reading on after a bad entry.',
'Appending behind a damaged end.',
'Tidying up in the old file in place of a new one.',
'Calling something “saved” after <code>write</code>.',
'Writing a page to the disk before its log entry is there.',
'Taking back the oldest change first. It must be the newest.');

set('R9', `<p><b>A picture that takes too long.</b> A picture of 12,000 characters is put together, each with <code>format!</code>. The profile says: 70% of the time goes into <code>format!</code> and reserving memory.</p>
<p><b>First compute.</b> If these 70% disappeared completely, it would be 1 / 0.3 = 3.3 times as fast. So much at most. Write that down.</p>
<p><b>The change.</b> One buffer before the loop. For each picture <code>clear()</code>, and write into it with <code>write!</code>. In place of 12,000 small pieces of memory, none at all from the second picture on.</p>
<p><b>Measure.</b> Old and new in turns, 30 pairs. The new one wins all 30. But it is only 1.3 times as fast. Not 3.3, not even 2!</p>
<p><b>And now?</b> One could be pleased and go home. But a prediction that is so far off means that we have misunderstood something. We look again: most of the 70% was the <b>formatting</b> of the colours as numbers, and hardly the memory. That is still there. So the next step is clear: the texts for the 256 possible values once in a table.</p>
<p>Without the prediction we would have written “30% faster”, and stopped at the point where it became interesting.</p>`,
'Measuring a debug build.',
'One run before, one run after.',
'Improving something without having looked where the time goes.',
'An unsafe block without a sentence about why it is right.',
'“It hasn’t crashed, so it is right.”',
'Averaging ratios in the usual way. The result depends on which one you wrote on top.');

set('R4', `<p><b>Three servers, and one is cut off.</b> A leads in term 2. All three have the entries 1 to 7.</p>
<p><b>The cable breaks.</b> A is alone. A client sends it a command, and A writes it down as number 8. It asks the others: silence. Without a majority, nothing is confirmed. The client waits.</p>
<p><b>On the other side,</b> B and C hear nothing from A any more. B loses patience first and asks for votes in term 3. C has voted for nobody in term 3, and B’s list is as new as his own. So yes. Two of three, B leads. It takes new commands as numbers 8, 9 and 10. C has them too, so they are confirmed.</p>
<p><b>The cable is repaired.</b> A hears “term 3”. That is higher than its 2, so it steps down at once. B compares the lists: up to 7 they are equal. A’s number 8 is another one than B’s. So A <b>throws its own away</b> and takes over 8, 9 and 10.</p>
<p><b>Has something been lost?</b> Yes, the command of the client at A. But it was never confirmed! He got no answer, and tries again. If A had said “saved” before a majority had it, we would now have broken our word. The whole method is in this one sentence: <b>first the majority, then the answer.</b></p>`,
'Beginning to build before it is clear which faults it must withstand.',
'Believing a message before its signature and its counter are checked.',
'Carrying out commands that aren’t confirmed yet.',
'Testing only with a real network. It breaks too rarely.',
'Answering a read without asking the others. Perhaps one has been replaced long ago.',
'A hash where a MAC is needed. Anyone can compute a hash.',
'Counting names as votes where everybody may join.');

set('X1', `<p><b>A log file that closes itself.</b> We write our own small owner for a file from the C library. What must it be able to do, and what must it <b>not</b> be able to do?</p>
${cc('Which line would compile, and close the same file twice, without the two “= delete”?', `
#include <cstdio>
#include <utility>
class File {
  std::FILE* f = nullptr;
public:
  explicit File(const char* p)
    : f(std::fopen(p, "w")) {}
  ~File() {
    if (f) { std::fclose(f);
             std::puts("closed"); }
  }
  File(const File&) = delete;
  File& operator=(const File&) = delete;
  File(File&& o) noexcept
    : f(std::exchange(o.f, nullptr)) {}
  bool ok() const { return f; }
  void line(const char* s) {
    std::fprintf(f, "%s\\n", s);
  }
};
File open_log() {
  File f("try.log");
  return f;               // moved out
}
int main() {
  File a = open_log();
  // File b = a;          // not allowed
  File c = std::move(a);
  std::printf("%d %d\\n", a.ok(), c.ok());
  if (c.ok()) c.line("hello");
}`)}
<p>“closed” appears exactly <b>once</b>. After the move, a is empty, and its destructor finds nothing to do. That is what <code>std::exchange</code> is for: it takes the old value and puts nullptr there, in one step.</p>
<p>What if the file can’t be opened? Then f is empty from the beginning, and <code>ok()</code> says so. Whoever forgets to ask crashes at the first line. One could also throw an exception in the constructor. Then an object without an open file can’t exist at all. Which one is better? If a program can’t go on without the file, the second.</p>`,
'Keeping an address into a vector, and then adding something.',
'A move without <code>noexcept</code>. The vector copies then.',
'Forgetting to empty the old one when moving. Both give it back.',
'<code>shared_ptr</code> everywhere, and at some point a circle that nobody ever frees.',
'Testing only the slow build, or only the fast one.');

set('X2', `<p><b>A picture with four threads.</b> 200 × 60 characters. Each thread gets 15 rows. Three questions.</p>
<p><b>Is it right?</b> Everybody writes only his own rows. Everybody reads the position of the lamp, and nobody changes it during the picture. So there is no place that one writes and another touches. No race, no lock.</p>
<p><b>Is it fast?</b> Near the lamp, the calculation is expensive. One strip takes 6 ms, and the others 2 each. Altogether 12 ms of work, but the picture is ready only after 6. Twice as fast with four threads. So hand out single rows, and whoever is finished takes the next. No row takes longer than 0.4 ms. By the rule: at most 12 / 4 + 0.4 = 3.4 ms. That is 3.5 times as fast.</p>
<p><b>Do they get in each other’s way?</b> A row has 200 bytes, and a cache line 64. 200 isn’t divisible by 64, so at the borders two rows share a line. That happens at 60 places, and one doesn’t notice it. But if each thread counts its rows in <code>count[me]++</code>, with four counters side by side, they fight over <b>one</b> line all the time. Count in a variable of your own and write it down at the end.</p>
<p>Always in this order: first right, then fast, then the fine points.</p>`,
'Measuring a debug build, or only once.',
'Making a counter atomic, while the rule about two variables is still open.',
'Waiting without a condition.',
'Expecting that a sum of decimal numbers is equal for each number of threads.',
'Going down the columns of a table whose rows lie side by side.',
'Believing that all processors see all writes in the same order.');

set('H1', `<p><b>Fifty messages.</b> A phone keeps messages of up to 160 letters. How do we store them, if we have about 8,800 bytes?</p>
<p><b>A pool.</b> Each place has room for the longest one: 160 letters and 16 bytes for sender and time, 176 bytes. That makes exactly <b>50</b>. The 51st is refused. One can write “50 messages” on the box, and the tester can check it.</p>
<p><b>A heap.</b> Most messages are short, 60 letters on average. With header and rounding, 88 bytes. So <b>100</b> of the usual ones fit, but only 47 long ones. “How many?” — “That depends.” And after weeks of deleting and writing, holes appear.</p>
<p><b>Small pieces.</b> We cut everything into pieces of 32 bytes, and in each the first two say where it goes on. A usual message needs 3 pieces, and a long one 7. That makes <b>91</b> usual or 39 long ones. No holes, ever, because all pieces are equal.</p>
${tb(['', 'usual', 'long', 'holes?'], ['pool', '50', '50', 'no'], ['heap', '100', '47', 'yes'], ['pieces', '91', '39', 'no'])}
<p><b>Which one is right?</b> All three. The question isn’t “which is the best?”, but: <b>which failure can you explain to the customer?</b> “Memory full at 50” everybody understands. “Sometimes 47, and after three weeks 31” nobody does.</p>`,
'Reading megabits as megabytes. 16 Mbit are 2 MB.',
'Treating four bytes at any address as a number. Copy them with <code>memcpy</code>.',
'Rounding up before checking. The largest number becomes 0.',
'Cutting off a rest that is too small to be a piece.',
'Giving everything back in reverse order in the test. Then every allocator passes.',
'Using a heap in an interrupt. Nobody knows how long it takes.');

set('H2', `<p><b>A cursor of 10 × 8 dots moves by one dot.</b> It stands exactly on a strip. How many bytes do we send, in three ways?</p>
<p><b>Everything:</b> 504 bytes.</p>
<p><b>The smallest rectangle</b> that contains the change: 11 columns, and 2 bytes to set the address. 13 bytes.</p>
<p><b>Only what differs:</b> look closely. The middle of the cursor was dark before and is dark now. Only the column that it leaves and the one that it enters have changed. So: 2 bytes for the address, 1 byte of data, 1 byte to jump to the other column (the strip stays the same), 1 byte of data. <b>5 bytes.</b> At 4 million bits per second, that takes 10 millionths of a second.</p>
<p><b>And if it stands between two strips?</b> Then all of this happens twice. For the change to the lower strip we need one byte for the strip and one for the column.</p>
<p>Many people stop at the rectangle, since it is “clever” already. The step from 13 to 5 came only from looking closely at what <b>really</b> changes. That is worth doing before every optimisation.</p>`,
'Drawing directly into the copy of what the chip has. Then nothing ever seems to have changed.',
'Forgetting that the address moves on by itself after each byte.',
'Assuming where the address is after switching on. Set it once.',
'Setting the contrast without switching to the other table of commands first. Then you set the column.',
'Losing the bits that are pushed out at the bottom. They belong to the next strip.');

set('G1', `<p><b>A mirror on the floor.</b> You look at a point on a mirror, from above and at a slant. Where does your view go on to? One small formula, and from it come all mirrors, billiard balls and echoes.</p>
<p>D is the direction of your view, and N points straight up from the mirror. Divide D into two parts: how far it goes <b>into</b> the mirror, that is D · N, and the rest along it. The rest stays, and the first part is turned round. To turn it round, subtract it twice:</p>
<div class="scroll eq"><span>R = D − 2 (D · N) N</span></div>
${run('The ball hits the floor. Work the first one out by hand: D = (3, -4), N = (0, 1).', `
def reflect(D, N):
    k = 2 * sum(d * n for d, n in zip(D, N))
    return tuple(d - k * n
                 for d, n in zip(D, N))
print(reflect((3, -4), (0, 1)))
print(reflect((0, -1), (0, 1)))
s = .5 ** .5              # a mirror at 45 degrees
x, y = reflect((1, 0), (-s, s))
print(round(abs(x), 3), round(y, 3))
# a billiard ball in a box
x, y, D = 2, 1, (2, 1)
g = [['.'] * 36 for _ in range(9)]
for _ in range(60):
    g[y][x] = 'o'
    if not 0 <= x + D[0] < 36:
        D = reflect(D, (1, 0))
    if not 0 <= y + D[1] < 9:
        D = reflect(D, (0, 1))
    x, y = x + D[0], y + D[1]
print('\\n'.join(map(''.join, g)))
`)}
<p>(3, −4) becomes (3, 4): what went down goes up, and the rest stays. The length is unchanged, 5 before and after. That is a good test for your program.</p>
<p>In your ray tracer, the new ray starts at the point of the hit, a little outside, as with the shadow. And set a limit for the number of mirrors. Between two mirrors it would never end.</p>`,
'Taking the first hit although you are inside the ball. It lies behind you.',
'Accepting hits with a negative t.',
'Dividing by a direction of 0 without thinking.',
'Starting a shadow ray exactly on the surface.',
'Computing light with directions whose length isn’t 1.');

set('G2', `<p><b>A road, once more, with numbers.</b> One end is at distance 1, the other at distance 4. On the road stand marks from u = 0 to u = 1. Which mark is in the <b>middle of the picture</b>?</p>
<p><b>The obvious answer:</b> 0.5. Wrong.</p>
<p><b>By the rule:</b> share out u/w and 1/w evenly, and then divide. At the near end u/w = 0/1 = 0, and at the far end 1/4. In the middle 0.125. And 1/w: 1 and 0.25, in the middle 0.625. So u = 0.125 / 0.625 = <b>0.2</b>.</p>
<p><b>Is that true?</b> Never believe a formula that you can check. At the mark 0.2, the road is at distance 1 + 0.2 × 3 = 1.6. How large does something appear there? 1/1.6 = 0.625. Exactly what we had for 1/w in the middle. It agrees.</p>
<p><b>What does it mean?</b> The lower half of the picture shows only the first fifth of the road. The other four fifths are squeezed into the upper half. If you share it out evenly, the stripes are in the wrong place, and when you walk, they swim. Children who grew up with the first PlayStation think that this is how 3D looks.</p>`,
'Sharing out textures evenly over the screen.',
'Ignoring the order of the corners. Then holes appear, or the insides.',
'Looking into the farther box first, and never leaving anything out.',
'A division in which all things land on one side, again and again.',
'Calling the shiny spot physics.');

set('T1', `<p><b>A commit that one likes to read.</b> Somebody has made the search for the nearest box faster. This is his message:</p>${sh(`Compute 1/D once per ray instead of dividing in every box test

Expected   14 boxes, 6 divisions each: 84 become 3. If dividing is
           most of the work, finding gets about a quarter faster.
Measured   Central, 120 x 40, fixed camera, middle of 200 frames
           finding 9.1 -> 7.4 ms, lighting 3.2 -> 3.2 ms
Unchanged  12 saved frames identical. E key, boards, talking: by hand
Risk       a direction of 0 gives infinity. Covered by the test for
           parallel rays, which I added first`)}
<p><b>Why is it good?</b> He wrote down what he <b>expected</b>. A quarter was expected, and it became 19%. Nearly, and a little less. So dividing isn’t quite as large a part as he thought.</p>
<p><b>Lighting stays at 3.2.</b> This line looks superfluous and is the cleverest one. He didn’t touch the lighting, so it mustn’t change. If it had, something would be wrong with the measurement.</p>
<p><b>He names the danger himself,</b> and the test was there <b>before</b> the change. A colleague who reads this has no question left. That is the aim.</p>`,
'Making something faster without knowing how long the parts take.',
'Several changes in one commit. If something breaks, nobody knows which one it was.',
'Trying it out on the live page.',
'“The pictures are equal, so everything works.” Clicking doesn’t draw anything.');

set('T0', `<p><b>Sending colours sparingly.</b> A coloured character needs a command to the terminal: <code>ESC[38;2;255;180;60m</code>, up to 19 bytes, for a single letter! A picture of 120 × 40 has 4,800 characters. How many bytes is that, and does it have to be?</p>
${run('Neighbouring characters often have the same colour. How much does that save here?', `
W, H = 120, 40
def color(x, y):         # a soft glow, in steps
    d = ((x - 60) / 2) ** 2 + (y - 20) ** 2
    v = max(0, 255 - int(d ** .5) * 12)
    return v, v * 7 // 10, v // 4
def frame(always):
    out, last = [], None
    for y in range(H):
        for x in range(W):
            c = color(x, y)
            if always or c != last:
                out.append(
                    '\\x1b[38;2;%d;%d;%dm' % c)
                last = c
            out.append('#')
        out.append('\\n')
    return ''.join(out)
a, b = len(frame(True)), len(frame(False))
print(a, 'bytes, or', b, 'bytes:',
      round(a / b, 1), 'times fewer')
print('at 30 pictures/s:', a * 30 // 1000,
      'or', b * 30 // 1000, 'KB per second')
`)}
<p>Send a colour only when it <b>changes</b>. That is one comparison and one variable. A terminal has to read and understand each of these bytes, and often it is slower than your renderer. So this small thing sometimes brings more than a week of work on the rays.</p>
<p>The next step is the one from H2: compare with the last picture, and send only what has changed.</p>`,
'Leaving out the sheet of paper because the case looks easy.',
'A crash that leaves the terminal in ruins.',
'“Runs on Windows”, without ever having tried it there.',
'Many small outputs for one picture.');

set('G3', `<p><b>How many triangles does a platform have?</b> Before you build, compute. The five pieces of our kit:</p>
${tb(['Piece', 'triangles', 'how many', 'together'], ['floor', '2', '100', '200'], ['edge', '40', '50', '2,000'], ['pillar', '300', '12', '3,600'], ['bench', '600', '8', '<b>4,800</b>'], ['sign', '60', '6', '360'])}
<p>10,960 in all. And look who the glutton is: the eight <b>benches</b>, and not the hundred floors. If it has to become cheaper, make the bench simpler. At the floor there is nothing to gain. Without the table, most people would have started with “the floor, because there is so much of it”.</p>
<p><b>Then the export,</b> and the script that checks everything reports: floor 2.000 × 0.100 × 2.000. Good. Sign: height <b>180 metres</b>. What has happened? It was modelled in centimetres, and the scale wasn’t applied. In the game, one would have stood in front of a gigantic grey wall and searched for an hour. The check took a second.</p>
<p>So let a program compare what you <b>planned</b> with what is <b>in the file</b>. Your eyes get used to mistakes, and a program doesn’t.</p>`,
'Exporting without applying the scale.',
'An origin somewhere in space.',
'Faces turned inside out, which one doesn’t notice because Blender shows both sides.',
'A sharp texture beside a blurred one.',
'A material of twenty nodes, of which nothing arrives.');

set('G4', `<p><b>One point at the elbow, by hand.</b> The upper arm lies from 0 to 3, and the elbow is at (3, 0). A point of the skin is at (3.5, 0.5). It listens to the upper arm with a quarter and to the forearm with three quarters. The forearm now bends upwards by 90 degrees. Where does the point go?</p>
<p><b>The upper arm says:</b> I haven’t moved. Stay at (3.5, 0.5).</p>
<p><b>The forearm says:</b> seen from the elbow you were at (0.5, 0.5). Turned by 90 degrees, that is (−0.5, 0.5). Back again, and you are at (2.5, 0.5).</p>
<p><b>The average:</b> ¼ × 3.5 + ¾ × 2.5 = 2.75. So (2.75, 0.5).</p>
<p><b>Now measure.</b> Before, the point was 0.71 away from the elbow. Now it is √(0.25² + 0.5²) = 0.56. It has moved inwards. Neither of the two bones wanted that! Each by itself would have kept the distance. Only the average cuts the corner, as one does when crossing a lawn.</p>
<p>That is the bent elbow that looks like a squeezed tube, in one line of arithmetic. An artist who knows this doesn’t search for the mistake in his weights for hours. He adds a small bone, and that is that.</p>`,
'Too few rings of edges at a joint.',
'Animating before the weights have been tested in extreme poses.',
'Weights that don’t add up to 1.',
'A clip whose last pose is equal to the first. It stumbles at each round.',
'Walking faster than the clip. The feet slide.');

set('G5', `<p><b>The save that wasn’t complete.</b> A player reports: “When I load my game, the weather is different from what it was.” You save the time, the position and all lamps. What is missing?</p>
<p><b>Play it through.</b> The weather changes every 600 steps, by a random number. At step 1,000 the player saves. At step 1,200 the next weather is drawn. In the game that ran on, the generator had the state that it had reached by then. In the loaded one it starts anew. So another number, and another weather.</p>
<p><b>The state of the generator</b> belongs to the world. One number more in the file, and the loaded game goes on exactly as the other would have.</p>
<p><b>How does one find such a thing without a player?</b> With a test that costs three lines: play to step 5,000 without a break, and play from the save at step 1,000 to 5,000. Compare the hash. Do that with <b>every</b> step as the moment of saving, by a machine, overnight.</p>
<p><b>A thought to go on with:</b> some games leave this out on purpose, so that nobody can save before opening a chest and load until something good is inside. If the generator is saved, the chest always contains the same thing. Which one do you want? Decide, and write it down. Then it is a rule and not an accident.</p>`,
'Asking for the clock or for chance within a step.',
'Steps that are as long as the picture took.',
'A renderer that changes the world a little.',
'A hash over JSON whose fields are in a random order.',
'Checking a command after it has already changed something.');

set('K1', `<p><b>A door and a key.</b> The door opens if the player has the key. When picking up the key, the game notes <code>hasKey = yes</code>. What can go wrong?</p>
<p><b>Two friends.</b> Ada picks up the key. Note: yes. She drops it for Bo. Then she goes to the door, and it opens! Bo has the key and opens the next one. One key, two doors. The note told of the <b>past</b>, and the door asks about <b>now</b>. So look into the bag, at the moment of opening.</p>
<p><b>And now a crash.</b> The key is taken away, then the server dies, before “door open” is saved. Ada comes back: no key, a locked door, and no way on. For ever.</p>
<p><b>With a plan first:</b> in one step we write “open the door, take the key, name: use-17/door”. If it dies now, we read the plan after the restart. Has the key with this name been taken already? If not, take it. Is the door open? If not, open it. Done, whatever the moment of the crash was.</p>
<p>Two small lines in a game, and both of the great problems of databases are in them: reading something out of date, and stopping halfway.</p>`,
'Storing “is present”. Ask when you need it.',
'Taking “the area isn’t loaded” for “she is dead”.',
'Making the name of a reward from the clock.',
'Keeping the finished events only in memory.',
'Changing the progress in place. Then nobody can tell whether something has happened.');

set('K4', `<p><b>The sign, with a crash at each place.</b> On a sign stands AB, and it should become XY. We write everything down first. The server stops after each step. What does the restart do?</p>
${tb(['Stopped after', 'Sign', 'In the log', 'Then'], ['the request', 'AB', 'want XY', 'notes AB, paints both'], ['noting the old', 'AB', 'want XY, was AB', 'paints both'], ['the first letter', 'XB', 'want XY, was AB', 'paints the Y'], ['the second letter', 'XY', 'want XY, was AB', 'sees that all is right, notes “done”'])}
<p>In each line the same three questions: what do I want? What is there? What was there? And in each line it comes to a good end.</p>
<p><b>Now leave out the noting</b> and stop after the first letter. The sign says XB. Somebody cancels the job. What was there before the X? Nobody in the whole world knows. That is the moment for which the second line in the log exists.</p>
<p><b>And why does the restart look at the sign,</b> and not at a counter “one letter done”? Because between painting and counting it could have crashed, too. The sign itself doesn’t lie.</p>`,
'Counting commands in place of looking.',
'Noting an old value again after a restart. Perhaps your own new block is already there.',
'Saying “done” while a part can’t be seen.',
'Giving all the time to one house that has to wait anyway.',
'Freeing the ground when somebody cancels, and not when everything is back.');

set('J1', `<p><b>A lamp switch.</b> Press E, and the lamp goes on, if there is power. Sounds like five lines. We write it in three pieces:</p>
<p><b>The rule</b> is an ordinary class: on or off, how much power, and <code>TryToggle()</code>, which refuses without power. Four tests, no Unity.</p>
<p><b>The connection</b> is a component. It asks for the E key, calls <code>TryToggle()</code>, and if it works, it calls out: “I have been switched!”</p>
<p><b>The show</b> listens. It plays a click and lets the light come up softly.</p>
<p><b>What do we get for this effort?</b> Another sound: nobody touches the rule. A lamp far away in the dark: leave the show out. A server: it doesn’t have the third piece at all.</p>
<p><b>And a mistake to look out for.</b> The light comes up softly, in half a second. A guard decides whether he sees you by the <b>brightness</b> of the light. Works wonderfully, doesn’t it? On a slow computer the light comes up a little later, and there you can sneak past. The show has become a rule. The guard should ask the <b>rule</b>: is it on?</p>`,
'Forces in <code>Update</code>.',
'Asking for keys in <code>FixedUpdate</code>. Quick presses get lost.',
'Numbers for damage in the middle of the code.',
'Effects that decide about the game.',
'A pool for everything, before anyone has measured.');

set('J2', `<p><b>A chest that only one may loot.</b> Two players press E at the same moment. Follow the way.</p>
<p><b>1.</b> Each of the two clients asks through its <b>own</b> figure: “I want to open this chest.” Not through the chest, since it belongs to nobody, and the call would vanish.</p>
<p><b>2.</b> The server gets both requests, one after the other. In what order is chance, but there <b>is</b> an order. For the first it checks: does the chest exist, is he within 2 m by my positions, is he alive, is it still closed? Then it sets “open” and puts the sword into his bag.</p>
<p><b>3.</b> The second request comes a millisecond later. The chest is open. Refused.</p>
<p><b>4.</b> “Open” is state, and goes to all. On each client the function for it plays the lid. On the host the server calls it itself.</p>
<p><b>What does the loser see?</b> If his client has shown “sword received” at once, it must take that back, and this feels terrible. So for something like that don’t predict anything. Show the lid at once, and the sword only when the server has spoken. What may be shown early and what may not is a decision about <b>feelings</b>, and not about technology.</p>`,
'Calling the server through something that doesn’t belong to the client.',
'Changing a replicated value on the client and wondering that nobody sees it.',
'A pointer to an Unreal object without <code>UPROPERTY</code>.',
'Believing the arguments that a client sends.',
'Importing a whole kit before one cube has been measured.');

set('J3', `<p><b>Picking up a coin, in four versions.</b> Each one is by somebody who thought: now it is safe.</p>
<p><b>1.</b> The client notices the touch and sends <code>AddCoins(1)</code>. The cheater sends <code>AddCoins(1000000)</code>.</p>
<p><b>2.</b> “Then the server takes the value from the coin.” The client sends <code>CollectCoin(coin)</code>. The cheater sends a table that looks like a coin: <code>{ Value = 1000000 }</code>.</p>
<p><b>3.</b> The client sends only a <b>number</b>. The server looks in its own list: is there a coin with this number, does it still lie there, is he near enough? Then it takes the value from <b>its</b> list. Now it is safe.</p>
<p><b>4.</b> Even better: the client sends <b>nothing at all</b>. The server notices the touch itself. What nobody can send, nobody can forge.</p>
<p><b>And if two touch it at the same moment?</b> “Is it still there?” and “now it is gone” stand directly one after the other on the server, without waiting in between. So nothing comes between them. But put saving in between, which takes a moment, and both get the coin. It is the withdrawal from P3 again. You will meet it for the rest of your life.</p>`,
'A message that gives rewards, with the amount in it.',
'Believing a position that the client reports.',
'<code>GetAsync</code> and then <code>SetAsync</code>. In between, another server writes.',
'Saving the players one after another when shutting down.',
'No limit for how often a message may come.');

set('J4', `<p><b>One correction, step by step.</b> Each key moves you by 1. The answers of the server come three keys late.</p>
${tb(['What happens', 'keys still open', 'you see'], ['you press 1, 2, 3', '1 2 3', '3'], ['server: “after key 1 you were at 1”', '2 3', '1 + 2 = 3'], ['you press 4', '2 3 4', '4'], ['server: “after key 2 you were at 1”', '3 4', '1 + 2 = <b>3</b>'])}
<p>In the second row, the server agrees. You go back to 1, press 2 and 3 again, and are at 3. As before. <b>Nobody sees anything.</b></p>
<p>In the fourth row, it doesn’t. At key 2 somebody stood in your way, and you didn’t know it yet. So 1 and not 2. Press 3 and 4 again: 3. You were at 4 and jump back by one. If you spread that over five pictures, it looks like a small stumble.</p>
<p><b>Two classic mistakes.</b> Whoever forgets to press the keys again jumps back to 1 at <b>each</b> message, and forward at each key. The figure trembles all the time. And whoever forgets to cross out the confirmed keys presses number 2 again, although it is already contained in the message. Then you are one step too far ahead, and it adds up with each message.</p>`,
'Believing a client when it reports hits or points.',
'Putting others exactly where the last message says. They hop.',
'Pressing keys again that the server has already counted.',
'Rewards without a name.',
'Showing odds that nobody has ever tested.');

set('Z2', `<p><b>May we use this package?</b> Your app will be sold, and its source stays closed. You want to add three packages. What do you look at?</p>
<p><b>The first:</b> <code>MIT</code>. Yes. The notice with the name has to come along, for example on a page “Used software” in the app. Many forget even this.</p>
<p><b>The second:</b> <code>GPL-3.0-only</code>. If you pass on your app with it inside, you must offer your source under the GPL as well. You don’t want that. So no. But the same package as a tool that only runs on your own computer while building? Then you don’t pass it on, and it is fine.</p>
<p><b>The third:</b> <code>MIT OR GPL-3.0-only</code>. Choose MIT. Yes.</p>
<p><b>And the packages of the packages?</b> The third one brings along eleven others. Each has its own licence. Nobody does this by hand. Let a program list all of them, and let your evaluator from the exercise judge. Run it at every push. Then you notice on the day when somebody adds something, and not a week before the sale.</p>
<p>If something remains unclear, ask somebody who has studied it. This course is no legal advice, and neither is the opinion of a friend.</p>`,
'Copying code without a licence, because it is public.',
'Leaving out the notice of an MIT package.',
'Reading “A OR B AND C” from left to right.',
'A pull request that does ten things at once.',
'Real data of customers in a bug report.');

set('D0', `<p><b>“Recursion? I know that.”</b> Somebody goes through the three questions with it.</p>
<p><b>Explain it.</b> “A function that calls itself with something smaller, and stops at some point.” Right. By the table: how it works 2, example 0, cost 0, when it fails 0. Together <b>2 of 8</b>. He is surprised.</p>
<p><b>Write it.</b> The sum of a list. It works for [3, 4]. For the empty list it crashes. But he had just <b>said</b> that it has to stop at some point! So he isn’t missing the concept. He didn’t go through his own code with the smallest case. Kind: <b>tracing</b>.</p>
<p><b>Notice it.</b> “Count all files in a folder.” He writes a loop, and it stops at the first subfolder. That a folder contains folders, and so the problem looks like its own solution, he didn’t notice. Kind: <b>algorithm</b>.</p>
<p><b>What does he do now?</b> Not read a chapter on recursion. He knows what is in there. In place of that: go through ten tiny functions on paper, always beginning with the empty case. And then five problems in which something contains itself: folders, comments with answers, formulas. Three times 20 minutes.</p>
<p>That is the whole point of the module. “I must learn recursion” would have cost him a weekend, and helped with nothing.</p>`,
'Asking an AI “only to check”. From then on you measure something else.',
'Choosing the problem that you do best. Take the one at which you failed the last time.',
'“Learn databases” as a result. Write down the exact sentence that you couldn’t finish.',
'The same problem again on the same day. That tests only your memory.');
}
