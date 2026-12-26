// The Rust part, continued (CP-0046): R10 other programs, R11 a release, R3 bytes that can be trusted, R5 a store, R9 speed, R4 machines that agree.
{
const { more, a, run, rs, sh, code, ask, tryit, talk, work, tb } = GROW, eq = t => `<div class="scroll eq"><span>${t}</span></div>`;

/* ---------- R10 ---------- */
Object.assign(window.RES.R10, {
why: `Many programs start other programs: a test runner, a build tool, a site on which one can try out code. It looks like a single line. In truth there are at least five ways to do it wrong: strange file names that become commands, a program that never ends, one that writes a gigabyte, one that waits for you while you wait for it, and one that leaves children behind. Here you go through all five and build a runner that knows them. The ideas come from MIT’s 6.828 (C1) and 6.858 (B6).`,
lesson: `
<h3>Without a shell</h3>
<p>You want to count the words of a file whose name comes from a user. What can go wrong if the name is <code>notes.txt; echo HACKED</code>?</p>
${rs('One of the two runs a second command. Which one?', `
use std::process::Command;
fn main() {
    let name = "notes.txt; echo HACKED";

    let bad = Command::new("sh").arg("-c")
        .arg(format!("wc -w {name}"))
        .output().unwrap();
    println!("shell: {}",
        String::from_utf8_lossy(&bad.stdout));

    let good = Command::new("wc")
        .args(["-w", "--", name])
        .env_clear()
        .env("PATH", "/usr/bin:/bin")
        .output().unwrap();
    println!("direct: {}",
        String::from_utf8_lossy(&good.stdout));
    println!("{}",
        String::from_utf8_lossy(&good.stderr));
}`)}
<p>A shell reads the whole line and sees a semicolon. Data have become a command (B6). If you hand over the arguments <b>one by one</b>, nobody interprets them. A file with a silly name is then just a file with a silly name. The <code>--</code> says: from here on no more options, so that a file called <code>-rf</code> is harmless too.</p>
<p>And <code>env_clear()</code>: a child inherits all your environment variables, among them perhaps the password of your database. Give it only what it needs. And <b>which</b> programs may be started stands in a list of yours, and never in the request.</p>

<h3>Two pipes</h3>
<p>The child writes results to one pipe and errors to another (N3). A pipe holds only about 64 KB. If it is full, the writer waits until somebody reads. Now you read all the results first, and then all the errors:</p>
${run('200 KB of errors, and then “done”. Who waits for whom?', `
def child():
    for _ in range(200): yield 'err', 1  # KB
    yield 'out', 1
def runner(read_both):
    pipe = {'out': 0, 'err': 0}
    for name, kb in child():
        while pipe[name] + kb > 64:  # full
            if read_both or name == 'out':
                pipe[name] = 0       # we read
            else:
                return ('stuck: the child waits'
                    ' for room in ' + name +
                    ', we wait for out')
        pipe[name] += kb
    return 'finished'
print('one after the other:', runner(False))
print('both together      :', runner(True))
`)}
<p>A deadlock, as in P2, only with pipes in place of locks. It appears only with much output, so your small tests will pass. Read both at the same time. (<code>output()</code> above does that for you.)</p>
<p>And a program may write for ever. So <b>keep</b> only the first megabyte, for example, but <b>go on reading</b> and throw the rest away. If you stop reading, it gets stuck.</p>

<h3>How it ended</h3>
<p>A program ends in one of two ways. It says a number itself: 0 for good, anything else for an error. Or it is <b>killed</b> by a signal, because of a forbidden access to memory for example, or because you wanted it. In Rust, <code>status.code()</code> is then <code>None</code>. Report the two separately. “The test failed” and “the program crashed” are different pieces of news.</p>

<h3>Timeouts</h3>
<p>After 10 seconds you have had enough and kill the child. Two things are often forgotten:</p>
<ul><li><b>Fetch it.</b> A dead process stays in the list until its parent has asked how it ended. Until then it is called a <b>zombie</b>. A server that never asks fills the list.</li><li><b>Its children live on.</b> If the program has started others, you hit only the first. And as long as one of them holds the end of the pipe, your reading doesn’t end either.</li></ul>
<p>The remedy: start it in a <b>process group</b> of its own, and send the signal to the whole group.</p>
${rs('The shell starts a second sleep. How long does the program take, and what is left over?', `
use std::os::unix::process::{CommandExt,
                             ExitStatusExt};
use std::{process::Command, thread::sleep,
          time::{Duration, Instant}};
fn main() {
    let t = Instant::now();
    let mut c = Command::new("sh")
        .args(["-c", "sleep 30 & sleep 30"])
        .process_group(0)      // its own group
        .spawn().unwrap();
    let limit = Duration::from_millis(300);
    let status = loop {
        if let Some(s) = c.try_wait().unwrap() {
            break s;
        }
        if t.elapsed() > limit {
            Command::new("sh").arg("-c").arg(
              format!("kill -9 -{}", c.id()))
              .status().unwrap();  // the group
            break c.wait().unwrap();
        }
        sleep(Duration::from_millis(20));
    };
    println!("code {:?} signal {:?}",
             status.code(), status.signal());
    println!("quick: {}",
             t.elapsed().as_secs() < 5);
}`)}
<p>The minus before the number means: everybody in this group. In real code you call the system function <code>kill</code> directly, with the library nix or rustix. (Here a shell is harmless, since the number comes from us.)</p>

<h3>What this doesn’t protect against</h3>
<p>All of this helps against a <b>clumsy</b> program. A <b>malicious</b> one still has your files, your network and your rights. Against that you need the walls of the operating system: another user, namespaces and cgroups (C1), or a virtual machine. So write in your README clearly for which of the two your runner is meant. Many have promised the second and built the first.</p>
${tryit('A site lets anybody run Python. Is a list of forbidden words, such as “import os”, enough?', 'No. There are countless ways round it, for example __import__("o" + "s"). Don’t look for bad words. Build a room in which nothing valuable can be reached: no network, no files, little memory, little time.')}

<h3>A record of each run</h3>
<p>At night something fails, and nobody was watching. So write one line of JSON for each event: started, wrote something, ended, killed, always with the time and a number for the run. Only append. From these lines you can later see everything again, in the right order, and draw it.</p>
${more(`${a('https://doc.rust-lang.org/std/process/struct.Command.html', 'Command in the standard library')}, and ${a('https://man7.org/linux/man-pages/man7/pipe.7.html', 'the manual page on pipes')}, section “Pipe capacity”.`)}

${work([
 '<b>Make a zombie.</b> Start a child that ends at once, don’t wait for it, and look at the list with ps. What stands beside its name?',
 '<b>Leave the group out,</b> and look with ps for sleep processes afterwards.',
 '<b>Fill the pipe.</b> Write a child with 200 KB of errors, and read first one and then the other. Does it get stuck on your machine too? At which size?',
 '<b>Look at the inheritance.</b> Start “env” with and without env_clear(). Is there something in it that a stranger’s program shouldn’t see?'], [
 'Write a list of ten nasty programs with which you would test a runner.',
 'Find three places in tools that you use that start other programs. How do they pass the arguments?',
 'Explain zombie, orphan and process group in one sentence each.'])}
${talk(
 ask('How do you run a command from a server safely?', 'Without a shell, with separate arguments, and only programs from my own list. A cleared environment, a working folder of its own, limits for time and output. Both pipes are read at once. When the time is over, the whole process group is killed and fetched. If the code comes from strangers, that isn’t enough. Then it runs in a container without network and with a user without rights, or in a virtual machine.', 'What is command injection? Show me an example.'),
 ask('Your program hangs when the child writes much. Why?', 'Probably a full pipe. The child waits until I read its errors, and I wait for the end of its normal output. The solution is to read both at the same time, with threads or async, or to join them into one. It appears only from about 64 KB on, and therefore not in small tests.', 'And if the child is waiting for input?'),
 ask('What is a zombie process?', 'One that has ended, but whose parent hasn’t asked for the result. It uses no memory to speak of, but a place in the table. The parent must call wait. If the parent dies, the first process of the system takes over and does it. A container whose main program doesn’t do that can collect them.', 'How do you stop a program and all its children?'))}
`});

/* ---------- R11 ---------- */
Object.assign(window.RES.R11, {
why: `“It works on my machine.” A program is finished only when a stranger can install it, start it and be sure that it really comes from you. That is a craft of its own, and employers notice at once who knows it. You take a program that you already have, for example the word counter from R0, and make a proper release of it. The basis is the Cargo book and chapter 14 of the Rust book.`,
lesson: `
<h3>A build that repeats</h3>
<p>You build today, and a colleague builds tomorrow. In between, a library has got a new version. Do both have the same program? Only if the exact versions are written down. That is what <code>Cargo.lock</code> is for. Put it into Git, and build with</p>${sh(`cargo build --release --locked`)}
<p>With <code>--locked</code> the build fails if the file would have to be changed. So what you tested is what you release. Fix the version of the compiler as well, in a file <code>rust-toolchain.toml</code>.</p>
<p>In <code>Cargo.toml</code> you can make the program smaller or faster:</p>${sh(`[profile.release]
strip = true         # leave out names for the debugger
lto = true           # optimise across all libraries
codegen-units = 1    # slower to build, sometimes faster`)}
<p>Don’t believe any of these lines. Measure size, build time and speed with each. That is exercise R11-1.</p>
${tryit('Does --locked mean that everybody gets exactly the same bytes?', 'No. The same versions, but paths and times can also get into a program. If you want to promise identical bytes, build it in two different folders and compare the hashes. That is called a reproducible build.')}

<h3>The command line is an interface</h3>
<p>Somebody will use your program in a script. From then on, everything about it is a promise (P4): the names of the options, what is written where, and the number at the end.</p>
${tb(['Exit code', 'means'], ['0', 'everything is fine'], ['1', 'it ran, and the answer is no (for example: differences found)'], ['2', 'you called me wrongly'])}
<p>Results go to the normal output, and everything else to the error output. Then <code>tool &gt; file</code> never puts a warning into the file. And there is one mistake that nearly every program makes at first:</p>
${rs('In a terminal, run it with “| head -1”. What happens without the match?', `
use std::io::{self, Write, ErrorKind};
fn print_all(out: &mut impl Write)
    -> io::Result<()> {
    for i in 0..5 { writeln!(out, "line {i}")?; }
    Ok(())
}
fn main() {
    let r = print_all(&mut io::stdout().lock());
    match r {
        Err(e) if e.kind()
            == ErrorKind::BrokenPipe => {}
        Err(e) => {
            eprintln!("error: {e}");
            std::process::exit(1);
        }
        Ok(()) => {}
    }
}`)}
<p><code>head</code> takes its line and goes. Your next line finds a closed pipe. That is no fault, so end quietly. With <code>println!</code>, the program stops with a panic instead. (Try it with more lines than 5.)</p>
<p>For reading the options, take the library <code>clap</code>. It writes the help for you and uses code 2 by itself. And test the <b>finished program</b>, from outside: a missing file, a path with a blank in it, no argument at all.</p>

<h3>Checks on every change</h3>
<p>Let a machine do what people forget. In a file <code>.github/workflows/ci.yml</code>:</p>${sh(`name: ci
on: [push, pull_request]
jobs:
  test:
    strategy:
      matrix:
        os: [ubuntu-latest, macos-latest, windows-latest]
    runs-on: \${{ matrix.os }}
    steps:
      - uses: actions/checkout@v4
      - run: cargo fmt --check
      - run: cargo clippy --locked -- -D warnings
      - run: cargo test --locked`)}
<p><code>fmt</code> checks the form, <code>clippy</code> finds typical clumsiness, and then the tests run on three systems. If your README says “runs on Windows”, a machine should have tried it there. Run the same three commands on your own computer before you push. It is quicker than waiting for the server.</p>

<h3>What a hash proves</h3>
<p>Beside a download there is often a long number, a SHA-256. What do you know if it matches?</p>
${run('An attacker replaces the file on the server. When do you notice it?', `
import hashlib, hmac
def h(b): return hashlib.sha256(b).hexdigest()
site = {'tool': b'good program'}
site['sum'] = h(site['tool'])
def check(): return h(site['tool']) == \\
                    site['sum']
print('as it should be :', check())
site['tool'] = b'good progrbm'
print('damaged on way  :', check())
site['tool'] = b'evil program'
site['sum'] = h(b'evil program')
print('both replaced   :', check())
key = b'known only to the author'
sig = hmac.new(key, b'good program',
               'sha256').digest()
now = hmac.new(key, site['tool'],
               'sha256').digest()
print('signature fits  :', now == sig)
`)}
<p>A hash proves that the file has arrived <b>undamaged</b>. It doesn’t prove who made it. Whoever can change the file can also change the number beside it. For that you need a <b>signature</b>, made with a key that isn’t on the server. (A real one uses a pair of keys, so that everyone can check it and only you can make it: R3.)</p>
<p>Then the most important test: download your own release on a computer that has never seen your project, and follow your own README. Half of all mistakes show themselves only there.</p>
${tryit('You find a mistake an hour after the release. May you simply replace the file?', 'No. Someone already has the old one, and now there are two different programs with the same version number. Make 0.1.1.')}

<h3>Defending it</h3>
<p>Three minutes for a stranger who knows programming. This order works well: which problem, for whom? How is it built, in three sentences? What was the alternative, and why not? One thing that can go wrong, and how I tested it. One number that I measured. What would I do differently today?</p>
<p>It is no list of features. The listener wants to know how you think. And then a hard test: write the core of it once more, from an empty file, without looking. What you can’t write, you haven’t quite understood, and now you know exactly what it is.</p>
${more(`${a('https://doc.rust-lang.org/cargo/reference/profiles.html', 'the build profiles of Cargo')}, ${a('https://clig.dev/', 'guidelines for command lines')}, and ${a('https://docs.github.com/en/actions', 'GitHub Actions')}.`)}

${work([
 '<b>Three lines, eight builds.</b> Try all combinations of the three settings. Table with size, time to build and time to run.',
 '<b>Break your own checks.</b> Push a wrong format, a warning and a failing test on a branch. Is each caught?',
 '<b>Three difficult calls:</b> your tool with | head -1, with a file name with a blank, and with a folder in place of a file.',
 '<b>The clean computer.</b> Ask a friend to install it with only the README. Say nothing, and write down where he gets stuck.'], [
 'Write the promise of your command line on half a page: options, outputs, codes.',
 'For three programs that you download regularly: is there a hash or a signature? Who would notice an exchange?',
 'Record your three minutes. Listen after a day.'])}
${talk(
 ask('How do you release a program?', 'A tag with the version starts a job. It checks that the tag and the version in the program agree, builds for each system with fixed versions of all libraries, runs the tests and publishes the files with their hashes and a signature. Then I install it on a clean machine by following the README. If something is wrong, there is a new version, and the old one is never replaced.', 'What is semantic versioning?'),
 ask('What belongs in a good pipeline?', 'What a human would forget: format, warnings as errors, tests on every system that I promise, and a check of the dependencies for known holes. It must be fast, or people go round it, below ten minutes. Everything in it can also be run on my own machine. And it is strict: nothing red gets merged.', 'What do you do with a test that fails now and then?'),
 ask('What does a checksum tell the user?', 'That the file is the one for which the sum was made, so no transmission error. It says nothing about who made it, because an attacker on the server replaces both. For that one needs a signature whose public key came another way. I would say it like this: a hash protects against accidents, and a signature against people.', 'How would the user get your public key?'))}
`});

/* ---------- R3 ---------- */
Object.assign(window.RES.R3, {
why: `A friend sends you a saved game: “look, 9,000 points!” How do you know that he didn’t change the file? A server holds a million receipts: how can it prove to you that yours is among them, without sending you all? Two of the most useful ideas in computer science answer this, signatures and trees of hashes. Git, package stores, certificates and blockchains rest on them. You build both, and for that you first need something that sounds dull: exactly one way to write each message.`,
lesson: `
<h3>One meaning, one encoding</h3>
<p>A signature protects <b>bytes</b>. It knows nothing about their meaning. So what if the same meaning can be written in two ways, or two meanings in the same way?</p>
${run('Two different messages. Do they get the same hash?', `
import json, hashlib
H = lambda b: hashlib.sha256(b).hexdigest()[:8]
# one meaning, two hashes
a = json.dumps({'to': 'Bo', 'n': 5})
b = json.dumps({'n': 5, 'to': 'Bo'})
print(json.loads(a) == json.loads(b),
      H(a.encode()), H(b.encode()))
# two meanings, one hash
def glue(name, note):
    return (name + note).encode()
print(H(glue('ab', 'c')), H(glue('a', 'bc')))
# with lengths, and a label in front
def good(name, note):
    out = b'hall-note-v1'
    for s in (name, note):
        s = s.encode()
        out += len(s).to_bytes(4, 'big') + s
    return out
print(H(good('ab', 'c')), H(good('a', 'bc')))
`)}
<p>So define <b>one</b> way: the fields in a fixed order, numbers in a fixed size, and the length before everything that can vary. Such a form is called <b>canonical</b>. In front stands a <b>label</b> that says what this is. Otherwise somebody could take your signature under a harmless message and use it for another kind of message with the same bytes.</p>
<p>The reader must be strict, too. If it accepts something that the writer would never produce, such as bytes left over at the end, there are two ways again. Finally write down some examples with their exact bytes, and test against them. If somebody changes the format by accident in a year, this test fails, and not the saved games of your users.</p>

<h3>Signatures</h3>
<p>There is a pair of keys. With the <b>private</b> one you sign, and with the <b>public</b> one everybody can check (F2 shows the mathematics with small numbers). So a signature proves: someone who has the private key has signed <b>exactly these bytes</b>.</p>
<p>What does it <b>not</b> prove? When that was, and that it is the first time. A signed “pay Bo 5 coins” can be handed in twice. So put a counter into the message, and accept from each sender only a higher number than the last.</p>
<p>Never write the cryptography yourself. In Rust take <code>ed25519-dalek</code>, for example. But test what it must <b>refuse</b>: a wrong key, one changed bit, a message sent twice, a message with another label. Most programs test only that a correct signature is accepted. A function that always says yes would pass that too.</p>
${tryit('You check the counter first, store it, and then check the signature. What can an attacker do?', 'Send a forged message with a huge counter. It is refused, but the counter is stored, and all real messages are now “too old”. So first check the signature, and only then change anything.')}

<h3>A tree of hashes</h3>
<p>Now the million receipts. The server makes a hash of each one. Then it hashes them in <b>pairs</b>, and the results in pairs again, until only one is left: the <b>root</b>. You know the root, for example from a newspaper. To prove that your receipt is included, the server sends only the <b>neighbours</b> on the way up:</p>
${run('How many hashes does the proof for one of 8 need? And for one of a million?', `
import hashlib
H = lambda b: hashlib.sha256(b).digest()
leaf = lambda e: H(b'\\0' + e)
node = lambda l, r: H(b'\\1' + l + r)
def split(n):          # largest power of 2 < n
    k = 1
    while k * 2 < n: k *= 2
    return k
def root(es):
    if len(es) == 1: return leaf(es[0])
    k = split(len(es))
    return node(root(es[:k]), root(es[k:]))
def proof(i, es):
    if len(es) == 1: return []
    k = split(len(es))
    if i < k: return proof(i, es[:k]) + [
        ('right', root(es[k:]))]
    return proof(i - k, es[k:]) + [
        ('left', root(es[:k]))]
def check(entry, path, top):
    h = leaf(entry)
    for side, other in path:
        h = node(h, other) if side == 'right' \\
            else node(other, h)
    return h == top

es = [f'receipt {i}'.encode()
      for i in range(8)]
top, p = root(es), proof(5, es)
print(len(p), 'hashes:', [s for s, _ in p])
print(check(b'receipt 5', p, top),
      check(b'receipt 9', p, top))
print('five:', [len(proof(i, es[:5]))
                for i in range(5)])
print('a million:',
      (10**6 - 1).bit_length())
`)}
<p>20 hashes of 32 bytes: 640 bytes prove something about a million receipts. This is called a <b>Merkle tree</b>, after its inventor.</p>
<p><b>Why can nobody cheat?</b> Suppose that a false receipt got through. Its way up begins with another hash than the right one, and ends at the same root. So somewhere on the way, two different inputs must have given the same result. That is a <b>collision</b>, and with SHA-256 nobody has ever found one.</p>
<p><b>What are the 0 and the 1 in front for?</b> They distinguish leaves from inner nodes. Without them, somebody could claim that the 64 bytes of an inner node are a “receipt”, and it would check out. You will find this small trick in the official description too, RFC 9162.</p>
<p>And with five entries? The tree divides at the largest power of two below it: 4 on the left, 1 on the right. So the last one needs only one hash, as you saw.</p>
${tryit('In a simpler scheme, an odd one out is doubled: the hash of c, c. Why is that dangerous?', 'Then the lists (a, b, c) and (a, b, c, c) have the same root. Two different lists, one fingerprint. Bitcoin had exactly this mistake.')}

<h3>Input from a stranger</h3>
<p>Your reader gets bytes from someone who wants to annoy you. Three rules (R1): compare every length with a limit <b>and</b> with what is left. Compute sizes with <code>checked_add</code> and <code>checked_mul</code>, or a huge number becomes a small one. And never a panic: return an error.</p>
<p>Then let a machine attack you. <b>Fuzzing</b> means: millions of random and slightly changed inputs, and whatever reaches a new line of your code is changed further. Add a statement that must always hold: <b>if the reader accepts some bytes, the writer must produce exactly these bytes again.</b> That also tests whether there is really only one way to write each message.</p>
${more(`${a('https://www.rfc-editor.org/rfc/rfc9162#name-merkle-trees', 'RFC 9162, section 2')}, the exact description of the tree, and ${a('https://rust-fuzz.github.io/book/', 'the book on fuzzing in Rust')}.`)}

${work([
 '<b>Cheat.</b> Remove the 0 and the 1 in front, and build a proof for a “receipt” that is in truth an inner node.',
 '<b>Turn a pair round.</b> What happens in check() if you confuse left and right?',
 '<b>Look into Git.</b> git cat-file -p HEAD and then the tree inside. Where is the Merkle tree?',
 '<b>Fuzz with Python.</b> 100,000 random inputs for a strict reader of good(). Does it ever accept something that good() doesn’t produce?'], [
 'Compute the tree for four entries by hand, with letters in place of hashes, and write the proof for the third.',
 'Which three attacks does a counter in a message prevent, and which ones not?',
 'Explain to a friend how one can prove that something is in a book without showing the book.'])}
${talk(
 ask('How does a Merkle proof work?', 'All entries are hashed, then in pairs up to one root. For one entry I need only the neighbours on the way to the root, log n hashes. I compute upwards and compare with the root that I trust. Whoever wants to cheat would have to find two inputs with the same hash. Leaves and nodes get different prefixes, so that one can’t be passed off as the other.', 'Where is it used? (Git, certificate logs, Bitcoin, comparing copies as in E3.)'),
 ask('Why not simply sign JSON?', 'Because the same content can be written in many ways: order of the keys, blanks, 1 or 1.0. The receiver who reads and writes it again gets other bytes, and the signature fails. So either I sign the exact bytes and send them unchanged, or I define a canonical form. A label for the kind of message belongs in it, too.', 'What does a signature not prove?'),
 ask('What do you test in code that uses cryptography?', 'Mainly what it must refuse: another key, one changed bit, cut-off data, repeated messages, another kind of message. Then known examples from the standard, so that my program agrees with others. And random bytes to the reader, which must never crash. I never write the methods themselves, and I compare secrets in constant time.', 'Why in constant time? (B6.)'))}
`});

/* ---------- R5 ---------- */
Object.assign(window.RES.R5, {
why: `Pull the plug in the middle of writing. What is in the file afterwards? Whoever builds a database has to answer this question exactly. In this module you build a small one that survives it, in a few hundred lines, like Bitcask from 2010. Then you look at how the large ones do it, which change their pages in place and must be able to take back what was half done. You know parts of both from B3 and E1. The theory is from MIT’s 6.830, lectures 7, 12 and 13.`,
lesson: `
<h3>Append, and remember where</h3>
<p>The simplest way to store something safely: never change anything, only write at the <b>end</b> of a file. So a crash can damage only the last entry. But how do you find something in there? With a table in memory: for each key, the place of its newest entry.</p>
${run('How many bytes are in the file for two living keys?', `
import io
class Store:
    def __init__(self):
        self.f, self.where = io.BytesIO(), {}
    def put(self, key, value):
        self.f.seek(0, 2)
        self.where[key] = self.f.tell()
        self.f.write(
            f'{key}={value}\\n'.encode())
    def get(self, key):
        if key not in self.where: return None
        self.f.seek(self.where[key])
        line = self.f.readline().decode()
        return line.rstrip().split('=', 1)[1]
    def restart(self):      # memory is gone
        self.where = {}
        self.f.seek(0)
        while True:
            at, line = self.f.tell(), \\
                       self.f.readline()
            if not line: break
            k = line.decode().split('=')[0]
            self.where[k] = at
s = Store()
for i in range(100): s.put('score', i)
s.put('name', 'Ada')
s.restart()
print(s.get('score'), s.get('name'))
print(len(s.f.getvalue()), 'bytes for',
      len(s.where), 'keys')
`)}
<p>After a restart, one goes through the file once, and the later entry wins. To delete something, one also writes an entry: “this key is gone”, a <b>tombstone</b> (E1).</p>
<p>The price: <b>all keys</b> must fit into memory. With 100 million of them at 60 bytes each, that is 6 GB, no matter how small the values are.</p>

<h3>A record that can be checked</h3>
<p>The power fails while you write. Half an entry is in the file. How do you notice it? Write a header with the lengths and a <b>checksum</b> in front of each one:</p>
${run('The fourth entry was cut off. At which byte does the reader stop?', `
import struct, zlib
def record(key, value):
    body = struct.pack('>II', len(key),
             len(value)) + key + value
    return struct.pack('>I',
                       zlib.crc32(body)) + body
def recover(data):
    at, good = 0, []
    while len(data) - at >= 12:
        crc, k, v = struct.unpack_from(
            '>III', data, at)
        end = at + 12 + k + v
        if end > len(data): break   # cut off
        if zlib.crc32(data[at + 4:end]) != crc:
            break                   # damaged
        good.append(data[at+12:at+12+k])
        at = end
    return good, at
data = b''.join(record(k, b'x' * 5)
                for k in (b'ada', b'bo', b'cy'))
torn = data + record(b'dee', b'y' * 9)[:-4]
good, at = recover(torn)
print(good, 'good up to', at, 'of', len(torn))
bad = bytearray(data); bad[25] ^= 1
print(recover(bytes(bad)))
`)}
<p>CRC is a remainder of a division, only with bits. It finds every error in a stretch of up to 32 bits, and longer ones except about one in four billion. But only <b>accidents</b>. Someone who wants to deceive you simply computes a new one (B6).</p>
<p>And now a step that is often forgotten: <b>cut off</b> the damaged end. Otherwise you append the next entry behind the rubble. At the next start the reader stops at the rubble again, and everything after it is lost, although it was perfectly fine.</p>

<h3>When is it on the disk?</h3>
<p>You call <code>write</code>, and it returns. Is it safe? No. It is in the memory of the operating system, which will write it some time in the next seconds. If the power fails before that, it is gone. Only <code>fsync</code> waits until it is really on the disk. In Rust it is called <code>sync_all()</code> or <code>sync_data()</code>.</p>
<p>That takes time, say 5 ms. So at most 200 entries per second? One trick: collect all entries that arrive in these 5 ms, and secure them together. This is called <b>group commit</b>:</p>
${eq('50 entries for each fsync × 200 = 10,000 per second')}
<p>Each one waits a few milliseconds longer for that. So you have a choice, and it belongs in the README, because it decides what a user can lose: secure each entry, secure every second, or not at all.</p>
${tryit('Your store says “saved” after write, and secures once a second. What can happen?', 'After a power cut, up to one second of entries that you have confirmed is missing. If only the program crashes and not the computer, nothing is missing, because the operating system still has them.')}

<h3>Throwing away the dead records</h3>
<p>In our example, 99 of the 101 entries are worthless. So from time to time write everything that is alive into a <b>new</b> file, and then give it the name of the old one. Renaming is <b>atomic</b>: after a crash there is either the old one or the new one, and never a mixture. Three steps, in exactly this order:</p>
<ol><li>Write the new file, and <code>fsync</code> it. Otherwise the name may point to a file that is still empty.</li><li>Rename it.</li><li><code>fsync</code> the <b>folder</b>, because the name stands in there.</li></ol>

<h3>Comparing it with SQLite</h3>
<p>It is tempting to write “10 times as fast as SQLite” in the README. Is it the same promise? If SQLite secures every entry and you don’t, you have compared a safe with a drawer. Set both to the same: every entry is secured. Same data, same order, same machine, several runs (R9).</p>
<p>Guess first who wins where. Writing at random places: yours, since it only appends. Reading a range, “all keys from a to c”: SQLite, whose tree has neighbours side by side. Starting with much data: SQLite too, since you have to go through the whole file. If the result contradicts your guess, find out why before you publish it.</p>

<h3>The buffer pool decides what recovery must do</h3>
<p>Large databases change their pages <b>in place</b>. They keep the most used ones in memory, in the <b>buffer pool</b> (B2). When does a changed page go to the disk? Two decisions, and each has a consequence:</p>
${tb(['Decision', 'Danger after a crash', 'So one needs'], ['<b>STEAL:</b> pages of unfinished transactions may be written, to make room', 'something half done is on the disk', '<b>undo:</b> the old values in the log'], ['<b>NO-FORCE:</b> at the commit, the pages needn’t be written', 'something finished is missing on the disk', '<b>redo:</b> the new values in the log'])}
<p>Practically all databases choose both, since it is by far the fastest. And one rule makes it possible, <b>write-ahead logging</b>: the entry in the log must be on the disk <b>before</b> the page is.</p>
<p>And which page has to go when memory is full? The one that wasn’t used for longest (LRU) sounds sensible. But go through 4 pages again and again with room for 3: LRU always throws out exactly the one that comes next. Not a single hit. A database knows its plan, and can do better than that.</p>
${run('LRU, or just the opposite: throw out what was used last. Who wins?', `
def hits(policy, room=3, pages=4, rounds=30):
    pool, n = [], 0
    for _ in range(rounds):
        for p in range(pages):
            if p in pool:
                n += 1; pool.remove(p)
            elif len(pool) == room:
                pool.pop(0 if policy == 'LRU'
                         else -1)
            pool.append(p)
    return n
for p in ('LRU', 'MRU'):
    print(p, hits(p), 'hits of 120')
`)}

<h3>What a log record holds</h3>
<p>One can write down the <b>bytes</b> (“page 7 had these, and now has those”). That is long, but it can be repeated blindly as often as you like. Or one writes the <b>action</b> (“add 1 to the counter”). That is short. But if you don’t know whether it was already done, repeating it is wrong. That is why, for going forward, one uses bytes. A page on the disk can be in any state: nothing of it done, half, or everything. Writing the same bytes again never hurts.</p>

<h3>ARIES</h3>
<p>This is the method that most databases follow, from 1992. After a crash there are three passes over the log:</p>
<ol><li><b>Analysis:</b> read from the last checkpoint. Who was finished, and who wasn’t? Which pages may be out of date on the disk, and from which entry on?</li><li><b>Redo:</b> begin at the oldest of these places, and repeat <b>everything</b>, also what belongs to the unfinished ones. Now the state is exactly as at the moment of the crash.</li><li><b>Undo:</b> take back the unfinished ones, the <b>newest</b> entry first.</li></ol>
${run('T1 is finished, T2 isn’t. What stands on the pages after each pass?', `
# (number, who, page, old, new)
log = [(1, 'T1', 'A', 0, 5),
       (2, 'T2', 'B', 0, 7),
       (3, 'T1', 'COMMIT', None, None),
       (4, 'T2', 'A', 5, 9)]
disk = {'A': 0, 'B': 7}   # B was written early
done = {w for _, w, p, *_ in log
        if p == 'COMMIT'}
print('after the crash', disk)
for n, w, p, old, new in log:
    if p != 'COMMIT': disk[p] = new
print('after redo     ', disk)
clr = []
for n, w, p, old, new in reversed(log):
    if p != 'COMMIT' and w not in done:
        disk[p] = old
        clr.append((n, w, p, old))
print('after undo     ', disk)
print('written down   ', clr)
`)}
<p>Why repeat something that is taken back right afterwards? Because it makes everything simple. After the second pass one knows the exact state, and the third is an ordinary rollback. And what if it crashes <b>during</b> the recovery? Each step backwards is written into the log as well (a <b>compensation record</b>). So the next attempt knows how far one had got, and takes nothing back twice.</p>

<h3>Two designs side by side</h3>
<p>Yours only appends. It needs no undo: a cut-off end is simply removed, and the log <b>is</b> the data. The large ones change in place. So they can read ranges quickly, and need a second file and two kinds of repair for it. But both rest on the same two facts: only what was secured with fsync has survived, and the <b>order</b> of securing must be decided by you.</p>
${more(`${a('https://riak.com/assets/bitcask-intro.pdf', 'the paper on Bitcask')}, six pages and very readable, and ${a('https://www.sqlite.org/atomiccommit.html', 'how SQLite survives a crash')}, with pictures.`)}

${work([
 '<b>Cut everywhere.</b> Take a file with ten entries, and cut it off at every single byte. Does your recovery always give the right entries?',
 '<b>Forget to cut off</b> the damaged end, append something, and start again. Which entries are lost?',
 '<b>Measure fsync</b> on your computer: 1,000 small entries, each secured, and then all with one. What is your number in place of the 5 ms?',
 '<b>Room for 4.</b> Give the pool in our program room for 4 pages. What happens to the difference?'], [
 'Write a log with three transactions, of which one isn’t finished. Do the three passes by hand.',
 'What must a user of your store know about power cuts? Two honest sentences for the README.',
 'Explain steal and no-force with a desk and a filing cabinet.'])}
${talk(
 ask('How would you build a key-value store that survives a crash?', 'A file to which I only append, each record with lengths and a checksum, and a table in memory from key to position. At the start I read the file, stop at the first bad record and cut it off there. I confirm a write only after an fsync, shared by several. From time to time I write the living records into a new file, sync it, rename it and sync the folder. The limit: all keys must fit into memory. If not, a log-structured tree as in E1.', 'What if two processes open the same file?'),
 ask('Why does a database need undo and redo?', 'Redo, because at the commit only the log is written and not the pages. So after a crash, finished changes may be missing. Undo, because pages of unfinished transactions may already have been written to make room. One could avoid both by never doing the first and always doing the second, but this would be much too slow. The condition is that the log is always on disk before the page.', 'In which order are they done, and why?'),
 ask('What does fsync do, and what does it cost?', 'It waits until the data has really left the memory of the operating system and is on the disk. Without it, a power cut loses what write has already confirmed. It takes from well below one to about ten milliseconds, depending on the disk. So one shares it between many writes. After renaming a file, the folder needs it too.', 'What have you really measured on your machine?'))}
`});

/* ---------- R9 ---------- */
Object.assign(window.RES.R9, {
why: `“I’ve made it 20% faster!” Have you? Or was the computer just less busy the second time? Measuring speed honestly is surprisingly difficult, and most benchmarks on the internet are worth nothing. Here you learn how it is done: first measure, then find out where the time goes, then change one thing, then measure again. Then there are some tricks that really bring something, and a look at the word <code>unsafe</code>. The basis is MIT’s 6.172, lectures 2, 3, 10 and 11.`,
lesson: `
<h3>Lecture 10, applied to Rust</h3>
${rs('In the Playground, choose Debug and then Release. How large is the difference?', `
use std::{hint::black_box, time::Instant};
fn work(n: u64) -> u64 {
    (0..n).map(|x| x * x % 7).sum()
}
fn main() {
    let mut times = vec![];
    for _ in 0..7 {
        let t = Instant::now();
        black_box(work(black_box(2_000_000)));
        times.push(t.elapsed().as_micros());
    }
    times.sort();
    println!("{times:?}");
    println!("fastest {} us, middle {} us",
             times[0], times[3]);
}`)}
<p>Three traps at once. <b>Debug:</b> without <code>--release</code> you measure a completely different program, easily ten times as slow. <b>The clever compiler:</b> if nobody uses the result, it leaves the work out, and you measure nothing in zero seconds. <code>black_box</code> hides the value from it. <b>One measurement is none:</b> look how much the seven numbers differ. The library Criterion does the repeating and the statistics for you.</p>

<h3>Finding the allocations</h3>
<p>Where does the time go? Don’t guess. A <b>profiler</b> looks many times a second where the program is at the moment. If it is in <code>format_cell</code> 40 times out of 100, it spends about 40% there. And from this you know <b>before you begin</b> how much you can win at most:</p>
${run('A part takes 40%. You make it ten times faster. How much faster is the whole?', `
def whole(share, times):
    return 1 / (1 - share + share / times)
for share in (.05, .4, .7, .95):
    print(f'{share:.0%} of the time:',
          f'10x gives {whole(share, 10):.2f}x,',
          f'at most {1 / (1 - share):.2f}x')
`)}
<p>This is called <b>Amdahl’s law</b>. Something that takes 5% isn’t worth your afternoon.</p>
<p>In Rust, the time often goes into reserving memory: a <code>clone()</code> that nobody needs, a new <code>String</code> in every round of a loop, a <code>collect()</code> in the middle of a chain. The usual remedy: make <b>one</b> buffer before the loop, and empty it with <code>clear()</code> each time. It keeps its memory.</p>

<h3>What unsafe permits</h3>
<p>Some things the compiler can’t check, for example when you compute an address yourself. For that there is a block <code>unsafe { … }</code>. Many people think that inside everything is permitted. No. Only five things are added, among them following a raw pointer and calling functions marked unsafe. Everything else is checked as always. The word means: <b>“I have checked this myself, and I vouch for it.”</b></p>
${rs('Who makes sure that i is small enough? What if someone deletes the line with the if?', `
struct Grid { w: usize, cells: Vec<u8> }
impl Grid {
    fn new(w: usize, h: usize) -> Grid {
        Grid { w, cells: vec![b'.'; w * h] }
    }
    fn get(&self, x: usize, y: usize)
        -> Option<u8> {
        if x >= self.w { return None; }
        let i = y.checked_mul(self.w)?
                 .checked_add(x)?;
        if i >= self.cells.len() { return None; }
        // SAFETY: i < cells.len(), checked
        // in the line above.
        Some(unsafe {
            *self.cells.get_unchecked(i) })
    }
}
fn main() {
    let g = Grid::new(4, 2);
    println!("{:?} {:?} {:?}", g.get(3, 1),
             g.get(4, 0), g.get(0, 2));
}`)}
<p>Above each such block stands a comment <code>// SAFETY:</code> with the reason. When you read foreign code, look for this reason: is the address inside its memory? Is something there already? Does anyone else have it? And the reason often lies <b>outside</b> the block, as here. So the whole file belongs to it. The tool <b>Miri</b> runs your tests slowly and carefully, and reports forbidden accesses.</p>
<p>(And is it needed here at all? Hardly. The check costs almost nothing. First measure, then unsafe.)</p>

<h3>Measuring without fooling yourself (6.172 lecture 10)</h3>
<p>The same program, 100 times, on the same machine: the times differ by up to 25%. Why? The processor changes its clock when it gets warm. Other programs are running. Even the <b>position</b> of the code in memory plays a part. Researchers have shown that a program can become faster or slower through a longer file name.</p>
<p>So: close everything else, plug in the laptop, and measure the old and the new version <b>in turns</b>, and not first all of one and then all of the other. And how do you decide who is faster? Count in how many pairs the new one won, and compare it with a coin (A3, F2b):</p>
${run('B is really 2% faster, with 5% noise. How many pairs do you need to see it?', `
import random
from math import comb
rng = random.Random(3)
def by_chance(wins, n):
    return sum(comb(n, i) for i in
               range(wins, n + 1)) / 2**n
for n in (5, 20, 100, 1000):
    wins = sum(rng.gauss(100, 5)
               > rng.gauss(98, 5)
               for _ in range(n))
    print(f'{n:4} pairs: B won {wins},',
          f'a coin: {by_chance(wins, n):.3f}')
`)}
<p>With five pairs you know nothing. And <b>which number</b> do you report? For the pure speed of a program, the <b>fastest</b> run, since disturbances only ever add time. For a service, the 95th or 99th percentile (C4), because users feel the slow ones.</p>
<p>And ratios are never averaged in the usual way. A is twice as fast on one test, and B twice as fast on the other. The average of 2 and 0.5 is 1.25, whichever way you turn it, so each is “25% faster than the other”. Take the <b>geometric mean</b>: √(2 × 0.5) = 1. Equal.</p>

<h3>Cheaper work first: Bentley’s rules and bit hacks (lectures 2 and 3)</h3>
<p>The fastest work is the one you don’t do. Go through this list before you try anything exotic:</p>
<ul><li>Is something computed again in every round that doesn’t change? Move it <b>in front of</b> the loop.</li><li>Is the same thing asked again and again? <b>Remember</b> the answer.</li><li>Can you <b>stop earlier</b>? Test what is likely and cheap first.</li><li>Can a small <b>table</b> replace the computing?</li></ul>
<p>The compiler does much of this by itself. So measure whether it brings anything. And sometimes, arithmetic with bits can do in one step what would be a loop:</p>
${run('Follow one of them on paper, with 44 = 101100 in binary.', `
def lowest(x): return x & -x
def round_up(n):       # next power of two
    n -= 1
    for s in (1, 2, 4, 8, 16): n |= n >> s
    return n + 1
def ones(x):           # count 1 bits, 8 bit
    x = (x & 0x55) + (x >> 1 & 0x55)
    x = (x & 0x33) + (x >> 2 & 0x33)
    return (x & 0x0f) + (x >> 4)
print(bin(44), bin(lowest(44)))
print([round_up(n) for n in
       (1, 5, 8, 9, 1000)])
print(ones(44), all(ones(x) ==
      bin(x).count('1') for x in range(256)))
`)}
<p>The third first adds neighbouring bits in pairs, then the pairs, then the fours. In Rust these exist ready-made: <code>trailing_zeros</code>, <code>next_power_of_two</code>, <code>count_ones</code>. Each becomes a single instruction. It is good to have built them once.</p>

<h3>Storage allocation (lecture 11)</h3>
<p>What happens when you ask for memory? Somewhere there is a list of free pieces. If all pieces are <b>equally large</b>, it is simple: take the first one from the list, and when it is given back, put it in front again. Two or three instructions.</p>
<p>With different sizes, one keeps a <b>list of its own for each power of two</b>. You want 20 bytes, and get 32. That wastes a little <b>within</b> the piece, always less than half. And there is waste <b>between</b> the pieces: free memory that lies in the wrong list or in crumbs. Both are called <b>fragmentation</b>, internal and external. The lecture proves that with this method one never needs more than about log M times as much as was in use at the most.</p>
${tryit('A game makes 10,000 small objects for each picture, and needs none of them afterwards. What is the fastest allocator?', 'One large block and a number that says how far it is used. Each object just moves the number forward. After the picture, set it back to 0. It is called an arena, and freeing 10,000 objects costs one instruction.')}

<h3>The lab</h3>
<p>perflab has four parts, in Python, and here you do the first two. <b>Part 1:</b> the geometric mean, the test with the coin, computed exactly, and a model that explains running times by instructions and cache misses, tested on the table of the lecture. (There the slide says 18 ns for a miss, and we get 17.1 from the same table. The lesson of the lecture is: check everything twice.) <b>Part 2:</b> the bit tricks, for all inputs, and an allocator with a list for each size.</p>
${more(`${a('https://nnethercote.github.io/perf-book/', 'The Rust Performance Book')}, short and practical, and ${a('https://ocw.mit.edu/courses/6-172-performance-engineering-of-software-systems-fall-2018/', '6.172 with all videos')}.`)}

${work([
 '<b>Measure nothing.</b> Remove both black_box, and look at the time. What has the compiler done?',
 '<b>Rename the program</b> to something with 200 letters, and measure again, in turns. Do you see a difference?',
 '<b>Guess, then profile.</b> For a program of yours, write down where you think the time goes. Then use perf or a flame graph. How wrong were you?',
 '<b>The buffer.</b> Build a picture of 200 × 60 characters, once with a new String for each, and once with a buffer that is reused.'], [
 'Compute: a part takes 30% of the time. How much faster is the whole if it takes no time at all?',
 'Find a benchmark on the internet. Which of our rules does it break?',
 'Write the reason for safety for three unsafe blocks in a library that you use.'])}
${talk(
 ask('How do you make a slow program faster?', 'First I define what fast enough is, and build a measurement that I can repeat. Then a profile, to see where the time goes, and the calculation of what I could win at most. Then one change: usually less work, a better algorithm, fewer allocations, better use of the cache. Then I measure old and new in turns, often enough, and keep it only if it is certain. I stop when the goal is reached.', 'Tell me about a time when your guess was wrong.'),
 ask('How do you know that a change made it faster?', 'I run both versions alternately on a quiet machine, many times. I count how often the new one wins, and compute how easily a coin would do the same. I report the size of the gain with its spread, not only the best number. And I look at another machine, since the position in memory alone can bring some percent.', 'Mean, median or minimum?'),
 ask('When is unsafe acceptable?', 'When I have measured that it brings something, or when it is the only way, such as calling C. Then it is as small as possible, behind a safe function whose checks make every misuse impossible, with a comment that gives the reason. Tests run under Miri. And someone else reads it. If I can’t write down the reason in two sentences, it is wrong.', 'What does unsafe not switch off?'))}
`});

/* ---------- R4 ---------- */
Object.assign(window.RES.R4, {
why: `Three computers keep the same list. Any of them may crash, and the network may be cut in two. Still, all should agree on what is in the list, and nothing that was confirmed may get lost. That is one of the hardest problems in programming, and etcd, Kubernetes and many databases live on its solution. This is the final work of the Rust part, called Diaspora. You meet the large idea first, Raft. Then, in the lab, you build the steps towards it, like MIT’s 6.033: two copies with a referee, and messages that nobody can forge. At the end you put everything together.`,
lesson: `
<h3>What can go wrong</h3>
<p>Before you build, say what your system has to withstand. Two kinds of faults are very different:</p>
<ul><li><b>Crash:</b> a computer does the right thing, or nothing at all. Later it may come back.</li><li><b>Byzantine:</b> a computer <b>lies</b>. It may tell one “yes” and another “no”.</li></ul>
<p>How many computers do you need if f of them may fail? Think it through. You can’t wait for all of them, only for n − f. And any two such groups must have a member in common, so that a later decision knows of an earlier one:</p>
${run('How many machines survive two crashes? And two liars?', `
def smallest(f, liars):
    n = 1
    while True:
        q = n - f              # answers we get
        common = 2 * q - n     # at least
        need = f + 1 if liars else 1
        if q > 0 and common >= need: return n
        n += 1
for f in (1, 2, 3):
    print(f, 'crash:', smallest(f, False),
          ' liars:', smallest(f, True))
print('4 machines survive',
      max(f for f in range(4)
          if smallest(f, False) <= 4),
      'crash')
`)}
<p>2f + 1 for crashes, and 3f + 1 for liars, because among the common ones there must be at least one honest one more than there can be liars. And note: four computers survive no more than three do. So one always takes an odd number.</p>

<h3>What a peer signs</h3>
<p>In Diaspora a computer <b>is</b> its public key. Every message is signed, so a third one can also check who said it. What you know from R3 applies here: exactly one way to write each message, a label in front, and a counter inside.</p>
<p>And the order in which you check is important: first the size, then the signature, then the counter, then whether the message makes sense at this moment. Only <b>after that</b> may you change anything.</p>
${tryit('Why isn’t a MAC, with a key shared by both, enough here?', 'Between two it is. But if Ana shows Cy a message from Bo, Cy can’t tell if it is real. Ana has the same key and could have made it herself. A signature can be made only by Bo.')}

<h3>Agreement without a special server: Raft</h3>
<p>If all computers carry out the same commands in the same <b>order</b>, all have the same state. So they only have to agree on one list. Raft does it like this:</p>
<ol><li><b>One leads.</b> Time is divided into numbered <b>terms</b>. If a computer hears nothing from the leader for a while, it raises the number and asks for votes. Each has <b>one</b> vote for each term. Whoever has more than half leads.</li><li><b>The leader distributes.</b> It appends a command to its own list and sends it to the others. As soon as <b>more than half</b> have it, it is <b>committed</b>. Only then is it carried out and confirmed.</li><li><b>Only the well informed may lead.</b> Nobody votes for someone whose list is less up to date than his own.</li></ol>
${run('Try different seeds. Can there be two leaders in one term? How often is nobody elected?', `
import random
def election(seed, n=5):
    rng = random.Random(seed)
    # when does each lose patience? (ms)
    wake = sorted((rng.uniform(150, 300), i)
                  for i in range(n))
    voted, votes = {}, {}
    msgs = []
    for t, i in wake:
        for j in range(n):
            delay = 0 if i == j else \\
                rng.uniform(5, 40)
            msgs.append((t + delay, i, j))
    for t, i, j in sorted(msgs):
        if j not in voted:    # one vote each
            voted[j] = i
            votes[i] = votes.get(i, 0) + 1
    return [i for i, v in votes.items()
            if v > n // 2]
r = [election(s) for s in range(2000)]
print('two leaders:',
      sum(len(x) > 1 for x in r))
print('no leader  :',
      sum(len(x) == 0 for x in r), 'of 2000')
`)}
<p>Two leaders can’t exist: two majorities would have a member in common, and it has only one vote. Nobody at all happens now and then, when several ask at the same time. Then they try again in the next term. The waiting times are random so that this is rare.</p>
<p>Why does nothing confirmed get lost? It is on more than half of the computers. A new leader needs the votes of more than half. So at least one of its voters knows the command, and wouldn’t vote for someone who doesn’t have it.</p>
<p><b>One rule is easily overlooked:</b> a new leader may not count old entries from <b>earlier</b> terms and declare them committed. It first commits one of its own, and the older ones with it. The paper shows in its figure 8 how something confirmed disappears otherwise. Take an hour for this figure.</p>

<h3>Checking the five properties</h3>
<p>How do you test this? A real network breaks rarely, and never in the same way twice. So put all computers into <b>one</b> program, and let a random generator with a seed decide everything: delays, losses, crashes, cuts. After <b>every</b> step you check what must always hold: at most one leader for each term, and never two different commands at the same place. If something goes wrong, you have the seed, and can watch the same accident a hundred times.</p>
<p>This finds mistakes. It doesn’t prove that there are none. The authors of Raft wrote a proof as well.</p>

<h3>One copy, many replicas: primary and backup</h3>
<p>Now one step back, to the simpler design, since the lab builds it. Two computers: the <b>primary</b> answers the clients, and the <b>backup</b> follows. The primary passes on every command and confirms only when the backup has it. If the primary dies, the backup takes over.</p>
<p>And who decides that it is dead? If each client decided for himself, one would talk to the old and one to the new, and the two copies would drift apart (E3). So there is a referee, the <b>view server</b>. It alone says who is what, and numbers its decisions.</p>
<p>Now the tricky case. The connection between the primary S1 and the referee is cut. The referee thinks S1 is dead, and makes S2 the primary. But S1 is alive, and knows nothing about it. Does it now answer clients with old data? No, because it needs the <b>agreement of S2</b> for every answer, also for <b>reading</b>. And S2 says no, since it is the primary itself now. So safety comes from the old one needing the new one.</p>
${tryit('And if the referee itself dies?', 'Then nobody can be replaced any more. This is the weak point of the design. To get rid of it, the referee must itself consist of several computers that agree, and that is what Raft is for.')}

<h3>Messages an adversary can see and change</h3>
<p>Someone sits on the line. What do you need? Build it up, and at each step ask what he can still do:</p>
${tb(['You add', 'He can no longer', 'He can still'], ['encryption', 'read', 'change bits blindly'], ['a MAC with a secret key', 'change anything', 'send an old message again'], ['a counter within the MAC', 'repeat', 'send your own message back to you'], ['a separate key for each direction', 'reflect it', 'pretend to be the other from the start'], ['signatures under the exchange of keys', 'stand in the middle', 'see how much you write, and when'])}
<p>And how do two agree on a secret key while he is listening? With <b>Diffie–Hellman</b>. Each thinks of a secret number and sends only gᵃ mod p:</p>
${run('The listener knows p, g, A and B. What is missing for him?', `
p, g = 2147483647, 7     # far too small!
a, b = 1234567, 7654321  # secret
A = pow(g, a, p)   # Ana sends this
B = pow(g, b, p)   # Bo sends this
print('on the line:', A, B)
print('Ana computes', pow(B, a, p))
print('Bo computes ', pow(A, b, p))
`)}
<p>Both get g to the power of ab. Whoever knows only A and B would have to find a from A, and with large numbers nobody knows a quick way to do that.</p>

<h3>A log nobody owns</h3>
<p>The last lecture asks: does it work with no fixed group at all, if anyone may join? Voting doesn’t help there, since one person can pretend to be a thousand. Bitcoin’s answer: whoever wants to add a page to the common log must do <b>work</b> that costs electricity. So what counts isn’t how many names somebody has, but how much computing power. The pages are chained, each with the hash of the one before. Whoever wants to change an old one would have to do the work for all later ones again. (B3 and R3 have the chain. The price is slowness and electricity. For a group whose members one knows, Raft is far better.)</p>

<h3>The lab</h3>
<p>pbkv is a simulator with lost, late and repeated messages. <b>Parts 1 and 2:</b> the referee, then the primary and the backup, with the case above. The checker looks at every history: is it as if there were only <b>one</b> copy? <b>Part 3:</b> the secure channel, Diffie–Hellman, and a chained log with signed transfers that must refuse forgeries. After that, build your own Diaspora in Rust, with exercises R4-1 to R4-5.</p>
${more(`${a('https://raft.github.io/', 'the page on Raft')}, with an animation that you should play with, and the paper. Its figure 2 is the whole method on one page.`)}

${work([
 '<b>Take away a rule.</b> Let every computer vote twice in the small election. How often are there two leaders?',
 '<b>All with the same patience.</b> Set the waiting time to between 150 and 155 ms. How often is nobody elected?',
 '<b>Play Raft with paper.</b> Three people, three sheets, one who loses messages. Play the partition: one of them alone, two together.',
 '<b>Read without asking.</b> Let the primary in your lab answer reads without the backup. What does the checker say?'], [
 'Draw figure 8 of the paper with your own words beside each step.',
 'Which of the steps of the secure channel does your browser use? Look at the certificate of a page.',
 'Write half a page for a manager: why three machines and not two, and why not four?'])}
${talk(
 ask('Explain Raft in three minutes.', 'Several servers keep the same list of commands. One leads, elected by a majority, for a numbered term. It adds commands and sends them round. If a majority has one, it is committed and carried out. If the leader is silent, somebody asks for votes in a new term. A server votes only for someone whose list is at least as new as its own. Two majorities always share a server, so there is never more than one leader in a term, and nothing committed is lost.', 'What does a leader do that was cut off and comes back? What does reading cost?'),
 ask('Why three or five servers, and not four?', 'With n servers a majority must be reachable. With three, one may fail. With four, a majority is three, so still only one may fail, and there is one more that can break. Five survive two. More makes each write slower, since more have to answer. Against servers that lie, one needs 3f + 1.', 'Where would you put the three machines?'),
 ask('How do you test a distributed system?', 'With all nodes in one program, and time, delays and failures from a random generator with a seed. After every step the promises are checked, and every failure can be repeated from its seed. The history of the clients is checked against a single copy. In addition I test with real processes that I kill and networks that I cut, as Jepsen does. This shows errors, and doesn’t prove that there are none.', 'Which bug did your simulator find?'))}
`});
}
