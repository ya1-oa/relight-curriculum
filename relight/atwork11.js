// At work: small hardware, graphics, games, and the interview itself (H1, H2, G1 to G5, K1, K4, J1 to J4, T0, T1, D0, Z1b).
// Written from the sources named in READING_AUDIT.md, section 9 (CP-0073).
{
const c = t => `<pre>\n${t.trim().replace(/&(?!(amp|lt|gt);)/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')}\n</pre>`;
AW('H1', {
words: [
 ['Megabit, megabyte', 1, 'Eight times less than it sounds.'],
 ['SRAM, DRAM, flash, wear', 2, 'A bucket with a hole in it, and a page that can be erased only so often.'],
 ['Memory-mapped, bank switching', 3, 'Where’s number 5,000,000?'],
 ['Static allocation, memory budget', 4, 'Know it beforehand, and not in front of the customer.'],
 ['Struct packing, alignment', 5, 'Three percent for another order.'],
 ['Arena, bump allocator', 6, 'Hand it out, and take it all back at once.'],
 ['Heap, free list, coalescing', 7, 'Any size, and neighbors that get together again.'],
 ['Fragmentation', 8, 'Half’s free, and nothing fits.'],
 ['Use after free, double free', 10, 'What he won’t let you do.'],
 ['Graceful degradation', 11, 'And if that’s full?']],
real: `<p>Companies that build devices care about this from the first day: thermostats, pumps, cars, headphones. And there are rules that you won’t find in web development. In many of these programs, nobody’s allowed to ask for memory after the start. Everything’s there from the beginning, and the linker tells you whether it fits:</p>
${c(`$ arm-none-eabi-size firmware.elf
   text    data     bss     dec
  98304    1024   58368  157696

flash: text + data =  97 KB of 128
RAM:   data + bss  =  58 KB of  64
                   -> 6 KB for the stack!`)}
<p>How much stack do you really need? That’s hard to calculate. So it’s painted: at the start, you fill it with a pattern, let everything run, and look how far down the pattern’s gone. And then you leave a good piece on top of that.</p>
<p>Then the flash. A page of it only survives so many erasures. Ten thousand is a usual number in a data sheet. If you save a counter once a second in the same place, ten thousand are used up in three hours. So you write in a circle over many pages. And you don’t have to invent that yourself. littlefs, for example, is a small file system for exactly this. It spreads the writing around, it survives a power cut, and its use of memory doesn’t grow with the number of files.</p>
<p>And at the end there’s something that watches over it all, a watchdog. If nobody tells it every few seconds that everything’s fine, it restarts the device. That’s no excuse for bugs. But the thing’s hanging on a wall in a cellar, and nobody’s coming by.</p>`,
ticket: { title: 'After three weeks, it stops accepting messages', from: 'From a customer with 2,000 devices', text: '“All our devices work perfectly for about three weeks. Then they say ‘memory full’ and don’t take any more messages. If we pull the plug, they’re fine for another three weeks. In your lab you’ve never seen it, you say.”',
 done: ['It runs for a year, and you can show why.', 'You can make three weeks happen in one hour.', 'The 2,000 get an update that can’t break them.'],
 answer: `<p><b>“In the lab, never.”</b> How long do your tests run? A day. There you go. First, squeeze time together: what happens in three weeks? Let’s say 60,000 messages, of different lengths, a few kept and most of them deleted. Play that to the program on your PC as fast as it’ll go. After 50 minutes: “memory full”.</p><p><b>Is it a leak or is it holes?</b> Two numbers after each message: how much is free, and how large’s the largest piece. If the first one falls, something’s not being given back. Here it stays at 9 KB. And the largest piece falls from 9 KB to 300 bytes. So it’s full of holes.</p><p><b>Where do they come from?</b> Short messages that are kept lie between long ones that are deleted. Joining neighbors doesn’t help if there’s always somebody in between.</p><p><b>The repair: no heap for this.</b> How long’s a message at most? 160 characters. How many at most? 50. So fifty places of the same size, 8 KB, fixed. There can’t be any holes, since each fits in each place. It looks like waste, and it’s the only thing of which you can say, “This will run for ever.”</p><p><b>And if the fifty are full?</b> That’s not an error, it’ll happen. Throw out the oldest one that’s been read? Refuse, and the network keeps it? Ask the customer. But it has to be written down.</p><p><b>The update.</b> 2,000 devices that nobody can get to easily. So two places for the program: write the new one beside the old one, check the checksum, start it. If it hasn’t reported “I’m well” after a few minutes, the device goes back by itself. And first ten devices, for a week, and then 200.</p><p><b>From now on,</b> the year in fast motion runs every night. And the largest free piece is one of the numbers that each device reports.</p>` }
});

AW('H2', {
words: [
 ['Framebuffer, memory layout', 1, 'Eight dots in a byte, lying on their sides.'],
 ['Bit shifting, masking', 2, 'It doesn’t line up, so it’s two bytes.'],
 ['Dithering', 3, 'There is no gray.'],
 ['Bitmap font, glyph', 4, 'A table with dots.'],
 ['SPI, clock, chip select', 5, 'One bit after the other, and a second wire that says what it is.'],
 ['Dirty rectangle, partial update', 6, 'Say only what’s new.'],
 ['Simulator, hardware in the loop', 7, 'The chip in the terminal.'],
 ['Hardware abstraction layer, driver', 8, 'The next one’s different.']],
real: `<p>A driver’s a small program with a thick manual. The manual’s called a data sheet, and being able to read it is half the job. You don’t read it from the front. You look for five things: how it’s switched on, in which order and with which pauses. How a command’s told from data. How the memory’s laid out. How fast the wire may be. And what it does if something’s wrong, which is usually nothing at all.</p>
<p>This is how one keeps it apart, so that the next chip isn’t the end of the world:</p>
${c(`// all that depends on the board
typedef struct {
    void (*send)(const uint8_t *p, size_t n);
    void (*data_mode)(bool on);
    void (*reset)(bool on);
    void (*wait_ms)(uint32_t ms);
} board_t;

// all that depends on the display chip
bool lcd_init(const board_t *b);
bool lcd_flush(const board_t *b,
               const uint8_t *fb,
               rect_t dirty);

// everything else only knows pixels
void draw_text(canvas_t *c, int x, int y,
               const char *s);`)}
<p>Then <code>send</code> can write to a wire, or into a list. With the list, you test on your PC whether the right bytes come in the right order. And only at the end do you sit down at the table with the real thing.</p>
<p>There, the best tool often isn’t a debugger but a logic analyzer. Simple ones are cheap. It hangs on the wires, and shows what really goes over them. Many arguments between software and hardware end in the moment when somebody plugs it in.</p>`,
ticket: { title: 'The battery lasts two days instead of two weeks', from: 'From product testing', text: '“The clock’s supposed to run for two weeks on one charge. It’s two days. The display chip needs next to nothing according to its data sheet. The electronics people say it’s the software. Is it?”',
 done: ['You know where the current goes, by measuring.', 'It runs for two weeks, calculated and then tried out.', 'Each new version’s measured before it goes out.'],
 answer: `<p><b>Perhaps. Measure, and don’t guess.</b> A current meter in the line, and the curve over ten seconds. It doesn’t show one number, but hills: 12 mA, sixty times a second, and never below 4 mA in between.</p><p><b>Work it out backwards.</b> The battery has 200 mAh. Two weeks are 336 hours, so there are 0.6 mA on average. Two days are 48 hours, so you’re at about 4.2. You’ve got to get down to a seventh.</p><p><b>What’s going on sixty times a second?</b> The software draws the picture, all 504 bytes, and sends it. But it’s a clock! It changes once a second. And without seconds, once a minute. So: compare with what’s on the display, and only send what’s new. Then there’s a small hill once a second and no longer sixty large ones.</p><p><b>And why never below 4?</b> Because in between, the processor goes round in a circle and asks, “Is it time yet?” It should sleep and have itself woken up, by a timer and by the button. Asleep it needs perhaps 0.01 mA.</p><p><b>Calculate again, before you build:</b> awake for 3 milliseconds a second at 12 mA, that’s 0.036. Plus sleep, 0.01, plus the display, 0.2. About 0.25 mA. That’s 800 hours, more than a month. So there’s some air.</p><p><b>Then measure again,</b> and it says 0.9! Something’s still awake. Switch off one part after the other until it falls: the connection for debugging was still switched on.</p><p><b>To the electronics people:</b> show them the curve. “It was us, in two places. And you were right about the chip.” And put the measurement into the test for each release: one minute, average current, limit 0.4 mA. Otherwise somebody adds an animation in May, and it’s two days again.</p>` }
});

AW('G1', {
words: [
 ['Ray casting, ray tracing', 2, 'From the eye, through the window, into the world.'],
 ['Ray–sphere intersection, quadratic', 3, 'In, and out again.'],
 ['Normal, Lambert, diffuse', 4, 'How much it’s turned toward the light.'],
 ['AABB, slab test', 5, 'Three walls.'],
 ['Shadow ray, epsilon, shadow acne', 6, 'Freckles, because it hits itself.'],
 ['Rasterization, z-buffer', 7, 'The other way round: which squares does this triangle cover?'],
 ['Reflection, recursion depth', 8, 'It bounces off and goes on.']],
real: `<p>You’ll need rays even if you never draw a picture with them. Which thing did somebody click on in a 3D view? Can the guard see the player? Does the robot fit through there? How far is it to the wall? That’s all the same function, and it’s in every engine:</p>
${c(`// three.js: what's under the mouse?
const p = new THREE.Vector2(
  (e.offsetX / w) * 2 - 1,
  -(e.offsetY / h) * 2 + 1);
ray.setFromCamera(p, camera);
const hit = ray.intersectObjects(things)[0];
if (hit) select(hit.object, hit.point);`)}
<p>Two things in there catch everybody once. The minus in front of y: on the screen it goes down, and in the world it goes up. And <code>w</code> and <code>h</code> are the size of the <i>picture</i> and not of the window. If you get that wrong and there’s a bar on the left, you click beside everything.</p>
<p>And if a picture’s wrong, don’t stare at the finished one. Draw the steps in between as colors: only the distance, only the normals, only “hit or not”. A normal that’s the wrong way round is a spot in quite a different color. You’d hardly find it in the lit picture.</p>`,
ticket: { title: 'You can’t select the thin pipes', from: 'From an architect who uses your viewer', text: '“In the 3D view I can click on walls. But with pipes and cables, I need ten tries. And if something’s behind glass, I always get the glass! On the tablet it’s even worse.”',
 done: ['Pipes can be picked at the first try, also with a finger.', 'You can get at things behind glass.', 'It stays quick with 200,000 parts.'],
 answer: `<p><b>The ray’s right, and it’s no use to him.</b> It goes through exactly one dot. From far away, the pipe’s one dot wide. Nobody can hit that with a finger.</p><p><b>So ask in a small circle.</b> Don’t send one ray, but the middle one and then 12 around it, out to 6 dots away, and on a tablet out to 20. Take the hit that’s nearest to the middle <i>on the screen</i>, and prefer thin things to large ones. That’s one evening’s work, and it feels like a different program.</p><p><b>And glass?</b> Ask him what he expects. “If I click on it once, what’s behind it. If I click again, the glass.” So the ray collects <i>everything</i> along its way, sorted by distance. First come the things that aren’t transparent. The next click in the same place takes the next one in the list. Show small in a corner what’s being selected, “Pipe 3 of 5”.</p><p><b>200,000 parts, 13 rays?</b> If each asks all of them, that’s too slow. But you’ve got boxes in boxes: each ray then looks at only a few dozen. Is there already something like that in the library? For three.js there is, <code>three-mesh-bvh</code>. Measure before and after.</p><p><b>There’s another way:</b> draw the scene once more, unseen, and give each part a color of its own, its number. Then look at the dots around the mouse. But it doesn’t know anything about what’s behind it. For “glass” you’d have to draw again.</p><p><b>Test it with him.</b> Ten pipes that he has to click on. Before: 4 of 10 at the first try. Afterwards: 10. That’s the number for your report.</p>` }
});

AW('G2', {
words: [
 ['Barycentric coordinates, interpolation', 1, 'How much of each corner are you?'],
 ['Winding order, backface culling', 2, 'From behind, it’s negative.'],
 ['Perspective-correct interpolation', 3, 'The middle of the road isn’t in the middle.'],
 ['BVH, acceleration structure', 5, 'Boxes in boxes.'],
 ['Front-to-back traversal, early out', 6, 'The nearer one first.'],
 ['Vertex shader, fragment shader, pipeline', 7, 'The two that you write yourself.'],
 ['SIMD, branch divergence', 8, 'They march in step.'],
 ['Physically based rendering', 9, 'What’s real, and what’s a trick.'],
 ['Accessibility of 3D content', 10, 'And somebody who can’t see it?']],
real: `<p>In a job with graphics, you’ve got a budget, and it’s in milliseconds. At 60 pictures a second there are 16.6 for everything. So you make a table like this one:</p>
<table class="tb"><tr><th>Part</th><th>May take</th><th>Takes</th></tr>
<tr><td>shadows</td><td>2.5</td><td>2.1</td></tr>
<tr><td>world</td><td>6.0</td><td>7.9 ←</td></tr>
<tr><td>light and mist</td><td>3.0</td><td>2.6</td></tr>
<tr><td>effects, text</td><td>2.0</td><td>1.4</td></tr>
<tr><td>air</td><td>3.1</td><td>2.6</td></tr></table>
<p>How do you find out why the world takes too long? Three experiments, before you read any code:</p>
<ul><li>Make the window half as large. Is it twice as fast? Then it’s the dots: expensive shaders, or too many things on top of each other.</li>
<li>Take simpler models. Faster? Then it’s the corners.</li>
<li>Neither changes anything? Then the card’s probably waiting for the processor. Too many separate orders to draw.</li></ul>
<p>Then you take a tool that records one single picture and plays it again order by order: RenderDoc, or the one from the maker of the card. You see each step. Look for something that’s drawn although it’s behind a wall. Something that’s drawn twice. A picture of 4,096 dots on a screw.</p>`,
ticket: { title: 'On phones, it stutters, and the phone gets hot', from: 'From the reviews in the app store', text: '“Looks great, but after five minutes my phone’s as hot as an iron, and then it jerks.” On your computer and on the new phone in the office, it runs at 60 pictures, without any trouble.',
 done: ['On a three-year-old mid-range phone, it runs smoothly for half an hour.', 'You know what it cost in beauty, and the artists agree.', 'The old phone’s part of the test from now on.'],
 answer: `<p><b>“After five minutes.”</b> So it isn’t simply too slow. It’s too <i>expensive</i>. The phone gets warm, slows itself down, and then the time’s no longer enough. A test of one minute never shows that. So: get a used three-year-old phone, and let it run for half an hour, with the times written down.</p><p><b>At the beginning 14 ms, after six minutes 23.</b> There’s no point in aiming at 16 then. You need about 10 at the start, so that there’s some air when it gets warm. Or you stay at 30 pictures on purpose, steady. That’s nicer than 60 that turn into 40.</p><p><b>What costs the most?</b> Draw half as many dots: 14 becomes 8. So it’s mostly the dots. Three typical things:</p><ul><li>Calculate the world at 75 percent of the width and height, and write the text on top at full size. That’s 56 percent of the dots, and hardly anybody sees it on a small screen.</li><li>Smoke and mist: eight transparent layers on top of each other, so each dot’s calculated eight times. Fewer and thicker ones.</li><li>Effects that go over the whole picture several times. Put them together into one.</li></ul><p>Afterwards: 9 ms, and after half an hour 11.</p><p><b>Don’t decide alone what may look worse.</b> Put two pictures side by side in front of the artist, on the <i>phone</i>. On the big screen she’ll see differences that don’t exist there. She gives up the mist without a word and fights for the shadow of the main character. She’s right.</p><p><b>And then let the program choose:</b> if the last hundred pictures were too slow, one step down with the size. Quietly, and not back and forth all the time.</p><p><b>The phone stays on your desk.</b> Each release runs on it for half an hour.</p>` }
});

AW('G3', {
words: [
 ['Coordinate system, units, handedness', 1, 'Which way is up, and how large’s one?'],
 ['Apply transforms, non-uniform scale', 2, 'It’s a small cube that’s being pulled.'],
 ['Blockout, reference', 3, 'On paper first.'],
 ['Manifold mesh, normals, topology', 4, 'There’s a hole in it.'],
 ['UV unwrapping, seam', 5, 'Cut it open and lay it flat.'],
 ['Texel density, atlas', 6, 'As sharp here as over there.'],
 ['Normal map, baking', 7, 'Screws that aren’t there.'],
 ['glTF, PBR material, export', 8, 'What gets lost in the mail.'],
 ['Asset validation, pipeline', 9, 'Let a program look.']],
real: `<p>Where artists and programmers work together, there should be a sheet of rules. It can be short. For a small game, for instance:</p>
<table class="tb"><tr><th>What</th><th>For this game</th></tr>
<tr><td>Unit</td><td>1 = 1 meter; scale applied</td></tr>
<tr><td>Zero point</td><td>at the feet, in the middle</td></tr>
<tr><td>Triangles</td><td>main character 15,000, lamp 800</td></tr>
<tr><td>Materials for each thing</td><td>one, two at most</td></tr>
<tr><td>Pictures</td><td>1,024, for large things 2,048; 256 dots to a meter</td></tr>
<tr><td>Names</td><td><code>lamp_street_01</code>, no spaces</td></tr>
<tr><td>Format</td><td>.glb</td></tr></table>
<p>And then nobody has to check it by hand. There’s a program from the makers of glTF that reads a file and says what’s wrong with it. It returns an error code, so it can stand in the pipeline:</p>
${c(`gltf_validator -a models/   # whole folder
# lamp_street_01.glb.report.json`)}
<p>It finds what’s broken: wrong references, numbers that aren’t numbers, pictures in odd sizes. What it can’t know are <i>your</i> rules. For those, you write a small script yourself: number of triangles, size in meters, names, number of materials. The artist gets the message right after exporting and not three weeks later from a programmer: “lamp_street_01: 2.1 m high, at most 1.9 expected.”</p>`,
ticket: { title: 'Loading takes 50 seconds', from: 'From the producer, after the weekly build', text: '“Since the new district’s in, loading takes 50 seconds instead of 12, and on the console we’ve run out of memory. The artists say they’ve kept to everything. Can you find out which thing it is?”',
 done: ['It’s under 15 seconds again and within the memory.', 'There’s a list with the largest ones, and each artist can see his own.', 'Anything that’s over the limit is noticed on the same day.'],
 answer: `<p><b>“Which thing” is mostly a few.</b> Write a small program that goes through the folder and prints a line for each file: megabytes, triangles, pictures with their sizes. Then sort it.</p>${c(`file               MB   tri     pictures (MB
                                 in memory)
fountain_02.glb   212  1.9 M    4 x 8192 (1,365)
banner_a..h.glb    38    2 k    8 x 4096   (683)
lamp_street_01      2  780      1 x 1024     (5)`)}<p><b>The fountain and the banners.</b> That’s most of what’s new. Nobody’s lied, by the way. The fountain came from outside, and nobody had looked at it.</p><p><b>Why’s there so much more in memory than on the disk?</b> A picture’s packed in the file, and in the card it’s laid out in full: 8,192 by 8,192 by 4 bytes, plus the smaller copies, 341 MB (counted in units of 1,024) for each. So don’t look at the size of the file. There are formats made for the card that stay small there as well, a quarter or an eighth of that. Is that switched on? For the new folder it isn’t. That’s the larger half of the solution, and it’s one check mark.</p><p><b>The fountain:</b> 1.9 million triangles, and nobody gets closer than three meters. Bake the fine things into a normal map, and 20,000 are left. That’s a day for an artist. And two simpler versions for when it’s far away.</p><p><b>The eight banners</b> have eight pictures that only differ in the coat of arms. One picture with eight fields.</p><p><b>Afterwards: 13 seconds.</b> And now the more important half: your little program runs with each export and says no above a limit. But with a way out: a line in a file, “fountain_02 may, because it’s the landmark”, with a name beside it. Otherwise people will go around it.</p><p><b>And be friendly when you present the list.</b> It isn’t a pillory. Call it “where the megabytes live”.</p>` }
});

AW('G4', {
words: [
 ['Silhouette, readability', 1, 'Completely black, and you still know who it is.'],
 ['Joint hierarchy, forward kinematics', 2, 'The hand comes along by itself.'],
 ['Skinning, bind pose, inverse bind matrix', 3, 'Where were you before?'],
 ['Skin weights, candy-wrapper artifact', 4, 'At the elbow, two have a say.'],
 ['Keyframe, clip, interpolation', 5, 'This time and that time, and in between.'],
 ['Blending, phase matching, foot sliding', 6, 'Left foot on left foot.'],
 ['Anticipation, follow-through', 7, 'Down before up.'],
 ['Input latency, responsiveness', 8, 'But I’ve pressed the button!'],
 ['Camera work', 9, 'Where are you standing?']],
real: `<p>In larger studios there’s somebody between the animators and the programmers, a technical animator. He builds the thing that decides which movement’s playing. It’s a state machine again:</p>
${c(`idle   --speed > 0.1-->          walk
walk   --speed > 3.0-->          run
any    --hit-->                  flinch (0.15 s)
run    --jump-->                 jump_start
jump_start --0.08 s, then up-->  air
air    --on ground-->            land
land   --0.1 s or input-->       idle / run`)}
<p>For each arrow, there are two numbers that animators and designers argue about: how long’s the blend, and from when on may the player interrupt it? The first makes it pretty. The second makes it feel good. If a strike takes 0.6 seconds and can’t be interrupted, it looks heavy and feels like glue. So there’s a rule in many games: the <i>effect</i> comes at once, and the picture catches up. He’s already in the air while his knees are still bending.</p>
<p>And then there are small notes on the time line: at 0.32 seconds, the foot hits the ground, so play the sound. From 0.20 to 0.28, the sword hurts. That way the animator can move something without a programmer having to change a number.</p>`,
ticket: { title: '“The jump feels wrong”', from: 'From eleven out of twelve testers', text: '“Everybody says that the jump feels slow and imprecise. Nobody can say what it is. The animator’s proud of the movement, and it really is beautiful. What do I do with ‘feels wrong’?”',
 done: ['You’ve turned “feels wrong” into numbers.', 'Out of twelve new testers, at most two mention the jump.', 'The animator’s still on speaking terms with you.'],
 answer: `<p><b>Make it visible.</b> Film the screen and the finger at 240 pictures a second, with your phone. Then count. From pressing until the feet leave the ground: 84 pictures, 0.35 seconds. That’s it! He bends his knees beautifully, and meanwhile the player’s already at the edge, or past it.</p><p><b>So the anticipation’s the trouble,</b> and in a film it’d be right. Don’t cut it out. Let him leave the ground after 0.05 seconds, and play the bending quickly, over the beginning of the jump. Show the animator both versions, side by side, and let her <i>press the button herself</i>. Then you won’t have to say anything.</p><p><b>“Imprecise”</b> is something else. Look at the recordings of the people who fell. Three things turn up again and again:</p><ul><li>He pressed 0.06 seconds after running over the edge. Strictly speaking, too late. Let it count, up to 0.1 seconds.</li><li>He pressed just before landing, and it was swallowed. Remember it for 0.1 seconds, and jump as soon as he’s down.</li><li>Short press, high jump. Let him go less high if he lets go early.</li></ul><p><b>None of that’s cheating.</b> You do what he <i>meant</i>.</p><p><b>One at a time.</b> Change one, let four people play, ask nothing and watch. How often do they fall at the same gap? Before, 41 percent. After the first change 22, after the second 12.</p><p><b>What do you ask the testers?</b> Not “is the jump better?” Then everybody says yes. Ask, “What annoyed you?” If nobody mentions the jump, it’s good.</p><p><b>To the animator:</b> “Your bending’s still in there, in full, at the big jump from the roof. There’s time for it there.”</p>` }
});

AW('G5', {
words: [
 ['Simulation step, pure update function', 1, 'One may touch it, and nobody else.'],
 ['Nondeterminism, hidden state', 2, 'Leaks: the clock, chance, the order of things.'],
 ['Seeded PRNG', 3, 'Chance that you can repeat.'],
 ['Fixed timestep, accumulator', 4, 'The picture makes time, and the world uses it up in equal pieces.'],
 ['Spiral of death, clamping', 5, 'It can’t catch up, and the more it tries the worse it gets.'],
 ['Command validation', 6, 'No, and here’s why.'],
 ['State hash, desync', 7, 'Do we still agree?'],
 ['Snapshot, replay, event log', 8, 'From the beginning, or from the middle.'],
 ['Save versioning, migration', 9, '“My replay doesn’t work any more.”']],
real: `<p>This loop is in very many games, and you should be able to write it on a board. A well-known description of it is by Glenn Fiedler, from 2004, and it’s still right:</p>
${c(`const DT = 1 / 60;
let acc = 0, last = now(), prev = w, cur = w;
function frame() {
  const t = now();
  acc += Math.min(t - last, 0.25);  // no spiral
  last = t;
  while (acc >= DT) {
    prev = cur;
    cur = step(cur, takeInput(), DT);
    acc -= DT;
  }
  draw(mix(prev, cur, acc / DT));   // smooth
  requestAnimationFrame(frame);
}`)}
<p>Three things in it are worth knowing by heart. The world only ever moves in pieces of the same size. What’s left over isn’t thrown away but kept for the next picture. And what’s drawn lies <i>between</i> the last two states, because otherwise it jerks slightly. That means you always see the world a tiny bit late, one step at most.</p>
<p>And who uses that outside of games? Anybody who has to be able to repeat something. A trading system can play a whole day again from its log. A robot can be tested in a simulation. And if a support case comes with a recording of the input, you don’t ask, “What did you do before that?” You press play.</p>`,
ticket: { title: 'The replay shows a different winner', from: 'From the tournament, in front of an audience', text: '“We showed the replay of the final on the big screen. In the game Kim won. In the replay, Kim falls off the bridge in minute 7! The audience laughed. What was that?”',
 done: ['You know in which step the two go apart, and why.', 'A replay that doesn’t match says so itself instead of showing nonsense.', 'In the tests, every game’s played twice and compared.'],
 answer: `<p><b>The commands are the same, and the world isn’t.</b> So somebody’s looked at something that isn’t in the commands. Don’t search by reading. Let both run, and compare a fingerprint after each step.</p>${c(`step 25,211   a31f = a31f
step 25,212   77c0   19be   <- here`)}<p><b>Now only this one step’s left,</b> out of 26,000. Compare the two worlds field by field: the position of a crate, in the ninth digit. And from there on, everything else. The crate was pushed by two players at the same time.</p><p><b>So who goes first?</b> The program goes through the players in the order in which they <i>joined</i>. In the game, Kim was first. In the replay, they’re loaded by name. The order’s different, so it’s added up in a different order. There’s your leak. Sort by a fixed number, always.</p><p><b>What else belongs on the list</b> if it’s not that: the clock, <code>Math.random</code>, something that’s done once for each picture and not for each step, sine and cosine on another make of processor, a version that isn’t the same one.</p><p><b>A replay has to know when it’s wrong.</b> Save a fingerprint every 60 steps. If it doesn’t fit, it stops and says, “This recording doesn’t match this version.” On a big screen that’s embarrassing. A wrong winner’s worse.</p><p><b>And for a tournament,</b> save not only the commands but the whole world every ten seconds. Then a mistake can’t last longer than that, and one can jump to any place.</p><p><b>In the pipeline:</b> a robot plays 200 games a night with random input, each of them twice, once with the players loaded in reverse order. The fingerprints have to be the same. If not, you’ve got the seed and the step for breakfast.</p>` }
});

AW('K1', {
words: [
 ['State machine, guard', 1, 'Find her, bring three, done. And only if.'],
 ['Event and state, derived fact', 2, 'What happened, and what’s true now.'],
 ['Untrusted event, server check', 3, 'Somebody says that he’s been there.'],
 ['Soft lock, reachability analysis', 4, 'He’s stuck, and he’ll never know.'],
 ['Static content validation', 5, 'There isn’t any sage.'],
 ['Atomicity, double payout', 6, 'Two things to do, and no right order.'],
 ['Write-ahead intent, idempotent reward', 7, 'A note on the door.'],
 ['Reproduction steps', 8, 'Three times in a row, and then you may repair it.'],
 ['Bug story, interview', 9, 'One minute.']],
real: `<p>Quests are a well-hidden name for something that every company has: a process with several steps, in which each step has a condition and there’s something at the end. Opening an account. Returning a parcel. Approving a vacation. Everything that you know from here fits there word for word:</p>
<table class="tb"><tr><th>In the game</th><th>In the company</th></tr>
<tr><td>accepted, collecting, done, paid</td><td>requested, checked, approved, paid</td></tr>
<tr><td>“has three sage”</td><td>“all documents are there”</td></tr>
<tr><td>stuck after three hours</td><td>an application that’s been waiting for somebody who left in May</td></tr>
<tr><td>sage isn’t sold anywhere</td><td>a form that asks for a paper that’s no longer issued</td></tr>
<tr><td>reward twice</td><td>money twice</td></tr></table>
<p>So when somebody asks you in an interview for something from your own experience, and you only have the game, translate it. “I built a workflow engine: the steps are data, and a checker proves that each one can reach the end.”</p>
<p>That checker’s the best part. It’s a search through a graph, and it runs before anybody plays. It answers four questions: Can each step be reached? Can you get to the end from each one? Is there something for each condition that fulfills it? And is there a reward on each way out?</p>`,
ticket: { title: '1,400 players have been stuck for two weeks', from: 'From the community manager', text: '“In the quest ‘The Miller’s Daughter’, a lot of people can’t go on. The miller doesn’t talk to them. Some say it works if you <i>don’t</i> talk to the guard first. We’ve got 1,400 reports. Can we just give everybody the reward?”',
 done: ['All who are stuck can go on, without starting over.', 'Nobody gets the reward twice.', 'The checker would have found it before the release.'],
 answer: `<p><b>“If you don’t talk to the guard first.”</b> So it depends on the order. Draw the quest as a graph. After the guard, it’s in the state <code>warned</code>. And from there, there’s only one arrow: “talk to the miller before noon, on the same day”. But the guard only stands there <i>in the afternoon</i>. So it’s a dead end.</p><p><b>How many, exactly?</b> Not 1,400. That’s only those who wrote in. Ask the database: everybody in <code>warned</code> for more than a day. 9,212.</p><p><b>“Give everybody the reward?”</b> Then they’d miss the end of the story, and that’s what they’re playing for. And some have found a way around it and have had it. Better: a new arrow out of <code>warned</code>. The miller comes back, and has something to say about it. Two sentences from the writer, and it looks as if it’d been planned.</p><p><b>For those who are stuck already:</b> does the new arrow work for them, too? Take ten real saved games, and try it. The one who’s been away for two weeks gets a hint in his diary when he comes back: “I should look in on the mill again.”</p><p><b>The reward</b> is tied to player and quest, unique. So it can’t be given twice, whichever way somebody took.</p><p><b>Why didn’t the checker find it?</b> It knew the states and arrows, but not the <i>times of day</i>. For the checker, there was an arrow out of <code>warned</code>. So teach it: conditions with a time get checked together with the one before. Then run it over all 300 quests. It finds two more in which nobody’s been stuck yet.</p><p><b>And an alarm for the next one:</b> for each step, how many have been in it for more than a week? If that’s more than five percent, somebody looks at it, before there are 1,400 letters.</p>` }
});

AW('K4', {
words: [
 ['Partial failure, interrupted batch', 1, 'It counted to five.'],
 ['Crash recovery', 2, 'The server stops in the middle.'],
 ['Atomicity, all or nothing', 3, 'You can’t do it all at once. So what can you promise?'],
 ['Desired state, reconciliation', 4, 'Look at what’s there, and don’t count what you’ve done.'],
 ['Write-ahead log, before image', 5, 'What’s there now? Write it down before you touch it.'],
 ['Redo, undo, idempotent', 6, 'Go on, or put it all back. And twice does no harm.'],
 ['Reservation, conflict', 7, 'Two on one meadow.'],
 ['Checkpoint, log truncation', 8, 'Nobody’s going to read all that.']],
real: `<p>“Half a house” exists in every company. A move of 40,000 files that stops at 23,000. A change to all customers that somebody breaks off with Ctrl-C. A setup of twelve machines in which the seventh doesn’t answer. That’s why you don’t just let such things run. You write them in this shape:</p>
${c(`plan     what should it look like at the end?
         write it down: 40,000 rows, 'open'
look     for the next 'open' one: what's really
         there? Right already? -> 'done'
note     what was there before
do       one small step
confirm  'done'
again    from "look"

stop at any moment, start again at any moment`)}
<p>It’s a table with four columns: what, state, before, error. And you get a lot for it. You can see how far it is. You can stop it at noon when the customers come, and go on at night. If somebody says, “Put it back!”, you’ve got the column “before”.</p>
<p>You’ve seen the idea of comparing instead of counting twice already, in the cloud: Terraform and Kubernetes work like that.</p>`,
ticket: { title: 'The move stopped halfway', from: 'From operations, 2:40 a.m.', text: '“We’re moving all the customers’ pictures into the new storage. The script was at 61 percent, and then the connection broke. I don’t know which ones are done. Should I start over? That’d be another seven hours. The office opens at eight.”',
 done: ['At eight, every customer sees all his pictures, wherever they are.', 'The move goes on without starting over.', 'You can prove at the end that nothing’s missing, before the old ones are deleted.'],
 answer: `<p><b>Is anything broken right now?</b> That’s the first question, at 2:40. Has anything been deleted at the old place? No, only copied. Then everything’s still there, and nobody has to hurry. Has the program been switched over already? No. Then at eight, nobody will notice anything. Breathe.</p><p><b>So nothing has to be finished by eight.</b> Tell him that first. He’s been sitting there alone for hours thinking the opposite.</p><p><b>And don’t start over.</b> The old and the new one can be compared. Get both lists, name, size and checksum, and what’s in the first but not in the second is still to be done. That’s 39 percent, and 212 more that exist but are too short. Those were being copied when it broke. If you’d only looked at names, they’d have counted as done.</p><p><b>The script’s turned into something that can be started again and again:</b> take one that’s missing, copy it under a temporary name, compare the checksum, rename it. If it stops, start it again. It doesn’t remember anything. It looks.</p><p><b>What about pictures that customers upload tonight?</b> They only arrive at the old place. So from now on, the program writes to <i>both</i>. That’s the first thing in the morning. Then the move runs in peace, and after that a last comparison.</p><p><b>Reading:</b> first the new one, and if it isn’t there, the old one, with a line in the log. When that line hasn’t turned up for a week, you’re done.</p><p><b>And delete?</b> Not this month. Compare once more, by number, by size, and a few hundred opened at random. Then make the old one read-only for two weeks. If nobody shouts, away with it. Storage is cheap, and customers’ wedding pictures aren’t.</p><p><b>To him:</b> “Go to bed. You did the right thing by not touching anything and calling.”</p>` }
});

AW('J1', {
words: [
 ['Update, FixedUpdate', 1, 'Once for each picture, and once for each step.'],
 ['Input buffering', 2, 'He did press it. You just weren’t listening.'],
 ['Frame-rate independence, delta time', 3, 'Ice, or glue, depending on the computer.'],
 ['Composition over inheritance', 4, 'The car that swims.'],
 ['ScriptableObject, data-driven design', 5, 'Numbers belong to the designer.'],
 ['Event, separation of logic and presentation', 6, 'He’s been hit. And what one sees of it.'],
 ['Execution order', 7, 'Who’s first, the guard or the lamp?'],
 ['Garbage collection, object pooling', 8, 'Somebody’s sweeping, and everybody has to stand still.'],
 ['Scope, vertical slice', 9, 'Finished.']],
real: `<p>If you apply for a job with Unity, somebody may look at your project for five minutes. Then it’s less about the game than about this:</p>
<table class="tb"><tr><th>He looks for</th><th>Good</th></tr>
<tr><td>Is anything being searched for or created in <code>Update</code>?</td><td>no <code>GameObject.Find</code>, no <code>new List</code></td></tr>
<tr><td>Physics</td><td>only in <code>FixedUpdate</code>; input collected in <code>Update</code></td></tr>
<tr><td>Who knows whom?</td><td>the player doesn’t know the display; the display listens</td></tr>
<tr><td>Numbers</td><td>in ScriptableObjects, and not in code</td></tr>
<tr><td>Tests</td><td>at least for the rules; those don’t need a scene</td></tr>
<tr><td>Subscribed in <code>OnEnable</code></td><td>and unsubscribed in <code>OnDisable</code></td></tr></table>
<p>And about the order, there’s a rule in the manual that you should know: in general, you can’t rely on the order in which the same function’s called on different objects. Not even between a parent and its child. So if the guard has to come after the lamp, somebody has to call the two in this order himself, or you set it in the settings. “It works on my machine” means nothing there.</p>
<p>If it stutters, open the profiler and look at one single bad picture, not at the average. A high peak with “GC.Collect” written on it is somebody sweeping. Then you look for who’s making the rubbish: a text that’s put together anew in every picture, or a bullet that’s created and destroyed.</p>`,
ticket: { title: 'The guard sometimes sees you in the dark', from: 'From a tester', text: '“I’m standing in the shadow, the light’s just gone off, and now and then the guard sees me anyway. On my laptop it’s never happened, only in the build on the big machine.”',
 done: ['You can make it happen every time.', 'The guard never sees anybody in the dark, on any machine.', 'It’s a rule with a test, and not luck.'],
 answer: `<p><b>“Just gone off, and only in one build.”</b> Then it’s about who’s first. The lamp’s switched off in its <code>Update</code>. The guard looks in his <code>Update</code>. If the guard’s called before the lamp, he still sees the light of the last picture. And which comes first isn’t promised anywhere.</p><p><b>Make it happen every time:</b> in the settings, under Script Execution Order, put the guard before the lamp. Now he always sees you in that one picture. So that’s it, and now you also know how to test your repair.</p><p><b>What’s the repair?</b></p><ul><li>Turn the order around in the same settings. One minute, and it works. And in half a year nobody remembers why there’s a −100.</li><li>The guard looks in <code>LateUpdate</code>. Better. Until somebody else needs <code>LateUpdate</code>, too.</li><li>One calls them both: first all the lamps, then the light map, then all the guards. It’s written there in three lines, and everybody can see it.</li></ul><p>Take the third for the rules of the game. The other two are fine for things that are only for show.</p><p><b>And put it where it can be tested.</b> “Can he be seen?” is a question about data: where’s the guard, where’s the player, which lamps are on. So that’s an ordinary class, without <code>MonoBehaviour</code>. Then you can write a test that doesn’t start a scene at all: lamp off, one step, guard sees nothing. And the same with both in the opposite order in the list.</p><p><b>While you’re at it:</b> should the guard notice you in the very moment when the light goes on? You could give the player 0.3 seconds. It feels fairer, and it hides such edges completely. Ask the designer.</p><p><b>Look for brothers.</b> The same thing can happen with a door and the camera, or a platform and whoever’s standing on it. In all of them, two <code>Update</code>s depend on each other, and nobody’s said who’s first.</p>` }
});

AW('J2', {
words: [
 ['UPROPERTY, reflection', 1, 'How the editor knows about your number.'],
 ['Garbage collection, UPROPERTY pointer', 2, 'After twenty minutes, it’s gone.'],
 ['Replication, authority', 3, 'Everybody has a copy, and one of them counts.'],
 ['State versus event, late join', 4, 'He wasn’t there when it exploded.'],
 ['RPC, Server, Client, Multicast', 5, 'Three kinds of calls.'],
 ['RepNotify, listen server', 6, 'The host sees a closed door.'],
 ['Centimeters, asset import', 7, 'A hundred times too big.'],
 ['stat unit, GPU bound, CPU bound', 8, 'Which of the two’s slower?'],
 ['Network test with several clients', 9, 'Three windows, side by side.']],
real: `<p>In Unreal teams, the work’s often divided up like this: a programmer builds a piece in C++, and designers put it together in Blueprints. So your work’s good if somebody else can use it without asking you. In practice, it looks like this:</p>
${c(`UCLASS(Blueprintable)
class ADoor : public AActor {
  GENERATED_BODY()
public:
  // designers set this, per door
  UPROPERTY(EditAnywhere, Category="Door",
            meta=(ClampMin="0.1"))
  float OpenSeconds = 0.8f;

  // designers decide how it looks
  UFUNCTION(BlueprintImplementableEvent)
  void ShowOpen(bool bNowOpen);

protected:
  UPROPERTY(ReplicatedUsing = OnRep_Open)
  bool bOpen = false;

  UFUNCTION() void OnRep_Open()
  { ShowOpen(bOpen); }
  void SetOpen(bool b)   // server only
  { bOpen = b; OnRep_Open(); }
};`)}
<p>The rule’s in C++, in one place. The look’s in the Blueprint and can be changed without you. And <code>SetOpen</code> calls the function itself, because in C++ nobody else does it on the host. (The list of what’s replicated, <code>GetLifetimeReplicatedProps</code>, is left out here.)</p>
<p>And whoever builds something for several players tests with several from the first day. In the editor, you can start three at once, and switch on a bad network: 120 milliseconds, two percent lost. If you only do that before the release, you’ll write a lot of it again.</p>`,
ticket: { title: 'Whoever joins later sees all the chests closed', from: 'From the test with eight people', text: '“If I join after ten minutes, all the chests look closed for me. I walk up to one and it says ‘empty’. The others see them open. We’ve tried to repair it, and now everybody who joins hears thirty chests creak at once.”',
 done: ['Whoever joins sees the world as it is.', 'Sounds and effects only come when it really happens.', 'There’s a fixed test with somebody who comes late.'],
 answer: `<p><b>“Joined later” says it all.</b> Somebody’s sent the opening as an <i>event</i>. Look: <code>Multicast_OpenChest()</code>. That reaches everybody who’s there at that moment. Whoever comes ten minutes later never hears about it.</p><p><b>“Open” isn’t an event, it’s a state.</b> So it’s a replicated variable, <code>bOpen</code>. Unreal tells that to each newcomer by itself. The Multicast goes.</p><p><b>And the creaking?</b> That’s what they tried. <code>OnRep_Open</code> is called for the newcomer as well, and that’s where they’ve put the sound. So separate the two. In <code>OnRep</code>: put the lid where it belongs, without a movement and without a sound. And the sound comes from an event that may get lost, since nobody’s missing anything if he wasn’t there.</p><p><b>How does <code>OnRep</code> know whether it’s just happened?</b> Replicate not only “open” but <i>since when</i>, in the time of the server. Less than half a second ago? Then play the movement and the sound. Otherwise just stand there open. It’s one number, and it’s right for those who come late and for those with a bad line.</p><p><b>Go through everything else with one question:</b> “What does somebody see who joins now?” Doors, lamps, broken windows, the dead dragon, the score. Make a table: state or event?</p><p><b>The test:</b> three windows. Two play for a minute, open everything, break everything. Then the third joins. A script compares the state of every thing on all three. That’s in the nightly build from now on, with a bad network.</p>` }
});

AW('J3', {
words: [
 ['Luau, strict typing', 1, 'A small language, and you switch on the checking.'],
 ['Client, server, RemoteEvent', 2, 'His computer, and Roblox’s.'],
 ['Input validation, NaN', 3, 'A number that isn’t one.'],
 ['Server authority', 4, 'Why’s he telling you that at all?'],
 ['State machine, cooldown', 5, 'Winding up, striking, recovering.'],
 ['Client prediction, feedback', 6, 'It has to feel quick.'],
 ['Disconnect handling', 7, 'Somebody’s gone, in the middle of it.'],
 ['UpdateAsync, lost update', 8, 'A hundred and ten.'],
 ['Session locking, BindToClose', 9, 'He changed servers, and it was quicker than your saving.'],
 ['Exploit testing, rate limit', 10, 'Be the thief.']],
real: `<p>There are studios that do nothing but Roblox. What they need is somebody who can make a game that isn’t emptied out within a week. Roblox says it clearly in its own guide: a cheater controls his own computer completely. He can send everything, as often as he likes, with any values. So for each message, there are questions that you go through before you write it:</p>
<table class="tb"><tr><th>Question</th><th>“Buy this sword”</th></tr>
<tr><td>What does the server know by itself?</td><td>price, his coins, where he’s standing</td></tr>
<tr><td>So what’s he allowed to say?</td><td>only <i>which</i> sword</td></tr>
<tr><td>What if it’s nonsense?</td><td>not a text, not in the list: away with it, silently</td></tr>
<tr><td>What if it comes 1,000 times a second?</td><td>three a second, or else ignore</td></tr>
<tr><td>Can he annoy others with it?</td><td>no</td></tr></table>
<p>And for the saved data, a few rules that Roblox itself recommends: one store for all players, and one key for each, <code>User_123456</code>, with the number and never with the name. Keep the data in memory while he’s playing, and save every few minutes, when he leaves, and when the server closes. Use <code>UpdateAsync</code> if it depends on what was there before. And if it fails, try again with growing pauses, but keep the order. An old attempt mustn’t run over a new one.</p>`,
ticket: { title: 'Somebody has nine billion coins', from: 'From the chat, and then from everywhere', text: '“There’s a player with nine billion coins, and he’s giving them away! In the last two hours, hundreds of people have got some. The prices in the trading hall have gone mad. Do we have to reset everything?”',
 done: ['The hole’s closed, and nobody makes any more coins.', 'The stolen coins are gone, and honest players keep theirs.', 'Something like this raises an alarm within minutes.'],
 answer: `<p><b>First close the tap.</b> Switch off giving and trading. For that there’s a switch, hopefully. If not, put a new version live and restart the servers. Every minute, it spreads further.</p><p><b>Then look for the hole.</b> How does one get coins? Six ways. One of them: <code>CollectCoin:FireServer(coin, value)</code>. He sends <i>how much</i> the coin’s worth! There’s a check, <code>if coin.Value &gt; 100 then return end</code>. It looks at the coin, and then <code>value</code> is added, the number that he sent. Somebody mixed up the two, and nobody noticed, since in an honest game they’re the same.</p><p><b>The repair isn’t a better check.</b> It’s not asking him. The server knows the coin, where it lies, and what it’s worth. He only says “this one”, and the server looks: does it exist, is it still there, is he standing beside it?</p><p><b>Now the coins.</b> Reset everything? That’d punish 40,000 people for one. Roblox keeps older versions of each key. So:</p><ul><li>Who had more than he could possibly have earned? That’s a handful. Back to yesterday’s version.</li><li>Who got coins from them? If you’ve noted down each gift, it’s a list. Take exactly that amount back, but never below zero.</li><li>What was bought with it stays, unless it’s something rare.</li></ul><p>If you haven’t noted down the gifts, you can only estimate. That’s what you’ll build tomorrow: a line for each movement, from, to, how much, why.</p><p><b>Tell people.</b> Today, in simple words: “Somebody made coins that didn’t exist. We’ve taken them back. If you got some, they’re gone, and you’re not in trouble. What you’ve earned yourself is still there.” Many of them are children. Nobody gets banned for having been given something.</p><p><b>The alarm:</b> how many coins come into the world per hour, all together? That’s a smooth line. When it jumps, somebody hears about it after five minutes and not from the chat.</p>` }
});

AW('J4', {
words: [
 ['Authoritative server, input sequence', 1, 'You only send what you press, and it’s numbered.'],
 ['Client-side prediction', 2, 'Don’t wait. He’ll agree anyway.'],
 ['Reconciliation, replaying inputs', 3, 'Go back to where he says, and press it all again.'],
 ['Interpolation delay', 4, 'Everybody else is in the past.'],
 ['Lag compensation, rewind', 5, 'You hit him where you saw him.'],
 ['Idempotent reward, exactly once', 6, 'One dragon, one sword.'],
 ['Drop rate, auditing randomness', 7, 'One in a hundred. Is that true?'],
 ['Interest management, O(n²)', 8, 'A thousand on one square.'],
 ['Playtest, hypothesis', 9, 'Be quiet.']],
real: `<p>“My shot went right through him!” If you work on an online game, you’ll hear that a lot. And you can only answer it if you’ve written down what the two of them saw. So with each hit, there’s a line like this:</p>
${c(`hit? shooter=ana target=ben  result=MISS
  server tick 88,412
  ana: ping 92 ms, sees others 100 ms back
  rewound to tick 88,400
  ben then 14.2, 3.1   aim passed at 0.6 m
  ben now  15.9, 3.1`)}
<p>With that, you can play the scene again. Either it shows that he really did miss, or that he’s right, and then you’ve found something.</p>
<p>The numbers that are argued about in such a team are these four:</p>
<table class="tb"><tr><th>Number</th><th>Larger means</th></tr>
<tr><td>steps of the server per second (20, 30, 60)</td><td>more exact, and more expensive</td></tr>
<tr><td>how far in the past you see others (100 ms, say)</td><td>smoother, and further from the truth</td></tr>
<tr><td>how far back a shot may be counted (200 ms, say)</td><td>fairer to those with a bad line, unfair to whoever’s behind the wall already</td></tr>
<tr><td>how far anyone may see</td><td>nicer, and with twice the people four times the data</td></tr></table>
<p>None of them has a right value. Each says who’s getting annoyed. So write down the reason next to the number.</p>`,
ticket: { title: 'The player jerks back', from: 'From reviews, since the last update', text: '“Since the update, my character jumps back half a meter every few seconds. It’s unplayable.” In the office, nobody sees anything. It’s only a part of the players, and mostly those on Wi-Fi.',
 done: ['You can see it at your desk.', 'With a normal Wi-Fi connection, nobody notices a correction any more.', 'You measure how often and how far it’s corrected, for all players.'],
 answer: `<p><b>In the office you have 2 milliseconds and lose nothing.</b> So make it bad: 80 milliseconds, give or take 40, and 2 percent lost. Many engines have sliders for that, and on Linux there’s <code>tc netem</code>. There it jerks, after ten seconds.</p><p><b>When does it jerk?</b> The server says “you were at 5.0 at number 212”, and the client had calculated 5.5 for 212. So they disagree. They should only do that if something got in the way. Why else?</p><p><b>Write both down side by side,</b> for each number: what was pressed, where afterwards.</p>${c(`no.   client          server
210   right  4.5      right  4.5
211   right  5.0      --     4.5   <-
212   right  5.5      right  5.0`)}<p><b>Number 211 never arrived.</b> A packet was lost, and the server simply went on without it. Since the update, each packet only has <i>one</i> input in it, “to save data”. Before, it was the last three. There’s the change that nobody thought was important.</p><p><b>Repair:</b> each packet has all the inputs in it that the server hasn’t confirmed yet. They’re a few bytes each. Then several have to get lost in a row before anything’s missing. And the server sorts them by number and throws out what it’s had.</p><p><b>And if it’s got to correct anyway?</b> The <i>game</i> jumps to the right place at once, but the <i>picture</i> slides there over 100 milliseconds. Only if it’s more than two meters does it jump, because then something serious has happened.</p><p><b>From now on, a number for it:</b> how often per minute is somebody corrected by more than 10 centimeters? Before the update 0.2, afterwards 6, and now 0.1. If you’d had this curve, you’d have known it an hour after the release.</p><p><b>And the bad network</b> stays switched on for everybody in the team, always. Whoever wants to develop without it has to switch it off on purpose.</p>` }
});

AW('T0', {
words: [
 ['Test suite, contract', 1, 'Fifty-two cases, and a program that says which are right.'],
 ['ANSI escape code', 2, 'Signs that the terminal doesn’t show but obeys.'],
 ['Terminal state, raw mode, cleanup', 3, 'Leave it as you found it, also if you crash.'],
 ['Double buffering, tearing', 4, 'All of it, in one go.'],
 ['Data parallelism', 5, 'Everybody gets his own rows.'],
 ['Level data, data-driven', 6, 'The world’s a file and not a program.'],
 ['Fixed timestep', 7, 'The same height everywhere.'],
 ['Known limitations, honest README', 8, 'What nobody knows yet.'],
 ['Usability test', 9, 'Ten minutes with a stranger.']],
real: `<p>This project’s the largest thing in your portfolio, so let’s talk about how others will see it. Imagine that somebody who’s hiring opens the page on his phone, between two meetings. He’ll stay for a minute, or for ten if the minute’s good. So put things in this order:</p>
<table class="tb"><tr><th>Seconds</th><th>What he sees</th><th>What he can think then</th></tr>
<tr><td>0–5</td><td>a moving picture, right at the top</td><td>“What’s that? In a terminal?”</td></tr>
<tr><td>5–20</td><td>one sentence, and three numbers that you’ve measured</td><td>“So he measures.”</td></tr>
<tr><td>20–60</td><td>how to start it: one line for each system</td><td>“I could try that.”</td></tr>
<tr><td>after that</td><td>one thing that was difficult, with a drawing</td><td>“I’d like to talk to him about this.”</td></tr>
<tr><td>at the end</td><td>what it can’t do, and what’s from whom</td><td>“He’s honest.”</td></tr></table>
<p>And he may click on <i>one</i> file. You don’t know which. So there shouldn’t be any file in there that you’d be ashamed of. Take out what’s dead. And look at your last ten commits: do they say what was done and why?</p>
<p>And then send it to people. A page that nobody knows doesn’t help. A minute of video with “I built a 3D engine that runs in a terminal. Here’s how the light works” says more about you than a list of languages.</p>`,
ticket: { title: 'It doesn’t start on somebody’s computer', from: 'From somebody who’s downloaded your game', text: '“I’ve downloaded it, and it only shows strange signs, something like <code>←[38;2;255;120m</code>. Windows 10. When I close it, my window’s black and I can’t see what I’m typing. I’d really like to play it, it looks so cool in the video!”',
 done: ['It runs for him, or tells him in one sentence what’s missing.', 'His window’s all right again, whatever happens.', 'The next person with this trouble doesn’t have to write to you.'],
 answer: `<p><b>Be happy that he wrote.</b> Others will simply have closed it. Answer the same day, and first help with what’s hurting: “If you can’t see anything, close the window and open a new one. Nothing’s broken.”</p><p><b>The strange signs are your commands for colors.</b> His terminal isn’t carrying them out but printing them. In the old Windows console, a program has to switch that on itself: <code>SetConsoleMode</code> with <code>ENABLE_VIRTUAL_TERMINAL_PROCESSING</code>. In Windows Terminal it works without that, and that’s why you never noticed.</p><p><b>So at the start:</b> switch it on, and look whether it worked. If not: “This terminal can’t show colors. Please start it in Windows Terminal (free in the Store).” One sentence, and the program ends, before it’s changed anything.</p><p><b>And his black window:</b> you hide the cursor and change the mode, and when it’s closed in the wrong way, nobody puts that back. So everything that’s been changed has to be restored on <i>every</i> way out: normal end, Ctrl-C, closing the window, a crash. An object whose destructor does it covers the first, and the others need a handler each.</p><p><b>How do you test that without having his computer?</b> Ask him! “Would you try out a version for me? It takes two minutes.” And in GitHub Actions there’s a Windows machine that can at least build it and run the tests.</p><p><b>For the next ones:</b> a small table in the README, tried out on: Windows Terminal yes, old console with a hint, macOS Terminal yes. And what you haven’t tried stands there as “not tried”. And <code>game --check</code>, which prints what the terminal can do. Then people can send you that instead of a description.</p><p><b>And put his name in the thanks,</b> if he’d like that.</p>` }
});

AW('T1', {
words: [
 ['Reading unfamiliar code, call graph', 1, 'Don’t start at the top.'],
 ['Global state, hidden dependency', 2, 'In red.'],
 ['Reimplementation from understanding', 3, 'Close the file.'],
 ['Characterization test, golden file', 4, 'Twelve pictures, before you change anything.'],
 ['Profiling by stage', 5, 'Nine and three.'],
 ['Behavior-preserving change, diff', 6, 'One thing at a time, and it stays the same.'],
 ['Negative result', 7, 'It didn’t work, and you write that down.'],
 ['Commit message, reviewability', 8, 'What you’d have liked to find on the first day.']],
real: `<p>That’s the first week in many jobs. You don’t build anything new, you get a large program from people who may have left already. And you’ve practiced it here. This is what you could do at work, day by day:</p>
<table class="tb"><tr><th>Day</th><th>What</th><th>What’s there in the evening</th></tr>
<tr><td>1</td><td>get it running, and write down everything that was missing in the instructions</td><td>a small pull request for the README</td></tr>
<tr><td>2</td><td>follow one click from the button to the database and back</td><td>a drawing with eight boxes</td></tr>
<tr><td>3</td><td>read the last twenty closed bugs</td><td>you know where it hurts</td></tr>
<tr><td>4</td><td>repair a small one, with a test</td><td>the first real pull request</td></tr>
<tr><td>5</td><td>half an hour with somebody who’s been there for long, with five written questions</td><td>the drawing, corrected</td></tr></table>
<p>The drawing’s worth more than you’d think. Show it around and ask, “Is that right?” It’s easier for people to correct something than to explain it from nothing, and you learn the history for free: “Oh, that box. Well, that was in 2021…”</p>
<p>And be careful with one sentence in the first weeks: “Why’s it done like <i>that</i>?” It sounds like a reproach. “What was the reason for that?” asks the same thing, and often there was a good one.</p>`,
ticket: { title: 'Nobody dares to touch this file', from: 'From the team lead, in your second month', text: '“<code>pricing.js</code>, 2,400 lines. Each time that somebody changes something in there, something else breaks. Whoever wrote it is gone. We need a new kind of discount in it by the end of the month. Would you dare?”',
 done: ['The new discount works, and all the old prices are the same.', 'The next person is less afraid than you were.', 'Nobody had to wait for a “big rewrite”.'],
 answer: `<p><b>Say yes, and say how.</b> “I’d like to make sure first that we notice when something changes. That’s three days. Then the discount.” If you go straight at the discount, you’re the next one in the story.</p><p><b>A net from real life.</b> Take 10,000 real orders from the last month, without names. Put each through <code>pricing.js</code> as it is today, and save what comes out. Not what’s <i>right</i>. What <i>is</i>. Two kinds of them are obviously wrong. Leave them in, and write them down for later. Now you’ve got a test that runs for eight seconds and is red at a single cent.</p><p><b>Does the net have holes?</b> Measure which lines were reached: 71 percent. Look at the other 29. Half of it’s for a country where you haven’t sold anything since 2023. Ask whether that may go. For the rest, make up orders by hand.</p><p><b>Now read, with the red pen.</b> What does a function use that nobody’s handed to it? Here: the time of day, in four places, and a global <code>customer</code> that three functions <i>change</i>. That’s why something else always breaks. So that’s what you take out first, one at a time, and after each the net has to stay green. Seven small pull requests, each readable in five minutes.</p><p><b>And then the discount’s easy.</b> It gets a file of its own, 40 lines, with its own tests, and one single line in the old file.</p><p><b>And the 2,400 lines?</b> There are 2,100 left. That’s fine! Don’t rewrite everything because you’re in the swing of it. Whoever needs something there next takes out the next piece.</p><p><b>At the end, half a page:</b> what it does, in which order, the two known mistakes, and how to run the net. And tell the lead about the two mistakes. “They’ve been wrong for years. Should they be corrected? It’ll change the prices for about 300 customers.” That’s not your decision.</p>` }
});

AW('D0', {
words: [
 ['Live coding, coding interview', 3, '45 minutes, a plain editor, and somebody’s watching.'],
 ['Behavioral interview, STAR', 7, '“Tell me about a time when…” Situation, task, action, result.'],
 ['Project deep dive', 7, 'One project, and they keep asking until you don’t know any more.'],
 ['Thinking out loud', 4, 'They can only judge what they hear.'],
 ['Mock interview', 8, 'With somebody who doesn’t spare you.'],
 ['Rubric, calibration', 6, 'Zero, one or two, and not “quite good”.'],
 ['Skills gap, study plan', 5, 'What was it, exactly?'],
 ['Debugging interview', 2, 'Something’s broken, and they watch you look.']],
real: `<p>How does such a procedure go? It’s different everywhere, so ask the recruiter. But often it’s something like this, over a few weeks:</p>
<table class="tb"><tr><th>Step</th><th>Who</th><th>What it’s about</th></tr>
<tr><td>Call, 20–30 min</td><td>recruiter</td><td>Do you fit roughly? Salary, place, when? <i>You</i> should ask how it goes on.</td></tr>
<tr><td>First technical, 45–60 min</td><td>an engineer</td><td>one problem, in a shared editor; or something to do at home</td></tr>
<tr><td>Main round, several talks</td><td>the team</td><td>code, design, an old project, working together</td></tr>
<tr><td>Decision</td><td>they discuss it among themselves</td><td>each one’s written down what he heard</td></tr>
<tr><td>Offer</td><td>recruiter</td><td>now you negotiate, and not before</td></tr></table>
<p>Look at the second-to-last line. Whoever talked to you writes something down, and the others weren’t there. So give him sentences that he can write down. “He asked first whether the list’s sorted.” “He found the mistake himself when he tried the empty case.” If you’re silent for twenty minutes and then have it right, there’s little on that page.</p>
<p>And for your stories, prepare five and not fifty: something difficult, something that went wrong, somebody with whom you disagreed, something that you’d do differently today, and something for which you took responsibility. Each in two minutes: what was going on, what was <i>your</i> part, what did you decide and why, how did it turn out, with a number if there is one. With those five you can answer most questions of this kind.</p>
<p>And what do you ask at the end? “What does the first month look like?” “What’s the last thing that broke, and what happened then?” “How does something get from an idea to the customer here?” From the second, you’ll learn more than from the whole website.</p>`,
ticket: { title: 'You’ve been turned down for the third time', from: 'From your own inbox', text: '“Thank you for your time. We were impressed by your background, but have decided to move forward with other candidates.” It’s the third one. Each time, you got as far as the technical round. Nobody says what it was.',
 done: ['You know at which point it goes wrong, and not just that it does.', 'You’ve practiced exactly that for two weeks, and can show that it’s better.', 'The next applications are out meanwhile.'],
 answer: `<p><b>That hurts, and it’s normal.</b> Take the evening off. Then look at it like a fault in a program. You’ve got a good clue: your application works, because you’re being invited. The call works as well. It always stops at the same place.</p><p><b>Write down what you remember,</b> right after each interview from now on, within an hour. Which question? Where did I get stuck? What did he ask again? After a few of them, you can see a pattern.</p><p><b>Ask them.</b> “Thank you. I’m working on getting better. Is there one thing that I should practice?” Many won’t answer, and some aren’t allowed to. But if one says, “You were quick to start writing, and then we had to ask about the edge cases,” that’s worth gold.</p><p><b>Then find out which kind it is:</b></p><ul><li>I didn’t know it. Then learn that one subject.</li><li>I knew it, and didn’t find it in time. Then practice recognizing: 20 problems, only say what it is, and don’t write any code.</li><li>I had it, and it was full of mistakes. Then practice trying it out by hand, before you say “done”.</li><li>I had it, and nobody noticed. Then it’s the talking. Record yourself.</li></ul><p><b>Two weeks, half an hour each day, only this.</b> And each Saturday a whole interview with a person, with a clock and the four measures. If you go from 3 points of 8 to 6, you’ll know it, and nobody has to tell you.</p><p><b>And keep on sending applications,</b> a few every week, no matter how the last one went. If there’s only one, everything depends on it. With ten open ones, it’s practice. Put the companies that you want most in the middle and not at the beginning.</p><p><b>It’s also chance.</b> Sometimes there was one place and two good people. You can’t repair that. You can only try more often.</p>` }
});

AW('Z1b', {
words: [
 ['Rate limiter, token bucket, 429', 1, 'So much at once, and so much each second. And then: later, please.'],
 ['Lazy refill', 2, 'Nobody’s filling it. You work it out when somebody asks.'],
 ['Leaderboard, sorted set, rank query', 3, 'What place am I in?'],
 ['Fenwick tree, prefix sum', 4, 'Blocks instead of single counts.'],
 ['Sharding, consistent hashing', 5, 'Nine out of twelve have to move. Or three.'],
 ['Matchmaking, widening window', 6, 'Fair, and soon. Pick the price for waiting.'],
 ['Server authority', 7, '“I’m here, and I have 100 points.”'],
 ['Load shedding', 8, 'Drop what matters least, so that the rest stays.'],
 ['Capacity estimation', 9, 'Ninety-one terabytes, in your head.'],
 ['Design interview', 10, '45 minutes, and the first five only for questions.']],
real: `<p>Limiting is something that every public service needs at some point, and Stripe has described how they do it. They’ve got four kinds, and it’s worth knowing the difference:</p>
<table class="tb"><tr><th>Kind</th><th>For example</th><th>Against</th></tr>
<tr><td>Requests per second</td><td>100 a second for each customer, short bursts allowed</td><td>a script that’s gone wild</td></tr>
<tr><td>At the same time</td><td>20 unfinished for each customer</td><td>expensive requests that pile up</td></tr>
<tr><td>Keeping places free</td><td>a fifth of the machines only for the important ones</td><td>reports that push out payments</td></tr>
<tr><td>Emergency</td><td>drop the least important first: tests, then reading, then writing</td><td>the whole thing falling over</td></tr></table>
<p>The first two look at the customer. The last two look at the state of the whole system. You begin with the first, and it does by far the most work.</p>
<p>What’s easily forgotten is how it’s introduced. First it only writes down whom it <i>would have</i> turned away. Then you look at the list, and maybe there’s a large customer in it, with something quite reasonable. You talk to him, or you change the number. Only then does it get teeth. And there’s a switch with which it can be turned off at night.</p>
<p>And if the limiter itself fails, because Redis is gone? Then let everything through. A limiter that takes down the service is worse than none. I’d make one exception: for logins and for anything that costs you money each time, rather say no.</p>
${c(`HTTP/1.1 429 Too Many Requests
Retry-After: 3
Content-Type: application/problem+json

{"title": "100 requests a second is the limit",
 "detail": "You sent 340. Try again in 3 s."}`)}`,
ticket: { title: 'One customer’s using up everything', from: 'From the night log', text: '“From 1:00 to 3:30, all customers had slow answers. 91 percent of all requests came from a single customer. His nightly export asks for each of his 400,000 orders by itself, as fast as he can. He’s one of our best customers. Should we block him?”',
 done: ['Tonight, his export doesn’t slow anybody down.', 'He still gets his data, and sooner than before.', 'The next one like that can’t do it either.'],
 answer: `<p><b>Don’t block him. He’s not doing anything forbidden.</b> We’ve never said how much is allowed, and there’s no way to get many orders at once. He’s built what was possible. But the others have to be protected tonight.</p><p><b>For tonight:</b> 20 requests at the same time for him, more than that gets a 429 with <code>Retry-After</code>. Does his program know what to do with that? Probably not. If it breaks off, he’s missing his data in the morning. So call him <i>before</i> that: “Your export’s slowing others down at night. We’d like to help you to make it faster.”</p><p><b>What does he really need?</b> “All orders that have changed since yesterday.” That’s 3,000 and not 400,000! Nobody had asked him.</p><p><b>So build him what he needs:</b> <code>GET /orders?changed_since=…&amp;limit=500</code>, with a cursor. Six requests instead of 400,000. His export’s done in seconds. Two days of work, and others will want it, too.</p><p><b>And then the limiter for everybody.</b> A bucket for each customer: 100 a second, up to 300 at once. First for a week in the dark: who’d have been hit? Four customers. One’s him. One’s got a mistake in his program, and he’s glad that you tell him. For two the number’s too low at the start of the month, so their bucket gets larger.</p><p><b>Where does it stand?</b> In front of everything that’s expensive, or else turning somebody away costs as much as answering him. The buckets are in Redis, since there are four machines. The decision’s one small script there, so that two machines can’t both take the last token.</p><p><b>Write it into the documentation:</b> how much, what a 429 means, and an example that waits correctly. And put the remaining number into the header of each answer. People can only keep to a rule that they can see.</p><p><b>To the boss:</b> “He’ll stay. And the night’s quiet again.”</p>` }
});
}
