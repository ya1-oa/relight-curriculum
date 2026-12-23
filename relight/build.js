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
staged('N2', 'A language with classes and closures', 'Build your own', `X3, N1`, `CodeCrafters, <i>Build your own Interpreter</i>: https://codecrafters.io/challenges/interpreter . It follows Robert Nystrom’s <i>Crafting Interpreters</i>, chapters 4 to 13: https://craftinginterpreters.com`,
  [`Scanning, then parsing and evaluating expressions.`, `Statements, variables and control flow.`, `Functions, and resolving which variable a name means.`, `Classes, then inheritance.`],
  `CodeCrafters’ own tests for the Lox language. Then the second half of the book, a bytecode version in C with a garbage collector, compared with the first.`);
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
}
