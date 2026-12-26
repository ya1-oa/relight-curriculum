// Close to the machine, written from the first line to the last (CP-0046): X1 C++, X2 threads and caches, H1 a small memory, H2 a small screen.
{
const { more, a, run, cc, sh, code, ask, tryit, talk, work, tb } = GROW, eq = t => `<div class="scroll eq"><span>${t}</span></div>`;

/* ---------- X1 ---------- */
Object.assign(window.RES.X1, {
why: `Most large games, browsers and databases are written in C++. It lets you decide exactly when something is made, where it lies and when it disappears. In return, nobody stops you if you make a mistake. If you come from Rust, you will recognise everything, only without the compiler as a guardian. This module shows the modern way, in which most of the old traps don’t come up. It follows the C++ Core Guidelines; the letters such as R.1 are the numbers of their rules. You need a compiler: g++ or clang++ (on Windows, WSL is the simplest).`,
lesson: `
<h3>How a program is built</h3>
<p>You press a button, and out comes a program. In between are three steps, and most strange messages belong to exactly one of them:</p>
<ol><li><b>Paste.</b> Every line <code>#include</code> is replaced by the contents of that file.</li><li><b>Compile.</b> Each <code>.cpp</code> file is translated <b>by itself</b>. Calls to functions in other files are left open.</li><li><b>Link.</b> The pieces are joined, and the open places are filled.</li></ol>
${tb(['Message', 'What it means'], ['<code>undefined reference to f</code>', 'you promised f, but nobody has written it, or its file wasn’t linked'], ['<code>multiple definition of f</code>', 'f stands in a header that two files paste in; write <code>inline</code> before it'], ['<code>redefinition</code>', 'a header was pasted in twice; put <code>#pragma once</code> at its top'])}
${cc('A first program. What does the last line print, 3 or 30?', `
#include <iostream>
#include <vector>

int sum(const std::vector<int>& xs) {
  int s = 0;
  for (int x : xs) s += x;
  return s;
}
void tenfold(std::vector<int> xs) {
  for (int& x : xs) x *= 10;
}
int main() {
  std::vector<int> v{1, 2};
  tenfold(v);
  std::cout << sum(v) << "\\n";
}`)}
<p>3. In C++, <code>tenfold</code> gets a <b>copy</b> of the whole list, unlike in Python. The <code>&amp;</code> makes the difference: with it, the function gets the original. <code>const … &amp;</code> means: the original, but only to look at. That is how you hand over nearly everything that is large.</p>

<h3>Where an object lives, and until when</h3>
<ul><li>On the <b>stack</b>: ordinary variables. They disappear at the closing brace.</li><li>On the <b>heap</b>: what is made with <code>new</code> or by a container. It lives until somebody deletes it.</li><li><b>Static</b>: as long as the program.</li></ul>
<p>A pointer or a reference keeps <b>nothing</b> alive. If the thing is gone, it points to a place that perhaps belongs to somebody else by now. It <b>dangles</b>. The worst about it: often the old value is still there for a while, and everything seems to work.</p>
${tryit('int& f() { int x = 5; return x; }. What is wrong?', 'x disappears at the closing brace, and the caller gets a reference to nothing. Return the number itself. The compiler warns you if you use -Wall.')}

<h3>Tie every resource to an object (R.1)</h3>
<p>Files, locks, memory: everything that you open must be closed. Also if the function ends early, and also after an exception. Nobody thinks of that in every place. So let an <b>object</b> do it. Its constructor opens, and its <b>destructor</b> closes. And C++ calls the destructor always, at the closing brace:</p>
${cc('In which order do the lines appear, and does “lamp” go out in spite of the exception?', `
#include <iostream>
#include <stdexcept>
#include <string>
struct Lamp {
  std::string name;
  explicit Lamp(std::string n) : name(n) {
    std::cout << name << " on\\n";
  }
  ~Lamp() { std::cout << name << " off\\n"; }
};
void work(bool fail) {
  Lamp a("lamp");
  Lamp b("sign");
  if (fail) throw std::runtime_error("fog");
  std::cout << "done\\n";
}
int main() {
  work(false);
  try { work(true); }
  catch (std::exception& e) {
    std::cout << "caught " << e.what() << "\\n";
  }
}`)}
<p>They go out in every case, in reverse order. This idea is called <b>RAII</b>, an ugly name for the best thing in C++. <code>vector</code>, <code>string</code>, <code>fstream</code>, <code>lock_guard</code>: all of them work like this. In modern C++ you hardly ever write <code>delete</code>.</p>

<h3>Copying and moving</h3>
<p>A list with a million entries is to go from one place to another, and the old one isn’t needed any more. Copying would be a waste. So one <b>moves</b> it: the new one takes over the pointer, and the old one is left empty.</p>
${cc('What does each line print? What would happen without “o.id = 0”?', `
#include <iostream>
#include <utility>
#include <vector>
struct Texture {        // owns a number
  int id;
  explicit Texture(int i) : id(i) {}
  ~Texture() {
    if (id) std::cout << "give back "
                      << id << "\\n";
  }
  Texture(const Texture&) = delete;
  Texture& operator=(const Texture&) = delete;
  Texture(Texture&& o) noexcept : id(o.id) {
    o.id = 0;
  }
  Texture& operator=(Texture&& o) noexcept {
    std::swap(id, o.id);
    return *this;
  }
};
int main() {
  Texture a(7);
  Texture b = std::move(a);
  std::cout << a.id << " " << b.id << "\\n";
  std::vector<Texture> v;
  v.push_back(std::move(b));
  v.emplace_back(8);
  std::cout << "end\\n";
}`)}
<p>Imagine that the number belongs to a picture on the graphics card. If two objects had the same one, both would give it back. So copying is forbidden (<code>= delete</code>), and moving empties the old one. By the way, <code>std::move</code> moves nothing. It only says: “you may take from here.”</p>
<p>Two rules save you most of this. <b>Rule of zero:</b> if all members look after themselves (vector, string, unique_ptr), write none of these five functions. <b>Rule of five:</b> if you need one of them, look at all five. And write <code>noexcept</code> on the moves. Otherwise a vector copies when it grows, because it is afraid of an exception halfway.</p>

<h3>Who owns it?</h3>
${tb(['Type', 'Meaning'], ['<code>unique_ptr&lt;T&gt;</code>', 'one owner. Costs nothing extra. Begin with this one'], ['<code>shared_ptr&lt;T&gt;</code>', 'several owners, who are counted. The last one deletes it'], ['<code>weak_ptr&lt;T&gt;</code>', 'only looks at a shared one, and notices if it is gone'], ['<code>T*</code>, <code>T&amp;</code>', 'looks, and owns nothing'])}
<p>If two objects hold each other with <code>shared_ptr</code>, both counters stay at 1 for ever, and nobody is ever deleted. So one of the two gets a <code>weak_ptr</code>. And ask yourself with every shared_ptr: do several really <b>own</b> it, or did I just not want to think about it?</p>

<h3>When a container moves its elements</h3>
<p>This is the most common crash in C++ programs:</p>
${cc('Run it as it is. Then again with -fsanitize=address. What does the tool say?', `
#include <iostream>
#include <vector>
int main() {
  std::vector<int> v{1, 2, 3};
  std::size_t at = 0;      // a position
  int* p = &v[0];          // an address
  std::cout << "same place: "
            << (p == v.data()) << "\\n";
  for (int i = 0; i < 100; i++)
    v.push_back(i);
  std::cout << "same place: "
            << (p == v.data()) << "\\n";
  std::cout << v[at] << "\\n";  // fine
  // std::cout << *p;   // use after free!
}`)}
<p>When a vector is full, it moves to a larger place (F3), and every pointer into it dangles. So remember the <b>position</b>, not the address. In games, where things come and go all the time, one uses a <b>handle</b>: a position, and beside it a number that goes up each time the place is given to somebody new. An old handle is then recognised. You build that in exercise X1-3.</p>
${tryit('string_view points into a string. When is it dangerous?', 'As soon as the string is gone or is changed. string_view v = get_name(); is already wrong if get_name returns a string: it lives only until the semicolon.')}

<h3>Undefined behaviour</h3>
<p>If you read past the end of an array, you get no error message. The rules of the language say: here <b>anything</b> may happen. And compilers make use of that. They assume that you never do such a thing, and optimise accordingly. For example, <code>x + 1 &gt; x</code> is simply replaced by “true” for an <code>int</code>, since a signed number may not overflow.</p>
<p>So always let the machine help you:</p>${sh(`g++ -std=c++20 -Wall -Wextra -g -fsanitize=address,undefined try.cpp -o try`)}
<p>The program gets about twice as slow, and stops at the first forbidden access, with the line. Use this for all your tests. But it sees only what really happens in this run. Silence is no proof.</p>

<h3>Describing the build</h3>
<p>With one file, the line above is enough. With twenty, use <b>CMake</b>. It describes <b>what</b> is to be built from what, and works on every system:</p>${sh(`cmake_minimum_required(VERSION 3.20)
project(hall CXX)
set(CMAKE_CXX_STANDARD 20)
add_library(engine src/ray.cpp src/world.cpp)
target_include_directories(engine PUBLIC include)
add_executable(game src/main.cpp)
target_link_libraries(game PRIVATE engine)
enable_testing()
add_executable(tests test/all.cpp)
target_link_libraries(tests PRIVATE engine)
add_test(NAME all COMMAND tests)`)}
<p>Keep two builds: Debug with sanitizers and Release with optimisation. Run the tests in <b>both</b>, since many mistakes show themselves only in one of them.</p>
${more(`${a('https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines', 'the Core Guidelines')} (look up R.1, C.20 and C.21), ${a('https://en.cppreference.com/', 'cppreference')}, and ${a('https://godbolt.org/', 'the Compiler Explorer')}, which compiles in the browser and shows the machine code.`)}

${work([
 '<b>Every message once.</b> Produce “undefined reference”, “multiple definition” and “redefinition” on purpose, in a project of three files.',
 '<b>Take out o.id = 0</b> in Texture. What is printed? And if you allow copying?',
 '<b>Make a circle</b> of two shared_ptr with a destructor that prints. Then repair it with weak_ptr.',
 '<b>x + 1 > x:</b> write it as a function for int and for unsigned, and look at the machine code of both in the Compiler Explorer with -O2.'], [
 'For ten variables of a program: where does each live, and until when?',
 'Explain moving with a flat and its keys.',
 'Write down which three mistakes from this module Rust would have refused (R1).'])}
${talk(
 ask('What is RAII?', 'A resource belongs to an object: the constructor gets it, the destructor gives it back. Since the destructor always runs at the end of the block, also after an exception, nothing can be forgotten. Examples are vector, unique_ptr, lock_guard. So in modern C++ I hardly write new and delete. In Python, with does something similar, but one has to remember to write it.', 'What happens if a destructor throws?'),
 ask('What is the difference between copying and moving?', 'A copy is a second, independent object, with its own memory. Moving takes the contents out of an object that isn’t needed any more, so for a vector only three pointers. The old one stays valid but empty. std::move is only a permission. Moves should be noexcept, or a growing vector copies instead.', 'What is the rule of five?'),
 ask('Your C++ program crashes now and then. How do you proceed?', 'I build it with address and undefined-behaviour sanitizers and debug symbols, and run the tests and the case that crashes. If threads are involved, with ThreadSanitizer as well. Usually it is an address that has become invalid, for instance a pointer into a vector that has grown. Then I look for the owner of the object, and give out positions or handles in place of addresses.', 'And if it only happens at a customer’s?'))}
`});

/* ---------- X2 ---------- */
Object.assign(window.RES.X2, {
why: `Two programs do exactly the same calculation. One needs 9 milliseconds and the other 4. The only difference: how the data lies in memory. And then: you use four threads, and it gets slower. In this module you learn to predict such things, by counting. After that comes the dangerous part: several threads, one memory, and the question of what the hardware really guarantees. The ideas are from MIT’s 6.172, lectures 7 and 14 to 17. Many programs here are small models in Python, so that you can run them at once.`,
lesson: `
<h3>Layout, counted in cache lines</h3>
<p>You know from F1: memory is fetched in <b>lines</b> of 64 bytes. So count lines, not operations. A game has two million particles. For each: position and speed (six numbers of 4 bytes), “alive” (1 byte), and 39 bytes of other things. In every picture, each is moved a little.</p>
${run('How many lines must be fetched in each case?', `
n, line = 2_000_000, 64
together = n * 64 / line      # one struct
apart = 6 * n * 4 / line + n / line
print('one struct each :', int(together))
print('one array each  :', int(apart))
print('ratio', round(together / apart, 2))
print('useful bytes per line:',
      25, 'of 64, or all 64')
`)}
<p>An array of whole particles is called <b>AoS</b> (array of structures), and one array for each property <b>SoA</b> (structure of arrays). We measured both in C++: 8.7 ms and 3.6 ms, a ratio of 2.4. The simple count was right within a few percent.</p>
<p>Is SoA always better? No. If you visit particles at random and need everything about each one, one line is enough with AoS, and with SoA you need seven. So ask: what is used <b>together</b>?</p>

<h3>Alignment, padding and false sharing</h3>
${cc('Guess the three sizes before you run it.', `
#include <iostream>
struct A { char a; double b; char c; };
struct B { double b; char a; char c; };
struct alignas(64) Counter { long n = 0; };
int main() {
  std::cout << sizeof(A) << " " << sizeof(B)
            << " " << sizeof(Counter) << "\\n";
}`)}
<p>A number of 8 bytes wants to stand at an address that is divisible by 8. So the compiler leaves gaps. In A: 1 byte, 7 empty, 8, 1, and 7 empty again, since the next one in an array must fit too: 24. In B only 16. Order by size, large ones first, and the gaps disappear.</p>
<p>And why should a counter take up a whole line on purpose? Imagine two threads, each with its own counter, side by side in the same line. Each time one writes, the line is taken away from the other processor. They share no data and still fight all the time. This is called <b>false sharing</b>. The result is right, and the program is slow. With <code>alignas(64)</code> each gets a line of its own.</p>

<h3>The rules C++ adds</h3>
<p>If two threads touch the same place, at least one writes, and nothing puts them in an order, that is a <b>data race</b>. In C++ the whole program then has <b>undefined behaviour</b>. It isn’t just “sometimes an old value”. The compiler may, for example, read a variable only once and never look at it again.</p>
${cc('Two threads count to 200,000. Which of the three results is always right?', `
#include <atomic>
#include <iostream>
#include <mutex>
#include <thread>
int main() {
  std::atomic<int> a{0};
  int m = 0, own[2] = {0, 0};
  std::mutex mx;
  auto work = [&](int me) {
    int mine = 0;
    for (int i = 0; i < 100000; i++) {
      a++;                       // atomic
      { std::scoped_lock l(mx); m++; }
      mine++;                    // no sharing
    }
    own[me] = mine;
  };
  std::thread t(work, 0), u(work, 1);
  t.join(); u.join();
  std::cout << a << " " << m << " "
            << own[0] + own[1] << "\\n";
}`, '-pthread')}
<p>All three. The third is by far the fastest: share <b>nothing</b>, and add up at the end. Rules for the rest: a lock always as an object (<code>scoped_lock</code>), so that it opens by itself. Wait only with a condition (P2). And an <b>atomic</b> protects <b>one</b> number, not a rule about two steps:</p>
${tryit('if (balance >= 10) balance -= 10; with an atomic balance. Is it safe?', 'No. Between looking and taking, another thread can take. Each step alone is atomic, and both together aren’t. Use a lock, or compare_exchange in a loop.')}

<h3>A pool with a limit</h3>
<p>Starting a thread takes much longer than a small task. So start a few, and give them work from a queue: a <b>pool</b>. Three decisions make it good. The queue has a <b>limit</b>, otherwise it grows without end when more comes in than goes out (C3). An error in a task is <b>handed on</b> to whoever waits for the result. And <b>stopping</b> has an order: take nothing new, finish what is left, wake everyone who sleeps, and then wait for all.</p>

<h3>The same bits every time</h3>
${run('The same numbers, added in another grouping. Which result is right?', `
xs = [1e16] + [1.0] * 8
def total(xs):
    s = 0.0
    for x in xs: s += x
    return s
def parts(xs, k):
    n = -(-len(xs) // k)
    return total([total(xs[i:i + n])
        for i in range(0, len(xs), n)])
for k in (1, 2, 3):
    print(k, 'threads:', int(parts(xs, k)))
def blocks(xs, size=3):    # always the same
    return total([total(xs[i:i + size])
        for i in range(0, len(xs), size)])
print('fixed blocks:', int(blocks(xs)))
`)}
<p>10<sup>16</sup> + 1 is again 10<sup>16</sup>, because there is no room for the 1. So the result depends on the grouping. Divide among 4 threads or among 8, and you get different numbers. If a replay has to give the same picture each time, fix the <b>blocks</b> and not the number of threads: always blocks of 1,000 values, and the sums of the blocks added in order. Who computes which block doesn’t matter then.</p>

<h3>Caches in the ideal-cache model (6.172 lectures 14 and 15)</h3>
<p>You multiply two tables of numbers. Three loops, and you may put them in any order. The result is always the same. The time isn’t:</p>
${run('Which loop goes down a column, and why is that bad?', `
from collections import OrderedDict
def misses(order, n=24, lines=16, B=8):
    cache, miss = OrderedDict(), 0
    R = range(n)
    for x in R:
        for y in R:
            for z in R:
                v = dict(zip(order, (x, y, z)))
                i, j, k = v['i'], v['j'], v['k']
                for t, r, c in (('C', i, j),
                      ('A', i, k), ('B', k, j)):
                    key = t, r, c // B
                    if key in cache:
                        cache.move_to_end(key)
                    else:
                        miss += 1
                        cache[key] = 1
                        if len(cache) > lines:
                            cache.popitem(False)
    return miss
for o in ('ijk', 'ikj', 'jki'):
    print(o, misses(o), 'misses')
`)}
<p>In <code>ijk</code>, the innermost loop goes down through B, and every number is in another line. In <code>ikj</code> it goes along the rows in B and in C, and eight neighbours come along with each line. In <code>jki</code>, two of the three tables are walked the wrong way.</p>
<p>It gets better still if you work in small <b>tiles</b> that fit into the cache. But how large? That depends on the machine, and on what else is running. The elegant way: divide the tables into four quarters, and these again, and so on. At some point a piece fits into <b>every</b> cache, whatever its size, without your knowing it. This is called <b>cache-oblivious</b>. The lecture is honest: there are far fewer misses, but often only a little time is saved, since processors fetch the next lines in advance.</p>

<h3>Work, span and scheduling (lecture 7)</h3>
<p>How much faster can it get with many threads? Two numbers say it. The <b>work</b>: everything together. The <b>span</b>: the longest chain of things that must wait for each other. However many processors you have, it never gets faster than the span.</p>
${run('A picture of 60 rows; 15 are expensive. Why does the second division win?', `
def time_for(jobs, workers=4):
    free = [0.0] * workers
    for j in jobs:       # next free one
        i = free.index(min(free))
        free[i] += j
    return max(free)
rows = [2 / 15] * 30 + [6 / 15] * 15 \\
       + [2 / 15] * 15        # in ms
work = sum(rows)
strips = [sum(rows[i:i + 15])
          for i in range(0, 60, 15)]
print('work', round(work, 1), 'ms')
for name, jobs in (('4 strips', strips),
                   ('60 rows', rows)):
    t = time_for(jobs)
    print(f'{name}: {t:.2f} ms,',
          f'{work / t:.1f} times faster')
`)}
<p>With four strips, everybody waits for the one who got the expensive part. With single rows, whoever is finished takes the next. The rule for this: <b>time ≤ work / processors + span</b>. But don’t make the pieces too small, or handing them out costs more than the work.</p>

<h3>Races, locks and deadlock (lecture 16)</h3>
<p>You know both from P2. Two finer points: a program without data races can still give different results each time, because the <b>order</b> in which the threads get a lock is chance. And for a deadlock, three things must come together: only one can have it, nobody can take it away, and there is a <b>circle</b> of people waiting. Break one of them and it is gone. The easiest is the circle: everybody takes the locks in the same order.</p>
<p>To find races use a tool: <code>-fsanitize=thread</code>. It watches a run and reports two accesses that nothing puts in an order, even if the result was right by luck.</p>

<h3>Memory models (lecture 17)</h3>
<p>Now something that hardly anybody believes at first. Two variables x and y are 0. One thread writes x = 1 and then reads y. The other writes y = 1 and then reads x. Can <b>both</b> read 0?</p>
${run('Before you look: is it possible? Think of who goes first.', `
from itertools import permutations
A = [('w', 'x'), ('r', 'y')]
B = [('w', 'y'), ('r', 'x')]
def outcomes(buffer):
    # with a buffer, a write reaches memory
    # later, as an extra step
    out = set()
    ops = [(t, i) + op for t, p in
           (('A', A), ('B', B))
           for i, op in enumerate(p)]
    if buffer:
        ops = [(t, i, 'later' if k == 'w'
                else k, v)
               for t, i, k, v in ops]
    for order in permutations(ops):
        if not buffer and any(
            order.index(ops[i + 1]) <
            order.index(ops[i])
            for i in (0, 2)): continue
        mem, seen = {'x': 0, 'y': 0}, {}
        for t, i, k, v in order:
            if k == 'r': seen[t] = mem[v]
            else: mem[v] = 1
        out.add((seen['A'], seen['B']))
    return sorted(out)
print('one after another:', outcomes(False))
print('with write buffers:', outcomes(True))
`)}
<p>If all steps happened one after the other, (0, 0) would be impossible. One of the two writes first, and the other must see it. But real processors put a write into a small <b>buffer</b> first, and go on. So the read overtakes the write. On every ordinary PC, (0, 0) really occurs.</p>
<p>What follows? Never build a lock from ordinary variables. The tools of the language (<code>mutex</code>, and <code>std::atomic</code> with its default setting) tell the processor to wait at the right places. The weaker settings are for people who can prove what they do.</p>

<h3>The lab</h3>
<p>perflab, parts 3 and 4. <b>Part 3:</b> a cache in software, and three ways to multiply: loops, tiles, and quarters. The last one must be nearly as good as the best tiles, in every size of cache. <b>Part 4:</b> work and span, a scheduler, a finder of races, and a program that lists <b>all</b> possible results of two small threads, with and without a buffer.</p>
${more(`${a('https://ocw.mit.edu/courses/6-172-performance-engineering-of-software-systems-fall-2018/', '6.172')}, and ${a('https://en.cppreference.com/w/cpp/atomic/memory_order', 'cppreference on memory order')}, to look things up.`)}

${work([
 '<b>Measure AoS and SoA</b> in C++ with two million particles, with -O2. How near is your ratio to 2.56?',
 '<b>Provoke false sharing:</b> two threads, two counters side by side, and then with alignas(64). How much faster?',
 '<b>See the (0, 0)</b> on your own machine: two threads with std::atomic and memory_order_relaxed, a million attempts. How often?',
 '<b>How small may a piece be?</b> Divide a sum into pieces of 1, 100, 10,000 and 1,000,000 numbers for your pool. Draw the curve.'], [
 'Compute the size of a struct of yours by hand, order it better, and check with sizeof.',
 'A program takes 100 s, of which 10 s can’t be divided. How fast is it with 4, 16 and endlessly many processors?',
 'Explain false sharing with two people who share one notebook, but write on different pages.'])}
${talk(
 ask('Your program doesn’t get faster with more threads. Why could that be?', 'I look at five causes. There is a part that can’t be divided. The pieces are unequal, and all wait for the largest. They fight for a lock. They write into the same cache line, although to different variables. Or memory is the limit, and more processors only wait for it. I measure with one, two, four and eight threads, and look at a profile. A quick test for the last cause is to compute more on each number.', 'What do work and span say about it?'),
 ask('What is a data race, and is an atomic enough against it?', 'Two threads touch the same place, at least one writes, and nothing puts them in an order. In C++ the behaviour is then undefined. An atomic makes single operations safe. But if a rule covers two steps or two variables, somebody can still come in between. Then I need a lock, or I arrange it so that nothing is shared.', 'What does ThreadSanitizer not find?'),
 ask('Array of structures or structure of arrays?', 'It depends on what is used together. If a loop goes over all and needs only some fields, separate arrays: each cache line is full of useful data, and the compiler can use vector instructions. If single objects are visited at random and everything about them is needed, keep them together. I count the lines for both, and then I measure.', 'How would you arrange a game with 100,000 objects?'))}
`});

/* ---------- H1 ---------- */
Object.assign(window.RES.H1, {
why: `In the year 2000, the Nokia 3310 had 128 kilobytes of working memory. A single photo from your phone today would fill that thirty times over. And still it had a menu, messages, a phone book and a game with a snake. How does one live in so little space? On a machine so small you can understand <b>everything</b>, down to each byte. You learn what memory is made of, how a number finds its way to the right cell, and you write three ways of handing out memory yourself, in C and in Rust. That is also an excellent subject for interviews about embedded systems. Sources are MIT’s 6.172, lecture 11, 6.004, lectures 14 and 16, and the public papers of three phones.`,
lesson: `
<h3>1. Three phones</h3>
${tb(['Phone', 'Working memory', 'Storage', 'So one needs'], ['Nokia 3310 (2000)', '128 KB', '2 MB flash', 'a plan for every byte'], ['simple phones with the chip MT6260', '8 MB', 'flash, outside', 'a memory manager that runs for weeks'], ['Neo 1973 (2007)', '128 MB', '64 MB flash', 'a real operating system'])}
<p>Beware of a trap: chips are sold in <b>bits</b>. The service manual of the Nokia says “1 Mbit”. Divided by 8, that is 128 KB. Whoever reads it as megabytes is wrong by a factor of 8. In this module we are at home in the first two rows.</p>

<h3>2. What the memory is made of</h3>
<p>How do you hold on to a bit? There are three ways, and each explains how one programs with it:</p>
<ul><li><b>SRAM:</b> two switches that hold each other in place, six transistors for each bit (F1b). Fast and calm, but large. So there is little of it. The Nokia uses this.</li><li><b>DRAM:</b> a tiny bucket with charge, and <b>one</b> transistor. Very small. But the bucket has a hole: every few hundredths of a second, everything has to be read and written again. And one reads a whole row at a time, so neighbours are cheap afterwards.</li><li><b>Flash:</b> charge behind an insulating wall. It stays for years, without power. But writing is slow and damages the wall a little. After some 10,000 to 100,000 times it is worn out.</li></ul>
<p>What follows for your program: everything that never changes, such as code, pictures and texts, stays in the flash. Only what changes gets a place in the RAM. In C, the small word <code>const</code> before a table can decide whether a program fits.</p>
${tryit('Your phone saves the time in flash once a second. How long does the cell live, with 100,000 writes?', '100,000 seconds are not quite 28 hours. So write rarely, and always to another place, so that all wear out evenly. That is called wear levelling.')}

<h3>3. From an address to a chip</h3>
<p>You read byte number 5,000,000. Where is it? In the plans of the Neo 1973 one can work it out. It has two chips, each with 512 Mbit and 16 bits wide. A number with 27 bits is simply cut into pieces:</p>
${run('Go through an array in order, and then in jumps of 4 KB. How often is a new row opened?', `
def split(adr):
    return dict(byte=adr & 1,
                chip=adr >> 1 & 1,
                column=adr >> 2 & 1023,
                row=adr >> 12 & 8191,
                bank=adr >> 25 & 3)
print(split(5_000_000))
def opened(addresses):
    open_, n = {}, 0
    for adr in addresses:
        s = split(adr)
        if open_.get(s['bank']) != s['row']:
            open_[s['bank']] = s['row']
            n += 1
    return n
N = 10_000
print('in order   :',
      opened(range(0, 4 * N, 4)))
print('4 KB jumps :',
      opened(range(0, 4096 * N, 4096)))
`)}
<p>An open row holds 4 KB. Whoever goes through memory in order opens a new one only every 1,024 numbers. Whoever jumps by 4 KB opens one each time. Here you see with your own eyes why one should keep things that belong together side by side (F1).</p>
<p>(We worked out this division from the sizes and the names of the lines in the plan. The manual of the processor would confirm it, and we don’t have it.)</p>

<h3>4. Where a value lives</h3>
${tb(['Place', 'Decided', 'If it doesn’t fit'], ['Flash: code and <code>const</code>', 'when building', 'you notice at once'], ['Static variables', 'when building', 'you notice at once'], ['Stack', 'while running', 'it silently writes over something else'], ['Heap', 'while running', 'it says no, perhaps after three weeks'])}
<p>The higher in this table, the earlier you find the mistake. So on small machines, one puts as much as possible at the top. And one keeps a <b>budget</b>: a list of everybody who needs memory, each with the <b>worst</b> case. The sum must be smaller than what there is.</p>
<p>The screen of the 3310 has 84 × 48 dots of one bit: 504 bytes, less than half a percent. A screen of 480 × 640 with 16 bits for each dot would need 614,400 bytes, nearly five times the whole memory. You see how a decision about the screen decides everything else.</p>

<h3>5. Padding</h3>
<p>You know it from X2: numbers want to stand at addresses that are divisible by their size.</p>
${run('The same nine bytes of data. How many does a contact take in each order?', `
def layout(fields):
    at, biggest = 0, 1
    for name, size in fields:
        gap = -at % size
        at += gap
        print(f'  {name:7} at {at:2}',
              f'(gap {gap})' if gap else '')
        at += size
        biggest = max(biggest, size)
    return at + -at % biggest
bad = [('kind', 1), ('number', 4),
       ('flags', 1), ('year', 2),
       ('group', 1)]
print('size', layout(bad))
good = sorted(bad, key=lambda f: -f[1])
print('size', layout(good))
`)}
<p>16 or 12. With 1,000 contacts that is 4,000 bytes, 3% of the memory of the Nokia, only for writing the lines in another order.</p>

<h3>6. Stacks and pools (6.172 lecture 11)</h3>
<p>Now we hand out memory ourselves. The simplest way: a number that says how far it is used. Take: move it up. Give back: move it down. Quick, but only in reverse order.</p>
<p>If all pieces are <b>equally large</b>, any order is possible. The free ones form a chain, and here comes a lovely trick: the pointer to the next one is stored <b>in the free piece itself</b>. Nobody needs it at the moment, so the list costs no memory at all.</p>
${run('Follow the chain. Which piece is handed out after 1 and then 0 were given back?', `
class Pool:
    def __init__(self, n):
        # each free slot holds the next one
        self.mem = list(range(1, n)) + [None]
        self.head = 0
    def take(self):
        i = self.head
        if i is None: return None      # full
        self.head = self.mem[i]
        self.mem[i] = 'used'
        return i
    def give(self, i):
        self.mem[i] = self.head
        self.head = i
p = Pool(4)
print([p.take() for _ in range(3)], p.mem)
p.give(1); p.give(0)
print(p.mem, 'head', p.head)
print(p.take(), p.take(), p.take(), p.take())
`)}
<p>Both take the same tiny time always, whatever happened before. And there is a promise that no other method can give: <b>if one piece is free, the next request succeeds.</b> The price is the unused rest in each piece. Small systems love pools, because the worst case is a simple multiplication.</p>

<h3>7. A heap for any size</h3>
<p>And if you need 9 bytes now and 300 later? Then the pieces lie one behind the other, each with a small header: how large, free or not. To take: look for a free one that is large enough, and cut off the rest. To give back: <b>join it with its neighbours</b> if they are free as well. If you forget that, the memory crumbles into dust.</p>
<p>But joining doesn’t cure everything:</p>
${run('Half of the memory is free. How large a request can succeed?', `
SIZE, BLOCK, HEAD = 8192, 64, 8
used = [True] * (SIZE // BLOCK)
for i in range(0, len(used), 2):
    used[i] = False            # every second
free = used.count(False) * BLOCK
run_, best = 0, 0
for u in used:
    run_ = 0 if u else run_ + 1
    best = max(best, run_)
print('free       :', free, 'bytes')
print('largest one:', best * BLOCK - HEAD)
`)}
<p>4,096 bytes are free, and nobody gets 100. This is called <b>external fragmentation</b>: the holes are too small. A phone that ran for three weeks and then suddenly can’t open a message perhaps has exactly this problem. No test of five minutes will ever find it.</p>
${tryit('And what is internal fragmentation?', 'What is lost inside a piece. You want 9 bytes and get 16. With a pool this is the only kind.')}

<h3>8. Moving things</h3>
<p>One could push the used pieces together, and all holes would become one. But the program knows the old addresses. So don’t give out an address, but a <b>number</b>, and keep a table: number 5 is at address 1,200 at present. When something moves, only the table changes. Such a number is a <b>handle</b>.</p>
<p>Now the program has to ask for the address each time, and say when it is finished: <b>lock</b>, use, <b>unlock</b>. A locked piece mustn’t be moved. Whoever forgets to unlock nails it down for ever. And whoever keeps the address longer has a bug that shows itself only at the next clearing up. The early Macintosh and the early Windows worked like this.</p>

<h3>9. What Rust checks</h3>
<p>In your C lab you can use a piece after giving it back, give it back twice, or keep it when the pool is gone. The checker finds some of this by trying. In the Rust lab, <code>alloc</code> gives you a box that <b>borrows</b> from the pool (R1). Giving back happens by itself when the box ends. Twice is impossible to write, using it afterwards isn’t compiled (E0382), and outliving the pool isn’t either (E0597). And all this costs no byte and no instruction.</p>
<p>What Rust can’t do: make a full pool larger. But the type of the result says that it can be full, so you have to think about it.</p>
${more(`${a('https://www.bunniestudios.com/blog/2014/fernvale-reverse-engineering-mt6260/', 'how two engineers found out what is inside the MT6260')}, a fascinating report.`)}

${work([
 '<b>Wear out the heap.</b> Take pieces of random sizes and give them back at random, 100,000 times. Draw how large the largest hole is over time, with and without joining.',
 '<b>First or best?</b> Take the first hole that fits, or the smallest that fits? Compare both in the same test.',
 '<b>Look at your own computer.</b> A struct with five fields in C: sizeof and offsetof for every field. Were you right?',
 '<b>Jump through memory.</b> Go through 64 MB in order and in jumps of 4 KB, in C, with the same number of accesses. Measure both.'], [
 'Write a budget for a phone with 128 KB: screen, 50 messages, 200 contacts, a game, the stack.',
 'How would you store 50 messages of up to 160 characters? Compare a pool, a heap, and pieces of 32 bytes, with numbers.',
 'Explain the free list to a child with a row of lockers.'])}
${talk(
 ask('Pool or heap on a small system?', 'A pool if I know the sizes and the largest number: every request takes the same short time, it can’t break into pieces, and the worst case is a multiplication. A heap if sizes vary a lot. Then I must join neighbours, and I test for days with random orders, because fragmentation comes late. In an interrupt always a pool. Many projects forbid the heap after the start altogether.', 'How large do you make the pieces of the pool?'),
 ask('40 KB are free, and a request for 2 KB fails. Why?', 'The free memory lies in many small holes. Either the neighbours weren’t joined, or living pieces lie between them. Remedies: pools for the common sizes, long-lived things allocated first and at one end, or handles, so that one can push everything together. Each has a price: waste inside the pieces, a fixed order, or one more step at each access.', 'How would you measure it in a running device?'),
 ask('What does volatile or const do for memory in C on a small device?', 'const lets a table stay in flash, so it costs no RAM. That can decide if the program fits. volatile tells the compiler that a value can change from outside, for example a register of a device, so every access must really happen. It makes nothing atomic and doesn’t replace a lock.', 'Where do static variables, the stack and the heap lie in a typical chip?'))}
`});

/* ---------- H2 ---------- */
Object.assign(window.RES.H2, {
why: `The screen of the Nokia 3310 has 84 × 48 dots, and each is either on or off. That is so little that you can follow every step from the drawing to the glass. And you can still buy it for a few euros: “Nokia 5110 display”. You write the program that drives it, in C, and in the end it sends only what has really changed. In your own ASCII renderer you have the same problem: how do you send a picture without sending everything?`,
lesson: `
<h3>1. Eight pixels to a byte</h3>
<p>84 × 48 dots, one bit each, make 504 bytes. But how are they arranged? You would expect: eight dots side by side in a byte. Not here. The chip puts them <b>one below the other</b>. The screen has six strips, each 8 dots high, called <b>banks</b>:</p>
${run('Which byte and which bit belong to the dot (10, 19)?', `
W, H = 84, 48
def place(x, y):
    return x + W * (y // 8), y % 8
print(place(10, 19))

mem = [0] * (W * H // 8)
def dot(x, y):
    byte, bit = place(x, y)
    mem[byte] |= 1 << bit
for i in range(16):       # a diagonal line
    dot(i, i)
print([bin(b)[2:].zfill(8) for b in mem[:4]])
for y in range(0, 16, 2):    # two rows in one
    print(''.join('#' if mem[place(x, y)[0]]
        >> y % 8 & 1 else '.'
        for x in range(24)))
`)}
<p>To change one dot, you change one bit and leave the other seven alone. So you must know what they are. The chip can’t be asked, since the line goes in one direction only. So your program keeps a copy of the whole picture: the <b>framebuffer</b>.</p>

<h3>2. A picture that doesn’t line up</h3>
<p>A letter is 8 dots high. If it stands at y = 16, it is exactly one byte for each column. At y = 19 it hangs over two strips. So each column has to be cut in two:</p>
${run('A column with all 8 dots, at height 19. Which bits get into which byte?', `
def cut(column, y):
    s = y % 8
    upper = column << s & 0xff
    lower = column >> (8 - s)
    return upper, lower
u, l = cut(0b11111111, 19)
print('strip 2:', bin(u)[2:].zfill(8))
print('strip 3:', bin(l)[2:].zfill(8))
u, l = cut(0b00000111, 16)
print('fits   :', bin(u), bin(l))
`)}
<p>Bit 0 is at the top. So shifting to the left moves the picture <b>down</b>. What falls out at the bottom goes to the top of the next strip. Before that, delete these bits there, since a picture should replace what was there.</p>
<p>And at the edge, a part lies outside. My advice: first write the slow version that sets each dot by itself. It is easy to get right. Then the quick one with whole bytes, and compare the two on random pictures (B5).</p>

<h3>3. Grey from black and white</h3>
<p>There is no grey. But if 6 of 16 dots are dark, the eye sees something like grey. Which 6? If you decide at random, it looks like sand. If you always take the first six, one sees stripes. So use a fixed pattern in which neighbouring numbers are far apart:</p>
${run('A soft transition from dark to light. Exchange the pattern for 0 to 15 in order, and compare.', `
P = [[0, 8, 2, 10], [12, 4, 14, 6],
     [3, 11, 1, 9], [15, 7, 13, 5]]
def dark(grey, x, y):      # grey 0 to 255
    return grey < P[y % 4][x % 4] * 16 + 8
for y in range(8):
    print(''.join('#' if dark(x * 7, x, y)
          else ' ' for x in range(38)))
`)}
<p>For each dot you compare the grey value with a threshold that depends only on the <b>place</b>. That is all. It is called <b>ordered dithering</b>. Old games look the way they do because of it. In case 34 of your renderer you compare it with other methods.</p>

<h3>4. The wire</h3>
<p>The bytes go to the display one bit at a time, up to 4 million per second. A second line says whether a byte is a <b>command</b> or <b>picture data</b>. You need only a few commands: set the strip (<code>0x40</code> + strip), set the column (<code>0x80</code> + column), switch on, set the contrast.</p>
<p>And one convenience: after each byte of data, the chip moves on by one column by itself. At the end of the strip it goes to the next one. So for a whole picture you just send 504 bytes.</p>
<p>After switching on, the memory of the chip contains <b>rubbish</b>. So first send an empty picture, and then turn the display on. Otherwise the user sees a flash of dots, as on many cheap devices.</p>
${tryit('How long does a whole picture take? How many could one send in a second?', '504 × 8 = 4,032 bits, at 4 million per second about 1 ms. So about 1,000 pictures. The wire isn’t the problem. But it needs power, and meanwhile the processor could sleep.')}

<h3>5. Sending less</h3>
<p>Usually hardly anything changes: a cursor blinks, the time moves on. So keep <b>two</b> pictures: what it should be, and what the chip has at the moment. Send only what differs. But setting the address costs one or two bytes as well. Is it cheaper to jump, or to send the unchanged bytes in between once more?</p>
${run('A cursor of 10 dots moves one to the right. How many bytes, out of 504?', `
W = 84
def flush(old, new):
    sent, at = 0, 0         # chip is at 0
    for i in range(len(new)):
        if old[i] == new[i]: continue
        jump = (i // W != at // W) + \\
               (i % W != at % W)
        gap = i - at        # send them again
        if at <= i and gap <= jump: sent += gap
        else: sent += jump
        sent += 1           # the byte itself
        at = (i + 1) % len(new)
    return sent
def cursor(x):
    p = [0] * 504
    for c in range(x, x + 10):
        p[W + c] = 0xff
    return p
print(flush(cursor(20), cursor(21)))
print('all new:', flush([0] * 504, [1] * 504))
`)}
<p>5 bytes in place of 504. Go through it: jump to strip and column (2), delete the old edge (1), jump to the other side (1), set the new edge (1).</p>
<p>Is it really the <b>best</b> possible way, always to take the cheaper of the two? Yes. After each changed byte the chip stands at the same place, no matter how you got there. So the decisions have no influence on each other, and each may be made alone (F5).</p>
<p>You do the same in your terminal renderer: compare the pictures, and move the cursor only where it pays. The idea is as old as terminals.</p>
${more(`${a('https://www.sparkfun.com/datasheets/LCD/Monochrome/Nokia5110.pdf', 'the data sheet of the chip')}, 32 pages. Reading such a sheet is a skill of its own: begin with the table of commands.`)}

${work([
 '<b>Forget to compare properly.</b> Draw directly into the copy of what the chip has. What does flush send then, and what does one see?',
 '<b>The worst picture.</b> For which change does flush send the most bytes? Is it ever more than 504?',
 '<b>Dither a photo.</b> Reduce a photo to 84 × 48 grey values, and print it with the pattern in the terminal.',
 '<b>If you have the display:</b> connect it to a small board, and send your first letter. Photograph it for your README.'], [
 'Draw on squared paper which bits are set for the letter A at y = 3.',
 'Compute: 30 pictures per second, 10% of the bytes changed. How busy is the wire?',
 'Read two pages of the data sheet, and write down three things you didn’t understand. Then find out one of them.'])}
${talk(
 ask('How would you drive a small display with little memory?', 'I keep the picture in memory as the chip expects it, here a bit for each dot, eight below each other in a byte. A second copy says what the chip has. After drawing, I send only the differences, and decide at each gap whether jumping or sending again is cheaper. Drawing knows nothing about the wire, so I can test it on my computer. After power on, I clear the memory before I switch the display on.', 'What if there isn’t room for two copies?'),
 ask('How do you test a driver without the hardware?', 'I write a model of the chip from the data sheet: it receives commands and data, and keeps its memory and its address. Then random drawings: after each flush, the memory of the model must be equal to my picture. I also count the bytes. The model can share my misunderstanding of the data sheet, so in the end I test on the real thing with a few pictures that I can check by eye.', 'The picture slowly fills with wrong bytes on the real device, and the tests pass. What do you suspect?'),
 ask('What is dithering?', 'Making many shades from few. I compare each value with a threshold that varies from place to place, so a grey area gets the right share of dark dots. With a fixed pattern it is fast and calm in moving pictures, but one can see the pattern. Methods that hand on the error to the neighbours look better in a still picture, and flicker in motion.', 'Where do you use it in your renderer?'))}
`});
}
