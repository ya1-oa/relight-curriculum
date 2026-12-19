// Cases 30 to 35: making TRIPLE BLACK itself. Shadow people, pressing E, posters, WILTED, resolution as a style, and recorded sound.
window.CASES.push(...(()=>{
const eq=(...a)=>`<div class="scroll eq">${a.map(x=>x[0]==='<'?x:`<span>${x}</span>`).join('')}</div>`;
const src=(f,l)=>`<a href="https://github.com/ya1-oa/ya1-oa.github.io/blob/main/${f}${l?'#L'+l:''}">${f}${l?', line '+l:''}</a>`;
return [
{id:30,t:'Shadow people',needs:[],story:'The figures in TRIPLE BLACK read as black silhouettes because they are dark against brighter backgrounds, with a thin highlight at the edge. This case keeps that look on purpose: silhouette against light, rim light when the background is dark, and clean outlines.',
q:'Why do the black figures look so good, and how do I keep that look on purpose?',
body:`<h3>30.1 Why the figures are black</h3><p>Three things in your code add up:</p><ul><li>Their colours are very dark: <code>#2b2622</code>, <code>#1f1d1b</code>. That’s about 2% of the light.</li><li>The card’s normal lies flat, and your lamps hang overhead. So little of what light there is counts.</li><li><code>draw()</code> gives a cell a line character where its object number differs from its neighbour’s and it’s at least 3% nearer. You get <code>|</code>, <code>_</code>, <code>-</code> and <code>+</code> round a dark middle.</li></ul><p>Nobody chose it, and it’s the best thing on the platform. Now choose it.</p>
<h3>30.2 Silhouette against light</h3><p>This is <b>low-key</b> lighting, from film noir. A silhouette carries who someone is: hair, coat, posture, pace. The eye needs no face for that. But it works only under one condition: <b>the background must be brighter than the figure.</b> So the skill isn’t drawing people. It’s placing lamps, posters and lit tiles <b>behind</b> them.</p>
<p>Measure it. <b>Relative luminance</b> is how bright a colour looks, with green counting most:</p>${eq('Y = 0.2126 r + 0.7152 g + 0.0722 b')}<p>The numbers r, g and b here are real light, before gamma. The <b>contrast ratio</b> between two brightnesses is:</p>${eq('(lighter + 0.05) / (darker + 0.05)')}<p>It runs from 1, the same, to 21, black on white. Web accessibility asks for 4.5 for small text and 3 for large shapes. Hold your figures to 3. Dark coat at 0.02 on a lit wall at 0.18: 0.23 ÷ 0.07 = 3.3. It reads. The same coat on an unlit wall at 0.03 gives 1.14, and he’s gone.</p>
<h3>30.3 Rim lighting</h3><p>If you can’t light the wall, light the <b>edge</b>. A lamp behind someone catches the surface just as it turns away from you. Two parts: how edge-on the surface is, and whether the lamp is behind it.</p>${eq('rim = (1 − N·V)^power × max(0, −V·L)')}<p>V points from the surface to your eye, L to the lamp. If the lamp is on your side, −V·L is negative and there’s no rim. It’s the photographer’s hair light.</p>
<h3>30.4 Outlines</h3><p>An edge is where a neighbour shows something else <b>and you’re in front</b>. Without the second half, both sides draw a line and it comes out double.</p><p>Compare depth as a share, not in metres: 3% nearer. At 2 m that’s 6 cm, and at 20 m it’s 60. A fixed 10 cm would outline the creases on a coat up close and miss whole people far off.</p><p>Store the answer as four bits: left 1, right 2, above 4, below 8. Then the letter is a lookup. A side gives <code>|</code>, the top <code>-</code>, the bottom <code>_</code>, and a corner <code>+</code>. With 95 letters you can do better: <code>/</code> and <code>\\</code> for the two kinds of corner.</p>
<h3>30.5 Silhouettes from a mesh</h3><p>Open <b>People</b> and choose <b>Shadow</b>. That’s a skinned 3D body, filled black, outlined by the same rule. What you gain over the card: a true shape from every side, arms that pass in front of the coat with their own line, a shadow on the floor. What you keep: the mystery. <b>3D doesn’t mean showing more.</b></p>
<h3>30.6 Applying it to the site</h3><ol><li>In ${src('js/tb/places.mjs',185)}, <code>walkers()</code> sets the dark colours. Keep them under 0.03.</li><li>Put light behind the walking lane: lamps near the wall, posters with <code>emit</code>.</li><li>In ${src('js/tb/engine3d.mjs',274)}, <code>draw()</code> picks the outline letters. Change them there first.</li></ol>`,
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
clues:['Two conditions have to be true for an edge. Write them as two questions first.','For edgeLetter, deal with the single directions first. What’s left is corners.','Which way does V point, and which way does L? Draw them for a lamp behind someone’s head.'],
ask:['Your figure vanishes in front of the tunnel. Give two fixes that change nothing about the figure.','Why compare depth as a share and not a distance? When does even that fail?','What does a 3D body add if you fill it black anyway?','How would you outline without object numbers, from depth and normals alone?'],
reads:[['p',96],['s','11.3.4'],['s','11.1.3.3']],also:'Contrast ratio and luminance are defined in WCAG 2, published by the W3C.',
show:()=>{const C=76,R=28,ids=[],dep=[],base=[];for(let r=0;r<R;r++)for(let c=0;c<C;c++){const x=(c-C/2)*.6,y=r;let id=0,d=9;const wall=.12+.8*Math.exp(-(((x-2)/13)**2))*(((r%4===0)||((c+(r>>2)%2*4)%8===0))?.55:1);[[-13,1.05],[-3,1],[8,.9]].forEach(([X,k],i)=>{const u=(x-X)/k,v=(y-3)/k/1.0;const st=[2.2,-1.6,2.6][i];if(Math.hypot(u*1.1,v-2.2)<2.4-(i===1?.5:0)||(v>4.2&&v<15&&Math.abs(u)<2.2+(v-4)*.13)||(v>=14.5&&v<23&&(Math.abs(u-st*(v-14)/9-.6)<.75||Math.abs(u+st*(v-14)/9+.6)<.75)))if(4+i<d){id=i+1;d=4+i}});ids.push(id);dep.push(d);base.push(id?0:r>25?.3:wall)}const e=edges(ids,dep,C,R,.03),col=[];let s='';for(let k=0;k<C*R;k++){const L=ids[k]?edgeLetter(e[k]):RAMP[Math.round(base[k]*9)];s+=L;const v=ids[k]?1:.35+.6*base[k];col.push(v,v*(ids[k]?.82:.66),v*(ids[k]?.55:.36))}return{cols:C,rows:R,chars:s,colors:col}},showNote:'Three shadows on a lit wall. The figures contain no letters at all, only your outline. Where the wall goes dark, see how much weaker they get.'},

{id:31,t:'Interaction: press E',needs:[],story:'Interaction starts with knowing what the player is looking at. This case picks the target with a ray or a view cone, shows the prompt, and runs the action through a small state machine. On the site this lives in js/tb/app.mjs.',
q:'How does the game know what I’m looking at, and what should happen when I press the key?',
body:`<h3>31.1 The current interaction code</h3><p>It’s all in ${src('js/tb/app.mjs',179)}.</p><ol><li><b>Look.</b> About eight times a second, <code>probe()</code> asks the engine what lies at one spot: the middle of the screen, 52% of the way down. That’s <code>E.pick(x, y)</code>: one cell’s ray, and what it hit.</li><li><b>Is it usable?</b> <code>resolve()</code> turns a hit into a target. A person is one. A box with an <code>act</code> is one. A big wall with <code>spots</code> gives the nearest spot within one metre.</li><li><b>Is it close?</b> 4.2 m for things and 5 m for people. Too far is the same as nothing.</li><li><b>Say so.</b> The prompt shows <code>E</code>, or <code>TAP</code> on a phone, and the label.</li><li><b>Act.</b> Pressing E, Enter or space calls <code>use(target)</code>. That reads <code>act.type</code>: <code>obj</code> opens a board, <code>enter</code> goes into a venue, <code>travel</code> opens the map.</li></ol>
<h3>31.2 Making an object interactive</h3><p>On your site a usable thing is only a box with two more facts:</p><pre>box(W, [x0, y0, z0], [x1, y1, z1], material,
    { act: { type: 'obj', id: 'slate' }, label: 'ON THE SLATE' });</pre><p>The <code>id</code> must exist in <code>OBJECTS</code>, in ${src('data/tb-world.mjs')}. To talk to someone, add them to that place’s <code>people</code> there, with a name, a hello and topics, and stand them in the room with <code>npc()</code>. <b>That’s the entire recipe.</b></p>
<h3>31.3 Picking by ray or by cone</h3><p>A single ray is honest, but mean: it misses a doorknob by a centimetre. Case 13’s <code>lookingAt</code> uses a cone, which is kind but may choose things behind a wall. Do both: ray first, then a narrow cone, then check the line is clear with a second ray.</p>
<h3>31.4 Input modes</h3><p>While a board is open, W shouldn’t walk you. While a train ride plays, nothing should respond. So the game is always in exactly <b>one</b> mode: <code>walk</code>, <code>focus</code>, <code>talk</code> or <code>cut</code>. Every key asks the mode first. It’s a state machine, as in case 19.</p><p>Without it you get a pile of true-or-false flags, and one day two are true together: you’re reading a poster while walking into the tunnel.</p>
<h3>31.5 Approaching a target</h3><p>Your boards feel good because the camera <b>walks up to them</b>. How far away must you stand so that a board w wide and h high fills the view? Half of it has to fit inside half the view:</p>${eq('distance = max( h/2 ÷ tf ÷ 0.8,  w/2 ÷ (tf × aspect) ÷ 0.9 )')}<p>tf is the slope of the view’s top edge, which is 1 ÷ zoom in this book. 0.8 and 0.9 leave a margin. Stand that far along the board’s normal and look back along it.</p>
<h3>31.6 Turning by the shortest angle</h3><p>From 350° to 10° is 20°, not 340. Take the difference, then add or remove full turns until it lies between −π and π. It’s the quaternion bug from case 25, in one dimension.</p><p>Move with ease in and out (case 18), and <b>remember where you came from</b>, so closing the board puts you back.</p>
<h3>31.7 Feedback details</h3><ul><li><b>Press, not hold.</b> One E, one action. Case 19.</li><li><b>Don’t flicker.</b> Keep the old target for a tenth of a second after it’s lost.</li><li><b>Say what will happen.</b> “TALK TO THE KEEPER” beats “E”.</li><li><b>Always a way out.</b> Escape, walking away, or tapping outside.</li><li><b>Not only keys.</b> The prompt on your site is also a button. Keep that.</li><li><b>Answer within 100 ms.</b> A sound, a highlight, anything.</li></ul>`,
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
clues:['A share of a wide wall is a longer way than the same share of a high one. What do you multiply by?','nextMode: write the table on paper as a grid, modes down and events across. Fill every box.','stepUp: which way does someone look when they face a wall whose normal is n?'],
ask:['Why is a mode better than four true-or-false flags?','The prompt flickers at the edge of a poster. Two different fixes?','How would you support a controller, touch and a keyboard without writing the action three times?','Somebody can use a door through a wall. What did you forget?'],
reads:[['p',472],['s','9.5.4.1'],['s','9.5.8'],['s','13.3.7.1'],['s','16.5.4']]},

{id:32,t:'Posters',needs:[],story:'The posters in TRIPLE BLACK are pictures mapped onto wall boxes; some are drawn in code (js/art.mjs) and some are image files in 3blak/tex/. This case covers designing a poster that reads at a distance, making it, and placing it on a wall.',
q:'How do I design a poster that works at ten metres, and get it on the wall?',
body:`<h3>32.1 One idea per poster</h3><ol><li><b>Write one sentence.</b> What should someone feel or do? Cut it until it hurts.</li><li><b>Draw twenty thumbnails,</b> each the size of a stamp, in ten minutes. The first five are everybody’s ideas. Yours start after that.</li><li><b>Choose one big thing.</b> A shape, a face in profile, a word. It takes more than half the sheet.</li><li><b>Set three levels.</b> Seen from across the platform, from two metres, and up close. Title, line, details. If two compete, one is wrong.</li><li><b>Limit the colour.</b> Black, bone and one neon. Your identity already says so, in ${src('js/tb/art.mjs')}: black ground, one neon for each line, the profile facing up and right.</li><li><b>Squint.</b> Blur your eyes, or shrink it to 40 pixels. If the idea survives, it’s a poster.</li></ol>
<h3>32.2 Layout grids</h3><p>Margins, columns and the gaps between them, so things line up without measuring each one:</p>${eq('column = (width − 2·margin − (n − 1)·gap) / n')}<p>Type sizes come from one ratio. Start at 16 and multiply by 1.5: 16, 24, 36, 54, 81. Sizes that are nearly the same look like mistakes. Clearly different ones look like decisions.</p>
<h3>32.3 Legibility at distance</h3><p>You have a hard limit here: letters. From case 29, how tall something is on screen is rows/2 × zoom × height ÷ distance. A word made of letters needs about <b>five cells of height</b> before you can read it. So on 72 rows at zoom 1.3, a title 0.4 m high can be read to:</p>${eq('36 × 1.3 × 0.4 / 5 = 3.7 m')}<p>Want it read from 8 m? Make it 0.85 m high. Now you know why posters in games shout. Detail is for when they press E and step up.</p>
<h3>32.4 Making the image</h3><p>Anything that makes a JPG works: pencil and phone camera, collage and scanner, Procreate, Figma, or code. Draw at twice the size you’ll use. Yours are read by letters, so <b>shapes and contrast matter and texture doesn’t</b>. 512 pixels on the long side is plenty.</p><p>Two ways in code, both already in your site. <code>E.load(name, url)</code> brings in a picture. <code>E.paint(name, w, h, draw)</code> runs your drawing once. Use paint for anything with words, since you can change it without opening another program.</p>
<h3>32.5 Placing it in the world</h3><p>In ${src('js/tb/places.mjs',183)}:</p><ol><li>Save it as <code>3blak/tex/myposter.jpg</code>.</li><li>Add its width ÷ height to <code>ASPECT</code> near the top: <code>myposter: 0.7</code>. That list is also what gets loaded.</li><li>In the station’s builder: <code>poster(W, 'myposter', z, y, h)</code>. z is how far down the platform, y how high the bottom edge is, h the height in metres.</li><li>To make it usable, add <code>{ act: …, label: … }</code> at the end (case 31).</li></ol><p>The poster is a box 4 cm thick, standing off the wall. Lay a picture exactly <b>on</b> a wall and both are at the same distance. Rounding decides the winner cell by cell, and it crawls. That’s <b>z-fighting</b>.</p>
<h3>32.6 In the workshop</h3><p>Choose <b>Add a picture</b> in the workshop. It appears on the practice platform, replacing the first poster, and as <code>s.station.textures.get('mine')</code>. Try it at three distances before you touch the real site.</p>
<h3>32.7 Credit</h3><p>Use your own work, or work you have permission for, and name the artist on the poster. It’s rule 3 of the Code.</p>`,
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
clues:['Four columns have how many gaps between them?','fitSize needs only one measurement and one division.','wrapText: when the next word doesn’t fit, two things happen. What are they?'],
ask:['Defend your poster in one sentence. If you need two, what would you cut?','What is z-fighting, and why does distance make it worse?','Why does a title need to be bigger in this engine than on a real wall?','When would you paint a texture in code and when load a picture?'],
reads:[['p',99],['s','11.1.2.5'],['s','11.1.4.8']],
show:()=>{const C=76,R=32,g=Array(C*R).fill(' '),col=new Float32Array(C*R*3),put=(x,y,c,k)=>{if(x>=0&&x<C&&y>=0&&y<R){g[y*C+x]=c;col.set(k,(y*C+x)*3)}},B=[.9,.88,.8],A=[1,.69,0],X=16,W=44;for(let y=0;y<R;y++){put(X,y,'|',B);put(X+W,y,'|',B)}for(let x=X;x<=X+W;x++){put(x,0,'-',B);put(x,R-1,'-',B)}for(let y=2;y<19;y++)for(let x=X+2;x<X+W-1;x++){const u=(x-X-W/2)*.6,v=y-10.5,r=Math.hypot(u,v);if(r<7.6&&!(v>0&&Math.floor(v)%2===0))put(x,y,r<5?'@':'#',A);const beam=Math.abs(u)<(y-10)*.5&&y>10;if(beam&&r>=7.6)put(x,y,'.',B)}const m=s=>s.length;const cs=columns(W-1,3,2,3);const title=wrapText('LAST LINE HOME',12,m);title.forEach((l,i)=>[...l].forEach((c,k)=>put(X+Math.round(cs[0][0])+k*2,21+i*2,c,B)));wrapText('every train stops here eventually',16,m).forEach((l,i)=>[...l].forEach((c,k)=>put(X+Math.round(cs[0][0])+k,27+i,c,A)));return{cols:C,rows:R,chars:g.join(''),colors:col}},showNote:'A rough poster set with your columns and wrapping: one shape, one colour, three levels. Yours will be better.'},

{id:33,t:'WILTED: making the title sequence',needs:[],story:'WILTED is one of the title sequences in js/tb/sequences.mjs, played on a television in the world. This case covers how the sequence works now, how to make your own frames and timing, and how to play it on the set or full screen.',
q:'How do I make the WILTED sequence myself, and play it on the set in the room?',
body:`<h3>33.1 How the sequence works now</h3><p>WILTED isn’t a video file. It’s a function of time: <code>SEQ.wilted(ctx, W, H, t, v)</code> in ${src('js/tb/sequences.mjs',64)}. Give it a moment and it draws that moment. The same t always gives the same picture, so it can loop, pause, scrub, and give you a still for the poster. That’s why <code>drawPoster</code> is only the last frame.</p><p>What’s in those eight seconds: a near-black green ground, 1,400 specks of noise, a soft band rolling down, <code>PLAY</code> blinking and a time code. At 1.6 s the title fades in three times, in red, blue and white, slightly apart. Now and then it jumps sideways. Six strips of the picture slip. Dark lines every third row. At 5.2 s, the question appears.</p><p>Look at the noise: <code>rnd((t * 30) | 0)</code>. The random numbers are seeded by the <b>frame number</b>. Random to the eye, and the same every time. That’s how you keep chaos under control.</p>
<h3>33.2 Playing it on the television</h3><ol><li><code>LIVE.seq(E, 'wilted', m)</code> makes a <b>live texture</b>: a 320 × 180 canvas, redrawn 12 times a second.</li><li>The engine copies its pixels into memory.</li><li>A thin box in front of the set has <code>tex: 'seq-wilted'</code> and <code>glow</code>, so it lights itself.</li><li>Rays that hit the box read the picture, like any poster.</li></ol><p>So a television is a poster that changes. In the WILTED room the set plays <code>intro-wilted</code>, a longer reel: film leader, title card, sequence, then the teaser. Sit in the chair or press E on the tape, and case 31 walks you up to it and shows the full-size version.</p>
<h3>33.3 Making your own sequence</h3><ol><li><b>Say what it’s about</b> in one line. Not what happens: what it <b>feels</b> like. The word is <i>wilted</i>. What droops? What was fresh? Who forgot to water it?</li><li><b>Three pictures.</b> Beginning, turn, end. Draw them on index cards. If card two doesn’t change how you see card one, find another.</li><li><b>Storyboard</b> six to ten frames on paper, with seconds written under each.</li><li><b>Animatic.</b> Show only grey boxes, at the right times, with a rough sound. Watch it twenty times. Fix the timing <b>now</b>. It’s the cheapest it will ever be.</li><li><b>Choose a language.</b> For example: nothing moves smoothly, everything moves down, the green is the only colour alive.</li><li><b>Build shot by shot,</b> roughest first.</li><li><b>Sound last, but not least.</b> Case 35.</li><li><b>Leave it for a night.</b> Then cut a fifth.</li></ol><p>Code helps you draw it. Nobody can tell you what it means. I won’t suggest the images, because this one should be yours.</p>
<h3>33.4 Timing and easing</h3><p><b>A part of time.</b> Almost everything is “from here, for this long”, as a number from 0 to 1:</p>${eq('part = clamp( (t − start) / length )')}<p>Feed it through ease (case 18) and use it for position, size, brightness or droop.</p><p><b>Stagger.</b> Give each letter the same move, starting a little later than the last. Six letters, each taking 0.5 s, 0.1 s apart: the last starts at 0.5 s and ends at 1.0 s.</p><p><b>On twos.</b> Film runs at 24 frames a second. Hand animation often holds each drawing for two: 12 new pictures a second. It looks made by hand, because it is how hands make it. Round the time down before drawing:</p>${eq('held = floor(t × 24 / 2) × 2 / 24')}<p><b>Shots.</b> Keep a list of cuts. Find which shot t is in, and how far into it. Then each shot is a small function that starts at 0.</p>
<h3>33.5 Adding it to the site</h3><ol><li>Replace the body of <code>wilted(ctx, W, H, t, v)</code>. Keep the name and the five inputs.</li><li>Draw from W and H, never from fixed pixels. It’s shown at 320 × 180 on the set, full size up close, and upright for the poster.</li><li>Make the last moment, t = 8, a good still. It becomes the poster.</li><li>Use a seed for randomness, never <code>Math.random()</code>.</li></ol>
<h3>33.6 In the workshop</h3><p>The practice platform has a television. Its texture is <code>s.station.textures.get('tv')</code>, 64 × 48. Write r, g, b into its <code>d</code> list each frame and the set plays it. You can also fill the screen with the sequence by itself, then press <b>Record 8 seconds</b> to save a real video for your channel.</p>`,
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
clues:['stagger is part with a different start. What start?','held: turn time into a frame number, then into a drawing number, then back.','For seeded, look at rnd in sequences.mjs: multiply, add, keep 32 bits. Math.imul helps. Mix the seed well first, or neighbours look alike.'],
ask:['Why is a function of time better here than a video file? When is it worse?','Why seed the noise by frame number and not once at the start?','Your title animation looks cheap. What do you check before adding anything?','What do you lose and gain by animating on twos?','Explain your storyboard: what changes between card one and card three?'],
reads:[['s','12.1.1'],['s','12.4.1.3'],['s','8.5.4']],also:'For timing and spacing, study Richard Williams, The Animator’s Survival Kit, and Frank Thomas and Ollie Johnston’s twelve principles.',
show:()=>{const C=76,R=26,L=[['THE','LIGHT','IS'],['STILL','ON']],g=Array(C*R).fill(' '),col=new Float32Array(C*R*3);const strip=[.15,.75,1.5,3.1];strip.forEach((T,f)=>{const t=held(T,24,2),ox=f*19,sh=shotAt([1.2,2.4],t),r=seeded(Math.floor(t*24));for(let x=0;x<18;x++){g[ox+x]='=';g[(R-1)*C+ox+x]='='}for(let i=0;i<26;i++){const x=1+Math.floor(r()*16),y=2+Math.floor(r()*(R-4));g[y*C+ox+x]='.';col.set([.3,.34,.3],(y*C+ox+x)*3)}const w=sh.i===0?'ARRIVALS':'DELAYED';[...w].forEach((c,i)=>{const p=stagger(i,sh.local,.1,.4,.08);if(p<=0)return;const y=Math.round(4+(1-(1-p)**2)*8),k=y*C+ox+5+i;g[k]=p<1?'|':c;col.set([1,.7*p+.2,.3*p],k*3)});const tc=`${t.toFixed(2)} s`;[...tc].forEach((c,i)=>{g[(R-3)*C+ox+6+i]=c;col.set([.6,.9,.7],((R-3)*C+ox+6+i)*3)})});for(let k=0;k<C*R;k++)if(g[k]==='=')col.set([.45,.45,.4],k*3);return{cols:C,rows:R,chars:g.join(''),colors:col}},showNote:'Four moments of a station sign, timed by your functions. It’s a test card, not an idea for WILTED.'},

{id:34,t:'Resolution as a style',needs:[],story:'The number of characters across the screen sets both the detail and the cost. This case treats resolution as a design decision: cell size, posterisation, dithering and palettes, and choosing a low or high setting deliberately.',
q:'How do I choose how much detail to show, and make less look like a decision?',
body:`<h3>34.1 Four controls</h3><p>People say resolution as if it were one thing. It’s four, and each changes the mood on its own.</p><ol><li><b>Cells.</b> How many letters across. 40 is a nightmare, 80 a comic, 160 an engraving, 240 nearly a photograph.</li><li><b>Samples.</b> How many looks inside each cell. One is harsh and sparkly. Six can follow shape.</li><li><b>Tones.</b> How many levels of brightness. Three is a woodcut. Ten is a drawing.</li><li><b>Time.</b> How many pictures a second. Eight is stop-motion. Sixty is glass.</li></ol>
<h3>34.2 Cell size</h3><p>Choose the letter height in pixels and everything follows. A letter is about 0.6 as wide as it is tall:</p>${eq('rows = height / letter','cols = width / (letter × 0.6)')}<p>On your site it’s one line: <code>base</code> in <code>layout()</code>, ${src('js/tb/engine3d.mjs',115)}: 6.2 on phones, 8 on small windows, 9 on large. Change 9 to 18 and look. The work falls to a quarter.</p><p>Small letters on a phone are hard to <b>read</b>, but a picture isn’t read. Keep anything that must be read, such as names and prompts, as real text on top. Your site does that with its tags and boards.</p>
<h3>34.3 Posterisation</h3><p>Round brightness to a few steps:</p>${eq('out = round(v × (n − 1)) / (n − 1)')}<p>Smooth fades turn into <b>bands</b> with hard edges. Sometimes that’s the look. Sometimes it’s an ugly stripe across a fog.</p>
<h3>34.4 Dithering</h3><p>Add a small, regular pattern before rounding, and the eye averages neighbours into the missing tones. The usual pattern is Bayer’s, here 4 × 4:</p>${eq('0 8 2 10')}${eq('12 4 14 6')}${eq('3 11 1 9')}${eq('15 7 13 5')}<p>Turn each number k into (k + 0.5)/16 − 0.5, divide by the number of steps, add it, then round. A flat grey of 0.5 with two tones becomes a perfect chessboard. The numbers are spread so that each new one lands as far as possible from the last.</p><p>An ordered pattern looks like a machine. Noise looks like film grain. Noise that changes every frame looks alive, or ill.</p><p><b>Trap.</b> Fix the pattern to the screen, and a moving world slides behind it like a dirty window. Fix it to surfaces and it swims as they shrink. The game <i>Return of the Obra Dinn</i> took a great deal of work to solve exactly this. Its developer, Lucas Pope, wrote about it in public.</p>
<h3>34.5 Palettes</h3><p>Snap each colour to the nearest of a few. Five colours, chosen well, make a place. Your lines already have one neon each. <b>One palette per line</b> would tell people where they are without a sign.</p>
<h3>34.6 Styles as presets</h3><pre>const STYLES = {
  central:  { letter: 8,  samples: 6, tones: 10, fps: 60 },   // clear, alive
  horizon:  { letter: 22, samples: 1, tones: 3,  fps: 12 },   // coarse, uneasy
  memory:   { letter: 12, samples: 6, tones: 4,  fps: 24 }    // soft bands
};</pre><p>Change one as the story changes. Let the letters grow when the lights fail. <b>Coarseness is a feeling,</b> and you can fade it like music.</p>
<h3>34.7 Choosing a resolution</h3><ul><li><b>Go higher</b> for murals, faces and quiet places where people stop.</li><li><b>Go lower</b> for speed, fear, distance and memory.</li><li><b>Mix</b> inside one picture: draw the world at 80 across and one poster at 160. The eye goes straight to it.</li></ul><p>And keep the choice apart from performance. Case 20 lowers the count when the phone is slow. If the style is also 40 across, players can’t tell art from trouble.</p>`,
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
clues:['posterise: how many steps lie between n tones?','Write the pattern as a flat list of 16 and find the index from x and y. Negative x needs care, and never happens here.','If the averages are off near the ends, are you holding the result between 0 and 1?'],
ask:['Name the four dials, and choose settings for Horizon. Defend each one.','Why does dithering work on your eye, and when does it fail?','What goes wrong when a dither pattern is fixed to the screen and the camera moves?','How do you stop automatic performance scaling from fighting your art?'],
reads:[['p',95],['s','11.2.6'],['s','11.3.2']],also:'The pattern is from Bryce Bayer’s 1973 paper. Lucas Pope documented the Obra Dinn dithering on the TIGSource forums.',
show:()=>{const C=76,R=30,g=[],col=[],f=(x,y)=>{const u=(x-.5)*2,v=(y-.5)*2,r=Math.hypot(u,v);if(r<.78){const z=Math.sqrt(.61-Math.min(.61,r*r));return Math.max(.06,(-u*.6-v*.55+z*.75))}return .12+.35*y};for(let r=0;r<R;r++)for(let c=0;c<C;c++){const p=Math.min(3,Math.floor(c/19)),x=c%19,y=r;if(x===18){g.push(' ');col.push(0,0,0);continue}let v;if(p===0){const X=Math.floor(x/6)*6+3,Y=Math.floor(y/4)*4+2;v=f(X/18,Y/R)}else v=f((x+.5)/18,(y+.5)/R);if(p===1)v=posterise(v,3);if(p===2)v=dither(v,3,x,y);g.push(RAMP[Math.round(Math.max(0,Math.min(1,v))*9)]);const P=[[1,.7,.35],[.3,1,.7],[.95,.9,.8],[1,.45,.4]][p];col.push(...P.map(q=>q*(.35+.65*v)))}return{cols:C,rows:R,chars:g.join(''),colors:col}},showNote:'One ball, four styles: coarse cells, three tones, three tones dithered, and everything at full detail.'},

{id:35,t:'Recording and building sound effects',needs:[],story:'Sound effects can be recorded or built from simple synthesis rather than generated. This case covers recording with a phone, layering, envelopes, variation, seamless loops and levels, then playing them in the game. The site builds its sounds live in js/tb/sound.mjs.',
q:'How do I make sound effects that belong to this place, without a generator making them for me?',
body:`<h3>35.1 Where sounds may come from</h3><p>No generated sound. Everything you hear in TRIPLE BLACK is either <b>recorded</b> by you, <b>built</b> by you from first principles, or <b>borrowed</b> with permission and named. All three have a person behind them. That’s audible.</p><p>Today your site does the second, and only that: ${src('js/tb/sound.mjs')} makes every tone from oscillators and noise. It’s honest work and it sounds a little thin. Recordings will give it weight.</p>
<h3>35.2 Recording with a phone</h3><ol><li><b>Quiet first.</b> Fridge off, windows shut, phone on flight mode. A wardrobe full of coats is the best booth you own.</li><li><b>Close.</b> A hand’s width away, a little to the side so that moving air misses the microphone.</li><li><b>Lossless.</b> On an iPhone, set Voice Memos to Lossless in Settings. Compressed files lose the crispness you’re after.</li><li><b>Say what it is</b> at the start: “spoon on radiator, take three”. You’ll thank yourself.</li><li><b>Five takes of everything,</b> each a bit different.</li><li><b>Thirty seconds of the room</b> doing nothing. That’s <b>room tone</b>, and it’s the glue under everything.</li></ol>
<h3>35.3 Foley sources</h3><p>Foley artists ask what a thing <b>sounds</b> like, not what it <b>is</b>.</p><ul><li><b>Steps on wet tile:</b> a damp cloth patted on a tray. Heel, then toe.</li><li><b>Train far off:</b> an office chair rolled over floorboards, slowed to a third.</li><li><b>Doors:</b> a bicycle pump, then a book shut.</li><li><b>Rail ticking:</b> a spoon on a radiator, or a cooling oven tray.</li><li><b>Fluorescent lamp:</b> an electric toothbrush against a glass, held back.</li><li><b>Televisions in WILTED:</b> a detuned radio, and tape run between two fingers.</li><li><b>A crowd:</b> four friends reading different pages in a stairwell.</li></ul><p>Slowing a sound makes it <b>bigger</b>, because large things move slowly. Playing at half speed drops it an octave. A speed of 2^(n/12) shifts it n semitones.</p>
<h3>35.4 Layering</h3><p>One sound rarely carries. A good door has three: the <b>hit</b> (short, sharp), the <b>body</b> (what it’s made of) and the <b>tail</b> (the room it’s in). Take each from a different recording, line up the starts, and cut the low end from all but one so they don’t turn to mud.</p>
<h3>35.5 Envelopes</h3><p>A made sound has a pitch and a shape over time. The shape matters more. <b>Attack</b>, how fast it arrives. <b>Decay</b>, how fast it drops to <b>sustain</b>, the level it holds. <b>Release</b>, how it leaves. A drum has a 2 ms attack and no sustain. A drone has a slow one and holds for ever.</p><p>A footstep from nothing: noise with a 2 ms attack and a 60 ms fall, through a low-pass filter. Quick, dull, believable. It’s your placeholder until the recording is ready.</p>
<h3>35.6 Variation</h3><p>Play one footstep over and over and it becomes a <b>machine gun</b>. Keep four or five takes. Choose at random, but <b>never the one you just played</b>. Vary speed by 4% and loudness by a decibel or two.</p>
<h3>35.7 Seamless loops</h3><p>A loop clicks when its end doesn’t meet its start. Fade the last moments into the first ones:</p>${eq('out[i] = head[i] × √p + tail[i] × √(1 − p)')}<p>Square roots keep the loudness level when the two parts are unrelated, as in case 12. p runs from 0 to 1 across the fade.</p>
<h3>35.8 Mixing levels</h3><p>Digital sound stops dead at 1. Beyond it you get <b>clipping</b>, a harsh crackle. <b>Normalise</b>: scale so that the loudest moment sits just under, commonly −1 dB. Decibels are a ratio:</p>${eq('level = 10^(dB / 20)')}<p>−1 dB is 0.891. −6 dB is 0.501. Leave space in the mix. In a station that’s always loud, nothing is.</p>
<h3>35.9 Using recorded libraries</h3><p>freesound.org has recordings by real people. Look at the licence. <b>CC0</b>: use freely. <b>CC BY</b>: use, and name them. <b>CC BY-NC</b>: not if you sell. Keep a file called <code>CREDITS.md</code> from the first day, with the name, the link and the licence of each.</p>
<h3>35.10 Playing sounds in the game</h3><p>Trim, fade, normalise and save as WAV while you work. Then choose <b>Add a recording</b> in the workshop. Return it from your frame like any sound:</p><pre>sounds: [{ kind: 'sample', name: 'step 1', left: 0.4, right: 0.6, speed: 1.02 }]</pre><p>Loudness and left and right come from case 12. In the site, the buttons at the top still decide whether sound is on. Nothing should ever play before someone asks.</p>`,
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
clues:['adsr has five stretches of time. Draw it, then write one line for each.','seamless: which part of the old sound ends up at the start of the new one?','A DataView writes numbers into bytes for you. Its last argument says which byte goes first.'],
ask:['Why do square roots keep the level steady in a crossfade? When would a straight one be right?','Your footsteps sound like a machine gun. Three fixes?','What happens above level 1, and why can’t you repair it afterwards?','Choose the three sounds that say “Central Station” with your eyes shut. How will you record each?','Why does slowing a sound make it feel large?'],
reads:[['s','14.1.3'],['s','14.3.2.1'],['s','14.5.1'],['s','14.4.4.2']],also:'Ric Viers, The Sound Effects Bible, is the standard practical book on recording your own.'}
]})());
