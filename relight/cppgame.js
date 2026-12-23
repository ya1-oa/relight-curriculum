// Windows Terminal, part two: from a console to a whole game. Cases 43 to 52.
window.CPPWT.push(
{id:43,t:'The frame buffer',story:`The world, the people and the words are all drawn into one picture in memory, and only the finished picture is sent. This case builds that picture, with a depth for each cell that decides who is in front.`,
b:`<p>Case 37 sent whole frames. Here the frame gets a structure of its own.</p>
<h4>Three lists with one index</h4><p>For each cell there is a character, a colour, and a <b>depth</b>: how far away the thing is that was drawn there. Cell (x, y) is at y × cols + x. In a buffer 80 wide, row 2, column 5 is 165.</p>
<p>Three separate lists let a test of the depths read depths only, 16 to a cache line. F1 and case 5 make the same choice for the same reason.</p>
<h4>Who is in front?</h4><p>A wall, a person and the floor may all want the same cell. Let each try, and keep the nearest:</p>
<div class="scroll eq"><span>if z &lt; depth[i]:   depth[i] = z,   letter[i] = c,   colour[i] = k</span></div>
<p>Begin every frame with an infinite depth. Then the first always wins.</p>
<p>Compare with &lt; and not with ≤. If two things have the same depth, the first stays, and the result depends only on the order of drawing, which is the same in each frame. If that order changes, for example because of a sort that isn’t stable, the cell flickers.</p>
<h4>Copying one picture onto another</h4><p>A menu or a small map is easier to draw into a buffer of its own, which is then copied onto the frame. That is called a <b>blit</b>. Two rules: leave out what is beyond the border, and leave out spaces, so that something round doesn’t bring a black rectangle with it.</p>
<p>The same with a strip of text:</p>
<pre>std::string tape(10, '.');
std::string word = "a b";
int at = 8;                                 // runs off the end
for (int i = 0; i &lt; (int)word.size(); i++) {
  int j = at + i;
  if (j &lt; 0 || j &gt;= (int)tape.size()) continue;   // clip
  if (word[i] == ' ') continue;                    // see-through
  tape[j] = word[i];
}
// tape == "........a."</pre>
<h4>To bytes</h4><p><code>toCells</code> turns the colours into bytes. Round, and hold the result between 0 and 255. A brightness of 1.3 is 332, and stored in a byte without the limit it would be 76. After that, <code>paintDiff</code> from case 37 sends what has changed.</p>
<h4>What to write</h4><ol><li>On paper: a buffer of 4 × 3. In (1, 1) draw ’a’ at depth 5, then ’b’ at 7, ’c’ at 5 and ’d’ at 2. What is in the cell after each?</li><li>The five functions.</li><li>In <code>main.cpp</code>, draw into a <code>Buffer</code> and give that to the host.</li></ol>`,
ask:[`When would one list of structures be better than three separate lists?`,`What does the depth cost in memory and time, and which work does it save?`,`Two things have the same depth. What decides which one is seen, and how can that change from frame to frame?`],src:['nystrom','sanglard']},
{id:44,t:'Colour on a terminal',story:`Terminals understand colours in four different ways, or none. This case converts the renderer’s colours for each, and finds the nearest one where only a few exist.`,
b:`<p>The renderer calculates with three floats. Only the last step decides how a colour is sent.</p>
<div class="scroll"><table class="tb"><thead><tr><th>Mode</th><th>Code</th><th>What is seen</th></tr></thead><tbody><tr><td>none</td><td>–</td><td>characters only, as in case 2</td></tr><tr><td>grey</td><td><code>ESC[38;2;v;v;vm</code></td><td>brightness</td></tr><tr><td>16</td><td><code>ESC[30m</code> to <code>37m</code>, <code>90m</code> to <code>97m</code></td><td>the user’s own colours</td></tr><tr><td>256</td><td><code>ESC[38;5;nm</code></td><td>a fixed cube of 216 and 24 greys</td></tr><tr><td>full</td><td><code>ESC[38;2;r;g;bm</code></td><td>what you computed</td></tr></tbody></table></div>
<h4>Grey</h4><p>The average of r, g and b isn’t what the eye sees, since green looks much brighter than blue. Case 30 has the weights: 0.2126, 0.7152 and 0.0722. Pure green becomes 182 of 255 and pure blue 18. The average would make both 85.</p>
<h4>Sixteen colours</h4><p>Code 31 means "red, as it is set in this terminal". In Windows Terminal’s standard scheme it is (197, 15, 31), and in another scheme something else. So choose the nearest of the 16 by the squared distance</p>
<div class="scroll eq"><span>(r − R)² + (g − G)² + (b − B)²</span></div>
<p>with values from 0 to 255. The codes 30 to 37 are the colours 0 to 7, and 90 to 97 are 8 to 15.</p>
<p><i>A trap on Windows.</i> To begin the search with a large number, <code>1L &lt;&lt; 40</code> works on Linux, where <code>long</code> has 64 bits. On Windows it has 32, and the shift is undefined. Use <code>std::int64_t</code>, or begin with the distance to the first colour.</p>
<p>Few colours aren’t only a limitation. Somebody who has set colours that they can see well keeps them in this mode.</p>
<h4>256 colours</h4><p>The numbers 16 to 231 are a cube with six steps in each direction: 0, 95, 135, 175, 215, 255. The first step is much larger than the others.</p>
<div class="scroll eq"><span>number = 16 + 36 × red step + 6 × green step + blue step</span></div>
<p>Full red is 16 + 36 × 5 = 196. The numbers 232 to 255 are greys from 8 to 238 in steps of 10. A grey of 128 is number 244 exactly, while the nearest in the cube has 135. So find the nearest in the cube and the nearest grey, and take the better one. Without the greys, fog would show six bands.</p>
<h4>Which mode?</h4><p>The name of a terminal doesn’t tell you. Some set the variable <code>COLORTERM</code>. Give the player a setting, and make sure that the game can be played in all five modes. The characters carry the shape, so it should be.</p>
<h4>What to write</h4><ol><li>On paper: the number for (255, 128, 0). Is 128 nearer to 95 or to 135?</li><li>The four functions.</li><li>A key that goes through the modes, and a look at the same scene in each.</li></ol>`,
ask:[`What does the 16-colour mode leave to the player that full colour takes away?`,`Calculate the grey of pure green and of pure blue in both ways. Which one agrees with what you see?`,`Which colours does the cube of 256 represent badly? Find the largest gap.`],src:['ansiw','schemes','vt']},
{id:45,t:'The player camera',story:`The player’s camera has a place, a direction and an angle of view. This case turns held keys into its movement, at the same speed for every frame rate.`,
b:`<p>Divide the task: first what the player <i>wants</i>, and then what the camera <i>does</i>.</p>
<h4>From keys to wishes</h4><p><code>padFrom</code> turns the keys that are held into a <code>Pad</code>: forward, back, turn left and so on. Everything after it knows only the <code>Pad</code>. Other keys, a controller or a recording then change one function.</p>
<p>W, A, S and D move, Q and E or the arrows turn, the arrows up and down tilt, Shift runs.</p>
<h4>Turning</h4><p>A key held for a second should turn by the same angle at 30 and at 144 frames:</p>
<div class="scroll eq"><span>yaw = yaw + (right − left) × rate × Δt</span></div>
<p>At 2.5 radians a second a full turn takes 2π/2.5 = 2.5 s.</p>
<p>Limit the pitch, here to ±1.4 radians, about 80°. At 90° forward points straight up, and <code>up × forward</code> in case 3 is the zero vector.</p>
<h4>Moving</h4><p>Use case 13’s <code>walk</code>. It makes diagonals no faster and limits a long frame. The movement follows the yaw only. Otherwise somebody who looks at the floor would walk into it.</p>
<h4>The angle of view</h4><p>Players think in degrees and the camera in zoom. The upper edge is seen at the angle whose tangent is 1/zoom, and that is half of the view:</p>
<div class="scroll eq"><span>zoom = 1 / tan(view / 2)</span></div>
<p>90° gives 1, and 60° gives 1.73. The angle set is the vertical one. A wide window shows more at the sides.</p>
<h4>The movement of the head</h4><p>Raise the eye a little between two steps: amount × sin²(π × distance/stride). It is 0 at every whole stride. As in case 22, it depends on distance and not on time. Keep it near 3 cm, and let players switch it off, since it makes some people feel sick.</p>
<h4>The mouse</h4><p>A terminal reports the mouse in whole cells, and only inside its window. So looking round with the mouse is coarse and ends at the border. Most games in a terminal turn with keys.</p>
<h4>What to write</h4><ol><li>On paper: yaw 0, E and W held for 0.2 s, at 3 m/s and 2.5 radians a second. Where are you, and in which direction do you look?</li><li>The four functions.</li><li>Walk round the ball in your scene.</li></ol>`,
ask:[`Which parts of the program change if you add a controller? And if you play back a recording?`,`What happens to the three axes when the pitch reaches 90°?`,`What do you have to record so that a game runs again exactly, and what may the program not ask?`],src:['nystrom','fiedler']},
{id:46,t:'Maps',story:`A place is written as text, with one character for each square and a list that says what the characters mean. This case reads it, and says exactly where a mistake is.`,
b:`<p>Case 18 made boxes from such a map. Here the grid itself is kept. Then "what is at (x, z)?" takes one multiplication and one addition, however large the world is.</p>
<h4>The map and its key</h4><pre>################
#.....#........#
#.*...#...K....#
#.....###.###..#
################</pre>
<p>The key says that <code>#</code> is solid and 1 m high, <code>.</code> is floor, and <code>*</code> is floor that gives light. Letters for <b>things</b>, here K for the keeper, are noted with their place and replaced by floor.</p>
<h4>The first line is the farthest</h4><p>The last line is z = 0. Line r, counted from 0, is z = h − 1 − r. Without this the world is a mirror image of the drawing.</p>
<h4>Mistakes in the file</h4><p>A file is input, and input can be wrong. Say where: <i>line 4, column 9: unknown ’?’</i>. Test three things:</p>
<ol><li>All lines have the same length.</li><li>Every character is in the key.</li><li>The border is closed: every square on it is solid.</li></ol>
<p>The third is what case 47 relies on. A ray that leaves the map would meet nothing. Tested once when loading, it needn’t be tested for every ray.</p>
<p>Files from Windows end their lines with <code>\\r\\n</code>. Remove the <code>\\r</code>, or every line is one too long. Ignore empty lines at the end.</p>
<h4>What a square knows</h4><p>A <code>Tile</code> contains what the parts of the game need: solid or not, height, colour, light. A sound for steps or the name of a picture can be added later, without a change to the program that reads the map.</p>
<h4>What to write</h4><ol><li>Your station on squared paper. 16 by 10 is enough.</li><li><code>parseMap</code> and <code>tileAt</code>. Then a map with each of the three mistakes, and a look at the messages.</li><li>The map written out again as text, compared with the file.</li></ol>`,
ask:[`What does the drawing code no longer have to test, if the map was tested when it was loaded?`,`Compare "invalid map" with a message that gives line and column. What does each cost the person who has to repair it?`,`Somebody wants rooms with two floors. Which parts of the map, the walking and the drawing have to change?`],src:['nystrom','wolfbook']},
{id:47,t:'The grid raycaster',story:`One ray for each <i>column</i> of the screen walks through the grid until it meets a wall, and the wall’s height follows from the distance. Wolfenstein 3D (1992) drew its walls like that. This case builds it.`,
b:`<p>A screen of 120 columns needs 120 rays. Case 4 needs one for every cell, 40 times as many on a screen with 40 rows.</p>
<h4>From line to line</h4><p>The ray starts at (oₓ, o<sub>z</sub>) in the direction (dₓ, d<sub>z</sub>). From one vertical line of the grid to the next, t grows by 1/|dₓ|, and from one horizontal line to the next by 1/|d<sub>z</sub>|. Keep two numbers: t at the next vertical line and t at the next horizontal one. In each step take the smaller, enter that square, and add its distance. The method is called <b>DDA</b>.</p>
<p><i>Example.</i> Start (1.5, 1.2), direction (1, 0.5). The distances are 1 and 2. The first vertical line x = 2 is reached at t = 0.5, the first horizontal line z = 2 at 0.8/0.5 = 1.6.</p>
<div class="scroll"><table class="tb"><thead><tr><th>Compare</th><th>Step</th><th>New square</th><th>Next</th></tr></thead><tbody><tr><td>0.5 &lt; 1.6</td><td>along x</td><td>(2, 1)</td><td>1.5 and 1.6</td></tr><tr><td>1.5 &lt; 1.6</td><td>along x</td><td>(3, 1)</td><td>2.5 and 1.6</td></tr><tr><td>1.6 &lt; 2.5</td><td>along z</td><td>(3, 2)</td><td>2.5 and 3.6</td></tr></tbody></table></div>
<p>The kind of line crossed last tells which face was hit. Draw the two kinds a little differently, and corners can be seen.</p>
<h4>Why the walls stay straight</h4><p>If you use the distance along the slanted ray, straight walls appear curved. Don’t make the direction’s length 1. Take</p>
<div class="scroll eq"><span>direction = forward + right × screen x / zoom</span></div>
<p>Its part along forward is 1, so t is the distance <i>straight ahead</i>, the depth of case 8. The size on a flat screen depends on that depth.</p>
<h4>How tall?</h4><p>A wall from the floor to the height H, seen from the height e at the depth t, reaches on the screen from (H − e) × zoom/t down to −e × zoom/t. Case 1 backwards gives the rows: row = (1 − y) × rows/2 − 0.5. A cell belongs to the wall if its <i>centre</i> does, so round inwards. Then limit to the screen.</p>
<p>For a picture on the wall, u is the part after the point of z for a face crossed along x, and of x for the other.</p>
<h4>Where it goes wrong</h4><ul><li>A direction that is exactly 0 divides by zero. Use an infinite distance, and that line is never chosen.</li><li>A start inside a wall is a hit at 0.</li><li>Limit the number of steps, in case a map isn’t closed.</li></ul>
<h4>What to write</h4><ol><li>The example on squared paper, continued by one step, with a wall in (3, 2).</li><li><code>castGrid</code>, tested first with straight directions.</li><li>Your map: for each column a ray, and then the wall’s cells with characters by brightness.</li></ol>`,
ask:[`Count the steps of a ray through a grid and of a march through the same room.`,`Prove that t is the depth, and not the distance, if the direction isn’t made unit length.`,`Which rooms can’t be described by such a grid? What did Doom do differently?`],src:['lode','wolfbook','rblines']},
{id:48,t:'Lighting a grid',story:`A grid makes several kinds of light cheap. This case writes four of them, and compares what they cost and how they look.`,
b:`<h4>By distance only</h4><p>No lamps: walls get darker with distance, as in case 17, and the two kinds of faces differ a little. Wolfenstein 3D did little more than the second.</p>
<h4>Light that spreads</h4><p>Some squares give light. It passes to the four neighbours, loses a fixed amount in each step, and stops at walls. That is F4’s breadth-first search. It goes round corners, and gets weaker there because the way is longer.</p>
<p>Each square keeps the largest value that has reached it. Pass it on only if it <i>rose</i>. The values can rise only finitely often, so the process ends, and several lamps don’t disturb each other.</p>
<h4>Lamps with a line of sight</h4><p>A lamp lights a square according to case 6’s formula, if nothing solid lies on the line between the two. <b>Bresenham’s algorithm</b> gives the squares of that line with integers only. The shadows have sharp edges, which spreading light can’t produce.</p>
<h4>Computed in advance</h4><p>What never moves needs to be computed only once. Store a number for each square, and look it up. That is a <b>light map</b>. Lamps that move are added in each frame.</p>
<h4>What the player can see</h4><p>A line of sight also answers another question: which squares may be shown at all? Games in the tradition of Rogue hide the others. RogueBasin and Red Blob Games compare the methods.</p>
<div class="scroll"><table class="tb"><thead><tr><th>Method</th><th>Shadows</th><th>Round corners</th><th>Cost</th></tr></thead><tbody><tr><td>by distance</td><td>none</td><td>–</td><td>almost nothing</td></tr><tr><td>spreading</td><td>soft</td><td>yes</td><td>once for each change</td></tr><tr><td>lamps with sight</td><td>sharp</td><td>no</td><td>lamps × squares</td></tr><tr><td>in advance</td><td>any</td><td>any</td><td>once, then a look-up</td></tr></tbody></table></div>
<h4>What to write</h4><ol><li>On squared paper: a lamp of 1.0 in a corridor with a corner, losing 0.1 a step.</li><li>The four functions.</li><li>A key that changes the method. Walk through the same corridor with each, and write down what is different.</li></ol>`,
ask:[`Compare the way light takes in each method. Why does only one of them go round a corner?`,`Which changes in the world does light computed in advance rule out?`,`The spreading never ends. Which condition is missing?`],src:['rblines','rbvis','roguefov']},
{id:49,t:'Floors, ceilings and sprites',story:`Floor, ceiling and people are added to the walls. This case finds the place on the floor for each cell below the horizon, and the rectangle of cells for each person.`,
b:`<h4>The floor</h4><p>With a pitch of 0, the ray of a cell is forward + right × sₓ/zoom + up × s<sub>y</sub>/zoom. From the eye’s height e it reaches the floor where e + t × s<sub>y</sub>/zoom = 0:</p>
<div class="scroll eq"><span>t = −e × zoom / s<sub>y</sub>,   for s<sub>y</sub> &lt; 0</span></div>
<p>For s<sub>y</sub> ≥ 0 the ray never meets it. The place is eye + t × (forward + right × sₓ/zoom). Look up the light of that square, and draw a line where the place is close to a whole number. For the ceiling, use its height above the eye.</p>
<p>Looking up and down can be imitated by moving the horizon. That is called <b>y-shearing</b>. Duke Nukem 3D used it. For large angles upright lines should lean, and here they don’t.</p>
<h4>People</h4><p>Project the feet as in case 8. The size on the screen is size × zoom/depth. That gives a rectangle of columns and rows, rounded inwards and limited to the screen. For somebody behind you there is none.</p>
<p>The columns are case 1 backwards, with the aspect: column = (x/aspect + 1) × cols/2 − 0.5.</p>
<h4>In front and behind</h4><p>Draw every cell of a person with the person’s depth. Case 43’s comparison then hides whatever is behind a pillar.</p>
<p>Sort from far to near all the same, if edges may be half transparent as in case 23. They are mixed with what is already there. The squared distance is enough for sorting. Use a stable sort, so that two people at the same distance don’t change places.</p>
<h4>What to write</h4><ol><li>On paper: the eye at 1.5 m, zoom 1. Where does a cell with s<sub>y</sub> = −0.5 meet the floor?</li><li>The three functions.</li><li>Your dark figures from case 30 on a lit floor.</li></ol>`,
ask:[`When is the depth of each cell enough, and when must the people be sorted as well?`,`What does y-shearing leave out, and at which angle do you notice?`,`How many cells does the floor cover on your screen, and what does each cost compared with a cell of a wall?`],src:['lode2','lode3']},
{id:50,t:'Collision on a grid',story:`The player slides along walls, stops in corners, and never passes through anything, even in a slow frame. This case does that with one test for each axis.`,
b:`<p>The player is a circle of radius r, and a wall a square. They overlap if the point of the square that is nearest to the centre is closer than r. That point is the centre <i>limited</i> to the square: x to between x₀ and x₀ + 1, and z in the same way. It is the box distance from case 4.</p>
<h4>One axis at a time</h4><p>Take the x part of the step. If the player would overlap a wall there, leave it out. Then do the same with the z part. Walk against a wall at an angle, and x is refused while z still happens: you slide. No normals are needed.</p>
<p>At a corner the result depends a little on which axis comes first. Case 13’s method with normals doesn’t have that fault.</p>
<h4>Long steps</h4><p>A step longer than a wall is thick can end behind it. Divide long steps into parts of at most half the radius, and test each.</p>
<h4>Doors</h4><p>A door is a square that stops being solid. If it opens gradually, let the drawing and the walking use the same number.</p>
<h4>What to write</h4><ol><li>On paper: radius 0.25, at (3.5, 1.5), a step of (0, 3) towards a wall that begins at z = 2. Where do you stop?</li><li><code>moveInGrid</code>.</li><li>Put it between the camera and the screen: the camera says where it wants to go, and the map decides.</li></ol>`,
ask:[`Give a place at a corner where "x first" and "z first" end differently.`,`Which speed at 30 frames a second passes through a wall of one square without divided steps?`,`How would you build a door that opens slowly, and what happens to a player standing in it?`],src:['lode','nystrom']},
{id:51,t:'HUD and menus',story:`Words belong on top of the world, wherever its walls are. This case draws text, boxes and menus, and arranges the screens of the game in a stack.`,
b:`<p>A prompt or a dialogue must never disappear behind a wall. So text sets the depth of its cells to −∞, and nothing drawn later is nearer.</p>
<h4>Text and boxes</h4><p>Text is cut at every border, also on the left, so that it can slide in from outside. A box has <code>+</code> at its corners, <code>|</code> at the sides, and <code>-</code> above and below. Its inside is filled with spaces, so that text in it can be read before a busy scene.</p>
<h4>Menus</h4><p>Below the last entry comes the first. In C++ −1 % n is −1. So add n first: (i − 1 + n) % n.</p>
<h4>A stack of screens</h4><p>Title, game, pause and dialogue are screens on a <b>stack</b>. Only the topmost receives keys. Drawing begins at the bottom, so a pause menu lies over the game, which stands still. Opening pushes a screen, and closing pops it. Robert Nystrom’s chapter "State" describes this.</p>
<p>The game screen keeps the modes from case 31 inside itself.</p>
<h4>Words that can be read</h4><ul><li>Use the same colour for text everywhere.</li><li>Put a box or a row of spaces behind it.</li><li>Leave one cell free between text and border.</li><li>Test at 80 × 24, a common size.</li></ul>
<h4>What to write</h4><ol><li>The three functions.</li><li>A title, the game and a pause screen, as a stack.</li><li>"Press E" from case 31, in a box over the world.</li></ol>`,
ask:[`Text could also be drawn last. In which order of drawing does the depth of −∞ still help?`,`Which screens of the stack receive keys, which are drawn, and which are allowed to move?`,`What would you change for players who need larger text? What can the terminal do by itself?`],src:['nystromstate','nystrom']},
{id:52,t:'The whole game',story:`The parts from cases 36 to 51 are joined into one loop. This case fixes their order, and shows with a hash that a change hasn’t altered the game.`,
b:`<p>One frame, in order:</p>
<div class="scroll"><table class="tb"><thead><tr><th>Step</th><th>What</th><th>Cases</th></tr></thead><tbody><tr><td>1</td><td>read all waiting events</td><td>38</td></tr><tr><td>2</td><td>ask the clock how many steps are due</td><td>39</td></tr><tr><td>3</td><td>for each step: keys to wishes, wishes to the camera, the camera through the map</td><td>45, 50</td></tr><tr><td>4</td><td>people, doors, whatever reacts</td><td>19, 31</td></tr><tr><td>5</td><td>light: once in advance, spread after a change, lamps in each frame</td><td>48</td></tr><tr><td>6</td><td>empty the buffer; walls, floor, people</td><td>43, 47, 49</td></tr><tr><td>7</td><td>words</td><td>51</td></tr><tr><td>8</td><td>colours, changes, one write</td><td>44, 37</td></tr><tr><td>9</td><td>sounds of this frame</td><td>41</td></tr></tbody></table></div>
<p>Step 6 can be divided among threads by rows (case 40). Step 3 can’t, because each step of the world depends on the one before.</p>
<h4>The same game as before?</h4><p>A <b>hash</b> turns a frame into one number of 64 bits. The same frame always gives the same number. Record the keys of a session with their steps, play them back in equal steps of time, and take the hash of frame 600. If it differs after a change to the program, the game has changed. Store the number as a test.</p>
<p>FNV-1a is simple: begin with a fixed number, and for each byte XOR it in and multiply by a fixed prime. Two different frames may have the same hash, but by accident that is very unlikely. It gives no protection against somebody who wants to deceive you.</p>
<h4>What to write</h4><ol><li>The table above from memory, on paper.</li><li><code>frameHash</code>.</li><li>One station: a map, two lamps, the keeper, a poster that can be used, and a door. Record 30 seconds and keep the hash.</li><li>Then delete <code>host/</code>.</li></ol>`,
ask:[`Go through one frame of your program in order, with the time that each step takes on your computer.`,`How do you show that tidying up the program hasn’t changed the game? What does the hash not show?`,`Which step would you move to another thread first? Which data would both threads need?`],src:['nystrom','fiedler','fnv']}
);
Object.assign(window.CPPSRC['Terminal and Windows'],{schemes:['Microsoft: Windows Terminal colour schemes','https://learn.microsoft.com/en-us/windows/terminal/customize-settings/color-schemes','How players change the 16 colours, and Campbell’s values.'],ansiw:['Wikipedia: ANSI escape code, colours','https://en.wikipedia.org/wiki/ANSI_escape_code#Colors','The 16, 256 and true colour codes, with the 256 cube laid out.']});
window.CPPSRC['A game in a grid']={
lode:['Lode Vandevenne: Raycasting','https://lodev.org/cgtutor/raycasting.html','DDA walls, no fisheye, step by step. The tutorial behind thousands of first engines.'],
lode2:['Lode Vandevenne: Floor and ceiling casting','https://lodev.org/cgtutor/raycasting2.html','The floor, row by row.'],
lode3:['Lode Vandevenne: Sprites','https://lodev.org/cgtutor/raycasting3.html','Sprites with a depth buffer.'],
wolfbook:['Fabien Sanglard: Game Engine Black Book, Wolfenstein 3D','https://fabiensanglard.net/gebbwolf3d/','How it really ran on a 1992 PC. Free PDF.'],
rblines:['Red Blob Games: Line drawing on a grid','https://www.redblobgames.com/grids/line-drawing/','Lines between tiles, interactive.'],
rbvis:['Red Blob Games: 2D visibility','https://www.redblobgames.com/articles/visibility/','What a light or a player can see, with pictures you drag.'],
roguefov:['RogueBasin: Field of vision','https://www.roguebasin.com/index.php/Field_of_Vision','Every field-of-view method roguelikes use, compared.'],
nystromstate:['Robert Nystrom: State','https://gameprogrammingpatterns.com/state.html','State machines and the pushdown stack for screens.'],
fnv:['Wikipedia: Fowler–Noll–Vo hash','https://en.wikipedia.org/wiki/Fowler%E2%80%93Noll%E2%80%93Vo_hash_function','The two constants, and why it works.']};
