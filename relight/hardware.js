// Level L11 (hardware and old phones), level L12 (original projects) and the stage map. Loaded after residency.js and resplan.js.
// A module with `staged` has a plan and no lesson yet; the page says so.
{
const P = window.RESPLAN, R = window.RES;
const ref = (id, title, url, kind, assignment) => { P.refs[id] = { id, title, url, kind, assignment }; };
ref('neo1973', 'Openmoko · Neo 1973 (GTA01) schematics, public RC0 (CC BY-SA 3.0)', 'https://ftp2.gwdg.de/pub/linux/openmoko/developer/schematics/GTA01/Schematic_1973-GTA01_public_RC0.pdf', 'Schematic', 'Sheet 5 (memory) first, then sheet 3 (processor) and sheet 4 (power).');
ref('neohw', 'Openmoko wiki · Neo 1973 hardware', 'https://openmoko.org/wiki/S3C2410', 'Documentation', 'The parts list: processor, SDRAM, NAND, power chip.');
ref('n3310', 'Nokia · service manual parts list for the 3310, 3330 and 3410', 'https://manualmachine.com/nokia/3310-3330-3410/200777-service-manual-14-nhm-2/', 'Service manual', 'The flash (D301) and SRAM (D302) sizes. The sizes are in megabits.');
ref('fernvale', 'Andrew Huang · From Gongkai to Open Source (2014)', 'https://www.bunniestudios.com/blog/?p=4297', 'Article', 'How a feature-phone chip was documented from outside, legally, and what was found.');
ref('fernccc', 'Huang and Cross · Fernvale, talk at 31C3 (2014)', 'https://infocondb.org/con/ccc/31c3/fernvale-an-open-hardware-and-software-platform-based-on-the-nominally-closed-source-mt6260-soc-a-lawful-method-for-converting-closed-ip-into-open-ip', 'Talk', 'The abstract gives the MT6260’s core, memory and peripherals.');
ref('pcd8544', 'Philips · PCD8544 48 × 84 pixels matrix LCD controller/driver, data sheet (12 April 1999)', 'https://en.eeworld.com.cn/datasheet/view/807686.html', 'Data sheet', 'Sections 7 and 8: the display RAM, addressing and the instruction table.');

P.levels.push(
  ['L11', 'Hardware and old phones', 'Memory, displays, boards and processors, on machines small enough to know completely.', 'F1. H1’s C and Rust labs also need X1 or R1, or the same knowledge from elsewhere.'],
  ['L12', 'Original projects', 'The Petals & Peril systems from your notes, each built on something the curriculum already teaches.', 'The modules each project names.']);

P.modules.push({ id: 'H1', level: 'L11', title: 'Memory on a phone-sized machine', track: 'Hardware', hours: null, project: 'Pocket Relight', own: true, refs: [] });
const staged = (id, level, title, track, project, needs, source, build, check) => P.modules.push({ id, level, title, track, project, hours: null, own: true, refs: [], staged: { needs, source, build, check } });

staged('H2', 'L11', 'An 84 × 48 screen', 'Hardware', 'Pocket Relight', 'H1, case 2',
  'The PCD8544 data sheet (the controller used with Nokia 5110 and 3310 displays); 6.172 lecture 3 on bit hacks.',
  ['A framebuffer of 504 bytes: six banks of 84 columns, eight pixels to a byte.', 'Lines, text and dithering done a byte at a time.', 'A driver in C and in Rust that sends only the parts of the screen that changed.', 'Relight’s renderer drawing to it, through the ASCII store you already have.'],
  'A simulated controller in the checker receives your command bytes and shows its picture. Checks compare that picture with the one you meant and count the bits sent. The same driver then runs on a real display.');
staged('H3', 'L11', 'Reading a phone’s circuit board', 'Hardware', 'Pocket Relight', 'H1',
  'The Neo 1973 schematics, sheets 3, 4 and 5; 6.004 lecture 14 on SRAM and DRAM.',
  ['Follow each supply from the battery through the power chip to the part that uses it.', 'Trace the SDRAM bus: data, byte masks, address, clock and chip select.', 'Say what the 10 nF and 10 µF capacitors beside the SDRAM are for, with a calculation.', 'Redraw the memory sheet in KiCad and run its rule check.'],
  'A netlist question set with one right answer each, and your KiCad netlist compared with the schematic’s connections.');
staged('H4', 'L11', 'The processor, without an operating system', 'Hardware', 'Pocket Relight', 'F1, H1, X1',
  '6.004 on the Beta, the stack and interrupts (the interrupts worksheet isn’t read yet); an ARM manual for the core chosen, still to be added to the library.',
  ['Start-up code: stack pointer, copying .data, clearing .bss, then main.', 'A linker script, and a map file you can explain line by line.', 'A timer interrupt, a keypad scan and a cooperative scheduler.', 'The same program in C and in no_std Rust.'],
  'Runs in QEMU. The checker reads the map file for the memory budget and measures the worst interrupt delay.');
staged('H5', 'L11', 'Pages, protection and flash', 'Hardware', 'Pocket Relight', 'H1, C1',
  '6.004 lecture 16 on virtual memory and lecture 14 on flash; the xv6 book chapters 2 and 6, already read for C1.',
  ['Page tables and a TLB for a phone with an MMU.', 'A flash translation layer: 512-byte pages, 16 KiB blocks, no overwriting in place.', 'Garbage collection and wear levelling.', 'Recovery when the battery comes out at any moment.'],
  'A simulated NAND chip that wears out, refuses illegal writes and loses power after any chosen operation. Checks measure write amplification and the spread of wear.');
staged('H6', 'L11', 'Your own board', 'Hardware', 'Pocket Relight', 'H2, H3, H4',
  'The data sheets of the parts chosen; the Neo 1973 layout for comparison. A textbook on board design still has to be chosen and added.',
  ['A hand-held with a microcontroller, an 84 × 48 display and a keypad.', 'Schematic, footprints, layout, ground plane and decoupling in KiCad.', 'A review against a written checklist before ordering anything.', 'Bring-up in order: supplies first, then clock, then display.'],
  'KiCad’s electrical and design rule checks pass, the power budget is computed and then measured, and Relight runs on it.');
staged('H7', 'L11', 'A motor that starts smoothly', 'Hardware', 'Bench controller', 'F2, H4',
  'Your notes on pedal assist. A control or embedded text still has to be chosen; the library has none.',
  ['A state machine: idle, starting, running, braking, fault.', 'A start that limits how fast the current rises, and how fast that rate itself changes.', 'Fixed-point arithmetic, since a small microcontroller may have no floating-point unit.', 'A brake input that always wins, and a watchdog.'],
  'A simulated motor first, then a small motor on a current-limited bench supply. This isn’t firmware for a bicycle you ride: its brakes stay mechanical, and changes to its controller stay with its documented settings.');
staged('K1', 'L12', 'Quests that check what happened', 'Game systems', 'Petals & Peril', 'P4, B3',
  '6.042J on state machines and invariants (read for F2). Your notes report that a dialogue flag can stand in for a missing NPC; that has to be confirmed in the code before it is fixed.',
  ['Each quest as a state machine with a guard on every transition.', 'Guards that ask the world (is she here, is she alive, is she near?) and never a stored flag.', 'One five-quest line of your own, with a branch.', 'The quest book shows the state. It never is the state.'],
  'A simulated world removes NPCs, unloads areas and restarts the server at random moments. No quest may advance without its event, and none may get stuck.');
staged('K2', 'L12', 'A ship under sail', 'Game systems', 'Petals & Peril', 'F2, case 18',
  'Eberly and Gregory on motion and collision (pages to be read); the drag equation in your notes, with its source to be added.',
  ['Forces from wind, sail, hull drag, rudder and buoyancy.', 'Two integrators compared for stability at the game’s time step.', 'Sloop, brigantine and galleon as three sets of numbers, not three programs.', 'Then the version inside Minecraft, tested with your exact Create version.'],
  'Terminal speed and turning circle match the values you worked out on paper, and energy never grows from nothing.');
staged('K3', 'L12', 'A town that keeps a timetable', 'Game systems', 'Petals & Peril', 'F3, F4',
  '6.006 on priority queues and shortest paths (read for F3 and F4).',
  ['An event queue instead of asking every villager every tick.', 'Jobs, meals and sleep as a schedule that survives interruptions.', 'Routes from a shared search, cached until the town changes.'],
  'Five hundred villagers within a time budget you set and measure, with the same result for the same seed.');
staged('K4', 'L12', 'Buildings that finish', 'Game systems', 'Petals & Peril', 'C3, C1',
  '6.033 lectures 16 to 18 on atomicity and logging (read in full).',
  ['The chopped buildings in your notes, treated as interrupted writes.', 'A log of what is to be placed, written before the first block.', 'Waiting for the area to load, checking each placement, and carrying on after a restart.', 'Two buildings that want the same ground.'],
  'The checker stops the server after every single operation. A building is there completely or not at all.');
staged('K5', 'L12', 'A labyrinth that rearranges itself', 'Game systems', 'Petals & Peril', 'F4',
  '6.006 on search and 6.046J on spanning trees and union-find (read for F4).',
  ['Rooms and doors as a graph.', 'Rearrangements that never cut the player off from the exit.', 'Keys and locks: proving that a key is never behind its own door.'],
  'Ten thousand random rearrangements, each checked for a way out.');

// The order of work. Every module and case not yet rebuilt appears exactly once; tools/stages.mjs checks that.
P.stages = [
  { t: 'A machine you can know completely', items: ['H1', 'H2', 'H3'], why: 'Uses only courses already read. It also gives the renderer a second screen to draw on.' },
  { t: 'People and faces', items: ['case-28', 'case-24', 'case-25', 'case-26', 'case-27', 'case-22', 'case-23', 'case-29', 'case-30', 'case-31'], why: 'Case 28 is the weakest part of the field book, so it comes first. Sources: Eberly and Gregory, with page numbers, and the papers each case names.' },
  { t: 'C++ and Rust, for the hardware work', items: ['X1', 'R0', 'R1', 'R6', 'R7'], why: 'H4 needs these. There is no MIT course for them in the library, so they rest on the official Rust book and the C++ reference, and say so.' },
  { t: 'The processor and the flash', items: ['H4', 'H5'], why: 'Needs the C and Rust of the stage before, and an ARM manual added to the library.' },
  { t: 'The rest of the renderer', items: ['case-20', 'case-21', 'case-32', 'case-33', 'case-34', 'case-35', 'G1', 'G2', 'T0', 'T1'], why: 'The remaining cases, then the modules that lean on them. MIT 6.837 would help and is missing.' },
  { t: 'Your own board', items: ['H6', 'H7'], why: 'Costs money and parts, so nothing here starts before H2 to H4 work in simulation.' },
  { t: 'Petals & Peril', items: ['K1', 'K4', 'K3', 'K5', 'K2', 'J4'], why: 'K1 and K4 come first because they repair what players see today: quests without people and unfinished buildings.' },
  { t: 'Design, services and tests', items: ['P1', 'P3', 'P4', 'B1', 'B4', 'B5', 'R2', 'R3', 'R8', 'R10', 'R11', 'X3'], why: 'P3, P4 and B5 wait for MIT 6.005 or 6.031, which are missing. The rest can start.' },
  { t: 'Cloud and AI', items: ['C2', 'C5', 'A1', 'A2', 'A3'], why: 'No course in the library. These stay on official documentation, which changes, so they are written last.' },
  { t: 'Art, engines and the two ends', items: ['G3', 'G4', 'G5', 'J1', 'J2', 'J3', 'D0', 'Z2'], why: 'Mostly practice that a program can’t mark. D0 and Z2 are the first and last modules, and are easier to write once the rest is settled.' }];

R.H1 = {
why: `The Nokia 3310 of 2000 kept its working data in a 128 KB memory chip. A machine that small can be known completely: every byte has an owner, and running out is an ordinary event that the program has to handle. This module follows memory from the chip, through the wires that address it, to three allocators you write in C and one in Rust. It uses MIT 6.172 lecture 11 on storage allocation and 6.004 lectures 14 and 16 on memory, and the public documents of three real phones.`,
lesson: `
<h3>1. Three phones</h3>
<div class="scroll" style="overflow-x:auto"><table cellpadding="6" style="text-align:left;font-size:14px;vertical-align:top"><thead><tr><th>Phone</th><th>Working memory</th><th>Storage</th><th>What it forces</th></tr></thead><tbody>
<tr><td>Nokia 3310 (2000)</td><td>1 Mbit SRAM = 128 KB</td><td>16 Mbit flash = 2 MB</td><td>Fixed pools and a budget</td></tr>
<tr><td>Feature phones on the MediaTek MT6260</td><td>8 MiB PSRAM, in the chip’s package</td><td>External SPI flash</td><td>A general heap that lasts for weeks</td></tr>
<tr><td>Openmoko Neo 1973 (2007)</td><td>128 MB SDRAM</td><td>64 MB NAND flash</td><td>Pages, protection, worn flash</td></tr></tbody></table></div>
<p>The Nokia sizes come from its service manual’s parts list, which gives them in megabits. The MT6260 is documented by Huang and Cross’s Fernvale project, and the Neo by its own published schematics. This module stays with the first two rows; the third belongs to H5.</p>

<h3>2. What the memory is made of</h3>
<p>6.004 lecture 14 describes the three kinds of cell, and each explains something about programming them.</p>
<ul><li><b>SRAM</b> holds a bit in two inverters that drive each other: six transistors. It keeps its value while it has power and needs no attention. It is large, so there is little of it.</li>
<li><b>DRAM</b> holds a bit as charge on a capacitor behind one transistor, in about a twentieth of the area. The charge leaks, so every cell has to be read and rewritten every 10 ms or so. Reading is by rows: the first access to a row is slow, and further accesses to the same row are fast.</li>
<li><b>Flash</b> holds charge on an insulated gate for years without power. Writing needs high voltage, is slow, and slowly damages the insulation, so a cell survives a limited number of writes. The lecture’s lower figure is 100,000.</li></ul>
<p>So the program and its constant tables stay in flash, and RAM is only for what changes. In C, <code>const</code> on a table can be the difference between fitting and not fitting.</p>

<h3>3. From an address to a chip</h3>
<p>Sheet 5 of the Neo 1973 schematic shows two SDRAM chips side by side, each 16 bits wide, making one 32-bit bus. Each holds 512 Mbit. Their size tells you how the address must split:</p>
<ol><li>512 Mbit ÷ 16 bits = 2²⁵ words in each chip.</li><li>The chip has 4 banks, which leaves 2²³ words in a bank.</li><li>Thirteen address lines, ADD2 to ADD14, reach the chips. They carry the row first and the column afterwards, so there can be 2¹³ rows, and 2²³ ÷ 2¹³ = 2¹⁰ columns.</li></ol>
<p>Two chips of 2²⁵ words of 2 bytes make 2²⁷ bytes, or 128 MiB, so an address has 27 bits. From the bottom:</p>
<pre>bit  0      which byte of a chip’s 16 bits
bit  1      which chip
bits 2-11   column (10 bits)
bits 12-24  row    (13 bits)
bits 25-26  bank   (2 bits)</pre>
<p>The schematic agrees: ADD25 and ADD26 are the only high address lines on that sheet. The split is worked out here from the sizes and those line names. The processor’s manual would settle it, and it isn’t in the library.</p>
<p>One open row spans 2¹⁰ columns of 4 bytes, which is 4 KB. Walking an array in order opens a row once for every 1,024 words. Jumping 4 KB at a time opens a new row at every step. That is the hardware reason for the advice about locality in F1 and X2.</p>

<h3>4. Where a value lives</h3>
<div class="scroll" style="overflow-x:auto"><table cellpadding="6" style="text-align:left;font-size:14px;vertical-align:top"><thead><tr><th>Place</th><th>Decided</th><th>Fails by</th></tr></thead><tbody>
<tr><td>Flash: code and const data</td><td>When linking</td><td>Not linking</td></tr>
<tr><td>Static data</td><td>When linking</td><td>Not linking</td></tr>
<tr><td>Stack</td><td>While running, last in first out</td><td>Overwriting whatever is below it</td></tr>
<tr><td>Heap</td><td>While running, in any order</td><td>Refusing, or breaking into pieces</td></tr></tbody></table></div>
<p>The earlier in the table, the earlier you find out. Small systems therefore move as much as they can upwards. A budget is a list of every owner and its worst case, adding up to less than the memory with some left for the stack. On the 3310 an 84 × 48 one-bit screen image takes 504 bytes, or 0.38% of RAM. A 480 × 640 screen at 16 bits per pixel, like the Neo’s, would take 614,400 bytes: 4.7 times all the RAM the 3310 has.</p>

<h3>5. Padding</h3>
<p>A 4-byte number is normally placed at an address divisible by 4, so that it can be read in one bus access. The compiler inserts unused bytes to arrange that, and rounds the whole struct up so that an array of them stays aligned.</p>
<pre>struct A { uint8_t kind; uint32_t number; uint8_t flags; uint16_t year; uint8_t group; };
offset     0             4                8              10             12        size 16

struct B { uint32_t number; uint16_t year; uint8_t kind, flags, group; };
offset     0                4              6     7      8                       size 12</pre>
<p>The same nine bytes of data, in 16 bytes or in 12. For 1,000 contacts that is 4,000 bytes, or 3% of the 3310’s RAM, for changing the order of a few lines.</p>

<h3>6. Stacks and pools (6.172 lecture 11)</h3>
<p>The simplest allocator is a pointer that moves. Allocating x bytes adds x; freeing takes it back. Both take constant time, and memory must be freed in the reverse order.</p>
<p>When every block has the same size, any order works. Unused blocks form a <b>free list</b>, and each link is stored inside the free block itself, which nobody else is using. Allocating takes the head of the list; freeing puts the block back at the head. Both take constant time and the list costs no memory. The lecture gives the alternative of a bitmap, with one bit for each block.</p>
<p>A pool can’t fail through fragmentation: if a block is free, the next request succeeds. What it wastes is the unused end of each block. That is why small systems like pools: the worst case is a multiplication, not an experiment.</p>

<h3>7. A heap for any size</h3>
<p>The lecture’s general allocator keeps one free list for each power of two, and rounds each request up. A request for 9 bytes takes 16. Space lost inside a block is <b>internal fragmentation</b>. Space lost because the free memory is in pieces is <b>external fragmentation</b>. Lecture 12 defines the measure: the most memory the allocator ever held, divided by the most the program ever had in use.</p>
<p>In 128 KB, rounding to powers of two costs too much, so part 2 of the lab uses another design:</p>
<ol><li>Blocks lie end to end and fill the arena. Each starts with a header holding its size and whether it is in use.</li><li>To allocate, find a free block that is big enough. If the rest is large enough to be a block, split it off.</li><li>To free, merge with the next block if that is free, and with the previous one if that is free. The next is found by adding the size. For the previous, each header also records the size of the block before it.</li></ol>
<p>If you merge on every free, two free blocks are never neighbours. That is the invariant. Merging later, or only in one direction, leaves memory that is free and unusable.</p>
<p>It doesn’t cure fragmentation. Fill 8 KB with blocks that take 64 bytes each, headers included, and free every second one. Half the memory, 4,096 bytes, is free, and the largest request that can succeed is for 56.</p>

<h3>8. Moving things</h3>
<p>Those holes could be joined by sliding the blocks together, except that the program holds their addresses. If it held something else, a <b>handle</b>, which is an index into a table of addresses, then a block could move and only the table would change.</p>
<p>The program must then ask for the address each time it needs one, and say when it has finished, because an address is stale after a move. <b>Lock</b> gives an address that stays valid until <b>unlock</b>. A locked block can’t move, so locks are held briefly. The cost is a table, one more step for each access, and a copy when memory runs short: in the example above, about 64 blocks of 64 bytes, or 4 KB.</p>
<p>A forgotten unlock pins a block for ever, and an address kept after unlocking works until the first compaction. C can’t catch either.</p>

<h3>9. What Rust checks</h3>
<p>In part 1 of the C lab, a pointer into the pool can be used after the block is freed, freed twice, or kept after the pool is gone. The checker finds some of that by trying. In the Rust lab, <code>alloc</code> returns a <code>PoolBox&lt;'a, T, N&gt;</code> that borrows the pool:</p>
<ul><li>Dropping the box frees the slot, so a second free can’t be written.</li><li>Using the box after dropping it is compile error E0382.</li><li>A box that outlives its pool is compile error E0597.</li></ul>
<p>None of this costs memory or time while running. What remains unchecked is the unsafe code inside your pool: that a slot on the free list has no box, and that a slot in use holds a real T. Write that invariant down before you write the code.</p>
<p>Rust doesn’t remove the limits. A full pool is still full, and <code>alloc</code> says so in its return type, which gives you the value back.</p>`,
example: `<p><b>A message inbox.</b> A phone keeps received messages of up to 160 characters. How should they be stored?</p>
<p><b>Fixed pool.</b> 160 characters plus 16 bytes of sender, time and state is 176 bytes. Fifty messages take 50 × 176 = 8,800 bytes, always. The fifty-first is refused, which the user can understand and the tester can test.</p>
<p><b>General heap.</b> If the average message is 60 characters, a block takes 16 + 60 = 76, rounded up to 80, plus an 8-byte header: 88 bytes. The same 8,800 bytes then hold 100 average messages, or 47 full-length ones, since those take 184 each. The limit now depends on what people send, and on how the free space is broken up.</p>
<p><b>Segments.</b> Take a pool of 32-byte pieces, each holding a 2-byte link and 30 bytes of text. An average message needs a header piece and 2 pieces of text: 96 bytes. A full one needs a header piece and 6: 224 bytes. The 8,800 bytes make 275 pieces, for 91 average messages or 39 full ones, and there is no external fragmentation.</p>
<p>All three are reasonable. The pool suits a promise of “50 messages”. The heap suits “as many as fit”. Segments cost a little more than the heap and never break up. The decision is about which failure you can explain.</p>`,
traps: [
  `<b>Reading a size in megabits as megabytes.</b> Memory chips are sold in bits. 16 Mbit is 2 MB.`,
  `<b>Casting <code>uint8_t *</code> to <code>uint32_t *</code>.</b> If the address isn’t aligned the behaviour is undefined, even where it seems to work. Use <code>memcpy</code>; compilers turn it into one load where they can.`,
  `<b>Rounding up before checking.</b> <code>(n + 7) &amp; ~7</code> turns 0xFFFFFFFF into 0. Compare n with the arena’s size first.`,
  `<b>Splitting off a remainder too small to be a block.</b> Its header then lies on top of the next one.`,
  `<b>Testing an allocator with frees in the reverse order.</b> That is a stack, and almost anything passes. Free at random.`,
  `<b>Calling an allocator constant-time because it is usually fast.</b> Searching for a fit takes as long as the number of blocks. In an interrupt, use a pool.`],
ex: [
 { id: 'H1-1', title: 'Lay out a struct', task: 'Compute the offsets and size of a struct from its fields, then find the order that wastes least.',
   code: { contract: `<p>A field is <code>[name, size]</code>, with size 1, 2, 4 or 8, aligned to its own size.</p><ul><li><code>layout(fields)</code> returns <code>{offsets, size, align}</code>. <code>offsets</code> is an array in the order given, <code>align</code> is the largest alignment of any field, and <code>size</code> includes the padding at the end. No fields: size 0, align 1.</li><li><code>pack(fields)</code> returns the same fields in an order with the smallest possible size, without changing the array it was given.</li></ul>`,
     stub: `function layout(fields) {\n  return { offsets: [], size: 0, align: 1 };\n}\n\nfunction pack(fields) {\n  return fields;\n}\n`,
     tests: [
      ['Struct A from the lesson: offsets 0, 4, 8, 10, 12 and size 16', () => { const r = layout([['kind', 1], ['number', 4], ['flags', 1], ['year', 2], ['group', 1]]); return _eq(r, { offsets: [0, 4, 8, 10, 12], size: 16, align: 4 }) || 'got ' + JSON.stringify(r) }],
      ['One byte, one double, and nothing at all', () => _eq(layout([['a', 1]]), { offsets: [0], size: 1, align: 1 }) && _eq(layout([['a', 1], ['b', 8]]), { offsets: [0, 8], size: 16, align: 8 }) && _eq(layout([]), { offsets: [], size: 0, align: 1 })],
      ['300 random structs: every field aligned, none overlapping, no padding that isn’t needed', () => { for (let i = 0; i < 300; i++) { const f = Array.from({ length: 1 + Math.floor(Math.random() * 7) }, (_, k) => ['f' + k, 1 << Math.floor(Math.random() * 4)]); const r = layout(f); let end = 0, al = 1; for (let k = 0; k < f.length; k++) { const z = f[k][1], o = r.offsets[k]; al = Math.max(al, z); if (o % z || o < end || o - end >= z) return `${f.map(x => x[1])}: offset ${o} for field ${k}`; end = o + z } if (r.align !== al || r.size % al || r.size < end || r.size - end >= al) return `${f.map(x => x[1])}: size ${r.size}, align ${r.align}` } return true }],
      ['pack is as small as the best of every order, on 60 random structs', () => { const all = a => a.length < 2 ? [a] : a.flatMap((x, i) => all([...a.slice(0, i), ...a.slice(i + 1)]).map(r => [x, ...r])), size = f => { let e = 0, al = 1; for (const [, z] of f) { e = Math.ceil(e / z) * z + z; al = Math.max(al, z) } return Math.ceil(e / al) * al }; for (let i = 0; i < 60; i++) { const f = Array.from({ length: 1 + Math.floor(Math.random() * 5) }, (_, k) => ['f' + k, 1 << Math.floor(Math.random() * 4)]), was = JSON.stringify(f), p = pack(f); if (JSON.stringify(f) !== was) return 'pack changed the array it was given'; if (JSON.stringify([...p].sort()) !== JSON.stringify([...f].sort())) return 'pack lost or invented a field'; const best = Math.min(...all(f).map(size)); if (size(p) !== best) return `${f.map(x => x[1])}: ${size(p)} bytes, and ${best} is possible` } return true }]] },
   done: ['All four checks pass, and you can say why your order can’t be beaten when every size is a power of two.'],
   hints: ['Round the running offset up to the next multiple of the field’s size before placing the field.', 'If each field’s size divides the size of the one before it, how much padding can appear between them?'] },
 { id: 'H1-2', title: 'From an address to a row of capacitors', task: 'Split a byte address the way the Neo 1973’s two SDRAM chips need it, and count how often a list of accesses has to open a new row.',
   code: { contract: `<ul><li><code>decode(addr)</code> takes a byte address from 0 to 2²⁷ − 1 and returns <code>{lane, chip, col, row, bank}</code>, using the table in section 3. <code>lane</code> is bit 0.</li><li><code>activations(addrs)</code> returns how many row openings the accesses need, in order. Each bank keeps one row open, for both chips together. At the start no row is open.</li></ul>`,
     stub: `function decode(addr) {\n  return { lane: 0, chip: 0, col: 0, row: 0, bank: 0 };\n}\n\nfunction activations(addrs) {\n  return 0;\n}\n`,
     tests: [
      ['The first and last bytes', () => _eq(decode(0), { lane: 0, chip: 0, col: 0, row: 0, bank: 0 }) && _eq(decode(2 ** 27 - 1), { lane: 1, chip: 1, col: 1023, row: 8191, bank: 3 })],
      ['One bit at a time: each address bit lands in one field', () => { const F = [['lane', 0, 1], ['chip', 1, 1], ['col', 2, 10], ['row', 12, 13], ['bank', 25, 2]]; for (const [k, lo, n] of F) for (let b = 0; b < n; b++) { const r = decode(2 ** (lo + b)); for (const [j] of F) if (r[j] !== (j === k ? 2 ** b : 0)) return `address 2^${lo + b}: ${JSON.stringify(r)}` } return true }],
      ['Reading 64 KB in order opens 16 rows', () => { const a = Array.from({ length: 16384 }, (_, i) => i * 4), n = activations(a); return n === 16 || 'got ' + n }],
      ['The same number of reads, 4 KB apart, opens a row every time', () => { const a = Array.from({ length: 16384 }, (_, i) => i * 4096), n = activations(a); return n === 16384 || 'got ' + n }],
      ['Two arrays read in turn: bad in one bank, cheap in two', () => { const f = gap => activations(Array.from({ length: 2000 }, (_, i) => (i >> 1) * 4 + (i % 2) * gap)); return f(4096) === 2000 && f(2 ** 25) === 2 || `one bank ${f(4096)}, two banks ${f(2 ** 25)}` }],
      ['Random addresses against a slow, obvious count', () => { for (let k = 0; k < 20; k++) { const a = Array.from({ length: 300 }, () => Math.floor(Math.random() * 40) * 4096 * (Math.random() < .5 ? 1 : 8192) % 2 ** 27); let n = 0; a.forEach((x, i) => { const b = Math.floor(x / 2 ** 25), r = Math.floor(x / 4096) % 8192; let j = i - 1; while (j >= 0 && Math.floor(a[j] / 2 ** 25) !== b) j--; if (j < 0 || Math.floor(a[j] / 4096) % 8192 !== r) n++ }); if (activations(a) !== n) return `expected ${n}, got ${activations(a)}` } return true }]] },
   done: ['All six checks pass.', 'Find DATA0–31, DQM0–3, ADD25 and ADD26 on sheet 5 of the schematic, and write down which chip each group reaches, or that the sheet doesn’t make it clear.'],
   hints: ['Shift right to drop the bits below a field, then mask to keep its width.', 'Remember one number for each bank: the row it has open, or none.'] },
 { id: 'H1-3', title: 'A free list inside the free blocks', task: 'Write the pool of section 6 on a plain array of bytes, here in the browser, before you write it in C.',
   code: { contract: `<p>The only memory you have is <code>mem</code>, a <code>Uint8Array</code>. An address is an index into it.</p><ul><li><code>poolInit(mem, block)</code> returns a state object. It may hold numbers and <code>mem</code> itself, and no arrays, maps or sets.</li><li><code>poolAlloc(p)</code> returns the address of a free block, or −1.</li><li><code>poolFree(p, addr)</code> returns true, or false if <code>addr</code> isn’t the start of a block or the block is already free.</li></ul><p>Blocks have at least 2 bytes. There are fewer than 65,535 of them.</p>`,
     stub: `function poolInit(mem, block) {\n  return { mem, block };\n}\n\nfunction poolAlloc(p) {\n  return -1;\n}\n\nfunction poolFree(p, addr) {\n  return false;\n}\n`,
     tests: [
      ['Ten blocks of 10 in 105 bytes, then −1', () => { const m = new Uint8Array(105).fill(7), p = poolInit(m, 10), a = Array.from({ length: 11 }, () => poolAlloc(p)); return a[10] === -1 && _eq(a.slice(0, 10).sort((x, y) => x - y), [0, 10, 20, 30, 40, 50, 60, 70, 80, 90]) && [...m.slice(100)].every(x => x === 7) || 'got ' + a }],
      ['The state holds only numbers and mem', () => { const m = new Uint8Array(640), p = poolInit(m, 64); poolAlloc(p); for (const k of Object.keys(p)) if (p[k] !== m && typeof p[k] !== 'number') return k + ' is not a number'; return p.mem === m || Object.values(p).includes(m) }],
      ['Bad addresses and second frees are refused', () => { const p = poolInit(new Uint8Array(320), 32), a = poolAlloc(p), b = poolAlloc(p); return a >= 0 && b >= 0 && !poolFree(p, a + 1) && !poolFree(p, -32) && !poolFree(p, 320) && poolFree(p, a) === true && poolFree(p, b) === true && !poolFree(p, a) && !poolFree(p, b) }],
      ['More than 256 blocks', () => { const p = poolInit(new Uint8Array(1200), 2), s = new Set(); for (let i = 0; i < 600; i++) s.add(poolAlloc(p)); return s.size === 600 && !s.has(-1) && poolAlloc(p) === -1 }],
      ['10,000 random steps, with the contents checked', () => { const m = new Uint8Array(1024), p = poolInit(m, 16), live = []; for (let s = 0; s < 10000; s++) { if (Math.random() < .5) { const a = poolAlloc(p); if ((a >= 0) !== (live.length < 64)) return `${live.length} of 64 in use and poolAlloc gave ${a}`; if (a >= 0) { if (live.some(l => l[0] === a)) return 'a block in use was handed out again'; const t = s % 251; m.fill(t, a, a + 16); live.push([a, t]) } } else if (live.length) { const [a, t] = live.splice(Math.floor(Math.random() * live.length), 1)[0]; for (let i = 0; i < 16; i++) if (m[a + i] !== t) return 'a block in use was changed'; if (!poolFree(p, a)) return 'a correct free was refused' } } return true }]] },
   done: ['All five checks pass.'],
   hints: ['A link needs two bytes: <code>mem[a] | mem[a + 1] &lt;&lt; 8</code>.', 'Choose a number that can’t be a block’s index to mean “the end”.', 'To refuse a second free, walk the list and look for the block.'] },
 { id: 'H1-4', title: 'Lab: a pool and a heap in C', task: 'Write parts 1 and 2 of phonemem.c: a pool of equal blocks, and a heap with merging. Nine checks, including 50,000 random steps.',
   teach: `<p>Draw the arena on paper first: three blocks, their headers, and what changes when the middle one is freed. Work on a real compiler. On an Android phone, Termux has one (<code>pkg install clang</code>, then use <code>clang</code> for <code>gcc</code>). On Windows use WSL.</p><p>The sanitizers stop the program at the first invalid access or misaligned read. They can’t see one block of your heap overrunning another, because to them the arena is a single array. The checker’s guard bytes and contents checks cover that.</p>`,
   script: { file: 'check_phonemem.c', key: 'pm_check', starter: 'pm_starter', yours: 'phonemem.c', needs: 'a C11 compiler on Linux, macOS, WSL or Termux', run: 'gcc -std=c11 -g -fsanitize=address,undefined -fno-sanitize-recover=all -Wall -Wextra check_phonemem.c -o check &amp;&amp; ./check 1 &amp;&amp; ./check 2' },
   done: ['Parts 1 and 2 print 4 of 4 and 5 of 5.', 'You wrote down the invariant that merging keeps, and where each function relies on it.', 'You ran with three different seeds.'],
   hints: ['Write one function that sets a block’s header and tells the next block how big this one is. Use it everywhere.', 'Before looking at the next block, check that there is one.', 'If a random check fails, repeat it with <code>SEED=</code> and print the list of blocks after every step.'] },
 { id: 'H1-5', title: 'Lab: blocks that can move', task: 'Write part 3 of phonemem.c: handles, locks and compaction. Four checks.',
   teach: `<p>Keep the handle table at one end of the arena. Each block needs to know which handle owns it, so that the table can be corrected when the block moves. Move the blocks in address order, towards the start.</p><p>A locked block stays where it is, and the blocks after it pack against its end. The gap in front of it has to remain a valid free block.</p>`,
   script: { file: 'check_phonemem.c', key: 'pm_check', starter: 'pm_starter', yours: 'phonemem.c', needs: 'a C11 compiler on Linux, macOS, WSL or Termux', run: 'gcc -std=c11 -g -fsanitize=address,undefined -fno-sanitize-recover=all -Wall -Wextra check_phonemem.c -o check &amp;&amp; ./check 3' },
   done: ['Part 3 prints 4 of 4.', 'You can say why the copy needs <code>memmove</code> and not <code>memcpy</code>.', 'You measured <code>moved</code> for one workload of your own and wrote down what it would cost at 1 byte per cycle.'],
   hints: ['Source and destination overlap whenever a block moves by less than its own length.', 'Compact only after an ordinary search has failed.'] },
 { id: 'H1-6', title: 'Lab: a pool the compiler guards', task: 'Write the pool again in Rust with core only, so that freeing twice and using a freed block can’t be written.',
   teach: `<p>Two of the six tests pass before you start: the size, and the one that asks the compiler to refuse bad programs. The types you were given already do that work. Read them until you can say how.</p><p>Then write the unsafe parts. Put a <code>// SAFETY:</code> comment on each block, naming the invariant it relies on.</p>`,
   script: { file: 'check_pool.rs', key: 'pr_check', starter: 'pr_starter', yours: 'pool.rs', needs: 'Rust 1.70 or later (rustup, or <code>pkg install rust</code> in Termux)', run: 'rustc --edition 2021 --test check_pool.rs -o check_pool &amp;&amp; ./check_pool' },
   done: ['All six tests pass.', 'Every unsafe block names its invariant.', 'You can say which mistakes from H1-4 can’t be compiled here, and which still can.'],
   hints: ['<code>core::array::from_fn</code> fills an array without needing Copy.', '<code>MaybeUninit::write</code> puts a value in a slot without dropping what was there.', 'In <code>drop</code>, drop the value first, then link the slot.'] },
 { id: 'H1-7', title: 'Problem set: bytes, rows and wear', task: 'Fourteen calculations. KB, MB and MiB all mean powers of two here (1 KB = 1,024 bytes).',
   pset: { intro: `<p>Work on paper. Answers are accepted within 1%.</p>`, items: [
    { q: 'The Nokia 3310’s SRAM is 1 Mbit (2²⁰ bits). How many bytes?', ans: 131072, unit: 'bytes', sol: '2²⁰ ÷ 8 = 131,072 bytes, which is 128 KB.' },
    { q: 'An 84 × 48 screen has one bit per pixel. What percentage of that SRAM does one screen image take?', ans: 0.3845, unit: '%', sol: '84 × 48 ÷ 8 = 504 bytes. 504 ÷ 131,072 = 0.385%.' },
    { q: 'A 480 × 640 screen uses 16 bits per pixel. One image is how many times the 3310’s SRAM?', ans: 4.6875, sol: '480 × 640 × 2 = 614,400 bytes. ÷ 131,072 = 4.69.' },
    { q: 'A struct has fields of 1, 4, 1, 2 and 1 bytes, in that order, each aligned to its size. What is its size?', ans: 16, unit: 'bytes', abs: 0, sol: 'Offsets 0, 4, 8, 10, 12. It ends at 13 and rounds up to a multiple of 4: 16.' },
    { q: 'The best order of the same fields saves how many bytes over an array of 1,000?', ans: 4000, unit: 'bytes', abs: 0, sol: '4 + 2 + 1 + 1 + 1 = 9, rounded up to 12. (16 − 12) × 1,000 = 4,000.' },
    { q: 'A pool has 4,096 bytes in blocks of 32. How many bytes would a bitmap of free blocks take?', ans: 16, unit: 'bytes', abs: 0, sol: '4,096 ÷ 32 = 128 blocks, so 128 bits = 16 bytes. A list kept inside the free blocks takes none.' },
    { q: 'Requests for 9, 33, 100, 20 and 65 bytes are each rounded up to a power of two. What percentage of the memory handed out is wasted?', ans: 38.3, unit: '%', sol: '16 + 64 + 128 + 32 + 128 = 368 bytes for 227 asked. 141 ÷ 368 = 38.3%.' },
    { q: 'A heap of 8,192 bytes is full of blocks that take 64 bytes each, 8 of them header. Every second block is freed. How many bytes are in free blocks, headers included?', ans: 4096, unit: 'bytes', abs: 0, sol: '128 blocks, 64 of them free: 64 × 64 = 4,096.' },
    { q: 'In that heap, what is the largest request that succeeds?', ans: 56, unit: 'bytes', abs: 0, sol: 'No two free blocks touch, so nothing merges. Each offers 64 − 8 = 56.' },
    { q: 'An allocator’s footprint peaked at 96 KB. The program never had more than 72 KB in use. What is the fragmentation, as lecture 12 defines it?', ans: 1.333, sol: '96 ÷ 72 = 1.33. 1 would be perfect.' },
    { q: 'An SDRAM chip holds 512 Mbit, 16 bits wide, in 4 banks with 13 row address bits. How many column address bits does it need?', ans: 10, unit: 'bits', abs: 0, sol: '2²⁹ ÷ 2⁴ = 2²⁵ words. ÷ 2² banks ÷ 2¹³ rows = 2¹⁰ columns.' },
    { q: 'Virtual addresses have 32 bits and pages are 4 KB. A single-level page table has one 4-byte entry for every virtual page. How many MB does it take?', ans: 4, unit: 'MB', abs: 0, sol: '2³² ÷ 2¹² = 2²⁰ entries × 4 bytes = 4 MB: twice the 3310’s whole flash. C1 shows how a second level avoids it.' },
    { q: 'Software erases and rewrites the same flash block once a second. The block survives 100,000 writes. After how many hours does it wear out?', ans: 27.78, unit: 'hours', sol: '100,000 s ÷ 3,600 = 27.8 hours.' },
    { q: 'The Neo’s 64 MB of NAND has 512-byte pages in 16 KB blocks. A perfect wear-leveller writes one page a second, always to the next free page in turn, and each block survives 100,000 erases. How many years does the chip last?', ans: 415, unit: 'years', tol: 0.02, sol: '4,096 blocks × 32 pages × 100,000 = 1.31 × 10¹⁰ writes, one a second: 415 years. Real ones do worse, because they also have to move data that is still in use.' }] },
   done: ['Every answer worked on paper before checking, with the wrong ones explained.'], hints: ['Turn everything into powers of two first.'] },
 { id: 'H1-8', title: 'Written defence: a memory budget', task: 'Defend a memory plan for a 128 KB phone.',
   rubric: { prompt: 'You have 128 KB of RAM. The phone needs a screen image, 50 text messages, 250 contacts, a snake game, a radio stack that asks for 40 KB, and stacks for three tasks. Give every owner a place (flash, static, pool, heap or stack), a size and a reason. Then say what happens when each one is full.',
     points: ['Every owner has a number, and the sum leaves a stated margin.', 'Anything that never changes is in flash, and the answer says what would otherwise be wasted.', 'The messages have an allocator chosen by its failure, not by habit, and the rejected choice is named.', 'Structs are sized with their padding.', 'Stack sizes come from a method (the deepest call chain, or a painted stack and its high-water mark), not a guess.', 'Each “full” case has a behaviour the user would see.', 'At least one number is marked as an assumption to be measured.'] },
   done: ['Written before opening the rubric, then marked against it.'], hints: ['Start with what can’t be refused while a call is in progress.'] }],
viva: { q: 'A heap has 40 KB free and refuses a request for 2 KB. Explain how that happens, give two ways to prevent it, and say what each one costs.', points: ['External fragmentation: the free memory is in pieces smaller than 2 KB.', 'Merging helps only free neighbours. Blocks still in use keep the pieces apart.', 'Pools: no external fragmentation, but internal waste and a fixed limit for each size.', 'Handles and compaction: any free memory can be joined, for a table, a lock discipline and a copy.', 'The heap should report the largest free block as well as the total.'] },
gate: 'The browser exercises, both C labs and the Rust lab pass. You can draw your heap’s headers from memory, and your budget adds up.',
reads: ['mit6172', 'mit6004', 'neo1973', 'neohw', 'n3310', 'fernvale', 'fernccc'] };
}
