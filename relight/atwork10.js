// At work: Rust and C++ (R0 to R11, X1, X2).
// Written from the sources named in READING_AUDIT.md, section 9. What is called measured was run here (CP-0073).
{
const c = t => `<pre>\n${t.trim().replace(/&(?!(amp|lt|gt);)/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')}\n</pre>`;
AW('R0', {
words: [
 ['Cargo, crate, rustup', 2, 'The tool for everything, a package, and what installs the compiler.'],
 ['Integer overflow, checked arithmetic', 3, 'In a debug build it crashes. In a release build it wraps, unless you ask for something else.'],
 ['Expression-oriented', 4, 'Nearly everything has a value, even an if.'],
 ['String, &amp;str, UTF-8', 5, 'A text that’s yours, and a look at somebody else’s.'],
 ['Result, Option, ? operator', 6, 'It can go wrong, or there may be nothing. And it’s in the type.'],
 ['Panic, unwrap', 7, '“Give it to me or crash.”'],
 ['Library and binary crate', 9, 'The thinking in one file, and the talking in the other.'],
 ['clippy, rustfmt', 10, 'Two that go over it before a person does.']],
real: `<p>If a team uses Rust, these four run before every review. Get into the habit of doing it yourself, and nobody will ever have to write to you about a comma:</p>
${c(`cargo fmt --check
cargo clippy --all-targets -- -D warnings
cargo test
cargo build --release --locked`)}
<p>And this is the difference between a program for the evening and one for work. In the first, there’s an <code>unwrap()</code> wherever something may go wrong. In the second it says what it was trying to do:</p>
${c(`use anyhow::{Context, Result};

fn load(path: &Path) -> Result<Config> {
    let text = fs::read_to_string(path)
        .with_context(||
            format!("reading {}", path.display()))?;
    toml::from_str(&text)
        .with_context(||
            format!("parsing {}", path.display()))
}
// Error: reading /etc/shop.toml
// Caused by: No such file or directory`)}
<p>In a program, many people use <code>anyhow</code> like this. In a library that others call, they’ll want to know <i>which</i> error it was, so there you write an enum, often with the help of <code>thiserror</code>.</p>
<p>Is <code>unwrap</code> forbidden, then? No. In tests it’s fine. And if it really can’t happen, write <code>expect</code> and say why: <code>expect("checked above: not empty")</code>. Whoever reads the crash will thank you.</p>`,
ticket: { title: 'It crashed, and all it says is “called Option::unwrap() on a None value”', from: 'From operations', text: '“Our new little Rust service went down last night at 3:12. This one line’s in the log, with <code>src/main.rs:88</code>. I thought Rust couldn’t crash?”',
 done: ['You know what came in at 3:12, and it goes through or is turned away politely.', 'A single bad request can’t take the service down.', 'There are no unwraps left on data from outside.'],
 answer: `<p><b>It can.</b> Rust prevents you from reading memory that isn’t yours. But if the program says “give it to me or crash”, it does what it’s told. Line 88: <code>parts.nth(2).unwrap()</code>. Somebody sent a line with two fields instead of three.</p><p><b>What was it?</b> The log doesn’t say, since nobody noted down the line. Make a guess and try: an empty line, a line with two fields, one with a semicolon. Put each into a test. Two of them crash.</p><p><b>Repair it:</b> <code>.nth(2).ok_or_else(|| BadLine { number, reason: "no price" })?</code>. So it’s an error with a place, and whoever’s calling decides.</p><p><b>Who should have caught it?</b> A web framework usually catches a crash in a single request, and the others go on. Here it was in the loop that reads from the queue, so everything stopped. There it has to be like this: one bad line gets noted down and put aside, and it goes on with the next.</p><p><b>Look for the others.</b> Clippy can find them: <code>#![warn(clippy::unwrap_used)]</code>. There are 31. Go through them with one question: does it come from outside? Nine do. The others get an <code>expect</code> with a reason.</p><p><b>And take a look at arithmetic.</b> In the test build, 250 + 10 in a <code>u8</code> crashes. In the release build it quietly makes 4. So for amounts that come from outside, <code>checked_add</code>.</p>` }
});

AW('R1', {
words: [
 ['Ownership, move', 1, 'One owner. If you give it away, it’s gone.'],
 ['Clone, Copy', 2, 'A second one. And the things for which that’s free.'],
 ['Borrowing, shared and exclusive reference', 3, 'Many may look, or one may change.'],
 ['Lifetime, dangling reference', 4, 'The address of somebody who’s moved out.'],
 ['Slice, bounds check', 5, 'A window, and it knows how wide it is.'],
 ['Making illegal states unrepresentable', 6, 'All the ways it can go, in an enum.'],
 ['Zero-copy parsing', 7, 'Look at it where it lies.'],
 ['RAII, Drop', 8, 'When the owner goes, somebody tidies up.']],
real: `<p>In a review of Rust code, you’ll read the same five remarks again and again:</p>
<table class="tb"><tr><th>It says</th><th>Rather</th><th>Why</th></tr>
<tr><td><code>s: &amp;String</code></td><td><code>s: &amp;str</code></td><td>takes more, costs nothing</td></tr>
<tr><td><code>v: &amp;Vec&lt;T&gt;</code></td><td><code>v: &amp;[T]</code></td><td>the same</td></tr>
<tr><td><code>x.clone()</code> to calm the compiler</td><td>borrow, or reorder</td><td>copies each time</td></tr>
<tr><td><code>Arc&lt;Mutex&lt;…&gt;&gt;</code> everywhere</td><td>one owner, and messages</td><td>who changes what?</td></tr>
<tr><td><code>f(true, false)</code></td><td>an enum for each</td><td>nobody knows what it means</td></tr></table>
<p>And what does a clone really cost? I counted a million names, of which a hundred were different. Once with a copy of each name as the key, and once with a look at it. In the release build, that was 43 milliseconds against 18. That isn’t the end of the world! If the clone makes the program simpler and this spot’s rarely reached, leave it in. But know that it’s there.</p>
<p>And if the compiler won’t let you? Don’t try things at random until it’s quiet. Ask who this belongs to, and who’s looking at it at the same time. Nearly always, the answer’s a different order of two lines, a shorter block, or taking the thing out with <code>std::mem::take</code>.</p>`,
ticket: { title: 'Somebody can read 64 KB of our memory', from: 'From a security researcher, politely, by mail', text: '“Dear team, your old C service answers a ‘ping’ with the text that it was sent. If I say ‘here are 64,000 letters’ and send only three, I get 63,997 letters back that aren’t mine. I’ve found parts of passwords in there. I’m giving you 90 days.”',
 done: ['The hole’s closed today.', 'Everything that could have been in that memory has been changed.', 'The same mistake can’t be written in the new version.'],
 answer: `<p><b>Say thank you, and be quick.</b> He could have sold it. “We’ve received it, we’re on it, you’ll hear from us tomorrow.” No lawyers.</p><p><b>You know this one.</b> It’s exactly the shape of Heartbleed, from 2014. The length comes from the stranger, and nobody compared it with what really arrived. So <code>memcpy</code> went on reading.</p><p><b>Today, in C:</b> <code>if (claimed &gt; received - header) return;</code>. One line, a test, and out with it. Before that, switch the ping off if you can live without it.</p><p><b>And then the part that people like to skip.</b> What was lying in that memory? Passwords, session keys, maybe the key for the certificate. Nothing of it’s in the log, so you’ll never know if somebody took it. So everything’s changed: new certificate, old one revoked, everybody logged in again.</p><p><b>In Rust</b> it’d look like this:</p>${c(`let body = packet.get(3..3 + claimed)
    .ok_or(Error::Truncated)?;`)}<p>If it’s too long, there’s no slice. Even if somebody writes <code>packet[3..3 + claimed]</code>, it crashes, and a crash is a lot better than somebody else’s password. That’s why companies are replacing such parts one by one, and first those that talk to strangers.</p><p><b>So do we rewrite the service?</b> Not all of it. The part that takes the packets apart is 400 lines. Put those into Rust, call it from C, and let a fuzzer throw rubbish at it overnight.</p><p><b>And to him:</b> what it was, when it was fixed, and whether you may thank him by name.</p>` }
});

AW('R6', {
words: [
 ['Generics, trait bound', 1, 'For everything that can do this.'],
 ['Monomorphization', 1, 'One copy for each type, made by the compiler.'],
 ['Trait object, dyn, dynamic dispatch', 2, 'Decided while it’s running, by looking in a table.'],
 ['Enum, exhaustive match', 3, 'You know all the kinds, and the compiler reminds you of each.'],
 ['derive, Debug, From', 4, 'Good manners.'],
 ['Lifetime parameter', 5, 'How long the look may last.'],
 ['Fn, FnMut, FnOnce', 6, 'Looks, changes, or can only be called once.']],
real: `<p>“Generic, <code>dyn</code> or enum?” You’ll be asked that in reviews, and there’s a short answer for everyday life:</p>
<table class="tb"><tr><th>Question</th><th>Take</th></tr>
<tr><td>You know all the kinds, and they’re yours</td><td>enum; a new one makes the compiler show you every place</td></tr>
<tr><td>Others should be able to add their own</td><td>trait</td></tr>
<tr><td>Different ones in one list, or chosen while it’s running</td><td><code>Box&lt;dyn Trait&gt;</code></td></tr>
<tr><td>It’s called a hundred million times a second</td><td>generic</td></tr>
<tr><td>Not sure</td><td>an ordinary function, until there’s a second case</td></tr></table>
<p>If you write a library for others, there’s an official checklist, the Rust API Guidelines. These are the ones that people notice first when they’re missing. Every public type can be printed with <code>Debug</code>. It has <code>Clone</code>, <code>PartialEq</code> and <code>Default</code> if that makes sense. Fields are private. There’s an example for everything that’s public, and it doesn’t use <code>unwrap</code>. And arguments say what they mean through their type, so no <code>bool</code> and no bare number:</p>
${c(`pub struct Meters(pub f64);
pub struct Seconds(pub f64);

pub fn speed(way: Meters, t: Seconds) -> f64 {
    way.0 / t.0
}
// speed(Seconds(3.0), Meters(10.0))
//   doesn't even compile`)}`,
ticket: { title: 'A third provider, by Friday', from: 'From the team lead', text: '“We read the weather from two providers. In the program there are eleven places with <code>if provider == "a" { … } else { … }</code>. Now a third one’s coming, and the contract with one of the others runs out in March. Can you get that tidy on the way?”',
 done: ['The third one works, and nothing’s changed for the other two.', 'A fourth one would be a single new file.', 'In March, one can be thrown out without anybody searching.'],
 answer: `<p><b>First hold on to what it does today.</b> Save a real answer from each of the two, put it through the program, and keep what comes out. That’s your net. Don’t touch anything before it’s there.</p><p><b>What do the eleven places have in common?</b> Make a list. Seven are about reading the answer: Celsius or Fahrenheit, other names, other times. Three are about the address and the key. One’s about what it costs. So that’s what a provider is.</p>${c(`pub trait Provider {
    fn request(&self, at: Place) -> Request;
    fn parse(&self, body: &[u8])
        -> Result<Weather, ProviderError>;
}`)}<p><b>Look at what’s <i>not</i> in there:</b> fetching. Neither of the two functions goes to the net. So each can be tested with a saved file, and the waiting, repeating and giving up is written once, for all of them.</p><p><b>Trait or enum?</b> You know all three, and they’re all yours. An enum would be just as good. But which one’s used is in the configuration, and in March one goes. With a trait, that’s deleting a file and a line. Say that in the pull request, in one sentence.</p><p><b>In which order?</b> First pull request: the trait and the two old ones, without any change for anybody. Your net has to stay green. Second: the third one. If it goes wrong, you can take that back by itself.</p><p><b>One question for the lead:</b> “If A doesn’t answer, should we ask B?” That’s the next wish, for certain. Now it’d be easy. But don’t build it without asking, because each question costs money.</p>` }
});

AW('R7', {
words: [
 ['HashMap, BTreeMap, VecDeque', 1, 'Quickly found, in order, and from both ends.'],
 ['Iterator, lazy, collect', 2, 'Nothing happens until somebody collects.'],
 ['iter, iter_mut, into_iter', 3, 'Look, change, or take it with you.'],
 ['entry API', 4, 'Look once, and not twice.'],
 ['Fixed-point, money in cents', 5, 'No floating point for money.'],
 ['Top k, binary heap', 6, 'Keep five, and throw away the rest at once.'],
 ['Reference implementation, property test', 7, 'Somebody slow and honest, to compare with.']],
real: `<p>A large part of the work in a company is: a file comes in, you add something up, a list goes out. With a million rows, it’s worth looking at what you’ve already learned. I’ve measured it in the release build:</p>
<table class="tb"><tr><th>A million numbers, the five largest</th><th>Time</th></tr>
<tr><td>sort everything, take five</td><td>22 ms</td></tr>
<tr><td>a heap with five places</td><td>1.7 ms</td></tr></table>
<p>And without <code>--release</code> it was 535 and 8.6. So if somebody says that Rust’s slow, ask first how he built it.</p>
<p>That’s how such a program looks:</p>
${c(`let mut sums: HashMap<String, i64> =
    HashMap::new();
for (n, line) in input.lines().enumerate() {
    let line = line?;
    match parse(&line) {
        Ok(row) => {
            // only copies a name that's new
            if let Some(s) = sums.get_mut(row.name)
            { *s += row.cents; }
            else
            { sums.insert(row.name.into(),
                          row.cents); }
        }
        Err(e) => bad.push((n + 1, e)),
    }
}`)}
<p>And at the end, sort by sum, and if two are equal, by name. Why? A <code>HashMap</code> has a different order each time, on purpose. Without the second rule your report looks different every morning, and somebody will ask what’s changed.</p>`,
ticket: { title: 'The report differs by a few cents, and nobody trusts it', from: 'From accounting, end of the month', text: '“Your report says 1,204,377.13. In our program it’s 1,204,377.21. That’s eight cents, I know. But if I can’t explain it, I can’t sign it. And yesterday the same report had two customers in a different order.”',
 done: ['Both numbers are the same, or you can name each cent.', 'The same input gives the same file, byte by byte.', 'There’s a second way of calculating it that keeps watch.'],
 answer: `<p><b>Take the eight cents seriously.</b> She’s right. A small difference can be two large mistakes that nearly cancel out.</p><p><b>Where can cents come from?</b> Three places. Floating point while adding. Rounding in a different place. Or a few rows that are missing. Check the third first, since it’s the worst: compare the number of rows, and the sum for each day. Two days differ, by three and by five cents.</p><p><b>So look at those two days,</b> row by row. Each of the rows that differ has a discount. 12.5 percent of 9.99 is 1.24875. Accounting rounds each row, and you add everything up and round at the end. Nobody’s wrong! But there has to be one rule.</p><p><b>Which one?</b> Not yours to decide. “You round each row, don’t you? And exactly half a cent goes up?” Yes, and it’s even written in the contract. So you do it like that.</p><p><b>In the program:</b> whole cents, from the first line to the last. The discount in thousandths, multiply first, divide at the end, and the rounding in one single function with a name. Seven tests for it, with the half cent and with negative amounts.</p><p><b>The order:</b> sort by sum and then by customer number. Run it twice and compare the files with <code>cmp</code>. That’s a test as well.</p><p><b>And somebody to keep watch:</b> a second, slow calculation, in SQL, done quite differently. It runs behind it every time and compares the totals. If there’s ever a cent between them, no report goes out, and you’re the first to know and not accounting.</p>` }
});

AW('R2', {
words: [
 ['Future, poll, executor', 1, 'A recipe. Nothing’s cooking until somebody stands at the stove.'],
 ['State machine, zero-cost', 2, 'A few hundred bytes instead of a thread.'],
 ['Framing, partial read', 3, 'Done, cut off, or nonsense.'],
 ['In-memory duplex, test without network', 4, 'A network in a drawer.'],
 ['Semaphore, permit, timeout', 5, 'First the ticket, then the clock.'],
 ['Cancellation safety', 6, 'He can be stopped at any await. What’s half done then?'],
 ['Actor, channel', 8, 'One owns it, and the others send him notes.'],
 ['Graceful shutdown', 9, 'Let nobody in, let the others finish, and then go.'],
 ['Blocking the executor', 11, 'One falls asleep at the stove.'],
 ['Tokio', 1, 'The stove that nearly everybody uses.']],
real: `<p>Going home properly is the part that separates a finished service from a demo. Tokio describes it in three steps: notice that it’s time, tell everybody, and wait until they’re done. There’s a tool for each of them:</p>
${c(`let stop = CancellationToken::new();
let tasks = TaskTracker::new();

loop {
    tokio::select! {
        _ = stop_signal() => break,
        Ok((sock, _)) = listener.accept() => {
            let stop = stop.clone();
            tasks.spawn(serve(sock, stop));
        }
    }
}
stop.cancel();          // tell everybody
tasks.close();          // nobody new
if timeout(Duration::from_secs(20),
           tasks.wait()).await.is_err() {
    warn!("gave up on {} guests", tasks.len());
}`)}
<p>In each <code>serve</code>, there’s another <code>select!</code>: the next message, or <code>stop.cancelled()</code>. And it’s asked <i>between</i> two messages and not in the middle of one. Then nobody’s cut off.</p>
<p>Why 20 seconds? Because whoever stops you, Kubernetes for instance, usually waits for 30 and then pulls the plug. So you want to be finished before that, and to have said who didn’t make it.</p>
<p>And <code>stop_signal</code> has to listen for two things. Ctrl-C is what you press. In production comes SIGTERM. If you only test with Ctrl-C, you’ll find out in production.</p>`,
ticket: { title: 'Fifty dollars have disappeared', from: 'From support, with a booking number', text: '“A customer moved 50 dollars from one account to the other. It’s gone from the first, and it never arrived at the second. The app told him, ‘That took too long, please try again.’ It’s the third case this month.”',
 done: ['The three have their money.', 'Either both halves happen or neither does, no matter when it stops.', 'There’s a test that stops it at every single place.'],
 answer: `<p><b>“That took too long.”</b> That’s the clue. There’s a <code>timeout(2s, transfer(…))</code> around it. When the time’s up, the future’s thrown away, at whatever <code>.await</code> it’s standing. It gets no error. It simply doesn’t go on. And it was standing between the two halves.</p>${c(`debit(from, cents).await?;
// <- the two seconds are up here
credit(to, cents).await?;`)}<p><b>The three first.</b> Look for more: all debits without a credit. Seven. Repair them with an entry each that says why, and write to them.</p><p><b>“Then we’ll make it ten seconds.”</b> Then it’s one a month. “Then no timeout.” Then everybody hangs if the database is slow. Neither’s a repair.</p><p><b>The right one:</b> both in <i>one</i> transaction. <code>let mut tx = pool.begin().await?;</code>, both changes, <code>tx.commit().await?</code>. If it’s dropped in between, the transaction’s rolled back. Nothing’s happened.</p><p><b>And if it’s dropped during the commit?</b> Then you don’t know. It may have gone through! The app says “try again”, and he sends it twice. So each transfer gets a number from the app, unique in the table. The second time he hears, “That’s done already.”</p><p><b>If the two accounts are in different services,</b> a transaction won’t do. Then write down the plan first, and somebody else carries it out, as often as it takes. And run that in a task of its own, with <code>spawn</code>, so that nobody’s timeout can hit it.</p><p><b>The test:</b> a pretend database that hangs at the <i>n</i>th call. For n from 1 to 6, let the timeout strike there, and afterwards the sum of both accounts has to be the same as before. That’s six short runs, and they’d have found all of it.</p>` }
});

AW('R8', {
words: [
 ['Axum, extractor, handler', 1, 'What you need is in the first line of the function.'],
 ['Parse, don’t validate', 2, 'Check once, and then have a type that can’t be wrong.'],
 ['Error mapping, status code', 3, 'What he hears, and what’s only for your log.'],
 ['Repository trait, test double', 4, 'Two stores and the same test for both.'],
 ['Idempotency key', 5, 'The same booking, twice.'],
 ['Middleware, tower, layers', 6, 'The onion.'],
 ['Load test, latency budget', 7, 'What the person in front of it notices.'],
 ['Negative testing', 8, 'Being a nuisance.']],
real: `<p>“We’d like to try out Rust for a service.” If you hear that, you’ll be asked to say what it brings. Be honest about it. For a service that mostly waits for a database, it’s hardly faster for the customer. What you do get is other things: it needs little memory, it starts quickly, and nobody has to stop and tidy up in between. And many mistakes don’t compile. What it costs: it takes longer to learn and longer to build, and you’ll find fewer people.</p>
<p>That’s how the outside of such a service looks:</p>
${c(`let app = Router::new()
    .route("/bookings", post(create))
    .route("/bookings/{id}", get(show))
    .route("/health", get(|| async { "ok" }))
    .layer(DefaultBodyLimit::max(64 * 1024))
    .layer(TimeoutLayer::new(
        Duration::from_secs(10)))
    .layer(TraceLayer::new_for_http())
    .with_state(state);`)}
<p>And the errors in one place, so that nobody can give away something by mistake:</p>
${c(`match &self {
  Self::BadInput(m) => (400, m.as_str()),
  Self::NotFound => (404, "not found"),
  Self::Taken => (409, "already taken"),
  Self::Db(e) => {
    error!(error = ?e, "database");
    (500, "something went wrong")
  }
}`)}`,
ticket: { title: 'The new service is faster, and customers don’t notice', from: 'From the head of the department, a month later', text: '“You rewrote the booking service in Rust. In your slides it says ‘12 times faster’. I’ve looked at our numbers: the page takes as long as before. What did we get for our six weeks?”',
 done: ['There’s an honest answer, with numbers.', 'The page has become faster, in the place where it matters.', 'Next time, the question’s asked before the six weeks.'],
 answer: `<p><b>Don’t get defensive. Measure the whole way.</b> From the tap on the phone until the booking’s on the screen, one trace:</p><table class="tb"><tr><th>Part</th><th>Before</th><th>After</th></tr><tr><td>phone network, there and back</td><td>120 ms</td><td>120 ms</td></tr><tr><td>our program</td><td>6 ms</td><td>0.5 ms</td></tr><tr><td>four queries, one after the other</td><td>88 ms</td><td>88 ms</td></tr><tr><td>drawing the page</td><td>210 ms</td><td>210 ms</td></tr></table><p><b>So both are true.</b> Our part’s 12 times faster, and that’s 5.5 of 424 milliseconds. Nobody can feel that. Say it in exactly those words. He’ll respect it.</p><p><b>What did we really get?</b> Look it up instead of claiming it. Memory: let’s say 1.8 GB before and 90 MB now, so four machines have become two. Errors at night: three a month before, none so far. And the slowest one in a hundred: 340 milliseconds before, because of the garbage collector, and now 110. That’s something that some customers do notice.</p><p><b>And what would help the page?</b> Two of the four queries don’t depend on each other, so ask them at the same time. An index for the third. That’s a day and 50 milliseconds. And the 210 for drawing: pictures that are too large, a script that nobody needs. That’s a week and 120 milliseconds. None of it has to do with Rust.</p><p><b>The lesson’s for the next time:</b> first the trace, then the decision. “What share of the time’s in the part that we want to rewrite?” It was one and a half percent. That question costs an hour.</p>` }
});

AW('R10', {
words: [
 ['Argument injection, option terminator', 1, 'A file with a funny name.'],
 ['Environment inheritance, secret leakage', 2, 'He gets all your variables, unless you stop it.'],
 ['Pipe buffer, deadlock', 3, '65 kilobytes, and then both of them wait.'],
 ['Exit status, signal', 4, 'It went, or it was killed.'],
 ['Zombie, reaping', 5, 'Somebody has to ask how he died.'],
 ['Process group, orphan', 6, 'And the children?'],
 ['Sandbox, seccomp, container', 7, 'Against somebody who means it.'],
 ['Structured log, audit trail', 8, 'A diary for when nobody was there.']],
real: `<p>Where do you start other people’s programs? More often than you’d think. Converting videos, making PDFs, unpacking archives, running builds, and of course everything that an AI agent does in a terminal. This is the list that I’d want to see ticked off in a review:</p>
<table class="tb"><tr><th>What</th><th>How</th></tr>
<tr><td>no shell</td><td><code>Command::new("ffmpeg")</code> and a list of arguments</td></tr>
<tr><td>names can’t be options</td><td><code>--</code> in front, or <code>./</code> before the name</td></tr>
<tr><td>clean environment</td><td><code>env_clear()</code>, and then only what it needs</td></tr>
<tr><td>its own folder</td><td>a fresh one for each run, deleted afterwards</td></tr>
<tr><td>both outputs read at the same time</td><td>and cut off at a limit</td></tr>
<tr><td>a time limit</td><td>which hits the whole group</td></tr>
<tr><td>limits for memory, processor, files</td><td>cgroup or container</td></tr>
<tr><td>no network</td><td>unless it needs it</td></tr>
<tr><td>somebody waits for it</td><td>or there’ll be zombies</td></tr>
<tr><td>one line in the log</td><td>what, how long, how it ended, how much it wrote</td></tr></table>
<p>Most of these are against clumsiness, and you can do them in an afternoon. If the program or what it’s fed comes from a stranger, they aren’t enough. Then it belongs in a room of its own: a container without rights at least, or a small virtual machine. “We only run it with a timeout” isn’t a room.</p>`,
ticket: { title: 'The video converter stops after the 200th video', from: 'From operations, Wednesday', text: '“Every few days, no more videos get converted. The service is running, no error, the processor’s idle. If we restart it, it works again. In <code>ps</code> there are 200 lines with <code>[ffmpeg] &lt;defunct&gt;</code> and eight ffmpeg that have been going since Sunday.”',
 done: ['It runs for two weeks without a restart.', 'A broken video costs at most two minutes and nobody else’s place.', 'If something hangs, somebody hears about it before the customers do.'],
 answer: `<p><b>There are two different things in those lines.</b> The 200 are dead, and nobody’s asked how they died. The eight are alive and hanging. And eight’s exactly the number of places. So everything’s full, and that’s why nothing moves.</p><p><b>Why are the eight hanging?</b> Look at one: <code>strace -p …</code>. It’s stuck in <code>write(2, …)</code>. It’s writing complaints, lots of them, since the video’s broken. The pipe takes 64 KB, then it’s full. And the service? It’s reading the <i>other</i> pipe to the end first. Each is waiting for the other. They’ll still be standing there at Christmas.</p><p><b>Repair:</b> read both at the same time. In Rust, <code>wait_with_output()</code> does that, or two tasks. And keep at most the last 64 KB of the complaints, because somebody will send a video that makes a gigabyte of them.</p><p><b>The time limit’s there, by the way!</b> It was just around the wrong thing. It kills the <code>sh</code> that was started, and ffmpeg is its child and goes on. So no shell in between, its own process group, and the signal goes to the whole group.</p><p><b>And the 200?</b> After killing, call <code>wait()</code>. Then the line’s gone. At some point there’d be no more process numbers, and then nothing at all could be started.</p><p><b>How do you test that?</b> Without ffmpeg. Three small scripts: one writes a megabyte to stderr, one sleeps for ever, one starts a child that sleeps for ever. After each of them: has it come back in time, and does <code>ps</code> show nothing?</p><p><b>For the night:</b> two numbers. How many are running, and how old is the oldest job in the queue. “Nothing’s finished for 15 minutes, although something’s waiting” is a good alarm.</p>` }
});

AW('R11', {
words: [
 ['Lockfile, reproducible build', 1, 'The same versions tomorrow as today.'],
 ['Release profile, LTO, strip', 2, 'Smaller and faster, and slower to build.'],
 ['Semantic versioning, public interface', 3, 'From now on, everything’s a promise.'],
 ['SIGPIPE, broken pipe', 4, 'He only wanted one line.'],
 ['Continuous integration, matrix', 5, 'A machine that tries it everywhere.'],
 ['Checksum, signature, provenance', 6, 'Arrived whole. By whom. And made from what.'],
 ['Clean machine, smoke test', 7, 'A computer that’s never heard of you.'],
 ['Changelog, release notes', 9, 'What’s different for the person who uses it.']],
real: `<p>That’s what’s in the folder <code>.github/workflows</code> of a serious small project. First, for each change:</p>
${c(`jobs:
  test:
    strategy:
      matrix:
        os: [ubuntu-latest, macos-latest,
             windows-latest]
    runs-on: \${{ matrix.os }}
    steps:
      - uses: actions/checkout@v6
      - run: rustup update stable
      - run: cargo fmt --check
      - run: cargo clippy --all-targets
      - run: cargo test --locked`)}
<p>And for a tag, a second one that builds it, packs it, and puts it on the release page. There’s something there that’s quite new, and that more and more companies ask for: an attestation. GitHub signs a note that says: this file was made by this workflow, from this commit, in this repository. Anybody can check it:</p>
${c(`gh attestation verify hall.tar.gz \\
  --repo you/hall`)}
<p>What does that prove? That nobody’s swapped the file, and what it was made from. It doesn’t prove that the program’s any good, or harmless. GitHub says so itself. And it’s no use at all if nobody checks it.</p>
<p>A checksum beside the download proves even less. If somebody can swap the file, he can swap the number that’s next to it.</p>`,
ticket: { title: 'The update has broken our customers’ scripts', from: 'From three customers on the same day', text: '“Since version 1.4.0, our nightly job doesn’t work any more. We take the third column of your output. Now it’s the fourth. You only wrote ‘improved output’. We thought a 1.4 can’t break anything!”',
 done: ['Their scripts run again tonight, without them having to do anything.', 'There’s a form of output that’s meant for scripts, and it’s promised.', 'A change like that is noticed by a test.'],
 answer: `<p><b>They’re right.</b> “But the output’s only for people!” Nobody ever said so. As soon as somebody puts your program into a script, its output’s an interface.</p><p><b>Tonight:</b> release 1.4.1, with the old output. Don’t explain to them that they should change their scripts. First it has to work. Mark 1.4.0 as withdrawn, and write two honest sentences in the changelog.</p><p><b>Then make two outputs out of it.</b> One for people, which may become prettier whenever you like. And one for programs, <code>--json</code>, with names instead of columns. In the help text it says: “This one won’t change within 1.x. New fields may be added.”</p><p><b>How do you get them over?</b> If it isn’t writing to a terminal and <code>--json</code> isn’t there, the old form stays as it is until 2.0. And in the documentation there’s an example for scripts, right at the top, because people copy the first one.</p><p><b>A test that notices it:</b> keep the output of ten calls in files, and compare them. If somebody changes something, the test’s red, and he has to look at it and say, “Yes, on purpose.” Exit codes belong in there as well, and what goes to stderr. Those are promises, too.</p><p><b>And the version number?</b> Whatever breaks a script is a 2.0, even if it’s only a single column. If that seems exaggerated to you, then you’ve found a reason for not changing it.</p>` }
});

AW('R3', {
words: [
 ['Canonical encoding, serialization ambiguity', 1, 'Two different messages, and the same bytes.'],
 ['Domain separation', 2, 'What this seal’s for is written inside it.'],
 ['Public key, signature, Ed25519', 3, 'I seal, and everybody can check.'],
 ['Don’t roll your own crypto', 4, 'Take the library, and check that you’re really calling it.'],
 ['Merkle tree, inclusion proof', 5, 'A million receipts, and twenty hashes.'],
 ['Second preimage, tagging', 6, 'A leaf mustn’t be able to pass for a branch.'],
 ['Fuzzing, untrusted length', 7, 'Let somebody throw rubbish at it.'],
 ['Transparency log, supply chain', 8, 'A list that nobody can rewrite without being noticed.']],
real: `<p>“Somebody calls us, and how do we know that it’s really them?” You’ll build this soon, because it’s in every webhook. The payment company signs its message with a secret that you both know, and you check it before you believe a word:</p>
${c(`fn verify(secret: &[u8], head: &Head,
          body: &[u8], now: u64)
    -> Result<(), Reject>
{
    if now.abs_diff(head.time) > 300 {
        return Err(Reject::TooOld);
    }
    let mut mac = Hmac::<Sha256>
        ::new_from_slice(secret).unwrap();
    mac.update(head.time.to_string().as_bytes());
    mac.update(b".");
    mac.update(body);            // the raw bytes!
    mac.verify_slice(&head.signature)
        .map_err(|_| Reject::BadSignature)
}`)}
<p>There are four things in there that go wrong in practice. The <b>raw</b> body: if your framework has already turned it into JSON and back, the bytes are different, and nothing ever fits. The time’s part of what’s signed, and old messages are turned away. Otherwise somebody can send you yesterday’s again. It’s compared with <code>verify_slice</code> and not with <code>==</code>, because <code>==</code> stops at the first wrong letter, and from how long it takes one can learn something. And it’s checked <i>before</i> anything’s done.</p>
<p>And where’s the secret? Not in the code. There can be two at the same time, an old one and a new one, so that it can be changed without anybody noticing.</p>`,
ticket: { title: 'Somebody’s got paid orders without paying', from: 'From the shop, with two order numbers', text: '“Two orders are marked as paid, and there’s no money in the account. The payment company says they’ve never heard of them. In our log there are two calls to <code>/webhooks/payment</code>, with ‘status: paid’.”',
 done: ['Nobody can report a payment except the payment company.', 'You’ve found all orders that were marked like this.', 'A test sends forged messages, and each of them’s turned away.'],
 answer: `<p><b>Anybody can call that address.</b> So somebody’s looked at how such a message looks, it’s in the public documentation, and has sent one himself. The question’s only: why did we believe him?</p><p><b>Stop the goods first,</b> if they haven’t left yet. Then look at the code:</p>${c(`let ok = verify(&secret, &head, &body, now);
if ok.is_err() {
    warn!("bad signature");
}
mark_paid(order).await?;`)}<p><b>It’s checked, and nobody cares.</b> It writes a warning, and goes on. Somebody had trouble with it in the test system, and “just for now”. There are other ways in which a check says yes to everything: an empty secret because the variable isn’t set, or a message without a signature that’s waved through.</p><p><b>Repair:</b> <code>verify(…)?;</code>, and out with a 400. If the secret’s missing, the service doesn’t even start. And make it impossible to forget: <code>mark_paid</code> no longer takes an order, but a <code>VerifiedEvent</code>, and only <code>verify</code> can make one.</p><p><b>Even then: don’t believe the message, ask.</b> Take the number out of it, and fetch the payment from the payment company yourself. Is the amount right? The currency? Is it for this order? Otherwise somebody pays one dollar for a small thing and uses that number for a large one.</p><p><b>How many were there?</b> Compare all paid orders with the list from the payment company. Five. Two have gone out. That’s fraud, so the boss decides what’s next.</p><p><b>The test sends six forgeries:</b> no signature, a wrong one, the right one with a changed amount, an old one, one signed with an empty secret, and the same real one twice. None may get through, and the last one only counts once.</p>` }
});

AW('R5', {
words: [
 ['Append-only log, crash consistency', 1, 'Only ever at the end, so only the end can break.'],
 ['Checksum, torn write', 2, 'Half an entry, and how you notice.'],
 ['Recovery, truncation', 3, 'Clear away the rubble before you go on writing.'],
 ['fsync, durability', 4, '“Written” isn’t “on the disk”.'],
 ['Compaction, atomic rename', 5, 'Only the living ones, into a new file.'],
 ['Benchmark fairness', 6, 'Did it promise the same thing?'],
 ['Buffer pool, page eviction', 8, 'Who has to go when it’s full.'],
 ['ARIES, redo, undo', 9, 'Three times over the log.'],
 ['Physical and logical logging', 10, 'Make it 15, or add 5.']],
real: `<p>The question “Is it really saved?” comes up far outside of databases. Settings, saved games, downloads, queues on a small device. And the recipe’s always the same. You’ll write it a dozen times in your life:</p>
${c(`fn save(path: &Path, data: &[u8])
    -> io::Result<()>
{
    let tmp = path.with_extension("tmp");
    let mut f = File::create(&tmp)?;
    f.write_all(data)?;
    f.sync_all()?;                  // 1
    fs::rename(&tmp, path)?;        // 2
    File::open(path.parent().unwrap())?
        .sync_all()                 // 3
}`)}
<p>First the contents have to be on the disk, then it gets its real name, and then the folder’s written down as well. If you leave out the first, you can have the right name with nothing in it. If you leave out the third, the new name may be gone after a power cut. At every moment there’s either the old file or the new one, and never half of one.</p>
<p>And nobody’s going to pull the plug for you. So you need a file that breaks on purpose: a pretend disk which fails at the <i>n</i>th step. You let it run for every n, open it again, and check your promise. Most people only test that it works if everything works.</p>
<p>What about speed? Each <code>fsync</code> costs time, and how much depends very much on the disk, so measure it on the real one. The large databases gather up what several people want to save, and do it once for all of them. That’s called group commit.</p>`,
ticket: { title: 'After the power cut, the settings are empty', from: 'From the field, 40 devices', text: '“There was a power cut in the building yesterday. Of our 300 devices, 40 came back with the factory settings. In those, <code>settings.json</code> is 0 bytes long. Somebody has to drive to each of them!”',
 done: ['The 40 are working again, without anybody driving if possible.', 'A power cut at any moment leaves the old settings or the new ones.', 'It’s been tested with real power cuts, and not just one.'],
 answer: `<p><b>0 bytes, and the file’s there.</b> So it was opened for writing, and that empties it at once. Then the power went. It’s that simple:</p>${c(`fs::write("settings.json", &text)?;`)}<p><b>But 40 of 300 at the same moment?</b> Nobody changes settings that often. Look: the device saves every ten seconds, just to note down the running time. So there’s a good chance of hitting it. First question: does that have to be in the same file? No. And every ten seconds? Once an hour.</p><p><b>The 40:</b> are they still reachable? With factory settings they try to call home with their serial number. Then you can send them their old settings from the server, if they’re kept there. They are, for 31. Nine have to be driven to. From now on, everybody’s are kept.</p><p><b>The repair:</b> beside it, sync, rename, sync the folder. And keep the previous version as <code>settings.bak</code>, with a checksum in each. At the start: is the first one whole? If not, the second. If neither is, say so loudly and don’t quietly take the factory settings.</p><p><b>Does the disk keep its word?</b> Cheap memory cards sometimes say “saved” when it isn’t. You can only find that out by pulling the plug. So build a small rig: a switch on a timer, one device, and in the night it’s cut off 2,000 times at random moments. In the morning, you look whether it was always one of the two.</p><p><b>On very small devices</b> there’s no proper file system under it at all. Then take one that was made for it, such as littlefs, which goes back to the last good state after a power cut.</p>` }
});

AW('R9', {
words: [
 ['Debug and release build, optimization level', 1, 'The same program, and many times as fast.'],
 ['Dead code elimination, black_box', 2, 'It’s seen that nobody needs the result.'],
 ['Noise, variance, baseline', 3, 'How much does it wobble if nothing’s changed?'],
 ['Profiler, flame graph', 4, 'Where the time really goes.'],
 ['Amdahl’s law, upper bound', 5, 'The most that you can win.'],
 ['Interleaved benchmark, statistical significance', 6, 'Old, new, old, new.'],
 ['Geometric mean', 7, 'How to take an average of “times as fast”.'],
 ['Allocator, allocation', 9, 'Somebody has to hand the memory out.'],
 ['unsafe, Miri, undefined behavior', 11, '“I’ve checked this myself.” And somebody who checks it again.']],
real: `<p>In a company, making something faster is a small project with a report at the end. This is what people would like to read:</p>
${c(`IMPORT: 41 s -> 13 s (1 M rows, same machine)

How measured   release build, file in cache,
               20 runs each, old/new in turn
Noise          old against old: +-1.5 %
Profile before parse      12 %
               find_dup   69 %   <-
               insert     19 %
Changed        find_dup: Vec -> HashSet
Result         median 41.2 -> 12.9 s
               every one of 20 pairs faster
               output identical (cmp)
Memory         +38 MB
Tried, no gain  - faster hash        (0.3 %)
                - reading with mmap  (slower)
Next           insert, now 61 %: batches`)}
<p>(0.31 of 41.2 is 12.8, so nearly all of the 69 percent is gone.) Every line answers a question that somebody’s going to ask. Is that luck? Is the result the same? What does it cost? What else did you try? And “Tried, no gain” saves the next person two days.</p>
<p>What are the usual culprits? First look for a query or a loop within a loop. Then something that’s done again although the result’s known. Then copies that nobody needs. And only then look at the processor itself. So <code>unsafe</code> and clever tricks come last, and often you never get that far.</p>
<p>If you do write <code>unsafe</code>, there’s a comment above it that says why it’s right, <code>// SAFETY: i &lt; len, checked in line 40</code>, and the tests run under Miri, which finds many such mistakes.</p>`,
ticket: { title: '“My change makes it 3 percent faster. Please merge.”', from: 'A pull request from a colleague', text: '“I’ve rewritten the inner loop with <code>unsafe</code> and without bounds checks. Before: 1.24 seconds. Afterwards: 1.20. All tests are green. 140 lines, hard to read, but 3 percent is 3 percent!”',
 done: ['You know whether it’s really faster.', 'The decision’s been made with reasons, and he can live with it.', 'The next pull request of this kind brings its evidence with it.'],
 answer: `<p><b>Before you say anything about the code, measure.</b> He’s run it once before and once after. How much does it wobble by itself? Run the <i>old</i> one against the old one, ten times each: 1.19 to 1.27. So 3 percent is in the middle of the noise. That doesn’t mean it isn’t faster. It means that nobody knows.</p><p><b>So do it properly:</b> release build, thirty pairs in turn, old, new, old, new. Then look at the differences. In 17 of 30 the new one was faster. That’s a coin.</p><p><b>Why doesn’t it bring anything?</b> Look at what the compiler makes of the old one. It had already proved that <code>i</code> stays below the length, and had taken the checks out by itself. So he removed by hand what wasn’t there.</p><p><b>And if it had been 3 percent?</b> How much of the whole is this loop? If it’s 10 percent of an import that runs at night, then 3 percent of it’s nothing to anybody. Against that there are 140 lines in which a mistake doesn’t crash but quietly reads something wrong. I’d say no. In the heart of a video codec I’d say yes.</p><p><b>How do you tell him?</b> Not “that’s no use”. He’s put in an evening. “I’ve measured it thirty times in turn, and it’s 17 to 13, see below. I think the compiler’s doing it for us already, here’s what it makes. Let’s leave the old one. But while I was looking, I saw that <code>parse</code> makes a String for each field. That’s 30 percent. Do you feel like it?”</p><p><b>And a template for next time:</b> how measured, noise, before, after, result the same? Five lines. Then you don’t have to have this conversation again.</p>` }
});

AW('R4', {
words: [
 ['Failure model, crash, Byzantine', 1, 'He’s dead. Or he’s lying.'],
 ['Majority, quorum', 2, 'Two of three, and so there can’t be two different ones.'],
 ['Primary–backup, view service', 3, 'The boss, the deputy, and the referee.'],
 ['Split brain', 4, 'Two who both think that they’re the boss.'],
 ['Single point of failure', 5, 'And if the referee dies?'],
 ['TLS, authenticated encryption', 6, 'Somebody’s on the line.'],
 ['Key exchange, Diffie–Hellman', 7, 'Agreeing on a secret in front of everybody.'],
 ['Raft, leader election, term', 10, 'One vote each, so one leader at most.'],
 ['Deterministic simulation, fault injection', 11, 'Ten thousand bad nights before breakfast.'],
 ['Committed, election restriction', 12, 'Whoever doesn’t know it can’t become the leader.'],
 ['Proof of work, Sybil attack', 13, 'And if anybody may join, with a thousand names?']],
real: `<p>You won’t write Raft at work. But you’ll run things that have it inside: etcd under Kubernetes, Consul, CockroachDB, Kafka. And then these are the sentences that you’ve got to know:</p>
<table class="tb"><tr><th>Sentence</th><th>Because</th></tr>
<tr><td>Three or five, and never two or four</td><td>four can also only lose one, and there’s more that can break</td></tr>
<tr><td>In three zones, and not in two</td><td>or one of the two holds the majority, and if that one’s gone, everything stops</td></tr>
<tr><td>Replace one at a time, and wait until it’s caught up</td><td>or you’ll lose the majority by yourself</td></tr>
<tr><td>A fast disk, and nobody else on it</td><td>each entry has to be on the disk; if it’s slow, they think that the leader’s dead</td></tr>
<tr><td>Majority gone? Don’t simply start anew</td><td>first look at who knows the most</td></tr></table>
<p>And the numbers for it: with three, one may fail, with five, two. While it’s being replaced, you’re already one short. That’s why important ones have five.</p>
<p>And there’s one thing to take with you even if you never see any of this again: <b>how</b> it was tested. A world in which time, network and chance come out of a seed. It runs ten thousand nights, and if one goes wrong, you’ve got its number and can run it again as often as you like. Some databases are built around that from the first day. You can do it with every program that has <code>now</code> and <code>random</code> handed to it.</p>`,
ticket: { title: 'Two bosses for four minutes', from: 'From operations, after an incident', text: '“The line between our two data centers was down for four minutes. Our tool noticed it and made the copy in B the new main database, as it’s supposed to. But A was still running, with customers on it! Now we have 212 orders in A and 190 in B, and some have the same number.”',
 done: ['All 402 orders are there, and each has a number of its own.', 'With the same failure, at most one of the two takes orders.', 'It’s been tried out, by really cutting the line.'],
 answer: `<p><b>First: only one may go on writing.</b> Decide on one, A for instance, since it has more, and set B to read-only. Every minute with two makes it worse. And keep a copy of both before anybody tidies up.</p><p><b>Putting it together:</b> 212 and 190. All of them are real, since each customer heard “thank you”. Take those from B and put them into A, with new numbers and a note of the old ones. Where two hold the same number, both customers get a mail. Then the stock: the same last lamp may have been sold twice. That isn’t for a program. Make a list, and a person decides.</p><p><b>Why could it happen?</b> The tool stands in B. It saw that it couldn’t reach A, and it thought: A’s dead. But from B, you can’t tell “dead” from “the line’s cut”. Nobody can. And A didn’t know that it’d been removed.</p><p><b>With two, there’s no good solution.</b> Whatever rule you write, with the cable cut both see exactly the same thing. So you need a third, in a third place. It only has to vote. Whoever reaches the majority goes on. And now the most important half: whoever <i>doesn’t</i> reach it stops <i>by himself</i>.</p><p><b>So A has to go silent</b> if it’s alone for ten seconds, and B may only take over after fifteen. Then there’s a gap, and no overlap. Yes, for these five seconds nobody can order. Say that to the boss beforehand. It’s the price, and it’s cheaper than this morning.</p><p><b>Do you want to do it yourself?</b> Rather not. Managed databases do it, and for PostgreSQL there’s Patroni with etcd. You look after the three places.</p><p><b>Try it:</b> on a Tuesday morning, announced, cut the line with a firewall rule. And then count how many would’ve said yes.</p>` }
});

AW('X1', {
words: [
 ['Value semantics, pass by reference', 1, 'You get a copy, unless you ask for the thing itself.'],
 ['Translation unit, linker, include', 2, 'Paste, translate, join.'],
 ['Stack, heap, dangling pointer', 3, 'It still looks fine.'],
 ['RAII, destructor', 4, 'The lamp goes out when you leave the room.'],
 ['Move semantics', 5, '“Here, have my keys.”'],
 ['Rule of zero, unique_ptr, shared_ptr', 6, 'Write none of the five.'],
 ['Iterator invalidation', 7, 'Everybody’s moved.'],
 ['Undefined behavior', 8, 'Anything may happen, even that it seems to work.'],
 ['CMake, target', 9, 'What belongs together, for twenty files.'],
 ['string_view, span', 11, 'A window, and nobody’s watching whether the house is still there.']],
real: `<p>C++ is where the old, large and fast things are: games, browsers, trading, robots, cars, and the insides of Python’s libraries. You’ll rarely begin something new there. You’ll get a program with a million lines, and your first question is how to build it so that it tells you when it’s wrong:</p>
${c(`cmake -B build -G Ninja \\
  -DCMAKE_BUILD_TYPE=RelWithDebInfo \\
  -DCMAKE_CXX_FLAGS="-Wall -Wextra \\
    -fsanitize=address,undefined"
cmake --build build
ctest --test-dir build --output-on-failure`)}
<p>And here’s the mistake that I’d look for first. I’ve run it:</p>
${c(`std::vector<int> hp{100, 80};
int& mine = hp[0];
hp.push_back(60);      // everybody moves
mine -= 30;            // to the old address
printf("%d\\n", hp[0]);`)}
<p>What does it print? 100. There’s no crash and no warning. The thirty went to an address where nobody lives any more. With the sanitizer, it says <code>heap-use-after-free</code> at once, with the line, and where that memory was given back.</p>
<p>In a review, look for these: a bare <code>new</code> or <code>delete</code>. A reference or an iterator that’s used after something was added. A <code>string_view</code> that’s being stored. A class with a destructor of its own, but without rules for copying. And <code>shared_ptr</code> where nobody can say who the owner is.</p>`,
ticket: { title: 'The damage disappears, but only in large fights', from: 'From a tester, with a video', text: '“Sometimes I hit an enemy and it loses nothing. Only when there’s a lot going on. With three enemies I can’t make it happen, with more than about 30 it’s now and then, always when new ones come in. No crash, nothing in the log.”',
 done: ['You can show it on your machine, in a test without graphics.', 'Hits always count.', 'The tests would notice it in other places as well.'],
 answer: `<p><b>“More than about 30, when new ones come in.”</b> That sounds like a container that’s growing. 32 is a usual size, and then everybody moves to a larger house.</p><p><b>Look for somebody who’s holding on to an address.</b> In the code for hits: <code>Enemy&amp; target = enemies[i];</code>. Then a splash of blood’s created, an arrow breaks, a <i>new enemy comes in</i>, <code>enemies.push_back(…)</code>. And then <code>target.hp -= damage;</code>. If the list was just full, that goes to the old house.</p><p><b>Show it:</b> a test with 32 enemies, where something’s added in the middle of a hit. With AddressSanitizer it stops at exactly this line. Without, it’s simply wrong, and only when the list grows at that very moment. That’s why nobody could repeat it.</p><p><b>What helps?</b></p><ul><li>Move the line up, and take away the hp first. Works, until somebody moves it back.</li><li><code>enemies.reserve(1000)</code>. Works, until there are 1,001.</li><li>Nobody’s added in the middle. New ones go onto a list, and join at the end of the step. That’s good, and the order of things becomes clearer, too.</li><li>Don’t keep addresses, but numbers: which place, and which generation. Then a dead one’s recognized as well.</li></ul><p>Take the third now and the fourth for everything that’s kept for longer than one step.</p><p><b>And everywhere else?</b> Run the whole test suite with the sanitizer once a night. It’s about half as fast, and that doesn’t matter at night.</p><p><b>To the tester:</b> “Your ‘more than 30’ was the solution. Without it, we’d still be looking.”</p>` }
});

AW('X2', {
words: [
 ['Data-oriented design, AoS, SoA', 1, 'What’s used together lies together.'],
 ['Alignment, padding', 2, 'Nothing, seven times.'],
 ['False sharing', 3, 'Two people and one notebook.'],
 ['Data race, atomic, mutex', 4, 'Three ways to count to 200,000.'],
 ['Thread pool, work queue', 5, 'Hire four, and give them a list.'],
 ['Floating point, associativity, determinism', 6, 'A different order, and a different sum.'],
 ['Loop interchange, cache locality', 7, 'Three loops, in any order.'],
 ['Work and span, critical path', 8, 'How much there is, and the longest chain.'],
 ['Memory ordering, reordering', 9, 'Both of them read zero.'],
 ['ThreadSanitizer', 10, 'Somebody who notices it even if it went well this time.'],
 ['Scaling curve, memory bandwidth', 11, 'Where it bends, and why.']],
real: `<p>“Can you make this faster?” In games, simulations, and everything with large tables, the answer’s often in how the data lies. I’ve tried out two classics here, compiled with <code>-O2</code>:</p>
<table class="tb"><tr><th>2 million things, move each a little</th><th>Time</th></tr>
<tr><td>everything about one thing together, 64 bytes each</td><td>9.1 ms</td></tr>
<tr><td>only the places and only the speeds, each in a row</td><td>0.63 ms</td></tr></table>
<table class="tb"><tr><th>Multiplying two tables, 600 by 600</th><th>Time</th></tr>
<tr><td>row, column, then along</td><td>117 ms</td></tr>
<tr><td>row, along, then column</td><td>74 ms</td></tr></table>
<p>The same additions, the same result. In the first one, it’s fourteen times as fast, because with each line that’s fetched, sixteen useful numbers come along instead of two. And because the compiler can then take several at once.</p>
<p>Should you lay everything out like that, then? No. If you mostly look at one customer with everything about him, the first way’s the right one. Look at what the hot loop really touches.</p>
<p>And before threads come into it, two rules that save weeks. Divide up the <i>data</i> and not the work, so each has his own piece and nobody needs a lock. And let all tests with threads run under ThreadSanitizer. “It went well a hundred times” means nothing with this kind of mistake.</p>`,
ticket: { title: 'The result’s different each time, by a tiny bit', from: 'From a customer in engineering', text: '“Since your version with several threads, I get a different number on each run. 0.48127193 and then 0.48127201. My reviewer asks me which one’s right. With the old version, it was always the same one!”',
 done: ['The same input gives the same result, no matter how many threads.', 'It’s still clearly faster than with one.', 'You can explain to him how exact it is.'],
 answer: `<p><b>First rule out the bad one.</b> Is it a race, so is something really getting lost? ThreadSanitizer says no. Good. Then it’s the other one.</p><p><b>With decimals, the order matters.</b> (a + b) + c isn’t always a + (b + c), since it’s rounded after each step. Before, it was always added from front to back. Now each thread adds up a piece, and the pieces are added in the order in which they’re finished. That’s different each time.</p><p><b>So which one’s right?</b> Neither, exactly, and both nearly. Tell him that honestly. The old one only looked more certain because it was always wrong in the same way.</p><p><b>But he still needs the same one each time.</b> He’s got to be able to check it, and you’ve got to be able to test it. So:</p><ul><li>Cut it into pieces of a <i>fixed</i> size, 4,096 for example, and not “number divided by threads”. Then the pieces are the same with 2 threads and with 16.</li><li>Each piece’s sum gets a fixed place.</li><li>At the end, one adds up the places from front to back.</li></ul><p>Who calculates which piece, and when, doesn’t matter any more. It costs next to nothing.</p><p><b>And more exact?</b> Within each piece, you can add with a correction, Kahan’s method, for instance. Then the order matters much less. It’s more calculating for this one loop. Ask him whether he needs the eighth digit.</p><p><b>The test:</b> 1, 2, 3, 7 and 16 threads, twenty times each. The <i>bytes</i> of the result have to be the same, not “nearly”.</p><p><b>In the release notes:</b> “Results now don’t depend on the number of threads. They can differ from 4.1 in the eighth digit.” To his reviewer, that’s the most important sentence.</p>` }
});
}
