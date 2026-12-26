// Brings lessons that were written densely to the teaching standard (CP-0042 on): a small beginning, programs to run,
// exercises with answers after hard sections, links, experiments, homework and interview questions. GROW.grow(id, {...}):
// open: a new first section; after: {beginning of a heading: html put at the end of that section}; swap: {beginning of a
// heading: new text of that section}; end: sections before the lab. A heading that isn't found is an error.
{
const more = t => `<p class="more">More: ${t}</p>`, a = (u, t) => `<a href="${u}">${t}</a>`;
// Programs with lines that are too long for a phone are indented by two spaces in place of four.
const slim = c => c.split('\n').some(l => l.length > 39) ? c.replace(/^ +/gm, m => ' '.repeat(Math.ceil(m.length / 2))) : c;
const run = (ask, code) => `<pre class="run" data-ask="${ask}">${slim(code)}</pre>`;
const ask = (q, strong, next) => `<details class="ask"><summary>“${q}”</summary><p><b>A strong answer.</b> ${strong}</p>${next ? `<p><b>What they may ask next.</b> ${next}</p>` : ''}</details>`;
const tryit = (q, ans) => `<details><summary>Try it: ${q}</summary><p>${ans}</p></details>`;
const talk = (...k) => `<h3>Explain it to an interviewer</h3><p>Say the answer aloud before you open it: how it works, an example with numbers, what it costs, and when it fails.</p>${k.join('')}`;
const work = (exps, home) => `<h3>Experiments and homework</h3><p>Write down what you expect before each experiment.</p><ol>${exps.map(t => `<li>${t}</li>`).join('')}</ol><p>Homework, on paper or in your own files:</p><ol>${home.map(t => `<li>${t}</li>`).join('')}</ol>`;
const tb = (head, ...rows) => `<div class="scroll"><table class="tb"><thead><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const plain = h => h.replace(/<[^>]+>/g, '').replace(/^\d+\.\s*/, '').trim();
function grow(id, { open = '', after = {}, swap = {}, end = '' }) {
  const R = window.RES[id], parts = R.lesson.split(/(?=<h3>)/), at = head => { const i = parts.findIndex(p => p.startsWith('<h3>') && plain(p.slice(4, p.indexOf('</h3>'))).startsWith(head)); if (i < 0) throw new Error(`${id} has no section “${head}”`); return i };
  for (const [h, t] of Object.entries(swap)) { const i = at(h); parts[i] = parts[i].slice(0, parts[i].indexOf('</h3>') + 5) + t }
  for (const [h, t] of Object.entries(after)) parts[at(h)] += t;
  const lab = parts.findLastIndex(p => /^<h3>(\d+\.\s*)?(The labs?\b|How the lab)/.test(p)), first = parts.findIndex(p => p.startsWith('<h3>'));
  parts.splice(lab < 0 ? parts.length : lab, 0, end); if (open) parts.splice(Math.max(0, first), 0, open);
  R.lesson = parts.join('');
}
window.GROW = { grow, more, a, run, ask, tryit, talk, work, tb };
const W = 'https://en.wikipedia.org/wiki/';

/* ---------- F1b: inside a processor, the second part ---------- */
grow('F1b', {
  swap: {
    'Gates take time': `<p>A gate is made of switches and a wire. When its output changes from 0 to 1, the wire has to be filled with charge, and that takes time. Say 1 nanosecond for one gate (a real one is much faster, but 1 is easy to count with). A nanosecond is a billionth of a second.</p>
<p>Now connect gates one behind the other. The second can only be right after the first is right. So with three gates in a row you wait 3 ns, although each one needs only 1. If two gates stand <b>side by side</b>, both work at the same time, and you wait 1 ns.</p>
<p>So to find how long a circuit takes, don’t count its gates. Look for the longest way from any input to the output and add up the delays along it. This number has a name, the <b>propagation delay</b>, t<sub>PD</sub>: after this time the output is certainly right.</p>
<p>There is a second number, and people often forget it. When an input changes, the output doesn’t change at once either. For a short time it still shows the <b>old</b> value. How long you can rely on the old value is the <b>contamination delay</b>, t<sub>CD</sub>. It is the shortest way through the circuit. You will need it for the clock, two sections further on.</p>
${tb(['Name', 'Question it answers', 'How to find it'], ['propagation delay t<sub>PD</sub>', 'when is the new output certainly there?', 'the <b>largest</b> sum over all ways'], ['contamination delay t<sub>CD</sub>', 'how long is the old output certainly still there?', 'the <b>smallest</b> sum over all ways'])}
<p><b>An example: the AND of 16 inputs.</b> With gates that take two inputs, you need 15 of them in any case. In a row, the last one waits for all the others: 15 ns. In a tree, 8 gates work side by side, then 4, then 2, then 1: that is 4 ns. The same number of parts, almost four times as fast. A row is still the better choice if one input arrives much later than the others. Put that one at the end, and it passes one gate only.</p>
<p><b>The adder again</b> (lecture 8). In the adder of F1, each place has to wait for the carry from the place on its right. That is a row. With NANDs only, we counted 68 gate delays for 32 bits and 132 for 64. How do you turn it into a tree?</p>
<p>Think of adding 4999 + 5000 and 4999 + 5001 on paper. A block of places does one of three things with a carry. It can make one by itself, as 7 + 5 does. It can pass on one that comes in, as 4 + 5 does. Or it swallows it, as 1 + 2 does. You can tell which without knowing if a carry comes. So all blocks can find out at the same time. Call the first G (generate) and the second P (pass on). Two neighbours, H on the left and L on the right, make one larger block:</p>
<div class="scroll eq"><span>G = G<sub>H</sub> or (P<sub>H</sub> and G<sub>L</sub>)</span></div><div class="scroll eq"><span>P = P<sub>H</sub> and P<sub>L</sub></span></div>
<p>In words: the pair makes a carry if the left block makes one, or if the right block makes one and the left passes it on. Combining pairs again and again is a tree. Our version needs 19 gate delays for 32 bits and 23 for 64. Doubling the size costs 4 more, where the simple adder needs 64 more. It is called the <b>carry-lookahead adder</b>.</p>${more(`${a('https://www.nand2tetris.org/project01', 'project 1 of Nand to Tetris')} builds the basic gates.`)}`,
    'From a table to gates': `<p>(This section goes deeper into hardware than most jobs need. The part about flicker returns as “race conditions” in software.)</p>
<p>You have a table that says what a circuit should do. How do you get gates from it? There is a recipe that always works. For each row with a 1 in the output, make an AND that is 1 for exactly this row. Then join all of them with an OR. For the row x = 0, y = 1 the AND is “not x and y”. The whole is called a <b>sum of products</b>: the ORs are the sum, the ANDs are the products.</p>
<p>The recipe is always right, but the result can be larger than needed. Suppose that the output is 1 for the rows 010 and 011. They differ only in the last place. So the last input doesn’t matter, and one AND does for both: 01-, where the line means “either”. Go on like this until nothing can be joined any more. The terms that are left are called <b>prime implicants</b>. Then choose as few of them as possible, so that every row with a 1 is covered.</p>
<p><b>The smallest circuit can flicker.</b> Take a switch with three inputs s, a and b. If s is 0, the output shows a. If s is 1, it shows b. This part is called a <b>multiplexer</b>. Its smallest sum has two terms: 01- (“s is 0 and a is 1”) and 1-1 (“s is 1 and b is 1”).</p>
<p>Now let a and b both be 1, and switch s from 0 to 1. Before and after, the output should be 1. Follow it in time:</p>
${tb(['Moment', 'term 01-', 'term 1-1', 'output'], ['before', '1', '0', '1'], ['s has changed, the first term is already off, the second not yet on', '0', '0', '<b>0</b>'], ['a little later', '0', '1', '1'])}
<p>For a moment the output is wrong. The repair is a third term, -11: “a and b are both 1, whatever s is”. For the table it isn’t needed. It keeps the output at 1 while the other two change places. A circuit that never flickers when the inputs it already knows decide the answer is called <b>lenient</b>. Of the 256 possible functions of three bits, 52 can flicker like this if you build our smallest sum.</p>
<p>Usually that does no harm: nobody looks at the output before t<sub>PD</sub> is over. It does harm if the signal is used as a clock, because a clock acts on every change. That is why hardware teams have the rule <b>no logic in the clock line</b>.</p>`,
    'Remembering a bit': `<p>So far, the output of a circuit depends only on its inputs right now. A computer also has to remember. How can gates do that?</p>
<p><b>Step 1: a loop.</b> Take the multiplexer from the last section and connect its output back to its own input a. While s is 0, the output shows a, and that is the output itself. So it holds whatever it has. When s is 1, it shows b, a new value. Set s back to 0, and it holds this one. That is one bit of memory, and it is called a <b>latch</b>. (It has to be the version without the flicker, or the bit can get lost while s changes.)</p>
<p><b>Step 2: what goes wrong.</b> As long as s is 1, the latch is like an open door. Put several latches in a row, all opened by the same signal, and a new value can run through all of them at once. You wanted it to go one step.</p>
<p><b>Step 3: two doors.</b> A lock on a canal has two gates, and they are never open together. Do the same: two latches behind each other, one open when the clock is 0, the other when it is 1. This pair is called a <b>register</b>. It takes in a value at one moment only, when the clock goes from 0 to 1, and shows it until the next such moment. This moment is called the <b>rising edge</b>.</p>
<p><b>Step 4: hold still for the photo.</b> The register needs the value to stand still for a short time before the edge (the <b>setup time</b>) and a short time after it (the <b>hold time</b>). Between two registers there is usually some logic. That gives two conditions.</p>
<p>The first: the new value has to be ready in time. The register shows it, the logic works on it, and then the setup time begins. All three together have to fit between two edges:</p>
<div class="scroll eq"><span>t<sub>PD,register</sub> + t<sub>PD,logic</sub> + t<sub>setup</sub> ≤ t<sub>clock</sub></span></div>
<p>The second: the new value mustn’t come <b>too early</b>, while the next register is still taking the old one. Here the shortest delays count:</p>
<div class="scroll eq"><span>t<sub>CD,register</sub> + t<sub>CD,logic</sub> ≥ t<sub>hold</sub></span></div>
<p>Look for the clock period in the second line. It isn’t there. So if the first condition fails, you can run the clock more slowly and the circuit works. If the second fails, no clock rate helps. Somebody has to add a delay to the circuit.</p>${more(`${a('https://ocw.mit.edu/courses/6-004-computation-structures-spring-2017/pages/c5/', 'lecture 5 of 6.004')}.`)}`,
    'The Beta as a pipeline': `<p>How long does a program take? Three numbers, multiplied:</p>
<div class="scroll eq"><span>time = instructions × cycles per instruction × time per cycle</span></div>
<p>For example, 1 million instructions, 1.5 cycles for each on average, and 1 ns for each cycle: 1.5 milliseconds. The compiler and the programmer influence the first number. The design of the processor decides the other two.</p>
<p>The Beta of F1 does a whole instruction in one cycle. So the cycle has to be long enough for everything: fetch, read registers, compute, use the memory, write back. The pipeline cuts this into five stages with a register behind each. The cycle becomes about as long as the slowest stage, and five instructions are in work at once.</p>
${tb(['Stage', 'What happens'], ['IF', 'fetch the instruction'], ['RF', 'read the registers, and decide branches'], ['ALU', 'compute'], ['MEM', 'start the access to memory'], ['WB', 'write the result into a register'])}
<p><b>Trouble 1: the result isn’t there yet.</b> <code>ADD(R1, R2, R3)</code> writes R3, and the next line <code>SUB(R3, R4, R5)</code> reads it. Draw the time from left to right:</p>
${tb(['Cycle', '1', '2', '3', '4', '5', '6'], ['ADD', 'IF', 'RF', 'ALU', 'MEM', 'WB', ''], ['SUB, if nobody waits', '', 'IF', '<b>RF</b>', 'ALU', 'MEM', 'WB'])}
<p>SUB reads R3 in cycle 3. ADD writes it at the end of cycle 5. So SUB would get an old value. This is called a <b>data hazard</b>. There are three answers, and you will find the same three in databases, networks and user interfaces:</p>
<ol><li><b>Wait.</b> SUB stays in RF until cycle 6. Three cycles are lost.</li><li><b>Take a shortcut.</b> The sum already exists at the end of cycle 3, in the ALU. Lead a wire from there straight to SUB. This is called <b>bypassing</b>, and here nothing is lost.</li><li><b>Guess</b>, go on working, and throw the work away if the guess was wrong.</li></ol>
<p>The shortcut can’t help if the value doesn’t exist yet. A load, <code>LD</code>, gets its value from memory only in WB, two stages later than a sum. If the very next instruction needs it, 2 cycles are lost in spite of the shortcut. That is what you saw in the first program of this module. Compilers put other work between the load and its use. In the lab, six instructions take 14 cycles in one order and 10 in another, with the same result.</p>
<p><b>Trouble 2: which instruction is next?</b> A branch such as “jump if zero” is decided in RF. By then the processor is already fetching the line behind the branch. So it guesses “no jump” and goes on. If the guess was wrong, this one line is thrown away. This is a <b>control hazard</b>, and it costs 1 cycle here. Processors with longer pipelines lose far more, so they keep notes on what each branch did before. According to the lecture, their guesses are right more than 95 times out of 100.</p>
<p><b>Trouble 3: something goes wrong inside.</b> An instruction divides by zero, or there is no such instruction. This is an <b>exception</b>, and the operating system has to take over. It should look as if the instructions had run strictly one after the other. But in a pipeline, a later one may show its fault first, because the fault is found in an earlier stage. So the machine notes it and waits to see if an older instruction fails too. The oldest fault counts.</p>${more(`${a('https://ocw.mit.edu/courses/6-004-computation-structures-spring-2017/pages/c15/', 'lecture 15 of 6.004')}, with animated slides of each hazard.`)}`,
    'Several caches, one memory': `<p>Now take two processors, A and B. Each has its own cache, a small fast memory with copies (F1). Both have read x, and both copies say 5. A changes x to 6 in its own cache. B still sees 5, and nothing tells it that this is old.</p>
<p>So the caches have to send each other messages. The rule that they follow is short: <b>many may read, or one may write.</b> Before A writes, it tells all others to throw away their copies. If B wants x again, it has to ask, and gets the 6.</p>
<p>To save messages, each cache writes a letter next to every line it holds. (A line is a block of memory, often 64 bytes. Caches always move whole lines.)</p>
${tb(['Letter', 'What it means', 'What you do before writing'], ['<b>M</b>odified', 'I have the only copy, and it is newer than the memory', 'nothing'], ['<b>E</b>xclusive', 'I have the only copy, and it is the same as in memory', 'nothing, it becomes M'], ['<b>S</b>hared', 'others may have it too', 'tell all others to throw theirs away'], ['<b>I</b>nvalid', 'nothing usable here', 'fetch it, and tell all others'])}
<p>The four letters give the method its name, <b>MESI</b>. Follow one line through it:</p>
<ol><li>A reads x. Nobody else has it: A has E.</li><li>A writes x. No message is needed: A has M.</li><li>B reads x. A hands over the new value, and the memory gets it too: A and B have S.</li><li>B writes x. A has to throw its copy away: B has M, A has I.</li></ol>
<p>Why is E a letter of its own? Most data is used by one processor only. It is read and then written. With E, that needs no message.</p>
<p><b>Two numbers that have nothing to do with each other.</b> A counts in one variable, B in another, 1,000 times each. If the two lie in different lines, there are 2 misses in total: each fetches its line once. If they lie in the <b>same</b> line, every write of A throws away the line of B, and the other way round. That makes 2,000 misses, and 1,999 copies are thrown away. No value is shared, only the line. This is called <b>false sharing</b>, and X2 measures it on a real machine.</p>
<p><b>In which order do the others see my writes?</b> A sets x to 1 and then reads y. B sets y to 1 and then reads x. Both start as 0. Can both read 0? If all steps happen in one common order, no: one of the two writes was first, and the reader who comes later sees it. Machines that promise this are called <b>sequentially consistent</b>. Real processors don’t promise it. They let a read go ahead of an earlier write, because waiting for the write would cost time. Then both can read 0. X2 shows how to forbid that at the places where it matters.</p>
<p><b>How much do more processors help?</b> Your program runs 100 seconds. 90 of them can be divided, 10 can’t. With 16 processors the 90 become 5.6, and the 10 stay: 15.6 seconds, 6.4 times as fast. With a million processors, the 10 seconds still stay. It never gets 10 times as fast. As a formula, with the share F that can be divided and its gain S:</p>
<div class="scroll eq"><span>gain = 1 / ((1 − F) + F / S)</span></div><p>This is <b>Amdahl’s law</b>. To gain 500 times with 1,000 processors, 99.9% of the work has to be divisible.</p>${more(`${a('https://ocw.mit.edu/courses/6-004-computation-structures-spring-2017/pages/c21/', 'lecture 21 of 6.004')}, and ${a(W + 'MESI_protocol', 'the MESI protocol')} with all its steps.`)}`
  },
  open: `<h3>Start here: the order of two lines</h3>
<p>Here are three instructions of a small processor. <code>LD</code> fetches a number from memory, <code>ADD</code> adds, and the first name in the brackets is where the result goes.</p><pre>
LD(a)          a comes from memory
ADD(b, a, 1)   b = a + 1
ADD(c, 5, 5)   has nothing to do with a
</pre><p>The number from memory needs some time to arrive. So the second line has to wait. The third line doesn’t need <code>a</code> at all. If it stood second, it could be done while the memory is still busy, and nobody would wait.</p>${run('In this simple machine, a loaded value can be used 3 steps after the load. How many steps does each order take?', `
def steps(program):
    ready = {}      # when a value exists
    now = 0
    for kind, result, needs in program:
        now += 1
        for n in needs:
            now = max(now, ready.get(n, 0))
        wait = 3 if kind == 'LD' else 1
        ready[result] = now + wait
        print(f'  step {now}: {result}')
    return now

load = ('LD', 'a', [])
use = ('ADD', 'b', ['a'])
free1 = ('ADD', 'c', [])
free2 = ('ADD', 'd', [])
print('as written')
print(steps([load, use, free1, free2]))
print('other order')
print(steps([load, free1, free2, use]))
`)}
<p>Same instructions, same results, and 4 steps in place of 6. Nothing in the text of the program shows the difference. You can see it only if you know what the machine does.</p>
<p>That is what this module is about. It opens the processor of F1 a second time and looks at <b>time</b>: how long a gate needs, how a clock keeps order, how several instructions are worked on at once, and what happens when several programs or several cores share one memory. Each part explains something that you will meet as a programmer.</p>
<p>You don’t have to know any electronics. A few sections (the switches, the smallest sum of products) go deeper into hardware than most jobs need. They say so, and you can come back to them.</p>`,
  after: {
    'Why bits': run('Send 0.62 through 100 stages, each with a little noise. What is left of the value, and what is left of a bit?', `
import random
random.seed(1)
def noise():
    return random.gauss(0, .03)

for start in (0.62, 1.0):
    analog = digital = start
    for _ in range(100):
        analog += noise()
        digital += noise()
        # a gate reads it and sends
        # out a clean 0 or 1
        digital = 1 if digital > .5 else 0
    print(start, 'analog', round(analog, 2),
          'digital', digital)
`) + tryit('A gate sends out at most 0.3 volts for a 0, and reads everything up to 0.8 as a 0. How much noise may be added on the way?', '0.8 − 0.3 = 0.5 volts. That is the noise margin for 0. The margin for 1 is computed in the same way from the two upper limits, and the smaller of the two counts.'),
    'Two kinds of switches': `<p>(This section is for those who want to know what a gate is made of. The rest of the module doesn’t need it.)</p>` + tryit('How many transistors does an AND need, if it is made from a NAND and an inverter?', '4 for the NAND and 2 for the inverter: one NFET and one PFET. So 6. That is why NAND is the cheaper part.'),
    'Gates take time': run('Add up 16 inputs with gates that take two each. How many gates one after another, in a row and in a tree?', `
def chain(n):
    return n - 1

def tree(n):
    levels = 0
    while n > 1:
        n = (n + 1) // 2
        levels += 1
    return levels

for n in (4, 16, 64, 1024):
    print(n, 'inputs: row', chain(n),
          ' tree', tree(n))
`) + tryit('Where have you met the same picture in software?', 'Adding a million numbers with several workers: each adds its own part, then the sums are added in pairs. And merge sort in F3: about log₂ n levels in place of n steps in a row. It works for every operation in which the brackets don’t matter.'),
    'From a table to gates': tryit('A light has two switches, x and y. It is on if exactly one of them is on. Write the sum of products.', 'The rows with a 1 are x = 0, y = 1 and x = 1, y = 0. So: (not x and y) or (x and not y). The two terms differ in both inputs, so nothing can be combined.'),
    'Remembering a bit': tryit('The register needs 1 ns to show its value, the logic at most 6 ns, and the setup time is 1 ns. What is the shortest clock period, and how many megahertz is that?', '1 + 6 + 1 = 8 ns. One divided by 8 ns is 125 million per second, so 125 MHz. If you divide the logic into two halves of 3 ns with a register between them, 5 ns are enough: 200 MHz. That is the idea of the pipeline further down.'),
    'Machines with states': run('This machine reads bits and says if their number, read from the left, can be divided by 3. Which state is which remainder?', `
# state = remainder so far
# a new bit b: value = 2 * value + b
table = {s: [(2*s + b) % 3
             for b in (0, 1)]
         for s in range(3)}
print(table)

def divisible(bits):
    state = 0
    for b in bits:
        state = table[state][int(b)]
    return state == 0

for n in (6, 7, 21, 100, 999):
    print(n, bin(n)[2:],
          divisible(bin(n)[2:]))
`) + `<p>Three states are enough for numbers of any length. The machine doesn’t remember the number. It remembers only what matters for the answer. That is the art of choosing states, in hardware as in dynamic programming (F4).</p>`,
    'Pipelines': tryit('A washing machine takes 30 minutes and a dryer 60. How long do 4 loads take, one after the other and as a pipeline?', 'One after the other: 4 × 90 = 360 minutes. As a pipeline the dryer decides: 30 + 4 × 60 = 270 minutes. With a second dryer, each load takes 90 minutes and a new one can start every 30: 90 + 3 × 30 = 180.'),
    'Why clocks stopped': tryit('Lower the voltage from 1.0 to 0.8 volts and the clock rate by 20%. How much power is left?', '0.8 × 0.8² = 0.512. About half the power for 80% of the speed. Two such cores need as much power as one fast one and can do 1.6 times the work, if the work can be divided. That is why processors got more cores.'),
    'From a statement to instructions': `<p>“With bypassing” in the table means that a result can be handed straight to the next instruction. The next section shows how, and why a load still has to wait.</p>` + tryit('Which of the two versions gains more from fewer loads and stores: the one with 127 instructions or the one with 45?', 'The first. It goes to memory 73 times, more than every second instruction, and each load can make the next line wait. The second version goes there twice.'),
    'The Beta as a pipeline': tryit('ADD(1, 2, a), then ADD(a, 3, b), then LD(b, 0, c), then ADD(c, 1, d). With bypassing, where are cycles lost?', 'Only at the last one. The results of the two ADDs are passed on at once. The value of the LD comes from memory, and the next instruction needs it: 2 cycles lost.'),
    'Memory for more than one program': run('Pages of 4,096 bytes. Which addresses cause a page fault, and what does the program see of it?', `
PAGE = 4096
table = {0: 7, 1: 3}   # page -> frame
free = [9, 4]

def real(address):
    page = address // PAGE
    place = address % PAGE
    if page not in table:
        frame = free.pop()
        table[page] = frame
        print('  page fault: page', page,
              'comes to frame', frame)
    return table[page] * PAGE + place

for a in (10, 4100, 9000, 9001):
    print(a, '->', real(a))
`) + tryit('Two programs both use the address 4100. Why don’t they disturb each other?', 'Each has a table of its own. The same page number leads to different frames. When the processor changes from one program to the other, it changes the table.'),
    'Who goes first?': run('Printer, disk and keyboard from the text. Which task takes 3.0 ms in the worst case?', `
from math import ceil
# (name, a request every T ms, work S ms)
tasks = [('printer', 1, 0.4),
         ('disk', 2, 0.5),
         ('keyboard', 10, 0.8)]
for i, (name, T, S) in enumerate(tasks):
    w, old = S, None
    while w != old:
        old = w
        more = 0
        for _, Tj, Sj in tasks[:i]:
            n = ceil(round(w / Tj, 9))
            more += n * Sj
        w = round(S + more, 9)
    print(name, w)
`),
    'Working together': run('A buffer with 2 places. Who has to wait, and when?', `
places = 2
free, full = places, 0
buffer = []
plan = ['put', 'put', 'put', 'take',
        'take', 'take']
waiting = []
for step in plan:
    if step == 'put' and free == 0:
        waiting.append(step)
        print('put waits: no place')
    elif step == 'take' and full == 0:
        print('take waits: empty')
    elif step == 'put':
        free -= 1; full += 1
        buffer.append('x')
        print('put ', buffer)
    else:
        full -= 1; free += 1
        buffer.pop()
        print('take', buffer)
        if waiting:
            waiting.pop()
            free -= 1; full += 1
            buffer.append('x')
            print('  now put goes on', buffer)
`),
    'Several caches, one memory': run('Two cores each add to a number of their own, 1,000 times in turn. How many misses, if the numbers share a line?', `
def misses(line_of):
    state = {}      # (core, line) -> M
    count = 0
    for i in range(1000):
        for core in (0, 1):
            line = line_of[core]
            if state.get((core, line)) != 'M':
                count += 1
            # writing: others lose theirs
            state.pop((1 - core, line), None)
            state[core, line] = 'M'
    return count

print('own lines  ', misses([0, 1]))
print('shared line', misses([0, 0]))
`) + tryit('How do you repair it in a real program?', 'Put the counters into different lines, for example by leaving 64 bytes between them. Or better: each thread counts in a variable of its own, and writes the result into the shared array once, at the end.')
  },
  end: work([
    '<b>A longer wait.</b> In the first program, let a load take 10 steps. How many unrelated lines do you need, so that nobody waits?',
    '<b>More noise.</b> In “Why bits”, raise the noise from .03 to .2. When does the digital value also fail, and why so suddenly?',
    '<b>A slower disk.</b> In the program with the deadlines, let the disk need 1 ms. What happens to the keyboard? What happens at 1.3 ms?',
    '<b>Three cores.</b> Add a third core to the program with the shared line. Do the misses grow by a third?'], [
    'Draw the states of a traffic light with a button for pedestrians. Give every state an arrow for every input, also for the inputs that “can’t happen”.',
    'Take a loop from a program of yours. Which lines use a value that was read from memory in the line before?',
    'Compute with Amdahl’s law: your renderer spends 80% of a frame on rays, which can be divided among cores. How much faster can a frame get with 4 cores, and with very many? (2.5 times and 5 times.)'])
});

/* ---------- F5: when there is no obvious plan ---------- */
grow('F5', {
  swap: {
    'Two kinds of luck': `<p>The method above throws coins, and still its answer is always right. Only the time depends on luck. Such methods are called <b>Las Vegas</b> algorithms. Quicksort is one, and so are the hash tables of F3.</p>
<p>Others are the other way round. They always take the same time, but with a small chance the answer is wrong. They are called <b>Monte Carlo</b> algorithms. Why would anybody want that? Because the chance can be made as small as you like, and the saving can be large.</p>
<p><b>An example.</b> Somebody says that he has multiplied two large tables of numbers (matrices, F2), A and B, and that the result is C. You want to check it. Multiplying again in the direct way costs about n³ steps. For n = 1,000 that is a billion.</p>
<p>Here is a cheaper test. Write down a list r of n numbers, and throw a coin for each: 0 or 1. Compute B times r, then A times that. Compute also C times r. Each of the three takes about n² steps, three million in total. If A × B really is C, the two results are the same. If they differ, C is wrong for certain. This is called <b>Freivalds’ algorithm</b>.</p>
<p>And if C is wrong, but the results happen to agree? That happens for at most half of all lists r. <b>Why:</b> C is wrong somewhere, say in column j. Take any list r, and a second list that differs from it only at place j. For one of the two, column j is counted, and for the other it isn’t. So their errors differ by exactly the error in column j, which isn’t zero. They can’t both be zero. So in each such pair, at least one list shows the mistake.</p>
<p>Half sounds weak. But throw the coins again, and the next round has a new chance. Missing the mistake 20 times in a row happens less than once in a million. In our test, a table with one wrong number passed one round in 50.2% of 20,000 cases.</p>`,
    'A hash table without': `<p>In the hash table of F3, two keys can land in the same slot. On average that is rare, but you can be unlucky. Now suppose that all keys are known from the start and never change, such as the words of a language or the keywords of Python. Then you can build a table in which <b>every</b> search takes at most two steps.</p>
<p><b>First try: a very large table.</b> Put n keys into n² slots, with a hash function that is chosen by chance. How many collisions are there? There are n(n − 1)/2 pairs of keys, and each pair collides with a chance of at most 1 in n². Multiply: fewer than 1/2 on average. So at least half of all functions have no collision at all. Draw one, test it, and draw again if it is bad. After two tries on average you have a good one.</p>
<p>But 1,000 keys would need a million slots. That is too much.</p>
<p><b>Second try: two levels.</b> The first function divides the keys into n groups. Most groups are tiny. A group with k keys then gets a small table of its own, with k² slots and its own function without collisions. A group of 3 needs 9 slots, a group of 1 needs one. The sum of all these squares is less than 2n on average. If your first function gives more than 4n, draw another one.</p>
<p>To search, compute the first function to find the group, and the second one to find the slot. Two steps, for every key, with memory in proportion to n. This is called <b>perfect hashing</b>.</p>`,
    'Flow: how much': `<p>Water flows from a source <b>s</b> through pipes to a sink <b>t</b>. Each pipe has a limit, its <b>capacity</b>. At every joint in between, what comes in has to go out again. How much can reach t? The same question fits cars on roads, data in a network, and, as you will see soon, people and jobs.</p>
<p>Take four points: s, a, b, t. The pipes are s→a, s→b, a→b, a→t and b→t, and each can carry 1.</p>
<p><b>First idea.</b> Find any way from s to t with room, send as much as fits, and repeat. Suppose the first way that you find is s→a→b→t. Now s→a and b→t are full. From s you can still reach b, but the pipe from there to t is full. You are stuck with 1. And yet 2 are possible: s→a→t and s→b→t.</p>
<p><b>The repair: allow yourself to take something back.</b> One unit runs from a to b. A new way may use this pipe <b>backwards</b>, from b to a. That means: the unit that ran from a to b no longer does. So the way s→b→a→t is allowed. Afterwards nothing flows between a and b any more, and 2 units arrive.</p>
<p>To keep track of this, write down for each pipe two numbers: the room that is left forwards, and the flow that could be taken back. This picture is called the <b>residual network</b>, and a way from s to t in it is an <b>augmenting path</b>. The method of Ford and Fulkerson is then three lines: find such a path, send the smallest number on it, and repeat until there is none.</p>`,
    'How do you know': `<p>The method stops when there is no way left. Is the flow then the largest possible? You can prove it, and the proof comes for free.</p>
<p>Draw a line through the network, with s on one side and t on the other. This is called a <b>cut</b>. Everything that reaches t has to cross the line. So no flow can be larger than the capacities of the pipes that cross it, added up. That is true for <b>every</b> line that you draw.</p>
<p>Now draw a special one. When the method stops, put on the side of s all points that you can still reach in the residual network. The point t isn’t among them. Look at a pipe that crosses from the s side to the t side. It has to be full. If it had room, its end could be reached and would be on this side. Look at a pipe that comes back. It has to be empty, or you could take something back along it.</p>
<p>So everything that can cross does cross. The flow is <b>equal</b> to the capacity of this cut. No flow can be larger than a cut, so this flow is the largest, and this cut is the smallest. That is the <b>max-flow min-cut theorem</b>.</p>
<p>In practice this is worth a lot. The program gives you the flow and the cut together. Anybody can add up the pipes in the cut and see that nothing better exists, without reading your code. And the cut tells you where a wider pipe would help.</p>
<p><b>Which way should you take?</b> The lecture shows a network like ours with outer pipes of a billion and a middle pipe of 1. If you always choose a way through the middle, each step gains 1, and you need 2 billion steps. Edmonds and Karp take the way with the <b>fewest pipes</b>, found with breadth-first search (F4). Then the number of steps is at most in proportion to V · E, whatever the capacities are, and the time to V · E² (recitation 7). Here V is the number of points and E the number of pipes.</p>
<p><b>Whole numbers stay whole.</b> If all capacities are whole numbers, every step sends a whole number. So there is a largest flow without fractions. You will need that at once, because half a person can’t do a job.</p>`,
    'A certificate for more': `<p>A bakery makes bread and cakes. One bread earns 3, one cake 5. Each needs one hour of work, and there are 6 hours. A bread needs one unit of oven time and a cake two, and there are 10 units. With x breads and y cakes:</p><pre>
make  3x + 5y  as large as possible
      x +  y <= 6      work
      x + 2y <= 10     oven
      x, y >= 0
</pre><p>A sum to be made large, and conditions that are sums too: this is a <b>linear program</b>. Two breads and four cakes use up everything and earn 26. Is that the best?</p>
<p>Take the first condition once and the second one twice, and add them: 3x + 5y ≤ 6 + 20 = 26. On the left is exactly what you want to make large. So <b>no</b> plan can earn more than 26. That is a proof in one line. You only had to find the numbers 1 and 2.</p>
<p>For every linear program that has a best solution there are such numbers, and they give exactly the best value. This is called <b>duality</b>. The largest flow and the smallest cut are one case of it. The numbers also mean something: one more hour of work is worth 1, one more unit of oven time is worth 2.</p>
<p>Many plans for production and transport can be written like this, and so can flows and shortest paths. The usual method, the <b>simplex algorithm</b>, walks from corner to corner of the allowed region, always to a better one. For some made-up inputs it takes extremely long, but in practice it is fast. Other methods are guaranteed to be polynomial. You will use a library for it. Your part is to write down the conditions, and to check the answer with the proof.</p>`,
    'Showing that a problem': `<p>F4 explained P, NP and reductions. Briefly: for a problem in NP, a proposed answer can be <b>checked</b> quickly. For the hardest of them nobody knows a quick way to <b>find</b> one. How do you show that your own problem is one of these?</p>
<p>You need one hard problem to begin with. The first was about formulas. <b>3SAT:</b> given conditions such as (a or not b or c), each with three parts, can you choose true or false for every letter so that all conditions hold? The idea of the proof: a program that checks answers can be built as a circuit, and a circuit can be written as such conditions. So every problem in NP can be turned into 3SAT.</p>
<p>From then on it is easier. Take a problem H that is known to be hard, and show that whoever can solve your problem X can also solve H. Three steps:</p>
<ol><li>Say what a proposed answer looks like and how to check it quickly.</li><li>Describe how to turn <b>any</b> input of H into an input of X, quickly.</li><li>Show both directions: if H has the answer yes, so has X. And if X has the answer yes, so has H.</li></ol>
<p><b>A complete example.</b> Known to be hard is <b>subset sum</b>: do some of these numbers add up to t? We want to show that <b>partition</b> is hard: can these numbers be split into two groups with the same sum?</p>
<p>Take the numbers 3, 5, 6 and t = 8. Their sum is 14. Add two new numbers, 14 + 8 = 22 and 2 · 14 − 8 = 20. Now ask whether 3, 5, 6, 22, 20 can be split evenly. The total is 56, so each side needs 28. The two new numbers can’t be together, since they make 42. So the side with 20 needs exactly 8 from the old ones. That is the question of subset sum. Here 3 + 5 does it: 20 + 3 + 5 and 22 + 6.</p>
<p>In general, with the sum σ, the new numbers are σ + t and 2σ − t, the total is 4σ, and each side needs 2σ. The two new ones make 3σ, which is too much for one side. So the numbers can be split evenly exactly if some of the old ones add up to t.</p>
<p><b>One more thing to look at.</b> F4 solved subset sum quickly when the numbers are small. Such problems are called <b>weakly</b> NP-hard. Others stay hard even with small numbers: <b>strongly</b> NP-hard. Before you give up, look which kind yours is, and how large your numbers really are.</p>`,
    'Nearly the best': `<p>How can you promise “at most twice as many as the best” if you don’t know the best? The trick is to compare with a limit that the best can’t beat either, as with the rooms.</p>
<p><b>1. Cameras at crossings.</b> Every street of a town should have a camera at one of its two ends at least. Use as few cameras as possible. (The general name is <b>vertex cover</b>.) A simple method: go through the streets. If a street has no camera yet, put one at <b>both</b> ends.</p>
<p>Look at the streets where you did that. No two of them share a crossing, or the second would have had a camera already. So even the best plan needs a separate camera for each of them. You used two for each. So you have at most twice as many as the best.</p>
<p>Two at a time looks wasteful. Why not always take the crossing with the most open streets? That often gives less, but there is no such promise. On the lecture’s bad example, where 720 cameras are enough, this rule took 1,044. With larger examples of the same kind, the factor grows without a limit.</p>
<p><b>2. Covering everything with few sets.</b> You have lists of the skills of many people, and want a small team that has every skill. (The general name is <b>set cover</b>.) Always take the person with the most <b>new</b> skills. For n skills this needs at most ln n + 1 times as many people as the best team, where ln is the natural logarithm (F2): for 100 skills, 5.6 times. <b>Why:</b> if t people are enough, then one of them has at least 1/t of the skills that are still missing. So each choice leaves at most a share of 1 − 1/t.</p>
<p><b>3. A round trip.</b> Visit all towns and come back, as short as possible. Going straight is never longer than a detour. Take the best round and leave out one road. What remains connects all towns without a circle: a spanning tree (F4). So the <b>shortest</b> spanning tree is never longer than the best round. That is the limit.</p>
<p>Now walk around this tree, along each road twice, and skip the towns that you have already seen. The result is at most twice the length of the tree, so at most twice the best. In 400 random tests with 8 towns, the worst was 1.44 times the best. A finer method by Christofides guarantees 1.5.</p>
<p><b>4. As near as you like.</b> For splitting numbers into two groups, the user can name the error ε that he accepts, such as 0.1 for 10%. Divide the ⌈1/ε⌉ − 1 largest numbers in the best way by trying everything: here 9. Then put each of the others on the lighter side. A number that comes late is small compared with the total, so it can’t spoil much, and the error stays below ε. The price is a factor of 2<sup>1/ε</sup> in time. A method with such a dial is called a <b>polynomial-time approximation scheme</b>.</p>`,
    'Exact, if one': `<p>Take the cameras again. Is it possible with at most k of them? Trying all groups of k crossings takes about n<sup>k</sup> steps. For 1,000 crossings and 10 cameras, that is a 1 with 30 zeros.</p>
<p>But look at any single street. One of its two ends <b>must</b> have a camera. So there are only two possibilities. Try the first end: all its streets are done, and you have k − 1 cameras left. If that fails, try the second end. Each camera doubles the number of attempts. With 10 cameras that makes 2<sup>10</sup>, about a thousand attempts, and each is one pass over the streets.</p>
<p>So the time explodes with k, but not with the size of the town. A problem that can be solved like this is called <b>fixed-parameter tractable</b>: a parameter is a number such as k, and tractable means “can be done”.</p>
<p><b>Make it small first.</b> Suppose that a crossing has more than k streets. Without a camera there, you would need one at the other end of each of these streets, more than k. So this crossing has to get one. Put it there and lower k by 1. Repeat. When no such crossing is left, k cameras can cover at most k · k streets. If there are more, the answer is no. So what is left to search has at most k² streets, however large the town was. This step is called <b>kernelization</b>.</p>
<p>In the lab, a graph with 4,221 edges and k = 17 is answered in a moment. Real problems often have such a small number hidden in them. Look for it before you say that something can’t be done.</p>`
  },
  open: `<h3>Start here: a rule that sounds right</h3>
<p>You have one room and many requests for it. Each has a beginning and an end. You want as many meetings as possible. A friend says: “Take the shortest ones first. They use the least time.” That sounds right. Is it?</p>${run('Which rule gives 2 meetings here, and which gives 1?', `
meetings = [(0, 5), (4, 7), (6, 11)]

def plan(order):
    taken = []
    for m in sorted(meetings, key=order):
        if all(m[1] <= t[0] or t[1] <= m[0]
               for t in taken):
            taken.append(m)
    return taken

print('shortest first',
      plan(lambda m: m[1] - m[0]))
print('ends first    ',
      plan(lambda m: m[1]))
`)}
<p>The short meeting in the middle blocks two others. One small example is enough to show that the rule is wrong. The second rule, take the one that <b>ends</b> first, gives the best answer here. Does it always? No number of examples can show that. It needs a proof.</p>
<p>So there are two questions, and this module keeps coming back to them:</p>
<ul><li><b>To show that a rule is wrong:</b> find one example.</li><li><b>To show that an answer is right,</b> or not far from the best: find a reason that covers all cases. Often this is a limit that no plan can beat.</li></ul>
<p>F3 and F4 had fixed methods with exact answers. Here you meet problems for which a simple rule is enough, others for which a coin helps, some that are flows of water in disguise, and some that nobody can solve quickly. For the last kind you will learn what to do anyway.</p>`,
  after: {
    'A simple rule, and why': tryit('Find a small example in which “starts first” gives one meeting and three are possible.', 'One long meeting from 0 to 10, and three short ones: 1 to 3, 4 to 6, 7 to 9. The long one starts first and blocks all the others.'),
    'Two neighbours': run('How many rooms are needed at least? Look for the busiest moment first.', `
import heapq
meetings = [(9, 11), (9, 10), (10, 12),
            (10, 11), (11, 13)]
rooms = []       # when each gets free
for start, end in sorted(meetings):
    if rooms and rooms[0] <= start:
        heapq.heapreplace(rooms, end)
        print(start, end, 'uses a free room')
    else:
        heapq.heappush(rooms, end)
        print(start, end, 'opens room',
              len(rooms))
print('rooms:', len(rooms))
`) + tryit('With values: meetings 0–3 worth 5, 2–5 worth 6, 4–7 worth 5. What is best, and what does “the most valuable first” give?', 'The first and the third together are worth 10. “Most valuable first” takes the one worth 6, and it blocks both others.'),
    'A lucky pivot': run('Find the middle one of 1,001 numbers without sorting. How many comparisons, compared with 1,001 numbers?', `
import random
count = 0

def pick(a, i):     # the i-th smallest
    global count
    p = random.choice(a)
    count += len(a)
    low = [x for x in a if x < p]
    same = [x for x in a if x == p]
    if i < len(low):
        return pick(low, i)
    if i < len(low) + len(same):
        return p
    high = [x for x in a if x > p]
    return pick(high,
                i - len(low) - len(same))

a = list(range(1001))
random.shuffle(a)
for _ in range(4):
    count = 0
    print(pick(a, 500), count)
`) + `<p>The number of comparisons changes from run to run. The answer never does.</p>`,
    'Two kinds of luck': run('A × B is wrong in one place. How often does one round of the coin test notice it?', `
import random
A = [[1, 2], [3, 4]]
B = [[5, 6], [7, 8]]
C = [[19, 22], [43, 51]]   # should be 50

def times(M, v):
    return [sum(m*x for m, x in zip(r, v))
            for r in M]

def looks_right():
    r = [random.randrange(2)
         for _ in range(2)]
    return times(A, times(B, r)) \\
        == times(C, r)

seen = sum(not looks_right()
           for _ in range(1000))
print('noticed in', seen, 'of 1000')
all10 = sum(all(looks_right()
                for _ in range(10))
            for _ in range(1000))
print('10 rounds miss it', all10,
      'times in 1000')
`),
    'A list with express lines': tryit('You search for 50 in 10, 20, 30, 40, 50, 60, 70, 80. Above it is an express line with 10, 30, 50, 70. How many stops?', 'On the express line 10, 30, 50: found after three. On the lower line it would have been five. With more lines and more keys the difference grows: about 2 log₂ n stops against n / 2.') + more(`Redis uses skip lists for its sorted sets: ${a('https://redis.io/glossary/redis-sorted-sets/', 'sorted sets')}, together with a hash table.`),
    'A hash table without': tryit('23 people are in a room. How many pairs are there, and what has that to do with n² slots?', '23 × 22 / 2 = 253 pairs, and each has the same birthday with a chance of 1 in 365. So a common birthday is likely, although there are far more days than people. To make collisions unlikely, you need about as many slots as pairs, and that is about n².'),
    'Flow: how much': run('The first way goes straight through the middle. What happens to it in the second step?', `
from collections import deque
cap = {('s','a'): 1, ('s','b'): 1,
       ('a','b'): 1, ('a','t'): 1,
       ('b','t'): 1}
room = {}
for (u, v), c in cap.items():
    room[u, v] = c
    room.setdefault((v, u), 0)

def way():
    came = {'s': None}
    q = deque('s')
    while q:
        u = q.popleft()
        for (x, y), r in room.items():
            if x == u and r > 0 \\
                    and y not in came:
                came[y] = u
                q.append(y)
    if 't' not in came:
        return None
    path = ['t']
    while path[-1] != 's':
        path.append(came[path[-1]])
    return path[::-1]

def send(path):
    for u, v in zip(path, path[1:]):
        room[u, v] -= 1
        room[v, u] += 1
    print('sent 1 along', ' '.join(path))

send(['s', 'a', 'b', 't'])  # a bad start
while (p := way()):
    send(p)
print('no way is left')
`) + `<p>Look at the second way: it goes from b back to a, against the arrow. That takes back the unit in the middle. The result is as good as if you had begun well.</p>`,
    'How do you know': tryit('A network has pipes s→a 5, s→b 3, a→t 4, b→t 6. What is the largest flow, and which cut proves it?', '4 through a and 3 through b: 7. The cut with s and a on one side has the edges a→t (4) and s→b (3), together 7. No flow can be larger than any cut, so both are the best.'),
    'Questions that are flows': more(`${a(W + 'Maximum_flow_problem', 'maximum flow')}, with more problems that turn into it.`),
    'A certificate for more': tryit('Make x + y as large as possible, with x + 2y ≤ 8 and 2x + y ≤ 7. Add the two conditions. What do you learn?', '3x + 3y ≤ 15, so x + y ≤ 5. That is a limit for every solution. And x = 2, y = 3 satisfies both conditions and reaches 5. So 5 is the best, and you have the proof.') + more(`${a('https://docs.scipy.org/doc/scipy/reference/generated/scipy.optimize.linprog.html', 'linprog in SciPy')} solves such problems. It only makes sums <b>small</b>. For the bakery, give it −3 and −5, and turn the sign of the result round.`),
    'Showing that a problem': tryit('In which direction must the arrow go? You think that your problem X is hard. H is known to be hard.', 'H is turned into X. Then a quick method for X would solve H quickly, which nobody can. The other direction says only that X is not harder than H.'),
    'Nearly the best': run('Vertex cover in a star: one centre with six arms. How many does each rule take?', `
edges = [('c', i) for i in range(6)]

def both_ends(edges):
    chosen = set()
    for u, v in edges:
        if u not in chosen \\
                and v not in chosen:
            chosen |= {u, v}
    return chosen

def busiest(edges):
    left, chosen = list(edges), set()
    while left:
        count = {}
        for e in left:
            for x in e:
                count[x] = count.get(x, 0) + 1
        x = max(count, key=count.get)
        chosen.add(x)
        left = [e for e in left if x not in e]
    return chosen

print('both ends', both_ends(edges))
print('busiest  ', busiest(edges))
`) + `<p>Here the busiest vertex is better. But “both ends” comes with a promise for <b>every</b> graph, and the other rule doesn’t. In practice you can run both and keep the better result. The promise then still holds.</p>`,
    'Exact, if one': tryit('Can the edges 1–2, 2–3, 3–4, 4–5 be covered with 2 vertices? Follow the tree: one end of the first edge must be chosen.', 'Try 1: left are 2–3, 3–4, 4–5, and one vertex can’t cover all three. Try 2: left are 3–4 and 4–5, and 4 covers both. So yes: 2 and 4.'),
    'Hard isn': more(`${a(W + 'Merkle%E2%80%93Hellman_knapsack_cryptosystem', 'the cipher that was broken')}.`)
  },
  end: work([
    '<b>Break the rules yourself.</b> In the first program, let the computer try 1,000 random plans with 5 meetings and compare “shortest first” with trying all groups. How often is it wrong?',
    '<b>A bad pivot.</b> In the program that finds the middle, always take the first number as the pivot, and give it a sorted list. How many comparisons now? (Use 500 numbers, or Python stops the calls.)',
    '<b>A capacity of 1,000.</b> In the flow program, change all capacities but the one in the middle to 1,000. Still sending one unit at a time, how often does it run? What should each step send instead?',
    '<b>Better than its promise.</b> Try “both ends” on 100 random graphs. How far from the best is it on average?'], [
    'Prove “ends first” to somebody aloud, with two rows of matches on a table. When they are convinced, write the proof in five sentences.',
    'Find a plan in your life that is made by a simple rule, such as deliveries, homework or shifts. Look for an example where the rule is bad.',
    'For your tool from F5-7: print the lower limit together with the answer. “At most 12% longer than the best” is worth more than “good”.',
    'In your renderer, <a href="#case-29">case 29</a> lowers the detail of the farthest person first. Is that greedy rule optimal? Find an example with three people in which it isn’t.']) + talk(
    ask('How do you know that a greedy algorithm is correct?', 'I try to break it first, with small examples and by comparing with a program that tries everything. If that fails, I look for an exchange argument: take any best solution, exchange its first choice for the greedy one, and show that it stays valid and gets no worse. If I can’t find the proof, I use dynamic programming, which doesn’t need one.', 'Give me an example where greedy fails. (Coins 1, 3 and 4 for the sum 6.)'),
    ask('Your manager wants the perfect schedule. The problem is NP-hard. What do you say?', 'That nobody knows a method that is always fast and always perfect, and that we can choose. For small cases I can give the exact answer. For large ones I give a good plan and say how far it can be from the best, by comparing with a lower limit. And I ask which rules can be relaxed, because the real case is often easier than the general one.', 'How do you find a lower limit? How do you explain “12% from the best” to a customer?'),
    ask('What is the difference between a Las Vegas and a Monte Carlo algorithm?', 'Both throw coins. Las Vegas is always right and its time varies: quicksort with a random pivot. Monte Carlo has a fixed time and may be wrong with a small chance, which I can make as small as I like by repeating: testing if a number is prime, or a Bloom filter for “have I seen this?”.', 'When would you accept a wrong answer? How many rounds for one in a million?'))
});
}
