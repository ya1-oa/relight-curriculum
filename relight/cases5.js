// Cases 30 to 35: making TRIPLE BLACK itself. Shadow people, pressing E, posters, WILTED, resolution as a style, and recorded sound.
window.CASES.push(...(()=>{
const eq=(...a)=>`<div class="scroll eq">${a.map(x=>x[0]==='<'?x:`<span>${x}</span>`).join('')}</div>`;
const src=(f,l)=>`<a href="https://github.com/ya1-oa/ya1-oa.github.io/blob/main/${f}${l?'#L'+l:''}">${f}${l?', line '+l:''}</a>`;
return [
{id:30,t:'Shadow people',needs:[],story:`The figures on the platforms are nearly black, with a thin line round them. It works, though nobody planned it. This case finds the conditions under which a dark figure can be read, adds light from behind, and finds outlines by comparing depths. The parts are Eberly’s light directions (p. 96) and Gregory’s G-buffer (11.3.4).`,
q:`Why can the dark figures be read so well, and what must stay true for that?`,
body:`<h3>30.1 Where the black comes from</h3><p>Three things in the site’s code produce it:</p>
<ul><li>The coats are dark: <code>#2b2622</code> reflects 2.0% of the light and <code>#1f1d1b</code> 1.2%, by the formula below.</li><li>The card’s normal is horizontal, and most lamps hang overhead, so N · L is small.</li><li><code>draw()</code> in <code>js/tb/engine3d.mjs</code> puts a line character where the neighbouring cell belongs to another object and this one is at least 3% nearer.</li></ul>
<h3>30.2 Dark in front of light</h3><p>A figure is recognised by its outline: hair, coat, posture. For that, the <i>background</i> must be brighter. So the work lies in what stands behind the people: lamps, lit tiles, posters.</p>
<p>How bright a colour looks is measured by its <b>relative luminance</b>:</p>
<div class="scroll eq"><span>Y = 0.2126 r + 0.7152 g + 0.0722 b</span></div>
<p>for r, g, b proportional to light, which means before case 11’s gamma. The web’s accessibility guidelines (WCAG 2) define a <b>contrast ratio</b> from it:</p>
<div class="scroll eq"><span>(lighter + 0.05) / (darker + 0.05)</span></div>
<p>It goes from 1 to 21. The guidelines ask for 4.5 for normal text and 3 for large text and graphics. Take 3 for the figures.</p>
<p><i>Numbers.</i> A coat at 0.02 before a wall at 0.18: 0.23/0.07 = 3.3, good. Before a wall at 0.03: 0.08/0.07 = 1.14, and the figure is gone. The coat hasn’t changed. To reach 3, the wall needs 3 × 0.07 − 0.05 = 0.16.</p>
<h3>30.3 A lamp from behind</h3><p>Where the wall can’t be lit, light the figure’s <i>edge</i>. A lamp behind it catches the surface just where it turns away from you:</p>
<div class="scroll eq"><span>rim = (1 − max(0, N · V))<sup>power</sup> × max(0, −V · L)</span></div>
<p>V points from the surface to the eye and L to the lamp. The first factor is 0 where the surface faces you and 1 at the edge. The second is 0 if the lamp is on your side and 1 if it is directly behind. Photographers place a lamp there for the same purpose. It isn’t a law of reflection, only a formula with the right behaviour at the ends.</p>
<h3>30.4 Where a line belongs</h3><p>A cell gets an edge towards a neighbour if they belong to different objects <i>and</i> this cell is nearer. Without the second condition both sides would draw the line, and it would be two cells thick.</p>
<p>"Nearer" is compared as a share: depth &lt; neighbour’s depth × (1 − 0.03). At 2 m that is 6 cm, and at 20 m 60 cm. With a fixed 10 cm, folds in a coat close to you would get lines, if they counted as objects. And two people far away, one a little behind the other, would be separated by rounding.</p>
<p>The answer for four neighbours fits into four bits: 1 left, 2 right, 4 above, 8 below. A cell with edges to the left and above has 1 + 4 = 5. The character is then a lookup in a table of 16. With / and \\ at the corners, the outline follows the shape better than with + alone. A cell with left and above open is the upper left corner of the figure, and there the outline runs like /.</p>
<h3>30.5 A body in the same style</h3><p>Open <b>People</b> and choose <b>Shadow</b>. It is a skinned body filled with black, and outlined by the same rule. Compared with a card, its shape is right from every side, an arm in front of the coat gets its own line, and it casts a shadow. A more detailed model doesn’t have to <i>show</i> more.</p>
<h3>30.6 Doing it on the site</h3><ol><li>In <code>js/tb/places.mjs</code>, <code>walkers()</code> (line 185) sets the coats. Keep their luminance under 0.03. One of the four, <code>#3a2f26</code>, is the lightest: compute it.</li><li>Put light behind the place where people walk: lamps close to the wall, or posters with <code>emit</code>.</li><li>In <code>js/tb/engine3d.mjs</code>, <code>draw()</code> (line 274) chooses the outline characters. Try the table there first.</li><li>Measure the contrast at five places on each platform, and note where it is under 3.</li></ol>`,
ex:`// A different problem: draw fences between plots that have different owners.
const plots = ['AAB',
               'ACB'];
const fences = [];
plots.forEach((row, r) => [...row].forEach((who, c) => {
  let bits = 0;
  if (c + 1 < row.length && row[c + 1] !== who) bits |= 1;          // fence on the right
  if (r + 1 < plots.length && plots[r + 1][c] !== who) bits |= 2;   // fence below
  fences.push(bits);
}));
fences;   // [0, 3, 0, 1, 1, 0]`,
contract:`<ul><li><code>edges(ids, depth, w, h, share)</code> returns a <code>Uint8Array</code> of bits: 1 left, 2 right, 4 above, 8 below. Set a bit when that neighbour has a different id and your depth is less than its depth × (1 − share). Off the screen there’s no edge.</li><li><code>edgeLetter(bits)</code>: <code>' '</code> for none. Only sideways: <code>|</code>. Only above: <code>-</code>. Only below: <code>_</code>. Above and below: <code>=</code>. For one side with one of above or below: left and above <code>/</code>, right and below <code>/</code>, right and above <code>\\</code>, left and below <code>\\</code>. Anything else: <code>+</code>.</li><li><code>luminance(rgb)</code>, for real light from 0 to 1.</li><li><code>contrast(a, b)</code>: two luminances, in either order.</li><li><code>rimLight(n, toEye, toLamp, power)</code>: unit arrows.</li></ul>`,
stub:`function edges(ids, depth, w, h, share) {
  return new Uint8Array(w * h);
}

function edgeLetter(bits) {
  return ' ';
}

function luminance(rgb) {
  return 0;
}

function contrast(a, b) {
  return 1;
}

function rimLight(n, toEye, toLamp, power) {
  return 0;
}
`,
trace:[['Contrast of luminance 0.45 against 0.05 =',()=>contrast(.45,.05)],['You are at 4 m, the wall at 4.1 m, share 0.03. Is there an edge? (1 yes, 0 no)',()=>0],['An edge on the left and below. The bits add to',()=>9],['The darkest wall that gives contrast 3 against a figure of 0.02 has luminance',()=>.16]],
tests:[['Edges belong to whoever is in front, once',()=>{const i=[1,1,2,2],d=[5,5,2,2],e=edges(i,d,4,1,.03);return e instanceof Uint8Array&&_same(Array.from(e),[0,0,1,0])}],
['All four sides have their own bit',()=>{const i=Array(9).fill(0),d=Array(9).fill(9);i[4]=7;d[4]=3;const e=edges(i,d,3,3,.03);return e[4]===15&&e[1]===0&&e[3]===0}],
['A near tie draws nothing, and the test is a share of distance',()=>edges([1,2],[4,4.1],2,1,.03)[0]===0&&edges([1,2],[4,4.3],2,1,.03)[0]===2&&edges([1,2],[40,40.3],2,1,.03)[0]===0],
['Endless depth behind counts, and the same id never does',()=>edges([1,0],[4,Infinity],2,1,.03)[0]===2&&edges([1,1],[1,9],2,1,.03)[0]===0],
['Each kind of edge gets its letter',()=>[0,1,2,3,4,8,12,5,10,6,9,7,15].map(edgeLetter).join('')===' |||-_=//\\\\++'],
['Brightness and contrast match the standard',()=>_near(luminance([1,1,1]),1)&&_near(luminance([0,1,0]),.7152)&&_near(contrast(1,0),21)&&_near(contrast(0,1),21)&&_near(contrast(.3,.3),1)],
['Rim light needs a lamp behind and an edge-on surface',()=>rimLight([1,0,0],[0,0,-1],[0,0,1],2)===1&&rimLight([0,0,-1],[0,0,-1],[0,0,1],2)===0&&rimLight([1,0,0],[0,0,-1],[0,0,-1],2)===0&&_near(rimLight([.8,0,-.6],[0,0,-1],[0,0,1],2),.16)]],
clues:[`Two conditions make an edge. Write each as a question about the two cells.`,`First the cases with one side only. What remains are the corners.`,`Draw a head, the eye in front and a lamp behind it. Which way do V and L point from the surface?`],
ask:[`A figure disappears before a dark tunnel. Name two repairs that don’t touch the figure.`,`Why is the depth compared as a share? Find a scene in which the share fails too.`,`What do you gain from a body with volume if you fill it with black anyway?`,`How would you find outlines from depths and normals, without knowing which object a cell belongs to?`],
reads:[['p',96],['s','11.3.4'],['s','11.1.3.3']],also:`Relative luminance and the contrast ratio are defined in WCAG 2, published by the W3C.`,
show:()=>{const C=76,R=28,ids=[],dep=[],base=[];for(let r=0;r<R;r++)for(let c=0;c<C;c++){const x=(c-C/2)*.6,y=r;let id=0,d=9;const wall=.12+.8*Math.exp(-(((x-2)/13)**2))*(((r%4===0)||((c+(r>>2)%2*4)%8===0))?.55:1);[[-13,1.05],[-3,1],[8,.9]].forEach(([X,k],i)=>{const u=(x-X)/k,v=(y-3)/k/1.0;const st=[2.2,-1.6,2.6][i];if(Math.hypot(u*1.1,v-2.2)<2.4-(i===1?.5:0)||(v>4.2&&v<15&&Math.abs(u)<2.2+(v-4)*.13)||(v>=14.5&&v<23&&(Math.abs(u-st*(v-14)/9-.6)<.75||Math.abs(u+st*(v-14)/9+.6)<.75)))if(4+i<d){id=i+1;d=4+i}});ids.push(id);dep.push(d);base.push(id?0:r>25?.3:wall)}const e=edges(ids,dep,C,R,.03),col=[];let s='';for(let k=0;k<C*R;k++){const L=ids[k]?edgeLetter(e[k]):RAMP[Math.round(base[k]*9)];s+=L;const v=ids[k]?1:.35+.6*base[k];col.push(v,v*(ids[k]?.82:.66),v*(ids[k]?.55:.36))}return{cols:C,rows:R,chars:s,colors:col}},showNote:'Three shadows on a lit wall. The figures contain no letters at all, only your outline. Where the wall goes dark, see how much weaker they get.'},

{id:31,t:'Interaction: press E',needs:[],story:`A player looks at a thing, is told what it does, and presses a key. This case finds what is meant, moves the camera to it, and decides what each key means at each moment. The site does this in <code>js/tb/app.mjs</code>. Gregory covers keys in 9.5.4 and 9.5.8, and ray casts in 13.3.7.1.`,
q:`How does the program know what is meant, and what a key does at this moment?`,
body:`<h3>31.1 What the site does now</h3><ol><li><code>probe()</code> asks the engine what lies at one place: the middle of the view, 52% of the way down. <code>E.pick(x, y)</code> sends one ray and returns what it hit.</li><li><code>resolve()</code> decides whether that is usable. A person is. A box with an <code>act</code> is. A wall with a list of <code>spots</code> gives the nearest spot within one metre.</li><li>Things count up to 4.2 m away and people up to 5 m.</li><li>The prompt shows the key, or TAP on a touch screen, and a name.</li><li><code>use(target)</code> passes on what was chosen, and <code>act()</code> reads its type: <code>obj</code> opens a board, <code>enter</code> a venue, <code>travel</code> the map.</li></ol>
<h3>31.2 Making a thing usable</h3><p>A box needs two more fields:</p>
<pre>box(W, [x0, y0, z0], [x1, y1, z1], material,
    { act: { type: 'obj', id: 'slate' }, label: 'ON THE SLATE' });</pre>
<p>The id must exist in <code>OBJECTS</code>, in <code>data/tb-world.mjs</code>. For a person, add an entry to the place’s <code>people</code> there, and stand them in the room with <code>npc()</code>. What a thing <i>does</i> is data, as in case 18. Nothing in the engine changes.</p>
<p>A spot on a wall is given as (u, v), but nearness must be measured in metres: distance² = ((u₁ − u₂) × width)² + ((v₁ − v₂) × height)². On a wall 8 m by 2 m, a difference of 0.1 is 0.8 m across and 0.2 m down.</p>
<h3>31.3 One ray or a cone</h3><p>A single ray through the centre is exact, and misses a small object by a centimetre. Case 13’s cone forgives that, and can choose something behind a wall. Combine them: take what the ray hits. If that isn’t usable, look in a narrow cone, and check with a second ray that nothing is in between.</p>
<h3>31.4 What do the keys mean now?</h3><p>While a board is open, W must not walk. During a ride nothing should respond. So the program is always in exactly one <b>mode</b>, and each event is looked up in P4’s table:</p>
<div class="scroll"><table class="tb"><thead><tr><th>Mode</th><th>useBoard</th><th>usePerson</th><th>back, move</th><th>cutStart</th><th>cutEnd</th></tr></thead><tbody><tr><td>walk</td><td>focus</td><td>talk</td><td>walk</td><td>cut</td><td>walk</td></tr><tr><td>focus</td><td>focus</td><td>focus</td><td>walk</td><td>cut</td><td>focus</td></tr><tr><td>talk</td><td>talk</td><td>talk</td><td>walk</td><td>cut</td><td>talk</td></tr><tr><td>cut</td><td>cut</td><td>cut</td><td>cut</td><td>cut</td><td>walk</td></tr></tbody></table></div>
<p>With four true-or-false values instead there are 16 combinations, of which 4 are meant. The other 12 can still happen.</p>
<h3>31.5 Walking up to a board</h3><p>How far away must the camera be for a board w wide and h high to fit? From case 8, half the height h/2 at distance d appears at zoom × (h/2)/d, which should be at most 0.8. The width has to fit within the aspect:</p>
<div class="scroll eq"><span>distance = max(zoom × h/(2 × 0.8), zoom × w/(2 × 0.9 × aspect))</span></div>
<p><i>Example.</i> w = 2, h = 1, zoom 1.3, aspect 1.8: the height asks for 0.81 m and the width for 0.80. On a phone held upright, aspect 0.5, the width asks for 2.9 m.</p>
<p>Stand that far along the board’s normal n, and look along −n. By case 3 forward is (sin yaw, 0, cos yaw), so yaw = atan2(−n<sub>x</sub>, −n<sub>z</sub>).</p>
<h3>31.6 Turning the short way</h3><p>From 350° to 10° is 20°. Subtraction gives −340°. Bring the difference into the range from −180° to 180° by adding or subtracting whole turns:</p>
<div class="scroll eq"><span>turn = diff − 360° × round(diff / 360°)</span></div>
<p>−340 + 360 = 20. It works also if one of the angles has grown over several turns. Case 25 has the same problem with q and −q.</p>
<p>Move along with case 18’s curve, and store the place you came from, so that closing the board leads back.</p>
<h3>31.7 Small things that matter</h3><ul><li>One press, one action (case 19).</li><li>Keep the last target for a tenth of a second after it is lost, or the prompt flickers at the edge of an object.</li><li>Say what will happen: "Talk to the Keeper" and not only "E".</li><li>There is always a way out: a key, walking away, a tap outside.</li><li>The prompt is a button too, so it works without a keyboard. The site already does this.</li><li>Show within 0.1 s that the key was noticed, even if the result takes longer.</li></ul>`,
ex:`// A different problem: a turnstile. One state, and a table of what each event does.
const table = {
  locked:   { coin: 'unlocked' },
  unlocked: { push: 'locked' }
};
const next = (state, event) => table[state]?.[event] ?? state;   // unknown: nothing happens
['push', 'coin', 'coin', 'push'].reduce(next, 'locked');   // 'locked'

// The short way round a clock face:
const hours = (a, b) => ((b - a + 18) % 12) - 6;
hours(11, 1);   // 2, not -10`,
contract:`<ul><li><code>spotAt(spots, u, v, width, height, most)</code>: <code>spots</code> is a list of <code>{u, v}</code> on a wall that is width × height metres. Return the index of the one nearest to u, v <b>in metres</b>, if it’s less than <code>most</code> away. Otherwise −1.</li><li><code>nextMode(mode, event)</code>. Events: <code>useBoard</code>, <code>usePerson</code>, <code>back</code>, <code>move</code>, <code>cutStart</code>, <code>cutEnd</code>. From walk, the two uses lead to focus and talk. Back or move return from either to walk. A cut can start from anywhere and only cutEnd ends it, in walk. Everything else changes nothing.</li><li><code>shortTurn(from, to)</code>: the turn in radians, from −π to π.</li><li><code>stepUp(board, zoom, aspect)</code>: <code>board</code> is <code>{c, n, w, h}</code>: centre, flat unit normal, size. Return <code>{pos, yaw}</code>.</li><li><code>holdTarget(found, old, lostFor, keep)</code>: return <code>found</code> if there is one. If it’s <code>null</code>, return <code>old</code> while <code>lostFor</code> is under <code>keep</code> seconds, and then <code>null</code>.</li></ul>`,
stub:`function spotAt(spots, u, v, width, height, most) {
  return -1;
}

function nextMode(mode, event) {
  return mode;
}

function shortTurn(from, to) {
  return to - from;
}

function stepUp(board, zoom, aspect) {
  return { pos: board.c, yaw: 0 };
}

function holdTarget(found, old, lostFor, keep) {
  return found;
}
`,
trace:[['A wall 8 m wide. Two spots at u = 0.25 and 0.5. How many metres apart?',()=>2],['From yaw 3 to yaw −3 radians. The short turn (2 decimals) =',()=>Math.round(shortTurn(3,-3)*100)/100],['A board 2.4 wide and 1.6 high, zoom 1.25, aspect 1.6. Stand how far back? (2 decimals)',()=>{const p=stepUp({c:[0,0,0],n:[0,0,1],w:2.4,h:1.6},1.25,1.6).pos;return Math.round(p[2]*100)/100}]],
tests:[['The nearest spot is measured in metres, not in shares of the wall',()=>{const s=[{u:.5,v:.1},{u:.56,v:.5}];return spotAt(s,.5,.5,10,1,1)===0&&spotAt(s,.5,.5,2,3,1)===1&&spotAt(s,0,.5,10,3,1)===-1&&spotAt([],.5,.5,1,1,1)===-1}],
['Modes follow the table',()=>{const g=(m,...e)=>e.reduce(nextMode,m);return g('walk','useBoard')==='focus'&&g('walk','usePerson')==='talk'&&g('focus','back')==='walk'&&g('talk','move')==='walk'&&g('walk','back')==='walk'&&g('walk','move')==='walk'}],
['You can’t open one thing from inside another, and nothing interrupts a cut',()=>{const g=(m,...e)=>e.reduce(nextMode,m);return g('focus','usePerson')==='focus'&&g('talk','useBoard')==='talk'&&g('talk','cutStart')==='cut'&&g('cut','move','back','useBoard')==='cut'&&g('cut','cutEnd')==='walk'&&g('focus','cutEnd')==='focus'}],
['Turns take the short way, from any number of laps',()=>{for(let a=-9;a<9;a+=.7)for(let b=-9;b<9;b+=.9){const d=shortTurn(a,b);if(Math.abs(d)>Math.PI+1e-9||!_near(Math.cos(a+d),Math.cos(b),1e-9)||!_near(Math.sin(a+d),Math.sin(b),1e-9))return false}return true}],
['Stepping up puts the board inside the view, square on',()=>{for(const b of[{c:[-3.3,1.5,9],n:[1,0,0],w:2.4,h:1.6},{c:[0,1,12],n:[0,0,-1],w:1,h:2}]){const z=1.4,a=1.7,r=stepUp(b,z,a),d=(r.pos[0]-b.c[0])*b.n[0]+(r.pos[2]-b.c[2])*b.n[2],hy=b.h/2/d*z,hx=b.w/2/d*z/a;if(!_near(r.pos[1],b.c[1])||!_near(Math.sin(r.yaw),-b.n[0])||!_near(Math.cos(r.yaw),-b.n[2])||hy>.8+1e-6||hx>.9+1e-6||(hy<.8-1e-6&&hx<.9-1e-6))return false}return true}],
['A target survives a moment’s doubt and no longer',()=>{const a={},b={};return holdTarget(a,b,0,.1)===a&&holdTarget(null,b,.05,.1)===b&&holdTarget(null,b,.2,.1)===null}]],
clues:[`u and v are shares of the wall. How do you turn a difference into metres, in each direction?`,`Draw the table with modes downwards and events across, and fill in every field before you write code.`,`You face a wall whose normal is n. In which direction do you look, and which yaw is that?`],
ask:[`Four true-or-false values allow 16 combinations. How many are meant? Give an example of one that isn’t.`,`The prompt flickers at the edge of a poster. Name a repair in space and one in time.`,`Keyboard, touch and a controller should all work. Where do they meet, so that the action is written once?`,`Somebody opens a door through a wall. Which test is missing?`],
reads:[['p',472],['s','9.5.4.1'],['s','9.5.8'],['s','13.3.7.1'],['s','16.5.4']]},

{id:32,t:'Posters',needs:[],story:`A poster is a picture on a wall that has to work from across the platform. This case computes how large a title must be, lays out columns and sizes by rule, breaks text into lines, and hangs the result on the wall without flicker. The sampling is case 15’s, and depth precision is Gregory’s 11.1.4.8.`,
q:`How does a poster work from ten metres away, and how does it get onto the wall?`,
body:`<h3>32.1 One thing to say</h3><p>Write in one sentence what someone should know or feel after seeing it. Then draw many very small sketches, no larger than a stamp. At that size only large shapes can be drawn, and those are what is seen from a distance.</p>
<p>Choose one element to dominate, and order the rest for three distances: from across the tracks, from two metres, and close up. To test it, shrink the design to 40 pixels, which is about what a platform view shows. If the main thing can’t be recognised, it isn’t large enough. The site’s own rules for its designs are at the top of <code>js/tb/art.mjs</code>: a black ground, one neon colour for each line, and the profile facing up and right.</p>
<h3>32.2 Columns and sizes</h3><p>A width W with a margin m on each side and n columns with gaps g between them. There are n − 1 gaps, so</p>
<div class="scroll eq"><span>column = (W − 2m − (n − 1)g) / n</span></div>
<p>and column i, from 0, begins at m + i × (column + g). For W = 600, m = 30, g = 15, n = 3: 170, beginning at 30, 215 and 400. The last ends at 570, as it should.</p>
<p>Take type sizes from one ratio: 16, 24, 36, 54, 81 for 1.5. Two sizes that differ by a little look like a mistake. A fixed ratio prevents that.</p>
<p><i>Fitting a title.</i> The width of a text grows in proportion to its size. So measure once at the starting size. If it is too wide, new size = size × allowed/measured. No search is needed.</p>
<p><i>Breaking into lines.</i> Add words to a line while it still fits, and otherwise begin a new one. This greedy rule gives the fewest lines possible. A word wider than the column gets a line of its own.</p>
<h3>32.3 From how far can it be read?</h3><p>Case 29 gives the height in cells. Suppose a title drawn on the poster can be read when it is 5 cells tall. Then</p>
<div class="scroll eq"><span>distance = (rows/2) × zoom × height / 5</span></div>
<p>For 72 rows, zoom 1.3 and a title 0.4 m high: 3.7 m. To be read from 8 m it needs 0.85 m. A poster of 1.2 m can carry one such line and nothing else at that distance. Five is a judgement. Test it with your own title.</p>
<p>Text that must always be readable, such as names and prompts, belongs over the picture as real text.</p>
<h3>32.4 Making the picture</h3><p>Pencil and camera, collage, a drawing program or code: the engine only needs pixels. From 2 m, a poster 1 m high is about 23 cells tall by the formula above, 36 × 1.3 × 1 / 2, so 512 pixels are far more than enough. Large shapes and strong contrast survive. Fine texture turns into noise.</p>
<p>The site has two ways. <code>E.load(name, url)</code> reads a picture file, and <code>E.paint</code> runs a drawing function once. Paint anything with words, since a change to the text is then a change of one line.</p>
<h3>32.5 Hanging it</h3><ol><li>Save it as <code>3blak/tex/myposter.jpg</code>.</li><li>Add its width divided by its height to <code>ASPECT</code> at the top of <code>js/tb/places.mjs</code>: <code>myposter: 0.7</code>. The list of files to load is made from it.</li><li>In the station’s builder: <code>poster(W, 'myposter', z, y, h)</code>, with the place along the platform, the height of the lower edge, and the height of the poster, in metres.</li><li>To make it usable, add <code>{ act: …, label: … }</code> (case 31).</li></ol>
<p>The poster becomes a box 4 cm thick in front of the wall. If it lay <i>in</i> the wall’s plane, both would have the same depth, and rounding would decide for each cell which is in front. The pattern changes as you move, and is called <b>z-fighting</b>. In a depth buffer that stores 1/depth with limited precision, the smallest depth difference it can tell apart grows with the square of the depth, so farther away 4 cm may not suffice.</p>
<h3>32.6 Trying it first</h3><p>In the workshop, <b>Add a picture</b> puts it on the practice platform in place of the first poster, and offers it as <code>s.station.textures.get('mine')</code>. Look at it from three distances and compare with the computed one before you change the site.</p>
<h3>32.7 Whose work it is</h3><p>Use your own work, or work that you may use, and put the artist’s name on the poster. Permission to <i>look</i> at a picture online isn’t permission to publish it.</p>`,
ex:`// A different problem: fit a speech into a narrow caption box.
const widthOf = s => s.length;                 // pretend every letter is 1 wide
function firstLine(words, most) {
  let line = words[0], n = 1;
  while (n < words.length && widthOf(line + ' ' + words[n]) <= most) line += ' ' + words[n++];
  return [line, words.slice(n)];               // the line, and what's left
}
firstLine('mind the gap between us'.split(' '), 12);
// ['mind the gap', ['between', 'us']]`,
contract:`<ul><li><code>columns(width, margin, gap, n)</code> returns a list of <code>[left, right]</code> for n equal columns.</li><li><code>typeScale(base, ratio, n)</code> returns n sizes, smallest first.</li><li><code>fitSize(text, most, start, measure)</code>: <code>measure(text, size)</code> gives a width that grows in proportion to size. Return the largest size no bigger than <code>start</code> that fits within <code>most</code>.</li><li><code>wrapText(text, most, measure)</code>: <code>measure(line)</code> gives a width. Return lines, breaking only at spaces. A word that’s too long gets its own line.</li><li><code>hang(wallX, side, z, y, h, aspect)</code> returns a box <code>{min, max}</code> standing 0.04 off the wall. <code>side</code> is 1 if the wall faces +x and −1 if it faces −x. <code>aspect</code> is width ÷ height, and z is the edge with the smaller z.</li><li><code>readableTo(titleHeight, zoom, rows)</code>: the distance in metres where the title is exactly 5 cells tall.</li></ul>`,
stub:`function columns(width, margin, gap, n) {
  return [];
}

function typeScale(base, ratio, n) {
  return [base];
}

function fitSize(text, most, start, measure) {
  return start;
}

function wrapText(text, most, measure) {
  return [text];
}

function hang(wallX, side, z, y, h, aspect) {
  return { min: [0, 0, 0], max: [0, 0, 0] };
}

function readableTo(titleHeight, zoom, rows) {
  return 0;
}
`,
trace:[['A sheet 1000 wide, margins 50, 4 columns, gaps 20. Each column is',()=>{const c=columns(1000,50,20,4)[0];return c[1]-c[0]}],['Base 16, ratio 1.5. The fourth size =',()=>typeScale(16,1.5,4)[3]],['60 rows, zoom 1.5, a title 0.5 m tall. Readable to how many metres?',()=>readableTo(.5,1.5,60)],['A poster 1.9 m tall with aspect 0.7. Its width on the wall (2 decimals) =',()=>1.33]],
tests:[['Columns fill the sheet between the margins, with equal gaps',()=>{const c=columns(700,40,15,5);if(c.length!==5||!_near(c[0][0],40)||!_near(c[4][1],660))return false;return c.every((q,i)=>_near(q[1]-q[0],(620-60)/5)&&(i===0||_near(q[0]-c[i-1][1],15)))}],
['Type sizes grow by one ratio',()=>_same(typeScale(10,2,4),[10,20,40,80])],
['Text shrinks only when it has to',()=>{const m=(t,s)=>t.length*s*.6;return _near(fitSize('WILTED',100,40,m),100/3.6,1e-3)&&fitSize('LUCID',900,40,m)===40}],
['Lines break at spaces and never run over',()=>{const m=s=>s.length,l=wrapText('mind the gap between what you know',12,m);return l.join('|')==='mind the gap|between what|you know'&&wrapText('a transmission b',6,m).join('|')==='a|transmission|b'&&wrapText('one',9,m).join('|')==='one'}],
['It hangs off the wall, facing out, with the right shape',()=>{const a=hang(-3.3,1,4,.9,2,.75),b=hang(6,-1,1,0,1,2);return _same(a.min,[-3.3,.9,4])&&_same(a.max,[-3.26,2.9,5.5])&&_same(b.min,[5.96,0,1])&&_same(b.max,[6,1,3])}],
['The reading distance agrees with case 29',()=>_near(readableTo(.4,1.3,72),3.744)&&_near(72/2*1.3*.4/readableTo(.4,1.3,72),5)]],
clues:[`How many gaps are there between n columns?`,`The width grows in proportion to the size. So one measurement is enough.`,`If the next word doesn’t fit, you finish something and begin something.`],
ask:[`Say in one sentence what your poster should tell. Which part of it could go?`,`Explain why two surfaces in the same place flicker, and why it becomes worse with distance.`,`Why does a title have to be larger here than on a real wall? Calculate it for 8 m.`,`When would you draw a picture with a program, and when load a file?`],
reads:[['p',99],['s','11.1.2.5'],['s','11.1.4.8']],
show:()=>{const C=76,R=32,g=Array(C*R).fill(' '),col=new Float32Array(C*R*3),put=(x,y,c,k)=>{if(x>=0&&x<C&&y>=0&&y<R){g[y*C+x]=c;col.set(k,(y*C+x)*3)}},B=[.9,.88,.8],A=[1,.69,0],X=16,W=44;for(let y=0;y<R;y++){put(X,y,'|',B);put(X+W,y,'|',B)}for(let x=X;x<=X+W;x++){put(x,0,'-',B);put(x,R-1,'-',B)}for(let y=2;y<19;y++)for(let x=X+2;x<X+W-1;x++){const u=(x-X-W/2)*.6,v=y-10.5,r=Math.hypot(u,v);if(r<7.6&&!(v>0&&Math.floor(v)%2===0))put(x,y,r<5?'@':'#',A);const beam=Math.abs(u)<(y-10)*.5&&y>10;if(beam&&r>=7.6)put(x,y,'.',B)}const m=s=>s.length;const cs=columns(W-1,3,2,3);const title=wrapText('LAST LINE HOME',12,m);title.forEach((l,i)=>[...l].forEach((c,k)=>put(X+Math.round(cs[0][0])+k*2,21+i*2,c,B)));wrapText('every train stops here eventually',16,m).forEach((l,i)=>[...l].forEach((c,k)=>put(X+Math.round(cs[0][0])+k,27+i,c,A)));return{cols:C,rows:R,chars:g.join(''),colors:col}},showNote:'A rough poster set with your columns and wrapping: one shape, one colour, three levels. Yours will be better.'},

{id:33,t:'WILTED: making the title sequence',needs:[],story:`WILTED plays on a television in the site, and is a program that draws a picture for any moment you give it. This case explains why that form is useful, and builds the parts for your own sequence: portions of time, staggered starts, held drawings, a list of shots, and random numbers that repeat. Gregory treats time lines in 12.4.1.`,
q:`How do you make the WILTED sequence yourself, and play it on the television in the room?`,
body:`<h3>33.1 A picture as a function of time</h3><p><code>wilted(ctx, W, H, t, v)</code> in <code>js/tb/sequences.mjs</code>, line 64, draws the picture for the time t. It keeps nothing from one call to the next, so the same t always gives the same picture. It can be paused, repeated, played backwards or shown as a still. Case 13’s walk can’t: there each frame depends on the one before.</p>
<p>In it are a dark green ground, 1,400 specks, a band that moves down the screen, a time code, and from 1.6 s the title, drawn three times, in red, blue and white, slightly apart.</p>
<p>The specks are random, and still depend only on t: the generator is started with the <i>frame number</i>, <code>rnd((t * 30) | 0)</code>. A new number gives a new pattern, and the same number gives the same.</p>
<h3>33.2 On the television</h3><p><code>LIVE.seq(E, 'wilted', m)</code> makes a texture of 320 × 180 that is drawn again 12 times a second. A thin box in front of the set shows it with <code>glow</code>, so it gives light. For a ray it is a poster like any other (case 32). The WILTED room shows a longer version, <code>intro-wilted</code>.</p>
<h3>33.3 Planning your own</h3><p>These are steps that animators use, and the first four need no computer:</p>
<ol><li>One sentence about what it should make someone <i>feel</i>, not what happens.</li><li>Three drawings: beginning, change, end. If the second doesn’t alter how you see the first, look for another.</li><li>Six to ten small drawings in order, each with its length in seconds.</li><li>The same in grey boxes with the right lengths and a rough sound. Watch it many times and correct the lengths now, while a change costs nothing.</li><li>Rules for the movement, for example: nothing is smooth, and everything goes down.</li><li>Then draw shot by shot, the roughest version of all of them first.</li><li>The sound (case 35).</li><li>Look again after a day, and shorten it.</li></ol>
<p>What the pictures are is for you to decide. The course doesn’t suggest any.</p>
<h3>33.4 Portions of time</h3><p>Nearly every movement runs from a start for a certain length:</p>
<div class="scroll eq"><span>part = clamp((t − start) / length, 0, 1)</span></div>
<p>It is 0 before, 1 afterwards, and rises between. Send it through case 18’s curve and use it for a position, a size or a brightness. If length is 0 the division fails. Then it is a switch: 0 before the start and 1 from it on.</p>
<p><b>Staggering.</b> Item i starts at start + i × gap. Six letters of 0.5 s each, 0.1 s apart: the last starts at 0.5 s and is finished at 1.0.</p>
<p><b>Held drawings.</b> Film shows 24 pictures a second, and in drawn animation each drawing often stays for two. To hold n pictures at a rate f:</p>
<div class="scroll eq"><span>held = floor(t × f / n) × n / f</span></div>
<p>At f = 24 and n = 2, t = 0.30 becomes floor(3.6) × 2/24 = 0.25. Watch the rounding: a time that should be exactly 3/12 may be stored as slightly less. Add a tiny amount before <code>floor</code>.</p>
<p><b>Shots.</b> Given a list of lengths, subtract them from t in turn until the rest is shorter than the next. That gives the number of the shot and the time within it. Every shot can then be written as if it began at 0.</p>
<p><b>Random numbers.</b> A generator started with n should give unrelated runs for n and n + 1. If you simply use n as the first state, neighbouring runs often begin alike. So mix the bits of n first, by multiplying with a large odd number and combining it with shifted copies of itself.</p>
<h3>33.5 On the site</h3><ul><li>Replace the body of <code>wilted</code>. Keep its name and its five parameters.</li><li>Compute all sizes from W and H. It is shown at 320 × 180, full screen, and upright as a poster.</li><li>Make the last moment, t = 8, a good still. The poster uses it.</li><li>Never call <code>Math.random()</code> in it, or the same moment gives different pictures.</li></ul>
<h3>33.6 In the workshop</h3><p>The practice platform has a television whose texture is <code>s.station.textures.get('tv')</code>, 64 × 48. Write into its <code>d</code> in each frame. Or fill the whole screen with your sequence. <b>Record 8 seconds</b> saves a video.</p>`,
ex:`// A different problem: a scoreboard that reveals one digit after another.
const part = (t, start, length) => Math.max(0, Math.min(1, (t - start) / length));
function scoreboard(score, t) {
  return [...String(score)].map((d, i) => {
    const p = part(t, i * 0.2, 0.3);               // each digit starts 0.2 s later
    return p >= 1 ? d : p > 0 ? '-' : ' ';         // blank, turning, shown
  }).join('');
}
scoreboard(4096, 0.35);   // '4-  '
scoreboard(4096, 2);      // '4096'`,
contract:`<ul><li><code>part(t, start, length)</code> from 0 to 1. A length of 0 is a switch: 0 before start, 1 from start on.</li><li><code>stagger(i, t, start, each, gap)</code>: the part for item i, when each takes <code>each</code> seconds and starts <code>gap</code> after the last.</li><li><code>held(t, fps, hold)</code>: t rounded down to the start of its held drawing.</li><li><code>shotAt(shots, t)</code>: <code>shots</code> is a list of lengths in seconds. Return <code>{i, local, part}</code>: which shot, seconds into it, and how far through from 0 to 1. Past the end, stay on the last moment of the last shot.</li><li><code>seeded(n)</code> returns a function that gives numbers from 0 up to 1. The same n always gives the same run, and neighbouring n give runs that don’t look alike.</li></ul>`,
stub:`function part(t, start, length) {
  return 0;
}

function stagger(i, t, start, each, gap) {
  return 0;
}

function held(t, fps, hold) {
  return t;
}

function shotAt(shots, t) {
  return { i: 0, local: t, part: 0 };
}

function seeded(n) {
  return Math.random;
}
`,
trace:[['Six letters, each 0.5 s, 0.1 s apart, starting at 1.6 s. When is the last one done?',()=>2.6],['held(0.30, 24, 2) (3 decimals) =',()=>held(.3,24,2)],['Shots of 1.5, 2.5 and 4 s. At t = 3, seconds into the current shot =',()=>shotAt([1.5,2.5,4],3).local],['part(2.2, 1.6, 1.2) =',()=>part(2.2,1.6,1.2)]],
tests:[['A part runs from 0 to 1 and stays there',()=>part(0,1,2)===0&&_near(part(1.5,1,2),.25)&&part(9,1,2)===1&&part(.9,1,0)===0&&part(1,1,0)===1],
['Each letter makes the same move a little later',()=>{for(let i=0;i<5;i++)if(!_near(stagger(i,2+i*.1+.2,2,.4,.1),.5))return false;return stagger(3,2,2,.4,.1)===0}],
['Drawings are held, and the holds line up with frames',()=>{const s=new Set();for(let f=0;f<24;f++)s.add(held(f/24+1e-6,24,2).toFixed(5));return s.size===12&&_near(held(5/24+1e-6,24,2),4/24,1e-6)&&_near(held(.99,24,1),23/24,1e-6)}],
['Cuts land exactly, and the end holds',()=>{const S=[1,2,.5],a=shotAt(S,.5),b=shotAt(S,1),c=shotAt(S,2),d=shotAt(S,99);return a.i===0&&_near(a.part,.5)&&b.i===1&&_near(b.local,0)&&c.i===1&&_near(c.part,.5)&&d.i===2&&_near(d.local,.5)&&_near(d.part,1)}],
['Chance repeats itself on purpose',()=>{const run=n=>{const r=seeded(n);return Array.from({length:200},()=>r())},a=run(7),b=run(7),c=run(8),m=a.reduce((x,y)=>x+y)/200;return _same(a,b)&&a.every(v=>v>=0&&v<1)&&Math.abs(m-.5)<.12&&a.filter((v,i)=>Math.abs(v-c[i])<.02).length<30&&Math.abs(run(1)[0]-run(2)[0])>.01&&new Set(a).size>190}]],
clues:[`An item with the number i is an ordinary portion of time with a later start. How much later?`,`From time to a frame, from the frame to a drawing, and back to time.`,`<code>rnd</code> in <code>js/tb/sequences.mjs</code> multiplies, adds and keeps 32 bits, for which there is <code>Math.imul</code>. Mix the starting number well first, or neighbouring ones begin alike.`],
ask:[`What can a function of time do that a video file can’t, and the other way round?`,`What would you see if the noise were started once and not for every frame?`,`A title moves and looks lifeless. Which three numbers do you change before you add anything?`,`What changes for the eye, and what for the processor, if each drawing stays for two frames?`,`What does your second drawing change about the first, and the third about the second?`],
reads:[['s','12.1.1'],['s','12.4.1.3'],['s','8.5.4']],also:`On timing: Richard Williams, "The Animator’s Survival Kit", and the twelve principles described by Frank Thomas and Ollie Johnston.`,
show:()=>{const C=76,R=26,L=[['THE','LIGHT','IS'],['STILL','ON']],g=Array(C*R).fill(' '),col=new Float32Array(C*R*3);const strip=[.15,.75,1.5,3.1];strip.forEach((T,f)=>{const t=held(T,24,2),ox=f*19,sh=shotAt([1.2,2.4],t),r=seeded(Math.floor(t*24));for(let x=0;x<18;x++){g[ox+x]='=';g[(R-1)*C+ox+x]='='}for(let i=0;i<26;i++){const x=1+Math.floor(r()*16),y=2+Math.floor(r()*(R-4));g[y*C+ox+x]='.';col.set([.3,.34,.3],(y*C+ox+x)*3)}const w=sh.i===0?'ARRIVALS':'DELAYED';[...w].forEach((c,i)=>{const p=stagger(i,sh.local,.1,.4,.08);if(p<=0)return;const y=Math.round(4+(1-(1-p)**2)*8),k=y*C+ox+5+i;g[k]=p<1?'|':c;col.set([1,.7*p+.2,.3*p],k*3)});const tc=`${t.toFixed(2)} s`;[...tc].forEach((c,i)=>{g[(R-3)*C+ox+6+i]=c;col.set([.6,.9,.7],((R-3)*C+ox+6+i)*3)})});for(let k=0;k<C*R;k++)if(g[k]==='=')col.set([.45,.45,.4],k*3);return{cols:C,rows:R,chars:g.join(''),colors:col}},showNote:'Four moments of a station sign, timed by your functions. It’s a test card, not an idea for WILTED.'},

{id:34,t:'Resolution as a style',needs:[],story:`How many characters, how many tones, how many frames: each of these changes how a picture feels, and each has a cost. This case treats them as separate choices, and adds two ways to show more tones than there are: dithering and palettes. Sampling is Gregory’s 11.2.6, and tone 11.3.2.`,
q:`How much detail should a picture show, and how does less of it become a decision?`,
body:`<h3>34.1 Four separate settings</h3><ul><li><b>Cells:</b> how many characters across.</li><li><b>Samples:</b> how many rays in each cell (case 11).</li><li><b>Tones:</b> how many steps of brightness.</li><li><b>Time:</b> how many frames a second.</li></ul>
<p>People call all of them resolution. Change one at a time and look, or you won’t know which made the difference. Their costs differ: cells and samples multiply the rays, frames multiply everything, and fewer tones cost nothing.</p>
<h3>34.2 From a letter’s size to a grid</h3><p>Characters here are 0.6 as wide as they are tall. So</p>
<div class="scroll eq"><span>rows = floor(height / letter),   cols = floor(width / (0.6 × letter))</span></div>
<p>A phone view of 390 × 700 with letters of 10: 70 rows and 65 columns, 4,550 cells. With letters of 20 it is 35 × 32 = 1,120, about a quarter.</p>
<p>On the site the size is <code>base</code> in <code>layout()</code>, line 115 of <code>js/tb/engine3d.mjs</code>: 6.2 under 600 pixels of width, 8 under 1,100, and 9 above. The site also changes it by itself when frames are slow.</p>
<h3>34.3 Fewer tones</h3><p>To round a brightness from 0 to 1 to n tones, with both ends included, there are n − 1 steps between them:</p>
<div class="scroll eq"><span>out = round(v × (n − 1)) / (n − 1)</span></div>
<p>For n = 3 and v = 0.6: round(1.2)/2 = 0.5. A slow change of brightness, such as fog, now shows bands with sharp borders. On a face that may be the style you want. In fog it looks like an error.</p>
<h3>34.4 More tones than there are</h3><p>Rounding 0.4 to two tones gives black everywhere. Add a different small amount in each cell before rounding, and four in ten cells come out white. From a distance the eye averages them. This is <b>dithering</b>. Bryce Bayer’s pattern of 1973:</p>
<div class="scroll"><table class="tb"><thead><tr><th>0</th><th>8</th><th>2</th><th>10</th></tr></thead><tbody><tr><td>12</td><td>4</td><td>14</td><td>6</td></tr><tr><td>3</td><td>11</td><td>1</td><td>9</td></tr><tr><td>15</td><td>7</td><td>13</td><td>5</td></tr></tbody></table></div>
<p>Turn the number k into (k + 0.5)/16 − 0.5. These 16 values lie evenly between −0.47 and 0.47, and their average is 0, so the brightness as a whole doesn’t change. Divide by n − 1, so that they cover one step, add, and round.</p>
<p><i>Example.</i> v = 0.5 with 2 tones: the sum is above 0.5 for k ≥ 8. In the table those are every second cell in each row, shifted from row to row: a chessboard, half white.</p>
<p>The pattern belongs to the screen, so when the camera moves, the world slides behind it. Fixing it to the surfaces instead makes it grow and shrink with distance. Lucas Pope has described publicly how much work this took in <i>Return of the Obra Dinn</i>. Look for both effects in your own station before choosing.</p>
<h3>34.5 A few colours</h3><p>Choose five colours, and replace each by the nearest: the smallest squared distance in (r, g, b), as in case 2. A tie goes to the first, so that the result doesn’t depend on chance.</p>
<p>Equal distances in r, g, b don’t look equally different to an eye. Two greens that differ clearly may be as close as two blues that look the same. If the result looks wrong, weight the three differences by the luminance factors from case 30.</p>
<h3>34.6 Styles as data</h3><pre>const STYLES = {
  central: { letter: 8,  samples: 6, tones: 10, fps: 60 },
  horizon: { letter: 22, samples: 1, tones: 3,  fps: 12 },
  memory:  { letter: 12, samples: 6, tones: 4,  fps: 24 }
};</pre>
<p>A place then names its style, and a change needs no program. The numbers can also be moved gradually from one style to another, as in case 27. The size of the letters should then change in steps, since every new grid has to allocate its arrays again.</p>
<h3>34.7 Choosing</h3><ul><li>More cells where people stop and look: murals, faces, a close view.</li><li>Fewer for speed, distance or unease. Fewer cells also cost less.</li><li>Two sizes in one picture draw the eye to the finer part.</li></ul>
<p>Case 20 lowers the number of cells when the phone is slow. If a style is coarse on purpose, a player can’t tell the two apart. So keep them apart in the program: let the style set the size, and let the automatic part first reduce samples and shadows.</p>`,
ex:`// A different problem: print a grey photo with only black dots.
// Compare each spot with a 2 x 2 pattern of limits.
const limits = [[0.125, 0.625], [0.875, 0.375]];
const dot = (grey, x, y) => (1 - grey > limits[y % 2][x % 2] ? '#' : '.');
let out = '';
for (let y = 0; y < 2; y++) { for (let x = 0; x < 4; x++) out += dot(0.5, x, y); out += '\\n'; }
out;   // '#.#.\\n.#.#\\n': half grey becomes a chessboard`,
contract:`<ul><li><code>gridFor(width, height, letter)</code>: whole numbers <code>{cols, rows}</code>, rounded down, at least 1. Letters are 0.6 as wide as they are tall.</li><li><code>posterise(v, n)</code>: n tones from 0 to 1, with v held in that range.</li><li><code>bayer(x, y)</code>: the pattern above at column x, row y, repeating every 4, as (k + 0.5)/16 − 0.5.</li><li><code>dither(v, n, x, y)</code>: add bayer ÷ (n − 1), then posterise.</li><li><code>snapColor(rgb, palette)</code>: the nearest palette colour, by squared distance. The first wins a tie.</li></ul>`,
stub:`function gridFor(width, height, letter) {
  return { cols: 80, rows: 24 };
}

function posterise(v, n) {
  return v;
}

function bayer(x, y) {
  return 0;
}

function dither(v, n, x, y) {
  return v;
}

function snapColor(rgb, palette) {
  return rgb;
}
`,
trace:[['A phone 390 × 780 with letters 13 tall. Columns =',()=>gridFor(390,780,13).cols],['posterise(0.4, 4) (3 decimals) =',()=>posterise(.4,4)],['bayer(2, 1) (3 decimals) =',()=>bayer(2,1)],['Letters twice as tall. The number of cells falls to what share?',()=>.25]],
tests:[['The grid fits the screen and is never empty',()=>{const g=gridFor(390,780,13),t=gridFor(3,3,40);return g.cols===50&&g.rows===60&&t.cols===1&&t.rows===1}],
['Posterising keeps both ends and makes exactly n tones',()=>{for(const n of[2,3,5]){const s=new Set();for(let i=-5;i<=105;i++)s.add(posterise(i/100,n).toFixed(6));if(s.size!==n||posterise(0,n)!==0||posterise(1,n)!==1)return false}return _near(posterise(.4,3),.5)}],
['The pattern holds sixteen different values that balance to zero, and repeats',()=>{const s=new Set();let t=0;for(let y=0;y<4;y++)for(let x=0;x<4;x++){s.add(bayer(x,y));t+=bayer(x,y)}return s.size===16&&_near(t,0)&&_near(bayer(0,0),-.46875)&&_near(bayer(0,3),.46875)&&bayer(5,6)===bayer(1,2)}],
['Dithered areas average to the true tone',()=>{for(const n of[2,4])for(const v of[.1,.25,.5,.66,.9]){let s=0;for(let y=0;y<4;y++)for(let x=0;x<4;x++)s+=dither(v,n,x,y);if(Math.abs(s/16-v)>.04)return false}return true}],
['Black stays black, white stays white, and half grey is a chessboard',()=>{for(let i=0;i<16;i++){const x=i%4,y=i>>2;if(dither(0,3,x,y)!==0||dither(1,3,x,y)!==1)return false;if(dither(.5,2,x,y)===dither(.5,2,x+1,y))return false}return true}],
['Colours snap to the nearest',()=>{const P=[[0,0,0],[1,.7,0],[.2,1,.6]];return snapColor([.9,.6,.2],P)===P[1]&&snapColor([.1,.1,.1],P)===P[0]&&snapColor([.3,.8,.5],P)===P[2]}]],
clues:[`How many steps lie between n tones?`,`Write the 16 numbers as one list. Which place belongs to column x and row y, if the pattern repeats every 4?`,`If the averages are wrong near black and white, what happens there to values below 0 and above 1?`],
ask:[`Name the four settings, and choose them for one of your stations. Give a reason for each.`,`Why does the eye see grey where there is only black and white? From which distance does it stop?`,`The camera moves and the pattern stays on the screen. What do you see, and what does fixing it to the walls change?`,`How do you keep the automatic saving of time from changing a style that you chose?`],
reads:[['p',95],['s','11.2.6'],['s','11.3.2']],also:`Bryce Bayer published the pattern in 1973. Lucas Pope described his work on <i>Return of the Obra Dinn</i> in the TIGSource forums.`,
show:()=>{const C=76,R=30,g=[],col=[],f=(x,y)=>{const u=(x-.5)*2,v=(y-.5)*2,r=Math.hypot(u,v);if(r<.78){const z=Math.sqrt(.61-Math.min(.61,r*r));return Math.max(.06,(-u*.6-v*.55+z*.75))}return .12+.35*y};for(let r=0;r<R;r++)for(let c=0;c<C;c++){const p=Math.min(3,Math.floor(c/19)),x=c%19,y=r;if(x===18){g.push(' ');col.push(0,0,0);continue}let v;if(p===0){const X=Math.floor(x/6)*6+3,Y=Math.floor(y/4)*4+2;v=f(X/18,Y/R)}else v=f((x+.5)/18,(y+.5)/R);if(p===1)v=posterise(v,3);if(p===2)v=dither(v,3,x,y);g.push(RAMP[Math.round(Math.max(0,Math.min(1,v))*9)]);const P=[[1,.7,.35],[.3,1,.7],[.95,.9,.8],[1,.45,.4]][p];col.push(...P.map(q=>q*(.35+.65*v)))}return{cols:C,rows:R,chars:g.join(''),colors:col}},showNote:'One ball, four styles: coarse cells, three tones, three tones dithered, and everything at full detail.'},

{id:35,t:'Recording and building sound effects',needs:[],story:`Sounds for the station can be recorded with a phone or computed from noise and simple waves. This case covers the numbers behind both: loudness in decibels, pitch and speed, envelopes, loops without a click, and the layout of a WAV file. Gregory’s sections are 14.1.3, 14.3.2, 14.4 and 14.5.`,
q:`How do you make sounds that belong to this place, from recordings and simple waves?`,
body:`<h3>35.1 Where sounds come from</h3><p>Record them, compute them, or use recordings whose licence allows it. Today the site only computes: <code>js/tb/sound.mjs</code> makes everything while it plays, from oscillators and noise. Recordings add the irregularities that such sounds lack.</p>
<p>A digital recording is a list of numbers between −1 and 1, taken at equal times, often 44,100 or 48,000 a second. That is case 1’s sampling, applied to time. By the sampling theorem, frequencies up to half the rate can be kept.</p>
<h3>35.2 Recording with a phone</h3><ul><li>Choose a quiet room with soft things in it: clothes, a bed. Turn off what hums.</li><li>Hold the phone close, about a hand’s width, and slightly to the side of moving air. Twice as close is 6 dB louder (case 12), while the room’s noise stays the same.</li><li>Use an uncompressed or lossless format, if the recorder offers one.</li><li>Say at the start what it is, and which attempt.</li><li>Make several attempts of each, all a little different.</li><li>Record half a minute of the room by itself. It fills gaps between other sounds.</li></ul>
<h3>35.3 Sounds that stand for others</h3><p>What matters is what something sounds like, not what it is. Artists who make sounds for films, called Foley artists, work this way. Things to try:</p>
<ul><li>steps on wet tiles: a damp cloth on a tray</li><li>a distant train: a chair with wheels on a wooden floor, slowed down</li><li>ticking rails: a spoon on a radiator</li><li>a humming lamp: an electric toothbrush held against a glass</li><li>a crowd: friends reading different texts in a stairwell</li></ul>
<p>Playing a recording at speed s multiplies every frequency by s, and its length by 1/s. An octave is a factor of 2 and has 12 equal semitones, so</p>
<div class="scroll eq"><span>speed = 2<sup>semitones/12</sup></span></div>
<p>Half speed is an octave lower. Large things tend to have low sounds, so a slowed sound seems to come from something larger.</p>
<h3>35.4 Several recordings for one sound</h3><p>A closing door has a short knock, the sound of its material, and an echo from the room. Take them from different recordings and make them start together. If each contains low notes, they add up to a dull boom, so filter the low part from all but one.</p>
<h3>35.5 How a sound begins and ends</h3><p>Multiply a steady sound by an <b>envelope</b>, its loudness over time. Four numbers describe the usual form:</p>
<div class="scroll"><table class="tb"><thead><tr><th>Part</th><th>From</th><th>To</th></tr></thead><tbody><tr><td>attack a</td><td>0</td><td>1</td></tr><tr><td>decay d</td><td>1</td><td>s</td></tr><tr><td>sustain</td><td>s</td><td>s, until the note is released</td></tr><tr><td>release r</td><td>s</td><td>0</td></tr></tbody></table></div>
<p>Each part is a straight line, so it is case 33’s portion of time again. A footstep: noise, with an attack of 2 ms, a decay of 60 ms and s = 0, through a filter that removes high notes. For a = 0 or d = 0, avoid the division.</p>
<h3>35.6 Not twice the same</h3><p>The same footstep repeated is noticed at once. Keep four or five, choose at random, but never the last one again. To do that without repeating a draw: choose among the n − 1 others by adding 1 to n − 1 to the last number, and take the remainder by n. Change speed by a few per cent and loudness by a decibel or two.</p>
<h3>35.7 Loops without a click</h3><p>If the last sample of a loop is 0.3 and the first −0.2, the jump is heard as a click at every turn. Blend the last n samples over the first n, and leave them out at the end:</p>
<div class="scroll eq"><span>out[i] = head[i] × √p + tail[i] × √(1 − p),   p = (i + 0.5)/n</span></div>
<p>At i = 0 it is nearly all tail, which follows on from the sample where the loop now ends.</p>
<p><i>Why roots?</i> For two unrelated sounds the powers add, as variances do (F2). The power is p + (1 − p) = 1 throughout. If the two parts are <i>alike</i>, their amplitudes add, and in the middle √½ + √½ = 1.41 is too loud. Then use p and 1 − p.</p>
<h3>35.8 Loudness</h3><p>A decibel is a ratio on a logarithmic scale. For amplitudes</p>
<div class="scroll eq"><span>level = 10<sup>dB/20</sup></span></div>
<p>−1 dB is 0.891, −6 dB 0.501 and −20 dB 0.1. Values beyond 1 can’t be stored in a 16-bit file. They are cut off, which flattens the tops of the wave and adds harsh high notes. What was cut can’t be recovered.</p>
<p><b>Normalising</b> multiplies all samples so that the largest has a chosen level, commonly −1 dB. Find the largest <i>absolute</i> value. For silence it is 0, so leave it alone. Several normalised sounds together can still exceed 1, so mix them below that.</p>
<h3>35.9 The file</h3><p>A WAV file with one channel of 16 bits begins with 44 bytes: "RIFF", the size of what follows, "WAVE", then "fmt " with the format, the number of channels, the rate, bytes per second, bytes per sample and bits, and last "data" with its size. Then two bytes for each sample, the low one first. Text is written in order, and all numbers low byte first, as in C1.</p>
<p>For 1 s at 44,100: 88,200 bytes of data, 88,244 in all, and the size after "RIFF" is 88,236, since the first 8 bytes don’t count.</p>
<p><i>Using others’ recordings.</i> On freesound.org each has a licence. CC0 allows everything, CC BY asks for the author’s name, and CC BY-NC forbids commercial use. Write the name, link and licence of each into <code>CREDITS.md</code> when you download it.</p>
<h3>35.10 In the game</h3><p>Cut, blend, normalise and save as WAV. Then choose <b>Add a recording</b> in the workshop, and return it from your frame:</p>
<pre>sounds: [{ kind: 'sample', name: 'step 1', left: 0.4, right: 0.6, speed: 1.02 }]</pre>
<p><code>left</code> and <code>right</code> come from case 12. A browser starts sound only after the visitor has done something, so begin with a button, as the site does.</p>`,
ex:`// A different problem: a playlist that never repeats a song back to back.
function nextSong(last, count, r) {            // r is a random number from 0 to 1
  const step = 1 + Math.floor(r * (count - 1));  // move on by 1 .. count-1
  return (last + step) % count;
}
nextSong(2, 5, 0);      // 3
nextSong(2, 5, 0.99);   // 1: it wrapped round, and can never be 2

20 * Math.log10(0.5);   // -6.02: half the amplitude is about 6 dB less`,
contract:`<ul><li><code>adsr(t, a, d, s, r, held)</code>: the level at t seconds. Rise evenly to 1 in <code>a</code>, fall evenly to <code>s</code> in <code>d</code>, hold until <code>held</code>, then fall evenly to 0 in <code>r</code>. Assume held ≥ a + d. 0 before the start and after the end.</li><li><code>toLevel(dB)</code>.</li><li><code>speedFor(semitones)</code>.</li><li><code>normalise(samples, dB)</code>: a new <code>Float32Array</code> whose loudest point has that level. Silence stays silent.</li><li><code>seamless(samples, n)</code>: a new <code>Float32Array</code>, n shorter. The last n samples are blended over the first n with the square-root rule, p = (i + 0.5)/n.</li><li><code>wavBytes(samples, rate)</code>: a <code>Uint8Array</code> holding a 16-bit, one-channel WAV file. 44 bytes of header, then two bytes a sample, low byte first. Hold samples between −1 and 1 and multiply by 32767.</li></ul>`,
stub:`function adsr(t, a, d, s, r, held) {
  return 0;
}

function toLevel(dB) {
  return 1;
}

function speedFor(semitones) {
  return 1;
}

function normalise(samples, dB) {
  return samples;
}

function seamless(samples, n) {
  return samples;
}

function wavBytes(samples, rate) {
  return new Uint8Array(44);
}
`,
trace:[['toLevel(−12) (2 decimals) =',()=>Math.round(toLevel(-12)*100)/100],['One octave down. The playing speed =',()=>speedFor(-12)],['adsr(0.05, 0.1, 0.2, 0.6, 0.3, 1) =',()=>adsr(.05,.1,.2,.6,.3,1)],['2 seconds at 44,100 a second, 16-bit, one channel. Bytes in the file =',()=>176444]],
tests:[['The envelope passes through every corner',()=>{const e=t=>adsr(t,.1,.2,.5,.4,1);return e(-.1)===0&&_near(e(0),0)&&_near(e(.1),1)&&_near(e(.2),.75)&&_near(e(.3),.5)&&_near(e(.8),.5)&&_near(e(1.2),.25)&&_near(e(1.4),0)&&e(2)===0}],
['Decibels and semitones',()=>_near(toLevel(0),1)&&_near(toLevel(-20),.1)&&_near(toLevel(-6),.50119,1e-4)&&_near(speedFor(12),2)&&_near(speedFor(7),1.49831,1e-4)],
['Normalising finds the loudest point, up or down',()=>{const a=[.1,-.5,.25],n=normalise(a,-6),z=normalise([0,0],-1);return n instanceof Float32Array&&_near(n[1],-.50119,1e-4)&&_near(n[0],.100238,1e-4)&&a[1]===-.5&&z[0]===0}],
['A loop joins up, with no jump and steady loudness',()=>{const N=4000,n=800,a=new Float32Array(N);for(let i=0;i<N;i++)a[i]=Math.sin(i*.1)*.5;const o=seamless(a,n);if(o.length!==N-n)return false;const p=.5/n;return _near(o[0],a[0]*Math.sqrt(p)+a[N-n]*Math.sqrt(1-p),1e-5)&&_near(o[n],a[n],1e-6)&&Math.abs(o[0]-o[o.length-1])<.08&&_near(o[o.length-1],a[N-n-1],1e-6)}],
['The WAV header says what it should',()=>{const b=wavBytes([0,1,-1,.5],22050),v=new DataView(b.buffer,b.byteOffset),s=(i,n)=>String.fromCharCode(...b.slice(i,i+n));return b.length===52&&s(0,4)==='RIFF'&&v.getUint32(4,true)===44&&s(8,8)==='WAVEfmt '&&v.getUint32(16,true)===16&&v.getUint16(20,true)===1&&v.getUint16(22,true)===1&&v.getUint32(24,true)===22050&&v.getUint32(28,true)===44100&&v.getUint16(32,true)===2&&v.getUint16(34,true)===16&&s(36,4)==='data'&&v.getUint32(40,true)===8}],
['Samples are stored in order, low byte first, and never wrap',()=>{const b=wavBytes([0,1,-1,.5,3],8000),v=new DataView(b.buffer,b.byteOffset);return v.getInt16(44,true)===0&&v.getInt16(46,true)===32767&&v.getInt16(48,true)===-32767&&Math.abs(v.getInt16(50,true)-16384)<=1&&v.getInt16(52,true)===32767}]],
clues:[`Draw the envelope. It has five stretches of time, and each is a line of code.`,`Which part of the old sound comes to stand at the beginning of the new one?`,`A <code>DataView</code> writes numbers as bytes. Its last argument decides which byte comes first.`],
ask:[`Show with the powers that the roots keep the loudness for unrelated sounds. For which sounds is a straight blend right?`,`The same footstep repeats audibly. Name three repairs, and what each costs.`,`What happens to a wave above 1, and why can’t it be repaired afterwards?`,`Choose three sounds by which somebody would recognise your station with closed eyes. How do you record each?`,`What does half speed do to pitch and length, and why does the result seem larger?`],
reads:[['s','14.1.3'],['s','14.3.2.1'],['s','14.5.1'],['s','14.4.4.2']],also:`On recording your own: Ric Viers, "The Sound Effects Bible".`}
]})());
