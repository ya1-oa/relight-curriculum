// Links, small programs, interview practice and projects for modules that are written elsewhere. Each entry names the
// beginning of a heading; its text goes to the end of that section. A heading that isn't found is an error (tools/terms.mjs
// and the page both load this file), so a renamed section can't lose its links without notice.
{
const R = window.RES;
const more = t => `<p class="more">More: ${t}</p>`, a = (u, t) => `<a href="${u}">${t}</a>`;
const run = (ask, code) => `<pre class="run" data-ask="${ask}">${code}</pre>`;
const ask = (q, strong, next) => `<details class="ask"><summary>“${q}”</summary><p><b>A strong answer.</b> ${strong}</p>${next ? `<p><b>What they may ask next.</b> ${next}</p>` : ''}</details>`;
const talk = (...k) => `<h3>Explain it to an interviewer</h3><p>Say the answer aloud before you open it: how it works, an example with numbers, what it costs, and when it fails.</p>${k.join('')}`;
const OCW = 'https://ocw.mit.edu/courses/6-004-computation-structures-spring-2017/pages/c', WIKI = 'https://en.wikipedia.org/wiki/', MISSING = 'https://missing.csail.mit.edu/2026/', BOOK = 'https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-spring-2015/resources/mit6_042js15_textbook/', LA = 'https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/video_galleries/video-lectures/';

function add(id, sections, beforeLab, ex = []) {
  let L = R[id].lesson;
  for (const [head, html] of Object.entries(sections)) {
    const i = L.indexOf('<h3>' + head); if (i < 0) throw new Error(`${id} has no section “${head}”`);
    const j = L.indexOf('<h3>', i + 4); L = j < 0 ? L + html : L.slice(0, j) + html + '\n' + L.slice(j);
  }
  if (beforeLab) { const j = L.lastIndexOf('<h3>'); L = L.slice(0, j) + beforeLab + '\n' + L.slice(j); }
  R[id].lesson = L; R[id].ex.push(...ex);
}

add('D0', { 'The 45 minutes': `<p>If the test shows that much is rusty, that is a useful result and not a bad one. Go on with <a href="#res-S1">S1</a>, <a href="#res-S2">S2</a> and <a href="#res-S3">S3</a>, which start from the beginning. If you can already do their problem sets and explain their questions aloud, go straight to <a href="#res-F1">F1</a>.</p>` });

add('F1', {
  '1. What a shell does': more(`${a('https://explainshell.com/', 'explainshell')} takes any command apart and explains each piece. ${a('https://www.shellcheck.net/', 'ShellCheck')} finds mistakes in scripts. The lecture behind this section is ${a(MISSING + 'course-shell/', 'Missing Semester, the shell')}.`),
  '2. Streams': run('In a terminal you would see both lines. Which one would a pipe pass on?', `
import sys
print('a result')
print('a warning', file=sys.stderr)
`) + more(`${a('https://docs.python.org/3/tutorial/inputoutput.html', 'input and output in Python')}, and ${a('https://clig.dev/#the-basics', 'what a well-behaved tool does with its streams')}.`),
  '3. How Git stores': `<p>The central idea fits into a few lines: store a content under a key that is calculated from the content. This isn’t Git’s format, only its idea.</p>` + run('How many entries are in the store?', `
import hashlib

store = {}

def put(content):
    key = hashlib.sha256(content.encode()).hexdigest()[:8]
    store[key] = content
    return key

print(put('hello'))
print(put('hello!'))
print(put('hello'))
print(len(store))
`) + `<p>The same content always gets the same key, so it is stored once. A different content gets a different key, so nothing can be changed without being noticed.</p>` + more(`${a('https://git-scm.com/book/en/v2/Git-Internals-Git-Objects', 'Git’s objects')}, in the official book, with commands to look at your own. ${a(MISSING + 'version-control/', 'The Missing Semester lecture')}.`),
  '4. Merging': more(`${a('https://learngitbranching.js.org/', 'Learn Git Branching')} is a game in the browser, and the quickest way to understand merge and rebase. In the book: ${a('https://git-scm.com/book/en/v2/Git-Branching-Basic-Branching-and-Merging', 'merging')} and ${a('https://git-scm.com/book/en/v2/Git-Branching-Rebasing', 'rebasing')}.`),
  '5. Finding faults': run('Which function takes most of the time?', `
import cProfile

def slow(n):
    text = ''
    for i in range(n):
        text = text + str(i)
        text.count('9')
    return len(text)

def quick(n):
    return sum(len(str(i)) for i in range(n))

def both():
    print(slow(3000) == quick(3000))

cProfile.run('both()', sort='tottime')
`) + `<p>Read the column <code>tottime</code>: time spent in the function itself. Here most of it is in <code>count</code>, a function that <code>slow</code> calls 3,000 times and whose result nobody uses. The result often isn’t the part that you suspected.</p>` + more(`${a('https://git-scm.com/docs/git-bisect', 'git bisect')}, ${a('https://docs.python.org/3/library/profile.html', 'Python’s profiler')} and ${a(MISSING + 'debugging-profiling/', 'the lecture on debugging and profiling')}.`),
  '8. Codes': run('Which of the two texts becomes shorter?', `
import zlib, random

text = b'the cat and the dog. ' * 50
noise = random.Random(1).randbytes(len(text))
print(len(text), len(zlib.compress(text)))
print(len(noise), len(zlib.compress(noise)))
`) + `<p>Random bytes have nothing that repeats, so no code makes them shorter. The result even grows a little.</p>` + more(`${a(WIKI + 'Huffman_coding', 'Huffman’s code')}, and ${a(OCW + '1/', 'lecture 1 of 6.004')} with slides and exercises.`),
  '9. Noticing': run('One bit is changed. How different are the two numbers?', `
import zlib

a = bytearray(b'pay 100 dollars')
print(hex(zlib.crc32(a)))
a[4] = a[4] ^ 1      # change one bit
print(a, hex(zlib.crc32(a)))
`) + more(`${a(WIKI + 'Hamming_code', 'Hamming’s code')} repairs an error and doesn’t only notice it.`),
  '10. Negative': run('What do the same two bytes mean in each reading?', `
data = bytes([255, 254])
print(int.from_bytes(data, 'big'))
print(int.from_bytes(data, 'big', signed=True))
print(int.from_bytes(data, 'little', signed=True))
`) + more(`${a(WIKI + 'Two%27s_complement', 'two’s complement')}.`),
  '12. A circuit': more(`${a('https://www.nand2tetris.org/', 'Nand to Tetris')} builds a whole computer from one kind of gate, in a free simulator. ${a('https://www.nand2tetris.org/project02', 'Its project 2')} is the adder of this section.`),
  '14. A processor': more(`${a(OCW + '9/', 'lecture 9 of 6.004')} is the instruction set. ${a('https://cpulator.01xz.net/', 'CPUlator')} runs programs for real processors in the browser and shows every register.`),
  '15. A program': more(`write a loop in C in ${a('https://godbolt.org/', 'Compiler Explorer')} and find its branch instruction.`),
  '16. Calling': run('What does the message say, and what is used up?', `
def down(n):
    if n == 0:
        return 0
    return 1 + down(n - 1)

print(down(100))
print(down(100000))
`) + `<p>Each call that hasn’t finished keeps its place on the stack. 100,000 of them are too many, although each is tiny. A loop needs one place only.</p>` + more(`${a(OCW + '12/', 'lecture 12 of 6.004, procedures and stacks')}.`),
  '17. Caches': `<p>You can measure this on your own computer. The program adds up the same 67 million numbers twice, first row by row and then column by column:</p><pre>#include &lt;stdio.h>
#include &lt;stdlib.h>
#include &lt;time.h>

#define N 8192
static int a[N][N];

static double now(void) {
  struct timespec t;
  clock_gettime(CLOCK_MONOTONIC, &amp;t);
  return t.tv_sec + t.tv_nsec / 1e9;
}

int main(void) {
  for (int i = 0; i &lt; N; i++)
    for (int j = 0; j &lt; N; j++)
      a[i][j] = (i + j) % 7;

  double t = now();
  long rows = 0;
  for (int i = 0; i &lt; N; i++)
    for (int j = 0; j &lt; N; j++)
      rows += a[i][j];
  printf("rows  %.3f s  %ld\\n", now() - t, rows);

  t = now();
  long cols = 0;
  for (int j = 0; j &lt; N; j++)
    for (int i = 0; i &lt; N; i++)
      cols += a[i][j];
  printf("columns %.3f s  %ld\\n", now() - t, cols);
  return 0;
}</pre><p>Build it with <code>gcc -O1 cache.c -o cache</code>. On the machine where this text was tested, the rows took 0.04 seconds and the columns 0.7. The sums are equal, and so is the number of additions. Row by row, the next number is already in the cache, because it came with its neighbour. Column by column, nearly every step has to wait for the memory.</p>` + more(`${a(OCW + '14/', 'lecture 14 of 6.004, caches')}. ${a('https://lwn.net/Articles/250967/', 'What every programmer should know about memory')} is long, and goes to the bottom of it.`)
}, talk(
  ask('What happens when you type a command and press Enter?', 'The shell divides the line into words, replaces variables and patterns, and sets up redirects and pipes. It looks for the program in the directories of PATH, starts a new process, and lets the program run in it. Then it waits and stores the exit status. In a pipe all programs run at the same time, and each reads what the one before it writes.', 'Why must <code>cd</code> be a part of the shell? (A process can only change its own directory.)'),
  ask('What is a commit?', 'A snapshot of all files, and not a list of changes. The commit holds the id of a directory tree, the ids of its parents, the author, the time and the message. Its own id is a hash of all this. So a commit can’t be changed: a change gives another commit. A branch is only a name that points to one commit.', 'Merge or rebase? (A merge keeps both histories and adds a commit with two parents. A rebase makes new commits, so it shouldn’t be done with commits that others already use.)'),
  ask('How does a computer store −5?', 'In 8 bits as 11111011, which is 256 − 5 = 251 read without a sign. Because of that, one adder works for positive and negative numbers. The range is −128 to 127, so it has one negative number more. In C, −(−128) doesn’t fit into a signed byte.', 'What is 127 + 1? (−128, if the hardware simply goes on counting.)'),
  ask('Why can two programs with the same number of steps differ by a factor of 20?', 'Because of where the data is. A value in the cache closest to the processor takes about a nanosecond, and one in the main memory about a hundred times as long. Memory comes in lines of 64 bytes, so going through an array in order uses everything that was fetched. Jumping around throws most of it away. I measured this with a table: by rows and by columns.', 'When would you choose a linked list anyway? How would you store records if a query needs only one field of each?'),
  ask('A program became slow last month. How do you find the reason?', 'First I make the problem measurable: one command and one number. Then I look for the change with bisect. 1,000 commits take about 10 tests. If it isn’t the code, I compare the data and the environment. When I know the version, a profiler shows where the time goes. I change one thing, and measure again.', 'What if the measurement is noisy? (Repeat it, compare distributions, and decide on the limit before looking.)')
), [
 { id: 'F1-12', title: 'For your GitHub: how fast is memory?', task: 'Measure how the time for one access to memory grows with the amount of data, draw it, and explain each step of the curve.', teach: `<p>Start with the program from section 17. Then write a second one. It goes through an array of n bytes again and again, for n = 4 KB, 8 KB, 16 KB and so on up to 256 MB, and divides the time by the number of accesses.</p><p>In a simple loop the processor guesses what you need next and fetches it early. To prevent that, let each element hold the number of the next one, in a random order that visits all of them. Then nobody can guess.</p><p>Draw the size on the horizontal axis (doubling at each mark) and the nanoseconds per access on the vertical one. You should see flat parts and rises. Compare the positions of the rises with the sizes of your caches: <code>lscpu</code> on Linux, <code>sysctl -a | grep cachesize</code> on a Mac.</p><p>The README has the curve, your machine, the command to repeat it, and one paragraph for each rise.</p>`, done: ['The program is in C, C++ or Rust, and somebody else can build it with one command.', 'Each size was measured several times, and the README says how the runs were combined.', 'The curve shows at least two rises, and you explain them with the sizes of your own caches.', 'You wrote down one thing that you can’t explain yet.'], hints: ['If the time is zero, the compiler has removed your loop. Use the result, for example by printing it.', 'A random order that visits all: shuffle the numbers 0 to n − 1, and link each to the one after it.', 'Use steps of 64 bytes, so that each access needs another line.'] }
]);

add('F1b', {
  'Gates take time': more(`${a('https://www.nand2tetris.org/project01', 'project 1 of Nand to Tetris')} builds the basic gates.`),
  'Remembering a bit': more(`${a(OCW + '5/', 'lecture 5 of 6.004')}.`),
  'The Beta as a pipeline': more(`${a(OCW + '15/', 'lecture 15 of 6.004')}, with animated slides of each hazard.`),
  'Memory for more': more(`${a(OCW + '16/', 'lecture 16 of 6.004, virtual memory')}. In this course <a href="#res-P2">P2</a> goes on with a real operating system.`),
  'Working together': more(`${a(OCW + '19/', 'lecture 19 of 6.004, semaphores and deadlock')}.`),
  'Several caches': more(`${a(OCW + '21/', 'lecture 21 of 6.004')}, and ${a(WIKI + 'MESI_protocol', 'the MESI protocol')} with all its steps.`),
  'What no program': more(`${a(WIKI + 'Halting_problem', 'the halting problem')}.`)
}, talk(
  ask('What is a deadlock, and how do you prevent it?', 'Two or more threads wait for each other in a circle, for example A holds lock 1 and wants 2, and B holds 2 and wants 1. It needs four things at once: exclusive use, holding while waiting, no taking away, and a circle. It is enough to break one. The usual way is a fixed order: everybody takes lock 1 before lock 2. A time limit helps you notice it, but then you have to undo half-finished work.', 'How do you find one in a running system? What does a database do? (It looks for circles and stops one transaction.)'),
  ask('Why doesn’t twice the number of cores make a program twice as fast?', 'Some part can’t be divided. If that is 10%, no number of cores gives more than a factor of 10. And the cores disturb each other: they wait for locks, and lines of memory that several write to move between their caches. So I measure with 1, 2, 4 and 8 threads and look at where the curve bends.', 'What is false sharing? (Two variables that have nothing to do with each other lie in the same cache line.)'),
  ask('What does virtual memory do for us?', 'Every program sees its own addresses, and a table maps them to the real memory in pages of, for example, 4 KB. So programs can’t reach each other’s memory, memory doesn’t have to lie in one piece, and pages that aren’t in use can go to the disk. It costs a lookup for each access, which is why the processor keeps the latest ones in a small cache, the TLB.', 'What happens step by step when a page isn’t there?')
));

add('F2a', {
  'And, or, if': run('In how many of the four rows is it False?', `
def implies(p, q):
    return (not p) or q

for p in [True, False]:
    for q in [True, False]:
        print(p, q, implies(p, q))
`) + more(`${a('https://www.truthtablegenerator.com/', 'a generator for truth tables')}, to check your own.`),
  'Conditions in code': `<p>Four rows are quickly tried, so let the computer compare two conditions for all cases:</p>` + run('Are the two conditions the same?', `
from itertools import product

def before(admin, owner, locked):
    return not (locked or not (admin or owner))

def after(admin, owner, locked):
    return not locked and (admin or owner)

for case in product([True, False], repeat=3):
    if before(*case) != after(*case):
        print('different for', case)
        break
else:
    print('the same in all 8 cases')
`) + `<p>Change something in <code>after</code> and run it again. For n conditions there are 2ⁿ cases, so this works well up to about 20.</p>` + more(`${a(WIKI + 'De_Morgan%27s_laws', 'De Morgan’s laws')}.`),
  'For all': run('What do all and any say about an empty list?', `
print(all(n > 0 for n in []))
print(any(n > 0 for n in []))

tests = []
print('all tests passed:', all(tests))
`) + `<p>“All tests passed” is true if there are no tests. A build that finds no test files because of a wrong path is green. So also check that the number isn’t zero.</p>`,
  'Five shapes': more(`${a(BOOK, 'the textbook of 6.042J')}, free as a PDF. Chapters 1 and 2 have more examples for each shape.`),
  'Write it for': more(`the book’s own advice is in section 1.9 of ${a(BOOK, 'the same PDF')}.`)
}, talk(
  ask('Simplify this condition: not (a and not b) or b', 'By De Morgan, not (a and not b) is (not a) or b. With “or b” added, nothing changes. So it is (not a) or b, which says: if a then b. I would check it with the four rows of the truth table. In code I would perhaps keep the longer form if it says better what is meant, and give it a name.', 'What changes if evaluating b has a side effect or can raise an error?'),
  ask('How can you be sure that this function is right for all inputs?', 'Tests show it for the inputs that I tried. For all inputs I need a reason: divide into cases that cover everything, or use induction for a loop. In between there are good tools: a test that tries thousands of random inputs against a simple slow version, or a check of all cases if there are few. I would say which of these I have done.', 'Name a function that you would prove, and one that you would only test.'),
  ask('A requirement says: every project has an administrator. Is that enough?', 'It could mean that each project has at least one, perhaps different, or that one person is the administrator of all. The order of “for each” and “there is” makes the difference. I would write: for each project there is at least one active user with the role admin. Then I ask what happens when the last one is deleted, because that is where the rule breaks.', 'Where would you enforce it: in the interface, the service or the database?')
), [
 { id: 'F2a-6', title: 'For your GitHub: samecond, which compares two conditions', task: 'Build a tool that takes two conditions, and either says that they mean the same or shows a case in which they differ.', teach: `<pre>
$ python3 samecond.py \\
  "not (a and b)" "not a and not b"
different: a=False b=True
  first:  True
  second: False
</pre><p>People change conditions while tidying up code, and a mistake there is hard to see. This tool finds it.</p><p>Python’s module <code>ast</code> turns the text into a tree. Allow only names, <code>and</code>, <code>or</code>, <code>not</code>, <code>True</code> and <code>False</code>, and refuse everything else with a clear message. Don’t use <code>eval</code> on text that somebody gives you: it can run any program. The functions from part 1 of prooflab do the rest. For more than 20 names, trying all cases takes too long. Your solver from part 1 does better.</p>` + more(`${a('https://docs.python.org/3/library/ast.html', 'the ast module')}.`), done: ['It is right for at least ten pairs, half of them equal, and these are your tests.', 'Input such as __import__("os") is refused, and a test shows it.', 'You used it on a condition from a real project, and the README shows that example.', 'You can explain what happens for 30 names.'], hints: ['A tree has five kinds of nodes. Write one short function that calls itself for the parts.', 'Two conditions are the same exactly if “first differs from second” can’t be satisfied.'] }
]);

add('F2', {
  '1. Vectors': more(`${a('https://www.3blue1brown.com/topics/linear-algebra', '3Blue1Brown’s Essence of Linear Algebra')} shows vectors and matrices as moving pictures. It is the best addition to this half of the module.`),
  '2. Projection': more(`${a('https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/resources/lecture-15-projections-onto-subspaces/', 'lecture 15 of 18.06')}, on which this section is based.`),
  '3. Matrices': more(`${a(LA, 'all lectures of 18.06')}, by Gilbert Strang.`),
  '6. Induction': more(`chapter 5 of ${a(BOOK, 'the 6.042J textbook')}, free as a PDF.`),
  '7. Proving': `<p>You can let the computer watch over an invariant while the loop runs. It doesn’t prove anything, but it finds a wrong invariant quickly:</p>` + run('Is the statement in assert true before each round, or after it?', `
def sum_to(n):
    total, i = 0, 0
    while i < n:
        assert total == i * (i + 1) // 2
        i = i + 1
        total = total + i
    assert total == i * (i + 1) // 2
    return total

print(sum_to(100))
`) + `<p>Swap the two lines inside the loop and look at which assert fails. Then try to explain it with the invariant.</p>` + more(`${a(WIKI + 'Loop_invariant', 'loop invariants')}, with more examples.`),
  '8. Remainders': run('It is 10 o’clock. What time is it in 100 hours, and what was it 100 hours ago?', `
print((10 + 100) % 24)
print((10 - 100) % 24)

# divide keys among 4 servers
for key in [17, 18, 19, 1017]:
    print(key, 'goes to server', key % 4)
`) + `<p>In Python the remainder has the sign of the divisor, so the second line is 6. In C and JavaScript <code>-90 % 24</code> is −18. A program that is translated from one language to the other breaks there.</p>`,
  '9. The greatest': more(`${a(WIKI + 'Extended_Euclidean_algorithm', 'the extended Euclidean algorithm')}, which the course calls the Pulverizer.`),
  '10. Dividing': run('Which number times 5 leaves the remainder 1 when divided by 26?', `
x = pow(5, -1, 26)
print(x, 5 * x % 26)

try:
    print(pow(4, -1, 26))
except ValueError as e:
    print('4 has none:', e)
`) + `<p>Use this to check your own function in the lab.</p>`,
  '11. RSA': more(`${a('https://cryptopals.com/', 'the Cryptopals challenges')}: you build ciphers and then break them, on your own machine. It is the best way to learn why nobody should write their own for real use.`)
}, talk(
  ask('How do you know that this loop ends, and that its result is right?', 'For the result I look for an invariant: a statement that is true before the loop and stays true in each round. At the end it says, together with the condition that stopped the loop, what I want. For the end I look for a number that gets smaller in each round and can’t fall below zero. In binary search, the invariant is “if the item exists, it is between low and high”, and high − low gets smaller.', 'What happens if you write low = mid in place of mid + 1? (With two items left, nothing changes any more, and it never ends.)'),
  ask('How does public-key encryption work, roughly?', 'Everybody has two keys. What is locked with the public one can be opened only with the private one. RSA uses the remainder of large powers. Locking and opening are quick, and to find the private key from the public one, you would have to divide a number of hundreds of digits into its two primes. It is slow, so in practice it only sets up a common key for a quick cipher. And it doesn’t tell you whose key it is. That is what certificates are for.', 'What does a signature prove? What would you use today? (A tested library, with its recommended settings, and never your own RSA.)'),
  ask('How does a search by meaning work, with embeddings?', 'A model turns each text into a vector of, for example, 1,000 numbers, so that texts with a similar meaning point in similar directions. The query becomes a vector too. The score is the cosine of the angle: the dot product divided by both lengths. For a few thousand texts I compare with all of them. For millions I use an index that finds nearly always the nearest ones, and measure how many it misses.', 'Why the angle and not the distance? How do you know that the results are good? In this course: <a href="#res-A1">A1</a> and the modules after it.'),
  ask('You have 4 servers and choose one with key % 4. Now you add a fifth. What happens?', 'With % 5 most keys move. A key stays only if both remainders are equal, which is the case for 1 in 5. So 80% of a cache would be useless at once. Consistent hashing moves only about a fifth: servers and keys are placed on a circle, and each key belongs to the next server.', 'What if one key is asked for much more often than all others?')
), [
 { id: 'F2-10', title: 'For your GitHub: nearest, a small search engine', task: 'Build a tool that finds the most similar texts in a folder for a query, with the vectors of this module and without any library.', teach: `<pre>
$ python3 nearest.py notes/ "locks and waiting"
0.41  deadlock.md
0.22  threads.md
0.05  shopping.md
</pre><p>(The numbers are invented.) Each text becomes a vector with one place for each different word. The first version simply counts the words. Then the score is the dot product divided by both lengths.</p><p>“the” is in every text and says nothing. So the second version gives each word a weight: the logarithm of the number of texts divided by the number of texts that contain it. A word that is in all of them gets log 1 = 0. This method is called tf-idf, and it was used in search engines for decades.</p><p>The vectors have thousands of places, and nearly all are 0. Store only the others, in a dictionary.</p><p>Then find out how good it is. Write 20 queries, and for each the text that you would want. Count how often it is the first, and how often it is among the first three. Compare version 1 and version 2.</p>` + more(`${a(WIKI + 'Cosine_similarity', 'cosine similarity')}.`), done: ['It searches a folder with at least 50 real texts, for example your own notes or a repository’s documents.', 'The README has a table with the 20 queries and the result of both versions.', 'You show one query that fails, and explain why. (Different words with the same meaning are a good candidate.)', 'You can say how the time and the memory grow with the number of texts.'], hints: ['For the dot product of two dictionaries, go through the smaller one.', 'The length of each text’s vector doesn’t change. Work it out once.', 'What is the length of the vector of an empty file?'] }
]);

add('F2b', {
  'Four steps': `<p>When you don’t trust a calculation, simulate it. Three doors, one prize. You choose one, the host opens another one without a prize, and you may switch:</p>` + run('How large is the share that wins by switching?', `
import random

def game(switch):
    prize = random.randrange(3)
    mine = random.randrange(3)
    opened = random.choice(
        [d for d in range(3) if d != prize and d != mine])
    if switch:
        mine = [d for d in range(3)
                if d != mine and d != opened][0]
    return mine == prize

n = 100000
print(sum(game(True) for i in range(n)) / n)
print(sum(game(False) for i in range(n)) / n)
`) + more(`${a('https://seeing-theory.brown.edu/', 'Seeing Theory')} shows the basic ideas of probability as moving pictures.`),
  'Why most alarms': `<p>The same with whole persons. 1 of 1,000 people is ill. The test finds 99% of them, and gives a false alarm for 1% of the healthy ones. Take 100,000 people:</p>` + run('Of those with an alarm, how many are ill?', `
people = 100000
ill = people // 1000
healthy = people - ill

right_alarms = ill * 99 // 100
false_alarms = healthy // 100
print(right_alarms, false_alarms)
print(right_alarms / (right_alarms + false_alarms))
`) + `<p>99 right alarms stand against 999 false ones. About 9% of those with an alarm are ill, although the test is “99% accurate”. A monitor that calls you at night has the same problem.</p>` + more(`${a(WIKI + 'Base_rate_fallacy', 'the base rate fallacy')}, with examples from medicine and the police.`),
  'Numbers that turn': more(`${a(WIKI + 'Simpson%27s_paradox', 'Simpson’s paradox')}.`),
  'What a poll': more(`${a('https://www.evanmiller.org/how-not-to-run-an-ab-test.html', 'How not to run an A/B test')} explains why you mustn’t stop when the result looks good.`)
}, talk(
  ask('Your service calls 100 others for each page. Each is slow in 1% of the cases. How often is the page slow?', 'It is slow if at least one of them is. If they are independent, all 100 are quick with 0.99¹⁰⁰, which is 37%. So 63% of all pages are slow. The rare case of each part is the normal case of the whole. I would call fewer services, answer without the slow ones after a time limit, or send a second request when the first takes too long.', 'What if they aren’t independent, for example because they share a database? More: <a href="https://research.google/pubs/the-tail-at-scale/">The Tail at Scale</a>.'),
  ask('The new version has 5% more sales after two days. Do we ship it?', 'I ask for the counts first, not the percentages. Then: was the size of the test fixed before, or did somebody stop when it looked good? How many variants and how many measures were looked at? Were the groups divided at random? Then I work out the margin. If zero lies inside it, the honest answer is “we don’t know yet”. I would also weigh what a mistake costs. For a color, we may simply decide.', 'How many visitors do you need to see a difference of 0.5 percentage points?'),
  ask('Why does a server get slow at 90% load, and not at 100%?', 'Because requests don’t arrive evenly. In the simplest model, with random arrivals and random lengths, the mean time in the system is the working time divided by (1 − load). At 50% it is twice the working time, at 90% ten times, and at 95% twenty times. So I keep room for peaks, and look at the queue and not only at the processor.', 'What do you do when more comes in than you can handle? (Refuse early. A queue without a limit makes all of them slow.)'),
  ask('How should a client retry after an error?', 'Only if the request can safely be repeated. A few times, with a waiting time that doubles, and with a random part, so that thousands of clients don’t come back at the same moment. And with a limit on the total, because retries increase the load just when the server is in trouble.', 'Three layers each try 3 times. How many requests reach the lowest one? (27.) More: <a href="https://aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/">Amazon on timeouts, retries and backoff</a>.')
), [
 { id: 'F2b-6', title: 'For your GitHub: whatif, a simulator for a service', task: 'Simulate a service with random arrivals, show how the waiting time grows with the load, and compare the result with the formula.', teach: `<p>Here is the core, for one server. Time is measured in units of the average work, so the server can do 1 job per unit.</p>` + run('The load is 80%. How long does an average job take, with waiting?', `
import random

def simulate(load, jobs, seed=1):
    r = random.Random(seed)
    clock = free_at = 0.0
    times = []
    for i in range(jobs):
        clock += r.expovariate(load)     # next arrival
        start = max(clock, free_at)
        free_at = start + r.expovariate(1)
        times.append(free_at - clock)
    return sorted(times)

for load in [0.5, 0.8, 0.9]:
    t = simulate(load, 100000)
    print(load, round(sum(t) / len(t), 2),
          'p99', round(t[len(t) * 99 // 100], 1),
          'formula', round(1 / (1 - load), 2))
`) + `<p>Understand each line first. Then make a tool from it, with options, and add what interests you: several servers with one queue; a queue with a limit that refuses jobs; clients that try again; a time limit. Each is a question that a team really asks: do two servers help, or one that is twice as fast? What do retries do at 95%?</p><p>Before you trust a simulation, compare it with a case whose result you know. The formula 1 / (1 − load) is for exactly the model above.</p>` + more(`${a(WIKI + 'M/M/1_queue', 'the queue with one server')}, and ${a('https://sre.google/sre-book/handling-overload/', 'Google’s chapter on overload')}.`), done: ['The simple case agrees with the formula, and a test checks it with a margin that you can justify.', 'The README has a chart of load against waiting time, with the mean and the 99th percentile.', 'It answers one “what if” question of your own, with numbers.', 'You say what the model leaves out, and in which direction the real system will differ.'], hints: ['With several servers: which one is free first?', 'At a high load the results of two runs differ a lot. How many jobs do you need?', 'For retries you need a list of future events, sorted by time. Python’s heapq does that.'] }
]);

// The modules after this have labs of their own, and get the project that the path names.
add('F1b', {}, '', [
 { id: 'F1b-7', title: 'For your GitHub: pipeview, a picture of a pipeline', task: 'Build a tool that shows which instruction is in which stage of the processor in each clock tick, and where it has to wait.', teach: `<p>(The program and its times are an example with a rule stated below.)</p><pre>
$ python3 pipeview.py loop.txt
               1 2 3 4 5 6 7 8 9
LD(R1,0,R2)    F D X M W
ADD(R2,R3,R4)    F - - D X M W
SUB(R5,R6,R7)      F - - D X M W
2 ticks lost: ADD waits for R2
</pre><p>F fetches, D decodes and reads the registers, X calculates, M uses the memory, W writes the result. The rule in this picture: a register can be read in the same tick in which it is written. LD writes R2 in tick 5, so ADD can’t read it before tick 5 and loses two ticks. SUB needs nothing from the others, but it can’t overtake.</p><p>Begin with a program that has no waiting at all: a list of instructions with the registers that each reads and writes. Then add the waiting. Then add an option that passes a result on early, and show how many ticks it saves. Your lab, part 3, counts the ticks. Use it to check the picture.</p>`, done: ['It draws at least five small programs correctly, and you worked out two of them by hand first.', 'The rules of your processor stand in the README: which stage reads, which writes, and when a result can be used.', 'With and without passing results on early, the number of ticks is right.', 'You can explain why a jump costs time, with your own picture.'], hints: ['For each instruction, find the first tick in which all its inputs are ready. The picture follows from that.', 'An instruction can’t overtake the one before it.'] }
]);
add('F3', {}, '', [
 { id: 'F3-10', title: 'For your GitHub: dupes, which finds duplicate files', task: 'Build a tool that finds files with the same content in a folder, and is quick even with thousands of files.', teach: `<p>(The numbers are invented.)</p><pre>
$ python3 dupes.py ~/Pictures
3 files, 4.1 MB each, 8.2 MB wasted
  2024/beach.jpg
  backup/beach.jpg
  old/IMG_0043.jpg
</pre><p><b>The simple way</b> compares each file with every other. For 10,000 files that is 49,995,000 comparisons. Write it first anyway, for a small folder. It is your control.</p><p><b>The better way</b> asks: what do I want to look up quickly? Files of different size can’t be equal. So put them into a dictionary by size. Only sizes that occur twice are interesting. For those, read a piece of the beginning, and at last work out a hash of the whole content.</p><p>Measure each stage: how many files are left, and how many bytes were read? Put that table into the README.</p><p><b>It must never delete anything.</b> It only reports.</p>` + more(`${a('https://docs.python.org/3/library/hashlib.html', 'hashlib')} and ${a('https://docs.python.org/3/library/os.html#os.walk', 'os.walk')}.`), done: ['It finds the same groups as the simple way in a folder with at least 200 files.', 'It handles empty files, files that can’t be read, and links, and the README says how.', 'The README has a table with the time and the bytes read for both ways.', 'You can explain why equal hashes mean equal files in practice, and what you would do to be completely sure.'], hints: ['A large file must not be in memory at once. Read it in pieces of 1 MB, and hand each to the hash.', 'What do two names for the same file look like to your program?'] }
]);
add('F4', {}, '', [
 { id: 'F4-12', title: 'For your GitHub: route, the best way through a map', task: 'Build a tool that reads a map as a list of connections and prints the best way between two places.', teach: `<pre>
$ python3 route.py map.csv Home Library
Home > Bridge > Library    11 minutes
$ python3 route.py map.csv Home Library \\
      --closed Bridge
Home > Park > Library      14 minutes
</pre><p>A line of the map holds a start, an end and the minutes: <code>Home,Bridge,4</code>. Draw a map of a place that you know, with at least 20 places, and take the times from your own experience.</p><p>First find the way with the fewest stops. Then the quickest. Show on your own map that these can be different. Then add what you need: closed streets, one-way streets, or a price for each turn.</p><p><b>Check it.</b> For small random maps, try all ways and compare. That is slow and simple, and so it is a good judge.</p>` + more(`<a href="https://www.redblobgames.com/pathfinding/a-star/introduction.html">Red Blob Games on finding a path</a>, with moving pictures.`), done: ['It agrees with trying all ways on 1,000 small random maps.', 'It gives a clear message if there is no way, or if a place doesn’t exist.', 'The README has a picture or a list of your map, with a case where the shortest way isn’t the quickest.', 'You can explain why it is right to never look at a finished place again, and when that would be wrong.'], hints: ['To print the way and not only the time, store for each place where you came from.', 'What goes wrong if a connection has a negative time?'] }
]);
add('F5', {}, '', [
 { id: 'F5-7', title: 'For your GitHub: roundtrip, a short round through many stops', task: 'Build a tool that plans a round through a list of stops, and says how far from the best it can be at most.', teach: `<p>You have 20 stops and want to come back to where you began. The number of orders is 19! / 2, about 6 followed by 16 zeros. Trying them all is hopeless, and nobody knows a quick way that is always right. So do what a company would do: find a good round quickly, and know how good it is.</p><ol><li><b>Exact, for up to about 12 stops.</b> This is your control.</li><li><b>A simple rule:</b> always go to the nearest stop that is left. Find an example where this is bad.</li><li><b>The rule with a guarantee</b> from the lab: at most twice as long as the best round, if distances behave as on a map.</li><li><b>Improve:</b> take two roads out of the round and connect it the other way, as long as it gets shorter.</li></ol><p>Compare all four on random stops. How far from the best are they on average, and in the worst case? How long do they take?</p>`, done: ['For up to 10 stops, each result is compared with the exact one.', 'The README has a table with the average and the worst case of each method, and the times.', 'It draws the round, as a picture or with letters.', 'You can say precisely what the guarantee promises, and for which distances.'], hints: ['The exact way: which stops were visited, and where am I? That is all you need to remember.', 'For the improvement, taking out two roads means turning the part between them round.'] }
]);
}
