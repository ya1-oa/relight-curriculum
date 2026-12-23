// Level L13, Build your own: the compiler module (N1) and the staged projects, from CodeCrafters and build-your-own-x. Loaded after projects.js.
{
const P = window.RESPLAN, R = window.RES;
const ref = (id, title, url, kind, assignment) => { P.refs[id] = { id, title, url, kind, assignment }; };
ref('mit6005', 'MIT 6.005 · Software Construction (Spring 2016), OpenCourseWare', 'https://ocw.mit.edu/ans7870/6/6.005/s16/', 'Course', 'The reading named in each section, and the two quizzes with solutions.');
ref('wasmspec', 'WebAssembly Core Specification', 'https://webassembly.github.io/spec/core/binary/index.html', 'Specification', 'Chapter 5, the binary format.');
ref('byox', 'CodeCrafters · build-your-own-x, a list of guides', 'https://github.com/codecrafters-io/build-your-own-x', 'List', 'Choose by the thing you want to build, then by language. The quality varies.');
ref('codecrafters', 'CodeCrafters · Build your own…', 'https://codecrafters.io', 'Practice', 'Tests your program stage by stage, in your own editor. See the site for what is free.');
P.levels.push(['L13', 'Build your own', 'Programs you use every day, written again from nothing. The staged ones follow the stages that CodeCrafters publishes, each tied to the modules that explain it.', 'The modules each project names.']);
P.modules.push({ id: 'N1', level: 'L13', title: 'A compiler to WebAssembly', track: 'Build your own', hours: null, project: 'Build your own', own: true, refs: [] });
const staged = (id, title, project, needs, source, build, check) => P.modules.push({ id, level: 'L13', title, track: 'Build your own', project, hours: null, own: true, refs: [], staged: { needs, source, build, check } });
P.modules.push({ id: 'N2', level: 'L13', title: 'A language with classes and closures', track: 'Build your own', hours: null, project: 'Build your own', own: true, refs: [] });
staged('N3', 'A shell', 'Build your own', `F1, C1`, `CodeCrafters, <i>Build your own Shell</i>: https://codecrafters.io/challenges/shell . MIT 6.828, the xv6 book’s chapter 0, already read for C1.`,
  [`Read a line, find the program in PATH, run it.`, `Quoting with single quotes, double quotes and backslash.`, `Redirecting output and errors.`, `Pipelines, background jobs, completion and history.`],
  `Its tests, and then toollab’s method from F1: random command lines compared with bash.`);
staged('N4', 'Git’s object store', 'Build your own', `F1, R3`, `CodeCrafters, <i>Build your own Git</i>: https://codecrafters.io/challenges/git . Missing Semester 2026 on Git’s data model, already read for F1.`,
  [`Read and write blob objects.`, `Read and write trees.`, `Create a commit.`, `Clone a repository over HTTP, which means reading a pack file.`],
  `Real Git reads what you wrote: <code>git fsck</code> finds nothing wrong, and the ids match.`);
staged('N5', 'An HTTP server', 'Build your own', `C4, B1`, `CodeCrafters, <i>Build your own HTTP server</i>: https://codecrafters.io/challenges/http-server . RFC 9112, as used in B1.`,
  [`Answer one request, then many at once.`, `Send and receive files.`, `Compression, when the client accepts it.`, `Connections that stay open for several requests.`],
  `Its tests, B1’s cases for request smuggling, and a load test with percentiles as in C4.`);
staged('N6', 'Redis', 'Build your own', `C4, F3, R5`, `CodeCrafters, <i>Build your own Redis</i>: https://codecrafters.io/challenges/redis`,
  [`The protocol, SET and GET, and keys that expire.`, `Lists, streams and sorted sets.`, `Transactions, with optimistic locking.`, `Saving to disk as a snapshot and as an append-only file, then replication.`],
  `Its tests, with the standard <code>redis-cli</code> as the client. Then kill it during a write, as in R5, and check what survives.`);
staged('N7', 'A reader for SQLite files', 'Build your own', `B2, B3`, `CodeCrafters, <i>Build your own SQLite</i>: https://codecrafters.io/challenges/sqlite . SQLite’s description of its file format: https://www.sqlite.org/fileformat2.html`,
  [`Read the header and the table of tables.`, `Count and print rows from one page.`, `WHERE, then tables that take many pages.`, `Search with an index instead of reading everything.`],
  `Its tests, and the page reads counted against the costs you predict with B2’s formulas.`);
staged('N8', 'grep, and a regular expression engine', 'Build your own', `X3, F4`, `CodeCrafters, <i>Build your own grep</i>: https://codecrafters.io/challenges/grep . MIT 6.005, reading 17, on regular languages.`,
  [`Characters, classes and anchors.`, `One or more, zero or one, alternation.`, `Backreferences, which no regular grammar can express.`, `Files, folders and highlighting.`],
  `Its tests. Then the same patterns without backreferences on an automaton, and a pattern that takes the first version exponential time and the second linear.`);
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
}
