// Cases 22 to 29: people. First the cards the site draws today, then bodies, motion, faces and crowds.
window.CASES.push(...(()=>{
const eq=(...a)=>`<div class="scroll eq">${a.map(x=>x[0]==='<'?x:`<span>${x}</span>`).join('')}</div>`;
const tb=(h,...r)=>`<div class="scroll"><table class="tb"><thead><tr>${h.map(x=>`<th>${x}</th>`).join('')}</tr></thead><tbody>${r.map(q=>`<tr>${q.map(x=>`<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
return [
{id:22,t:'Billboard people: how the site draws them now',needs:[3],story:`The site draws people as flat pictures on upright cards that turn to face the camera. This case follows one person from drawing to screen through the site’s own code, measures how far the feet slide, and finds a better way to sample the picture. Gregory describes this kind of animation in 12.1.1 and foot sliding in 12.11.4.`,
q:`What does the site do, step by step, to show a person on a platform, and where does it go wrong?`,
body:`<h3>22.1 From drawing to screen</h3><ol><li><b>Draw.</b> <code>paint()</code> in <code>js/tb/people.mjs</code> draws a figure in white on a hidden canvas of 48 × 112 pixels: lines for limbs, a shape for the coat, an ellipse for the head, and one of eight kinds of hair, hat or bag. Lengths are in hundredths of the height.</li><li><b>Keep the mask.</b> <code>sprite()</code> keeps one byte for each pixel, the coverage. 48 × 112 = 5,376 bytes.</li><li><b>Remember it.</b> The key is kind, picture number and pose. Eight kinds with eight walking pictures are 64 masks, 344,064 bytes.</li><li><b>Place it.</b> <code>walkers()</code> in <code>places.mjs</code> gives each person a position, a width of 0.62 m, a height of 1.74 m, a dark colour and a speed between 0.9 and 1.5 m/s.</li><li><b>Test it.</b> <code>cast()</code> tests each ray against each card, reads the mask, and goes on if the value is too low.</li><li><b>Colour it.</b> The hit is lit, fogged and turned into a character by <code>draw()</code>, with a line character where a nearer object meets a farther one.</li></ol>
<h3>22.2 What this does well</h3><p>Before you replace code, write down what it gets right, or the new version may lose it.</p>
<ul><li>A card competes by distance on every ray. So a pillar hides exactly the part of a person that is behind it.</li><li>The mask is a yes or no, so nothing has to be sorted. Blending would need the cards from back to front.</li><li>It needs no modelled body and no download.</li><li>Ten metres away, with 72 rows and zoom 1.3, a person is 36 × 1.3 × 1.74/10 = 8 characters tall. A detailed face couldn’t be shown there anyway.</li></ul>
<h3>22.3 The dark figures are a choice to keep</h3><p>Dark coats in front of lit tiles, with line characters round them, give the place its look. None of the repairs below should change it. Case 30 works out why it reads, so that it can be controlled.</p>
<h3>22.4 What goes wrong, and why</h3><div class="scroll"><table class="tb"><thead><tr><th>Seen</th><th>Cause</th><th>Repair</th></tr></thead><tbody><tr><td>light on a person changes as you move</td><td>one normal, which follows the eye</td><td>a normal for each texel, case 23</td></tr><tr><td>no people in the wet floor</td><td>reflected rays leave people out</td><td>test the cards, turned towards the bounce point</td></tr><tr><td>feet slide</td><td>the picture depends on time</td><td>make it depend on distance, below</td></tr><tr><td>a side view walks towards you</td><td>one drawing for all directions</td><td>eight directions, case 23, or a body</td></tr><tr><td>distant figures sparkle</td><td>one texel is read for a whole cell</td><td>average the area, below</td></tr><tr><td>the walk is jerky</td><td>at 1.2 m/s, 1.08 cycles a second × 8 pictures = 8.6 a second</td><td>more pictures, or a skeleton</td></tr></tbody></table></div>
<h3>22.5 Which way does a card face?</h3><ul><li><b>Upright, towards the eye:</b> case 16. Each card has its own directions. Right for people.</li><li><b>Upright, against the camera’s forward:</b> all cards share the same directions, which is cheaper. A card that you see at an angle a from the centre is turned away from you by a.</li><li><b>Fully towards the eye:</b> it tips up and down as well. Right for smoke and sparks. A person seen from a balcony would lean back.</li></ul>
<p>For the third: normal = unit(eye − C), right = the case 16 right from its horizontal part, and up = the cross product that makes the three a set with the handedness of case 3. Check it with the eye level: up must be (0, 1, 0).</p>
<h3>22.6 How far do the feet slide?</h3><p>Take a foot that swings a distance r in front of the hip and r behind it. While it is on the ground it goes from front to back, 2r relative to the body. If it doesn’t slide, the body moves forward 2r in that time. A cycle has two such steps, one for each foot, so the honest distance for a cycle is 4r.</p>
<p>In <code>paint()</code> the foot swings 9 hundredths of the height: r = 0.09 × 1.74 = 0.157 m, so 4r = 0.626 m. In <code>places.mjs</code> the phase grows by speed × 0.9 a second, so a cycle covers 1/0.9 = 1.11 m. The rest is sliding: 1 − 0.626/1.11 = 0.44.</p>
<div class="scroll eq"><span>phase = fraction of (distance / stride),   stride = 4r</span></div>
<p>Using distance fixes the variation with speed. Using 4r as the stride fixes the sliding. Walking backwards makes the distance fall, so take the fraction with <code>floor</code>, as in case 15.</p>
<h3>22.7 Reading an area</h3><p>A cell at a distance covers many texels. At 10 m a figure is 8 cells tall and 112 texels, so each cell is 14 texels tall. Reading the one in the middle is what makes it sparkle. We want the average.</p>
<p>Case 15’s smaller copies give averages of squares. A <b>summed-area table</b> gives the average of any rectangle in four reads. Let S(x, y) be the sum of all texels to the left of x and above y. Then</p>
<div class="scroll eq"><span>sum = S(x₁, y₁) − S(x₀, y₁) − S(x₁, y₀) + S(x₀, y₀)</span></div>
<p>The left strip and the top strip are subtracted, and the corner they share was subtracted twice, so it is added once. This is F4’s prefix sum in two directions. Build it in one pass:</p>
<div class="scroll eq"><span>S(x+1, y+1) = a(x, y) + S(x, y+1) + S(x+1, y) − S(x, y)</span></div>
<p>A row and a column of zeros at the start remove the special cases. The totals need more bits than the mask: 1024 × 1024 × 255 is just under 2<sup>28</sup>.</p>
<p>The average of a mask isn’t yes or no. In characters, 0.3 can be shown as a lighter one.</p>
<h3>22.8 How many tests</h3><p>A screen of 188 × 72 is 13,536 rays. With 12 people that is 162,432 card tests in a frame, nearly all misses. Instead, project the corners of each card, as in case 8, and test only the cells inside that rectangle. A person 8 cells tall is about 5 wide, with characters 0.6 as wide as they are tall: 40 cells instead of 13,536. Case 8’s change of loop order again.</p>`,
ex:`// A different problem: rainfall between any two days, in constant time.
const rain = [3, 0, 5, 2, 8, 1];
const total = [0];
for (const r of rain) total.push(total[total.length - 1] + r);
const between = (a, b) => total[b] - total[a];   // days a up to, not including, b
between(1, 4);   // 0 + 5 + 2 = 7
total;           // [0, 3, 3, 8, 10, 18, 19]`,
contract:`<ul><li><code>cardBasis(pos, cam, mode)</code> returns <code>{right, up, normal}</code>, unit arrows. <code>cam</code> is <code>{pos, yaw, pitch}</code>. Modes: <code>'eye'</code> (upright, facing the eye), <code>'screen'</code> (upright, facing against the camera’s flat forward), <code>'full'</code> (facing the eye, tipping too). Right is always the viewer’s right.</li><li><code>facesLeft(travel, right)</code>: true if the person is heading towards the viewer’s left.</li><li><code>walkPhase(distance, stride)</code> from 0 up to 1. Stride is the distance covered by one full cycle. It must work for walking backwards.</li><li><code>footSkate(travelPerCycle, reach)</code>: the share of the journey that is sliding, from 0 to 1, when each foot swings <code>reach</code> each way.</li><li><code>sumTable(a, w, h)</code>: a list of (w + 1) × (h + 1) totals, row by row, with zeros along the top and left.</li><li><code>boxMean(table, w, x0, y0, x1, y1)</code>: the average over columns x0 to x1 and rows y0 to y1, not including x1 and y1. Empty areas give 0.</li></ul>`,
stub:`function cardBasis(pos, cam, mode) {
  return { right: [1, 0, 0], up: [0, 1, 0], normal: [0, 0, -1] };
}

function facesLeft(travel, right) {
  return false;
}

function walkPhase(distance, stride) {
  return 0;
}

function footSkate(travelPerCycle, reach) {
  return 0;
}

function sumTable(a, w, h) {
  return new Float64Array((w + 1) * (h + 1));
}

function boxMean(table, w, x0, y0, x1, y1) {
  return 0;
}
`,
trace:[['A person 1.74 m tall, 10 m away, on 72 rows at zoom 1.3. Height in letters (1 decimal) =',()=>Math.round(72/2*1.3*1.74/10*10)/10],['Stride 1.4 m. After 3.5 m the phase is',()=>walkPhase(3.5,1.4)],['Travel 1.0 m a cycle, legs reach 0.2 m each way. The share that slides =',()=>footSkate(1,.2)],['The grid 1 2 / 3 4. The bottom right entry of its sum table =',()=>{const s=sumTable([1,2,3,4],2,2);return s[s.length-1]}]],
tests:[['All three modes give unit arrows, square to each other',()=>{const c={pos:[1,4,-3],yaw:.4,pitch:-.5};for(const m of['eye','screen','full']){const b=cardBasis([2,0,5],c,m),k=[b.right,b.up,b.normal];for(let i=0;i<3;i++)for(let j=0;j<3;j++)if(!_near(k[i][0]*k[j][0]+k[i][1]*k[j][1]+k[i][2]*k[j][2],i===j?1:0))return false}return true}],
['Upright cards stay upright. The full one looks straight at you',()=>{const c={pos:[0,5,0],yaw:0,pitch:-.6},e=cardBasis([0,0,5],c,'eye'),f=cardBasis([0,0,5],c,'full'),q=Math.SQRT1_2;return _same(e.up,[0,1,0])&&_same(e.normal,[0,0,-1])&&_same(f.normal,[0,q,-q])&&f.up[1]>0&&_same(f.right,[1,0,0])}],
['Facing the eye differs from facing the screen away from the centre',()=>{const c={pos:[0,1,0],yaw:0,pitch:0},e=cardBasis([4,0,4],c,'eye'),s=cardBasis([4,0,4],c,'screen');return _same(s.normal,[0,0,-1])&&_same(e.normal,[-Math.SQRT1_2,0,-Math.SQRT1_2])&&_same(s.right,[1,0,0])}],
['The same walk faces left from one side of the track and right from the other',()=>{const p=[0,0,10],a=cardBasis(p,{pos:[5,1.6,10],yaw:-Math.PI/2,pitch:0},'eye'),b=cardBasis(p,{pos:[-5,1.6,10],yaw:Math.PI/2,pitch:0},'eye');return facesLeft([0,0,1],a.right)!==facesLeft([0,0,1],b.right)&&facesLeft([-1,0,0],[1,0,0])===true}],
['Phase follows distance, forwards and backwards',()=>_near(walkPhase(3,1.2),.5)&&_near(walkPhase(0,1.2),0)&&_near(walkPhase(-.3,1.2),.75)&&walkPhase(2.4,1.2)<1],
['Skating is measured, and good legs score 0',()=>_near(footSkate(1.111,.157),1-.628/1.111,1e-3)&&footSkate(.6,.15)===0&&footSkate(.4,.2)===0],
['The table agrees with adding up every rectangle by hand',()=>{const w=7,h=5,a=Array.from({length:35},(_,i)=>(i*37)%11),t=sumTable(a,w,h);if(t.length!==48)return false;for(let x0=0;x0<w;x0++)for(let y0=0;y0<h;y0++)for(let x1=x0+1;x1<=w;x1++)for(let y1=y0+1;y1<=h;y1++){let s=0;for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++)s+=a[y*w+x];if(!_near(boxMean(t,w,x0,y0,x1,y1),s/((x1-x0)*(y1-y0)),1e-6))return false}return boxMean(t,w,2,2,2,4)===0}]],
clues:[`First find the normal for each of the three modes. How does right follow from it, in all three?`,`One of the four numbers covers only what lies to the left of <i>and</i> above your rectangle. How often was it subtracted?`,`Two feet are each on the ground once in a cycle. How much ground can they honestly cover?`],
ask:[`Somebody calls billboards a makeshift. Name three things they do well here, and the point at which you would replace them.`,`Why does a yes-or-no mask need no order, when half-transparent cards do?`,`How many bits does the largest entry need for a mask of 1024 × 1024 bytes?`,`You let reflected rays hit people, and keep the cards turned towards your eye. What looks wrong in the floor?`],
reads:[['p',378],['s','12.1.1'],['s','12.4.1.5'],['s','12.11.4.1']],
show:()=>{const w=24,h=56,a=[];for(let y=0;y<h;y++)for(let x=0;x<w;x++){const u=x-11.5;a.push(Math.hypot(u,y-6)<5.2||(y>11&&y<34&&Math.abs(u)<4.5+y*.07)||(y>33&&Math.abs(Math.abs(u)-3-(y-33)*.14)<1.5)||(Math.abs(Math.abs(u)-8)<1.2&&y>13&&y<31)?1:0)}const t=sumTable(a,w,h),C=72,R=28;let s='';for(let r=0;r<R;r++)for(let c=0;c<C;c++){const right=c>=36,X=c%36;let v=0,x=1;for(const H of[22,13,8,5,3]){const W=H*.72;if(X>=x&&X<x+W&&r>=R-2-H&&r<R-2){const u0=(X-x)/W*w,u1=(X+1-x)/W*w,v0=(r-R+2+H)/H*h,v1=(r+1-R+2+H)/H*h;v=right?boxMean(t,w,Math.floor(u0),Math.floor(v0),Math.min(w,Math.ceil(u1)),Math.min(h,Math.ceil(v1))):a[Math.min(h-1,Math.floor((v0+v1)/2))*w+Math.min(w-1,Math.floor((u0+u1)/2))]}x+=Math.ceil(W)+1}s+=RAMP[Math.round(Math.max(0,Math.min(1,v))*9)]}return{cols:C,rows:R,chars:s}},showNote:'Left: one texel a letter, as now. Right: your averages. Look at the smallest figures.'},

{id:23,t:'Lighting flat cards',needs:[3],story:`A card has one normal, so a lamp lights the whole figure evenly. If the picture stores a normal for each texel, the flat figure can be lit as if it were round. This case makes those normals from the silhouette, and stores the figure from several directions. Gregory covers normal mapping in 11.3.1.`,
q:`How can a flat picture react to a lamp as if it were round?`,
body:`<h3>23.1 A normal for each texel</h3><p>Case 6 needs a normal and doesn’t ask where it came from. So store one with each texel, and light with it instead of the card’s own. Such a picture is a <b>normal map</b>. The outline remains flat, but the light inside it behaves as on a round body.</p>
<h3>23.2 In the card’s own directions</h3><p>The card turns to follow you, so a direction in world coordinates would be right for one position of the eye only. Store the normal by its parts along the card’s right, up and outward normal, and convert in each frame:</p>
<div class="scroll eq"><span>N = n<sub>x</sub> × right + n<sub>y</sub> × up + n<sub>z</sub> × normal</span></div>
<p>That is a matrix with the three directions as its columns, applied to n (F2). Since they are unit length and at right angles, N has the length of n. On a curved mesh the three directions differ from place to place, and Gregory calls the space they span <b>tangent space</b>.</p>
<p>If the picture is mirrored for someone who walks the other way, the sign of n<sub>x</sub> must change too. Otherwise the light comes from the wrong side for half of the crowd.</p>
<h3>23.3 Normals from an outline</h3><p>There is only a mask, so a shape has to be assumed. Let d be the distance from a texel to the nearest empty one. Suppose the figure is rounded at its edge like a circle of radius ρ, and flat inside. By Pythagoras, with the centre of the circle ρ inside the edge:</p>
<div class="scroll eq"><span>height = √(ρ² − (ρ − d)²) for d &lt; ρ,   height = ρ otherwise</span></div>
<p>At d = 0 it is 0, and at d = ρ it is ρ. For ρ = 5 and d = 2: √(25 − 9) = 4.</p>
<p>A surface z = h(x, y) has the normal unit(−∂h/∂x, −∂h/∂y, 1). Estimate the slopes with half the difference of the two neighbours, as in case 4. Rows go down and y goes up, so the slope measured along the rows gets the opposite sign.</p>
<p><i>Finding d.</i> Comparing every texel with every other takes 5,376² = 29 million steps. A <b>chamfer</b> pass does it in two sweeps: go down the picture, taking for each texel the smallest of its upper and left neighbours’ values plus the step to them (1, or 1.414 diagonally), and then up, with the lower and right ones. It is a few per cent off in some directions, which can’t be seen here.</p>
<h3>23.4 Several directions</h3><p>One picture can’t show somebody’s back. Store eight, 45° apart, and choose by the angle between where the person faces and where the eye is. Each serves the 22.5° on either side of it, so add half a step before rounding down:</p>
<div class="scroll eq"><span>view = floor((angle + 22.5°) / 45°) mod 8</span></div>
<p>The picture changes suddenly from one view to the next. Letting neighbouring cells change at slightly different angles hides that. A picture made in advance from a full model, with normals and depth, is called an <b>impostor</b>.</p>
<h3>23.5 What it costs in memory</h3><p>A texel with a mask byte, three bytes of colour, two for the normal and one for depth is 7 bytes. A picture of 48 × 112 is 37,632 bytes. With eight directions and eight walking pictures, that is 64 pictures and 2.4 MB for each person.</p>
<p>Two bytes are enough for a normal, because n<sub>x</sub>² + n<sub>y</sub>² + n<sub>z</sub>² = 1 gives n<sub>z</sub> from the others. Its sign is lost in that, but in a picture of what faces the viewer it is never negative.</p>
<h3>23.6 The shadow at the feet</h3><p>Without a shadow, a figure seems to float. The cheapest is a dark ellipse on the floor. Better is a real test with case 7’s ray. But the card must then be turned towards the <i>lamp</i>. If it keeps its direction towards your eye, a lamp to the side sees its edge, and the shadow is a line that changes when you move.</p>`,
ex:`// A different problem: how steep is the hill at each step?
const height = [0, 1, 3, 6, 7, 7];
const slopeAt = i => {
  const a = height[Math.max(0, i - 1)], b = height[Math.min(height.length - 1, i + 1)];
  return (b - a) / 2;             // difference over two steps
};
slopeAt(2);   // 2.5
slopeAt(5);   // 0: at the end, reuse the last height`,
contract:`<ul><li><code>edgeDistance(mask, w, h)</code>: for each texel of 128 or more, the distance in texels to the centre of the nearest empty one. Outside the picture counts as empty. Empty texels get 0. I allow 8% error, so a chamfer is fine.</li><li><code>puff(d, round)</code>: the height formula.</li><li><code>cardNormal(heights, w, h, x, y)</code>: the unit normal in card directions (right, up, out), using half the difference between the neighbours on each side. At the border, use the texel itself for the missing neighbour.</li><li><code>toWorld(n, basis)</code>: <code>basis</code> is <code>{right, up, normal}</code>.</li><li><code>viewIndex(facing, toEye, count)</code>: both arrows are flat, in x and z. View 0 sees the front. Views count up as the eye moves round by increasing yaw.</li></ul>`,
stub:`function edgeDistance(mask, w, h) {
  return new Float32Array(w * h);
}

function puff(d, round) {
  return d;
}

function cardNormal(heights, w, h, x, y) {
  return [0, 0, 1];
}

function toWorld(n, basis) {
  return n;
}

function viewIndex(facing, toEye, count) {
  return 0;
}
`,
trace:[['puff(2, 5) =',()=>puff(2,5)],['Heights in a row: 3, 4, 6. The slope across the middle one =',()=>1.5],['They face +z, and you stand at +x from them. Out of 8 views, which one?',()=>viewIndex([0,0,1],[1,0,0],8)],['7 bytes a texel, 48 × 112, 64 pictures. Megabytes (1 decimal, 1 MB = 1,000,000) =',()=>2.4]],
tests:[['Distances from the edge of a block',()=>{const w=9,h=9,m=[];for(let y=0;y<9;y++)for(let x=0;x<9;x++)m.push(x>0&&x<8&&y>0&&y<8?255:0);const d=edgeDistance(m,w,h);return d[0]===0&&_near(d[1*9+4],1,.08)&&_near(d[4*9+4],4,.33)&&_near(d[2*9+2],2,.16)}],
['Distances on a disc, compared with the true ones',()=>{const w=31,h=31,m=[],D=[];for(let y=0;y<h;y++)for(let x=0;x<w;x++)m.push(Math.hypot(x-15,y-15)<12?200:40);const d=edgeDistance(m,w,h);for(let y=0;y<h;y+=2)for(let x=0;x<w;x+=2){if(m[y*w+x]<128){if(d[y*w+x]!==0)return false;continue}let b=1e9;for(let v=0;v<h;v++)for(let u=0;u<w;u++)if(m[v*w+u]<128)b=Math.min(b,Math.hypot(x-u,y-v));if(Math.abs(d[y*w+x]-b)>.085*b+1e-6)return false}return true}],
['The picture’s border counts as an edge',()=>{const d=edgeDistance(Array(25).fill(255),5,5);return _near(d[12],3,.25)&&_near(d[0],1,.08)}],
['Puff rises steeply and flattens at the top',()=>_near(puff(0,4),0)&&_near(puff(4,4),4)&&_near(puff(9,4),4)&&_near(puff(1,4),Math.sqrt(7))],
['Normals lean outwards: right on the right, up at the top',()=>{const w=11,h=11,H=[];for(let y=0;y<h;y++)for(let x=0;x<w;x++)H.push(Math.sqrt(Math.max(0,36-(x-5)**2-(y-5)**2)));const r=cardNormal(H,w,h,8,5),t=cardNormal(H,w,h,5,2),c=cardNormal(H,w,h,5,5);return r[0]>.2&&Math.abs(r[1])<1e-6&&t[1]>.2&&Math.abs(t[0])<1e-6&&_same(c,[0,0,1])&&_near(Math.hypot(...r),1)}],
['Card directions become world directions',()=>{const q=Math.SQRT1_2,b={right:[q,0,q],up:[0,1,0],normal:[q,0,-q]};return _same(toWorld([0,0,1],b),b.normal)&&_same(toWorld([1,0,0],b),b.right)&&_same(toWorld([.6,0,.8],b),[1.4*q,0,-.2*q])}],
['Views go round by yaw and wrap',()=>viewIndex([0,0,1],[0,0,1],8)===0&&viewIndex([0,0,1],[0,0,-1],8)===4&&viewIndex([0,0,1],[-1,0,0],8)===6&&viewIndex([1,0,0],[1,0,-.1],8)===0&&viewIndex([0,0,-1],[.3,0,-1],8)===0&&viewIndex([1,0,0],[0,0,-1],4)===1]],
clues:[`First compare each solid texel with every empty one. When that passes, keep it as the oracle for the fast version.`,`Rows count downwards and heights upwards. Which of the two slopes changes its sign?`,`Turn both directions into angles as in case 3. What does your rounding do exactly between two views?`],
ask:[`Why aren’t the normals stored in the world’s directions?`,`You mirror a picture, and the light comes from the wrong side. Which number did you forget?`,`How do you get the third part of a normal from two stored ones? What is lost?`,`200 people on a phone: compare pictures made in advance with meshes, in memory and in operations.`],
reads:[['p',378],['s','11.3.1'],['s','11.3.1.2'],['s','11.3.3.1']],
show:()=>{const w=40,h=78,m=[];for(let y=0;y<h;y++)for(let x=0;x<w;x++){const u=x-19.5;m.push(Math.hypot(u*1.05,(y-10)*.95)<8.5||(y>18&&y<52&&Math.abs(u)<7+Math.min(1,(y-18)/5)*3+(y-18)*.04)||(y>50&&Math.abs(Math.abs(u)-5.5)<4.2)||(Math.abs(Math.abs(u)-15)<3&&y>21&&y<50)?255:0)}const d=edgeDistance(m,w,h),H=Array.from(d,v=>v?puff(v,7):0),C=72,R=30,c=[];let s='';for(let r=0;r<R;r++)for(let q=0;q<C;q++){const k=Math.floor(q/24),X=Math.floor((q%24-3)/18*w),Y=Math.floor((r+.5)/R*h);let v=0;if(X>=0&&X<w&&m[Y*w+X]){const n=cardNormal(H,w,h,X,Y),L=[[-.75,.35,.56],[0,.5,.87],[.75,.35,.56]][k];v=.1+.9*Math.max(0,n[0]*L[0]+n[1]*L[1]+n[2]*L[2])}s+=RAMP[Math.round(v*9)];c.push(1*(.4+.6*v),.78*(.4+.6*v),.5*(.4+.6*v))}return{cols:C,rows:R,chars:s,colors:c}},showNote:'One flat mask, lit three times with your normals: lamp left, lamp in front, lamp right.'},

{id:24,t:'Triangle meshes',story:`A solid body is stored as points and as triangles that refer to them by number. This case reads such a mesh from a file, computes its normals, and checks whether it is closed. The layout is Gregory’s (11.1.1 and 11.1.2). The counting argument is Euler’s formula for graphs from 6.042J.`,
q:`How is a solid body stored, and how can you tell that the numbers are right?`,
body:`<h3>24.1 Points and triples of numbers</h3><p>The <b>vertex buffer</b> lists points. The <b>index buffer</b> lists triples of numbers, three for each triangle. A point used by six triangles is stored once.</p>
<p><i>How many triangles?</i> For a closed mesh shaped like a ball, V − E + F = 2. Each triangle has 3 edges and each edge belongs to 2 triangles, so 3F = 2E. Substituting E = 1.5F gives F = 2V − 4: about two triangles for each point. A tetrahedron has V = 4 and F = 4, and an octahedron V = 6 and F = 8.</p>
<p>Without indices, 3F ≈ 6V points would be stored, six times as many.</p>
<h3>24.2 What each vertex carries</h3><div class="scroll"><table class="tb"><thead><tr><th>Value</th><th>As 32-bit floats</th><th>Packed</th></tr></thead><tbody><tr><td>position</td><td>12 bytes</td><td>6 to 8</td></tr><tr><td>normal</td><td>12</td><td>4</td></tr><tr><td>tangent and its sign</td><td>16</td><td>4</td></tr><tr><td>texture place</td><td>8</td><td>4</td></tr><tr><td>four joint numbers</td><td>4</td><td>4</td></tr><tr><td>four weights</td><td>16</td><td>4</td></tr><tr><td>total</td><td>68</td><td>26 to 28</td></tr></tbody></table></div>
<p>With 15,000 vertices that is 1.02 MB or about 0.4 MB. The 30,000 triangles need 90,000 indices. At 2 bytes each they take 180,000, which is possible only up to 65,536 vertices.</p>
<h3>24.3 One place, several vertices</h3><p>A cube has 8 corners and is stored with 24 vertices. At a corner three faces meet, each with its own normal, and a vertex can carry only one. The same happens where a texture is cut open and one place has two texture coordinates. So a vertex is a combination of all its values, and the place is only one of them.</p>
<h3>24.4 Front and back</h3><p>The order of the three corners decides the direction of (b − a) × (c − a). If all triangles agree, their normals all point outwards. Then a triangle that faces away from the eye can be left out, since something nearer covers it. That is <b>back-face culling</b>, and removes about half of a closed mesh.</p>
<p>A matrix with a negative determinant reverses the order (case 21). When a scene is drawn mirrored, the test has to be reversed too, as Eberly describes for planar reflections (p. 938).</p>
<h3>24.5 Normals for a smooth look</h3><p>To make a mesh look rounded, give each vertex an average of the normals of its triangles. Add the cross products <i>without</i> making them unit length first. The length of each is twice the triangle’s area, so large triangles count for more.</p>
<p>It isn’t perfect. If a flat side of a box is cut into two triangles, a corner that belongs to both counts that side twice. Weighting by the angle at the corner avoids this.</p>
<h3>24.6 Is it closed?</h3><p>Go round every triangle and note its directed edges: a→b, b→c, c→a. In a closed mesh with consistent order, each edge is used once in each direction, by the two triangles that share it.</p>
<ul><li>Used once only: there is a hole.</li><li>Used twice in the <i>same</i> direction: one of the triangles is turned round.</li><li>Used three times or more: more than two triangles meet there.</li></ul>
<p>A map from "a,b" to a count tests this in one pass over 3F edges. The test works on numbers, so two vertices at the same place count as different. A cube with 24 vertices fails, although it looks closed.</p>
<h3>24.7 Reading a file</h3><p>OBJ is plain text. <code>v x y z</code> is a point. <code>f</code> lists the corners of a face, counting from 1. A corner may be <code>7</code>, <code>7/2</code>, <code>7//5</code> or <code>7/2/5</code>: position, texture, normal. A negative number counts back from the latest point: −1 is the last one <i>read so far</i>. A face with n corners becomes n − 2 triangles, all from its first corner: (0, 1, 2), (0, 2, 3) and so on. That is right for convex faces.</p>
<p>OBJ holds no skeleton and no movement. glTF does: a JSON description with binary buffers, whose layout fits what a graphics card reads.</p>
<p>Finished games don’t read such files. A separate step checks and converts them first (Gregory, 7.2.1), so that errors appear in the workshop and loading is fast.</p>
<h3>24.8 The order of the triangles</h3><p>A graphics card keeps the results for the last few vertices. If neighbouring triangles follow each other, most of their vertices are already there. In the best order a vertex is computed about once, or 0.5 for each triangle, and in the worst 3 times.</p>
<p>Transforming all points first, and then drawing triangles from the results, computes each exactly once. That is what your program does.</p>`,
ex:`// A different problem: is this delivery round a proper loop?
// Every stop should be entered once and left once.
function isLoop(legs) {
  const out = new Set(), into = new Set();
  for (const [a, b] of legs) {
    if (out.has(a) || into.has(b)) return false;   // left or entered twice
    out.add(a); into.add(b);
  }
  return [...out].every(s => into.has(s));
}
isLoop([['A', 'B'], ['B', 'C'], ['C', 'A']]);   // true
isLoop([['A', 'B'], ['B', 'C']]);               // false`,
contract:`<p>A mesh is <code>{pos, idx}</code>: pos is a flat list of x, y, z, and idx a flat list of triples counting from 0.</p><ul><li><code>readObj(text)</code> returns a mesh. Handle <code>v</code> and <code>f</code>, slashes, negative numbers, faces with more than three corners (fan from the first), comments and blank lines. Ignore other lines.</li><li><code>vertexNormals(pos, idx)</code>: area-weighted, unit length, using (b − a) × (c − a).</li><li><code>isClosed(idx)</code>: true if every edge is walked exactly once each way.</li><li><code>tube(rings, sides)</code>: each ring is <code>{y, r}</code>, a level circle about the y axis, given bottom to top. Return rings × sides points and no end caps. Triangles face outwards.</li></ul>`,
stub:`function readObj(text) {
  return { pos: [], idx: [] };
}

function vertexNormals(pos, idx) {
  return pos.map(() => 0);
}

function isClosed(idx) {
  return true;
}

function tube(rings, sides) {
  return { pos: [], idx: [] };
}
`,
trace:[['A closed mesh has 30,000 triangles. About how many points?',()=>15002],['A cube with hard edges: how many vertices do you store?',()=>24],['tube with 5 rings and 8 sides: how many triangles?',()=>tube([0,1,2,3,4].map(y=>({y,r:1})),8).idx.length/3],['The face “f 1 2 3 4 5” becomes how many triangles?',()=>readObj('v 0 0 0\nv 1 0 0\nv 1 1 0\nv 0 1 0\nv -1 0 0\nf 1 2 3 4 5').idx.length/3]],
tests:[['A plain triangle, counted from 1 in the file and 0 in the list',()=>{const m=readObj('# hi\nv 0 0 0\nv 1.5 0 0\nv 0 -2e0 0\n\nf 1 2 3\n');return _same(m.pos,[0,0,0,1.5,0,0,0,-2,0])&&_same(m.idx,[0,1,2])}],
['Slashes, odd spacing, other lines and long faces',()=>{const m=readObj('mtllib x.mtl\nv  0 0 0\r\nv 1 0 0\r\nv 1 1 0\r\nv 0 1 0\r\nvt 0 0\nvn 0 0 1\ns off\nf 1/1/1  2//1 3/1 4\n');return m.pos.length===12&&_same(m.idx,[0,1,2,0,2,3])}],
['Negative numbers count back from the latest point',()=>{const m=readObj('v 0 0 0\nv 1 0 0\nv 0 1 0\nf -3 -2 -1\nv 0 0 1\nf -1 1 2');return _same(m.idx,[0,1,2,3,0,1])}],
['Normals favour the larger triangle and are unit length',()=>{const p=[0,0,0, 10,0,0, 0,10,0, 0,1,0, 0,0,1],n=vertexNormals(p,[0,1,2,0,3,4]);const a=[1,0,100],l=Math.hypot(...a);return _same(Array.from(n).slice(0,3),a.map(v=>v/l),1e-6)&&_same(Array.from(n).slice(3,6),[0,0,1])}],
['Finds holes, flipped triangles and fins',()=>{const T=[0,2,1,0,1,3,1,2,3,2,0,3];return isClosed(T)===true&&isClosed(T.slice(0,9))===false&&isClosed([2,1,0,...T.slice(3)])===true&&isClosed([0,1,2,...T.slice(3)])===false&&isClosed([...T,0,1,4])===false}],
['A tube has the right size and faces outwards',()=>{const m=tube([{y:0,r:1},{y:1,r:1.2},{y:2,r:.8}],12);if(m.pos.length!==108||m.idx.length!==144)return false;const n=vertexNormals(m.pos,m.idx);for(let i=0;i<36;i++)if(m.pos[i*3]*n[i*3]+m.pos[i*3+2]*n[i*3+2]<=0)return false;return Math.max(...m.idx)===35&&isClosed(m.idx)===false}],
['The seam is joined: only the two ends are open',()=>{const m=tube([{y:0,r:1},{y:1,r:1}],6),E={};for(let i=0;i<m.idx.length;i+=3)for(let k=0;k<3;k++){const a=m.idx[i+k],b=m.idx[i+(k+1)%3];E[a+'_'+b]=1}let open=0;for(const e in E){const[a,b]=e.split('_');if(!E[b+'_'+a])open++}return open===12}]],
clues:[`Read a line and look at its first word. What does your way of splitting do with two spaces in a row?`,`What would you use as the name of an edge that goes from a to b, so that b to a is different?`,`If the normals of the tube point inwards, which two of the three numbers do you exchange?`],
ask:[`Derive F = 2V − 4 from Euler’s formula for a closed mesh, and test it on a tetrahedron and an octahedron.`,`Why does a cube need 24 vertices? How many would it need with smooth normals?`,`A figure is right in the room and inside out in the mirror. What has changed about its triangles?`,`When does weighting by area give a poor normal? Show it on a box, one of whose sides is cut into two triangles.`,`What can a separate step in the workshop do with a mesh that you wouldn’t do while the game runs?`],
reads:[['s','11.1.1.2'],['s','11.1.1.3'],['s','11.1.2.2'],['s','11.1.2.3'],['s','7.2.1'],['p',152],['p',938]],
show:()=>{const m=tube([[0,.02],[.02,.36],[.06,.38],[.1,.2],[.5,.13],[.62,.2],[.8,.42],[1.05,.5],[1.25,.42],[1.36,.22],[1.46,.17],[1.5,.24],[1.62,.33],[1.8,.35],[1.95,.26],[2.04,.02]].map(([y,r])=>({y,r})),26),n=vertexNormals(m.pos,m.idx),C=64,R=30,z=Array(C*R).fill(1e9),v=Array(C*R).fill(0),H=R/2.25,X=i=>C/2+m.pos[i*3]*H/.6,Y=i=>R-2-m.pos[i*3+1]*H;for(let i=0;i<m.idx.length;i+=3){const[a,b,c]=m.idx.slice(i,i+3),A=(X(b)-X(a))*(Y(c)-Y(a))-(Y(b)-Y(a))*(X(c)-X(a));if(!A)continue;for(let y=0;y<R;y++)for(let x=0;x<C;x++){const p=x+.5,q=y+.5,w0=((X(b)-p)*(Y(c)-q)-(Y(b)-q)*(X(c)-p))/A,w1=((X(c)-p)*(Y(a)-q)-(Y(c)-q)*(X(a)-p))/A,w2=1-w0-w1;if(w0<0||w1<0||w2<0)continue;const d=w0*m.pos[a*3+2]+w1*m.pos[b*3+2]+w2*m.pos[c*3+2];if(d>=z[y*C+x])continue;z[y*C+x]=d;const N=[0,1,2].map(k=>w0*n[a*3+k]+w1*n[b*3+k]+w2*n[c*3+k]);v[y*C+x]=.1+.9*Math.max(0,-.6*N[0]+.4*N[1]-.7*N[2])}}return{cols:C,rows:R,chars:v.map(q=>RAMP[Math.round(q*9)]).join('')}},showNote:'A chess pawn from sixteen rings, built and lit with your functions. Limbs are made the same way.'},

{id:25,t:'Skeletons and forward kinematics',story:`A skeleton is a tree of joints. Each stores how it is turned and placed relative to its parent, and multiplying along the tree gives its place in the world. Turns are stored as quaternions. This is Gregory’s 12.2, 12.3 and 5.4, with H7’s quaternions.`,
q:`Every joint knows only its parent. How do you find the hand in the world?`,
body:`<h3>25.1 Joints and parents</h3><p>Each joint has the number of its parent, and the root has −1. A <b>pose</b> gives each joint a turn and an offset <i>relative to its parent</i>.</p>
<p>Why relative? If the shoulder turns, everything below it moves. With relative values one number changes and the elbow’s stays the same. With places in the world, every joint of the arm and hand would have to be changed in agreement. The skeleton in the People page has 17 joints. Gregory names 250 and more for some console games.</p>
<h3>25.2 From local to global</h3><div class="scroll eq"><span>global(j) = global(parent of j) × local(j)</span></div>
<p>With column vectors, the matrix on the right acts first. A point in the hand’s space is first moved by the hand’s local transform into the forearm’s space, then by the forearm’s, and so on to the root. Gregory writes points as rows, so his products run in the opposite order.</p>
<p>Store parents before their children. One pass through the list then finds each parent’s global already computed, and n joints take n − 1 multiplications. It is a topological order, F4.</p>
<p><i>Example.</i> Two bones of length 1 along x, the second joint at the end of the first. Turn both by 90° about z. The first ends at (0, 1). The second is turned by 180° in total, so it ends at (0, 1) + (−1, 0) = (−1, 1).</p>
<h3>25.3 Why not three angles?</h3><p>Yaw, pitch and roll describe any orientation, but badly for this use. With pitch at 90°, yaw and roll turn about the same axis, and one direction of turning can’t be reached by a small change of any angle: <b>gimbal lock</b>. And going halfway in each of the three angles doesn’t in general go halfway along the turn between two orientations.</p>
<h3>25.4 Quaternions</h3><p>A turn by θ about a unit axis a is</p>
<div class="scroll eq"><span>q = (a sin(θ/2), cos(θ/2))</span></div>
<p>four numbers of total length 1. No turn is (0, 0, 0, 1), and a half turn about y is (0, 1, 0, 0). The half angle is there because q acts twice, once on each side: v′ = q v q*. Multiplied out, with u for the first three numbers and w for the last, it is</p>
<div class="scroll eq"><span>t = 2(u × v),   v′ = v + w t + u × t</span></div>
<p><i>Check</i> a quarter turn about y, with s = √½, u = (0, s, 0), w = s, applied to v = (0, 0, 1). u × v = (s, 0, 0), so t = (2s, 0, 0). w t = (1, 0, 0). u × t = (0, 0, −2s²) = (0, 0, −1). The sum is (1, 0, 0): forward turns to the right, as yaw does in case 3.</p>
<p>Multiplying two quaternions takes 16 multiplications, and two 3 × 3 matrices 27. Turning a point takes 18 this way or 9 with a matrix. So store and combine quaternions, and convert to a matrix when many points are to be turned.</p>
<h3>25.5 Two names for one turn</h3><p>q and −q give the same turn, since the two signs cancel in q v q*. For blending the difference matters: from a to −b the path goes the long way round. If a · b is negative, change the sign of one first. Without this, an arm occasionally swings through the body, and only for certain poses.</p>
<h3>25.6 Going part of the way</h3><p>On the sphere of unit quaternions, the shortest path is an arc. At constant speed along it (Shoemake’s <b>slerp</b>, 1985):</p>
<div class="scroll eq"><span>slerp(a, b, t) = (sin((1 − t)φ) a + sin(tφ) b) / sin φ,   cos φ = a · b</span></div>
<p>It is derived by asking for x a + y b of length 1 at an angle tφ from a. When a and b nearly agree, sin φ ≈ 0. Use (1 − t)a + t b and make it unit length instead.</p>
<p>That simpler form, <b>nlerp</b>, follows the same arc at a speed that isn’t quite constant. For a turn of 90° between a and b, φ is 45°, and at t = ¼ nlerp has gone 0.240 of the way instead of 0.25. For keys closer together it can’t be seen.</p>
<h3>25.7 To a matrix</h3><p>Turning the three axes with the formula above gives the columns:</p>
<div class="scroll eq"><span>| 1 − 2(y² + z²)   2(xy − wz)   2(xz + wy) |</span></div>
<div class="scroll eq"><span>| 2(xy + wz)   1 − 2(x² + z²)   2(yz − wx) |</span></div>
<div class="scroll eq"><span>| 2(xz − wy)   2(yz + wx)   1 − 2(x² + y²) |</span></div>
<p>The offset goes into the last column of a 4 × 4 matrix, with 0 0 0 1 below. Check it with the quarter turn: the third column, where z goes, must be (1, 0, 0). Here x = z = 0, y = w = s: 2wy = 2s² = 1, 0, and 1 − 2y² = 0. It is.</p>`,
ex:`// A different problem: where is each folder, if it only knows its parent?
const folders = [['home', -1], ['hall', 0], ['engine', 1], ['notes', 0]];
const full = [];
folders.forEach(([name, parent], i) => {
  full[i] = parent < 0 ? '/' + name : full[parent] + '/' + name;   // parent is already done
});
full;   // ['/home', '/home/hall', '/home/hall/engine', '/home/notes']`,
contract:`<p>Matrices are 16 numbers, row by row, used with column vectors. Quaternions are <code>[x, y, z, w]</code>.</p><ul><li><code>mul4(a, b)</code>.</li><li><code>quatMul(a, b)</code>: turn by b first, then a.</li><li><code>quatRotate(q, v)</code>.</li><li><code>quatToMat(q, t)</code>: the matrix that turns by q, then moves by t.</li><li><code>slerp(a, b, t)</code>: unit length, always the short way, and safe when a and b are equal.</li><li><code>globalPoses(parents, pose)</code>: <code>parents</code> is a list of indices, −1 for a root, parents before children. <code>pose</code> is a list of <code>{q, t}</code>. Return a list of matrices.</li></ul>`,
stub:`function mul4(a, b) {
  return a;
}

function quatMul(a, b) {
  return a;
}

function quatRotate(q, v) {
  return v;
}

function quatToMat(q, t) {
  return [1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1];
}

function slerp(a, b, t) {
  return a;
}

function globalPoses(parents, pose) {
  return [];
}
`,
trace:[['A 90° turn about x. The w part (3 decimals) =',()=>Math.SQRT1_2],['Shoulder at the origin, turned 90° about z. The elbow sits 0.3 along the shoulder’s own x. The elbow’s y in the world =',()=>globalPoses([-1,0],[{q:[0,0,Math.SQRT1_2,Math.SQRT1_2],t:[0,0,0]},{q:[0,0,0,1],t:[.3,0,0]}])[1][7]],['a · b = −0.9. What must you do to b before blending: multiply it by',()=>-1],['Bytes for 100 joints as matrices of 12 four-byte numbers =',()=>4800]],
tests:[['Matrix product, with the right one acting first',()=>{const S=[2,0,0,0,0,2,0,0,0,0,2,0,0,0,0,1],T=[1,0,0,5,0,1,0,0,0,0,1,0,0,0,0,1],a=mul4(S,T),b=mul4(T,S);return a[3]===10&&b[3]===5&&a[0]===2&&b[15]===1}],
['Quarter turns go the right way about each axis',()=>{const h=Math.SQRT1_2;return _same(quatRotate([0,h,0,h],[0,0,1]),[1,0,0])&&_same(quatRotate([h,0,0,h],[0,1,0]),[0,0,1])&&_same(quatRotate([0,0,h,h],[1,0,0]),[0,1,0])}],
['Turning twice equals the product, in the right order',()=>{const h=Math.SQRT1_2,a=[0,h,0,h],b=[h,0,0,h],v=[1,2,3];return _same(quatRotate(quatMul(a,b),v),quatRotate(a,quatRotate(b,v)))&&!_same(quatMul(a,b),quatMul(b,a))}],
['The matrix agrees with the quaternion, and then moves',()=>{const l=Math.hypot(.2,-.5,.3,.7),q=[.2/l,-.5/l,.3/l,.7/l],v=[1,-2,.5],m=quatToMat(q,[4,5,6]),r=quatRotate(q,v);return[0,1,2].every(i=>_near(m[i*4]*v[0]+m[i*4+1]*v[1]+m[i*4+2]*v[2]+m[i*4+3],r[i]+[4,5,6][i]))&&m[12]===0&&m[15]===1}],
['Slerp keeps a constant speed and unit length',()=>{const a=[0,0,0,1],b=[0,Math.sin(.6),0,Math.cos(.6)];for(let t=0;t<=1;t+=.1){const q=slerp(a,b,t);if(!_near(Math.hypot(...q),1)||!_near(2*Math.atan2(q[1],q[3]),1.2*t,1e-6))return false}return true}],
['It takes the short way, and survives equal turns',()=>{const a=[0,0,0,1],s=Math.sin(.1),c=Math.cos(.1),q=slerp(a,[0,-s,0,-c],.5),e=slerp(a,a,.3);return _near(Math.abs(q[3]),Math.cos(.05),1e-6)&&_same(e,a)}],
['A chain of three lands where geometry says',()=>{const h=Math.SQRT1_2,z=[0,0,h,h],g=globalPoses([-1,0,1,1],[{q:z,t:[1,0,0]},{q:z,t:[2,0,0]},{q:[0,0,0,1],t:[1,0,0]},{q:[0,0,0,1],t:[0,1,0]}]),p=m=>[m[3],m[7],m[11]];return g.length===4&&_same(p(g[0]),[1,0,0])&&_same(p(g[1]),[1,2,0])&&_same(p(g[2]),[0,2,0])&&_same(p(g[3]),[1,1,0])}]],
clues:[`Multiply by "no turn" from the left and from the right. Both must change nothing.`,`When you reach joint j, which matrices are already finished?`,`Deal with two cases first: a negative dot product, and one very near 1.`],
ask:[`Compare turning a shoulder with places relative to the parent and with places in the world. How many numbers change?`,`Explain gimbal lock with the three axes at a pitch of 90°. Which two agree?`,`Derive why a quaternion contains half the angle, from the fact that it acts on both sides.`,`Would you use slerp or nlerp for a crowd? How large is the error for keys 10° apart?`,`Parents are stored before children. Which joints could be computed at the same time?`],
reads:[['s','12.2'],['s','12.3.2'],['s','12.3.3'],['s','5.4'],['s','5.4.5.2'],['p',318]],
show:()=>{const C=72,R=28,g=Array(C*R).fill(' '),Q=a=>[0,0,Math.sin(a/2),Math.cos(a/2)],put=(a,b,c)=>{for(let i=0;i<=60;i++){const x=a[0]+(b[0]-a[0])*i/60,y=a[1]+(b[1]-a[1])*i/60,q=Math.round(C/2+x*11/.6),r=Math.round(R-3-y*11);if(q>=0&&q<C&&r>=0&&r<R)g[r*C+q]=i===0||i===60?'O':c}};[-1.6,0,1.6].forEach((X,k)=>{const b=[.15,.5,.9][k],P=globalPoses([-1,0,1,2],[{q:Q(b),t:[X,0,0]},{q:Q(b*.9),t:[0,.75,0]},{q:Q(-b*1.6),t:[0,.65,0]},{q:[0,0,0,1],t:[0,.45,0]}]),p=P.map(m=>[m[3],m[7]]);put(p[0],p[1],'#');put(p[1],p[2],'+');put(p[2],p[3],'-')});return{cols:C,rows:R,chars:g.join('')}},showNote:'Three arms with the same bones. Only the local turns differ, and the rest follows.'},

{id:26,t:'Skinning',needs:[25],story:`When a joint moves, the skin has to follow. This case finds the matrix that carries a vertex along with its bone, mixes several bones with weights, and shows why the mixture gets thinner when a limb is twisted. It follows Gregory’s 12.5 and Eberly’s 5.4 (pp. 347 and 348).`,
q:`A joint moves. Where does each point of the skin go?`,
body:`<h3>26.1 Following one bone</h3><p>The mesh is modelled round a skeleton at rest, in the <b>bind pose</b>, and each vertex v is stored in the model’s space for that pose. If the joint moves, v should keep its place <i>relative to the bone</i>:</p>
<ol><li>Where was v as seen from the bone, in the bind pose? bind⁻¹ v.</li><li>Where is that place now? current × bind⁻¹ v.</li></ol>
<div class="scroll eq"><span>K = current × bind⁻¹,   v′ = K v</span></div>
<p><i>The test.</i> In the bind pose current = bind, so K is the identity and nothing moves. If a figure is distorted at rest, bind⁻¹ is wrong, or belongs to another joint.</p>
<p>bind⁻¹ never changes, so it is computed once and stored with the mesh. The list of all K is called the <b>matrix palette</b>.</p>
<h3>26.2 The inverse without elimination</h3><p>For a turn R and an offset t, v′ = Rv + t. Solve for v: v = R⁻¹(v′ − t). For a rotation R⁻¹ = Rᵀ (F2), so</p>
<div class="scroll eq"><span>[R | t]⁻¹ = [Rᵀ | −Rᵀt]</span></div>
<p>It fails if the matrix also scales, since then RᵀR isn’t the identity. Test it by multiplying the two.</p>
<h3>26.3 Several bones</h3><p>Near the elbow the skin belongs to both bones. Give each vertex weights that add up to 1:</p>
<div class="scroll eq"><span>v′ = Σ wᵢ Kᵢ v</span></div>
<p>This is <b>linear blend skinning</b>. Four joints for each vertex is a common limit.</p>
<p><i>Why must they add up to 1?</i> Move all bones by the same offset d. Then v′ = Σwᵢ(v + d) = (Σwᵢ)(v + d). If the sum is 0.9, the vertex is pulled a tenth of the way to the origin. So when a tool gives more than four weights, keep the four largest and divide by their sum.</p>
<p><i>Example.</i> Weights 0.5, 0.3, 0.1, 0.06, 0.04. The four largest add up to 0.96, and become 0.521, 0.313, 0.104 and 0.0625.</p>
<h3>26.4 Why a twisted arm gets thin</h3><p>A vertex at distance r from the bone’s axis, half on each of two joints that differ by a twist θ. Its two places lie on a circle, θ apart. The mixture is the midpoint of the straight line between them, and that lies inside the circle, at</p>
<div class="scroll eq"><span>r cos(θ/2)</span></div>
<p>At 90° it is 0.707 r. At 180° it is 0, and the arm closes to a point, like the wrapper of a sweet. The average of two rotation matrices isn’t a rotation matrix. That is the whole reason.</p>
<p>Repairs:</p>
<ul><li><b>More joints.</b> Three along the forearm, each taking a third of a 90° twist. Then θ is 30° between neighbours and 0.966 r is left.</li><li><b>Corrected shapes,</b> made by hand and added according to the angle (case 28).</li><li><b>Dual quaternions</b> (Kavan and others, 2007), which mix turns as turns. The limb keeps its width, and bulges a little at a bend.</li></ul>
<h3>26.5 Normals</h3><p>A normal is a direction, so the offset doesn’t apply: turn it with the 3 × 3 part of the same mixture and make it unit length. For unequal scaling that would be wrong, and the inverse transpose is needed (G1). If normals are forgotten, the body moves and its light doesn’t.</p>
<h3>26.6 Where to do it</h3><p>A transform of a point takes 9 multiplications and 9 additions. With four joints, the weights, and the normal as well, a vertex needs about 150 operations. For 15,000 vertices that is 2.3 million in a frame. That is little for a graphics card, and measurable in JavaScript: measure it before planning a crowd (case 29).</p>
<p>On a graphics card, the program that places the vertices can do it. If the same figure is drawn several times in a frame, for a shadow, a mirror and the view, it is computed several times. Then it pays to compute it once and store the result.</p>
<p>The last row of each K is always 0 0 0 1. Leave it out: 48 bytes for a joint instead of 64, and 4,800 for 100 joints.</p>`,
ex:`// A different problem: a sticker on a door. Where is it after the door swings?
const turn = (a, [x, z]) => [x * Math.cos(a) - z * Math.sin(a), x * Math.sin(a) + z * Math.cos(a)];
const hinge = [2, 0], sticker = [2.8, 0];            // room coordinates, door shut
const onDoor = [sticker[0] - hinge[0], sticker[1] - hinge[1]];   // undo the old placing
const now = turn(Math.PI / 2, onDoor).map((v, i) => v + hinge[i]);  // apply the new one
now;   // [2, 0.8]`,
contract:`<p>Matrices as in case 25.</p><ul><li><code>inverseRigid(m)</code>: the inverse of a turn and a move.</li><li><code>palette(bind, current)</code>: two lists of global matrices. Return the skinning matrices.</li><li><code>skinPoint(p, pal, joints, weights)</code> returns <code>[x, y, z]</code>.</li><li><code>skinNormal(n, pal, joints, weights)</code> returns a unit arrow.</li><li><code>tidyWeights(pairs, most)</code>: <code>pairs</code> is a list of <code>[joint, weight]</code>. Keep the <code>most</code> heaviest, heaviest first, rescaled to add to 1. Drop zeros. Leave the input alone.</li></ul>`,
stub:`function inverseRigid(m) {
  return m;
}

function palette(bind, current) {
  return current;
}

function skinPoint(p, pal, joints, weights) {
  return p;
}

function skinNormal(n, pal, joints, weights) {
  return n;
}

function tidyWeights(pairs, most) {
  return pairs;
}
`,
trace:[['Weights 0.5, 0.3, 0.15, 0.05. Keep two. The larger becomes',()=>tidyWeights([[0,.5],[1,.3],[2,.15],[3,.05]],2)[0][1]],['A wrist twisted 120°, weighted half and half. The share of its width left =',()=>.5],['A bone moved from x = 1 to x = 4, with no turn. A skin point at x = 1.2 goes to x =',()=>4.2],['In the bind pose, the first number of every skinning matrix is',()=>palette([[1,0,0,3,0,1,0,2,0,0,1,0,0,0,0,1]],[[1,0,0,3,0,1,0,2,0,0,1,0,0,0,0,1]])[0][0]]],
tests:[['A transform times its inverse does nothing',()=>{const l=Math.hypot(.3,.4,-.2,.8),m=quatToMat([.3/l,.4/l,-.2/l,.8/l],[3,-1,7]),a=mul4(m,inverseRigid(m)),b=mul4(inverseRigid(m),m),I=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1];return _same(a,I,1e-9)&&_same(b,I,1e-9)}],
['In the bind pose nothing moves',()=>{const B=globalPoses([-1,0],[{q:[0,.6,0,.8],t:[1,2,3]},{q:[.6,0,0,.8],t:[0,1,0]}]),K=palette(B,B);return _same(skinPoint([4,5,6],K,[0,1],[.3,.7]),[4,5,6],1e-9)&&_same(skinNormal([0,1,0],K,[0,1],[.5,.5]),[0,1,0],1e-9)}],
['A point on one bone turns about that bone, not about the origin',()=>{const h=Math.SQRT1_2,B=[quatToMat([0,0,0,1],[2,0,0])],C=[quatToMat([0,0,h,h],[2,0,0])],K=palette(B,C);return _same(skinPoint([3,0,0],K,[0],[1]),[2,1,0],1e-9)&&_same(skinNormal([1,0,0],K,[0],[1]),[0,1,0],1e-9)}],
['Half and half gives the collapse the formula predicts',()=>{for(const a of[.5,1.2,2.4]){const K=[quatToMat([0,0,0,1],[0,0,0]),quatToMat([0,Math.sin(a/2),0,Math.cos(a/2)],[0,0,0])],p=skinPoint([1,0,0],K,[0,1],[.5,.5]);if(!_near(Math.hypot(...p),Math.cos(a/2),1e-9))return false}return true}],
['Normals ignore movement and come back unit length',()=>{const a=1,K=[quatToMat([0,0,0,1],[9,9,9]),quatToMat([0,Math.sin(a/2),0,Math.cos(a/2)],[5,0,1])],n=skinNormal([1,0,0],K,[0,1],[.5,.5]);return _near(Math.hypot(...n),1)&&_near(n[0],Math.cos(.5),1e-9)&&_near(n[1],0)}],
['Weights are trimmed, sorted and add to 1',()=>{const p=[[7,.1],[2,.4],[9,0],[4,.3],[1,.2]],t=tidyWeights(p,3),e=tidyWeights([[3,2]],4);return t.length===3&&t.map(x=>x[0]).join()==='2,4,1'&&_near(t[0][1]+t[1][1]+t[2][1],1)&&_near(t[0][1],4/9)&&p[0][1]===.1&&p.length===5&&e.length===1&&e[0][1]===1}]],
clues:[`Say it in words: from the old place to the bone’s view, and from there to the new place. Which matrix stands next to the point?`,`The inverse has to send the joint’s own position to the origin. Does it?`,`Which column of the matrix must not act on a direction?`],
ask:[`Derive K, and say what it is in the bind pose.`,`Show that the average of two rotations isn’t a rotation. Calculate what is left at a twist of 90° and of 180°.`,`A figure is drawn three times in a frame. Where would you compute its skin, and from how many times on does storing it pay?`,`Points of the hands are pulled towards the ground between the feet. Name two causes, and a test that tells them apart.`,`How many bytes does leaving out the last row save for 50 figures of 100 joints?`],
reads:[['s','12.5'],['s','12.5.2.1'],['s','12.5.2.4'],['p',347],['p',348]],also:`Ladislav Kavan and others, "Skinning with Dual Quaternions", 2007.`,
show:()=>{const C=72,R=26,v=Array(C*R).fill(0);[0,1.1,2.2].forEach((a,k)=>{const B=[quatToMat([0,0,0,1],[0,0,0]),quatToMat([0,0,0,1],[0,1,0])],U=[B[0],quatToMat([0,0,-Math.sin(a/2),Math.cos(a/2)],[0,1,0])],K=palette(B,U);for(let y=0;y<=2;y+=.012)for(let t=-1;t<=1;t+=.04){const w=Math.max(0,Math.min(1,(y-.75)/.5)),p=skinPoint([t*.24,y,0],K,[0,1],[1-w,w]),c=Math.round(12+k*23+p[0]*11/.6),r=Math.round(R-2-p[1]*11);if(c>=0&&c<C&&r>=0&&r<R)v[r*C+c]=.25+.75*Math.sqrt(Math.max(0,1-(t+.35)**2/2))}});return{cols:C,rows:R,chars:v.map(x=>RAMP[Math.round(x*9)]).join('')}},showNote:'One sleeve at three bends. At the sharpest, look at the inside of the elbow: that’s the volume you lose.'},

{id:27,t:'Animation: clips, blending and foot planting',needs:[25],story:`A walk is a list of poses with times. This case finds the pose for any time, mixes two poses, and computes the angles of a leg from where the foot has to be. It follows Gregory’s 12.4, 12.6 and 12.11, with the law of cosines for the leg.`,
q:`How do stored poses become a figure that walks, stops, and keeps its feet on the ground?`,
body:`<h3>27.1 Poses between keys</h3><p>A <b>clip</b> has for each joint a list of <b>keys</b>: a time and a value. To find the value at t, find the last key at or before t and the one after it. With t₀ ≤ t &lt; t₁:</p>
<div class="scroll eq"><span>x = (t − t₀)/(t₁ − t₀),   value = mix(v₀, v₁, x)</span></div>
<p>For a clip that repeats, bring t into the range 0 to <code>length</code> first. After the last key comes the <i>first</i> one, at time t₀ + length. In that gap, x is measured across the end of the clip.</p>
<p><i>Example.</i> Keys at 0, 0.4 and 0.8 in a clip of length 1. At t = 0.9, between the last and the first at 1.0: x = 0.1/0.2 = 0.5.</p>
<p>If a clip repeats its first pose as its last, that pose lasts twice as long, and the walk hesitates once in each cycle. Gregory points this out for looping clips (12.4.1). Leave the copy out.</p>
<p><i>Size.</i> 100 joints × 10 numbers × 4 bytes × 30 a second is 120,000 bytes a second. Gregory lists the remedies in 12.8: omit channels that never change, store fewer bits for each number, and leave out keys that a straight line would reproduce.</p>
<h3>27.2 Mixing two poses</h3><p>Mix <i>local</i> poses, joint by joint: slerp for the turns, linear for the offsets. If you mix places in the world, a bone between two poses gets shorter, by case 26’s argument: the midpoint of a chord lies inside the circle.</p>
<p>What it is used for: passing from one clip to another over a fraction of a second, and walking at a speed between two clips. For the second, both must be in the same phase of the step, or a left foot is mixed with a right one, and both legs stay near the middle. Gregory does the matching with <b>normalised time</b>, or phase, which runs from 0 to 1 in every clip (12.4.1.5).</p>
<h3>27.3 What the figure is doing</h3><p>Stand, walk, sit, turn: use P4’s state machine, with a mixing time for each change. Keep a state for each <i>activity</i>, and let the mixture deal with speed. With one state for each speed, n states can need n(n − 1) changes: 90 for 10.</p>
<h3>27.4 Who moves whom</h3><p>Either the program moves the figure and the clip follows, or the movement stored in the clip moves the figure (<b>root motion</b>). The first reacts at once to the player, and the feet may slide. The second keeps the feet right, and the figure can stop only where the clip allows it. For walking under a player’s control, the first is usual, and for climbing onto a platform the second.</p>
<h3>27.5 From the foot to the knee</h3><p>Given the hip, a target for the foot, and bone lengths a and b, where is the knee? The three lengths a, b and d, the distance from the hip to the target, form a triangle. Let the knee be x along the line from hip to target and y away from it. Then x² + y² = a² and (d − x)² + y² = b². Subtract the second from the first:</p>
<div class="scroll eq"><span>2dx − d² = a² − b²,   x = (a² − b² + d²)/(2d),   y = √(a² − x²)</span></div>
<p><i>Example.</i> a = b = 5, d = 8: x = 4, y = 3.</p>
<p>y says how far, and any direction at right angles to the line would do. A <b>pole</b>, a point in front of the knee, chooses: take the vector from the hip to the pole, remove its part along the line (F2’s projection), and make it unit length. If the pole is behind, the knee bends backwards.</p>
<p>If d &gt; a + b, the target can’t be reached: straighten the leg towards it. If d &lt; |a − b| it is too near: keep that distance. In both cases limit d <i>before</i> using the formula, or the root gets a negative number. If the target is at the hip itself, there is no direction, so choose one.</p>
<p>For longer chains there are infinitely many answers. Eberly explains why that is hard (p. 340), and gives methods that repeat small corrections.</p>
<h3>27.6 Keeping a foot in place</h3><ol><li>Let the phase come from distance, as in case 22.</li><li>When a foot touches the ground, store its place in the world.</li><li>While it is down, solve the leg for that place.</li><li>On uneven ground, find the height below the foot with a ray, and lower the hips if the lower foot can’t reach.</li><li>When the foot lifts, pass back to the clip gradually.</li></ol>
<p>Gregory describes steps 2 and 3 as foot IK (12.11.4.2). He warns that how quickly a figure responds matters more to the player than perfect feet.</p>
<h3>27.7 Approaching a value at the same speed everywhere</h3><p><code>x += (target − x) * 0.1</code> in each frame leaves 0.9 of the distance. After one second at 60 frames, 0.9<sup>60</sup> = 0.0018 is left, and at 30 frames, 0.9<sup>30</sup> = 0.042. What we want is a share that depends on time:</p>
<div class="scroll eq"><span>x = target + (x − target) e<sup>−rate × Δt</sup></span></div>
<p>Two steps of Δt/2 now equal one of Δt, because e<sup>−r Δt/2</sup> squared is e<sup>−r Δt</sup>. It is the same law as case 17’s fog.</p>`,
ex:`// A different problem: a dimmer that follows a schedule, round the clock.
const keys = [[6, 0.2], [12, 1], [20, 0.3]];        // hour, brightness
function lampAt(hour) {
  hour = ((hour % 24) + 24) % 24;
  let i = keys.findLastIndex(k => k[0] <= hour);
  const a = keys[(i + keys.length) % keys.length], b = keys[(i + 1) % keys.length];
  const gap = (b[0] - a[0] + 24) % 24, into = (hour - a[0] + 24) % 24;
  return a[1] + (b[1] - a[1]) * into / gap;
}
lampAt(9);    // 0.6
lampAt(1);    // 0.25, half way from 20:00 to 6:00`,
contract:`<ul><li><code>sampleTrack(keys, t, length, mix)</code>: <code>keys</code> is a list of <code>{t, v}</code> in order of time, all from 0 up to but not including <code>length</code>. The clip loops. <code>mix(a, b, x)</code> blends two values. Any t is allowed, even negative. One key means a constant.</li><li><code>blendPoses(a, b, w)</code>: lists of <code>{q, t}</code>. Return a new list. Use your <code>slerp</code>.</li><li><code>twoBone(hip, target, pole, a, b)</code> returns <code>{knee, foot}</code>. Keep both bone lengths exact. If the target is too far, or nearer than |a − b|, put the foot as close to it as it can be, on the line from the hip.</li><li><code>damp(x, target, rate, dt)</code>.</li></ul>`,
stub:`function sampleTrack(keys, t, length, mix) {
  return keys[0].v;
}

function blendPoses(a, b, w) {
  return a;
}

function twoBone(hip, target, pole, a, b) {
  return { knee: hip, foot: target };
}

function damp(x, target, rate, dt) {
  return x;
}
`,
trace:[['Keys at 0 s (value 10) and 0.6 s (value 40), length 0.8 s. The value at 0.7 s =',()=>sampleTrack([{t:0,v:10},{t:.6,v:40}],.7,.8,(a,b,x)=>a+(b-a)*x)],['Thigh 0.5, shin 0.5, hip to target 0.8. How far out is the knee?',()=>{const k=twoBone([0,0,0],[0,-.8,0],[0,0,-9],.5,.5).knee;return Math.hypot(k[0],k[2])}],['100 joints, 30 a second, 10 numbers, 4 bytes. KB for one second (1 KB = 1000) =',()=>120],['damp from 1 towards 0 at rate 10 for 0.1 s (3 decimals) =',()=>damp(1,0,10,.1)]],
tests:[['Finds the right pair of keys, and wraps across the join',()=>{const K=[{t:.1,v:0},{t:.4,v:3},{t:.5,v:13}],m=(a,b,x)=>a+(b-a)*x,s=t=>sampleTrack(K,t,1,m);return _near(s(.1),0)&&_near(s(.25),1.5)&&_near(s(.45),8)&&_near(s(.8),6.5)&&_near(s(.05),13/12,1e-6)&&_near(s(1.25),1.5)&&_near(s(-.75),1.5)&&sampleTrack([{t:.3,v:7}],.9,1,m)===7}],
['Poses blend joint by joint, the short way',()=>{const s=Math.sin(.4),c=Math.cos(.4),A=[{q:[0,0,0,1],t:[0,0,0]},{q:[0,0,0,1],t:[2,0,0]}],B=[{q:[0,-s,0,-c],t:[1,0,4]},{q:[0,0,0,1],t:[0,2,0]}],p=blendPoses(A,B,.5);return p.length===2&&_same(p[0].t,[.5,0,2])&&_same(p[1].t,[1,1,0])&&_near(Math.abs(p[0].q[3]),Math.cos(.2),1e-6)&&A[0].t[0]===0}],
['The leg reaches a target in range, with exact bone lengths',()=>{const D=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]),H=[.1,.9,.2];for(const T of[[.1,.1,.2],[.3,.2,.6],[-.2,.35,0]]){const r=twoBone(H,T,[.1,.5,-5],.45,.42);if(!_same(r.foot,T,1e-6)||!_near(D(H,r.knee),.45,1e-6)||!_near(D(r.knee,T),.42,1e-6))return false}return true}],
['The knee bends towards the pole',()=>{const f=twoBone([0,1,0],[0,.2,0],[0,.6,-3],.5,.5).knee,b=twoBone([0,1,0],[0,.2,0],[0,.6,3],.5,.5).knee,s=twoBone([0,1,0],[0,.2,0],[4,0,0],.5,.5).knee;return f[2]<-.29&&b[2]>.29&&s[0]>.29&&Math.abs(s[2])<1e-9}],
['Out of reach, it goes straight and stops short',()=>{const r=twoBone([0,2,0],[0,0,0],[0,1,-1],.5,.4),n=twoBone([0,0,0],[0,-.05,0],[0,0,-1],.6,.4);return _same(r.foot,[0,1.1,0],1e-6)&&_same(r.knee,[0,1.5,0],1e-3)&&_same(n.foot,[0,-.2,0],1e-6)&&_near(Math.hypot(...n.knee),.6,1e-6)}],
['Damping gives the same answer at any frame rate',()=>{let a=5;for(let i=0;i<10;i++)a=damp(a,2,6,.01);return _near(a,damp(5,2,6,.1),1e-9)&&damp(5,2,6,0)===5&&_near(damp(5,2,6,1e3),2)}]],
clues:[`After the last key comes the first one again. How long is the time between them?`,`Draw the hip, the knee and the target, and the height from the knee. Which two right triangles appear?`,`From the direction to the pole, take away the part along the leg. That is F2’s projection.`],
ask:[`Two poses of a bent arm are mixed halfway. Compare the length of the forearm when places are mixed and when turns are.`,`What must agree before you mix walking and running?`,`Derive the place of the knee from three lengths. What does the pole decide?`,`Would you let the program or the clip move the figure when it walks, and when it climbs? Give the reason for each.`,`Work out what is left after a second of <code>x += (target − x) × 0.1</code> at 30 and at 60 frames a second.`,`An hour of movement has to fit into 20 MB. Calculate the raw size, and name the steps that reduce it.`],
reads:[['s','12.4'],['s','12.6.1'],['s','12.6.2.2'],['s','12.7.2'],['s','12.8'],['s','12.10'],['s','12.11.4.2'],['p',316],['p',339]],
show:()=>{const C=76,R=24,g=Array(C*R).fill(' '),S=[[7,'.'],[7,'-'],[7,'+'],[7,'#']],put=(a,b,c)=>{for(let i=0;i<=40;i++){const x=a[0]+(b[0]-a[0])*i/40,y=a[1]+(b[1]-a[1])*i/40,q=Math.round(4+x*18),r=Math.round(R-2-y*18*.6*1.1);if(q>=0&&q<C&&r>=0&&r<R)g[r*C+q]=i%40?c:'o'}};for(let k=0;k<7;k++){const x=.35+k*.55,ph=(k/6)*Math.PI*2,fx=x+.3*Math.cos(ph),fy=Math.max(0,.24*-Math.sin(ph));for(const[o,c]of[[0,'#'],[Math.PI,':']]){const F=[x+.3*Math.cos(ph+o),Math.max(0,-.24*Math.sin(ph+o)),0],r=twoBone([x,1.02,0],F,[x+5,.6,0],.55,.53);put([x,1.02],r.knee,c);put(r.knee,r.foot,c)}}for(let c=0;c<C;c++)if(g[(R-1)*C+c]===' ')g[(R-1)*C+c]='=';return{cols:C,rows:R,chars:g.join('')}},showNote:'Seven moments of a walk to the right. I place only the feet. Your solver finds every knee.'},

{id:28,t:'Faces',story:`A face is moved by many small muscles under the skin, which few joints can imitate. This case stores expressions as differences from a resting face, turns the eyes, softens light on skin, and works out how large a face must be on the screen to be read. Gregory covers the first in 12.1.3, 12.5 and 12.6.`,
q:`What makes a face look alive, and how is it moved?`,
body:`<h3>28.1 Expressions as differences</h3><p>Sculpt the same mesh in several expressions, with the vertices in the same order. For each, store the difference from the resting face:</p>
<div class="scroll eq"><span>v = base + Σ wᵢ × differenceᵢ</span></div>
<p>This is a <b>blend shape</b>, or morph target. With weight 0 nothing changes, with 1 the expression is reached, and several add up.</p>
<p>A smile leaves most of the head as it is. So store only the vertices that move, with their numbers. For 50 shapes and 10,000 vertices: 50 × 10,000 × 12 bytes = 6 MB if everything is stored. If each shape moves a tenth of them, 50 × 1,000 × 14 = 0.7 MB, with 2 bytes for each number.</p>
<h3>28.2 What to sculpt</h3><p>Make shapes for single movements, such as raising the inner brow or pulling a corner of the mouth, and not for feelings. A feeling is then a set of weights. The Facial Action Coding System of Ekman and Friesen (1978) is a list of such movements.</p>
<p>Adding goes wrong when two shapes move the same skin. "Jaw open" plus "lips closed" gives something no face does. The repair is another shape, made for the combination, with the <i>product</i> of the two weights: it is 0 unless both are active.</p>
<p>The jaw is better as a joint. It turns about a hinge, and a blend shape moves each point along a straight line, which cuts across the arc.</p>
<h3>28.3 Speech</h3><p>Several sounds share a mouth shape. For p, b and m the lips are closed. Such a shape is called a <b>viseme</b>, and about a dozen are enough for English at this size. Two things matter most: the lips must close completely for p, b and m, and each shape should begin slightly before its sound. Pass from one to the next with weights, and don’t wait for each to be complete.</p>
<h3>28.4 Where the eyes look</h3><p>To turn an eye towards a target, take the vector from one to the other in the head’s directions, (x, y, z), with z forward:</p>
<div class="scroll eq"><span>yaw = atan2(x, z),   pitch = atan2(y, √(x² + z²))</span></div>
<p>and hold both within limits, because an eye turns only so far, and then the head follows. The limits are parameters here. About 35° to the side and 25° up and down look believable.</p>
<p>Eyes don’t glide from one target to another. They jump and stay. A small random wait between jumps looks more alive than any smooth movement. A blink closes quickly and opens more slowly: in this case 0.1 s and 0.2 s. A small highlight on the eye, from case 6, matters more than its colour.</p>
<h3>28.5 Light that comes back out of the skin</h3><p>Skin lets light in, and some of it comes out a short way off. So the edge between light and shadow on a cheek is soft. Computing that properly is expensive. An imitation lets the light reach a little past the edge. With c = N · L and a width w between 0 and 1:</p>
<div class="scroll eq"><span>wrapped = max(0, (c + w)/(1 + w)) / (1 + w)</span></div>
<p><i>Why divide a second time?</i> So that the total stays the same. Add Lambert’s cosine over all directions on a sphere. A slice between c and c + dc has area 2π dc, so ∫₀¹ c × 2π dc = π. For the wrapped form:</p>
<div class="scroll eq"><span>∫<sub>−w</sub>¹ (c + w)/(1 + w)² × 2π dc = 2π/(1 + w)² × (1 + w)²/2 = π</span></div>
<p>Without the second division the face would receive 1 + w times the light. With it, what the shadow side gains the lit side loses.</p>
<h3>28.6 Dark skin</h3><p>On darker skin less light comes back from inside, while the reflection at the surface stays about the same (f₀ near 0.03 to 0.04, case 9). So the highlight makes up a larger part of what is seen. If a face looks grey and flat, the cause is usually that ambient light or the skin colour was raised to make it brighter. Keep the colour true, and add light that shows the form:</p>
<ul><li>a large, soft highlight, varying a little across the face</li><li>a lamp from the side or behind, as in case 30</li><li>a background that differs in brightness, checked <i>after</i> tone mapping</li></ul>
<p>Hair needs the same care. An afro is a volume with an irregular edge. Locs and braids are tubes, which case 24 can build and case 26 can move. The People page has a simple version of both.</p>
<h3>28.7 How large must a face be?</h3><p>An eye is about a fifth of a face’s width. To tell the iris from the white you need about four samples across the eye, so 20 across the face. With case 2’s two samples in a cell, that is 10 cells as the minimum. On a platform where a person is 8 cells tall, a head is about one cell.</p>
<p>So don’t draw faces in a crowd, and go to a close view when somebody speaks. The sampling decides it, and the design follows.</p>
<h3>28.8 Nearly human</h3><p>In 1970 Masahiro Mori described the <b>uncanny valley</b>: figures become more pleasing as they look more human, until they are almost right, and then suddenly less. A face made of characters doesn’t try to be taken for real, so small errors in it do less harm. Use the freedom for expression.</p>`,
ex:`// A different problem: a recipe with adjustments that add up.
const base = { flour: 500, water: 300, salt: 10 };
const changes = { wetter: { water: 60 }, saltier: { salt: 4 } };   // only what differs
function mixDough(weights) {
  const out = { ...base };
  for (const k in weights)
    for (const part in changes[k]) out[part] += changes[k][part] * weights[k];
  return out;
}
mixDough({ wetter: 0.5, saltier: 1 });   // flour 500, water 330, salt 14`,
contract:`<ul><li><code>morph(base, shapes, weights)</code>: <code>base</code> is a flat list of x, y, z. Each shape is <code>{i, d}</code>: a list of point numbers, and a flat list of their deltas. Return a new flat list. Don’t touch the base.</li><li><code>gaze(eye, target, maxYaw, maxPitch)</code> returns <code>{yaw, pitch}</code> in radians, held within the limits. Head space: x right, y up, z forward.</li><li><code>wrapLight(c, w)</code>: the energy-conserving formula, with c = N·L.</li><li><code>blinkAt(t, start)</code>: how closed the eye is, 0 to 1. It closes evenly over 0.1 s from <code>start</code>, then opens evenly over 0.2 s. Otherwise it’s 0.</li></ul>`,
stub:`function morph(base, shapes, weights) {
  return base;
}

function gaze(eye, target, maxYaw, maxPitch) {
  return { yaw: 0, pitch: 0 };
}

function wrapLight(c, w) {
  return Math.max(0, c);
}

function blinkAt(t, start) {
  return 0;
}
`,
trace:[['Base 2, deltas 0.5 and −0.2, weights 1 and 0.5. The result =',()=>morph([2,0,0],[{i:[0],d:[.5,0,0]},{i:[0],d:[-.2,0,0]}],[1,.5])[0]],['wrapLight(0, 0.5) (3 decimals) =',()=>wrapLight(0,.5)],['A target 1 right and 1 forward of the eye, limit 0.6. yaw =',()=>gaze([0,0,0],[1,0,1],.6,.4).yaw],['The fewest letters across a face that can separate iris from white',()=>10]],
tests:[['Shapes add up and touch only their own points',()=>{const b=[0,0,0,1,1,1,2,2,2],r=morph(b,[{i:[1],d:[1,0,0]},{i:[1,2],d:[0,2,0,0,0,-4]}],[.5,.25]);return _same(Array.from(r),[0,0,0,1.5,1.5,1,2,2,1])&&b[3]===1&&r!==b}],
['Zero weights give the base, and weights may go past 1 or below 0',()=>{const s=[{i:[0],d:[1,2,3]}];return _same(Array.from(morph([5,5,5],s,[0])),[5,5,5])&&_same(Array.from(morph([5,5,5],s,[-1])),[4,3,2])&&_same(Array.from(morph([5,5,5],s,[2])),[7,9,11])}],
['Eyes turn to the target, up is up, and both respect their limits',()=>{const g=gaze([.03,0,.1],[.03,0,5],.6,.4),r=gaze([0,0,0],[1,0,2],9,9),u=gaze([0,0,0],[3,5,4],9,9),l=gaze([0,0,0],[-5,-9,1],.6,.4);return _near(g.yaw,0)&&_near(g.pitch,0)&&_near(r.yaw,Math.atan(.5))&&_near(u.pitch,Math.PI/4)&&_near(l.yaw,-.6)&&_near(l.pitch,-.4)}],
['Wrapped light reaches past the edge and then stops',()=>wrapLight(-.2,.5)>0&&wrapLight(-.5,.5)===0&&wrapLight(-.9,.5)===0&&_near(wrapLight(.7,0),.7)&&wrapLight(1,.5)<1],
['It sends back no more light than Lambert does, for any wrap',()=>{for(const w of[0,.25,.5,1]){let s=0;const N=20000;for(let i=0;i<N;i++){const c=-1+2*(i+.5)/N;s+=wrapLight(c,w)*2*Math.PI*2/N}if(Math.abs(s-Math.PI)>1e-3)return false}return true}],
['A blink shuts fast, opens slower and then rests',()=>blinkAt(.9,1)===0&&_near(blinkAt(1.05,1),.5)&&_near(blinkAt(1.1,1),1)&&_near(blinkAt(1.2,1),.5)&&_near(blinkAt(1.35,1),0)]],
clues:[`Two loops: over the shapes, and over the points that each one moves. One number finds the difference, another the point.`,`For the pitch you need the height and the <i>horizontal</i> distance. Which two parts make the horizontal distance?`,`If the total isn’t kept, what is missing after the cut at zero?`],
ask:[`Compare a jaw that turns with one that is shifted: which path does the chin take in each?`,`Integrate the wrapped light over all directions, and show that the result is π for every w.`,`You have 2 MB for the shapes of a face. Calculate what 50 shapes need, and decide what to leave out.`,`A dark face looks grey in your scene. Which three numbers do you check first, and in what order?`,`A figure’s eyes look dead. Name what you would change, and begin with what matters most.`,`From which distance on is there no point in drawing a face on your station? Show the calculation.`],
reads:[['s','12.1.3'],['s','12.6.6.3'],['s','11.3.3.5'],['p',349]],also:`Paul Ekman and Wallace Friesen, "Facial Action Coding System", 1978. Masahiro Mori, "The Uncanny Valley", 1970.`,
show:()=>{const C=76,R=24,g=Array(C*R).fill(' '),N=24,base=[],id={};const add=(n,f)=>{id[n]=base.length/3;for(let k=0;k<=N;k++)base.push(...f(k/N),0)};add('top',t=>[(t-.5)*.7,-.42]);add('low',t=>[(t-.5)*.7,-.46]);add('bl',t=>[-.5+t*.36,.46]);add('br',t=>[.14+t*.36,.46]);const sh=(...p)=>{const i=[],d=[];p.forEach(([n,f])=>{for(let k=0;k<=N;k++){i.push(id[n]+k);d.push(...f(k/N),0)}});return{i,d}},U=t=>(2*t-1)**2,smile=sh(['top',t=>[(t-.5)*.16,.2*U(t)-.05]],['low',t=>[(t-.5)*.16,.2*U(t)-.08]]),jaw=sh(['low',t=>[0,-.26*(1-U(t))]],['top',t=>[-(t-.5)*.14,0]]),up=sh(['bl',t=>[0,.13]],['br',t=>[0,.13]]),cross=sh(['bl',t=>[.05*t,-.16*t]],['br',t=>[-.05*(1-t),-.16*(1-t)]],['top',t=>[0,-.12*U(t)]],['low',t=>[0,-.12*U(t)]]);const X=[[0,0,0,0],[1,0,.2,0],[.2,1,1,0],[0,0,0,1]];X.forEach((w,f)=>{const p=morph(base,[smile,jaw,up,cross],w),cx=9.5+f*19,put=(x,y,c)=>{const q=Math.round(cx+x*13),r=Math.round(R/2-y*13*.6*1.25);if(q>=0&&q<C&&r>=0&&r<R)g[r*C+q]=c};for(let a=0;a<6.3;a+=.04)put(Math.cos(a)*.68,Math.sin(a)*1.02,'.');for(let i=0;i<p.length;i+=3)put(p[i],p[i+1],i/3<id.bl?'=':'#');const e=gaze([0,0,0],[[0,0,1],[.6,0,1],[0,.6,1],[-.6,-.2,1]][f].map(v=>v),.6,.4);for(const s of[-.32,.32]){for(let a=0;a<6.3;a+=.2)put(s+Math.cos(a)*.15,.22+Math.sin(a)*.1,'-');put(s+e.yaw*.18,.22+e.pitch*.16,'@')}});return{cols:C,rows:R,chars:g.join('')}},showNote:'One set of points and four shapes: resting, smiling, surprised, cross. The eyes use your gaze.'},

{id:29,t:'Crowds on a phone',needs:[3],story:`Sixty people have to be drawn on a phone in about 8 ms. That can’t be done by drawing each in full detail. This case decides how much work each person gets, from their size on the screen, and gives up detail where it is least seen. Eberly treats levels of detail in his chapter 7 (from p. 378), and Gregory culling in 11.2.7.1.`,
q:`How much work does each person deserve in this frame?`,
body:`<h3>29.1 Start from the time</h3><p>At 30 frames a second there are 33 ms. Lighting, shadows and characters take most of that. Say that 8 ms are left for people. If one skinned body takes 3 ms on your phone, two fit. <i>Measure that number yourself.</i> It is an assumption here, and everything after it depends on it.</p>
<p>The order of work is: set the budget, measure the cost of one, divide, and only then choose a method.</p>
<h3>29.2 How large is a person on the screen?</h3><p>From case 8, a height h at depth z covers zoom × h/z in screen units, and the screen’s height is 2 units on <code>rows</code> rows:</p>
<div class="scroll eq"><span>cells tall = (rows/2) × zoom × h / distance</span></div>
<p>With 72 rows, zoom 1.3 and 1.74 m: 81/distance. At 4 m that is 20 cells, at 10 m 8, and at 27 m 3.</p>
<p>Choose detail by this number and not by distance. When the zoom doubles, a distant person is suddenly twice as large, and distance alone wouldn’t show it.</p>
<div class="scroll"><table class="tb"><thead><tr><th>Cells tall</th><th>Draw</th><th>Movement</th></tr></thead><tbody><tr><td>talking to you</td><td>a full head, case 28</td><td>everything</td></tr><tr><td>20 and more</td><td>a skinned body</td><td>every frame</td></tr><tr><td>8 to 20</td><td>a card with normals, case 23</td><td>8 pictures</td></tr><tr><td>3 to 8</td><td>a plain card</td><td>4 pictures</td></tr><tr><td>under 3</td><td>one dark character</td><td>none</td></tr></tbody></table></div>
<p>Each row is a <b>level of detail</b>.</p>
<h3>29.3 Not changing back and forth</h3><p>A person who sways at exactly 8 cells would change level in every frame. Use case 20’s gap between two thresholds. With a slack of 10%, move to the finer level only at 8.8 cells or more, and to the coarser only below 7.2. Between them, keep what you have.</p>
<p>So the function needs the <i>present</i> level as an input. The size alone isn’t enough to answer.</p>
<h3>29.4 Leaving out what can’t be seen</h3><p>Put a sphere round each person: centre c and radius r. In the camera’s coordinates from case 3, x to the right and z forward, the right edge of the view is the plane x = a z, with a = aspect/zoom. The distance of c outside that plane is</p>
<div class="scroll eq"><span>(x − a z) / √(1 + a²)</span></div>
<p>from F2’s projection on the plane’s unit normal (1, −a)/√(1 + a²). The person is out of view if it is more than r.</p>
<p>Comparing x with a z + r looks right and is too strict. That measures sideways and not at right angles to the slanted edge. With a = 1, a sphere may reach 1.41 r sideways and still touch the view. People would vanish while an arm is still visible.</p>
<p>The test may keep somebody who can’t be seen, near a corner. It never removes somebody who can. That is the right way round for an error.</p>
<p><i>Two exceptions.</i> Someone outside the view can cast a shadow into it, or appear in the wet floor. Those need tests of their own.</p>
<h3>29.5 Moving less often</h3><p>Far away, a new pose in every fourth frame is enough. Spread the people over the four frames with case 20’s <code>share</code>, so that the work is even. And poses can be shared: twelve walks with different phases, heights and coats look like sixty people, and are computed twelve times.</p>
<h3>29.6 One mesh, many places</h3><p>Each separate order to a graphics card costs time in preparation. <b>Instancing</b> sends the mesh once, with a list of places and colours (Gregory, 11.1.1.5). In your renderer the counterpart is memory: everyone of one kind reads the same pictures, and only place, phase and colour are their own.</p>
<h3>29.7 When it still doesn’t fit</h3><p>Add up the costs. While the sum is over the limit, take the <i>farthest</i> person who can still go down a level, and move them down one. Go on until it fits or nobody can go lower.</p>
<p>The loop ends, because each round uses up one of at most people × levels steps. It is F7’s greedy method, and not always the best: one near person might free as much as five far ones. But a loss of detail far away is hardly noticed, and that is what counts here.</p>
<p><i>Example.</i> Costs 3, 1, 0.3, 0.1 for levels 0 to 3, limit 4, people at 3, 6 and 12 m, all at level 0: 9. The farthest goes to level 3 in three steps: 6.1. Then the middle one: 1 gives 4.1, and 0.3 gives 3.4. Levels 0, 2, 3.</p>
<h3>29.8 A plan for the stations</h3><ol><li>Build one body with exchangeable hair and coats (cases 24 to 26).</li><li>Move it by distance, with feet that stay in place (case 27).</li><li>In advance, draw it from 8 directions in 8 phases, with mask, normals, depth and colour (case 23).</li><li>On the platform show those cards, lit by the station’s lamps, and also in the floor.</li><li>In a conversation, change to the close view (case 28).</li></ol>
<p>At 8 cells tall, the card and the body can hardly be told apart.</p>`,
ex:`// A different problem: packing for a flight with a weight limit.
// Take the heaviest swap from the least important item first.
const bag = [{ n: 'camera', rank: 1, kg: [3, 1] }, { n: 'boots', rank: 3, kg: [4, 2] }, { n: 'coat', rank: 2, kg: [3, 1] }];
function pack(limit) {
  const pick = bag.map(() => 0);                       // 0 = full size, 1 = light version
  const total = () => bag.reduce((s, b, i) => s + b.kg[pick[i]], 0);
  for (const i of bag.map((_, i) => i).sort((a, b) => bag[b].rank - bag[a].rank))
    if (total() > limit) pick[i] = 1;
  return pick;
}
pack(7);   // [0, 1, 1]: boots first, then the coat`,
contract:`<ul><li><code>lettersTall(height, distance, zoom, rows)</code>.</li><li><code>pickLod(size, now, limits, slack)</code>: <code>limits</code> falls, for example <code>[20, 8, 3]</code>. Level 0 is for sizes of 20 and up, level 3 for under 3. Starting from level <code>now</code>, move to finer levels only while size ≥ limit × (1 + slack), and to coarser ones only while size &lt; limit × (1 − slack).</li><li><code>inView(centre, radius, cam, aspect)</code>: <code>cam</code> is <code>{pos, yaw, pitch, zoom}</code>. False only if the sphere is entirely behind the eye or entirely outside one side of the view.</li><li><code>fitBudget(people, costs, limit)</code>: each person is <code>{distance, lod}</code>, and <code>costs[lod]</code> falls as lod grows. While the total is over the limit, take the farthest person who can still go coarser and move them one level. Return the list of levels in the original order. If nothing more can drop, return what you have.</li></ul>`,
stub:`function lettersTall(height, distance, zoom, rows) {
  return rows;
}

function pickLod(size, now, limits, slack) {
  return now;
}

function inView(centre, radius, cam, aspect) {
  return true;
}

function fitBudget(people, costs, limit) {
  return people.map(p => p.lod);
}
`,
trace:[['72 rows, zoom 1.5, a person 1.8 m tall at 9 m. Letters tall =',()=>lettersTall(1.8,9,1.5,72)],['Size 8.4, now at level 2, limits 20, 8, 3, slack 0.1. The new level =',()=>pickLod(8.4,2,[20,8,3],.1)],['Costs 3, 0.4, 0.1 ms. Four people at level 0 and a limit of 8. How many end up at level 0?',()=>fitBudget([1,2,3,4].map(d=>({distance:d,lod:0})),[3,.4,.1],8).filter(l=>l===0).length],['A budget of 8 ms and 3 ms a body. Whole bodies you can afford =',()=>2]],
tests:[['Size on screen grows with zoom and shrinks with distance',()=>_near(lettersTall(1.74,10,1.3,72),8.1432)&&_near(lettersTall(1.74,5,1.3,72),16.2864)&&_near(lettersTall(1.74,10,2.6,72),16.2864)],
['The level holds still near a limit and jumps when it must',()=>{const L=[20,8,3];return pickLod(8.4,1,L,.1)===1&&pickLod(8.4,2,L,.1)===2&&pickLod(8.9,2,L,.1)===1&&pickLod(7.1,1,L,.1)===2&&pickLod(50,3,L,.1)===0&&pickLod(1,0,L,.1)===3&&pickLod(7.5,0,L,.1)===1}],
['Someone swaying at the limit never flickers',()=>{let l=2,n=0;for(let i=0;i<200;i++){const k=pickLod(8+.6*Math.sin(i),l,[20,8,3],.1);if(k!==l)n++;l=k}return n===0}],
['Keeps what is visible and drops what is behind',()=>{const c={pos:[0,0,0],yaw:0,pitch:0,zoom:1};return inView([0,0,5],1,c,1)===true&&inView([0,0,-5],1,c,1)===false&&inView([0,0,-.5],1,c,1)===true&&inView([20,0,5],1,c,1)===false&&inView([0,-20,5],1,c,1)===false}],
['Touching the slanted edge counts as in view',()=>{const c={pos:[0,0,0],yaw:0,pitch:0,zoom:1};return inView([6.3,0,5],1,c,1)===true&&inView([6.5,0,5],1,c,1)===false&&inView([11.8,0,5],1,c,2)===true&&inView([12.4,0,5],1,c,2)===false}],
['It works from a moved and turned camera',()=>{const c={pos:[3,1,2],yaw:Math.PI/2,pitch:0,zoom:1.5};return inView([13,1,2],.5,c,1.5)===true&&inView([-7,1,2],.5,c,1.5)===false&&inView([3,1,12],.5,c,1.5)===false}],
['Never drops anyone with a visible point',()=>{const c={pos:[0,1,0],yaw:.7,pitch:-.3,zoom:1.4},a=axes(.7,-.3);for(let i=0;i<3000;i++){const r=Math.random,x=r()*2-1,y=r()*2-1,d=r()*20+.1,as=1.6,p=[0,1,2].map(k=>c.pos[k]+d*(a.forward[k]+a.right[k]*x*as/1.4+a.up[k]*y/1.4)),R=r()*2+.1,u=r()*6.28,v=r()*2-1,s=Math.sqrt(1-v*v),q=[p[0]+R*s*Math.cos(u),p[1]+R*v,p[2]+R*s*Math.sin(u)];if(!inView(q,R+1e-6,c,as))return false}return true}],
['Detail is taken from the farthest first, until it fits',()=>{const P=[{distance:2,lod:0},{distance:9,lod:0},{distance:5,lod:0}],C=[3,1,.2];return _same(fitBudget(P,C,9),[0,0,0])&&_same(fitBudget(P,C,7.5),[0,1,0])&&_same(fitBudget(P,C,6.5),[0,2,0])&&_same(fitBudget(P,C,4.5),[0,2,1])&&_same(fitBudget(P,C,0),[2,2,2])&&P[1].lod===0}]],
clues:[`To become finer you compare with a larger number than to become coarser. Which two?`,`Three dot products turn the centre into the camera’s coordinates. What is left is a drawing in the plane.`,`After one step, look for the farthest again. It may be the same person.`],
ask:[`Sixty people, 8 ms, a phone. In what order do you decide?`,`Why does the size on the screen decide, and not the distance? Give an example in which they disagree.`,`Name two things that somebody outside the view can still do to the picture.`,`A stadium with 20,000 people: compare many copies of one mesh, stored movements and pictures made in advance, in memory and time.`,`What would you measure first, and which result would make you change the plan?`],
reads:[['p',376],['p',378],['p',379],['s','11.2.7.1'],['s','11.1.1.5'],['s','12.8.6'],['s','10.8']],
show:()=>{const C=76,R=30,g=Array(C*R).fill(' '),col=new Float32Array(C*R*3).fill(.4),cam={pos:[0,1.6,0],yaw:0,pitch:0,zoom:1.3},K=[[1,.7,.2],[.3,1,.6],[.4,.7,1],[.45,.45,.45]];let n=0;for(let r=0;r<R;r++)for(let c=0;c<C;c++){const x=(c-C/2)*.42,z=(R-3-r)*.72;if(Math.abs(Math.abs(x)-z*1.6/1.3)<.3&&z>0)g[r*C+c]='.';if(((c*7+r*13)%11)===0&&z>1){const s=lettersTall(1.75,Math.hypot(x,z),1.3,72),l=pickLod(s,1,[20,8,5],.05),v=inView([x,.9,z],.9,cam,1.6);g[r*C+c]=v?'0123'[l]:'-';col.set(v?K[l]:[.25,.2,.2],(r*C+c)*3)}}g[(R-3)*C+C/2]='@';col.set([1,1,1],((R-3)*C+C/2)*3);return{cols:C,rows:R,chars:g.join(''),colors:col}},showNote:'The crowd from above. You are the @. Numbers are your levels of detail, and dashes were culled.'}
]})());
