// X1, X2, H1 and H2 as books (CP-0058). See book1.js.
{
const { run, runjs, more, a, ask, OLD, box, c, tab, cpp } = window.BOOKKIT;
{
const o = OLD('X1');
BOOK('X1', {
why: `Most of the big games are written in C++, and so’s the browser that you’re reading this in. It lets you decide exactly when something’s made, where it is, and when it’s gone. And if you get that wrong, nobody tells you. You’ve just come from Rust, where somebody was watching your every step. Here he’s gone home. So you’ll recognize everything, and you’ll miss him. We’ll do it the modern way, in which most of the old traps don’t even come up. And you’ll build a small world in which things appear and disappear a million times, and nobody ever holds on to an address that isn’t good any more. It follows the C++ Core Guidelines. You need a compiler, g++ or clang++, and on Windows the easiest way is WSL.`,
order: '1 2 3 4 5 X1-2 6 7 X1-3 8 9 X1-4 10 X1-1 X1-5 11 12 v',
lesson: `
<h3>1. Three or thirty?</h3>
${cpp('What does it print, 3 or 30?', o.pre[0])}
<p>Three. You called <code>tenfold</code>, and it multiplied everything by ten, and then it threw that away. In C++, a function gets a <i>copy</i>. The whole list. In Python it wouldn’t have.</p>
<p>The <code>&amp;</code> makes the difference. With it, the function gets the real thing. And <code>const … &amp;</code> means: the real thing, and only to look at. That’s how you hand over nearly everything that’s large. You know those two from Rust. There, somebody checked whether you’d kept your word.</p>

<h3>2. Paste, translate, join</h3>
<p>You press a button and out comes a program. But there are three steps in between, and nearly every strange message belongs to one of them. First, each <code>#include</code> is replaced by everything that’s in that file. It’s really just pasted in. Then each <code>.cpp</code> is translated, all by itself. And if it calls something that’s in another file, it leaves a blank. And then somebody joins the pieces and fills in the blanks.</p>
${o.tab[0]}
<p>“Undefined reference”: you’d promised that there was an <code>f</code>, and the one who joins can’t find it. So it isn’t a typo in <i>this</i> file, and staring at it won’t help. Make each of the three happen once, on purpose, with three tiny files. It takes ten minutes, and it’ll save you an evening.</p>

<h3>3. It still looks fine</h3>
<p>Where’s something living, and for how long? An ordinary variable’s on the stack, and it’s gone at the closing brace. What’s been made with <code>new</code>, or by a container, is on the heap, and it stays until somebody throws it away.</p>
<p>And a pointer? A pointer doesn’t keep anything alive. It’s only an address on a slip of paper. If the house is torn down, the slip doesn’t know.</p>
<pre>int&amp; f() { int x = 5; return x; }</pre>
<p>x is gone at the brace, and you’re handing somebody its address. And do you know what the worst thing is? He goes there, and there’s a 5. It’s still lying there. It’ll be there in all of your tests.</p>

<h3>4. The lamp goes out</h3>
<p>Whatever you open, you have to close. Files, locks, memory. Also if the function leaves early. Also if something blows up in the middle. Nobody can remember that in every single place. So don’t try. Let a <i>thing</i> do it. When it’s made, it opens, and when it’s gone, it closes.</p>
${cpp('In which order do the lines come? And does the lamp go out, in spite of the exception?', o.pre[1])}
<p>It goes out every time, and the last one that was lit goes out first. C++ promises that, at the closing brace, whatever happens. It’s got the ugliest name in all of computing, <b>RAII</b>, and it’s the best thing in the language. Your vector does it, and your string, and your file. In modern C++ you hardly ever write <code>delete</code>.</p>

<h3>5. Here, have my keys</h3>
<p>There’s a list with a million things in it, and it has to get from here to there, and here doesn’t need it any more. Are you going to copy a million things? You’re moving, and you don’t build the new apartment’s furniture from scratch and then burn the old. You hand over the keys.</p>
${cpp('What does each line print? And what would happen without <code>o.id = 0</code>?', o.pre[2])}
<p>Think of the number as a picture on the graphics card. If two of them had the same number, both would give it back. So you can’t copy it, that’s what <code>= delete</code> is for. And moving empties the old one. <code>std::move</code> doesn’t move anything, by the way. It only says: “You may take it, I’m done.”</p>

<h3>6. Write none of them</h3>
<p>There are five functions for all of that, copying, moving, throwing away. You’ve just seen one class that needed all five. And here’s the good news. You’ll hardly ever write another one.</p>
<p>If everything inside of your class looks after itself, a vector, a string, a <code>unique_ptr</code>, then write <i>none</i> of the five. They’ll be right. If you need one of them, look at all five. And write <code>noexcept</code> behind the ones that move. Otherwise a vector that’s growing will copy everything, because it’s afraid that something might blow up halfway.</p>
${o.tab[1]}
<p>Start with <code>unique_ptr</code>. There’s one owner, and it costs nothing. And with each <code>shared_ptr</code>, ask yourself whether several people really own that, or whether you just didn’t feel like thinking about it. If two of them hold on to each other, they’ll both live for ever.</p>

<h3>7. Everybody’s moved</h3>
<p>If a C++ program crashes now and then, I’d bet on this one:</p>
${cpp('Run it as it is. And then once more with <code>-fsanitize=address</code>, and the last line switched on. What does it say?', o.pre[3])}
<p>The vector was full, so it moved. Everything in it has a new address, and your slip of paper still has the old one. You’ve built one of those yourself, so you know that it has to do that.</p>
<p>So don’t remember the address, remember the <i>number</i>. And now it’s a game, and things come and go all the time. You remember lamp number 5. It’s removed. And then a new one’s put into place 5, and you still think that it’s yours. So each place gets a counter, and that goes up each time that somebody new moves in. And you remember both. That’s called a <b>handle</b>, and it’s what your world’s going to be made of.</p>

<h3>8. Anything may happen</h3>
<p>You read one past the end of an array. What does the language say about that? It says: then anything may happen. That’s really what it says. Nothing, or a crash, or somebody else’s number.</p>
<p>And it isn’t only bad luck. The compiler <i>counts</i> on you never doing that. You write <code>x + 1 > x</code>, and it thinks: a signed number may never overflow, so that’s always true, and it takes out your check. You’d put that check in because you were being careful.</p>
<p>So don’t rely on your eyes. Let somebody watch:</p>
${o.pre[4]}
<p>It’s about half as fast then, and it stops at the first forbidden step, and shows you the line. Use that for all of your tests. But it only sees what really happens. If it’s quiet, that doesn’t prove anything.</p>

<h3>9. Twenty files</h3>
<p>With one file, you can type that line. With twenty of them you won’t want to. So there’s CMake. You write down what’s made out of what, and it works on every system:</p>
${o.pre[5]}
<p>It isn’t a pretty language. People complain about it, and then they use it. Keep two builds. One’s slow and watches everything, and the other one’s fast. And run your tests in both, because there are mistakes that only show up in the fast one. Those are usually the ones from the page before.</p>

<h3>10. What he would have said</h3>
<p>Now go back through this module with your Rust glasses on. The address after the vector’s moved. The number that’s given back twice. The reference to something that’s gone. Which of those would he have let you write?</p>
<p>None of them. And still, people write games in C++, and good ones. Because it’s where the engines are, and the tools, and thirty years of code. And because now and then you really do want to do something that he’d never allow. So it’s good to be able to do both, and to know what you’re giving up.</p>
<p>Take ten variables out of some program, and say for each where it lives, and until when. If you can do that without hesitating, you’re through the worst of it.</p>
${more(`${a('https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines', 'The Core Guidelines')}, look up R.1, C.20 and C.21, and ${a('https://en.cppreference.com/', 'cppreference')}, which you’ll have open all day.`)}

<h3>11. Dangerous strings</h3>
<p>One more, because it’s new and it looks so modern. A <code>string_view</code> is a window onto a text. You know that from Rust, it’s a <code>&amp;str</code>. And then somebody writes this:</p>
<pre>string_view v = get_name();</pre>
<p>If <code>get_name</code> gives back a string, that string lives exactly until the semicolon. And then v is a window onto a house that isn’t there. It compiles. It’s one line. In Rust it would’ve been an error with a little arrow.</p>

<h3>12. Saying it out loud</h3>
${ask('What is RAII?', 'A resource belongs to an object. The constructor gets it and the destructor gives it back, and since C++ always runs the destructor at the end of the scope, also after an early return or an exception, nothing’s left open. So memory, files, locks and GPU objects are all held by small types, and in normal code there’s no delete. If everything inside a class is such a type, I don’t have to write any of the five special functions.', 'What does a destructor do if closing fails?')}
${ask('What is the difference between copying and moving?', 'A copy makes a second, independent thing. A move takes over what’s inside and leaves the source empty but valid. For a vector that’s three pointers in place of a million elements. std::move itself only marks something as free to be taken from. Types with one owner, like unique_ptr, can only be moved. And moves should be noexcept, or a growing vector copies.', 'What may you do with something you’ve moved from?')}
${ask('Your C++ program crashes now and then. How do you proceed?', 'I build it with the address and undefined sanitizers and run the tests, and a run that’s as close as possible to the crash. Usually that shows a use after free or an index past the end, with the line. I look for pointers and references into containers that grow, and for threads, and for those there’s the thread sanitizer. Then I make the smallest case that fails, repair the ownership and not the symptom, and keep the case as a test.', 'It only crashes in the release build. What does that tell you?')}`,
project: { name: 'slotworld', goal: 'A small world in C++ in which things appear and disappear, and no address is ever wrong.', stages: [
 ['X1-2', 'a hundred lamps', '<p>Start a project with three files. Write a type for something that has to be given back, a log file for instance. And then a <code>World</code> with a hundred lamps in it. Let something blow up in the middle, and see if everything’s tidy.</p>', ['There’s no <code>new</code> and no <code>delete</code> in it.', 'The sanitizer’s quiet, also when an exception’s thrown.']],
 ['X1-3', 'a million times', '<p>Lamps are made and taken away, at random, a million times. And there are people who remember one of them by its handle. What happens when somebody asks for a lamp that’s long gone?</p>', ['An old handle’s recognized, every time.', 'Nothing’s copied that only had to be moved.']],
 ['X1-4', 'two builds', '<p>CMake, a build that watches and one that’s fast, and tests for both. And let a machine do it each time that you push.</p>', ['Both builds run on GitHub, with g++ and with clang++.', 'Every warning’s an error.']],
 ['l11', 'without words', '<p>In the README there’s a drawing of the places, before and after somebody’s moved out and somebody else has moved in. If it’s any good, you don’t need to explain the handle.</p><p>And write down what each of the sanitizers found while you were building it. There was something.</p>', ['The drawing explains the handle without words.', 'I explained RAII out loud, with an example from my own code.']]] },
tasks: {
'X1-2': { title: 'It closes itself', task: 'An open file that closes itself, whatever happens. You can hand it on. You can’t copy it, because then it would be closed twice.</p><p>Only opening and closing first, with a pair of braces around it. Then try to copy it. The compiler should refuse. And moving comes last.', teach: `
<p>Write <code>handle.h</code> with a class <code>Handle</code>:</p>
<ul><li><code>explicit Handle(const char* path)</code> opens with <code>fakeos::open</code></li><li>the destructor closes with <code>fakeos::close</code>, if there’s anything to close</li><li>copying is deleted</li><li>moving hands the file on and leaves the old one empty, so that <code>valid()</code> is false</li><li>if it’s moved onto one that already has a file, that one’s closed first, and it survives being moved onto itself</li><li><code>get()</code> gives back the number, and <code>release()</code> gives it away without closing</li></ul>
<p>The checker counts each time that something’s opened or closed, also in a <code>std::vector</code> that’s growing.</p>`,
  hints: ['Write <code>release()</code> first. Both of the moves can use it.'],
  done: ['11 of 11, and the sanitizers had nothing to say.', 'I took out the <code>noexcept</code>, and saw what the vector does then.', 'I wrote the same with <code>std::unique_ptr</code> and a deleter of my own, and know which I like better.'] },
'X1-3': { title: 'Somebody else lives there now', task: 'In a game, things come and go all the time. You remember “number 5”, and later it’s a different one. Build a container that notices.</p><p>Place 5’s in use. Then it’s empty. Then it’s in use again. Give it a counter that goes up each time. And who’s still got the old number?', teach: `
<p>Write <code>slotmap.h</code> with <code>struct Handle { uint32_t index, generation; };</code> and a template <code>SlotMap&lt;T&gt;</code>. It has <code>insert</code>, <code>get</code>, which gives a pointer, or <code>nullptr</code> if the handle’s old or unknown, and <code>erase</code>, <code>size</code> and <code>for_each</code>.</p>
<p>Keep the places in a vector. Each has maybe a value, and its counter. And there’s a list of the free ones. When something’s taken out, the counter goes up. The checker does 50,000 random things, and compares you with something simple.</p>`,
  hints: ['<code>std::optional&lt;T&gt;</code> is a value, or nothing.', 'You’re giving back a pointer. Why’s that all right if it’s used right away, and not if it’s kept?'],
  done: ['6 of 6, and the sanitizers had nothing to say.', 'I worked out how long it takes until a counter’s back where it began, if one place is used 1,000 times a second.'] },
'X1-4': { title: 'A frame for everything', task: 'A proper project. A library, tests, one build that finds mistakes, and one that’s fast. You can use it for everything that comes after this.</p><p>Three files: <code>CMakeLists.txt</code>, one header, and a test that fails, on purpose. If <code>ctest</code> tells you that it’s failed, it works.', teach: `
<pre>cmake_minimum_required(VERSION 3.20)
project(native_frame_reader CXX)
set(CMAKE_CXX_STANDARD 17)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
add_library(frame INTERFACE)
target_include_directories(frame INTERFACE include)
add_executable(frame_tests tests/check_frame.cpp)
target_link_libraries(frame_tests PRIVATE frame)
target_compile_options(frame_tests PRIVATE -Wall -Wextra
  $&lt;$&lt;CONFIG:Debug&gt;:-fsanitize=address,undefined&gt;)
target_link_options(frame_tests PRIVATE $&lt;$&lt;CONFIG:Debug&gt;:-fsanitize=address,undefined&gt;)
enable_testing()
add_test(NAME frame COMMAND frame_tests)</pre>
<p><code>cmake -B build-debug -DCMAKE_BUILD_TYPE=Debug</code> gets one build ready, and the same with <code>Release</code> in another folder gets the other. And then <code>cmake --build</code> and <code>ctest</code>, for each of them. With Microsoft’s compiler it’s called <code>/fsanitize=address</code>, and there’s nothing for the other one.</p>`,
  hints: ['<code>$&lt;CONFIG:Debug&gt;</code> is decided for each build, so one file’s enough for both.'],
  done: ['Both build from a fresh copy without a warning, and the tests pass in both.', 'I read one past the end on purpose, and know what each of the builds says about it.'] },
'X1-1': { title: 'What does it say, if anything?', task: 'Small programs. Some of them print something. Some are stopped by a tool. And some are wrong, and nobody notices. Which is which?</p><p>At each pointer ask whether the thing’s still alive. Write down where each of them dies. It’s always a brace. Write exactly what’s printed, with single spaces between the words. Write <code>ASan</code> or <code>UBSan</code> if that one stops it, and <code>undefined</code> if it’s wrong and nobody said anything.', teach: `
<p>The answers come from <code>g++ -std=c++17 -O0 -fsanitize=address,undefined</code>. Some of them use a type <code>N</code>, and it says something when it’s copied, moved or thrown away.</p>`,
  hints: ['They’re thrown away in the opposite order from how they were made.'],
  done: ['I wrote all of them down before I looked.', 'I read one report of the address sanitizer line by line: who touched it, where it had been freed, and where it had been made.', 'I repaired the last program.'] },
'X1-5': { title: 'Once more, in C++', task: 'You’ve written the reader for messages in JavaScript. Now the same, in C++, and from an empty file. Afterwards you’ll know what the other language had been doing for you.</p><p>Write <code>encode</code> for “hi”: 0 0 0 2 h i. Then the reader, and it gets that byte by byte. Don’t think about speed yet.', teach: `
<p>Write <code>frame.h</code> with <code>encode</code> and a class <code>Decoder</code>, as the first lines of the checker say. It’ll send random messages in random pieces, 200 times. And then it sends one megabyte, one byte at a time. If you copy the whole buffer for each byte, that’s about 2<sup>39</sup> bytes, and you can go on vacation.</p>`,
  hints: ['Remember how far you’ve read, and only throw away the front part now and then.'],
  done: ['5 of 5, and the sanitizers had nothing to say.', 'I know of a place where C++ made me decide something that JavaScript decides by itself.', 'I know of a mistake that one of the two languages finds, and the other doesn’t.'] }
}
});
}

{
const o = OLD('X2');
BOOK('X2', {
why: `Here are two programs, and they do exactly the same sums. One takes nine milliseconds and the other takes four. Nobody’s written anything clever. In the second one things only lie in a different order. And then somebody uses four threads, and it gets <i>slower</i>. You’re going to take one calculation and make it as fast as your computer can do it, and at each step you’ll say beforehand what it’ll bring, and why. You can work that out, by counting. And at the end there’s something about two threads and one memory that is hard to believe until you’ve seen it. It goes with MIT’s 6.172, lectures 7 and 14 to 17. Many of the programs here are little models in Python, so that you can run them right away.`,
order: '1 X2-1b 2 X2-1 3 4 X2-3 5 X2-2 6 7 X2-4 8 9 10 X2-5 X2-6 X2-7 11 12 v',
lesson: `
<h3>1. Count the lines</h3>
<p>There are two million particles in a game. For each of them there’s a place and a speed, six numbers with four bytes each, and whether it’s alive, that’s one, and 39 bytes of this and that. In each picture, every one of them moves a little.</p>
<p>You know that memory comes in lines of 64 bytes. So don’t count the sums. Count the lines:</p>
${o.pre[0]}
<p>If each particle’s all together, you get 64 bytes for each, and you look at 25 of them. If all the x are together, and all the y, then everything that comes is something that you need. We measured it, in C++. 8.7 and 3.6 milliseconds. That’s 2.4 times, and the counting had said 2.56.</p>
<p>So is that always better? No. If somebody asks for one particle, and wants to know everything about it, then it’s one line in the first way and seven in the second. Ask what’s used <i>together</i>.</p>

<h3>2. Nothing, seven times</h3>
${cpp('Guess the three sizes first.', o.pre[1])}
<p>The same three things, and it’s 24 or 16. A number with eight bytes wants to stand at an address that you can divide by eight. So in A there’s one byte, and then seven times nothing. And at the end there’s seven times nothing again, because the next one has to fit as well. Put the large ones first, and the gaps are gone.</p>
<p>And the third one’s 64, for one little number. That’s on purpose, and you’ll see why in a moment.</p>

<h3>3. Two people and one notebook</h3>
<p>Two threads, and each has its own counter. They’ve got nothing to do with each other. And it’s slow. Terribly slow. Why?</p>
<p>The counters are next to each other, and so they’re in the same line. And a line belongs to one processor at a time, if he wants to write. So he takes it. And then the other one wants it. It’s like two people who share a notebook, and each writes on his own page, and they spend the whole day passing it back and forth. It’s called <b>false sharing</b>. The result’s right, and that’s why nobody finds it.</p>
<p>So give each of them a notebook. That’s the 64.</p>

<h3>4. Three ways to count to 200,000</h3>
<p>And if it really <i>is</i> the same number? You’ve had that in Python. In C++ it’s worse. If two threads touch the same place, and one of them writes, and nothing says who’s first, then the whole program may do anything. Not only “sometimes the old number”. The compiler’s allowed to read it once and never look again.</p>
${cpp('Two threads count. Three ways. Which of the results are right, each time?', o.pre[2], '-pthread ')}
<p>All three. And the third one’s by far the quickest. Each counts for himself, and they add it up at the end. If you can share nothing, share nothing.</p>
${box('“If there’s at least 10, take away 10”, and the balance is an atomic. Is that safe?', 'No. Each of the two steps is, and both of them together aren’t. Somebody else can take in between. You need a lock, or compare_exchange in a loop.')}

<h3>5. Who goes home last?</h3>
<p>It takes a lot longer to hire somebody than to do a small job. So hire four, and give them work from a list. That’s a <b>pool</b>, and there are three things that make a good one. The list has a limit. If a job blows up, whoever’s waiting for it hears about it. And then there’s closing time.</p>
<p>Closing time’s the hard part. Nobody brings anything new. What’s on the list gets done. And then wake up everybody who’s asleep, because they’re waiting for work, and there won’t be any. And then wait until the last one’s out of the door. If you forget to wake them, your program never ends, and it’ll only happen one time in a thousand.</p>

<h3>6. Sixteen, or eight, or nothing</h3>
<p>You’ve got a long list of numbers, and you add them up with two threads. And then with three. It’s the same numbers.</p>
${o.pre[3]}
<p>And it’s three different results! If you add 1 to ten million billion, you get ten million billion. There’s no room for the one. So it depends on who’s added to whom first. You’ve seen it with 0.1 and 0.2.</p>
<p>Is that bad? If you’d like to play back a game and see exactly the same thing, it is. So fix the <i>pieces</i>, and not the number of people. Always a thousand numbers in a piece, and then add up the pieces in order. Who’s done which one doesn’t matter.</p>

<h3>7. Three loops, in any order</h3>
<p>You multiply two tables of numbers. There are three loops, one inside of the other, and you may put them in whatever order you like. The result’s the same. The time isn’t:</p>
${o.pre[4]}
<p>In the first one, the innermost loop goes <i>down</i> a column, and each number’s in another line. In the second it goes along the rows, and seven neighbors come along for free. And in the third, two of the three tables are walked the wrong way. It’s the walk through the photo, from a long time ago, only that here it’s three at once.</p>
<p>It gets better still if you work in little tiles that fit into the cache. But how large should they be? That depends on the machine. So here’s the elegant way. Cut it into four quarters. And cut those into four. And so on. At some point a piece fits, into <i>any</i> cache, and you didn’t have to know how large it was.</p>
<p>They’re honest about it in the lecture. There are far fewer misses, and often you only save a little time, because the processor’s clever and fetches the next line beforehand.</p>

<h3>8. The longest chain</h3>
<p>How much faster can it get, with ever more people? Two numbers will tell you. How much is there to do, all together? And how long’s the longest chain of things that have to wait for each other? However many people you’ve got, it’ll never be faster than that chain.</p>
<p>And then you have to hand it out. Here’s a picture with sixty rows, and fifteen of those are hard:</p>
${o.pre[5]}
<p>If everybody gets a quarter of it, three of them are standing around and watching the fourth, who got the hard part. If it’s handed out row by row, then whoever’s done takes the next one. But don’t make the pieces too small. At some point you’re spending all day handing things out.</p>

<h3>9. Both of them read zero</h3>
<p>And now the thing that nobody believes. There are two numbers, x and y, and both are 0. One thread writes a 1 into x and then reads y. The other one writes a 1 into y and then reads x. Can both of them read 0?</p>
<p>Think about it properly. One of them’s first. So the other one has to see it. It can’t happen.</p>
${o.pre[6]}
<p>It happens on the computer that you’re sitting at. When a processor writes, it puts that into a little box first, and goes on, because memory’s so slow. So its reading overtakes its writing. And both of them have a 1 in the box, and both of them see a 0.</p>
<p>You saw that in the module about the pipeline, as a promise. You can see it for real, with two threads and a million tries.</p>

<h3>10. So never build your own lock</h3>
<p>“I’ll just use a flag. I set mine, and then I look at yours.” That’s exactly those four lines from the page before. And both of you will walk in.</p>
<p>So take what the language gives you. A <code>mutex</code>, and <code>std::atomic</code> with its normal setting. Those tell the processor to wait in the right places. There are weaker settings too, and they’re for people who can prove what they’re doing. On paper. I mean that.</p>
<p>And run your tests once with <code>-fsanitize=thread</code>. It notices when two threads touch the same thing and nothing says who’s first, even if it came out right this time, by luck.</p>
${more(`${a('https://ocw.mit.edu/courses/6-172-performance-engineering-of-software-systems-fall-2018/', '6.172')}, and ${a('https://en.cppreference.com/w/cpp/atomic/memory_order', 'cppreference about the order of memory')}, for looking things up.`)}

<h3>11. Where does it bend?</h3>
<p>You’ve measured it with 1, 2, 4 and 8 threads, and you’ve drawn the curve. At first it goes up nicely. And then it bends. There are only a few things that it can be, and you can tell them apart.</p>
<p>There’s a part that can’t be divided. Then it bends gently, and you can work out beforehand where it’ll end. Or they’re fighting over something, a lock, or a notebook. Then it may even go <i>down</i>. Or memory’s simply full, and there’s one street to it for all of them. Then more people only make a longer line. Try the same with a calculation that hardly needs any memory. If that one goes up straight, you’ve got your answer.</p>

<h3>12. Saying it out loud</h3>
${ask('Your program doesn’t get faster with more threads. Why could that be?', 'There may be a part that can’t be divided, and Amdahl’s law says what that costs. The pieces may be uneven, so everybody waits for one. They may be fighting over a lock or over a cache line that they don’t know they share. Or memory’s the limit, and that doesn’t grow with the cores. I’d measure with 1, 2, 4 and 8, draw the curve, and change one of those at a time.', 'It’s faster with four threads and slower with eight. What do you think of first?')}
${ask('What is a data race, and is an atomic enough against it?', 'Two threads touch the same memory at the same time, at least one writes, and nothing orders them. In C++ that’s undefined behavior for the whole program. An atomic removes the race on that one variable. It doesn’t protect a rule about two steps or two variables, like “check, and then take”. For that I need a lock, or a compare-exchange loop. Best is not to share at all.', 'Can there be a wrong result without a data race?')}
${ask('Array of structures or structure of arrays?', 'It depends on what’s used together. If a loop goes over all of them and only needs a few fields, separate arrays are better: each cache line’s full of useful data, and the compiler can use vector instructions. If I visit single objects and need all of it, one structure each is better. I count the cache lines for both, and then I measure.', 'And if you need both?')}`,
project: { name: 'fourtimes', goal: 'One calculation, made as fast as your computer can do it, with an explanation for every step.', stages: [
 ['X2-1b', 'only the order', '<p>Take something with a lot of data. The light in your renderer, or a million particles. Write it simply, and measure it. And then change nothing but how it lies in memory. Count the lines first, and write down what you think it’ll bring.</p>', ['My guess and my measurement are both in the README, also if they don’t agree.']],
 ['X2-2', 'and now four people', '<p>Use your pool. Measure it with 1, 2, 4 and 8 threads, and draw the curve. Draw the straight line beside it, the one that you’d have liked. Where does it bend?</p>', ['The thread sanitizer’s quiet.', 'I can say what’s holding it back: the work, the handing out, or the memory.']],
 ['X2-4', 'the same bits', '<p>And now make it so that the result’s the same down to the last bit, however many threads there are. Try all of them, from 1 to 16.</p>', ['The hash of the result’s the same for all of them.']],
 ['X2-7', 'one page', '<p>From the first version to the last. Each step has a number, and a reason. One page.</p><p>Somebody’s going to ask you, “Tell me about something that you’ve made faster.” You take out this page.</p>', ['Each step has a number and a reason.', 'I explained the curve out loud, without notes.']]] },
tasks: {
'X2-1b': { title: 'All together, or all the x', task: 'A million particles, stored in two ways. Each with everything that belongs to it, or all the x together, and all the y. It’s the same calculation, and one’s clearly faster.</p><p>How many particles fit into 64 bytes, in each of the two, if you only count what the loop really needs? There’s your guess.', teach: `
<p>Write <code>layout.h</code>, as the first lines of the checker say. Both functions move each living particle by its speed times dt, and give back the sum of x over the living ones. It compares the two sums before it measures anything.</p>`,
  hints: ['If the loop’s simple and never stops early, the compiler can do several at once.'],
  done: ['It says that I’ve passed, and I have both times, with the machine and the settings.', 'I worked out how many lines each of them reads.', 'I measured it with <code>-O0</code> as well, and know why it’s different then.'] },
'X2-1': { title: 'How large is it?', task: 'How many bytes does this take? Work it out by hand, and then ask the compiler.</p><p><code>struct { char a; int b; }</code>. The char takes 1. Then there are 3 with nothing in them, so that the int can stand at 4. So it’s 8, and not 5. The answers come from g++ 13 on Linux.',
  hints: ['Each of them begins at a multiple of its own size. And the whole thing’s a multiple of the largest.'],
  done: ['I wrote all of them down before I looked, and drew the gaps for each that I’d got wrong.', 'I put the fields of <code>ParticleAoS</code> into a better order, and know how many bytes that saves.'] },
'X2-3': { title: 'Some are missing', task: 'This one counts with several threads, and at the end some are missing. Let a tool show you where, and repair it, without making it slow.</p><p>Run it ten times, and write down the sums. They’re all different! And then the tool. It names two lines. Explain in one sentence what happens between them.', teach: `
<p>Start with this, in <code>histo.h</code>:</p>
<pre>inline void histogram(const std::vector&lt;int&gt;&amp; v, std::vector&lt;long&gt;&amp; bins, int threads) {
    std::vector&lt;std::thread&gt; ts; size_t n = v.size();
    for (int t = 0; t &lt; threads; ++t) ts.emplace_back([&amp;, t] {
        for (size_t i = n * t / threads; i &lt; n * (t + 1) / threads; ++i) ++bins[size_t(v[i])];
    });
    for (auto&amp; th : ts) th.join();
}</pre>
<p>Then try three repairs, and measure each: a lock around the adding, <code>std::atomic&lt;long&gt;</code>, and a list of its own for each thread, which are added up at the end.</p>`,
  hints: ['<code>++x</code> reads, adds and writes. In which order do two of them lose one?', 'Two threads with different counters in the same line are still passing the notebook.'],
  done: ['4 of 4 without a warning, with the last of the three.', 'I have all three times, with <code>-O2</code> and without the sanitizer, and can explain their order.'] },
'X2-2': { title: 'Closing time', task: 'A team that takes work from a list. The list has a limit, nothing that goes wrong is lost, and in the end everybody goes home properly.</p><p>One thread and one job first, and no limit. Then two threads. And then closing time. Somebody’s asleep, and you’d like to stop. That’s the hard part.', teach: `
<p>Write <code>pool.h</code>, with what’s at the top of the checker. There’s one mutex, and two conditions to wait for: “it isn’t empty” and “it isn’t full”. There’s a list of functions. And for each job a <code>std::packaged_task</code>, and its future has the result in it, or what went wrong. At the end: set a flag, wake everybody, let the list run empty, and join.</p>`,
  hints: ['Wait in a loop that asks again. Why isn’t asking once enough?', '<code>std::function</code> wants to be copied, and <code>std::packaged_task</code> can’t be. A <code>std::shared_ptr</code> to it can.'],
  done: ['5 of 5, and the thread sanitizer’s quiet.', 'I can say what happens if somebody keeps the lock while he’s doing the job.'] },
'X2-4': { title: 'Down to the last bit', task: 'The same simulation with 1, 2 or 8 threads has to give exactly the same, down to the last bit. It won’t do that by itself.</p><p>In Python: <code>(0.1 + 0.2) + 0.3 == 0.1 + (0.2 + 0.3)</code>. It’s False. So now you know why it mustn’t depend on how many threads there are. Write <code>sim.h</code> with <code>step</code>, as the checker says.',
  hints: ['Add up pieces that are always equally large, and then the pieces, in order.', 'If you add in <code>double</code> the error gets smaller. Does it stop depending on the order?'],
  done: ['6 of 6 without a warning.', 'I have three numbers for which the two orders give different results.', 'I looked up what <code>-ffast-math</code> allows, and know why I don’t want it here.'] },
'X2-5': { title: 'perflab, parts 3 and 4', task: 'In part 3 you build a cache in software, and see why the order of three loops decides how fast it is. In part 4: how much can threads bring at most? And what strange things can happen when two of them write?</p><p>A table lies in memory row by row. Go along a row and count how often you need a new line, with 8 numbers in each. And then go down a column. Once in eight, and every single time.', teach: `
<p>It’s the same <code>perflab.py</code> as before. <b>Part 3:</b> your multiplying doesn’t touch any memory. It calls <code>fma(i, j, k)</code>, and the checker makes three addresses out of that, and sends them through its own cache. Before you run it, guess which of the six orders will be the best.</p>
<p><b>Part 4:</b> for <code>outcomes</code>, give each thread its little box, as a queue. Taking one thing out of a box is a step that can happen at any moment. And remember where you’ve been, or it’ll never end.</p>`,
  hints: ['For the cache, an ordered dict is enough. If it’s in there, move it to the end.', 'If somebody reads, he looks in his own box first, and from the back.'],
  done: ['3 of 3 for part 3 and 3 of 3 for part 4, and both pass ten times in a row with new seeds.', 'I have the numbers for ijk, ikj, my best tile and the quarters, and know why the quarters don’t need to know a size.', 'I found the result with the two zeros.'] },
'X2-6': { title: 'With a pencil', task: 'Eleven questions about caches, threads and the order of memory.</p><p>To warm up: a hundred seconds of work, and ten of those can’t be divided. However many people you have, it’s never less than ten. So ten times as fast is the most that there is.',
  hints: ['For how many sets there are, divide the size of the cache by the size of a line times how many ways it has.'],
  done: ['I checked every answer, and for each miss I found the step where it went wrong.'] },
'X2-7': { title: 'Eight cores, three times as fast', task: 'Your program uses eight cores and it’s only three times as fast. Why? Explain it as somebody would who knows, with measurements, in under a page. Take something of your own. How much work is there, and how long’s the longest chain? How does it walk through memory? What do the threads share, and how do you know that it’s safe? What’s holding it back now, and what would you change first?</p><p>Measure it with 1, 2, 4 and 8, and draw the curve. Where does it bend? Write down three suspects: a part that can’t be divided, the memory, and a lock.',
  hints: ['If there’s far more to do side by side than you have cores, and it’s still slow, look at the memory, and at what they’re fighting over.'],
  done: ['I wrote it before I looked at the list, and marked it afterwards.'] }
}
});
}

{
const o = OLD('H1');
BOOK('H1', {
why: `In the year 2000 there was a phone with 128 kilobytes of memory. That’s the Nokia 3310. A single photo from your phone today would fill that thirty times. And it had a menu, and messages, and a phone book, and a snake. How do you live in so little room? You learn to count. On something that small you can understand <i>all</i> of it, down to each byte, and there aren’t many places left where you can say that. So you’re going to make the whole memory plan for such a phone, and you’ll write three different ways of handing out memory, in C and in Rust, and then you’ll let them run for three months, in ten seconds, until they break. It’s from MIT’s 6.172 and 6.004, and from the public papers of three phones.`,
order: '1 2 3 H1-2 4 5 H1-1 6 H1-3 7 8 H1-4 9 H1-5 10 H1-6 H1-7 H1-8 11 12 v',
lesson: `
<h3>1. Megabit isn’t megabyte</h3>
<p>Here are three phones:</p>
${o.tab[0]}
<p>And right at the beginning there’s a trap. Chips are sold in <i>bits</i>. In the service manual of the Nokia it says “1 Mbit”. If you read that quickly, you think, well, a megabyte. Divide it by eight. It’s 128 kilobytes.</p>
<p>We’ll be living in the first two rows. In the third one there’s a real operating system, and you’ve built one of those already, more or less.</p>

<h3>2. A bucket with a hole in it</h3>
<p>How do you hold on to a bit? There are three ways, and each of them explains how you have to write your programs.</p>
<p>Two switches that hold each other in place. You’ve built that one. It takes six transistors for each bit, and it’s quick, and it’s large, so there’s never much of it. Or a tiny bucket with some charge in it. It’s very small, only that the bucket has a hole. Every few hundredths of a second somebody has to go along all of them and fill them up again. And then there’s flash. There the charge is behind a wall, and it stays for years, without any power. But each time that you write, the wall gets a little worse. After ten or a hundred thousand times, that’s it.</p>
<p>So everything that never changes stays in the flash. And in C that’s one small word, <code>const</code>, in front of a table. It can decide whether your program fits at all.</p>
${box('A phone writes the time into flash, once a second. The cell stands it 100,000 times. How long does it live?', '28 hours. So write rarely, and always somewhere else, so that all of them wear out evenly.')}

<h3>3. Five million</h3>
<p>You read byte number 5,000,000. Where <i>is</i> that? In the plans of the Neo you can find it. There are two chips. And the number’s just cut into pieces, like a phone number with its area code:</p>
${o.pre[0]}
<p>This bit says which chip. Those ten say which column, and those thirteen which row. And a whole row’s opened at once, 4 KB, and that takes a while. So whoever goes along in order opens a new one every 1,024 numbers. And whoever jumps 4 KB each time opens one <i>each time</i>.</p>
<p>That’s why you’ve been told over and over to keep things together. You can see it now, down to the wire.</p>
<p>(We worked this out from the sizes, and from the names of the lines in the plan. The manual of the processor would say for sure, and we don’t have it.)</p>

<h3>4. When do you find out?</h3>
<p>You want to keep something. There are four places for it, and the most important thing about each of them is when you find out that it’s full:</p>
${o.tab[1]}
<p>With the first two you find out while you’re sitting at your desk. The fourth says no, maybe after three weeks. And the third one doesn’t say anything. It grows, and it writes over something else, and then the phone does something strange that nobody can explain.</p>
<p>So on a small machine you put as much as you can at the top of that table. And you keep a <b>budget</b>, like a family that doesn’t have much. Who needs how much, and always for the worst day.</p>
<p>The screen of the Nokia is 84 by 48 dots. That’s 504 bytes, and that’s less than half a percent. A screen like on the Neo would take five times as much as the whole phone has. So somebody decided on that screen, and with that, nearly everything else was decided.</p>

<h3>5. Three percent, for typing in another order</h3>
<p>You know about the gaps. Here’s a contact:</p>
${o.pre[1]}
<p>The same nine bytes, and it’s 16 or 12. So what? You’ve got gigabytes. But here there are a thousand contacts, and it’s 4,000 bytes, and that’s three percent of everything that there is. And all that you did was to write the lines in another order.</p>

<h3>6. The free ones know each other</h3>
<p>Now we hand it out ourselves. The simplest way is a number that says how far it’s been used. Take some, and it goes up. Give it back, and it goes down. It’s wonderfully quick, and you can only give things back in the opposite order.</p>
<p>If all the pieces are the same size, you can do it in any order. You only need to know which ones are free. Where do you write that down? You’d need a list, and a list takes room. And then somebody had a lovely idea. Write it into the free pieces <i>themselves</i>. Nobody’s using them!</p>
${o.pre[2]}
<p>Each free one says where the next one is. The list doesn’t cost a single byte. And taking one and giving one back takes the same tiny amount of time, always, whatever’s happened before. And if there’s one free, then the next one who asks gets it. No other way can promise you that. What it costs is the room in each piece that nobody uses.</p>

<h3>7. Any size at all</h3>
<p>And if you need nine bytes now, and three hundred later? Then the pieces are one behind the other, and each has a small label in front: how large, and is it free? If you want some, look for one that’s large enough, and cut off the rest.</p>
<p>And when it’s given back, look to the left and to the right. Are those free, too? Then make one out of them. If you forget that, it crumbles. After a day you’ve got nothing but crumbs.</p>
<p>Draw it before you write it, with three pieces. The middle one’s given back. Then the left one. What has to happen? And now the right one. That’s the whole exercise, and it’s easy to get two of the three right.</p>

<h3>8. Three weeks</h3>
<p>But putting neighbors together doesn’t help against this:</p>
${o.pre[3]}
<p>Half of it’s free. Four kilobytes! And nobody can get a hundred bytes. All the holes are 64 bytes long, and between each two of them somebody’s sitting.</p>
<p>It’s called fragmentation. And now think of a phone that’s been on for three weeks, and all of a sudden it can’t open a message. You turn it off and on again, and it works. “It does that sometimes.” No test that takes five minutes will ever find it. That’s why your project lets three months go by.</p>

<h3>9. Move over</h3>
<p>Couldn’t you just push them all together? Then the little holes would become one big one. You could, if it weren’t for everybody who’s got an address on a slip of paper.</p>
<p>So don’t give anybody an address. Give him a <i>number</i>, and keep a table: number 5 is at 1,200 at the moment. If something moves, only the table changes. It’s a handle, you’ve met those in the slot world.</p>
<p>And so you have to ask each time. And while you’re working on it, you have to say “hold still”, and when you’re done, “you can move now”. Whoever forgets to say that’s nailed it to the floor for ever. And whoever keeps the address a bit longer has a bug that only shows up the next time that somebody tidies up. The first Macintosh worked like that, and the first Windows, and a whole generation of programmers has gray hair from it.</p>
${more(`${a('https://www.bunniestudios.com/blog/2014/from-gongkai-to-open-source/', 'How two engineers found out what’s inside the MT6260')}. It reads like a detective story.`)}

<h3>10. What he won’t let you do</h3>
<p>In C you can use a piece after you’ve given it back. You can give it back twice. You can keep it when the whole pool’s gone. The checker will try to catch you, and it’ll catch some of it.</p>
<p>And then you write the same in Rust, and you get a box that’s only borrowed from the pool. It gives itself back. Twice? There’s no way to even write that. Afterwards? It doesn’t compile. And it costs no byte and no instruction.</p>
<p>What he can’t do is make a full pool larger. But it’s in the type that it may be full. So you have to think about it, whether you’d like to or not.</p>

<h3>11. What the user hears</h3>
<p>When you’ve made your plan, go through it once more and ask of each line: and if <i>that’s</i> full? What does the person see who’s holding the phone?</p>
<p>“No room for messages. Delete some.” He’ll understand that. He’ll even be a bit annoyed with himself. “Error 17” is different. And a phone that just turns itself off in the middle of a call is different again. So besides how much room each of them gets, you’re also deciding who may be told no, and when. A snake can be told no. An incoming call can’t.</p>

<h3>12. Saying it out loud</h3>
${ask('Pool or heap on a small system?', 'A pool wherever things are the same size and I know how many there’ll be at most. Taking and giving back takes constant time, it can’t fragment, and the worst case is a multiplication. What it costs is the unused rest in each block. A heap only for things whose size really varies, and then with a limit, and I let it run for a simulated month and watch the largest free block. And whatever’s known beforehand is static.', 'Messages have between 1 and 160 characters. What do you take?')}
${ask('40 KB are free, and a request for 2 KB fails. Why?', 'They’re in pieces. The sum’s 40 KB, and no single hole has 2 KB. That’s external fragmentation. I’d print the list of free blocks, and check that neighbors are merged. If they are, then it’s long-lived small things between short-lived ones. I’d move those into pools, allocate the long-lived ones at the start, or use handles so that blocks can be moved.', 'How would you have noticed it before the customer did?')}
${ask('What does volatile or const do for memory in C on a small device?', 'const on a global table lets the linker leave it in flash, so that it takes no RAM. That can be the difference between fitting and not. volatile says that the value can change without the program doing it, like a hardware register, so the compiler has to read it every time. It doesn’t make anything atomic, and it’s no substitute for a lock.', 'Where do you see how much RAM your tables take?')}`,
project: { name: 'tinyphone memory', goal: 'The complete memory plan of a small phone, with your own managers, tested until they break.', stages: [
 ['l5', 'the household book', '<p>You have 128 KB. Make a table. Who needs some, how much on his worst day, and where does he live? Let a small program add it up, and compare it with <code>sizeof</code>. If somebody makes a struct larger next month, it should complain.</p>', ['After adding everything up, there’s still room for the stack.', 'If a struct gets larger, the program complains.']],
 ['H1-4', 'three months in ten seconds', '<p>Write a little simulation of a day. Messages come and are deleted. Somebody looks up a number. Somebody plays snake. And then let ninety of those go by, once with your pool and once with your heap. Draw how large the largest hole is, over time.</p>', ['The curve’s in the README.', 'I know what fails first, and on which day.']],
 ['H1-6', 'the same, with somebody watching', '<p>Put your Rust version beside it, or take it instead. And then try to make the old mistakes, and see what he says.</p>', ['There are three things that Rust wouldn’t let me write, with the numbers of the errors.']],
 ['l11', 'who may be told no', '<p>The README has the budget, the curve, and a decision: this one for that, and that one for this, and why. And for each place that can fill up, one sentence that the person with the phone would see.</p>', ['My decision names a failure that one could explain to a user.', 'I explained fragmentation out loud, with a drawing.']]] },
tasks: {
'H1-2': { title: 'Where’s byte five million?', task: 'Follow an address into the chips of an old phone. Which chip, which bank, which row, which column? And count how often a new row has to be opened, because that’s what’s slow.</p><p>Take address 5. That’s 101. Look up what each of those bits means. And then take two addresses that are in the same row.',
  hints: ['To get a piece of it: shift to the right until it’s at the end, and then mask off what’s too much.', 'For each bank you only have to remember one number, and that’s the row that’s open.'],
  done: ['All six checks pass.', 'I looked for the data lines and for ADD25 and ADD26 in the plan, and wrote down what I found, or that it isn’t clear.'] },
'H1-1': { title: 'Where does each field go?', task: 'Where exactly do the fields of a record lie? And in which order do they waste the least?</p><p>char, int, char takes 12. int, char, char takes 8. Draw both, box by box, and you’ve got the rule.',
  hints: ['Before you put one down, go up to the next multiple of its size.', 'If each one’s size divides the one before it, how large can a gap be?'],
  done: ['All four checks pass, and I can say why nobody can beat my order.'] },
'H1-3': { title: 'It’s written in the empty ones', task: 'A store for boxes that are all the same size, and it needs no list of its own. Each free box says where the next free one is.</p><p>Draw four boxes, all free: 0 → 1 → 2 → 3 → end. Give one away. Give another one away. And now the first one comes back. Where does the arrow point now?',
  hints: ['You need two bytes for it: <code>mem[a] | mem[a + 1] &lt;&lt; 8</code>.', 'For “that’s the end”, take a number that can’t be a box.', 'Somebody brings back a box that’s already free. Go along the list, and look for it.'],
  done: ['All five checks pass.'] },
'H1-4': { title: 'In C', task: 'The same in C, with real addresses. And then somebody who hands out pieces of any size, and puts neighbors together again when they’re free.</p><p>The pool first, you know that from just now. And for the other one draw three pieces, with their labels. The middle one’s given back. Then the left one. What has to happen?', teach: `
<p>Work with a real compiler. On an Android phone there’s one in Termux, <code>pkg install clang</code>, and then it’s <code>clang</code> and not <code>gcc</code>. On Windows, use WSL.</p>
<p>The sanitizers stop you at the first wrong access. But they can’t see if one of your pieces runs over into another, because for them it’s all one big array. That’s what the checker’s guard bytes are for.</p>`,
  hints: ['Write one function that writes the label, and tells the next piece how large this one is. And then use it everywhere.', 'Before you look at the next one, ask if there is one.', 'If a random test fails, you can have it again with <code>SEED=</code>. Then print the list of pieces after every step.'],
  done: ['Part 1 says 4 of 4 and part 2 says 5 of 5, with three different seeds.', 'I wrote down what’s always true after something’s been put together.'] },
'H1-5': { title: 'Move over', task: 'Half of it’s free, but in little holes, and something large doesn’t fit. Old phones just moved things. Build that.</p><p>If something moves, every address is wrong. So you give out numbers, and there’s a table that says where each of them is right now. Draw the table before, and after.', teach: `
<p>Keep the table at one end. Each piece has to know which number it is, so that you can correct the table when it moves. Move them in order, toward the beginning. If one’s being held, it stays, and the ones after it pack up against its end. And the gap in front of it has to be a proper free piece again.</p>`,
  hints: ['If something moves by less than its own length, the old place and the new one overlap.', 'Only tidy up when you’ve looked for a hole and haven’t found one.'],
  done: ['Part 3 says 4 of 4.', 'I know why it has to be <code>memmove</code>, and not <code>memcpy</code>.', 'I measured how much was moved around for a day of my own.'] },
'H1-6': { title: 'In Rust', task: 'The same store, in Rust. Giving something back twice isn’t possible any more, because you can’t even write it.</p><p>Read the types that you’ve been given, and then try. Try to give it back twice. What does he say? After that you know what’s been done for you already, and what’s left.', teach: `
<p>Two of the six tests pass before you’ve done anything. One’s about the size, and the other asks the compiler to refuse some bad programs. The types do that already. Read them until you can say how.</p>
<p>Then write the parts with <code>unsafe</code>. Above each of them there’s a comment, <code>// SAFETY:</code>, and it says what it’s relying on.</p>`,
  hints: ['<code>core::array::from_fn</code> fills an array without needing Copy.', '<code>MaybeUninit::write</code> puts something in without throwing out what was there.', 'In <code>drop</code>, first throw away the value, and then put the place back on the list.'],
  done: ['All six tests pass.', 'Each unsafe block says what it’s relying on.', 'I know which mistakes from the C version don’t compile here, and which ones still would.'] },
'H1-7': { title: 'With a pencil', task: 'Fourteen sums about bytes, rows and wear.</p><p>To warm up: a cell stands it 10,000 times, and it’s erased ten times a day. So after 1,000 days it’s over. Now spread that over a hundred cells. 100,000 days. That ought to do.',
  hints: ['Turn everything into powers of two first.'],
  done: ['I did all of them on paper before I checked, and can explain the ones that were wrong.'] },
'H1-8': { title: '128 kilobytes for everything', task: 'A phone with 128 KB. It needs a picture for the screen, 50 messages, 250 contacts, a snake game, a radio that asks for 40 KB, and stacks for three tasks. Give each of them a place, a size and a reason. And then say what happens when each of them’s full.</p><p>Here’s the question that decides it. What has to be there <i>at the same time</i>? And what never is? A game, and a call that’s coming in?',
  hints: ['Start with what nobody may be refused while he’s on the phone.'],
  done: ['I wrote it before I looked at the list, and marked it afterwards.'] }
}
});
}

{
const o = OLD('H2');
BOOK('H2', {
why: `The screen of that old Nokia has 84 by 48 dots, and each of them’s on or off. That’s all there is. It’s so little that you can follow each step, from the drawing to the glass. And you can still buy it for a few dollars. Look for “Nokia 5110 display”. You’re going to write the program that drives it, in C, and at the end it only sends what’s really changed. You don’t need the real thing, we’ll build one in the terminal. But you’ve got this very same problem in your renderer, you know. How do you show somebody a picture without sending him all of it, sixty times a second?`,
order: '1 2 H2-1 3 4 H2-2 5 6 H2-3 7 H2-4 H2-5 8 9 v',
lesson: `
<h3>1. Lying on their sides</h3>
<p>84 by 48, and one bit for each. That’s 504 bytes. And how are they laid out? Eight dots next to each other, in one byte. That’s what you’d have thought, isn’t it?</p>
<p>No. They’re one <i>below</i> the other. Somebody at that company, a long time ago, found that easier for the chip, and we’re all still living with it. So there are six strips, and each is eight dots high:</p>
${o.pre[0]}
<p>If you want to change one dot, you change one bit, and you leave the other seven alone. But then you have to know what they are. And you can’t ask the chip. The wire only goes one way. So your program keeps the whole picture itself, and that’s called a <b>framebuffer</b>.</p>

<h3>2. It doesn’t line up</h3>
<p>A letter’s eight dots high. If you put it at 16, that’s one byte for each column, and it’s beautiful. And then somebody wants it at 19. Now it’s hanging over two strips, and you have to cut each column in two:</p>
${o.pre[1]}
<p>The top of the byte is bit 0. So if you shift to the left, the picture moves <i>down</i>. That takes a while to get used to. And what falls out at the bottom goes to the top of the next strip. And before that you have to wipe out what was there.</p>
<p>And at the edge, half of it’s outside. Here’s my advice. Write the slow one first, that puts down each dot by itself. You’ll get that right. And then write the quick one, and let the two compete with random pictures. You’ve done that often enough by now.</p>

<h3>3. There is no gray</h3>
<p>There’s black and there’s white. But if six out of sixteen dots are dark, and you squint a little, it’s gray. Which six? If you throw dice, it looks like sand. If you always take the first six, you see stripes.</p>
<p>So take a pattern in which the numbers that come after each other are as far apart as they can be:</p>
${o.pre[2]}
<p>For each dot you compare how dark it should be with a number that only depends on where it is. That’s all. It’s called <b>dithering</b>. Change the pattern to 0, 1, 2, 3 in order, and look at it again. And now you know why games from back then look the way they do.</p>

<h3>4. Four dots wide and all of it yours</h3>
<p>Before we go to the wire, draw something. You need digits, for a clock. And a font’s nothing but a table with a few bytes for each sign. You could download one. Don’t. Take squared paper, and draw the ten digits, five wide and seven high.</p>
<p>You’ll be surprised how hard the 2 is. And the 8 and the 0 have to be different from across the room. When you’ve drawn all ten, look at the phones in your drawer once more. Somebody drew every one of those, dot by dot, and he thought about the 2 as well.</p>

<h3>5. One wire</h3>
<p>The bytes go over one bit at a time, up to four million of them a second. And there’s a second wire that says: this is a command, or this is part of the picture. You only need a handful of commands. Go to strip 3. Go to column 40. Switch on. And there’s one nice thing. After each byte, it goes one column further by itself, and at the end of a strip to the next one. So for a whole picture you just send 504 bytes in a row, and that takes a millisecond.</p>
<p>And when it’s just been switched on, there’s rubbish in its memory. So first you send an empty picture, and <i>then</i> you turn it on. You’ve seen devices that flash up a mess of dots when you switch them on. That’s somebody who did it the other way round.</p>
${more(`${a('https://www.sparkfun.com/datasheets/LCD/Monochrome/Nokia5110.pdf', 'The data sheet')}. It’s 32 pages. Reading one of those is a skill of its own. Start with the table of commands.`)}

<h3>6. Say only what’s new</h3>
<p>A clock. One second’s gone by. Two or three dots are different, and you’re sending 504 bytes. It works! But it takes power, and while you’re sending, nobody can sleep.</p>
<p>So keep two pictures, the one that you want, and the one that’s on the glass. And then only send what’s different. But jumping somewhere costs something as well. So if there’s only one byte in between that’s the same, is it cheaper to jump over it, or to just send it again?</p>
${o.pre[3]}
<p>Five bytes, and it would’ve been 504. Go through them. Jump there, that’s two. Wipe out the old edge, one. Jump to the other side, one. Draw the new edge, one.</p>
<p>Is that really the best that one can do? Each time you just take whatever’s cheaper right now. That isn’t always a good idea, you know that from the coins. But here it’s right. After each byte you’re standing in the same place, no matter how you got there. So nothing that you decide now can hurt you later.</p>

<h3>7. The chip in the terminal</h3>
<p>How do you test a program that drives something, if you don’t have the something? You build it. A little chip in software that takes your bytes. It has a memory with rubbish in it, and it stands somewhere at random, as the real one would. And after each thing that you’ve sent, you compare <i>its</i> memory with your picture.</p>
<p>And then forget something on purpose. Draw directly into the picture that’s supposed to be the one on the glass. Now your program thinks that it’s there already, and doesn’t send it. What do you see? Nothing. What do you hear? Nothing. You’ll meet this one again in your terminal, when a letter just stays there and won’t go away.</p>
<p>Yes, in your renderer it’s the very same thing. Compare the two pictures, and only move the cursor if it pays. It’s as old as terminals.</p>

<h3>8. The next one’s different</h3>
<p>There’ll be another display. It’s larger, and its bytes lie the other way, and when it gets to the end of a row, it doesn’t go on by itself. How much of your program has to go?</p>
<p>Look for three numbers in your code: 84, 8 and 6. Everywhere that you find one, something’s going to hurt. If they’re all in one place, you’ve been lucky, or you’ve been careful. If they’re in the function that draws the snake, you’ve got some work ahead of you.</p>
<p>There’s a line that goes through each such program. On the one side you’re drawing, and on the other you’re talking to a chip. It’s always there. The only question’s whether you know where.</p>

<h3>9. Saying it out loud</h3>
${ask('How would you drive a small display with little memory?', 'I keep a framebuffer in the chip’s own layout, here 504 bytes, and a second copy of what’s on the glass if I can afford it. Drawing only changes the buffer. Then a flush sends the differences, and decides between jumping and sending unchanged bytes by what each costs on the wire. If there isn’t room for a second copy, I remember dirty areas. Fonts and pictures stay in flash.', 'And if not even one framebuffer fits?')}
${ask('How do you test a driver without the hardware?', 'I write the chip as a model: it takes the same bytes, has its own memory and address, and starts with random contents. Then I draw random things, flush, and compare its memory with my picture. I also count the bytes. The one function that really touches the pins is as small as possible, and that one I test on the real thing. What the model doesn’t show is timing and electrical trouble.', 'The model passes and the real one shows nonsense. What do you check?')}
${ask('What is dithering?', 'Showing more shades than the display has, by mixing dots, so that the eye averages them. In ordered dithering each pixel’s compared with a threshold from a small repeating pattern. It’s quick, and it doesn’t flicker when the picture moves. Passing the error on to the neighbors looks better on photos, but it crawls in animation.', 'Which one would you take for your renderer?')}`,
project: { name: 'dotscreen', goal: 'A screen of 84 × 48 dots, in the terminal or for real, driven by your own code.', stages: [
 ['H2-1', 'so that you can see it', '<p>Write a small program that shows those 504 bytes in your terminal. With ▀ and ▄ you can fit two rows of dots into one line. And then put a letter at 19, and see if it’s in one piece.</p>', ['I put a letter at y = 19, and it isn’t torn.']],
 ['H2-2', 'a clock and a photo', '<p>Now your digits from the squared paper. Make a clock. And then take a photo of somebody you like, and make it 84 by 48, with your pattern.</p>', ['The digits are my own.', 'One can recognize the photo.']],
 ['H2-3', 'how little can you say?', '<p>Let the clock run, and count how many bytes it sends each second. Guess first. And then write a snake, and count again.</p>', ['The clock sends fewer than 40 bytes a second.', 'After each step, the chip’s memory is the same as my picture.']],
 ['l8', 'on the glass', '<p>A short video of your terminal. And if you like soldering: the real one and a small board don’t cost much, and your C runs on it with hardly a change. Then take a photo of <i>that</i>. I promise you that you’ll show it to everyone who comes to your house.</p>', ['There’s a video or a photo in the README.', 'I explained the way of one dot, from the drawing to the glass.']]] },
tasks: {
'H2-1': { title: 'Which bit is it?', task: 'A byte’s eight dots, one below the other. Set single dots and read them, also when a picture doesn’t begin where a byte begins.</p><p>The dot (3, 10). 10 divided by 8 is 1, and 2 left over. So it’s the second strip, column 3, bit 2. And then a column that begins at y = 10. That touches two bytes.',
  hints: ['Do the two bytes one after the other, and leave out one that’s off the screen.', 'To wipe out what was there, take 0xFF and shift it just as you’re shifting the picture.'],
  done: ['All four checks pass.'] },
'H2-2': { title: 'In C: draw', task: 'Now in C. Dots, pictures in any place, and gray, although there isn’t any.</p><p>Get one single dot to work. And then a picture at the edge, and half of it’s outside. That’s where a first version likes to break. When that passes, and you’ve written <code>screen_init</code>, run <code>./check show</code>. It’ll draw a ball with light on it, in your terminal, through your own driver.',
  hints: ['First ask whether it’s on the screen, and only then work out the byte.'],
  done: ['3 of 3 for part 1.', 'I also wrote the quick one that does whole bytes, and tested it against the slow one.'] },
'H2-3': { title: 'In C: say only what’s new', task: 'You’re talking to it over a thin wire, and every byte takes time. So you only send what’s changed, and with as few bytes as you can.</p><p>Two dots have changed, and they’re far apart. Do you jump, or do you send everything in between? A jump costs something, too. From which distance on is it worth it?', teach: `
<p>The checker plays the chip. It starts with rubbish in its memory, somewhere at random, and maybe with its special commands switched on. After each flush it compares its memory with your picture, and it counts the bytes.</p>`,
  hints: ['Write a function that says what it costs to jump from address a to address i.', 'Each time that a byte goes out, note it down right away: what’s on the glass now, and where the chip’s standing.'],
  done: ['4 of 4 for part 2.', 'I made a little animation, and know how many bytes each picture took on average.'] },
'H2-4': { title: 'With a pencil', task: 'Eight sums about this display.</p><p>To warm up: 504 bytes are 4,032 bits. With a million bits a second that’s about four milliseconds.',
  hints: ['Keep a finger on where the chip’s standing, after every single byte.'],
  done: ['I did all of them on paper first, and can explain each one that I’d missed.'] },
'H2-5': { title: 'The second display', task: 'There’s a new one. It’s 128 by 64, and also one bit for each dot, but its bytes lie along the rows, and at the end it doesn’t go on by itself. What in your program changes, and what stays? Where’s the line between the two, and what does that line cost you, in bytes, in time or in memory?</p><p>Go through your functions, and write D for drawing beside each, or T for talking to the chip. If one of them has both, that’s where the line has to go.',
  hints: ['Look for every place in your code where it says 84, 8 or 6.'],
  done: ['I wrote it before I looked at the list, and marked it afterwards.'] }
}
});
}
}
