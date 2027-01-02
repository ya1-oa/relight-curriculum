// At work: the first tools, the machine, and the mathematics and algorithms (S1 to S3, F1, F1b, F2a, F2, F2b, F3 to F5).
// Written from the sources named in READING_AUDIT.md, section 9. What is called measured was run here (CP-0071).
{
const c = t => `<pre>\n${t.trim().replace(/&(?!(amp|lt|gt);)/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')}\n</pre>`;
AW('S1', {
words: [
 ['Binary, hexadecimal', 6, 'Two digits, or sixteen. The second one’s the first one, written shorter.'],
 ['Overflow, wraparound', 5, 'The number got too large for its place, and starts again at zero.'],
 ['Character encoding, UTF-8', 8, 'Which bytes stand for which letter. Nearly everybody uses this one.'],
 ['Code point, grapheme', 9, 'One number in Unicode, and what a person would call one character. That’s not always the same.'],
 ['File signature, magic number, MIME type', 13, 'The first bytes give it away, whatever the name says.'],
 ['Binary search', 15, 'In the middle, and throw away half.'],
 ['O(log n), logarithmic', 16, 'Twice as much data, and one more step.'],
 ['Pseudocode', 17, 'First in words. In an interview it’s often the first thing that they want to see.'],
 ['Off-by-one error', 19, 'One too many or one too few. The fence.'],
 ['Decomposition, top-down design', 21, 'Pretend that the small parts are there already.'],
 ['Precondition, postcondition, contract', 22, 'What has to be true beforehand, and what’s true afterwards.']],
real: `<p>At work, you’ll hardly ever count bits. But once a week a file comes from somewhere, and something’s wrong with the letters in it. This table helps with nearly all of them:</p>
<table class="tb"><tr><th>You see</th><th>What’s happened</th></tr>
<tr><td><code>JosÃ©</code></td><td>It was UTF-8, and somebody read it as Windows-1252 or Latin-1.</td></tr>
<tr><td><code>Jos�</code></td><td>The other way round. The byte doesn’t fit, and it’s been replaced. Whatever was there is gone, so go back to the original.</td></tr>
<tr><td><code>Jos?</code></td><td>It was written into something that doesn’t have that letter. Gone, too.</td></tr>
<tr><td>“José” isn’t equal to “José”</td><td>One has é as one sign, and the other e plus an accent. Use <code>unicodedata.normalize('NFC', s)</code> on both.</td></tr>
<tr><td>The first column isn’t found</td><td>There are three invisible bytes in front, <code>ef bb bf</code>.</td></tr></table>
<p>How do you avoid it? There’s one rule, and it’s in Python’s own guide as the most important one. Turn bytes into text as soon as they come in. Work with text only. And turn it into bytes again at the very end. In each of the two places, say which encoding you mean:</p>
${c(`with open(path, encoding='utf-8') as f: ...
text = body.decode('utf-8')   # from the net
data = text.encode('utf-8')   # going out`)}
<p>If you don’t know what a file is, ask the file: <code>file export.csv</code>, and then <code>head -c 64 export.csv | hexdump -C</code>. That takes ten seconds. And don’t trust the ending when somebody uploads something. A program that’s called <code>photo.jpg</code> is still a program.</p>`,
ticket: { title: '“The column id doesn’t exist.” But it’s there!', from: 'From support, with a file attached', text: '“The customer’s import fails: <code>KeyError: \'id\'</code>. I’ve opened the file in Excel, and the first column is called id. If I copy everything into a new file, it works. Another customer’s file, which looks exactly the same, works too.”',
 done: ['This file goes through, and so does the other one.', 'You can show what the difference was.', 'There’s a test with such a file.'],
 answer: `<p><b>“Looks exactly the same” means: look at the bytes.</b> <code>head -c 16 customers.csv | hexdump -C</code>. It begins with <code>ef bb bf 69 64 2c</code>. The other one begins with <code>69 64 2c</code>. So there are three bytes too many in front.</p><p><b>What are they?</b> A mark that some programs put at the beginning, to say “this is UTF-8”. Excel does it if you choose “CSV UTF-8”. If you read the file as <code>utf-8</code>, the mark counts as a letter that you can’t see. So the first column’s called <code>'\\ufeffid'</code>, and <code>id</code> really doesn’t exist.</p><p><b>Ask for the evidence in the program, too:</b> <code>print(list(row)[0].encode())</code>, or <code>repr</code>. Never with a plain print. It looks right there, just like in Excel.</p><p><b>The repair is four characters long:</b> <code>open(path, encoding='utf-8-sig')</code>. It takes the mark away if there’s one, and if there isn’t, nothing happens. So both files work.</p><p><b>And the message?</b> <code>KeyError: 'id'</code> didn’t help anybody. Check the headings right at the beginning, and say: “The file needs a column ‘id’. I found: …”. And print them with <code>repr</code>. Then support would have seen it.</p><p><b>The test:</b> one with the mark, one without, and one in which a customer’s called José. Write the bytes into the test itself, <code>b'\\xef\\xbb\\xbfid,name\\n'</code>. If it’s in a file, some editor will tidy it away one day.</p>` }
});

AW('S2', {
words: [
 ['Compiled, interpreted', 2, 'Translated beforehand, or while it’s running.'],
 ['Stack trace, traceback, exception', 3, 'The red text. The last line says what, and the ones above it where.'],
 ['Static typing, type hints', 6, 'Somebody checks the kinds of things before it runs.'],
 ['Floating point, rounding error, Decimal', 8, 'Why 0.1 + 0.2 isn’t 0.3, and why money is counted in cents.'],
 ['Short-circuit evaluation', 10, 'If the first part decides it, nobody looks at the second.'],
 ['Input validation', 12, 'Ask until it’s good, or say what’s wrong with it.'],
 ['Side effect, pure function', 13, 'It changes something outside of itself. Or it only gives something back.'],
 ['Unit test, edge case', 15, 'A small program that checks a small piece. And the inputs at which things break.'],
 ['Mutable, aliasing, shallow copy', 16, 'Two names for one list. Change it here, and it’s changed there.'],
 ['stdin, stdout, stderr, exit code', 20, 'In, out, complaints, and the number at the end.'],
 ['Linter, formatter, code style', 21, 'Programs that tidy up, so that people don’t have to argue about it.']],
real: `<p>In every team, there’s a folder with small tools, and newcomers often get to write one in the first week. It’s a good chance to show how you work. This is the shape of a tool that others like to use. I’ve run it here:</p>
${c(`import argparse, csv, sys

def main(argv=None):
    p = argparse.ArgumentParser(
        prog='stock',
        description='Add up a stock list.')
    p.add_argument('file',
        help='CSV with item and count; '
             '- for standard input')
    a = p.parse_args(argv)
    try:
        f = sys.stdin if a.file == '-' else \\
            open(a.file, encoding='utf-8-sig',
                 newline='')
    except OSError as e:
        print(f"stock: can't read {a.file}: "
              f"{e.strerror}", file=sys.stderr)
        return 2
    bad, total = 0, {}
    for n, row in enumerate(csv.DictReader(f), 2):
        try:
            total[row['item']] = int(row['count']) \\
                + total.get(row['item'], 0)
        except ValueError:
            print(f"stock: line {n}: "
                  f"{row['count']!r} isn't a number",
                  file=sys.stderr)
            bad = 1
    for item, count in sorted(total.items()):
        print(item, count, sep='\\t')
    return bad

if __name__ == '__main__':
    sys.exit(main())`)}
<p>And what it says:</p>
${c(`$ stock list.csv
stock: line 3: 'x' isn't a number
lamp    5
$ echo $?
1`)}
<p>The result goes to one stream and the complaint to the other, so somebody can write <code>stock list.csv &gt; out</code> and still sees the complaint. The message says where and what. <code>--help</code> comes for free. And <code>main</code> takes its arguments as a list, so that a test can call it.</p>
<p>A few more things that people expect. If it deletes or changes something, let there be a <code>--dry-run</code> that only says what it would do. If it takes long, show that it’s still alive. And never take a password as an argument, since everybody on the machine can see it in the list of processes.</p>`,
ticket: { title: 'The nightly export was empty, and everything was green', from: 'From your colleague, Tuesday morning', text: '“The warehouse got an empty file last night. The pipeline says “success”. In the log, there’s one line, ‘Error: could not connect’. It’s our own script that makes the export. Why did nobody notice?”',
 done: ['If the export fails, the pipeline’s red, and nothing’s sent.', 'An empty file can’t go out, even if everything else says it’s fine.', 'The warehouse has last night’s file.'],
 answer: `<p><b>First the warehouse.</b> Run it again by hand, look into the file, and send it. They’re waiting.</p><p><b>Then look at the script.</b> You’ll find something like this: <code>except Exception as e: print("Error:", e)</code>. It catches everything, prints it, and goes on. At the end, it’s finished in the normal way, and hands back 0. And the pipeline only looks at that number. So for the pipeline, all was well.</p><p><b>Two lines:</b> print it to <code>sys.stderr</code>, and <code>return 1</code>. Or simply don’t catch it. An exception that nobody catches ends the program with 1 by itself, and there’s even a traceback. Catch only what you can really deal with.</p><p><b>Is that enough?</b> Not if it’s called like this: <code>export.py | gzip &gt; out.gz</code>. The shell then only looks at the last one, and gzip was perfectly happy with nothing. At the top of the shell script, there has to be <code>set -euo pipefail</code>.</p><p><b>And one more net.</b> Write to <code>out.tmp</code> first. Check it: are there at least, let’s say, half as many lines as yesterday? Only then rename it to <code>out.csv</code>. So there’s never half a file lying around, and no empty one goes out, for whatever reason.</p><p><b>The test:</b> take the database away and run it. What does <code>echo $?</code> say? Try that with every script that runs at night. You’ll find another one.</p>` }
});

AW('S3', {
words: [
 ['Breakpoint, step over, step into', 3, 'Stop here. One line on. And into the function.'],
 ['Call stack, stack frame', 4, 'Who called whom, and what each of them has in his hands.'],
 ['Compile, link, object file, symbol', 5, 'Translate each piece, and then put the pieces together.'],
 ['Undefined reference, linker error', 6, 'You promised that it exists. It was never found.'],
 ['Endianness, network byte order', 8, 'Which end comes first. On the net it’s the other one.'],
 ['Buffer overflow, out-of-bounds', 10, 'One house too far.'],
 ['Undefined behavior', 10, 'The language promises nothing at all. And it often looks as if it worked.'],
 ['AddressSanitizer, memory safety', 10, 'A guard at each fence, and languages in which that can’t happen.'],
 ['Null-terminated string', 11, 'A zero says where it ends. Who forgets it reads on.'],
 ['Encryption, key, brute force', 15, 'What’s secret is the key, and not how it works. And trying them all.'],
 ['Profiling, tracing', 18, 'Writing down what happens, so that you can ask about it afterwards.']],
real: `<p>Here’s a C program with a mistake that’s been made many thousand times. Do you see it?</p>
${c(`char *copy(const char *s) {
    char *p = malloc(strlen(s));
    strcpy(p, s);
    return p;
}`)}
<p>I called it with Ann, and then with Christopher. Both times it said hello, and ended with 0. So it works? I built it once more with the guard switched on, and called it with Ann:</p>
${c(`$ gcc -g -fsanitize=address,undefined \\
      names.c -o names && ./names Ann
ERROR: AddressSanitizer:
  heap-buffer-overflow
WRITE of size 4
  #1 in copy names.c:7
  #2 in main names.c:12
0 bytes after 3-byte region
allocated by thread T0 here:
  #1 in copy names.c:6`)}
<p>How do you read that? First the kind: somebody wrote past the end, on the heap. Then the place where it happened, line 7. Then how far past: 0 bytes after the end, so just one house too far. And then where the piece of memory came from, line 6. It was 3 bytes long, and “Ann” needs 4, because of the zero.</p>
<p>It makes the program about twice as slow, so it’s for your tests and not for your customers. In teams that write C or C++, all tests run like this once a day at least. It stops at the first mistake, and if it says that there’s one, there’s one.</p>
<p>And when it crashes at a customer’s? Then you get a file with the memory at that moment, a core dump. <code>gdb ./names core</code>, then <code>bt</code>, and you’ve got the stack. For that, you need the program exactly as it was given out, with its symbols. So keep those for each release.</p>`,
ticket: { title: 'It crashes at two customers out of a thousand', from: 'From the support team, with a stack trace', text: '“Since version 4.2, the program crashes for two customers when they open their address list. Not every time. We can’t make it happen here. The trace always ends in <code>free()</code>, but sometimes it’s the one in the address list, and sometimes the one in the fonts.”',
 done: ['You can make it happen on your machine, every time.', 'It’s repaired at the cause, and not in free().', 'The tests would have found it.'],
 answer: `<p><b>It crashes in <code>free</code>, and in different places.</b> That’s a sign. <code>free</code> is innocent. Somebody damaged the notes that the memory keeps about itself, long before, somewhere else. <code>free</code> is only the first who looks at them.</p><p><b>So don’t stare at the trace.</b> Ask what’s special about the two. What does their address list look like? You ask for permission, and you get one of them, with the names made unreadable but equally long. That’s important! If somebody replaces them all by “xxx”, the error’s gone.</p><p><b>Run it with AddressSanitizer.</b> It complains at once, and not in <code>free</code>, but in <code>format_label</code>: write, 0 bytes after a region of 64. The label has room for 64. One customer has a name with exactly 64 letters, and the zero at the end is number 65.</p><p><b>Why only since 4.2, and why not every time?</b> Before, there happened to be unused space behind it. What lies behind it depends on everything else that’s going on. That’s why you can’t conclude anything from “it runs here”.</p><p><b>Repair:</b> don’t make it 65, or else it’ll be somebody with 65 letters. Work out the length first, and ask for that much. Or use a function that knows how much room there is, <code>snprintf</code>, and look at what it gives back.</p><p><b>And the same mistake elsewhere?</b> Search for <code>strcpy</code> and <code>sprintf</code>. There’ll be thirty. And a test that tries each length from 0 to 200, with the guard switched on. It’d have found it in a second.</p>` }
});

AW('F1', {
words: [
 ['Shell, environment variable, PATH', 1, 'What reads your commands, and where it looks for them.'],
 ['Exit status, set -euo pipefail', 5, 'Zero is fine. And stop at the first one that isn’t.'],
 ['Pipe, redirection', 4, 'Out of one and into the next, or into a file.'],
 ['Content-addressable storage, SHA-1', 6, 'The name’s made from the contents.'],
 ['Commit, tree, blob, HEAD', 7, 'What Git’s made of.'],
 ['Merge, rebase, conflict', 9, 'Bringing two stories together, or telling yours again on top of theirs.'],
 ['Revert, reset, reflog', 10, 'Undo it publicly, undo it privately, and find it again.'],
 ['Regression, git bisect', 11, 'It used to work. And how to find out since when it doesn’t.'],
 ['Minimal reproduction', 12, 'The smallest input at which it still goes wrong.'],
 ['Profiler, hot path', 13, 'Where the time goes.'],
 ['Cache line, locality', 31, 'Memory comes in pieces. What’s used together should lie together.'],
 ['Two’s complement', 19, 'How a computer writes −1.']],
real: `<p>This is a working day in a team with Git. Most places do it more or less like this:</p>
${c(`git switch main && git pull
git switch -c fix/empty-address
# work, in small steps
git add -p              # piece by piece
git commit -m "Reject an empty address"
git fetch && git rebase origin/main
git push -u origin fix/empty-address
# open a pull request, wait for review
# and tests, merge, delete the branch`)}
<p>And these are the accidents, with the way out:</p>
<table class="tb"><tr><th>Oh no</th><th>Do this</th></tr>
<tr><td>Committed on main by mistake, not pushed</td><td><code>git branch fix</code>, then <code>git reset --hard origin/main</code>, then <code>git switch fix</code></td></tr>
<tr><td>Something bad is on main already</td><td><code>git revert &lt;hash&gt;</code>. Never rewrite what others have.</td></tr>
<tr><td>Reset, and the work’s gone</td><td><code>git reflog</code>, and <code>git branch saved &lt;hash&gt;</code></td></tr>
<tr><td>Rebase has turned into a mess</td><td><code>git rebase --abort</code></td></tr>
<tr><td>A password was committed</td><td>Change the password, first of all. Deleting the line doesn’t help, it’s in the history.</td></tr></table>
<p>What isn’t in there? Anything that was never committed. So commit often, and tidy up before you show it to others.</p>
<p>Shell scripts get reviewed as well. Put quotes around every variable, or else a name with a space in it becomes two. Look at this line, which has cost people their disks: <code>rm -rf $DIR/*</code>. What if <code>DIR</code> is empty? With <code>set -u</code> it stops at once. There’s a program, ShellCheck, that finds such things. And Google’s rule for scripts is: if it’s longer than a hundred lines, write it in a real language now, and not later.</p>`,
ticket: { title: 'The start page has become three times as slow. Since when?', from: 'From the team lead, Monday', text: '“In the release from four weeks ago, the start page took 200 milliseconds, and now it’s 650. There are 412 commits in between, from eleven people. Everybody says that it wasn’t him. Can you find out?”',
 done: ['You know which commit it was, and can show it with numbers.', 'You’ve talked to whoever wrote it, before everybody else hears about it.', 'The next time, somebody notices on the same day.'],
 answer: `<p><b>Don’t read 412 commits.</b> You know a good one and a bad one, so halve. 412 is less than 2⁹, so it’ll take about nine tries.</p><p><b>You need a program that says good or bad.</b> One that builds it, starts it, asks for the page thirty times, and takes the one in the middle. Draw the line clearly between the two, at 400 ms. A single measurement wobbles, and one wrong answer sends you into the wrong half without your noticing.</p>${c(`#!/bin/bash
# ~/slow.sh, outside of the repository
make build || exit 125   # can't say: skip it
ms=$(./measure-start-page)
(( ms < 400 ))           # 0 good, 1 bad`)}${c(`git bisect start HEAD v5.2
git bisect run ~/slow.sh
git bisect reset`)}<p><b>125 means “can’t be tested”.</b> There’s always some commit in between that doesn’t even build. And the script lies outside of the repository, since Git changes everything in there on each round.</p><p><b>I tried it here</b> with 200 commits, where number 137 was the bad one. It ran the script seven times and named it.</p><p><b>In our case:</b> “Show the number of unread messages in the header.” One query for each of the twelve menu items. That’s how it is mostly. Nobody’s done anything stupid. It was fast on his machine, with ten messages.</p><p><b>Go to him first.</b> “I’ve found out where it comes from, have a look. Do you want to fix it, or shall we do it together?” And in the channel: “Found it, repaired tomorrow.” The name isn’t needed there.</p><p><b>And from now on</b> the script runs on main every night, and draws a line. Nine tries are nice. Not needing them is nicer.</p>` }
});

AW('F1b', {
words: [
 ['Clock speed, critical path', 3, 'How often it ticks, and the longest way, which decides that.'],
 ['Finite state machine', 9, 'What has to be remembered, and what happens next.'],
 ['Latency, throughput', 11, 'How long one takes, and how many get done.'],
 ['Pipelining, data hazard', 14, 'Five at once, and one who needs what another isn’t finished with.'],
 ['Branch prediction, misprediction', 15, 'Guessing where it goes, and starting over if it was wrong.'],
 ['Virtual memory, TLB, page fault', 17, 'Addresses that don’t exist, a notepad with the last ones, and a page that isn’t there.'],
 ['Scheduling, deadline, starvation', 18, 'Who’s next, and somebody who never is.'],
 ['Semaphore, mutex, deadlock', 19, 'Waiting for your turn, and everybody waiting for each other.'],
 ['Cache coherence, MESI', 20, 'If there are two copies, who’s right?'],
 ['False sharing, contention', 21, 'Two who get in each other’s way without having anything to do with each other.'],
 ['Amdahl’s law, scalability', 22, 'What can’t be divided up decides in the end.'],
 ['Halting problem, undecidable', 23, 'Something that no program can ever do.']],
real: `<p>There are teams in which this is everyday life: games, databases, trading, video, machine learning. And anywhere else, somebody will ask you one day, “Why is the processor at 100 percent?” On Linux, you’d begin like this:</p>
${c(`top -H -p <pid>         # which thread?
perf stat -d -- ./program
perf record -g -- ./program && perf report
strace -c -p <pid>      # or is it waiting?`)}
<p><code>perf stat</code> reads the counters that are built into the processor. This is the example from its manual, where somebody’s building a program:</p>
${c(`229,570,665,834 cycles
313,163,853,778 instructions
                  # 1.36 insn per cycle
 69,704,684,856 branches
  2,078,861,393 branch-misses
                  # 2.98% of all branches
   83.4 seconds time elapsed
   74.7 seconds user
    8.7 seconds sys`)}
<p>What does that tell you? 74.7 and 8.7 make 83.4, so it was calculating the whole time, on one core, and not waiting for anything. 1.36 instructions in each tick is all right. If you see 0.3 there, it’s mostly waiting for memory. Then a cleverer algorithm doesn’t help as much as putting the data closer together. And if many guesses at branches go wrong, sorting the data beforehand can make it faster.</p>
<p>And if “user” and “sys” together are much less than what the clock on the wall says? Then it isn’t calculating at all. It’s waiting, for the disk, the network or a lock. Look there, and not at the processor.</p>`,
ticket: { title: 'Two threads, and it’s six times as slow', from: 'From a colleague, by chat', text: '“I’ve divided the counting between two threads. Each does half of it. I’ve put a lock around the counter, so it’s correct. But with one thread it takes 0.6 seconds, and with two it takes 4! Is the machine broken?”',
 done: ['With two threads it’s faster than with one.', 'The result’s still right.', 'Your colleague can explain it to the next one.'],
 answer: `<p><b>The machine’s fine.</b> I’ve written the same program in C and run it here, on two cores, with 40 million steps. One thread, 0.63 seconds. Two threads, 4.0. So it can be repeated, and that’s the most important thing.</p><p><b>What are the two doing?</b> The work is adding 1. That’s next to nothing. What’s around it is a lock, and it’s the same one for both. So only one can work at a time, always. Then it can’t be faster than with one thread, even in the best case.</p><p><b>And why’s it slower?</b> The lock lies in memory, and for each step it has to go from one core to the other, with the line that it’s on. And if it’s taken, the thread goes to sleep and has to be woken up by the system. Both cost a lot more than adding 1.</p><p><b>So don’t share.</b> Each thread counts in a variable of its own. At the end, and only once, each takes the lock and adds its sum to the total. Here, that took 0.011 seconds with one thread and about 0.006 with two. Nearly twice as fast, and the two versions are hundreds of times apart.</p><p><b>Some of that isn’t from the threads,</b> but because 40 million locks are gone. Say so. With your numbers, it’d be easy to boast.</p><p><b>What to remember:</b> if you divide something up, ask what they still have in common. A counter, a list, a log file, one connection to the database. That’s where they’ll all be standing in line. And if each has its own but the two lie side by side in memory, they can still get in each other’s way. Then put some space in between.</p>` }
});

AW('F2a', {
words: [
 ['Boolean logic, truth table', 2, 'True or false, and all cases one below the other.'],
 ['Implication, contrapositive', 4, 'If this, then that. And turned round correctly.'],
 ['De Morgan’s laws', 5, 'How to turn a condition over. And becomes or.'],
 ['SAT solver, constraint solving', 6, 'A program that looks whether all of it can be true at once.'],
 ['For all, there exists', 7, 'Everybody has one. Or there’s one for everybody.'],
 ['Counterexample', 8, 'One case is enough, and the promise is broken.'],
 ['Vacuous truth, empty collection', 9, 'All zero of them are fine.'],
 ['Set, relation, join', 11, 'Who belongs, and who belongs to whom.'],
 ['Pigeonhole principle, collision', 11, 'More pigeons than holes.'],
 ['Invariant, proof by contradiction', 14, 'What’s always true, and “suppose it weren’t”.'],
 ['Design doc, argument', 17, 'Writing it down so that somebody who wasn’t there is convinced.']],
real: `<p>In a company, logic is called “business rules”. They come in a sentence, and the sentence has holes. This is from a product manager:</p>
<p><i>“Free shipping for orders over 50 dollars or for members, but not for bulky goods, unless they’re members with a premium plan.”</i></p>
<p>Before you write an <code>if</code>, make a table, and send it back. There are four questions, so sixteen cases, but most of them fall together:</p>
<table class="tb"><tr><th>bulky</th><th>premium</th><th>member</th><th>over 50</th><th>free?</th></tr>
<tr><td>no</td><td>any</td><td>yes</td><td>any</td><td>yes</td></tr>
<tr><td>no</td><td>any</td><td>no</td><td>yes</td><td>yes</td></tr>
<tr><td>no</td><td>any</td><td>no</td><td>no</td><td>no</td></tr>
<tr><td>yes</td><td>yes</td><td>yes</td><td>any</td><td><b>yes, even under 50?</b></td></tr>
<tr><td>yes</td><td>no</td><td>any</td><td>any</td><td>no</td></tr>
<tr><td>any</td><td>yes</td><td>no</td><td>any</td><td><b>can that be?</b></td></tr></table>
<p>And: exactly 50 dollars? Before or after the discount? That’s four questions, and it’s taken you ten minutes. Without them, you’d have found out after the release. The table then becomes the test, row by row.</p>
<p>In the program it’s best to write it the way one would say it:</p>
${c(`if bulky:
    return member and premium
return member or total > 50`)}
<p>And these are the ones that reviewers look out for. Each of them has gone live somewhere:</p>
${c(`if role != 'admin' or role != 'owner':
    deny()          # always true!
if not (a and b):   # not: not a and not b
if user.age:        # 0 is false, too
if all(ok(x) for x in items):  # no items?`)}`,
ticket: { title: '48,000 dollars were paid, and nobody had approved it', from: 'From the head of finance, in person', text: '“An invoice over 48,000 dollars was paid out yesterday. Our rule is that every amount over 10,000 has to be approved by all the people responsible. In the system it says ‘fully approved’. By whom? The list is empty!”',
 done: ['Nothing’s paid any more if nobody has approved it.', 'You’ve looked for others like that in the past.', 'You can explain it to her in two sentences.'],
 answer: `<p><b>An empty list, and “fully approved”.</b> You’ve seen that before. In the program it says <code>if all(a.approved for a in approvers): pay()</code>. And <code>all</code> of nothing is true.</p><p><b>Why was the list empty?</b> The department was created last week, and nobody had been entered as responsible yet. So it isn’t an attack. But anybody who can create a department could have had anything paid.</p><p><b>Today:</b> stop payments above 10,000 until it’s repaired. She’ll agree to that at once.</p><p><b>The repair</b> is to write down what the rule means. “All of them” always meant “and there’s at least one”:</p>${c(`def may_pay(amount, approvers):
    if amount <= 10_000:
        return True
    if not approvers:
        raise NoApprovers(...)
    return all(a.approved for a in approvers)`)}<p>An error, and not just <code>False</code>. Otherwise the invoice hangs there for ever, and nobody knows why. And it’s better still if a department without anybody responsible can’t be created in the first place.</p><p><b>Look back:</b> all payments above 10,000 without a single approval. That’s one query. There are two more, both harmless, but she has to hear about it from you.</p><p><b>And then search for <code>all(</code></b> in the whole program, and for <code>every(</code> in the JavaScript. Ask at each of them: what if it’s empty? For “all tests passed” it’s the same: how many were there?</p><p><b>To her:</b> “The system asked whether anybody hadn’t approved yet. There was nobody in the list, so the answer was no. Now it asks as well whether there’s anybody in it at all.”</p>` }
});

AW('F2', {
words: [
 ['Vector, dot product, cosine similarity', 2, 'An arrow, and how much two of them point the same way.'],
 ['Linear regression, least squares', 4, 'The line that misses all of them a little.'],
 ['Matrix, linear transformation', 5, 'A machine that turns and stretches.'],
 ['Homogeneous coordinates, projection matrix', 7, 'The fourth number, so that it can move as well.'],
 ['Loop invariant, induction', 9, 'The first domino, and that each one knocks over the next.'],
 ['Safety, liveness', 13, 'Nothing bad happens. And something good does, at some point.'],
 ['Modular arithmetic', 14, 'Calculating on a clock.'],
 ['Public-key cryptography, RSA', 19, 'A lock that anybody can close.'],
 ['Birthday problem, collision probability', 22, 'Two with the same one, and much sooner than you’d think.'],
 ['Expected value, variance', 25, 'On average, and how much it wobbles.'],
 ['Sample size, confidence', 26, 'How many you have to ask. And it doesn’t depend on how many there are.'],
 ['Retry with exponential backoff', 24, 'Again, but wait longer each time.']],
real: `<p>“When’s the disk going to be full?” is a question that gets asked in every company. It’s the line from page 4. Ten days, measured each morning, in gigabytes:</p>
${c(`import numpy as np
day  = np.arange(10)
used = np.array([412, 415, 421, 424, 431,
                 433, 440, 446, 449, 455])
slope, start = np.polyfit(day, used, 1)
print(slope)                 # 4.85 a day
print((500 - start) / slope) # day 18.4`)}
<p>The last measurement’s from day 9, and the disk holds 500. So there are nine days left. And now don’t just send “nine days”. How sure are you? Is there something that happens once a month, such as the invoices? And nobody waits for 500, because many databases get into trouble long before. So write: “About a week if it goes on like this. I’ll enlarge it on Thursday, and then find out what’s growing.”</p>
<p>The other one that you’ll need again and again is about numbers that nobody should have twice:</p>
<table class="tb"><tr><th>Random code</th><th>How many there are</th><th>50,000 of them: a pair?</th></tr>
<tr><td>6 characters, A–Z and 0–9</td><td>2.2 billion</td><td>44 %</td></tr>
<tr><td>10 characters, 32 different ones</td><td>1.1 quadrillion</td><td>1 in 900,000</td></tr>
<tr><td>UUID, version 4</td><td>2¹²²</td><td>never mind</td></tr></table>
<p>The sum for it is short: n² divided by twice the number of codes. 50,000² is 2.5 billion. Divided by 4.35 billion, that’s 0.57, and from that you get 1 − e<sup>−0.57</sup> = 44 percent.</p>
<p>And the third one is for anybody who works with pictures, maps or games. The order of matrices. If a thing circles around the corner of the world and not around itself, somebody’s first moved it and then turned it.</p>`,
ticket: { title: 'Two customers have the same pickup code', from: 'From the shop on Main Street', text: '“Two people were standing here with the same code, K7Q2MX, and they’d ordered different things. That can’t be, can it? You said there were two billion of them!”',
 done: ['Two open orders can never have the same code.', 'You can say how many others there are right now.', 'The codes are still short enough to read out loud.'],
 answer: `<p><b>It can.</b> Two billion codes, and 50,000 orders so far. What matters isn’t whether somebody has <i>this</i> code, but whether <i>any</i> two have the same one. And there are more than a billion pairs. So 44 percent, nearly one in two. It was to be expected.</p><p><b>How many are there?</b> <code>SELECT code, count(*) FROM orders WHERE picked_up IS NULL GROUP BY code HAVING count(*) &gt; 1</code>. Just this one. Call both, one gets a new code.</p><p><b>Do you need longer ones, then?</b> People have to read them out at the counter. With ten characters they’ll get it wrong. So no. Let it happen, and notice it.</p>${c(`CREATE UNIQUE INDEX one_open_code
ON orders (code) WHERE picked_up IS NULL;`)}<p>Now the database refuses the second one. The program catches that and draws again, up to five times. How often will that be? At any moment, maybe 3,000 are open. So for each new order, the chance is 3,000 in two billion. It’ll hardly ever have to.</p><p><b>“But we check beforehand if it exists!”</b> Two can check at the same moment. Only the index is certain. You know that from the appointments.</p><p><b>And while you’re at it:</b> leave out 0 and O, 1, I and L. That makes 31 instead of 36, so 31⁶ = 890 million. Still plenty. And nobody at the counter has to ask “zero or O?” any more.</p><p><b>Is a code like that a secret, by the way?</b> If somebody can pick up a parcel with nothing but the code, he can try them out. So only five tries, and show the name as well. Then it’s fine.</p>` }
});

AW('F2b', {
words: [
 ['Simulation, Monte Carlo', 1, 'Let it happen ten thousand times, and count.'],
 ['Conditional probability', 3, 'How likely is it, now that you know this?'],
 ['False positive, base rate', 4, 'The alarm was wrong. And it usually is, if the thing is rare.'],
 ['Alert precision', 5, 'How many of the alarms were real.'],
 ['Simpson’s paradox, confounder', 6, 'In each part it’s like this, and all together it’s the other way round.'],
 ['Independence, correlated failure', 7, 'You may only multiply if they’ve got nothing to do with each other.'],
 ['Percentile, p99, SLA', 12, 'What the unlucky ones get.'],
 ['Queueing, utilization', 13, 'The fuller it is, the longer you wait. And at the end it goes up very steeply.'],
 ['Standard deviation, standard error', 14, 'How much it wobbles, and how much your average does.'],
 ['Capacity planning, headroom', 16, 'How many machines, and how much air above.'],
 ['p-hacking, multiple comparisons', 18, 'If you look often enough, you’ll find something.'],
 ['Confidence interval, statistical power', 19, 'From here to there, and would you have noticed it at all?']],
real: `<p>“We’ve changed the button, and 4 percent more people are buying!” Before the team celebrates, somebody has to work it out. In many companies, that’s the developer. The most important part happens <i>before</i> it starts:</p>
${c(`EXPERIMENT: SHORTER ORDER FORM
Measured     orders per visitor
Today        5.0 %
Interesting  if it's at least 5.5 %
Needed       16 * p * (1-p) / d^2
             = 16 * 0.05 * 0.95 / 0.005^2
             = 30,400 visitors EACH
We have      4,000 a day -> 16 days
Evaluated    once, on Jan 20
Also watched returns, complaints (they
             mustn't get worse)`)}
<p>The formula with the 16 is a rule of thumb, and it’s worth knowing by heart. Look at what’s in it: if you want to see a difference that’s half as large, you need <i>four times</i> as many people. That’s why small shops can’t test small things. Then do it because it’s sensible, and don’t pretend that you’ve measured it.</p>
<p>And why “once, on Jan 20”? Because everybody wants to look every morning, and stop as soon as it says “significant”. I tried out what that does. Two forms that are exactly the same, 10,000 visitors each, and 600 such experiments:</p>
<table class="tb"><tr><th>How it was done</th><th>“There’s a difference!”</th></tr>
<tr><td>looked once, at the end</td><td>6 %</td></tr>
<tr><td>looked 20 times, stopped at the first success</td><td>24 %</td></tr></table>
<p>There was no difference at all. And in one of four cases, the team would’ve celebrated. Looking is allowed. Stopping because of it isn’t, unless something’s broken.</p>`,
ticket: { title: 'The new version is worse everywhere, and better overall', from: 'From the product manager, Friday, 4 p.m.', text: '“The test’s finished, and B has won: 6.2 percent buy, and with A it’s only 5.1. I’d like to switch it on for everybody today. Your colleague says that B is worse on the phone <i>and</i> on the computer. One of you two must be miscounting!”',
 done: ['You know why both tables are right.', 'There’s a recommendation, in one sentence.', 'The next test can’t go wrong in the same way.'],
 answer: `<p><b>Nobody’s miscounted.</b> Put it side by side:</p><table class="tb"><tr><th></th><th>A</th><th>B</th></tr><tr><td>phone</td><td>280 of 7,000 = 4.0 %</td><td>108 of 3,000 = 3.6 %</td></tr><tr><td>computer</td><td>230 of 3,000 = 7.7 %</td><td>512 of 7,000 = 7.3 %</td></tr><tr><td>all</td><td>510 = 5.1 %</td><td>620 = 6.2 %</td></tr></table><p><b>Look at the numbers of people.</b> A had mostly phones, and B mostly computers. People on a computer buy more anyway. So B didn’t win because it’s better. It got the better customers.</p><p><b>And that mustn’t happen.</b> If a coin decides who gets what, it’s 50 to 50 on both. 7,000 to 3,000 isn’t chance, not even remotely. So something’s broken in the way they’re divided up. That’s the real discovery.</p><p><b>Look for it, day by day.</b> Here it was this: in the first week, somebody was careful and gave B to only a few. In that week there was an ad that brought in lots of people on their phones. In the second week, B was turned up for nearly everybody, and by then the ad was over. So A got the week with the phones, and B the one with the computers.</p><p><b>The recommendation:</b> “Please don’t switch it on. The two groups got different kinds of visitors, so the 6.2 doesn’t mean anything. If you compare like with like, B’s a little worse, if anything. We’ll start again on Monday, with half and half from the first day. It’ll take 16 days.” That’s no fun on a Friday at four. But it’s a lot cheaper than three months of fewer sales.</p><p><b>For the next one:</b> the first thing in every evaluation is whether the groups are as large as planned, in total and for each device. If not, nobody gets to see the other numbers. And nobody turns up the share of B in the middle of a test. If you want to begin carefully, do that first, and start counting afterwards.</p>` }
});

AW('F3', {
words: [
 ['Big O, time complexity, O(n²)', 2, 'How it grows if there’s more.'],
 ['Hidden cost, quadratic loop', 4, 'A loop that you can’t see, since it’s inside a word.'],
 ['Dynamic array, amortized', 5, 'When it’s full, take twice as much. So it hardly costs anything on average.'],
 ['Hash table, collision, load factor', 7, 'Work out where it is.'],
 ['Hashable, immutable key', 8, 'What may be a key, and why a list may not.'],
 ['Hash flooding, denial of service', 9, 'Somebody chooses the keys so that all of them land in one place.'],
 ['LRU cache, eviction', 10, 'Whoever wasn’t needed for the longest time has to go.'],
 ['Two pointers, sliding window', 12, 'Two fingers that only go forward.'],
 ['Merge intervals', 13, 'The meetings. You’ll be asked this one.'],
 ['Stable sort, O(n log n)', 14, 'Equal ones stay in order. And it can’t be done faster by comparing.'],
 ['Heap, priority queue, top k', 19, 'Who’s most urgent, and the hundred largest of a billion.'],
 ['Trade-off: time, space', 20, 'Faster, if you’ll give it more room.']],
real: `<p>In a review, nobody writes “this is O(n²)” to show off. They write it because next year there’ll be a hundred times as many customers. This is the line that’s found most often, in every language:</p>
${c(`known = [c.email for c in customers]
for row in rows:
    if row.email in known:    # a loop!
        ...`)}
<p>One word, <code>in</code>, and it goes through the whole list each time. With <code>known = {…}</code> in braces, it’s a set. I’ve measured both here:</p>
<table class="tb"><tr><th>Rows and customers</th><th>List</th><th>Set</th></tr>
<tr><td>1,000</td><td>0.003 s</td><td>0.00004 s</td></tr>
<tr><td>10,000</td><td>0.27 s</td><td>0.0003 s</td></tr>
<tr><td>20,000</td><td>1.04 s</td><td>0.0006 s</td></tr></table>
<p>Look at the first row. With 1,000, nobody can tell the difference, and that’s how many there are in your test data. That’s why it gets through. And from 10,000 to 20,000, it takes four times as long. If you see that somewhere, twice as much and four times as long, you know what you’re looking for before you’ve opened a single file.</p>
<p>Some more of this family:</p>
<table class="tb"><tr><th>It says</th><th>It means</th><th>Rather</th></tr>
<tr><td><code>queue.pop(0)</code></td><td>everybody moves up</td><td><code>collections.deque</code></td></tr>
<tr><td><code>text += line</code> in a loop</td><td>may copy everything each time</td><td><code>''.join(lines)</code></td></tr>
<tr><td><code>sorted(x)[:10]</code></td><td>sorts a million for ten</td><td><code>heapq.nsmallest(10, x)</code></td></tr>
<tr><td><code>[...list, item]</code> in <code>reduce</code></td><td>a new list each time</td><td><code>push</code></td></tr>
<tr><td>a query in a loop</td><td>a journey for each one</td><td>one query for all</td></tr></table>
<p>But if there are 12 things in there and there’ll never be more, leave it alone. Say in the review how many there can be. That’s a better comment than “use a set”.</p>`,
ticket: { title: 'The import runs for eleven minutes', from: 'From the largest new customer, via sales', text: '“They’ve got half a million addresses. The import runs for more than eleven minutes, and then the page says ‘timeout’. With our other customers it takes a second. Sales has promised them that it’ll work by Thursday.”',
 done: ['Half a million rows in less than ten seconds, measured.', 'The result’s the same as before, for the other customers as well.', 'There’s a test that would notice if it became quadratic again.'],
 answer: `<p><b>Don’t start with the server.</b> A larger machine would be perhaps twice as fast. Then it’d be six minutes.</p><p><b>Measure at three sizes,</b> with made-up data: 10,000, 20,000 and 40,000 rows. 0.27, 1.04, 4.2 seconds. Each time it’s four times as much for twice the rows. So there’s a loop in a loop, and for 500,000 that makes 0.27 × 50², 680 seconds. That’s the eleven minutes. Now you know that you’re looking at the right thing.</p><p><b>Let the profiler find the line.</b> <code>python -m cProfile -s tottime import.py 20000</code>. Nearly everything’s in <code>find_duplicate</code>: <code>if row.email in emails</code>, and <code>emails</code> is a list.</p><p><b>Before you change it, hold on to what it does.</b> Keep the old one, and let both run on a few thousand made-up rows, with duplicates, capital letters and empty addresses. The results have to be the same. And then something turns up: for a duplicate, the old one took the <i>first</i>. With a dictionary you’ll easily get the last. So use <code>setdefault</code>.</p><p><b>Afterwards:</b> 500,000 in the time that it takes to read them. What takes longest now is writing to the database, one by one. Do that in batches of 1,000. Measure again, and then stop.</p><p><b>And the page?</b> Even ten seconds are too long for a request. Take the file, answer at once with “We’re working on it”, and do it in the background. But that’s the second step. For Thursday, the first is enough.</p><p><b>The test</b> doesn’t compare seconds, or it’ll fail on a slow day. It counts: with twice the rows, there may be at most two and a half times as many comparisons.</p>` }
});

AW('F4', {
words: [
 ['Graph, directed, weighted', 1, 'Dots and lines, with arrows and numbers on them.'],
 ['BFS, shortest path', 2, 'Water. It’s everywhere first where there are fewest steps.'],
 ['DFS, backtracking', 3, 'The maze. In, until you’re stuck, and back.'],
 ['Topological sort, DAG, cycle detection', 4, 'An order in which everything comes after what it needs. Or a circle, and then there’s none.'],
 ['Dijkstra, relaxation', 7, 'Always go on from the nearest one.'],
 ['Minimum spanning tree', 11, 'The cheapest net that joins all of them.'],
 ['Union–find, connected components', 12, 'Do these two belong together?'],
 ['Binary search tree, balanced', 15, 'In order, and quick to find. As long as it doesn’t turn into a stick.'],
 ['Order statistics, leaderboard', 16, 'You’re number 48,211.'],
 ['Dynamic programming, memoization', 17, 'Work out each small thing once, and write it down.'],
 ['Longest common subsequence, diff', 19, 'What two versions have in common.'],
 ['NP-complete, heuristic', 24, 'Nobody knows a quick way. So take a good one instead of the best.']],
real: `<p>Nobody at work says, “I need a topological sort.” They say, “These forty things have to run at night, and some need the others.” Build systems, package managers, spreadsheets, data pipelines and database migrations are all this one. Python has it built in:</p>
${c(`from graphlib import TopologicalSorter

needs = {
  'load':   set(),
  'clean':  {'load'},
  'sales':  {'clean'},
  'stock':  {'clean'},
  'report': {'sales', 'stock'},
}
t = TopologicalSorter(needs)
t.prepare()
while t.is_active():
    ready = t.get_ready()
    print(ready)        # all at once
    t.done(*ready)`)}
${c(`('load',)
('clean',)
('sales', 'stock')
('report',)`)}
<p>You can see what may run side by side. And if somebody adds that <code>load</code> needs the <code>report</code>, then <code>prepare</code> says it at once, before anything has started:</p>
${c(`CycleError: ('nodes are in a cycle',
 ['load', 'clean', 'sales', 'report', 'load'])`)}
<p>It doesn’t only say that there’s a circle, but which one. Your own messages should do that, too.</p>
<p>In a database, it’s often a tree that’s in there: departments, comments and replies, parts of parts. For that, SQL has something that runs again and again until nothing new turns up. And the second condition is there so that it doesn’t run for ever if somebody’s his own boss’s boss:</p>
${c(`WITH RECURSIVE below AS (
  SELECT id, 1 AS depth
  FROM people WHERE id = 7
  UNION ALL
  SELECT p.id, b.depth + 1
  FROM people p JOIN below b
    ON p.boss_id = b.id
  WHERE b.depth < 20
)
SELECT id, depth FROM below;`)}`,
ticket: { title: 'The night isn’t long enough any more', from: 'From the head of data, Monday', text: '“Our forty jobs run one after the other, from midnight on. They used to be finished at five, and now it’s half past eight. The sales report should be there at seven. Can we get a faster machine?”',
 done: ['The report’s there before seven, and you can say how much time there is to spare.', 'Nobody runs before what it needs is finished.', 'You can say which job would have to become faster if it gets tight again.'],
 answer: `<p><b>Before you buy anything, draw it.</b> Forty boxes, and an arrow wherever one needs another. Half of the arrows aren’t written down anywhere. “That has to come afterwards, it was always like that.” Ask why. Often it isn’t true.</p><p><b>Then write the minutes on them.</b> All together it’s 510 minutes, since they run one after the other. But what’s the longest way through, from arrow to arrow? Let’s say load 40, clean 70, customers 55, sales 90, report 20. 275 minutes. It can’t be quicker than that, no matter how many machines you have. And it’d be finished at 4:35.</p><p><b>How many at once?</b> 510 divided by 275 is a bit less than two. So with two or three side by side, you’re nearly there. More hardly helps. So you don’t need a larger machine.</p><p><b>How do you work out the longest way?</b> In the order of the sort. For each job: the latest end among those it needs, plus its own time. That’s one line, and it’s dynamic programming. (The longest way is a hard problem in general. But without circles it’s easy.)</p><p><b>What can go wrong?</b> Jobs that secretly needed each other, and were always lucky with the order. So run it for a week next to the old one, and compare the results. And two that both write to the same table mustn’t run at the same time.</p><p><b>If one fails,</b> only those that need it have to wait, and the others go on. Before, everything stopped.</p><p><b>To the boss:</b> “Tomorrow it’ll be finished at about five, without a new machine. If it gets tight again, we’ve got to work on ‘sales’ or ‘clean’. All the others don’t matter.” That last sentence is worth more than the machine.</p>` }
});

AW('F5', {
words: [
 ['Greedy algorithm, exchange argument', 3, 'Always take what looks best. And a reason why that’s enough here.'],
 ['Interval scheduling', 1, 'The room and the meetings.'],
 ['Weighted scheduling', 4, 'As soon as they pay, it no longer works like that.'],
 ['Quickselect, median', 6, 'The one in the middle, without sorting everything.'],
 ['Randomized algorithm', 7, 'It throws coins, and that’s on purpose.'],
 ['Skip list', 8, 'The express line. There’s one in Redis.'],
 ['Max flow, min cut', 12, 'How much gets through, and the narrowest place.'],
 ['Bipartite matching, assignment', 13, 'Who gets which job.'],
 ['Linear programming, optimization solver', 15, 'Write down what’s allowed and what you’d like. Somebody else does the calculating.'],
 ['Approximation ratio', 18, 'At most so many times as bad as the best.'],
 ['Traveling salesman, vehicle routing', 19, 'The van.'],
 ['Heuristic, local search', 17, 'Good, quick, and without a promise.']],
real: `<p>Shifts, rooms, vans, machines, containers on servers: there’s money in this. And nearly nobody writes it himself. There are programs for it, called solvers, and you describe the problem to them. This is the whole thing for a van with 60 stops, with Google’s OR-Tools:</p>
${c(`from ortools.constraint_solver import (
    pywrapcp, routing_enums_pb2 as en)

m = pywrapcp.RoutingIndexManager(
    len(D), 1, 0)     # stops, vans, depot
r = pywrapcp.RoutingModel(m)
cost = r.RegisterTransitCallback(
    lambda i, j: D[m.IndexToNode(i)]
                  [m.IndexToNode(j)])
r.SetArcCostEvaluatorOfAllVehicles(cost)

s = pywrapcp.DefaultRoutingSearchParameters()
s.first_solution_strategy = (
    en.FirstSolutionStrategy
      .PATH_CHEAPEST_ARC)
s.local_search_metaheuristic = (
    en.LocalSearchMetaheuristic
      .GUIDED_LOCAL_SEARCH)
s.time_limit.seconds = 5
plan = r.SolveWithParameters(s)`)}
<p>I ran it with 60 stops chosen at random. “Always to the nearest one” made a round of 7,312. After five seconds, the solver had one of 5,807. That’s a fifth less driving, every day.</p>
<p>Look at the last settings. It makes a first round that’s so-so, and then it changes it again and again, until the time’s up. And it never says, “This is the best.” So always give it a time limit, or it won’t stop. And always have a simple method beside it. Then you know what it’s worth, and if it fails one morning, the vans still get out.</p>
<p>And the difficult part isn’t the calculating. It’s what nobody told you. Street 14 can’t be reached with the large van. Ms. Ortega wants to be home at four. The bakery only takes things before six. If you leave that out, the plan’s perfect, and the drivers throw it away.</p>`,
ticket: { title: 'The drivers don’t use the plan', from: 'From the head of logistics', text: '“We paid for that route planner, and it saves 18 percent on paper. But after three weeks, the drivers are driving as they always did. I think they just don’t like computers. Can you make it mandatory?”',
 done: ['You know why they don’t use it, from themselves.', 'The plan’s used on most days, and you measure that.', 'You know what it really saves, and not on paper.'],
 answer: `<p><b>Don’t make it mandatory. Ride along.</b> One morning in the van, with coffee, and you’ll know more than after a week at your desk.</p><p><b>What you’ll hear:</b> “It sends me to the school at 7:45. You can’t get through there, with all the parents.” “The distances are right, but it doesn’t know that you have to carry things up to the fourth floor at Miller’s.” “Yesterday it changed everything because <i>one</i> customer was added. I know my round. Now I’m looking for doors again.” That’s not dislike. Those are requirements!</p><p><b>Write them down in two lists.</b> What mustn’t happen: too much in the van, outside of the opening hours, more than eight hours. And what costs something, but can happen: a different driver than usual, a left turn on Main Street, a round that looks quite different from yesterday’s. The first ones are limits. The second ones get a price, in minutes.</p><p><b>The price for changing</b> is the most important one. “Each stop that changes vans costs five minutes.” Then it only changes something if it’s worth it. It’ll save 13 percent instead of 18. But 13 percent of something that’s used is more than 18 percent of nothing.</p><p><b>And let them change it.</b> They can move a stop, and the program works out what that costs, and doesn’t argue. What’s moved again and again is the next requirement.</p><p><b>Measure what’s real:</b> kilometers and hours from the vans, two weeks before and two weeks after, and how many of the stops were driven as planned. Start with two drivers who feel like it. If it’s good, the others will ask by themselves.</p><p><b>To the head of logistics:</b> “They’ve got good reasons, here are seven of them. Four are in by Friday.”</p>` }
});
}
