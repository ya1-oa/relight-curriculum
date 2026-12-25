// Level L13, Build your own: the written modules N1 to N4 and N8 and the staged projects, from CodeCrafters and build-your-own-x. Loaded after projects.js.
{
const P = window.RESPLAN, R = window.RES;
const ref = (id, title, url, kind, assignment) => { P.refs[id] = { id, title, url, kind, assignment }; };
ref('mit6005', 'MIT 6.005 · Software Construction (Spring 2016), OpenCourseWare', 'https://ocw.mit.edu/ans7870/6/6.005/s16/', 'Course', 'The reading named in each section, and the two quizzes with solutions.');
ref('wasmspec', 'WebAssembly Core Specification', 'https://webassembly.github.io/spec/core/binary/index.html', 'Specification', 'Chapter 5, the binary format.');
ref('byox', 'CodeCrafters · build-your-own-x, a list of guides', 'https://github.com/codecrafters-io/build-your-own-x', 'List', 'Choose by the thing you want to build, then by language. The quality varies.');
ref('xv6book', 'xv6: a simple, Unix-like teaching operating system (MIT), source of the book', 'https://github.com/mit-pdos/xv6-riscv-book', 'Book', 'Chapter 1: processes, descriptors, pipes. The chapter is unix.tex in the repository.');
ref('gitformats', 'Git’s documentation of its formats: loose objects, packs, and the pack and HTTP protocols', 'https://git-scm.com/docs/gitformat-pack', 'Documentation', 'The pages gitformat-loose, gitformat-pack, gitprotocol-common, gitprotocol-pack and gitprotocol-http.');
ref('pikematcher', 'A Regular Expression Matcher, code by Rob Pike, explained by Brian Kernighan (from Beautiful Code)', 'https://www.cs.princeton.edu/courses/archive/spr10/cos333/beautiful.html', 'Article', 'The short backtracker, and what makes it slow.');
ref('goregexp', 'The regexp package of Go, by Russ Cox: exec.go and syntax/compile.go', 'https://github.com/golang/go/tree/master/src/regexp', 'Source code', 'Read it after your part 3 works. Its comments link to Cox’s articles, which explain the method at length.');
ref('re2src', 'RE2, source of the stored automaton: dfa.cc', 'https://github.com/google/re2/blob/main/re2/dfa.cc', 'Source code', 'The comments at the beginning, and ResetCache.');
ref('codecrafters', 'CodeCrafters · Build your own…', 'https://codecrafters.io', 'Practice', 'Tests your program stage by stage, in your own editor. See the site for what is free.');
P.levels.push(['L13', 'Build your own', 'Programs you use every day, written again from nothing. The staged ones follow the stages that CodeCrafters publishes, each tied to the modules that explain it.', 'The modules each project names.']);
P.modules.push({ id: 'N1', level: 'L13', title: 'A compiler to WebAssembly', track: 'Build your own', hours: null, project: 'Build your own', own: true, refs: [] });
const staged = (id, title, project, needs, source, build, check) => P.modules.push({ id, level: 'L13', title, track: 'Build your own', project, hours: null, own: true, refs: [], staged: { needs, source, build, check } });
P.modules.push({ id: 'N2', level: 'L13', title: 'A language with classes and closures', track: 'Build your own', hours: null, project: 'Build your own', own: true, refs: [] });
P.modules.push({ id: 'N3', level: 'L13', title: 'A shell', track: 'Build your own', hours: null, project: 'Build your own', own: true, refs: [] });
P.modules.push({ id: 'N4', level: 'L13', title: 'Git’s object store', track: 'Build your own', hours: null, project: 'Build your own', own: true, refs: [] });
staged('N5', 'An HTTP server', 'Build your own', `C4, B1`, `CodeCrafters, <i>Build your own HTTP server</i>: https://codecrafters.io/challenges/http-server . RFC 9112, as used in B1.`,
  [`Answer one request, then many at once.`, `Send and receive files.`, `Compression, when the client accepts it.`, `Connections that stay open for several requests.`],
  `Its tests, B1’s cases for request smuggling, and a load test with percentiles as in C4.`);
staged('N6', 'Redis', 'Build your own', `C4, F3, R5`, `CodeCrafters, <i>Build your own Redis</i>: https://codecrafters.io/challenges/redis`,
  [`The protocol, SET and GET, and keys that expire.`, `Lists, streams and sorted sets.`, `Transactions, with optimistic locking.`, `Saving to disk as a snapshot and as an append-only file, then replication.`],
  `Its tests, with the standard <code>redis-cli</code> as the client. Then kill it during a write, as in R5, and check what survives.`);
staged('N7', 'A reader for SQLite files', 'Build your own', `B2, B3`, `CodeCrafters, <i>Build your own SQLite</i>: https://codecrafters.io/challenges/sqlite . SQLite’s description of its file format: https://www.sqlite.org/fileformat2.html`,
  [`Read the header and the table of tables.`, `Count and print rows from one page.`, `WHERE, then tables that take many pages.`, `Search with an index instead of reading everything.`],
  `Its tests, and the page reads counted against the costs you predict with B2’s formulas.`);
P.modules.push({ id: 'N8', level: 'L13', title: 'grep, and a regular expression engine', track: 'Build your own', hours: null, project: 'Build your own', own: true, refs: [] });
staged('N9', 'A DNS server', 'Build your own', `C4`, `CodeCrafters, <i>Build your own DNS server</i>: https://codecrafters.io/challenges/dns-server . RFC 1035.`,
  [`Write a header, a question and an answer as bytes.`, `Parse the same three.`, `Parse names that are compressed by pointing at earlier bytes.`, `Forward a question to another server.`],
  `Its tests, <code>dig</code> as the client, and a hostile packet whose compressed name points at itself.`);
staged('N10', 'BitTorrent', 'Build your own', `C4, R3`, `CodeCrafters, <i>Build your own BitTorrent</i>: https://codecrafters.io/challenges/bittorrent`,
  [`Decode the file format and compute its hash.`, `Ask the tracker for peers, and shake hands.`, `Download one piece and check its hash.`, `Download a whole file from several peers, then magnet links.`],
  `Its tests. Use files that are free to share, such as Linux images.`);
staged('N11', 'A Kafka broker', 'Build your own', `C3, C4`, `CodeCrafters, <i>Build your own Kafka</i>: https://codecrafters.io/challenges/kafka . Kafka’s design document, already read for C3.`,
  [`Read a request and answer it with the same correlation id.`, `Say which requests you support, to many clients.`, `List topics and partitions.`, `Fetch records from disk, then accept new ones.`],
  `Its tests, and Kafka’s own command-line tools as clients.`);
staged('N12', 'A tokenizer', 'Build your own', `F3, A1`, `CodeCrafters, <i>Build your own Tokenizer</i>, in early access: https://codecrafters.io/challenges/tokenizer`,
  [`Text to UTF-8 bytes.`, `Find the most frequent pair and merge it.`, `Learn a list of merges, then encode and decode with it.`, `Split and match exactly as GPT-2 does.`],
  `Decoding gives back the text for every input, and the ids match GPT-2’s. Then make it fast: a heap of pairs (F3) in place of counting again after each merge.`);
staged('N13', 'An inference engine', 'Build your own', `F2, X2, N12`, `CodeCrafters, <i>Build your own Inference Engine</i>, early access: https://codecrafters.io/challenges/inference-engine . MIT 18.06 for the matrices.`,
  [`Read the weights from a file, and embed tokens.`, `Attention, then several heads.`, `A whole block, and scores for the next token.`, `Choosing a token, a cache for earlier ones, and GPT-2 end to end.`],
  `The numbers match a reference to a stated tolerance. Then X2’s measurements: the cost of a matrix multiplication before and after blocking it for the cache.`);
staged('N14', 'A coding agent', 'Syntara', `A2, R10`, `CodeCrafters, <i>Build your own Claude Code</i>: https://codecrafters.io/challenges/claude-code`,
  [`Talk to a model, and offer it a tool for reading files.`, `The loop: carry out what it asks and send back the result.`, `Tools for writing files and for running commands.`, `Skills, sub-agents and a language server.`],
  `Its tests, and A2’s: a path outside the workspace is refused, an instruction inside a file is not obeyed, and a crash repeats nothing.`);
staged('N15', 'A web firewall', 'Build your own', `B6, N5`, `CodeCrafters, <i>Build your own Firewall</i>, early access: https://codecrafters.io/challenges/firewall . MIT 6.858 lectures 1 and 9, already read for B6.`,
  [`A reverse proxy that passes requests on.`, `Limits for each client, with Z1b’s token bucket.`, `Rules that recognise attacks.`, `Measuring how many good requests are refused.`],
  `A labelled set of requests, with precision and recall as in A3. Tested only against your own server.`);
staged('N16', 'An emulator for an old machine', 'Pocket Relight', `F1, H1, H2`, `CHIP-8 first, from the emulator section of build-your-own-x: https://github.com/codecrafters-io/build-your-own-x . Then the 6502 of Ben Eater’s kit: https://eater.net/6502`,
  [`Memory, registers, and a loop that fetches, decodes and executes.`, `The display, drawn through H2’s frame buffer.`, `Timers and keys, at the right speed on any computer.`, `A 6502, counting cycles.`],
  `Public test programs for each processor, and a trace compared line by line with a known good emulator.`);
staged('N17', 'A computer from one gate', 'Pocket Relight', `F1`, `Nand2Tetris: https://www.nand2tetris.org . MIT 6.004, already read in part for F1.`,
  [`Gates, an adder and an ALU, from NAND.`, `Registers, memory and a processor.`, `An assembler and a virtual machine.`, `A compiler for its language, with N1 behind you.`],
  `The course’s own simulators and tests, project by project.`);
staged('N18', 'A small operating system', 'Pocket Relight', `C1, X1, H4`, `MIT’s xv6 for RISC-V, and its book, which is on GitHub: https://github.com/mit-pdos/xv6-riscv-book . Philipp Oppermann’s guide for Rust: https://os.phil-opp.com`,
  [`Boot, and print a character.`, `Traps and system calls.`, `Page tables, then processes.`, `A file system that survives a crash.`],
  `Runs in QEMU. The xv6 course labs come with their own graders.`);
staged('N19', 'Breaking weak cryptography', 'Build your own', `B6, R3`, `The Cryptopals challenges, sets 1 to 3: https://cryptopals.com . MIT 6.858 lecture 13 on tokens.`,
  [`Encodings, and a cipher that repeats its key.`, `Block modes, and cutting and pasting encrypted blocks.`, `A padding error that reveals the whole message.`, `A predictable random generator.`],
  `Each challenge states its answer or a way to check it. Everything runs on your own machine against your own code.`);

R.N1 = {
why: `A compiler turns a program into instructions for a machine that knows nothing about the language. This module compiles a small language to WebAssembly, whose files browsers and Node run as they are. The method is from Robert Nystrom’s <i>Crafting Interpreters</i> and from X3, and the format from the WebAssembly core specification, chapter 5.`,
lesson: `
<h3>What X3 left out</h3>
<p>X3 compiled expressions for a stack machine that you wrote yourself. Here the target is one that others wrote, with a published specification: <b>WebAssembly</b>. Browsers and Node translate it to machine code before running it. So the output of your compiler runs at nearly the speed of compiled C, and if one byte is wrong it is refused with an error message.</p>
<p>The language is small: 32-bit integers, variables, <code>if</code>, <code>while</code> and functions. The lab gives you the tree, since X3 already covers scanning and parsing.</p>
<h3>Numbers of any length</h3>
<p>A module is full of small numbers: lengths, indexes, constants. Four bytes for each would waste most of them. WebAssembly uses <b>LEB128</b>. Write the number in base 128, lowest digit first, one digit in each byte. The top bit of a byte says whether another follows.</p>
<p>300 = 2 × 128 + 44. The digits are 44 and 2, so the bytes are <code>AC 02</code>: 44 with the top bit set, then 2.</p>
<p><i>Signed numbers</i> use the same digits in two’s complement (F1). The reader copies bit 6 of the last byte into all higher bits. So you may stop only if what remains is all copies of that bit: 0 and bit 6 clear, or −1 and bit 6 set. The number 64 is <code>C0 00</code> and not <code>40</code>. The byte <code>40</code> has bit 6 set, so it means −64. That is the usual mistake in this lab.</p>
<h3>The file</h3>
<p>Eight bytes come first: <code>00 61 73 6D</code>, which is a zero and "asm", then the version, <code>01 00 00 00</code>. Then sections: an id, a length in bytes, the content. A reader can skip a section it doesn’t know, because the length comes first. Four are enough here:</p>
<div class="scroll"><table class="tb"><thead><tr><th>Id</th><th>Section</th><th>Content</th></tr></thead><tbody><tr><td>1</td><td>types</td><td>how many parameters and results</td></tr><tr><td>3</td><td>functions</td><td>which type each function has</td></tr><tr><td>7</td><td>exports</td><td>which can be called from outside, and by what name</td></tr><tr><td>10</td><td>code</td><td>local variables and instructions</td></tr></tbody></table></div>
<p>Every list starts with its length. Every length has to be known before its content is written, so build from the inside out: instructions, then function, then section.</p>
<h3>Expressions</h3>
<p>X3’s rule is unchanged: the code for the left operand, the code for the right, then the operator. X3 proved by induction that this leaves exactly the value on the stack.</p>
<p>WebAssembly turns that claim into something it <i>checks</i>. Before running, it goes through each function once and keeps track of what is on the stack. If an instruction lacks an operand, or a value is left over, the module is refused. That is why it needs no check for stack underflow while running.</p>
<h3>Variables</h3>
<p>Locals are numbered, parameters first. The compiler decides which name has which number, and names don’t appear in the output at all.</p>
<p>Scope is X3’s chain of environments, kept by the <i>compiler</i> now. Entering a block adds a table, and leaving removes it. A <code>let</code> in an inner block takes a <b>new number</b>, even if the name exists outside:</p>
<pre>let x = 1;            // local 0
if (1) { let x = x + 10; ... }   // local 1; the x on the right is local 0
return x;             // local 0</pre>
<p>So compile the right-hand side <i>before</i> declaring the name.</p>
<p>One consequence is easy to overlook. A local starts at 0 when the function is called, and not each time a loop comes round. Here that does no harm, because every <code>let</code> has a value. In a language where <code>let x;</code> means 0, the compiler would have to write the 0.</p>
<h3>Jumps that can only leave blocks</h3>
<p>There is no "go to instruction 57". <code>br n</code> leaves the n-th enclosing block, counting from 0 outwards. For a <code>block</code>, that means going to its end. For a <code>loop</code>, it means going back to its <i>start</i>. A <code>while</code> needs both:</p>
<pre>block                    ; label 1
  loop                   ; label 0
    (condition)
    i32.eqz
    br_if 1              ; false: leave the block
    (body)
    br 0                 ; back to the loop
  end
end</pre>
<p>Because every jump goes to the boundary of an enclosing block, one pass over the code is enough to check the stack.</p>
<h3>Functions</h3>
<p>A call puts its arguments on the stack in order, then <code>call i</code>. For functions to call others defined later, go over the program twice: collect names, numbers of parameters and indexes first, then compile the bodies. A wrong name or a wrong number of arguments is now found while compiling.</p>
<p>Every path must end with one value. For a function that may reach its end, add <code>i32.const 0</code> last. After a <code>return</code> the code can’t be reached, and the checker accepts it.</p>
<h3>Folding constants</h3>
<p><code>2 * 3</code> can be computed by the compiler. The new expression must mean the same as the old in <i>every</i> respect:</p>
<ul><li><b>The same arithmetic.</b> 100,000 × 100,000 is 1,410,065,408 in 32 bits. JavaScript’s <code>*</code> gives 10,000,000,000, and for larger products it rounds the low digits away <i>before</i> you cut to 32 bits. Use <code>Math.imul</code>.</li><li><b>The same traps.</b> <code>1 / 0</code> must still stop the program. If it is replaced by anything, a program that failed now goes on. The smallest integer divided by −1 traps too.</li><li><b>The same effects.</b> <code>f() * 0</code> is 0, but <code>f</code> may do something or never return. It can’t be removed.</li></ul>
<p>"The same meaning" is P4’s rule for replacing one implementation by another. An optimiser is a program that applies it, and most optimiser bugs are one of these three.</p>
<h3>How you know it is right</h3>
<p>The lab’s main check generates programs, runs each through your compiler and through an interpreter, and compares. It is the oracle from B5. Real compilers are tested in the same way. When one of the 400 fails, shrink the program by hand: remove statements for as long as it still fails.</p>`,
example: `<p><b>By hand: <code>add1(n) { return n + 1 }</code>.</b> </p>
<p><i>The code.</i> <code>local.get 0</code>, <code>i32.const 1</code>, <code>i32.add</code>, <code>return</code>, then the final <code>i32.const 0</code> and <code>end</code>:</p>
<pre>20 00   41 01   6A   0F   41 00   0B          9 bytes</pre>
<p><i>The function.</i> No extra locals: an empty list, <code>00</code>. With the code, that is 10 bytes: <code>0A 00 20 00 41 01 6A 0F 41 00 0B</code>.</p>
<p><i>Section 10.</i> One function: <code>01</code>, then those 11 bytes, 12 in all: <code>0A 0C 01 …</code>. The first <code>0A</code> is the section’s id, and the later one is the function’s size. They have nothing to do with each other.</p>
<p><i>The rest.</i></p>
<div class="scroll"><table class="tb"><thead><tr><th>Section</th><th>Bytes</th></tr></thead><tbody><tr><td>types: (i32) → i32</td><td><code>01 06 01 60 01 7F 01 7F</code></td></tr><tr><td>functions: type 0</td><td><code>03 02 01 00</code></td></tr><tr><td>exports: "add1", function 0</td><td><code>07 08 01 04 61 64 64 31 00 00</code></td></tr></tbody></table></div>
<p>Together with the preamble: 8 + 8 + 4 + 10 + 14 = 44 bytes. Paste them into a <code>Uint8Array</code> in the browser’s console, and <code>new WebAssembly.Instance(new WebAssembly.Module(bytes)).exports.add1(41)</code> answers 42.</p>
<p><i>Now break it.</i> Change the <code>6A</code> to <code>20</code>. The checker reads <code>20 0F</code> as "get local 15", and refuses the module, since there is only local 0. No instruction was run.</p>`,
traps: [`Writing 64 as the single byte <code>40</code> in a signed number. It means −64.`, `Mixing up <code>br 0</code> and <code>br 1</code> in a loop: one goes round, the other leaves.`, `Declaring a name before compiling its value, so that <code>let x = x + 1</code> reads the new x.`, `Looking up the innermost name last. Search the tables from the inside out.`, `Adding <code>return</code> in the middle of a function and forgetting that its end still needs a value for the checker.`, `Folding <code>f() * 0</code>, or <code>1 / 0</code>.`, `Using <code>*</code> for 32-bit products in JavaScript.`],
ex: [
 { id: 'N1-1', title: 'wasmlab part 1: numbers and the file', task: `Write both number encodings and the function that puts a module together.`,
   script: { file: 'check_wasmlab.mjs', key: 'wl_check', starter: 'wl_starter', yours: 'wasmlab.mjs', needs: 'Node 18 or later', run: 'node check_wasmlab.mjs 1' },
   done: [`4 of 4 for part 1.`, `The 44 bytes of the worked example, written out on paper before you ran anything.`], hints: [`Write one function that puts the length before a list, and use it everywhere.`, `For the signed version, look at what is left <i>and</i> at bit 6 of the byte you are about to write.`] },
 { id: 'N1-2', title: 'wasmlab part 2: the compiler', task: `Compile expressions, variables, blocks, loops and functions. Your output is compared with an interpreter on random programs.`,
   script: { file: 'check_wasmlab.mjs', key: 'wl_check', starter: 'wl_starter', yours: 'wasmlab.mjs', needs: 'Node 18 or later', run: 'node check_wasmlab.mjs 2' },
   done: [`6 of 6 for part 2.`, `The numbers of all locals in the shadowing example, on paper.`], hints: [`One function for expressions and one for statements. Each returns an array of bytes.`, `Keep a stack of tables from names to numbers, and one counter for the whole function.`, `If the engine refuses the module, compile the smallest program that is still refused.`] },
 { id: 'N1-3', title: 'wasmlab part 3: folding constants', task: `Compute what can be computed in advance, without changing what the program means.`,
   script: { file: 'check_wasmlab.mjs', key: 'wl_check', starter: 'wl_starter', yours: 'wasmlab.mjs', needs: 'Node 18 or later', run: 'node check_wasmlab.mjs 3' },
   done: [`3 of 3 for part 3.`, `How many bytes shorter one of your own programs became.`], hints: [`Fold the parts first, then look at the whole.`, `List the two divisions that must stay.`] },
 { id: 'N1-4', title: 'Problem set: bytes, jumps and meaning', task: `Work these on paper, then check.`,
   pset: { items: [
     { q: `How many bytes does unsigned LEB128 need for 20,000?`, ans: 3, tol: 0, sol: `7 bits in each byte. 2<sup>14</sup> = 16,384 is less than 20,000, which is less than 2<sup>21</sup>. So three.` },
     { q: `What number is the signed LEB128 byte <code>7B</code>?`, ans: -5, tol: 0, sol: `7B is 1111011 in seven bits. Bit 6 is set, so it is negative: 123 − 128 = −5.` },
     { q: `How many bytes does <i>signed</i> LEB128 need for 100?`, ans: 2, tol: 0, sol: `Seven bits hold −64 to 63. 100 needs a second byte: <code>E4 00</code>.` },
     { q: `The code for <code>(a + b) * (c - d)</code> puts values on the stack. How deep does the stack get?`, ans: 3, tol: 0, sol: `a, b: 2. The sum: 1. Then c and d on top of it: 3.` },
     { q: `How deep does it get for <code>a + (b + (c + (d + e)))</code>?`, ans: 5, tol: 0, sol: `All five values are pushed before the first addition. Grouped the other way, <code>(((a + b) + c) + d) + e</code> needs only 2.` },
     { q: `A <code>while</code> contains an <code>if</code>, and the <code>if</code> contains a statement that should leave the loop. With the pattern of this lesson, what is n in <code>br n</code>?`, ans: 2, tol: 0, sol: `Counting outwards from the statement: the <code>if</code> is 0, the <code>loop</code> 1, the <code>block</code> 2.` },
     { q: `What is 70,000 × 70,000 in 32-bit signed arithmetic?`, ans: 605032704, tol: 0, sol: `4,900,000,000 − 4,294,967,296 = 605,032,704, which is below 2<sup>31</sup>.` },
     { q: `A function has 2 parameters. Its body has <code>let a</code> at the top, and an <code>if</code> with <code>let b</code> in one branch and <code>let b</code> and <code>let c</code> in the other. Each <code>let</code> gets a new number. How many <i>extra</i> locals must be declared?`, ans: 4, tol: 0, sol: `a, b, b, c. Parameters aren’t counted. A cleverer compiler could give both branches the same numbers, since they never run together, and would need 3.` }] },
   done: [`8 of 8, with a line of explanation for each miss.`], hints: [`Follow the stack: write its contents after each instruction.`, `For a byte count, write out every byte of the section, including its length.`] },
 { id: 'N1-5', title: 'Written defence: add a feature', task: `Choose one: <code>for</code> loops, <code>and</code> and <code>or</code> that skip their right side, or text. Write a page before any code: what it means exactly, which bytes it becomes, and how the random test would find a mistake in it. Then build it.`,
   rubric: { prompt: 'Which feature, what it means in every case, the bytes it becomes, and how the random test would catch a mistake in it.',
     points: [`Meaning: every case is stated, including what happens when the right side isn’t evaluated, or the loop changes its own variable.`, `Translation: the bytes for one small example, written by hand, with the stack beside them.`, `Test: the interpreter and the generator are extended first, and a deliberately wrong version is shown to fail.`, `Honesty: one thing that your version doesn’t do, and what it does instead.`] },
   done: ['Written before any code, then marked against the rubric.'], hints: ['For `and`: what does the stack hold if the right side is skipped?'.replace(/`(.*?)`/, '<code>$1</code>')] }],
viva: { q: `How does your compiler turn a while loop into WebAssembly, and how do you know the result means the same as the source?`, points: [`A block around a loop: leaving the block ends it, and branching to the loop goes round again`, `The condition is inverted, and <code>br_if 1</code> leaves`, `The body’s names live in a table that is removed at its end`, `The engine checks the stack before running, so a malformed function is refused`, `Meaning is argued by induction on the tree, and tested by comparing random programs with an interpreter`, `Testing shows agreement on the programs tried, and no more`] },
reads: ['wasmspec', 'interpreter', 'mit6005', 'codecrafters', 'byox'],
gate: `All 13 checks pass three times with new seeds, the problem set is done, and you can write the 44 bytes of the worked example from memory of the rules, not of the bytes.`
};

R.N2 = {
why: `X3 built a small interpreter with functions and closures. This module builds a whole language that other people have specified and tested: Lox, from Robert Nystrom’s <i>Crafting Interpreters</i>, chapters 4 to 13. The new parts are errors that name a line, a pass that decides which variable a name means, and classes with inheritance.`,
lesson: `
<h3>Four passes</h3>
<pre>text  →  tokens  →  tree  →  tree with distances  →  output
     scan      parse      resolve             run</pre>
<p>Each pass can assume that the one before it succeeded. The parser never sees a comment. The last pass never sees an unknown symbol, or a name used in a forbidden place. That is P4’s idea of a contract, applied to a program’s inside.</p>
<p>It also gives errors two kinds. The first three passes look at the text only, so a fault that they find stops the program <i>before</i> it prints anything. Adding 1 to a text is found only when that line runs, and by then something may have been printed.</p>
<h3>Tokens</h3>
<p>A token is the smallest piece that means something: <code>&lt;=</code>, <code>while</code>, <code>3.5</code>, <code>"text"</code>. Three rules settle nearly everything:</p>
<ul><li><b>The longest piece wins.</b> <code>&lt;=</code> is one token and not two. <code>classes</code> is a name, although it begins with <code>class</code>. So read the whole word first, and only then ask whether it is reserved.</li><li><b>Look ahead only as far as needed.</b> <code>12.</code> is a number and a dot. To know that, look at two characters, the dot and what follows it.</li><li><b>Count lines everywhere,</b> also inside strings and comments, or every later error names the wrong line.</li></ul>
<p>Tokens can be described without recursion, by regular expressions (6.005, reading 17). Nested parentheses can’t. That is where the scanner ends and the parser begins.</p>
<h3>The tree</h3>
<p>The grammar in the starter has one rule for each level of precedence, from <code>or</code> down to a single number. Write one function for each. The function for a level first calls the next level, and then repeats as long as it sees one of its own operators:</p>
<pre>term():  left = factor()
         while the next token is + or -:
             operator = take it
             left = (operator, left, factor())
         return left</pre>
<p><i>Why this groups to the left.</i> For 1 − 2 − 3 the loop makes (1 − 2) first, and that becomes the left side of the next. If the function called <i>itself</i> for the right side, the result would be 1 − (2 − 3) = 2 and not −4. Assignment is meant to group to the right, <code>a = b = 3</code>, and there the function does call itself.</p>
<p><b>Assignment</b> has a difficulty. In <code>a.b.c = 1</code> the parser can’t know that it is reading a target until it reaches the <code>=</code>. So it reads an ordinary expression first. If an <code>=</code> follows, it checks whether that expression is a name or a field, and turns it into a target.</p>
<p><b>for</b> needs no node of its own. <code>for (A; B; C) D</code> means the same as <code>{ A while (B) { D C } }</code>. The parser builds the second, and later passes know only <code>while</code>. A form that is translated into others is called syntactic sugar.</p>
<h3>Values</h3>
<p>Lox has numbers, texts, <code>true</code>, <code>false</code>, <code>nil</code>, functions, classes and objects, and JavaScript has a value for each. The meanings differ in places, and those are where a careless interpreter goes wrong:</p>
<div class="scroll"><table class="tb"><thead><tr><th></th><th>Lox</th><th>JavaScript</th></tr></thead><tbody><tr><td><code>if (0)</code>, <code>if ("")</code></td><td>true</td><td>false</td></tr><tr><td><code>1 == "1"</code></td><td>false</td><td>true</td></tr><tr><td><code>"a" + 1</code></td><td>an error</td><td><code>"a1"</code></td></tr><tr><td><code>-"3"</code></td><td>an error</td><td>−3</td></tr></tbody></table></div>
<p>So every operator checks its operands first. The error carries the line of the <i>operator</i>, which the parser stored in the tree.</p>
<p><code>and</code> and <code>or</code> aren’t ordinary operators. They may skip their right side, and give back an operand and not a truth value: <code>nil or "x"</code> is <code>"x"</code>. In 6.005’s words, a value, an effect and an error are all part of what an expression does, and skipping changes the last two.</p>
<h3>Environments</h3>
<p>An <b>environment</b> is a table from names to values with a link to the one that encloses it. A block makes a new one and drops it at the end. A name that isn’t in the innermost table is looked for in the next.</p>
<p>A function is a value with two parts: its code, and the environment in which it was <i>made</i>. Calling it creates a table for the parameters, linked to that environment and not to the caller’s. This is all that a closure is. <code>make()</code> can return a function that still counts with a variable of <code>make</code>, because the function holds on to the table.</p>
<p><b>return</b> has to leave several nested statements at once. Either throw a special object and catch it in the call, or let every statement report whether it returned. Both work. The second makes you remember it in blocks, <code>if</code> and <code>while</code>.</p>
<h3>A hole</h3>
<pre>var a = "global";
{
  fun show() { print a; }
  show();
  var a = "block";
  show();
}</pre>
<p>By the text, the <code>a</code> in <code>show</code> is the global one, because no other stands before it. So it should print "global" twice. With the environments above it prints "global" and then "block". The block’s table is shared, and by the second call it contains a new <code>a</code>.</p>
<p>The table answers the question "which <code>a</code> is there <i>now</i>?". The language asks "which <code>a</code> did the text mean?". The second has the same answer in every run, so it can be found once, before running.</p>
<h3>Deciding before running</h3>
<p>The <b>resolver</b> walks through the tree once. It keeps a stack of scopes, one for each block and function that the text is inside. When it meets a name, it searches from the innermost outwards, and writes the number of steps into the tree. While running, the name is then found by exactly that many links, without searching.</p>
<p>This works only if both passes make a table at the same places. That is the invariant: <i>at every point of the program, the links of the environment match the resolver’s stack.</i> If the resolver opens one scope for the parameters and another for the body, the evaluator must too. In this lab, and in the book, there is one for both.</p>
<p>Global names aren’t on the stack. A function may use a global that is defined further down, so they are looked up by name while running.</p>
<p>The resolver can also refuse what makes no sense. It marks a name as <i>declared</i> before its first value is examined and as <i>defined</i> afterwards. If a name is read while it is only declared, the program says <code>var a = a;</code> in a block. Two declarations in one block, or a <code>return</code> outside a function, are found in the same walk.</p>
<h3>Objects</h3>
<p>An object has a class and a table of fields. <code>o.name</code> looks in the fields first, and then for a method in the class, and in the class above it, and so on. So a field hides a method of the same name.</p>
<p>A method can be taken from its object and called later:</p>
<pre>var greet = person.greet;
greet();</pre>
<p>It should still know its person. So taking a method makes a new function: the same code, with one more environment in between, in which <code>this</code> is the object. This is a <b>bound method</b>. Nothing else is needed. In the method <code>this</code> is a variable like any other, one step outside the parameters, and the resolver finds it as such.</p>
<p>Calling a class makes an object and runs <code>init</code> on it, if there is one. The result is always the object, also when <code>init</code> is left by a plain <code>return</code>, or called again by hand. A class has as many parameters as its <code>init</code>, and that <code>init</code> may be inherited.</p>
<h3>super belongs to the text</h3>
<pre>class A       { m() { return "A"; } }
class B &lt; A   { m() { return "B"; }  t() { return super.m(); } }
class C &lt; B   { }
C().t();</pre>
<p>The object is a C, and the class above C is B. If <code>super</code> meant "the class above the object’s", the call would give "B". It has to give "A", because the word stands in B, and the class above <i>B</i> is A.</p>
<p>So <code>super</code> is another thing that the text decides. When the class B is defined, make an environment with <code>super</code> = A, and give it to B’s methods. The object, by contrast, is still the C: <code>super.m()</code> finds the method in A and binds it to the present <code>this</code>.</p>
<h3>What it costs</h3>
<p>Each node costs a call and a decision each time it runs. A name k steps out costs k links. A method call makes two environments, one for <code>this</code> and one for the parameters. N1’s compiler does all of that work once and leaves none of it for the run. The second half of the book does the same for Lox, with a stack machine in C and a collector for unused memory.</p>
<p><i>How you know it is right.</i> The checker writes random programs in Lox and in JavaScript at once. In the JavaScript version every variable has a name of its own, so no question of scope can arise there. If the outputs differ, your resolver is wrong. For a second opinion, the book’s repository contains 265 small Lox files, most with comments such as <code>// expect: 3</code>.</p>`,
example: `<p><b>By hand: the distances in a small program.</b></p>
<pre>fun outer(x) {
  var y = 2;
  {
    var z = x + y;
    fun inner() { return x * z; }
    return inner();
  }
}
print outer(5);</pre>
<p>The scopes, from the outside: the globals (not on the stack), <code>outer</code>’s with x and y, the block’s with z and inner, and <code>inner</code>’s, which is empty.</p>
<div class="scroll"><table class="tb"><thead><tr><th>Place</th><th>Name</th><th>Steps</th></tr></thead><tbody><tr><td><code>var z = x + y</code></td><td>x, y</td><td>1: from the block to <code>outer</code></td></tr><tr><td><code>return x * z</code></td><td>x</td><td>2: <code>inner</code>, the block, <code>outer</code></td></tr><tr><td><code>return x * z</code></td><td>z</td><td>1</td></tr><tr><td><code>return inner()</code></td><td>inner</td><td>0</td></tr><tr><td><code>print outer(5)</code></td><td>outer</td><td>none: it is global</td></tr></tbody></table></div>
<p><i>Running it.</i> The call makes a table {x: 5, y: 2}. The block makes {z: 7, inner: a function that holds this table}. Calling <code>inner</code> makes an empty table linked to the block’s. x is two links away: 5. z is one: 7. The program prints 35.</p>
<p><i>Now add a line</i> <code>var x = 100;</code> after the definition of <code>inner</code>, in the same block. The block’s table then contains an x when <code>inner</code> runs. A search by name finds it one step out and gives 700. The resolver saw <code>x * z</code> before that line, wrote down 2, and the result is still 35.</p>`,
traps: [`Testing a value with JavaScript’s <code>if</code>: 0 and the empty text count as true in Lox.`, `Looking for reserved words while reading letters, so that <code>orchid</code> becomes <code>or</code> and <code>chid</code>.`, `Making a table in the evaluator where the resolver has none, or the other way round. Every distance beyond it is then off by one.`, `Marking a variable as defined before looking at its first value.`, `Resolving the target of an assignment differently from a use of the same name.`, `Finding <code>super</code> through the object. With three classes it calls itself for ever.`, `Letting <code>init</code> return what it returned.`, `Reporting the line where the parser has arrived, and not that of the operator.`],
ex: [
 { id: 'N2-1', title: `loxlab part 1: tokens`, task: `Cut a program into tokens, with line numbers and errors.`,
   script: { file: 'check_loxlab.mjs', key: 'lx_check', starter: 'lx_starter', yours: 'loxlab.mjs', needs: 'Node 18 or later', run: 'node check_loxlab.mjs 1' },
   done: [`5 of 5 for part 1.`, `On paper: the tokens of <code>a.b&lt;="x" // y</code> with their types.`], hints: [`Look at one character, decide what kind of token begins, and read to its end.`, `What are the two characters after the 2 in <code>12.5</code> and in <code>12.x</code>?`] },
 { id: 'N2-2', title: `loxlab part 2: expressions, statements and functions`, task: `Write the parser and the evaluator for everything except classes. Your output is compared with JavaScript on random programs.`,
   script: { file: 'check_loxlab.mjs', key: 'lx_check', starter: 'lx_starter', yours: 'loxlab.mjs', needs: 'Node 18 or later', run: 'node check_loxlab.mjs 2' },
   done: [`7 of 7 for part 2.`, `The tree for <code>a = b or 1 + 2 * -c;</code> drawn by hand.`], hints: [`Begin with <code>print 1;</code>, and add one level of the grammar at a time. Run the checks after each.`, `A tree node is a small object: its kind, its parts and a line.`, `Refused programs print nothing, so parse the whole text before you run any of it.`, `If a random program fails, take away lines until it is as short as possible.`] },
 { id: 'N2-3', title: `loxlab part 3: which variable?`, task: `Write the resolver, so that a name always means the variable that the text says.`,
   script: { file: 'check_loxlab.mjs', key: 'lx_check', starter: 'lx_starter', yours: 'loxlab.mjs', needs: 'Node 18 or later', run: 'node check_loxlab.mjs 3' },
   done: [`4 of 4 for part 3, and part 2 still passes.`, `The distances for the first program in the section on the hole.`], hints: [`Keep a stack of tables from a name to true or false: is it defined, or only declared?`, `Go through your evaluator and mark every place that makes an environment. Does the resolver open a scope at each?`, `A name that is in no scope is global. Leave it without a distance.`] },
 { id: 'N2-4', title: `loxlab part 4: classes`, task: `Add classes, objects, this, init, inheritance and super.`,
   script: { file: 'check_loxlab.mjs', key: 'lx_check', starter: 'lx_starter', yours: 'loxlab.mjs', needs: 'Node 18 or later', run: 'node check_loxlab.mjs 4' },
   done: [`5 of 5 for part 4, and the other parts still pass.`, `A drawing of the environments while <code>C().t()</code> from the lesson runs.`], hints: [`<code>this</code> is a variable in an environment made when the method is taken from the object.`, `<code>super</code> is a variable in an environment made when the class is defined. Which of the two lies outside the other?`, `Remember in the resolver whether you are in a class, and whether it has a superclass.`] },
 { id: 'N2-5', title: `Problem set: grouping, steps and calls`, task: `Work these on paper, then check.`,
   pset: { items: [
     { q: `How many tokens does <code>print a&lt;=b;</code> give, counting the one for the end?`, ans: 6, tol: 0, sol: `<code>print</code>, <code>a</code>, <code>&lt;=</code>, <code>b</code>, <code>;</code> and the end.` },
     { q: `The function for each level of the grammar calls the next one. How many of these functions are active when the parser reads the 1 in <code>((1))</code>? Count from <code>expression</code> to <code>primary</code> as ten levels.`, ans: 30, tol: 0, sol: `Each pair of parentheses is read by <code>primary</code>, which calls <code>expression</code> again. So the ten levels are entered three times.` },
     { q: `If <code>term</code> called itself for its right side, what would <code>10 - 4 - 3 - 2</code> give?`, ans: 7, tol: 0, sol: `3 − 2 = 1, then 4 − 1 = 3, then 10 − 3 = 7. Grouped to the left, as it should be, the result is 1.` },
     { q: `In the worked example, <code>inner</code> is changed to <code>fun inner() { { return x * z; } }</code>, with a block of its own. How many steps is x away now?`, ans: 3, tol: 0, sol: `The new block, <code>inner</code>, the outer block, <code>outer</code>. Every block is a table.` },
     { q: `<code>fun fib(n) { if (n &lt; 2) return n; return fib(n - 1) + fib(n - 2); }</code> is called with 10. How many environments does that create, one for each call?`, ans: 177, tol: 0, sol: `With c(n) calls for n: c(0) = c(1) = 1 and c(n) = 1 + c(n − 1) + c(n − 2). That gives 1, 1, 3, 5, 9, 15, 25, 41, 67, 109, 177.` },
     { q: `<code>class A { v() { return 1; } } class B &lt; A { v() { return super.v() + 10; } } class C &lt; B { v() { return super.v() + 100; } }</code> What is <code>C().v()</code>?`, ans: 111, tol: 0, sol: `The <code>super</code> in C means B, and the one in B means A: 1 + 10 + 100.` },
     { q: `<code>class P { init(x) { this.x = x; } get() { return this.x; } } var p = P(1); var q = P(2); var g = p.get; p.x = 9; q.x = 8;</code> What does <code>g()</code> give?`, ans: 9, tol: 0, sol: `<code>g</code> is bound to the object p. It reads the field when it runs, and by then the field is 9.` },
     { q: `A loop runs 1,000 times, and its body reads one variable that is 3 steps out, once. How many links are followed for that variable?`, ans: 3000, tol: 0, sol: `3 for each round. A search by name would also look into 4 tables in each round, and compute 4 hashes.` }] },
   done: [`8 of 8, with a line of explanation for each miss.`], hints: [`Draw the tables and the links between them.`, `For the calls, write a recurrence and fill in a table from the bottom, as in F4.`] },
 { id: 'N2-6', title: `Written defence: add break to Lox`, task: `Lox has no break. Write a page on how you would add it, before any code. Then build it.`,
   rubric: { prompt: `The grammar rule, what the resolver refuses, how the evaluator leaves the loop, what happens in a for loop and in a function inside a loop, and the tests.`,
     points: [`Grammar: the new statement has a rule, and nothing that was valid before has changed its meaning, except programs that used <code>break</code> as a name.`, `Refused before running: <code>break</code> outside a loop, and in a function that is itself inside a loop.`, `Leaving: every statement that contains others passes the signal on, and only the innermost loop stops it.`, `A <code>for</code> loop with a <code>break</code> doesn’t run its last part again, and if you also add <code>continue</code>, it must run it. With the translation to <code>while</code> above, that needs a change.`, `Tests: nested loops, a function inside a loop, and a <code>break</code> in an <code>if</code> without braces.`] },
   done: [`Written before any code, then marked against the rubric.`], hints: [`What does your evaluator already do for <code>return</code>?`, `Which pass can find a <code>break</code> that is in the wrong place?`] }],
viva: { q: `Why is it decided before running which variable a name means, and how does your interpreter use the answer?`, points: [`The meaning depends on the text alone, so it is the same in every run and can be found once`, `An environment that is shared and changes later would give a different variable, as the example with two calls shows`, `The resolver keeps a stack of scopes, and stores the number of steps from the use to the declaration`, `Both passes must open scopes at the same places. That is an invariant, and a mistake shifts every distance`, `<code>super</code> is decided by the text too, and <code>this</code> by the object from which the method was taken`, `Global names are looked up while running, so that functions can use what is defined later`, `Random programs are compared with JavaScript, in which every variable has a name of its own. That shows agreement on those programs and isn’t a proof`] },
reads: ['interpreter', 'mit6005', 'codecrafters', 'byox'],
gate: `All 21 checks pass three times with new seeds, the problem set is done, and you can say for any name in a short program how many steps away its variable is.`
};

R.N3 = {
why: `In F1 you wrote what a shell does with commands that were already taken apart, and programs were Python functions. Here nothing is given. Your program reads a line of text and starts real programs with the system calls of C1: fork, exec, wait, pipe and dup2. The order of the work follows CodeCrafters’ <i>Build your own Shell</i>, and the explanation of the system calls follows chapter 1 of MIT’s xv6 book.`,
lesson: `
<h3>One line, five steps</h3>
<p>A shell is a loop. It reads a line, does something with it, and reads the next. What it does has a fixed order:</p>
<ol><li>Cut the line into words and operators.</li><li>Find out how they belong together: pipelines, conditions, redirections.</li><li>Replace variables by their values.</li><li>Open files and start programs.</li><li>Wait, and note the status.</li></ol>
<p><i>The order has consequences.</i> If <code>x='|'</code>, then <code>echo a $x cat</code> prints <code>a | cat</code>. The operators were found in step 2. A bar that appears in step 3 comes too late, and is only text. A shell that replaced variables first and cut afterwards would start a pipeline there, and the value of a variable could then run a program. That is the same fault as SQL injection in B6: data that is read as if it were code.</p>
<h3>Words</h3>
<p>Blanks separate words. Quotes take the special meaning away from characters, and there are three kinds:</p>
<div class="scroll"><table class="tb"><thead><tr><th>Written</th><th>What still has a meaning inside</th></tr></thead><tbody><tr><td><code>'...'</code></td><td>nothing, not even a backslash</td></tr><tr><td><code>"..."</code></td><td><code>$</code>, and a backslash before <code>"</code>, <code>\\</code>, <code>$</code> or a backquote</td></tr><tr><td><code>\\c</code></td><td>nothing: the character c itself</td></tr></tbody></table></div>
<p>Quotes don’t begin or end a word. Only blanks and operators do. So <code>a'b c'"d"</code> is one word, <code>ab cd</code>.</p>
<p>This can be written as a loop with a state: outside, inside single quotes, inside double quotes. Look at one character and at the state, decide what to do, and go on. That is a state machine, like those in P4.</p>
<p>A word has to be more than a text, though. Step 3 must know that the <code>$</code> in <code>'$x'</code> was quoted and the one in <code>"$x"</code> wasn’t. So store a word as a list of pieces, each with a note of how it was written.</p>
<h3>Variables and splitting</h3>
<p>Outside quotes, a value is cut again at blanks. With <code>x="my file"</code>, the command <code>rm $x</code> receives <i>two</i> arguments, <code>my</code> and <code>file</code>, and <code>rm "$x"</code> receives one. That is why scripts put variables in double quotes.</p>
<p>Take a value that ends with a blank, <code>x="1 2 "</code>, and the word <code>a$x'b'</code>:</p>
<ul><li>The a touches the 1, so the first word is <code>a1</code>.</li><li>The blank separates. Next is 2.</li><li>The last blank ends the 2, and <code>b</code> begins a word of its own.</li></ul>
<p>The result is <code>a1</code>, <code>2</code>, <code>b</code>. A word that is empty in the end disappears, and <code>$none</code> passes no argument at all. A quoted one stays: <code>"$none"</code> passes one empty argument.</p>
<h3>fork, exec and wait</h3>
<p><code>fork</code> makes a copy of the running process. Both go on from the same place, and only the result differs: 0 in the child, and the child’s number in the parent. <code>exec</code> replaces the program in the present process by another one, and returns only if it fails. <code>waitpid</code> waits until a child has ended, and gives its status.</p>
<pre>pid = fork()
if pid == 0:
    exec("/bin/ls", ["ls", "-l"])
    exit with 127          # reached only if exec failed
status = waitpid(pid)</pre>
<p>exec needs a path. If the name has no <code>/</code>, the shell tries the directories in <code>$PATH</code> in order, and takes the first file that may be executed.</p>
<p>The status is one small number: 0 if all went well, and otherwise what the program chose. Three are the shell’s own. 127 means that no such program was found, 126 that it couldn’t be executed, and 128 + n that signal n ended it.</p>
<h3>Between fork and exec</h3>
<p>Why two calls, when most programs want one? Because the child can prepare something in between, in ordinary code, without disturbing the parent. The xv6 book gives this as the reason why redirection is so simple.</p>
<p>A process refers to open files by small numbers, the <b>file descriptors</b>: 0 for input, 1 for output, 2 for errors. Each is an entry in a table that belongs to the process. fork copies the table, and exec leaves it alone. So <code>ls &gt; f</code> is: fork, open f in the child, let entry 1 refer to it, exec. <code>ls</code> writes to 1 as always and doesn’t know about the file.</p>
<p><code>dup2(a, b)</code> makes entry b refer to whatever a refers to <i>now</i>. That explains a line that surprises nearly everybody:</p>
<div class="scroll"><table class="tb"><thead><tr><th></th><th>entry 1</th><th>entry 2</th></tr></thead><tbody><tr><td>at first</td><td>terminal</td><td>terminal</td></tr><tr><td><code>&gt;f 2&gt;&amp;1</code>, after <code>&gt;f</code></td><td>f</td><td>terminal</td></tr><tr><td>after <code>2&gt;&amp;1</code></td><td>f</td><td>f</td></tr><tr><td><code>2&gt;&amp;1 &gt;f</code>, after <code>2&gt;&amp;1</code></td><td>terminal</td><td>terminal</td></tr><tr><td>after <code>&gt;f</code></td><td>f</td><td>terminal</td></tr></tbody></table></div>
<p><i>Offsets.</i> Two entries made by dup2 or fork share one position in the file. Two separate calls of open have a position each. A program writes <code>hello</code> to 1 and then <code>abc</code> to 2. With <code>&gt;f 2&gt;&amp;1</code> the file contains <code>helloabc</code>. With <code>&gt;f 2&gt;f</code> it contains <code>abclo</code>, since the second position still stood at 0.</p>
<h3>What the shell must do itself</h3>
<p>The present directory and the environment belong to a process. If <code>cd</code> were a program, it would change its own directory and end. So <code>cd</code>, <code>export</code> and <code>exit</code> have to be <b>built in</b>: they run in the shell, without a fork.</p>
<p>This makes their redirections harder. In a child, a changed table disappears with the process. In the shell it would stay, and every later command would write into the file. So first save the entry with <code>dup</code>, then redirect, run the built-in command, and put the saved entry back, also if it failed.</p>
<h3>Pipelines</h3>
<p><code>pipe</code> gives two descriptors. What is written to one can be read from the other. For <code>a | b</code>, make a pipe, fork twice, connect output 1 of the first child to the writing end and input 0 of the second to the reading end, and wait for both.</p>
<p><b>End of input.</b> A reader gets “end of file” when the pipe is empty <i>and no process has its writing end open any more</i>. The shell itself has a copy of that end. If it doesn’t close it, <code>b</code> waits for ever, although <code>a</code> ended long ago. So after each fork, the parent closes the ends that it no longer needs.</p>
<p><b>All at once.</b> A pipe holds a limited amount: 65,536 bytes on the Linux where this lesson was tested. If the shell waits for <code>a</code> before it starts <code>b</code>, everything works for short outputs. As soon as <code>a</code> writes more than fits, it stops and waits for a reader that doesn’t exist yet. So start all of them, and only then wait.</p>
<p><b>A reader that leaves.</b> In <code>yes | head -n 1</code>, <code>head</code> ends after one line. The next write of <code>yes</code> has no reader. The system then sends it the signal SIGPIPE, which ends it.</p>
<h3>Conditions and jobs</h3>
<p><code>&amp;&amp;</code> runs the next pipeline if the status is 0, and <code>||</code> if it isn’t. The two are equally strong and are read from the left. In <code>true || echo a &amp;&amp; echo b</code>, the first <code>echo</code> is skipped, and the status is still 0, so b is printed.</p>
<p>A <b>background job</b> is a fork for which the shell doesn’t wait. Two things follow.</p>
<ul><li>A child that has ended stays in the system’s table until its parent asks for its status. It is called a zombie. So the shell has to ask at some time, with <code>WNOHANG</code>, which returns at once if the child is still running.</li><li>While the shell waits for a command in the foreground, a background job may end first. A plain <code>wait</code> returns <i>any</i> child, and the shell would take the wrong status. Wait for the number that you want.</li></ul>
<h3>What Python adds</h3>
<p>In C the calls are exactly these. Python changes four things:</p>
<ul><li>New descriptors are closed at exec, unless you say otherwise. <code>os.dup2</code> makes its target one that stays open. This hides a mistake that would hang in C, but only in children: the shell’s own copies still count.</li><li>Python ignores SIGPIPE, and an ignored signal stays ignored after exec. <code>yes</code> then complains about a broken pipe and doesn’t end silently. Set it back to <code>SIG_DFL</code> in the child.</li><li><code>print</code> collects text before it writes. If something is waiting there at a fork, both processes write it. Use <code>os.write</code>, or flush first.</li><li><code>sys.exit</code> in a child runs the clean-up of the whole program once more. Leave a child with <code>os._exit</code>.</li></ul>
<h3>How you know it is right</h3>
<p>The checks for parts 3 and 4 run the same script in your shell and in bash, in two directories that begin alike. They compare the output, the status and every file afterwards. If you disagree with a check, type the script into bash.</p>
<p>This shell is still far from complete. CodeCrafters’ stages go on with completion, history that is kept in a file, and more. A shell for daily use also has to manage the terminal: Ctrl-C should stop the program in front and not the shell. That is the subject of the written exercise.</p>`,
example: `<p><b>By hand: two redirections and a pipe.</b> The command is <code>err 2&gt;&amp;1 &gt;f | wc -l</code>. The program <code>err</code> writes one line to output and one to errors. What does <code>wc</code> count, and what is in f?</p>
<p>The shell makes a pipe. Its table then has two more entries, say 3 for reading and 4 for writing. T is the terminal, and P the pipe.</p>
<div class="scroll"><table class="tb"><thead><tr><th>Process</th><th>Step</th><th>0</th><th>1</th><th>2</th><th>3</th><th>4</th></tr></thead><tbody><tr><td>shell</td><td>pipe</td><td>T</td><td>T</td><td>T</td><td>P read</td><td>P write</td></tr><tr><td>child 1</td><td>after fork</td><td>T</td><td>T</td><td>T</td><td>P read</td><td>P write</td></tr><tr><td>child 1</td><td>dup2(4, 1), close 3 and 4</td><td>T</td><td>P write</td><td>T</td><td>–</td><td>–</td></tr><tr><td>child 1</td><td><code>2&gt;&amp;1</code></td><td>T</td><td>P write</td><td>P write</td><td>–</td><td>–</td></tr><tr><td>child 1</td><td><code>&gt;f</code></td><td>T</td><td>f</td><td>P write</td><td>–</td><td>–</td></tr><tr><td>shell</td><td>close 4</td><td>T</td><td>T</td><td>T</td><td>P read</td><td>–</td></tr><tr><td>child 2</td><td>dup2(3, 0), close 3</td><td>P read</td><td>T</td><td>T</td><td>–</td><td>–</td></tr><tr><td>shell</td><td>close 3</td><td>T</td><td>T</td><td>T</td><td>–</td><td>–</td></tr></tbody></table></div>
<p>Now child 1 becomes <code>err</code>. Its output goes into f, and its errors into the pipe. <code>wc</code> counts one line, the error, and prints 1. The file contains the normal output.</p>
<p><i>Why the pipe comes first.</i> The redirections of a command are applied after the pipe is connected. So <code>2&gt;&amp;1</code> finds the pipe in entry 1. If the shell did it the other way round, <code>2&gt;&amp;1</code> would find the terminal.</p>
<p>*When does <code>wc</code> end?* When no writing end is open. There were three: the shell’s entry 4, closed after the first fork; child 1’s entry 4, closed after dup2; and child 1’s entry 2, closed when <code>err</code> ends. Leave out the first of these, and <code>wc</code> never prints anything.</p>`,
traps: [`Replacing variables before looking for operators and quotes.`, `Storing a word as a text, so that nobody knows later which <code>$</code> was quoted.`, `Splitting a value inside double quotes, or not splitting it outside.`, `Leaving a writing end of a pipe open in the shell. The last program never sees the end of its input.`, `Waiting for each program of a pipeline before starting the next. It works until the output is longer than the pipe.`, `Applying <code>2&gt;&amp;1</code> as if it tied the two together. It copies where 1 points at that moment.`, `Not putting the shell’s own descriptors back after <code>cd x &gt;f</code>.`, `Calling <code>os.wait()</code> for a command in the foreground, and getting a background job.`, `Going on in the child after exec has failed. Then two shells read the same input.`],
ex: [
 { id: 'N3-1', title: `shlab part 1: words and quotes`, task: `Cut a line into words and operators.`,
   script: { file: 'check_shlab.py', key: 'sh_check', starter: 'sh_starter', yours: 'shlab.py', needs: 'Python 3.8 or later', web: true, run: 'python3 check_shlab.py 1' },
   done: [`4 of 4 for part 1. This part runs in the browser.`, `On paper: the pieces of <code>a'b c'"d"\\ e</code>, each with the way it was quoted.`], hints: [`Which three states can you be in when you look at a character?`, `When does a word begin: at its first character, or at its first quote? What about <code>''</code>?`, `For a digit before <code>&gt;</code>, ask whether a word has already begun, and what the next character is.`] },
 { id: 'N3-2', title: `shlab part 2: variables`, task: `Replace variables, and split what came out of them.`,
   script: { file: 'check_shlab.py', key: 'sh_check', starter: 'sh_starter', yours: 'shlab.py', needs: 'Python 3.8 or later', web: true, run: 'python3 check_shlab.py 2' },
   done: [`6 of 6 for part 2. This part runs in the browser.`, `The three words that <code>a$x'b'</code> gives for <code>x="1 2 "</code>, explained without running it.`], hints: [`Keep the word that is being built, and a sign for “none has begun”. What does a blank from a value do in each case?`, `A quoted piece begins a word even if it is empty.`] },
 { id: 'N3-3', title: `shlab part 3: programs, redirections and built-in commands`, task: `Start programs, connect their files, and keep the shell itself unchanged.`,
   script: { file: 'check_shlab.py', key: 'sh_check', starter: 'sh_starter', yours: 'shlab.py', needs: 'Python 3.8 or later on Linux, macOS, WSL or Termux, with bash', local: 'it starts real processes. Termux on a phone can do that', run: 'python3 check_shlab.py 3' },
   done: [`8 of 8 for part 3.`, `The table of descriptors for <code>err 2&gt;&amp;1 1&gt;&amp;2 3&gt;f</code>, one row for each step.`], hints: [`Begin with one program without redirections. Then add <code>$?</code>, then <code>&gt;</code>.`, `What has to happen in the child, and what in the shell? Write two lists before you write code.`, `If a random script fails, take away lines until it is as short as possible, and run it in bash.`, `Your messages must go to descriptor 2 as it is at that moment.`] },
 { id: 'N3-4', title: `shlab part 4: pipelines, conditions and jobs`, task: `Run several programs at once, and others in the background.`,
   script: { file: 'check_shlab.py', key: 'sh_check', starter: 'sh_starter', yours: 'shlab.py', needs: 'Python 3.8 or later on Linux, macOS, WSL or Termux, with bash', local: 'it starts real processes. Termux on a phone can do that', run: 'python3 check_shlab.py 4' },
   done: [`7 of 7 for part 4, and part 3 still passes.`, `The table from the worked example, drawn again for <code>a | b | c</code>.`], hints: [`In a loop, carry the reading end of the previous pipe along to the next command.`, `If it hangs: which process still has a writing end open? On Linux, look into <code>/proc/PID/fd</code>.`, `A background job may contain <code>&amp;&amp;</code>. What do you have to fork, if the whole of it runs in the background?`, `Store the text of a job when you parse the line. Which positions in the line do you need for that?`] },
 { id: 'N3-5', title: `Problem set: arguments, descriptors and processes`, task: `Work these on paper, then check. Bash will confirm most of them.`,
   pset: { items: [
     { q: `With <code>x="1 2 "</code> and <code>y=""</code>, how many arguments does <code>prog a"b c"$x'' "$y"</code> receive?`, ans: 4, tol: 0, sol: `<code>ab c1</code>, then <code>2</code>. The blank at the end of x ends that word, and the quoted empty text makes one of its own. <code>"$y"</code> is another empty one.` },
     { q: `The shell runs a pipeline of 5 commands. How many ends of pipes does it have to close in its own process?`, ans: 8, tol: 0, sol: `5 commands need 4 pipes, and each has 2 ends.` },
     { q: `A program writes <code>hello</code> to 1 and then <code>abc</code> to 2. How many bytes long is f after <code>prog &gt;f 2&gt;f</code>?`, ans: 5, tol: 0, sol: `The two entries have a position each. <code>abc</code> is written over <code>hel</code>, and f contains <code>abclo</code>.` },
     { q: `And after <code>prog &gt;f 2&gt;&amp;1</code>?`, ans: 8, tol: 0, sol: `One position for both: <code>helloabc</code>.` },
     { q: `How many lines does <code>true || echo a &amp;&amp; echo b; false &amp;&amp; echo c || echo d</code> print?`, ans: 2, tol: 0, sol: `b and d. From the left: the first <code>echo</code> is skipped, and the status stays 0. In the second list the status stays 1, so the part after <code>||</code> runs.` },
     { q: `How many seconds pass until the shell has finished the line <code>sleep 3 | sleep 5; sleep 2 &amp; sleep 1</code>?`, ans: 6, tol: 0, sol: `The pipeline takes as long as its slowest part, 5. The background job isn’t waited for. Then 1 more.` },
     { q: `A program calls fork three times in a row, and nobody checks the result. How many processes are there at the end, with the first one?`, ans: 8, tol: 0, sol: `Each call doubles the number: 2, 4, 8. This happens in a shell whose child goes on after a failed exec.` },
     { q: `A program was ended by signal 9. What does <code>echo $?</code> print?`, ans: 137, tol: 0, sol: `128 + 9.` }] },
   done: [`8 of 8, with a line of explanation for each miss.`], hints: [`Draw the table of descriptors before you count.`] },
 { id: 'N3-6', title: `Written defence: Ctrl-C`, task: `While <code>sleep 100 | cat</code> runs, somebody presses Ctrl-C. Both programs should end, and your shell should go on. Write a page on how you would do that, before any code. Then build it.`,
   rubric: { prompt: `Which processes get the signal and why, what the shell changes at the start of a job, what it changes back afterwards, and how you would test it.`,
     points: [`Where it comes from: the terminal turns the key into the signal SIGINT and sends it to every process of the group that is in the foreground, and not to one program.`, `The shell itself must survive: it is in another group, or it ignores the signal.`, `A child must not inherit that: what is ignored stays ignored after exec, so the child sets the signal back before it.`, `All programs of a pipeline belong to one group, so that all are stopped. A background job has a group of its own, and Ctrl-C doesn’t reach it.`, `The terminal is handed to the job’s group at the start and taken back when the job has ended, or the shell can’t read the next line.`, `Status and test: a program that was stopped gives 130. The test needs a terminal, for example a pseudo-terminal from Python’s <code>pty</code>.`] },
   done: [`Written before any code, then marked against the rubric.`], hints: [`Try it in your shell first. What ends, and why?`, `Read the manual pages of <code>setpgid</code> and <code>tcsetpgrp</code>.`] }],
viva: { q: `Why does a shell use fork and exec as two calls, and what goes wrong in a pipeline if the shell forgets to close a descriptor?`, points: [`Between the two calls the child changes its own table of descriptors, and the parent’s stays as it was`, `exec keeps the table, so the new program needs to know nothing about files or pipes`, `A reader sees the end of the input only when every writing end is closed, and the shell holds a copy`, `All programs of a pipeline have to run at once, because a pipe holds only a limited amount`, `<code>cd</code> and <code>export</code> have to run in the shell itself, and their redirections must be undone afterwards`, `Variables are replaced after the operators were found, so that a value can’t become a command`, `Comparing with bash shows agreement on the scripts that were tried, and only for the part of the language that the lab uses`] },
reads: ['xv6book', 'codecrafters', 'byox'],
gate: `All 25 checks pass three times with new seeds, the problem set is done, and you can draw the descriptors of a pipeline with redirections for every process in it.`
};

R.N4 = {
why: `In F1 you computed the ids that Git gives to files, folders and commits. Here you store those objects on disk so that Git itself accepts them, read the packed form that travels over the network, and clone a repository from a server. The order follows CodeCrafters’ <i>Build your own Git</i>. The formats come from Git’s own documentation.`,
lesson: `
<h3>A dictionary on disk</h3>
<p>F1 described Git’s data: blobs, trees and commits, each named by the SHA-1 of its content. On disk that is a dictionary with two operations. <i>Write</i> takes a type and bytes, and returns an id. <i>Read</i> takes an id, and returns the type and the bytes.</p>
<p>The bytes that are hashed begin with a header: the type, a blank, the length in decimal, and a zero byte. For a file that contains <code>hello world</code> they are</p>
<pre>blob 11\\0hello world</pre>
<p>and their SHA-1 is <code>95d09f2b10159347eece71399a7e2e907ea3df4f</code>. The same bytes, compressed with zlib, go into the file</p>
<pre>.git/objects/95/d09f2b10159347eece71399a7e2e907ea3df4f</pre>
<p>This is called a <b>loose object</b>. The first two digits are a directory, because some file systems are slow when one directory has very many entries.</p>
<p>The id is computed <i>before</i> compression. Compression has levels and versions, and the same content can give different compressed files. The id must not depend on that.</p>
<h3>What the id gives you</h3>
<ul><li><b>Equal contents are stored once.</b> If the file exists, there is nothing to do.</li><li><b>Damage is noticed.</b> Read the object, hash it again, and compare. A changed bit gives another id.</li><li><b>Nothing is ever changed.</b> A new content has a new id, so writers never overwrite each other’s data.</li></ul>
<p>One danger is left. If the machine stops in the middle of a write, half a file stands under a final name, and the next write believes that the object exists. So write to a temporary name, and rename at the end. Within one file system, a rename puts the complete file there in a single step. C3 and R5 do the same with their files. They also call <code>sync</code>, so that the data survives a power failure, and this lab leaves that out.</p>
<h3>Trees</h3>
<p>A tree is the content of one directory. For each entry it has the mode, a blank, the name, a zero byte, and the <i>20 raw bytes</i> of the id, not its 40 digits. There is nothing between entries. A reader looks for the next zero byte, and then takes exactly 20 bytes. Those may contain zeros too, so splitting at zeros doesn’t work.</p>
<p>Entries are sorted, so that the same directory always gives the same id. The order is by bytes, with one exception: a directory is compared as if its name ended in <code>/</code>. Take a directory <code>a</code> and the files <code>a-b</code>, <code>a.b</code> and <code>a0</code>. In ASCII, <code>-</code> is 45, <code>.</code> is 46, <code>/</code> is 47 and <code>0</code> is 48. The order is</p>
<div class="scroll"><table class="tb"><thead><tr><th>Entry</th><th>Compared as</th></tr></thead><tbody><tr><td><code>a-b</code></td><td><code>a-b</code></td></tr><tr><td><code>a.b</code></td><td><code>a.b</code></td></tr><tr><td><code>a</code>, a directory</td><td><code>a/</code></td></tr><tr><td><code>a0</code></td><td><code>a0</code></td></tr></tbody></table></div>
<p>With ordinary sorting, <code>a</code> would come first. The tree would have another id, and <code>git fsck</code> would complain.</p>
<p>Git stores few things about a file: its content, its name, whether it may be executed, and whether it is a symbolic link. A link is a blob with the path that it points to. An empty directory can’t be stored, except as the outermost tree.</p>
<h3>Commits and references</h3>
<p>A commit is text: a line for the tree, one for each parent, author, committer, an empty line, and the message.</p>
<p>References are the only part that changes. <code>.git/refs/heads/main</code> is a file with an id. <code>.git/HEAD</code> usually contains <code>ref: refs/heads/main</code>, a reference to a reference. To commit is to write a few objects and then to change one small file. If HEAD contains an id itself, no branch moves with your commits. Git calls that a <b>detached HEAD</b>.</p>
<p><i>Walking through history.</i> Commits form a graph without cycles. If you follow every parent and don’t remember where you have been, a history with 18 merges in a row takes 2^18 = 262,144 paths, although it has only 55 commits. Remember what you have seen. To print children before their parents, first count the children of each commit that you can reach. Then take out a commit whose count is 0, and subtract 1 from each of its parents. That is topological sorting from F4.</p>
<h3>Trees from strangers</h3>
<p>When you check out a repository that you cloned, somebody else has chosen the names of the files. What if a tree contains the name <code>../../.bashrc</code>? Or <code>.git</code>, with a file <code>config</code> inside it? Programs named in Git’s configuration are run by Git, so writing that file means running foreign code. On systems that ignore capitals, <code>.GiT</code> is the same directory.</p>
<p>There is a slower way too: a symbolic link <code>s</code> that leads somewhere else, and in the same tree a directory <code>s</code> with files. Writing the link first and then the files would put them outside.</p>
<p>So check <i>every</i> name of the whole tree before you write the first file. This is the <code>../../etc/passwd</code> of B6 again, in a place where few expect it: inside a data structure whose hash is correct. <i>A correct hash says that the data wasn’t changed. It doesn’t say that it is harmless.</i></p>
<h3>Packs</h3>
<p>Loose objects are simple and wasteful. We took a file of 89 KB, changed one line of it in each of 50 commits, and measured. The 150 loose objects took 2.48 MB, since every version of the file is stored in full. After <code>git gc</code> they took 0.12 MB.</p>
<p>The difference is the <b>pack</b>: one file with many objects, some of them stored as differences.</p>
<div class="scroll"><table class="tb"><thead><tr><th>Part</th><th>Content</th></tr></thead><tbody><tr><td>Header</td><td><code>PACK</code>, the version (2), the number of objects, 4 bytes each</td></tr><tr><td>Each object</td><td>type and size, then the compressed content</td></tr><tr><td>End</td><td>SHA-1 of everything before it</td></tr></tbody></table></div>
<p><i>Type and size</i> share a number of variable length. In each byte, the top bit says that another byte follows. The first byte has 3 bits for the type and the lowest 4 bits of the size. Each further byte adds 7 bits, on the higher side.</p>
<p>The compressed length is nowhere. Only the decompressor finds out where an object ends. In Python, <code>zlib.decompressobj</code> puts what follows into <code>unused_data</code>. That is a copy. If you hand it the whole rest of the pack each time, the work grows with the square of the size: with 6,000 objects in 3 MB it took 0.83 s, and with small pieces 0.012 s.</p>
<h3>Deltas</h3>
<p>A delta builds an object from another one, its <b>base</b>. It begins with two sizes, that of the base and that of the result. Then come instructions, of two kinds:</p>
<ul><li><i>Copy</i> a range from the base.</li><li><i>Insert</i> the next n bytes of the delta, with n from 1 to 127.</li></ul>
<p>A copy is written compactly. The top bit of the instruction is 1. The seven others say which bytes follow: up to four for the offset, up to three for the length. A byte that is 0 is left out. A length of 0 stands for 65,536.</p>
<p>The base is named in one of two ways. Type 7 gives its id. Type 6 gives the distance back to it within the pack, which is shorter. The distance uses <i>another</i> encoding than the sizes: the high bits come first, and 1 is added at every step. Without that 1, small numbers would have several spellings, such as <code>80 05</code> for 5. With it, two bytes begin at 128, where one byte ends.</p>
<p>A base can be a delta itself, and with type 7 it may come later in the pack. So a single pass isn’t enough. Keep the deltas whose base you don’t know yet, sorted by that base. Whenever an object is finished, take out those that waited for it.</p>
<h3>Cloning</h3>
<p>Git’s servers speak HTTP, and a clone takes two requests. Both use <b>packets</b>: 4 hex digits for the length, including those 4, and then the content. <code>0000</code> is a separator without content.</p>
<ol><li><code>GET &lt;url&gt;/info/refs?service=git-upload-pack</code> returns the references: a packet for each, with an id and a name. The first also lists what the server is able to do.</li><li><code>POST &lt;url&gt;/git-upload-pack</code> sends a packet <code>want &lt;id&gt;</code> for each object that you want, then <code>0000</code> and <code>done</code>. The server answers <code>NAK</code>, which here only means that you have nothing in common, and then sends a pack.</li></ol>
<p>You name only the ends of the branches. The server finds everything that they lead to.</p>
<p><i>Fetching later</i> works the same way, with <code>have</code> lines for the commits that you already own. The server then leaves out what those lead to. That works because an id stands for everything behind it: if you have a commit completely, you have its whole history.</p>
<h3>How you know it is right</h3>
<p>Parts 1 to 3 are compared with an encoder inside the checker, which makes random folders, histories and packs. Part 4 asks Git. It serves repositories on your own machine, lets you clone them, and then runs <code>git fsck</code> and <code>git status</code> on your copy.</p>
<p>The checks show that Git accepts your files. They don’t show what happens when two programs write a reference at the same time. Real Git uses lock files for that, and this lab doesn’t. It also leaves out the index (the list behind <code>git add</code>), finding deltas, and pushing. The written exercise is about the second.</p>`,
example: `<p><b>By hand: a delta.</b> The base is the text <code>The lamp is on.</code>, 15 bytes long. The delta is, in hex,</p>
<p><code>0f 10 90 0c 04 6f 66 66 2e</code></p>
<ul><li><code>0f</code> is below 128, so the size is complete: the base has 15 bytes. That agrees.</li><li><code>10</code> is 16: the result will have 16 bytes.</li><li><code>90</code> is 1001 0000 in binary. The top bit says copy. Of the four offset bits, the lowest four, none is set, so no offset byte follows and the offset is 0. Of the three length bits, the lowest is set, so one length byte follows.</li><li><code>0c</code> is that byte: 12. Copy 12 bytes from 0, <code>The lamp is </code>.</li><li><code>04</code> has the top bit clear: insert the next 4 bytes. <code>6f 66 66 2e</code> is <code>off.</code></li></ul>
<p>The result is <code>The lamp is off.</code>, and it has 12 + 4 = 16 bytes, as announced.</p>
<p><b>And its place in a pack.</b> Suppose the delta has the distance form, and its base begins 300 bytes earlier. The delta is 9 bytes long.</p>
<p><i>Type and size.</i> Type 6 is 110, and 9 is 1001. The size fits into 4 bits, so the top bit is 0. The byte is 0110 1001, or <code>69</code>.</p>
<p><i>Distance.</i> The lowest 7 bits of 300 are 44, or <code>2c</code>, and what is left is 2. Subtract 1, which gives 1, and set the top bit: <code>81</code>. The bytes are <code>81 2c</code>.</p>
<p><i>Backwards.</i> Begin with 1. The top bit was set, so add 1, shift by 7, and add 44: 2 × 128 + 44 = 300.</p>
<p>A reader that uses the rule for sizes here gets 1 + 44 × 128 = 5,633, and looks far before the beginning of the pack. For distances up to 127 both rules agree, so a test with a small pack doesn’t show the mistake.</p>`,
traps: [`Hashing the content without its header, or the compressed bytes.`, `Splitting a tree at zero bytes. An id may contain zeros.`, `Sorting a directory by its bare name.`, `Following a symbolic link while saving. A link to <code>..</code> then never ends.`, `Writing files during checkout before all names are checked.`, `Walking through history without remembering what was seen.`, `Reading the distance of a delta with the rule for sizes.`, `Expecting a base to stand before its delta, or resolving chains with recursion.`, `Giving the decompressor the whole rest of the pack for each object.`, `Trusting the size in a header without comparing it with what came out.`],
ex: [
 { id: 'N4-1', title: `vcslab part 1: objects`, task: `Write and read objects as Git stores them.`,
   script: { file: 'check_vcslab.py', key: 'vc_check', starter: 'vc_starter', yours: 'vcslab.py', needs: 'Python 3.8 or later', web: true, run: 'python3 check_vcslab.py 1' },
   done: [`6 of 6 for part 1. This part runs in the browser.`, `On paper: the bytes of the tree with one file <code>a</code>, before they are hashed.`], hints: [`Look at a real object: <code>python3 -c "import zlib,sys; print(zlib.decompress(open(sys.argv[1],'rb').read()))" FILE</code>.`, `Which three things can be wrong with a file that you read? Each needs its own test.`, `For the order of a tree, sort by a key, and let the key differ for directories.`] },
 { id: 'N4-2', title: `vcslab part 2: folders, history and checkout`, task: `Store a folder, walk through history, and write a tree back to disk.`,
   script: { file: 'check_vcslab.py', key: 'vc_check', starter: 'vc_starter', yours: 'vcslab.py', needs: 'Python 3.8 or later', web: true, run: 'python3 check_vcslab.py 2' },
   done: [`8 of 8 for part 2. This part runs in the browser.`, `A list of the names that checkout refuses, with the damage that each could do.`], hints: [`What should <code>save</code> return for a folder in which nothing can be stored? Decide that first.`, `<code>os.path.isdir</code> follows links. In which order do you have to ask?`, `For the history: when may a commit be printed? When all of its children have been.`, `Do the check and the writing in two passes over the tree.`] },
 { id: 'N4-3', title: `vcslab part 3: packs and deltas`, task: `Read a pack with all kinds of objects.`,
   script: { file: 'check_vcslab.py', key: 'vc_check', starter: 'vc_starter', yours: 'vcslab.py', needs: 'Python 3.8 or later', web: true, run: 'python3 check_vcslab.py 3' },
   done: [`7 of 7 for part 3. This part runs in the browser.`, `The bytes for a distance of 300 and for a size of 300, worked out by hand.`], hints: [`Write one small function that returns the next byte and raises an error at the end. Everything else can use it.`, `Begin with packs without deltas, and check that you end exactly at the checksum.`, `For a waiting delta, the base may be known by its position or by its id. A finished object has to answer to both.`, `A list of work that is still to be done replaces recursion.`] },
 { id: 'N4-4', title: `vcslab part 4: clone`, task: `Let Git judge your files, and copy a repository from a server.`,
   script: { file: 'check_vcslab.py', key: 'vc_check', starter: 'vc_starter', yours: 'vcslab.py', needs: 'Python 3.8 or later, and git', local: 'it starts git and a small server on your own machine. Termux on a phone can do that', run: 'python3 check_vcslab.py 4' },
   done: [`5 of 5 for part 4.`, `<code>python3 vcslab.py clone https://github.com/&lt;you&gt;/&lt;a small public repository&gt; copy</code> works, and <code>git log</code> in it shows the history.`], hints: [`Print the answer to the first request before you take it apart.`, `The second answer isn’t made only of packets. Where does the pack begin?`, `If the server answers with an error text, read it: it comes as a packet.`, `An annotated tag is an object of its own. Which id is in its reference?`] },
 { id: 'N4-5', title: `Problem set: bytes and ids`, task: `Work these on paper, then check.`,
   pset: { items: [
     { q: `How many bytes are hashed for a blob whose content has 100 bytes?`, ans: 109, tol: 0, sol: `<code>blob</code>, a blank, <code>100</code> and a zero byte are 9 bytes, and then the content.` },
     { q: `How many bytes long is the content of a tree with one file named <code>readme</code>, mode 100644?`, ans: 34, tol: 0, sol: `6 for the mode, 1 blank, 6 for the name, 1 zero byte, 20 for the id.` },
     { q: `You change one file at <code>a/b/c.txt</code> and commit. How many new objects does Git store?`, ans: 5, tol: 0, sol: `The blob, the trees of <code>b</code>, <code>a</code> and the outermost folder, and the commit. Everything else keeps its id.` },
     { q: `A directory <code>lib</code> and the files <code>lib.py</code>, <code>lib-x</code> and <code>lib0</code> are in one folder. At which place, counted from 1, does the directory stand in the tree?`, ans: 3, tol: 0, sol: `It counts as <code>lib/</code>. The bytes after <code>lib</code> are - (45), . (46), / (47) and 0 (48).` },
     { q: `An object in a pack begins with the bytes <code>bc 12</code>. What is its size?`, ans: 300, tol: 0, sol: `<code>bc</code> is 1 011 1100: another byte follows, type 3, lowest bits 12. <code>12</code> is 18, moved up by 4 bits: 288. Together 300.` },
     { q: `A delta contains the instruction <code>b1 05 00 01</code>. How many bytes does it copy?`, ans: 256, tol: 0, sol: `<code>b1</code> is 1011 0001: one offset byte and the two lower length bytes follow. The offset is 5, and the length 0 + 1 × 256. (Git itself would leave out the byte that is 0.)` },
     { q: `The distance to a base is written <code>80 00</code>. How large is it?`, ans: 128, tol: 0, sol: `Begin with 0, add 1, shift by 7: 128. Then add 0. It is the smallest number with two bytes.` },
     { q: `Which four digits begin the packet <code>want </code>, 40 digits and a newline? Give the length in decimal.`, ans: 50, tol: 0, sol: `4 + 5 + 40 + 1 = 50, written <code>0032</code>.` }] },
   done: [`8 of 8, with a line of explanation for each miss.`], hints: [`Write the byte in binary before you decide what its parts mean.`] },
 { id: 'N4-6', title: `Written defence: finding deltas`, task: `You can apply deltas, but you can’t make them. Design the part that turns 10,000 loose objects into a small pack. Write a page before any code.`,
   rubric: { prompt: `How you find copies, which objects you compare with each other, how you know that the result is right, and what limits the time.`,
     points: [`Finding copies: cut the base into short blocks, put their hashes into a table, and look up the target at each position. A hit is made longer in both directions.`, `A hash can lie, so the bytes are compared before a copy is written.`, `Choosing the base: comparing all pairs grows with the square of the number of objects. So sort by type, name and size, and compare each with only a few neighbours.`, `No cycles: an object may only use a base that is itself complete without it.`, `Long chains save space and cost time on reading. So their length is limited.`, `A delta is used only if it is smaller than the compressed object.`, `The test: applying the delta gives the target for random pairs, including empty ones, equal ones, and ones with nothing in common. <code>git index-pack</code> accepts the pack, and <code>git verify-pack -v</code> shows the chains.`] },
   done: [`Written before any code, then marked against the rubric.`], hints: [`What does a new version of a file usually have in common with the old one, and where?`, `How long may it take to compare two files of 1 MB?`] }],
viva: { q: `Why does Git name objects by their hash, and what does it gain and not gain from that when it clones a repository from a stranger?`, points: [`Equal contents have one id, so they are stored and sent once`, `A changed bit is noticed, because the hash is computed again`, `An id stands for everything it leads to, so a few <code>have</code> lines describe a whole history`, `References are the only part that changes, and changing one is a small step at the end`, `The hash is computed over the header and the uncompressed content, so storage can change from loose to packed without changing ids`, `A correct hash doesn’t make content harmless: names in trees must be checked before files are written`, `The checks don’t cover two programs writing at once, or the index`] },
reads: ['gitformats', 'codecrafters', 'byox'],
gate: `All 26 checks pass three times with new seeds, you have cloned a repository of your own from GitHub, the problem set is done, and you can take a delta apart byte by byte.`
};

R.N8 = {
why: `In X3 you saw that a regular grammar is one whose rules fit into a single expression, and in N1 and N2 you wrote parsers. Here you build the engine that runs a pattern, twice. The first version tries one possibility after another, and some short patterns keep it busy for hours. The second follows all possibilities at once and never needs more than the length of the pattern times the length of the text. Around it you build a small <code>grep</code>, in the order of CodeCrafters’ stages.`,
lesson: `
<h3>A pattern is a small language</h3>
<p>The pattern <code>ab*|c</code> has an order of its own. Repetition binds most tightly, then one-after-the-other, then <code>|</code>. So it means <code>(a(b*))|c</code>. As a grammar, with one rule for each level:</p>
<pre>alt    = cat ( "|" cat )*
cat    = rep*
rep    = atom ( "*" | "+" | "?" | "{" numbers "}" )?  "?"?
atom   = character | class | "(" alt ")" | "^" | "$" | reference</pre>
<p>This is recursive descent, as in N1: one function for each rule. The result is a tree. Two details are easy to miss. A <code>cat</code> may be empty, because <code>a|</code> and <code>()</code> are allowed. And groups are numbered by their <i>opening</i> bracket, so take the number before you parse what is inside.</p>
<h3>Trying one way after another</h3>
<p>The direct way to match follows the tree. To match <code>xy</code>, match x, and then y where x ended. But x may be able to end in several places. In <code>a*ab</code> on the text <code>aaab</code>, <code>a*</code> can take three, two, one or no characters, and only the choice of two leads to a match.</p>
<p>So a function that returns one end isn’t enough. Give each function a second argument instead: <i>what has to come afterwards</i>.</p>
<pre>match(node, i, rest):   true if node matches at i, up to some e, and rest(e) is true</pre>
<p>For a character: test it, and call <code>rest(i + 1)</code>. For <code>x|y</code>: try x with the same rest, and if that fails, y. For <code>x*</code>: try x with the rest “the same repetition again”, and if that fails, call the rest right away. Such an argument is called a <b>continuation</b>. This method is called <b>backtracking</b>, since a failure leads back to the last choice.</p>
<p>Rob Pike’s matcher, which Brian Kernighan explains in <i>Beautiful Code</i>, does this in about 30 lines of C for a smaller language. It has only single characters before <code>*</code>, so a loop is enough there.</p>
<h3>Which match?</h3>
<p><code>grep</code> could be content with yes or no. To show the match, one has to be chosen, and there are two traditions.</p>
<ul><li><b>First by order.</b> Perl, Python, JavaScript and Go take the match that a backtracker would find first. In <code>a|ab</code>, the left side comes first, so on the text <code>ab</code> the match is <code>a</code>.</li><li><b>Longest.</b> POSIX tools such as <code>grep</code> take the longest of those that begin furthest left: <code>ab</code>.</li></ul>
<p>This lab uses the first rule. A greedy <code>x*</code> prefers one more round to stopping. The reluctant <code>x*?</code> prefers stopping. This order is a part of the result. It isn’t only a matter of speed.</p>
<h3>Two traps of repetition</h3>
<p><b>Rounds without characters.</b> In <code>(a*)*</code> on the text <code>b</code>, the inner part matches nothing, successfully. The outer star could repeat that for ever. So a further round counts only if it has used up at least one character.</p>
<p><b>Groups that must be forgotten.</b> A group stores where it matched. If the attempt fails later, the stored place has to go back to what it was before. Otherwise a group shows a text from an attempt that was given up.</p>
<h3>How slow can it get?</h3>
<p>Take n times <code>a?</code> and then n times <code>a</code>, on a text of n letters a. For n = 3 the pattern is <code>a?a?a?aaa</code> and the text <code>aaa</code>. The only match lets every <code>a?</code> take nothing. But each of them prefers to take a letter, so the backtracker tries that first.</p>
<p>We counted the comparisons of a pattern character with a text character in a correct solution:</p>
<div class="scroll"><table class="tb"><thead><tr><th>n</th><th>Trying one after another</th><th>All at once</th></tr></thead><tbody><tr><td>5</td><td>111</td><td>40</td></tr><tr><td>10</td><td>6,143</td><td>155</td></tr><tr><td>15</td><td>278,527</td><td>345</td></tr><tr><td>20</td><td>11,534,335</td><td>610</td></tr></tbody></table></div>
<p>The first column is (n + 2) × 2^(n − 1) − 1, and the second n(3n + 1)/2. Python’s <code>re</code> is a backtracker too, much faster in each step, but with the same growth. On the machine where this was written it needed 0.57 s for n = 24 and 2.4 s for n = 26. Two more letters cost four times the time.</p>
<p>This matters when a pattern meets texts from strangers. <code>(a+)+b</code> looks harmless, and a text of 30 letters a without a b keeps a backtracker busy for a very long time. That is an attack with its own name, <b>ReDoS</b>. A server can be stopped by one line of input.</p>
<h3>All ways at once</h3>
<p>The backtracker does the same work many times. At position 7, in the same place of the pattern, the future doesn’t depend on how it came there. So there are only (places in the pattern) × (positions in the text) different situations.</p>
<p>Translate the tree into a program. Four kinds of instructions are enough for matching:</p>
<div class="scroll"><table class="tb"><thead><tr><th>Instruction</th><th>Meaning</th></tr></thead><tbody><tr><td><code>char c</code></td><td>if the present character is c, go on with the next instruction at the next position</td></tr><tr><td><code>jmp x</code></td><td>go on at x</td></tr><tr><td><code>split x, y</code></td><td>go on at x <i>and</i> at y, and prefer x</td></tr><tr><td><code>match</code></td><td>the pattern has matched</td></tr></tbody></table></div>
<p>Repetition and choice become:</p>
<pre>x*     L1: split L2, L3
       L2: (x)
           jmp L1
       L3:

x|y    L1: split L2, L3
       L2: (x)
           jmp L4
       L3: (y)
       L4:</pre>
<p>For the reluctant forms, exchange the two targets of the split. <code>x+</code> is x followed by <code>x*</code>, and <code>x{2,4}</code> is <code>xx</code> followed by two optional copies. This is a <b>nondeterministic automaton</b> in the form of a program. The construction goes back to Ken Thompson, and Go’s <code>regexp</code> package and RE2, which Russ Cox wrote, use it.</p>
<p>Run it with a list of places, called <b>threads</b>. For each character of the text:</p>
<ol><li>Follow every <code>jmp</code> and <code>split</code> at once, until only <code>char</code> and <code>match</code> are left in the list.</li><li>Compare each <code>char</code> in the list with the character. Those that fit put their next instruction into the list for the next position.</li></ol>
<p><b>Each place stands in a list at most once.</b> If a second thread arrives at the same place, drop it. That single test makes the method fast: a list is never longer than the program, so the work is at most length of the program × length of the text. It also stops the rounds without characters, because they return to a place that is already in the list.</p>
<h3>Keeping the order</h3>
<p>Yes or no is easy now. To get the <i>same match</i> as the backtracker, the list must have an order: the thread that the backtracker would try first stands first.</p>
<ul><li><code>split x, y</code> adds everything that x leads to, and then everything that y leads to.</li><li>If two threads meet in one place, the first stays. It is the preferred one.</li><li>If <code>match</code> is reached in the list, note the result, and <b>drop all threads after it</b>. They are less preferred. The threads before it go on, since they may still find a match that is preferred.</li><li>To search anywhere in the text, add a new thread at the beginning of the program at every position, <i>at the end</i> of the list, as long as no match has been found. Earlier beginnings stay ahead.</li></ul>
<p>For groups, each thread carries its own positions, and an instruction <code>save k</code> stores the present position there. When a thread splits, both continue with the same values. A change must not reach the other thread, so copy before you store.</p>
<h3>Looking up instead of computing</h3>
<p>If only yes or no is asked, the order doesn’t matter, and the list is a <i>set</i> of places. The next set depends only on the present set and on the character. So it can be computed once and stored: sets are the states, and the stored steps form a <b>deterministic automaton</b>. After that, each character costs one look-up.</p>
<p>How many states can there be? For <code>(a|b)*a(a|b)(a|b)…</code> with k characters after the a, the automaton has to remember for each of the last k + 1 characters whether it was an a. We counted 8 states for k = 2 and 512 for k = 8, which is 2^(k + 1). Computing all of them in advance can fail.</p>
<p>So compute them <b>when they are needed</b>. A text of n characters needs at most n of them, and ordinary patterns need a few. If the memory is full, throw all of them away and go on from the present state. RE2 does this. It also watches how often that happens, and changes to the list method if the store doesn’t pay any more.</p>
<h3>What no automaton can do</h3>
<p><code>^(a*)b\\1$</code> matches a text with the same number of letters a on both sides of the b. Suppose that an automaton with a fixed number of states could do that. After <code>a</code>, <code>aa</code>, <code>aaa</code> and so on, it must be in a different state each time, because different continuations are right. With more such texts than states, two of them lead to the same state. Then it treats both alike, and one of the answers is wrong.</p>
<p>So references are outside of what these automata can recognise, although their notation is usually called “regular expression”. Go and RE2 leave them out for that reason. The lab’s <code>grep</code> looks at the pattern first, and takes the slow method only if a reference is there.</p>
<h3>How you know it is right</h3>
<p>The checks make thousands of random patterns, and compare the match and all groups with Python’s <code>re</code>. For parts 2 and 3 that is a strong test, since the two were written in quite different ways. For the speed, the texts count how often they are read.</p>
<p>The comparison avoids captured groups in rounds without characters. Engines differ there, and Go’s own source has a special case for the order of such rounds. The lab also leaves out letters without regard to case, <code>\\b</code>, look-ahead, and characters that consist of several code points.</p>`,
example: `<p><b>By hand: a list of threads.</b> The pattern is <code>(?:a|ab)b?</code> and the text <code>ab</code>. The program:</p>
<div class="scroll"><table class="tb"><thead><tr><th>Place</th><th>Instruction</th></tr></thead><tbody><tr><td>0</td><td>split 1, 3</td></tr><tr><td>1</td><td>char a</td></tr><tr><td>2</td><td>jmp 5</td></tr><tr><td>3</td><td>char a</td></tr><tr><td>4</td><td>char b</td></tr><tr><td>5</td><td>split 6, 7</td></tr><tr><td>6</td><td>char b</td></tr><tr><td>7</td><td>match</td></tr></tbody></table></div>
<p><i>Position 0, character a.</i> Begin at 0. The split leads to 1 and then to 3. The list is <b>1, 3</b>.</p>
<ul><li>Thread 1 fits. Next is 2, which jumps to 5, which splits into 6 and 7.</li><li>Thread 3 fits. Next is 4.</li></ul>
<p><i>Position 1, character b.</i> The list is <b>6, 7, 4</b>, in this order. (No thread for a new beginning is added behind them, or it would be 1, 3 again. We leave them out here, since they can’t win.)</p>
<ul><li>Thread 6 fits. Next is 7.</li><li>Thread 7 is a match, from 0 to 1. Note it, and drop thread 4.</li></ul>
<p><i>Position 2, the end.</i> The list is <b>7</b>. It is a match from 0 to 2. It came from a thread that stood before the first match, so it replaces that.</p>
<p>The result is <code>ab</code>, found with the left side, <code>a</code>, and then <code>b?</code>. The right side, <code>ab</code>, would give the same text. But thread 4 was dropped, as the backtracker would never have come to it.</p>
<p><b>The same with a reluctant repetition.</b> The pattern is now <code>(?:a|ab)b??</code>. Instruction 5 becomes <code>split 7, 6</code>. At position 1 the list is <b>7, 6, 4</b>. Thread 7 comes first: a match from 0 to 1, and both others are dropped. The list for position 2 is empty, so the search is over. The result is <code>a</code>.</p>
<p>One exchanged pair of numbers has changed the result. That is all the difference between greedy and reluctant.</p>`,
traps: [`Returning a single end from the matcher. A part can end in several places, and the first may be the wrong one.`, `Not undoing a group when an attempt fails.`, `Repeating a round that used no characters.`, `Taking the number of a group after its content was parsed.`, `Allowing the same place twice in a list. The result stays right, and the time grows exponentially again.`, `Stopping at the first match in the list method. Threads before it may still win.`, `Letting threads share one list of group positions.`, `Starting the whole search again at each position. <code>a*b</code> on a long row of a’s then takes the square of the length.`, `Testing <code>^</code> against the start of the search and not of the text. <code>grep -o '^a'</code> would then find every a in <code>aaa</code>.`, `Computing all states of the automaton in advance.`],
ex: [
 { id: 'N8-1', title: `relab part 1: the parser`, task: `Turn a pattern into a tree, and refuse what makes no sense.`,
   script: { file: 'check_relab.py', key: 're_check', starter: 're_starter', yours: 'relab.py', needs: 'Python 3.8 or later', web: true, run: 'python3 check_relab.py 1' },
   done: [`5 of 5 for part 1.`, `On paper: the tree of <code>a|b(c|)*?d</code>.`], hints: [`Write the grammar first, with one function for each rule. Where does each function stop?`, `<code>show(parse(...))</code> prints a tree.`, `What does <code>cat</code> return if there is only one part? And if there is none?`, `In brackets, read one item, and then look whether a <code>-</code> follows that isn’t the last character.`] },
 { id: 'N8-2', title: `relab part 2: trying one way after another`, task: `Write the backtracker, with groups and references.`,
   script: { file: 'check_relab.py', key: 're_check', starter: 're_starter', yours: 'relab.py', needs: 'Python 3.8 or later', web: true, run: 'python3 check_relab.py 2' },
   done: [`6 of 6 for part 2.`, `The number of comparisons for <code>a?a?aa</code> on <code>aa</code>, counted by hand and by your program.`], hints: [`Begin with characters, <code>cat</code> and <code>alt</code>. Which function does the last part of a <code>cat</code> receive as its rest?`, `What must the rest of a group do before it calls the rest that it was given, and what if that one fails?`, `For a repetition, count the rounds. When may it stop, and when may it go on?`] },
 { id: 'N8-3', title: `relab part 3: all ways at once`, task: `Get the same matches in one pass over the text.`,
   script: { file: 'check_relab.py', key: 're_check', starter: 're_starter', yours: 'relab.py', needs: 'Python 3.8 or later', web: true, run: 'python3 check_relab.py 3' },
   done: [`5 of 5 for part 3.`, `The lists for <code>a+?b?</code> on <code>aab</code>, written out position by position.`], hints: [`Print the program of a small pattern, and run it on paper before you write the loop.`, `In which order do the two targets of a split go onto a stack, if the preferred one is to come out first?`, `If the match is right and a group is wrong: which two threads share something?`, `When exactly is a new beginning added, and at which end of the list?`] },
 { id: 'N8-4', title: `relab part 4: a stored automaton, and grep`, task: `Compute states when they are needed, and build the program around the engine.`,
   script: { file: 'check_relab.py', key: 're_check', starter: 're_starter', yours: 'relab.py', needs: 'Python 3.8 or later', web: true, run: 'python3 check_relab.py 4' },
   done: [`6 of 6 for part 4.`, `Your <code>grep -c</code> on a real file agrees with the installed <code>grep -c -E</code> for three patterns.`], hints: [`What makes two states equal? Choose a form of the set that can be a key in a dictionary.`, `<code>$</code> can only be decided at the end. What has to stay in the set until then?`, `If you empty the store, the present state must be put back. What about the step that you were just storing?`, `Which part of <code>grep</code> needs only yes or no, and which needs the places?`] },
 { id: 'N8-5', title: `Problem set: order, programs and growth`, task: `Work these on paper, then check.`,
   pset: { items: [
     { q: `How many characters long is the match of <code>a|ab|abc</code> on the text <code>abc</code>, by the rule of this lab?`, ans: 1, tol: 0, sol: `The first alternative matches, so the others aren’t tried. POSIX <code>grep</code> would show 3.` },
     { q: `And the match of <code>(?:a|ab|abc)$</code> on the same text?`, ans: 3, tol: 0, sol: `<code>a</code> and <code>ab</code> aren’t followed by the end. Only the third alternative leads to the end of the pattern.` },
     { q: `How many groups does <code>((a)(?:b)(c(d)))</code> have?`, ans: 4, tol: 0, sol: `Count the opening brackets that aren’t followed by <code>?:</code>.` },
     { q: `Translate <code>ab?c*</code> with the instructions of the lesson. How many instructions does the program have, with <code>match</code>?`, ans: 7, tol: 0, sol: `char a; split and char b; split, char c and jmp; match.` },
     { q: `And <code>a{2,5}</code>, with one split for each optional copy?`, ans: 9, tol: 0, sol: `Two copies that must be there, three times split and char, and match: 2 + 6 + 1.` },
     { q: `By the formula in the lesson, how many comparisons does the backtracker make for n = 12?`, ans: 28671, tol: 0, sol: `14 × 2^11 − 1 = 28,671.` },
     { q: `A program has 50 instructions and the text 2,000 characters. The lists never hold more than one thread for each instruction. How many threads are processed at most, for the 2,000 characters?`, ans: 100000, tol: 0, sol: `50 × 2,000. How the threads came there doesn’t matter.` },
     { q: `How many states does the automaton for <code>(a|b)*a(a|b)(a|b)(a|b)(a|b)(a|b)c</code> need for texts of a and b, by the count in the lesson?`, ans: 64, tol: 0, sol: `k = 5 characters follow the a before the c: 2^6 = 64.` }] },
   done: [`8 of 8, with a line of explanation for each miss.`], hints: [`Write the program with numbered lines before you count anything.`] },
 { id: 'N8-6', title: `Written defence: patterns from customers`, task: `Your web shop lets customers filter their orders with regular expressions of their own. The patterns run on your server. Write a page on how you keep it safe, before any code.`,
   rubric: { prompt: `What exactly the danger is, which measures you choose, what each one costs the customers or you, and how you would test it.`,
     points: [`The danger is named: with a backtracker, a short pattern and a short text can take exponential time, and one request blocks a worker.`, `The first choice is an engine with a guaranteed bound, such as RE2 or your part 3, and it is said what is lost: references and look-ahead.`, `The bound still depends on the pattern: <code>(a{1000}){1000}</code> makes a huge program. So the length of the pattern and the size of the program are limited too.`, `The length of the text is limited, or the work is cut into pieces.`, `A time limit is only a second line of defence: it needs a process or thread that can really be stopped, and Python’s <code>re</code> can’t be interrupted from another thread in the same process.`, `Checking patterns for dangerous shapes is mentioned with its weakness: such lists have gaps, and they reject harmless patterns.`, `The test: known bad patterns such as <code>(a+)+$</code> and the pattern from the lesson, with growing length. The time must grow in a straight line.`] },
   done: [`Written before any code, then marked against the rubric.`], hints: [`What can a customer choose: the pattern, the text, or both?`, `Is a guaranteed bound of pattern × text always small enough?`] }],
viva: { q: `Why does the list method never take exponential time, and how can it still find the same match as a backtracker?`, points: [`What happens later depends only on the place in the program and the position in the text, not on the way there`, `Each place stands in a list at most once, so the work is bounded by program × text`, `The list is ordered by preference, and the first thread that reaches a place keeps it`, `At a match, the threads behind it are dropped and those before it go on`, `Each thread carries its own group positions`, `References break the first point, because the future then depends on what a group has matched`, `The random comparison with another engine is strong evidence, and it leaves out cases in which engines differ`] },
reads: ['pikematcher', 'goregexp', 're2src', 'mit6005', 'codecrafters', 'byox'],
gate: `All 22 checks pass three times with new seeds, the problem set is done, and you can run a pattern of your own choice through the list method on paper, with the order of the threads.`
};
}
