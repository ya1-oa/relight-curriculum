// Written modules H2, K1 and K4. Loaded after hardware.js, which lists them in the plan.
{
const P = window.RESPLAN, R = window.RES;
const ref = (id, title, url, kind, assignment) => { P.refs[id] = { id, title, url, kind, assignment }; };
ref('pcd8544b', 'Philips · PCD8544 data sheet, sections 6 and 7 (readable copy)', 'https://manualmachine.com/philips/pcd8544/5156626-datasheets', 'Data sheet', 'Section 7.7: horizontal and vertical addressing, and what happens after the last address.');
ref('adapcd', 'Adafruit · PCD8544 library (BSD licence)', 'https://github.com/adafruit/Adafruit-PCD8544-Nokia-5110-LCD-library', 'Code', 'The command constants in the header, and drawPixel and display() in the source, after you have written your own.');
ref('tinypcd', 'TinyGo drivers · pcd8544', 'https://github.com/tinygo-org/drivers/tree/release/pcd8544', 'Code', 'registers.go: the same commands, written independently.');
ref('mit1806', 'MIT 18.06 · Linear Algebra, course repository (notes as notebooks)', 'https://github.com/mitmath/1806', 'Course', 'The notebooks Projections, Matrix-mult-perspectives and Linear Transformations.');
P.refs.missing.url = 'https://missing.csail.mit.edu/2026/'; P.refs.missing.title = 'MIT · The Missing Semester of Your CS Education (2026)'; P.refs.missing.assignment = 'The shell; version control and Git; debugging and profiling. Do the exercises at the end of each.';

R.H2 = {
why: `A phone screen from 1999 is 84 by 48 dots, one bit each: 504 bytes. It is small enough to see every step between a drawing and the glass, namely the framebuffer, the wire and the controller’s memory. You write the driver in C, and make it send as little as possible. The controller is the PCD8544, used with Nokia’s 5110 and 3310 displays and still sold on small boards.`,
lesson: `
<h3>1. Eight pixels to a byte</h3>
<p>The data sheet (section 7.3) divides the controller’s memory into six <b>banks</b> of 84 bytes. One byte holds eight pixels, and they are stacked vertically: a bank is a strip 8 pixels high across the whole screen. Bit 0 is the top pixel, by the two published drivers in the reading list. (The copy of the data sheet used here has lost that figure.) So pixel (x, y) is</p>
<div class="scroll eq"><span>byte x + 84 · ⌊y / 8⌋</span></div><div class="scroll eq"><span>bit y mod 8</span></div>
<p>84 × 48 / 8 = 504 bytes. To change one pixel you change one bit and leave the other seven, so the program has to know what they are. The controller can’t be read back over this connection. The program therefore keeps its own copy, the <b>framebuffer</b>.</p>

<h3>2. A picture that doesn’t line up</h3>
<p>A letter 8 pixels high at y = 16 replaces whole bytes. At y = 19 each of its columns straddles two banks: the top 5 bits go to the lower part of one byte, and the other 3 to the upper part of the byte below. In general, with s = y mod 8, a column c contributes c &lt;&lt; s to the upper byte and c &gt;&gt; (8 − s) to the lower one. Clear the same bits first, because a picture replaces what was there.</p>
<p>Near an edge, part of the picture is off the screen. Working pixel by pixel makes that easy to get right. Working by bytes is faster and has more cases. Write the slow one first and use it to test the fast one.</p>

<h3>3. Grey from black and white</h3>
<p>One bit can’t show grey, but an area can: if 6 of every 16 pixels are dark, the eye sees 6/16. <b>Ordered dithering</b> compares each grey value with a threshold that depends only on position, taken from a 4 × 4 pattern of the numbers 0 to 15. A flat area of a given grey then turns on the pixels whose thresholds lie above it. The pattern spreads consecutive numbers far apart, so the dots don’t clump.</p>
<p>With thresholds at 16k + 8 for k = 0 to 15, a grey of 128 is below the 8 thresholds from 136 up, so half the pixels are dark. Field book case 34 compares this with other methods.</p>

<h3>4. The wire</h3>
<p>Bytes go one bit at a time, at up to 4 Mbit/s (section 1 of the data sheet). A second line, D/C, says whether a byte is a command or data. The commands you need set the mode (<code>0x20</code> and its low bits), the display state (<code>0x08</code>, <code>0x0C</code>, <code>0x09</code>, <code>0x0D</code>), the bank (<code>0x40</code> + bank) and the column (<code>0x80</code> + column). Contrast and bias share codes with those, and are chosen by first setting the H bit. Both published drivers use exactly these values.</p>
<p>A data byte goes to the current address, which then moves by itself (section 7.7). In horizontal mode the column goes up by one. After column 83 it returns to 0 and the bank goes up by one, and after the last byte of bank 5 the address returns to the start.</p>
<p>After power-on, the memory holds noise. Clear it before you turn the display on, or the user sees the noise.</p>

<h3>5. Sending less</h3>
<p>A full screen is 504 × 8 = 4,032 bits: 1.008 ms at 4 Mbit/s. For a display updated 30 times a second that is 3% of the time, but the wire also costs energy, and on a real phone the processor could be asleep. Usually little has changed. So keep a second copy, <b>what the controller now holds</b>, and send only the bytes that differ.</p>
<p>Setting the address costs too: one byte for the bank and one for the column, and each only if it has to change. Suppose the address is at position a and the next changed byte is at i, further on. There are two ways to get there:</p>
<ul><li>Jump: 0, 1 or 2 bytes, depending on whether the bank and the column differ.</li><li>Send the unchanged bytes between them again: i − a bytes.</li></ul>
<p>Take the cheaper. Within a bank a jump costs 1, so re-sending a gap of 1 costs the same, and any longer gap is worth a jump. Across the end of a bank a jump usually costs 2, so re-sending a gap of 1 wins. And when byte 83 of one bank and byte 0 of the next both change, the gap is 0: the address wraps by itself, and nothing needs to be said.</p>
<p>If changes are visited in increasing order, each gap can be decided alone, because after each changed byte the address is the same whatever you did before it. That is why the greedy choice is the best one.</p>`,
example: `<p><b>Moving a 10 × 8 cursor one pixel to the right</b>, on a bank boundary. Only two columns change: the one it leaves and the one it enters, 10 columns apart. Sending the whole screen takes 504 bytes. Sending the smallest rectangle that holds the change takes 11 data bytes and 2 for the address. Sending only the differences takes 2 for the first address, 1 data byte, 1 to set the column, and 1 data byte: 5 bytes, or 10 µs.</p><p>If the cursor sits across two banks, all of it happens twice. The step between the banks costs 1 byte and not 2 when the column happens to be right already. It isn’t here, because the address has moved on by one.</p>`,
traps: ['Drawing directly into the copy of what the controller holds. Then nothing ever looks changed.',
  'Forgetting that a data byte moves the address. After sending byte i the address is i + 1, or 0 after 503.',
  'Assuming the address after a reset. Set both parts once at the start.',
  'Sending contrast (<code>0x80</code> + v) without the H bit. It sets the column instead.',
  'Shifting an 8-bit value left by s and keeping the overflow in the same byte. It belongs to the bank below.'],
ex: [
 { id: 'H2-1', title: 'Where the bits go', task: 'Put a column of eight pixels at any height, and read a picture back out of the bytes.',
   code: { contract: `<p>A framebuffer is a <code>Uint8Array</code> of 504 bytes.</p><ul><li><code>getPixel(fb, x, y)</code> returns 0 or 1.</li><li><code>putColumn(fb, x, y, bits)</code> replaces the eight pixels (x, y) to (x, y + 7) with <code>bits</code>, bit 0 at the top. Pixels off the screen are ignored; y may be from −7 to 47. Change no other pixel.</li></ul>`,
     stub: `function getPixel(fb, x, y) {\n  return 0;\n}\n\nfunction putColumn(fb, x, y, bits) {\n}\n`,
     tests: [
      ['Pixels by hand', () => { const f = new Uint8Array(504); f[0] = 1; f[503] = 128; f[84 + 5] = 4; return getPixel(f, 0, 0) === 1 && getPixel(f, 0, 1) === 0 && getPixel(f, 83, 47) === 1 && getPixel(f, 5, 10) === 1 }],
      ['On a bank boundary one byte changes', () => { const f = new Uint8Array(504).fill(0xFF); putColumn(f, 7, 16, 0x35); return f[175] === 0x35 && f.every((v, i) => i === 175 || v === 0xFF) }],
      ['Across two banks: y = 19 splits 5 and 3', () => { const f = new Uint8Array(504); putColumn(f, 0, 19, 0xFF); return f[168] === 0xF8 && f[252] === 0x07 || `bytes ${f[168]} and ${f[252]}` }],
      ['Every column and height, over noise', () => { const g = (f, x, y) => f[x + 84 * (y >> 3)] >> (y & 7) & 1; for (let y = -7; y < 48; y++) for (const x of [0, 40, 83]) { const f = Uint8Array.from({ length: 504 }, () => Math.random() * 256), was = f.slice(), b = Math.floor(Math.random() * 256); putColumn(f, x, y, b); for (let j = 0; j < 48; j++) for (const i of [0, 39, 40, 41, 83]) { const inside = i === x && j >= y && j < y + 8, w = inside ? b >> (j - y) & 1 : g(was, i, j); if (g(f, i, j) !== w) return `column ${x} at height ${y}: pixel (${i}, ${j}) should be ${w}` } } return true }]] },
   done: ['All four checks pass.'], hints: ['Handle the two bytes separately, and skip one that is off the screen.', 'Clear with a mask of 0xFF shifted the same way as the data.'] },
 { id: 'H2-2', title: 'Lab: drawing', task: 'Write part 1 of screenlab.c: pixels, pictures at any position, and ordered dithering.',
   teach: `<p>When part 1 passes and you have written <code>screen_init</code>, run <code>./check show</code>. It dithers a lit ball and draws it in your terminal, through your driver.</p>`,
   script: { file: 'check_screenlab.c', key: 'sc_check', starter: 'sc_starter', yours: 'screenlab.c', needs: 'a C11 compiler on Linux, macOS, WSL or Termux', run: 'gcc -std=c11 -g -fsanitize=address,undefined -fno-sanitize-recover=all -Wall -Wextra check_screenlab.c -o check &amp;&amp; ./check 1' },
   done: ['3 of 3 for part 1.', 'You wrote the byte-at-a-time version of blit as well, and tested it against the slow one.'], hints: ['Check the limits before computing the byte.'] },
 { id: 'H2-3', title: 'Lab: the driver', task: 'Write part 2: start the controller from an unknown state, and send each change in the fewest bytes.',
   teach: `<p>The checker plays the controller. It starts with random memory, a random address and its extended commands possibly on. After every flush it compares its memory with your picture, and counts bytes.</p>`,
   script: { file: 'check_screenlab.c', key: 'sc_check', starter: 'sc_starter', yours: 'screenlab.c', needs: 'a C11 compiler on Linux, macOS, WSL or Termux', run: 'gcc -std=c11 -g -fsanitize=address,undefined -fno-sanitize-recover=all -Wall -Wextra check_screenlab.c -o check &amp;&amp; ./check 2' },
   done: ['4 of 4 for part 2.', 'You measured one animation of your own: average bytes a frame, and what fraction of a full screen that is.', 'If you have the display: the same screenlab.c runs on it, with only <code>send</code> changed.'],
   hints: ['Write a function that gives the cost of a jump from address a to address i.', 'Update <code>shown</code> and <code>at</code> as each byte goes out.'] },
 { id: 'H2-4', title: 'Problem set: bytes on a wire', task: 'Eight calculations about this display.',
   pset: { intro: '<p>4 Mbit/s means 4,000,000 bits a second. Answers are accepted within 1%.</p>', items: [
    { q: 'Which byte of the framebuffer holds pixel (30, 29)?', ans: 282, abs: 0, sol: '⌊29 / 8⌋ = 3, and 30 + 84 × 3 = 282.' },
    { q: 'And which bit of it?', ans: 5, abs: 0, sol: '29 mod 8 = 5.' },
    { q: 'How many frames a second can the wire carry if every frame is sent whole, with no commands?', ans: 992, sol: '4,000,000 / 4,032 = 992.' },
    { q: 'A picture 20 columns wide and 8 high is drawn at y = 19. How many bytes of the framebuffer can change?', ans: 40, abs: 0, sol: '19 isn’t a multiple of 8, so it covers two banks: 2 × 20.' },
    { q: 'Thresholds are 8, 24, …, 248, each once in 16 pixels, and a pixel is dark when its grey is below its threshold. What percentage of a flat area with grey 200 is dark?', ans: 18.75, unit: '%', sol: 'The thresholds above 200 are 216, 232 and 248: 3 of 16.' },
    { q: 'The address is at bank 2, column 10. Bytes at bank 2, columns 10, 11 and 14 change. What is the fewest bytes to send?', ans: 4, abs: 0, sol: '10 and 11 follow each other: 2 bytes. The address is now at 12. Setting the column to 14 costs 1, less than re-sending 12 and 13. Then the byte itself: 4 in all.' },
    { q: 'The address is at bank 0, column 82. Bytes change at bank 0, column 82, and bank 1, column 0. What is the fewest?', ans: 3, abs: 0, sol: 'Send column 82. The address is at 83. Re-sending the unchanged byte 83 costs 1 and wraps to bank 1, column 0, while a jump costs 2. Then the byte: 3.' },
    { q: 'A game changes 60 bytes a frame, in 12 runs, and each run needs 2 address bytes. At 30 frames a second, what percentage of the time is the wire busy?', ans: 0.504, unit: '%', sol: '(60 + 24) × 8 = 672 bits a frame. × 30 = 20,160 bits a second. ÷ 4,000,000 = 0.504%.' }] },
   done: ['Every answer worked on paper first, and each miss explained.'], hints: ['Follow the address after every byte.'] },
 { id: 'H2-5', title: 'Written defence: an interface to another display', task: 'Defend how you would let the same drawing code serve a second controller.',
   rubric: { prompt: 'The next display is 128 × 64 with one bit per pixel, but its bytes run along rows, and its address doesn’t wrap. Say what in your code would change, what wouldn’t, where the line between the two lies, and what it costs in bytes, time or memory.',
     points: ['Drawing functions are separated from the byte layout, with the layout named in one place.', 'The flush is separated into choosing what to send and the controller’s commands.', 'The cost rule for gaps is recalculated without wrapping, not assumed.', 'Framebuffer sizes are given for both displays (504 and 1,024 bytes), and doubled for the second copy.', 'At least one alternative is considered, for example converting the layout at flush time, with its cost.', 'It says how the old checker would be reused for the new display.'] },
   done: ['Written before opening the rubric, then marked against it.'], hints: ['List every place in your code where 84, 8 or 6 appears.'] }],
viva: { q: 'Your flush is correct, but the picture on a real display slowly fills with wrong bytes. Your checker passes. What could be happening, and how would you find out?', points: ['The driver’s copy of the controller’s memory has drifted from the truth: a byte was lost or damaged on the wire, or the controller was reset.', 'Sending only differences never repairs it, because the driver believes it is already right.', 'Test: force a full refresh and see whether the picture recovers.', 'Remedies: a full refresh at intervals, a slower clock, or shorter wires. Say what each costs.', 'The simulated controller never loses a byte, so the checker can’t show this. It could be made to.'] },
gate: 'The browser exercise and both parts of the lab pass, and you can work out the fewest bytes for a set of changes on paper.',
reads: ['pcd8544b', 'pcd8544', 'adapcd', 'tinypcd', 'mit6172'] };

R.K1 = {
why: `Your notes on Petals & Peril describe quests that move on with nobody there. The usual cause is a quest that trusts a stored flag, “spoke to Bramble”, where it should ask the world whether she is there. This module builds a quest system from two ideas you have met: a state machine with guards (6.042J, chapter 5) and a record that survives crashes (6.033, lectures 15 and 16). The lab is a simulation in JavaScript. Moving it into the game comes afterwards, and this module doesn’t claim to have checked the game’s own code.`,
lesson: `
<h3>1. A quest is a state machine</h3>
<p>6.042J defines a state machine as a set of states, a start state, and a relation saying which state can follow which. A quest fits exactly. “Find the herbalist” and “bring three sage” are states. A transition is something the player does, with a <b>guard</b>: a condition that must hold for the transition to happen.</p>
<p>The textbook’s method then applies. State a predicate, show that it holds at the start, and show that every transition preserves it. By the Invariant Principle it holds in every state that can be reached. For a quest, the predicate worth proving is “if the state is past ‘find the herbalist’, then the player spoke to her while she was present”. A transition with a weak guard breaks it, and you can find that transition by reading the list.</p>

<h3>2. Ask the world</h3>
<p>Two kinds of information look alike:</p>
<ul><li><b>Facts about the past</b>, which only your record knows: the player has finished step 2.</li><li><b>Facts about now</b>, which only the world knows: she is alive, her area is loaded, she is 3 blocks away, the player holds 3 sage.</li></ul>
<p>The mistake is to store the second kind. A saved “is present” flag was true once. By the time it is read the creature may have died, moved or been unloaded. So a guard reads the present from the world, every time, at the moment of the event.</p>
<p>An event is a claim too. “The player entered the grove” may arrive late, after a teleport. The lab’s guards check the position again. For the same reason a “talk” event names the person who was spoken to. A quest that accepts any conversation near Bramble accepts a conversation with someone else.</p>

<h3>3. Problems you can find without playing</h3>
<p>A quest definition is a graph, so the searches of F4 apply before anyone plays it:</p>
<ul><li>A transition to a state that doesn’t exist.</li><li>A state no path reaches: written, and never seen.</li><li>A state from which no path leads to an end. A player who arrives there can never finish.</li></ul>
<p>The first is a lookup, the second a search from the start, and the third a search backwards from the ends. These find mistakes in the graph and say nothing about guards. A transition may exist and still be impossible, for example if it needs an item that nothing provides.</p>

<h3>4. Exactly once</h3>
<p>Finishing a step does two things: it moves the quest on and gives a reward. If the server stops between them, one has happened without the other. 6.033’s lecture 15 uses a bank transfer to make the point: an action is <b>atomic</b> if it happens completely or not at all, and two separate writes are not.</p>
<table cellpadding="6" style="text-align:left"><thead><tr><th>Order</th><th>Stopped in between</th></tr></thead><tbody><tr><td>Save progress, then give</td><td>The reward is lost</td></tr><tr><td>Give, then save progress</td><td>The step repeats and the reward is given twice</td></tr></tbody></table>
<p>The way out is the lecture’s next idea: write down what you are going to do before you do it. One atomic write records the new progress together with the gifts still to be made. Then make the gifts. Then record that they are done. After a crash, read the record and finish what it says.</p>
<p>Finishing may repeat a gift that was already made just before the crash. So each gift carries a <b>token</b>, a name built from the event and the quest, and the inventory ignores a token it has seen. An operation that can be repeated without further effect is <b>idempotent</b>. A record of intent and idempotent steps together give “exactly once”, which neither gives alone.</p>
<p>The same event can arrive twice without any crash, when a sender hears no reply and tries again. Remember which events are finished, by id, in the same atomic write.</p>`,
example: `<p><b>A door with a key</b>, as a state machine. States: locked, open. One transition, on “use”: guarded by “the player holds the key now” and “the player is within 3 blocks now”, taking the key.</p><p>Suppose the guard reads a flag <code>hasKey</code>, set when the key was picked up. The player picks up the key, drops it for a friend, walks to the door and opens it. The friend opens a second door with the same key. The flag recorded the past, and the guard needed the present.</p><p>Now the crash. The server stops after the key is taken and before “open” is saved. The player returns to a locked door and no key: stuck for good. With a record written first, {state: open, take: key, token: “use-17/door”}, the restart takes the key if it hasn’t been taken, and the door is open.</p>`,
traps: ['Storing “is present” or “is loaded”. Ask when you need it.',
  'Treating “the area isn’t loaded” as “she is dead”. The world knows nothing about her now, so nothing should happen either way.',
  'Making the token from the clock or a random number after a restart. The same gift then has two names.',
  'Remembering finished events in memory only. A restart forgets them.',
  'Changing the progress object in place, so that “nothing happened” can’t be told from “something did”.'],
ex: [
 { id: 'K1-1', title: 'questlab part 1: one step, with guards', task: 'Write step: apply one event to one quest, asking the world for everything that is true now.',
   teach: `<p>Write the guard for “talk” as a list of conditions in words before you write code. There are five.</p>`,
   script: { file: 'check_questlab.mjs', key: 'ql_check', starter: 'ql_starter', yours: 'questlab.mjs', needs: 'Node 18 or later', run: 'node check_questlab.mjs 1' },
   done: ['4 of 4 for part 1.', 'For each condition in the “talk” guard: the wrong thing a player would see without it.'], hints: ['Work out the new kill count first, then ask whether any transition fires.', 'Copy before you change.'] },
 { id: 'K1-2', title: 'questlab part 2: checking a definition', task: 'Find missing, unreachable and stuck states in any quest definition.',
   script: { file: 'check_questlab.mjs', key: 'ql_check', starter: 'ql_starter', yours: 'questlab.mjs', needs: 'Node 18 or later', run: 'node check_questlab.mjs 2' },
   done: ['3 of 3 for part 2.', 'A five-state quest line of your own, with a branch, that your checker accepts.'], hints: ['“Can reach an end” is a search from the ends along reversed arrows.'] },
 { id: 'K1-3', title: 'questlab part 3: crashes and repeats', task: 'Write the engine: many players and quests, progress that survives, and rewards given exactly once.',
   teach: `<p>The checker stops your engine at a random call to the store or the inventory, just before or just after it takes effect. Then it makes a new engine and delivers the event again. Before coding, list every call your design makes for one event, and say what a restart finds after each.</p>`,
   script: { file: 'check_questlab.mjs', key: 'ql_check', starter: 'ql_starter', yours: 'questlab.mjs', needs: 'Node 18 or later', run: 'node check_questlab.mjs 3' },
   done: ['5 of 5 for part 3, five runs in a row.', 'Your table: for each call, what a restart finds, and what it does.'],
   hints: ['One record for each player is enough: progress, finished event ids, and a plan.', 'When a player’s record holds a plan, finish it before anything else.', 'Two quests can react to one event. The second should see the items as the first left them.'] },
 { id: 'K1-4', title: 'Written defence: a repair for one real quest', task: 'Choose one quest in your modpack that goes wrong, and defend a repair.',
   rubric: { prompt: 'Describe the fault as a player sees it, the steps that reproduce it, the transition and guard responsible (with file and line), the invariant it breaks, your change, and how a test would have caught it.',
     points: ['The fault is reproduced by steps someone else could follow, not only described.', 'The cause is shown in the code and not guessed from the symptom.', 'The invariant is one sentence, true at the start, and the faulty transition is shown to break it.', 'The repair asks the world at the moment of the event.', 'It says what happens to players who are already past the broken step.', 'The test fails before the change and passes after it.'] },
   done: ['Written with real file names and line numbers.'], hints: ['If you can’t reproduce it, say so, and describe what you would log to catch it.'] }],
viva: { q: 'Why isn’t “save after every step” enough to make rewards safe?', points: ['Saving and giving are two actions, and a crash can fall between them.', 'Either order fails, in opposite ways: a lost reward or a double one.', 'Recording the intention first makes the pair recoverable.', 'Recovery may repeat a gift, so gifts must be idempotent, with a token that is the same after a restart.', 'Duplicate events are a separate problem. They need remembered ids, written atomically with the progress.'] },
gate: 'questlab passes five runs in a row with new seeds, and one real quest has a repair you can defend.',
reads: ['mit6042', 'mit6033'] };

R.K4 = {
why: `A building in the game is placed by hundreds of separate commands. If the area isn’t loaded, a command does nothing and says nothing. If the server stops, the rest never happen. The result is half a house. 6.033 has a name for what is missing, atomicity, and lectures 15 and 16 show how to get it from parts that don’t have it. You write a builder whose buildings end up complete, or gone without a trace.`,
lesson: `
<h3>1. Three ways to get half a house</h3>
<ul><li><b>Silent failure.</b> A command to an area that isn’t loaded has no effect and reports none. A program that counts commands sent believes it has finished.</li><li><b>Interruption.</b> The server stops, and whatever remembered the unfinished work was in memory.</li><li><b>Interference.</b> A second building is placed over the first.</li></ul>
<p>Your notes on the modpack list the same three. This lab reproduces each in a simulated world, where you can stop the server at any chosen moment. Whether they are the causes in your game is for you to confirm there.</p>

<h3>2. Atomic, from parts that aren’t</h3>
<p>6.033 calls an action atomic if it happens completely or not at all. No world lets you place 300 blocks in one indivisible step, so other players can see a house going up. What can be promised is where things end: complete, or as before.</p>
<p>Lecture 15’s first technique is the <b>shadow copy</b>: prepare the new version aside and switch to it in one atomic step. That works for a file, whose name can be redirected by one small write. There is no such pointer to a piece of ground, so it doesn’t fit here. The second technique, in lecture 16, does.</p>

<h3>3. Write-ahead logging</h3>
<p>Keep a log that survives, to which a record is added completely or not at all. Before changing anything, write down what you will change. For a building:</p>
<ol><li><b>Request.</b> Every position and block. Once this is in the log, the building will happen, whatever stops the server.</li><li><b>Old values.</b> Before a block is overwritten, what was there. The world is about to forget it, and an undo needs it.</li><li><b>Done.</b> Every block has been checked in place.</li></ol>
<p>The order is the point. If the world changes first and the log second, a stop between them destroys the old value for ever. After a restart you would read your own new block and record it as the original.</p>
<p><b>Recovery</b> reads the log from the beginning and rebuilds what the program knew. For a building that is requested and not done, compare each position with the plan, and place what is missing. That is safe to do again, since placing the same block twice changes nothing. It is lecture 16’s <i>redo</i>. A cancelled building is put back from the logged old values, which is <i>undo</i>, and that can be repeated too.</p>

<h3>4. Look, don’t count</h3>
<p>A block is in place when the world says so. So each round compares the plan with the world and works on the difference. This one rule covers several cases at once: blocks already placed before a crash, blocks changed by someone else, and areas not loaded (the world answers “don’t know”, which is neither done nor to be placed now).</p>
<p>Only when every position has been seen to be right may you log “done”. An area that isn’t loaded can’t be seen, so the building waits. It must not hold up the others.</p>

<h3>5. Isolation</h3>
<p>Lecture 15 pairs atomicity with <b>isolation</b>: two actions running together should end as if one had come after the other. For buildings the simple way is ownership. A position belongs to at most one building, from its request until it is undone. A request that touches an owned position is refused at once, before anything is placed.</p>
<p>When may ownership end? Not when the cancel is requested, but when the last old block is back. Otherwise a new building could record the old building’s wall as the original ground.</p>`,
example: `<p><b>Repainting a sign</b>, two letters, from AB to XY, with a log. The server stops at different points:</p><table cellpadding="6" style="text-align:left"><thead><tr><th>Stopped after</th><th>Sign</th><th>Log</th><th>Restart does</th></tr></thead><tbody><tr><td>request</td><td>AB</td><td>want XY</td><td>logs old A, B; paints X, Y</td></tr><tr><td>old values</td><td>AB</td><td>want XY, was AB</td><td>paints X, Y</td></tr><tr><td>first letter</td><td>XB</td><td>want XY, was AB</td><td>paints Y</td></tr><tr><td>second letter</td><td>XY</td><td>want XY, was AB</td><td>sees both right, logs done</td></tr></tbody></table><p>Now leave out “old values” and stop after the first letter. The sign says XB. If the job is then cancelled, nobody knows that the X was an A.</p>`,
traps: ['Counting commands instead of looking at the result.',
  'Logging an old value after a restart without checking whether one is already logged. The world may already hold your own block.',
  'Logging “done” while part of the building is in an area you can’t see.',
  'Giving the whole budget to a building that is waiting, so the others never get a turn.',
  'Releasing the ground when a cancel is asked for, and not when it has finished.'],
ex: [
 { id: 'K4-1', title: 'buildlab part 1: finish, and know it', task: 'Build houses within a budget for each tick, in a world whose areas load and unload.',
   script: { file: 'check_buildlab.mjs', key: 'bl_check', starter: 'bl_starter', yours: 'buildlab.mjs', needs: 'Node 18 or later', run: 'node check_buildlab.mjs 1' },
   done: ['4 of 4 for part 1.'], hints: ['For each building, make a list of the positions that differ from the plan. Its length tells you nearly everything.', '<code>get</code> returning null isn’t the same as a wrong block.'] },
 { id: 'K4-2', title: 'buildlab part 2: the server stops', task: 'Make a new Builder carry on from the log, wherever the old one stopped.',
   teach: `<p>The checker stops the server at step 1, then in a new run at step 2, and so on through the whole job, both just before and just after each step takes effect.</p>`,
   script: { file: 'check_buildlab.mjs', key: 'bl_check', starter: 'bl_starter', yours: 'buildlab.mjs', needs: 'Node 18 or later', run: 'node check_buildlab.mjs 2' },
   done: ['2 of 2 for part 2.', 'The sign example’s table, redone for a building of two blocks with your own records.'], hints: ['Use one function to apply a record to memory, both when you write it and when you read it back.'] },
 { id: 'K4-3', title: 'buildlab part 3: undo and overlap', task: 'Refuse overlapping buildings, and undo any building at any stage, crashes included.',
   script: { file: 'check_buildlab.mjs', key: 'bl_check', starter: 'bl_starter', yours: 'buildlab.mjs', needs: 'Node 18 or later', run: 'node check_buildlab.mjs 3' },
   done: ['4 of 4 for part 3, five runs in a row.', 'You broke your own rule once, by logging old values after placing, and saw which check caught it.'], hints: ['Undo only the positions that have an old value logged. The others were never touched.'] },
 { id: 'K4-4', title: 'Problem set: what the log costs', task: 'Six calculations about a builder like yours.',
   pset: { intro: '<p>A tick is 1/20 of a second. Answers are accepted within 1%.</p>', items: [
    { q: 'A house has 420 blocks and the budget is 16 a tick. How many ticks does it take at least?', ans: 27, abs: 0, sol: '420 / 16 = 26.25, so 27.' },
    { q: 'How many seconds is that?', ans: 1.35, unit: 's', sol: '27 / 20 = 1.35.' },
    { q: 'Old values are logged once a tick, for that tick’s blocks. There is one request record and one done record. How many appends does the house need?', ans: 29, abs: 0, sol: '1 + 27 + 1 = 29.' },
    { q: 'If each block’s old value were logged separately, how many?', ans: 422, abs: 0, sol: '1 + 420 + 1 = 422.' },
    { q: 'Each append waits 5 ms for the disk. What percentage of the 1.35 seconds is spent waiting, with one append of old values a tick?', ans: 10.74, unit: '%', sol: '29 × 5 ms = 145 ms. 145 / 1,350 = 10.7%.' },
    { q: 'The server stops after 10 full ticks. How many blocks does a restart have to place, if it looks at the world first?', ans: 260, abs: 0, sol: '420 − 160 = 260. The 160 that are in place are seen and left alone.' }] },
   done: ['Every answer worked on paper first, and each miss explained.'], hints: ['Count the records, then the blocks.'] },
 { id: 'K4-5', title: 'Written defence: the log can’t grow for ever', task: 'Defend a way of shortening the log.',
   rubric: { prompt: 'After a year the log holds every building ever made, and starting the server means reading all of it. Propose how to shorten it, say exactly which records may go and why, and show that a crash during the shortening is safe.',
     points: ['It separates finished buildings that can still be cancelled from those that can’t, and says who decides.', 'The records a cancel would need, the old values, are kept or knowingly given up.', 'Overlap must still be refused, so ownership of finished ground survives.', 'The new log replaces the old one in one atomic step: a shadow copy and a switch.', 'It covers a stop before the switch, after it, and before the old log is deleted.', 'It gives sizes, before and after, from stated numbers.'] },
   done: ['Written before opening the rubric, then marked against it.'], hints: ['C3 covers truncating a log in 6.033’s setting.'] }],
viva: { q: 'Why log what was there before, when the request already says what should be there afterwards?', points: ['Redo needs the new values, and undo needs the old ones. They answer different questions.', 'The world is the only other place that knows the old value, and placing the block destroys it.', 'The old value must be in the log before the block is placed: that is “write-ahead”.', 'If undo weren’t offered, the request alone would be enough.', 'After a restart, an already logged old value must not be replaced by what is there now.'] },
gate: 'buildlab passes five runs in a row with new seeds, and you can say, for any point in a building’s life, what a restart finds and does.',
reads: ['mit6033'] };
}
