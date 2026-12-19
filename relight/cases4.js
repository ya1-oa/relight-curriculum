// Cases 22 to 29: people. First the cards the site draws today, then bodies, motion, faces and crowds.
window.CASES.push(...(()=>{
const eq=(...a)=>`<div class="scroll eq">${a.map(x=>x[0]==='<'?x:`<span>${x}</span>`).join('')}</div>`;
const tb=(h,...r)=>`<div class="scroll"><table class="tb"><thead><tr>${h.map(x=>`<th>${x}</th>`).join('')}</tr></thead><tbody>${r.map(q=>`<tr>${q.map(x=>`<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
return [
{id:22,t:'Billboard people: how the site draws them now',needs:[3],story:'In TRIPLE BLACK, people (js/tb/people.mjs) are flat images on vertical cards that turn to face the camera. This case traces that pipeline from data to character and finds where it breaks: feet that slide, figures that flatten as you walk round them, and edges that shimmer.',
q:'Exactly what does my site do to put a person on the platform, and where does it break?',
body:`<h3>22.1 The current pipeline</h3><ol><li><b>Paint.</b> <code>paint()</code> in <code>people.mjs</code> draws a white figure on a hidden canvas, 48 × 112 pixels, with lines for legs and arms, a coat shape, an ellipse for the head and one of eight kinds of hair or hat. All lengths are in hundredths of the figure’s height.</li><li><b>Keep the alpha.</b> <code>sprite()</code> reads the pixels back and keeps one byte each: how solid it is. Colour is thrown away. 48 × 112 = 5,376 bytes.</li><li><b>Cache.</b> The key is kind, picture number and pose. Eight walk pictures for eight kinds is 64 masks, about 344 KB. Nothing is painted twice.</li><li><b>Place.</b> A person is data: x, y, z, width 0.62, height 1.74, a colour and the current mask.</li><li><b>Turn.</b> Each frame, <code>render()</code> gives every person a normal: the flat arrow from them to your eye. That makes an upright card facing you.</li><li><b>Hit.</b> <code>cast()</code> tests every ray against every card: one division for the plane, then u and v, then one lookup in the mask. Under 128 and the ray goes on.</li><li><b>Shade.</b> The hit gets the flat colour, lit with the card’s normal. Then fog, then a letter, with an outline where one object’s number meets another’s.</li></ol>
<h3>22.2 Strengths of the current approach</h3><p>Say this first in an interview. People respect someone who can defend old code.</p><ul><li><b>Occlusion is exact.</b> The card competes on distance with everything else, per ray. A pillar cuts a person cleanly.</li><li><b>Holes work without sorting.</b> This is <b>alpha testing</b>: a texel is in or out. Real blending would need back-to-front order.</li><li><b>It’s cheap to make.</b> No artist, no model, no loading.</li><li><b>It suits the resolution.</b> At ten metres a person is about eight letters tall. A face would be wasted.</li></ul>
<h3>22.3 Keeping the black figures</h3><p>Dark coats plus a sideways normal give you people who are nearly black, ringed by outline letters. That look is right for this place, and nothing below takes it away. Case 30 shows how to get it on purpose. The list here is about what happens by <b>accident</b>.</p>
<h3>22.4 Failure modes</h3>${tb(['You see','Cause in the code','Fix'],['Light on people changes when <b>you</b> move','The normal points at the eye, so it turns with you. Under an overhead lamp only its sideways part counts','Real normals: case 23'],['No people in the wet floor','The reflection ray is cast with <code>skipPeople = true</code>','Test cards there too, turned to the <b>bounce</b> point'],['Feet skate','Phase runs on speed × 0.9, so one cycle covers 1.11 m. The drawn legs reach 0.157 m each way, which covers 0.63 m','Drive phase by distance: below'],['They walk sideways towards you','There is one drawing, a side view, for every direction','Eight views, or a body'],['Bags and books swap sides','<code>flip</code> depends only on which way they walk, not on where you stand','Compare travel with <b>your</b> right'],['They sparkle far away','One texel in about 190 is sampled, so tiny moves change the answer','Average the area: below'],['Choppy walk','Eight pictures at 1.08 cycles a second is under nine a second','More pictures, or bones'])}
<h3>22.5 Three kinds of billboard</h3><ul><li><b>Upright, facing the eye.</b> Yours. Turns only about y. Right for people and trees.</li><li><b>Upright, parallel to the screen.</b> Every card shares one basis, so it’s cheaper. Cards at the edge of a wide view look slightly turned away.</li><li><b>Fully facing.</b> Tips up and down too. Right for smoke and sparks. Put a person on it and, seen from a balcony, they lie down.</li></ul><p>Facing the eye and facing the screen agree only in the centre of the view. The difference is the angle off centre.</p>
<h3>22.6 Measuring foot skate</h3><p>During one cycle each foot is planted once. While planted it must move backwards, relative to the body, exactly as fast as the body moves forwards. So the distance per cycle has to be two steps. Your figure takes steps of 2 × 0.157 = 0.313 m, so it earns 0.627 m. It travels 1.11 m. <b>44% of the walk is sliding.</b></p><p>The cure is to stop counting seconds. <b>Phase = distance ÷ stride.</b> Speed up, slow down or stop, and the feet keep pace. Every locomotion system rests on that idea.</p>
<h3>22.7 Texture sampling and aliasing</h3><p>A letter covers a patch of the mask. Taking its centre is <b>point sampling</b>, and it aliases when the patch is bigger than a texel. You want the patch’s average.</p><p>A <b>mip chain</b> stores halved copies and picks one: 33% more memory, square patches only. A <b>summed-area table</b> answers any rectangle with four reads. Each entry holds the total of everything above and to the left:</p>${eq('sum = S(x1,y1) − S(x0,y1) − S(x1,y0) + S(x0,y0)')}<p>You subtract the left strip and the top strip, and their shared corner has gone twice, so add it back. Divide by the area for the mean. It costs one pass to build and needs wider numbers, since totals grow.</p><p>Averaging a mask gives 0.3, not yes or no. In ASCII that’s a gift: 0.3 is a lighter letter. In a triangle renderer you’d either blend, which needs order, or use <b>alpha to coverage</b>, which turns the fraction into how many of the pixel’s samples are filled.</p>
<h3>22.8 Cost</h3><p>188 × 72 letters is 13,536 rays. With 12 people that’s 162,000 card tests a frame, most of them misses. Projecting each card to a screen rectangle first, and testing only the rays inside it, removes nearly all of that. That’s rasterising, with another name.</p>`,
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
clues:['For cardBasis, find the normal for each mode first. All three share the same way of finding right.','Which number in the table covers only what lies above and left of your rectangle?','For foot skate, how much ground can two planted feet really cover in one cycle?'],
ask:['Your interviewer says billboards are a hack. Defend them, then say when you’d stop using them.','Why does alpha testing need no sorting, when blending does?','Why must a summed-area table use more bits than its source? How many for a 1024 × 1024 mask of bytes?','Reflections skip people today. If you turn that on and reuse the same card angle, what looks wrong?'],
reads:[['p',378],['s','12.1.1'],['s','12.4.1.5'],['s','12.11.4.1']],
show:()=>{const w=24,h=56,a=[];for(let y=0;y<h;y++)for(let x=0;x<w;x++){const u=x-11.5;a.push(Math.hypot(u,y-6)<5.2||(y>11&&y<34&&Math.abs(u)<4.5+y*.07)||(y>33&&Math.abs(Math.abs(u)-3-(y-33)*.14)<1.5)||(Math.abs(Math.abs(u)-8)<1.2&&y>13&&y<31)?1:0)}const t=sumTable(a,w,h),C=72,R=28;let s='';for(let r=0;r<R;r++)for(let c=0;c<C;c++){const right=c>=36,X=c%36;let v=0,x=1;for(const H of[22,13,8,5,3]){const W=H*.72;if(X>=x&&X<x+W&&r>=R-2-H&&r<R-2){const u0=(X-x)/W*w,u1=(X+1-x)/W*w,v0=(r-R+2+H)/H*h,v1=(r+1-R+2+H)/H*h;v=right?boxMean(t,w,Math.floor(u0),Math.floor(v0),Math.min(w,Math.ceil(u1)),Math.min(h,Math.ceil(v1))):a[Math.min(h-1,Math.floor((v0+v1)/2))*w+Math.min(w-1,Math.floor((u0+u1)/2))]}x+=Math.ceil(W)+1}s+=RAMP[Math.round(Math.max(0,Math.min(1,v))*9)]}return{cols:C,rows:R,chars:s}},showNote:'Left: one texel a letter, as now. Right: your averages. Look at the smallest figures.'},

{id:23,t:'Lighting flat cards',needs:[3],story:'A billboard has one flat normal, so a lamp passing it lights the whole figure equally. Storing a normal for each texel of the card lets the figure respond to light as if it were round. This case adds per-texel normals and lighting to billboards.',
q:'How can a flat picture answer light as if it were round?',
body:`<h3>23.1 Normal maps for cards</h3><p>Light needs a normal, and a card has only one. So store a normal <b>for every texel</b>. That’s a <b>normal map</b>. Case 5 already told you that light doesn’t care where its facts come from.</p>
<h3>23.2 Card space and world space</h3><p>The stored normal can’t be in world directions, because the card turns. Store it in the card’s own: right, up, out. This is <b>tangent space</b>. Each frame, rebuild the world version from the card’s basis:</p>${eq('N = right·n<sub>x</sub> + up·n<sub>y</sub> + out·n<sub>z</sub>')}<p>That’s a matrix with the basis as its columns. On a curved mesh every vertex carries its own basis: the tangent, bitangent and normal, or <b>TBN</b>. A card needs one for the whole picture.</p><p><b>Trap.</b> If you mirror the picture with <code>flip</code>, mirror n<sub>x</sub> as well. Forget, and everyone walking left is lit from the wrong side. On meshes the same bug comes from mirrored UVs, which is why engines store a handedness sign with the tangent.</p>
<h3>23.3 Normals from a silhouette</h3><p>You have only masks, so invent a shape. Give each solid texel its <b>distance to the nearest edge</b>, then blow it up like a balloon. Across a round limb of radius ρ, height above the card at distance d from the edge is:</p>${eq('height = √(ρ² − (ρ − d)²)   for d < ρ,  then ρ')}<p>At the edge it rises straight up. By d = ρ it’s level. Take the slope by differences, as in case 4:</p>${eq('n = unit( −∂h/∂x,  −∂h/∂y,  1 )')}<p>Rows run <b>down</b> the picture and y runs up, so the sign of the middle part flips. That’s the same flip as case 1, for the fifth time.</p>
<p>Finding distances by checking every pair is slow: width² × height². Two passes over the picture, each carrying the best answer from its neighbours, gets close. That’s a <b>chamfer</b> transform. For exact distances in linear time, look up Felzenszwalb and Huttenlocher.</p>
<h3>23.4 Impostors from several angles</h3><p>One picture can’t show a back. Store eight: front, front-right, right and so on. Then choose by the angle between where they <b>face</b> and where <b>you</b> are. Eight views are 45° apart, so each serves 22.5° either side.</p><p>The change from one to the next pops. Blending two cards hides it and blurs. A dither, where neighbouring letters choose different views, hides it and stays sharp.</p>
<p>Render those views from a 3D model, with normals and depth stored too, and you have an <b>impostor</b>. It’s lit live, casts a believable shadow and costs one card. For your stations, this is the best trade there is: one good 3D person, baked once, crowds for free. Case 29 comes back to it.</p>
<h3>23.5 Cost</h3><p>At 48 × 112, a mask is 5 KB. With a colour, a normal in two bytes (the third part follows from unit length) and a depth byte, it’s seven bytes a texel: 37.6 KB. Eight views × eight walk pictures = 64 of those, or 2.4 MB a character. Now you know why memory, not speed, is the limit on impostors.</p>
<h3>23.6 Contact shadows</h3><p>People float without a shadow. The cheapest fix is a soft dark ellipse at the feet. Better: cast the card from the <b>lamp’s</b> side, turned to face the lamp, into the shadow test. Use the angle to your eye instead and a shadow thins to a line when you stand at right angles to the light.</p>`,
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
clues:['For distances, write the slow version first: every solid texel against every empty one. It passes. Then make it fast.','Which direction does the row number grow, and which way is up?','For viewIndex, turn each arrow into a yaw, as in case 3. What does rounding do at exactly half way?'],
ask:['Why store normals in the card’s own directions and not in world ones?','You flip a card and the light goes wrong. What did you forget?','Two bytes for a unit normal: how do you get the third part back, and what can’t you recover?','Impostors or meshes for 200 people on a phone? Give numbers.'],
reads:[['p',378],['s','11.3.1'],['s','11.3.1.2'],['s','11.3.3.1']],
show:()=>{const w=40,h=78,m=[];for(let y=0;y<h;y++)for(let x=0;x<w;x++){const u=x-19.5;m.push(Math.hypot(u*1.05,(y-10)*.95)<8.5||(y>18&&y<52&&Math.abs(u)<7+Math.min(1,(y-18)/5)*3+(y-18)*.04)||(y>50&&Math.abs(Math.abs(u)-5.5)<4.2)||(Math.abs(Math.abs(u)-15)<3&&y>21&&y<50)?255:0)}const d=edgeDistance(m,w,h),H=Array.from(d,v=>v?puff(v,7):0),C=72,R=30,c=[];let s='';for(let r=0;r<R;r++)for(let q=0;q<C;q++){const k=Math.floor(q/24),X=Math.floor((q%24-3)/18*w),Y=Math.floor((r+.5)/R*h);let v=0;if(X>=0&&X<w&&m[Y*w+X]){const n=cardNormal(H,w,h,X,Y),L=[[-.75,.35,.56],[0,.5,.87],[.75,.35,.56]][k];v=.1+.9*Math.max(0,n[0]*L[0]+n[1]*L[1]+n[2]*L[2])}s+=RAMP[Math.round(v*9)];c.push(1*(.4+.6*v),.78*(.4+.6*v),.5*(.4+.6*v))}return{cols:C,rows:R,chars:s,colors:c}},showNote:'One flat mask, lit three times with your normals: lamp left, lamp in front, lamp right.'},

{id:24,t:'Triangle meshes',story:'A solid body is stored as a list of vertex positions and a list of triangles that index them. This case covers the indexed mesh format, normals, winding order, and tests that a mesh is closed and consistent.',
q:'How is a solid person stored, and how do I know the numbers are sound?',
body:`<h3>24.1 Vertices and indices</h3><p>A <b>vertex buffer</b> holds points. An <b>index buffer</b> holds triples: which three points make each triangle. Points are shared, so they’re stored once.</p><p>In a closed mesh of V points, E edges and F triangles, Euler found V − E + F = 2 for anything ball-shaped. Each triangle has 3 edges and each edge belongs to 2 triangles, so E = 1.5F. Put that in: <b>F ≈ 2V</b>. Twice as many triangles as points. Without an index buffer you’d store 3F = 6V points, six times as many.</p>
<h3>24.2 Vertex attributes</h3>${tb(['Fact','Simple','Packed'],['Position','12 bytes, three floats','6 to 8, as 16-bit numbers in the mesh’s box'],['Normal','12','4, as 10-10-10-2'],['Tangent and sign','16','4'],['Texture place','8','4, two half floats'],['Joints','4','4, four bytes'],['Weights','16','4, four bytes'],['<b>Total</b>','<b>68</b>','<b>26 to 28</b>'])}<p>A game character has roughly 10,000 to 100,000 triangles. At 30,000 triangles that’s about 15,000 points: 1 MB simple, 0.4 MB packed, plus 90,000 indices at 2 bytes each, 180 KB. Two-byte indices reach 65,535 points, which is one reason meshes get split.</p>
<h3>24.3 Split vertices at seams</h3><p>A cube has 8 corners, but you store 24. At a hard edge the same place needs different normals. Where a texture is cut open, at a <b>UV seam</b>, the same place needs two addresses. A vertex isn’t a place: it’s a place <i>with all its facts</i>.</p>
<h3>24.4 Winding order</h3><p>The order of a triangle’s corners sets its front. Cross two edges and you get an arrow on one side. If every triangle agrees, the arrows all point out, and you can skip those that face away from the eye. That’s <b>back-face culling</b>, and it removes about half of a closed mesh.</p><p><b>Trap.</b> A mirror transform reverses the order. Reflect a character in the floor and you must flip the test. Eberly says so in his planar reflections (p. 938). The determinant from case 1 tells you when.</p>
<h3>24.5 Smooth normals</h3><p>Give each point the sum of the cross products of its triangles, then make it unit length. Don’t normalise the crosses first: their length is twice the area, so big triangles count for more, which is what you want. Some tools weight by the corner’s angle instead, so the answer doesn’t depend on how a flat face was cut up.</p>
<h3>24.6 Watertightness</h3><p>Each edge should be walked once in each direction, by its two triangles. An edge walked once is a hole. Walked twice the same way, a flipped triangle. Walked three times, a fin that no solid could have. That one test finds most broken models before your renderer does.</p>
<h3>24.7 Loading a model</h3><p><b>OBJ</b> is text from 1980s Wavefront, and you can read it in forty lines. Lines starting <code>v</code> are points. Lines starting <code>f</code> are faces, which count <b>from 1</b>, and may look like <code>7/2/5</code>: place, texture, normal. Negative numbers count back from the latest. Faces can have four corners or more, so cut them into a fan.</p><p>OBJ has no skeleton and no animation. Use <b>glTF</b> for those: a JSON description plus raw buffers laid out the way a GPU wants them. It carries joints, weights, inverse bind matrices, clips and blend shapes. Blender exports it. FBX is common in studios, and closed.</p><p>In a real engine nothing loads source files at run time. An offline step, the <b>asset pipeline</b>, checks, reorders and packs them first. Gregory §7.2.1.</p>
<h3>24.8 Vertex order and caches</h3><p>A GPU remembers the last few vertices it transformed. Reorder triangles so neighbours come together and each vertex is worked out about 0.7 times per triangle, not 3. Your JavaScript transforms all the points first, once each, which is the same saving.</p>`,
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
clues:['Read one line at a time and look at its first word. What splits a line safely when there are two spaces?','For isClosed, what would you use as the name of a directed edge?','If tube’s normals point inwards, which two indices do you swap?'],
ask:['Show that a closed mesh has about twice as many triangles as points.','When must one place be stored as several vertices?','A character looks inside out in the mirror and fine everywhere else. Why?','Why area-weight normals? When does it give a poor answer, and what would you use instead?','What does an offline asset pipeline do that loading at run time shouldn’t?'],
reads:[['s','11.1.1.2'],['s','11.1.1.3'],['s','11.1.2.2'],['s','11.1.2.3'],['s','7.2.1'],['p',152],['p',938]],
show:()=>{const m=tube([[0,.02],[.02,.36],[.06,.38],[.1,.2],[.5,.13],[.62,.2],[.8,.42],[1.05,.5],[1.25,.42],[1.36,.22],[1.46,.17],[1.5,.24],[1.62,.33],[1.8,.35],[1.95,.26],[2.04,.02]].map(([y,r])=>({y,r})),26),n=vertexNormals(m.pos,m.idx),C=64,R=30,z=Array(C*R).fill(1e9),v=Array(C*R).fill(0),H=R/2.25,X=i=>C/2+m.pos[i*3]*H/.6,Y=i=>R-2-m.pos[i*3+1]*H;for(let i=0;i<m.idx.length;i+=3){const[a,b,c]=m.idx.slice(i,i+3),A=(X(b)-X(a))*(Y(c)-Y(a))-(Y(b)-Y(a))*(X(c)-X(a));if(!A)continue;for(let y=0;y<R;y++)for(let x=0;x<C;x++){const p=x+.5,q=y+.5,w0=((X(b)-p)*(Y(c)-q)-(Y(b)-q)*(X(c)-p))/A,w1=((X(c)-p)*(Y(a)-q)-(Y(c)-q)*(X(a)-p))/A,w2=1-w0-w1;if(w0<0||w1<0||w2<0)continue;const d=w0*m.pos[a*3+2]+w1*m.pos[b*3+2]+w2*m.pos[c*3+2];if(d>=z[y*C+x])continue;z[y*C+x]=d;const N=[0,1,2].map(k=>w0*n[a*3+k]+w1*n[b*3+k]+w2*n[c*3+k]);v[y*C+x]=.1+.9*Math.max(0,-.6*N[0]+.4*N[1]-.7*N[2])}}return{cols:C,rows:R,chars:v.map(q=>RAMP[Math.round(q*9)]).join('')}},showNote:'A chess pawn from sixteen rings, built and lit with your functions. Limbs are made the same way.'},

{id:25,t:'Skeletons and forward kinematics',story:'A skeleton is a tree of joints, each with a transform relative to its parent. A joint’s world position is the product of the transforms from the root down to it. This case builds that hierarchy and uses quaternions for rotation.',
q:'If every joint only knows its parent, where in the world is the hand?',
body:`<h3>25.1 The joint hierarchy</h3><p>A <b>skeleton</b> is a list of joints. Each has a parent, and the root has none. The bones are only the gaps between. Yours in the People page has 17. A game body has 50 to 150, and a hero’s face can add a hundred more.</p><p>A <b>pose</b> gives each joint a turn and an offset, both <b>relative to its parent</b>: the local pose. Why relative? Because elbows don’t know where the body is. Bend an elbow 30° and that’s one number, whether the person stands, sits or falls.</p>
<h3>25.2 Forward kinematics</h3><p>To find where a joint really is, multiply the local transforms from the root down:</p>${eq('global(j) = global(parent) × local(j)')}<p>Store joints so that <b>parents come before children</b>, and one pass in order does everything. Each global is worked out once and reused by its children. Without that order you’d need recursion, or you’d read an answer that doesn’t exist yet.</p><p>With column vectors, the matrix nearest the point acts first. A point in hand space goes through the hand’s local, then the forearm’s, up to the root. Gregory writes rows, so his products run the other way.</p>
<h3>25.3 Problems with Euler angles</h3><p>Yaw, pitch and roll are easy to read and bad to animate. Pitch up 90° and yaw and roll turn about the same line. You’ve lost a direction. That’s <b>gimbal lock</b>. And halfway between two sets of angles isn’t halfway between the two turns.</p>
<h3>25.4 Quaternions</h3><p>Any rotation is one turn by an angle θ about one axis. Store it as four numbers:</p>${eq('q = ( axis × sin(θ/2),  cos(θ/2) )')}<p>A half turn about y is (0, 1, 0, 0). No turn is (0, 0, 0, 1). The length is always 1.</p><p><b>Why half?</b> Because turning a vector uses q twice, once on each side: v′ = q v q*. Each side supplies half the turn.</p><p>In practice, with u the first three numbers and w the last:</p>${eq('t = 2 (u × v)','v′ = v + w t + u × t')}<p>Two cross products. That’s 15 multiplications, against 9 for a matrix. Multiplying two quaternions costs 16, against 27 for two 3 × 3 matrices. And a quaternion is 4 numbers against 9. So: <b>store and blend as quaternions, turn many points with matrices.</b></p>
<h3>25.5 Double cover</h3><p>q and −q are the same rotation. Turning 350° one way is turning 10° the other. When you blend, that matters: if the dot product of the two is negative, flip one, or the arm swings the long way round. Everyone ships this bug once.</p>
<h3>25.6 Spherical linear interpolation</h3><p><b>Slerp</b> walks the arc between them at constant speed:</p>${eq('slerp = ( sin((1−t)φ) a + sin(tφ) b ) / sin φ')}<p>φ is the angle between a and b as 4D arrows. When they nearly match, sin φ is nearly 0, so use a plain blend and normalise. In fact that plain blend, <b>nlerp</b>, follows the same arc at slightly uneven speed, and it’s much cheaper. For keys close together the difference can’t be seen, so many engines use it everywhere. Nlerp also gives the same answer whatever order you blend several poses in. Slerp doesn’t.</p>
<h3>25.7 Quaternion to matrix</h3>${eq('1−2(y²+z²)   2(xy−wz)   2(xz+wy)')}${eq('2(xy+wz)   1−2(x²+z²)   2(yz−wx)')}${eq('2(xz−wy)   2(yz+wx)   1−2(x²+y²)')}<p>Put the offset in the last column and 0 0 0 1 below. Check with a quarter turn about y: (0, √½, 0, √½) must send z to x.</p>`,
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
clues:['Check quatMul with the identity on each side before anything else.','In globalPoses, what’s already finished by the time you reach joint j?','In slerp, write down the two special cases first: a negative dot product, and one that’s nearly 1.'],
ask:['Why are joint poses stored relative to the parent?','Explain gimbal lock without waving your hands.','Why does a quaternion hold half the angle?','Slerp or nlerp for a crowd? Defend it, and say where it would show.','Joints are stored parents first. What does that buy you, and how would you run levels of the tree in parallel?'],
reads:[['s','12.2'],['s','12.3.2'],['s','12.3.3'],['s','5.4'],['s','5.4.5.2'],['p',318]],
show:()=>{const C=72,R=28,g=Array(C*R).fill(' '),Q=a=>[0,0,Math.sin(a/2),Math.cos(a/2)],put=(a,b,c)=>{for(let i=0;i<=60;i++){const x=a[0]+(b[0]-a[0])*i/60,y=a[1]+(b[1]-a[1])*i/60,q=Math.round(C/2+x*11/.6),r=Math.round(R-3-y*11);if(q>=0&&q<C&&r>=0&&r<R)g[r*C+q]=i===0||i===60?'O':c}};[-1.6,0,1.6].forEach((X,k)=>{const b=[.15,.5,.9][k],P=globalPoses([-1,0,1,2],[{q:Q(b),t:[X,0,0]},{q:Q(b*.9),t:[0,.75,0]},{q:Q(-b*1.6),t:[0,.65,0]},{q:[0,0,0,1],t:[0,.45,0]}]),p=P.map(m=>[m[3],m[7]]);put(p[0],p[1],'#');put(p[1],p[2],'+');put(p[2],p[3],'-')});return{cols:C,rows:R,chars:g.join('')}},showNote:'Three arms with the same bones. Only the local turns differ, and the rest follows.'},

{id:26,t:'Skinning',needs:[25],story:'Skinning moves each vertex of the mesh with the joints that influence it, weighted. This case implements linear blend skinning, including the inverse bind pose, and shows why elbows collapse under it.',
q:'When a joint moves, where does each point of the skin go?',
body:`<h3>26.1 The bind pose</h3><p>An artist models the skin around a resting skeleton, arms a little out. That’s the <b>bind pose</b>. Every skin point is stored in model space, in that pose.</p><p>Now the elbow bends. Take a point on the forearm. Where should it go? Keep it <b>fixed to the bone</b>:</p><ol><li>Where was the point <b>as the bone saw it</b>, in the bind pose? Multiply by the inverse of the bone’s bind transform.</li><li>Put it back using the bone’s <b>current</b> transform.</li></ol>${eq('K<sub>j</sub> = current<sub>j</sub> × bind<sub>j</sub>⁻¹','v′ = K<sub>j</sub> v')}<p>Say the test out loud in an interview: <b>if the current pose is the bind pose, K is the identity and nothing moves.</b> If your character explodes at rest, your inverse bind is wrong.</p><p>The inverse bind never changes, so it’s worked out once and shipped with the mesh. The list of all K is the <b>matrix palette</b>. Gregory §12.5.</p>
<h3>26.2 Inverting rigid transforms</h3><p>A turn and a move is <b>rigid</b>. Its inverse needs no elimination: flip the 3 × 3 across its diagonal, and turn the negated offset by that.</p>${eq('[R | t]⁻¹ = [Rᵀ | −Rᵀt]')}<p>This works only without scale. Add scale and you need a real inverse.</p>
<h3>26.3 Weights and influences</h3><p>At the elbow a point belongs to both bones. Give it weights that add to 1, and blend:</p>${eq('v′ = Σ w<sub>i</sub> K<sub>i</sub> v')}<p>This is <b>linear blend skinning</b>. Four joints a point is the usual limit: four bytes of joint numbers and four of weights, and one fixed loop for the GPU. Faces may use eight.</p><p>When a tool gives you more, keep the largest four and <b>rescale to 1</b>. Forget to rescale and points drift towards the model’s origin, so the character grows spikes at the feet.</p>
<h3>26.4 The candy-wrapper artefact</h3><p>Blending matrices isn’t blending turns. Twist a forearm by θ, and a point weighted half and half lands on the straight line between its two answers, inside the arc:</p>${eq('new radius = radius × cos(θ / 2)')}<p>At 90°, 71% of the width is left. At 180°, none. That’s the <b>candy wrapper</b>. Bends shrink in the same way, at the inside of knees and elbows.</p><p>Four answers, from cheap to dear:</p><ul><li><b>Twist bones.</b> Two or three extra joints along the forearm, each taking a share of the twist. No single step is large. This is what most games ship.</li><li><b>Corrective shapes.</b> Sculpted fixes, faded in by joint angle.</li><li><b>Dual quaternions.</b> Blend turns and moves as eight numbers. No collapse, a slight bulge instead, and no scale without extra work. Kavan and others, 2007.</li><li><b>Muscle or physics simulation</b>, for film and a few heroes.</li></ul>
<h3>26.5 Skinning normals</h3><p>Turn normals by the same blend, without the offset, then make them unit length. If there’s uneven scale you need the inverse transpose. Forget normals and a moving body keeps its resting light, which looks like painted shadows.</p>
<h3>26.6 Where skinning runs</h3><p>Each point: up to four transforms of 9 multiplies and 9 adds, plus weights. Call it 100 operations with normals. 15,000 points is 1.5 million a frame. A GPU doesn’t notice. JavaScript takes a few milliseconds, so a crowd needs case 29.</p><p>On the GPU, skin in the vertex shader when the mesh is drawn once. If it’s drawn several times, for shadows, reflections and the main view, skin <b>once</b> in a compute pass, keep the result and draw that. Keeping last frame’s result also gives you motion vectors.</p><p>The palette for 100 joints at 48 bytes is 4.8 KB a character. Three rows are enough, since the last is always 0 0 0 1.</p>`,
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
clues:['Say it in words first: undo the old place, apply the new one. Which matrix touches the point first?','For inverseRigid, check that your answer sends the bone’s old position to the origin.','How do you use a 4 × 4 matrix on a direction? Which column must not count?'],
ask:['Derive the skinning matrix from nothing, and give the bind-pose test.','Show why linear blending loses volume. What do studios do about it?','Skin in the vertex shader or in a compute pass? What decides?','A character’s hands trail lines back to the floor. Two likely causes?','Why can you drop a row of the matrix, and what does that save for 100 joints and 50 characters?'],
reads:[['s','12.5'],['s','12.5.2.1'],['s','12.5.2.4'],['p',347],['p',348]],also:'Ladislav Kavan and others, “Skinning with Dual Quaternions”, 2007.',
show:()=>{const C=72,R=26,v=Array(C*R).fill(0);[0,1.1,2.2].forEach((a,k)=>{const B=[quatToMat([0,0,0,1],[0,0,0]),quatToMat([0,0,0,1],[0,1,0])],U=[B[0],quatToMat([0,0,-Math.sin(a/2),Math.cos(a/2)],[0,1,0])],K=palette(B,U);for(let y=0;y<=2;y+=.012)for(let t=-1;t<=1;t+=.04){const w=Math.max(0,Math.min(1,(y-.75)/.5)),p=skinPoint([t*.24,y,0],K,[0,1],[1-w,w]),c=Math.round(12+k*23+p[0]*11/.6),r=Math.round(R-2-p[1]*11);if(c>=0&&c<C&&r>=0&&r<R)v[r*C+c]=.25+.75*Math.sqrt(Math.max(0,1-(t+.35)**2/2))}});return{cols:C,rows:R,chars:v.map(x=>RAMP[Math.round(x*9)]).join('')}},showNote:'One sleeve at three bends. At the sharpest, look at the inside of the elbow: that’s the volume you lose.'},

{id:27,t:'Animation: clips, blending and foot planting',needs:[25],story:'A walk is a sequence of stored poses sampled over time. This case covers sampling clips, blending between them, an animation state machine, and two-bone inverse kinematics to keep the feet planted.',
q:'How do stored poses become someone who walks, stops, turns and keeps their feet on the ground?',
body:`<h3>27.1 Animation clips</h3><p>A <b>clip</b> is a set of poses over time. Each joint has <b>channels</b>: one for turn, perhaps one for position and scale. Each channel is a list of <b>keys</b>, a time and a value.</p><p>To sample at time t, find the keys on either side and blend. Use a binary search, or remember last frame’s place, since time rarely jumps. For a loop, wrap the time, and blend the last key into the first across the join.</p><p>In a loop the first and last poses are the same instant. Store both and the walk stalls for one frame each time round.</p><p><b>Data.</b> 100 joints × 30 samples a second × 10 numbers × 4 bytes is 120 KB for each second. Games hold hours, so they drop channels that don’t change, store turns as three 16-bit numbers, and delete keys a straight line would guess. Gregory §12.8.</p>
<h3>27.2 Blending poses</h3><p>Blend <b>local</b> poses, joint by joint: slerp the turns, lerp the offsets. Never blend global matrices. Limbs would shorten on their way between poses, for the same reason elbows collapse.</p><p>Uses, in order of need:</p><ul><li><b>Crossfade.</b> Walk to stand over 0.2 seconds. Fade with a curve that starts and ends gently.</li><li><b>Speed.</b> Walk at 1.4 m/s, run at 4. At 2.7, blend half and half. <b>Line up their phases first</b>, or left legs average with right legs and the character glides on two half-steps.</li><li><b>Masks.</b> Legs walk while the arms read.</li><li><b>Additive.</b> Store a difference, such as a lean or a breath, and add it to anything.</li></ul>
<h3>27.3 The animation state machine</h3><p>Stand, walk, run, sit: states. Each edge has a condition, a fade time and perhaps a moment it may begin. Keep it for what people <b>do</b>. Inside “move”, let a blend by speed choose the pose. Make a state for every speed and you’ll have thirty states and nine hundred edges.</p>
<h3>27.4 Root motion</h3><p>Either the code moves the character and the animation follows (good control, feet may slide), or the animation’s own movement drives the character. That’s <b>root motion</b>: true to the actor, less responsive. Most games mix them: code for running, root motion for climbing a ledge.</p>
<h3>27.5 Two-bone inverse kinematics</h3><p>So far angles gave you positions. <b>Inverse kinematics</b> goes back: the foot must be <i>here</i>. What are the angles? For a leg there’s an exact answer. Thigh a, shin b, distance from hip to target d: three sides of a triangle. The law of cosines gives how far along the hip–target line the knee sits, and how far out:</p>${eq('along = (a² − b² + d²) / 2d','out = √(a² − along²)')}<p>One thing is left: the knee can swing round that line like a skipping rope. A <b>pole</b>, a point the knee should aim for, decides. Put it in front, or knees bend backwards. (I made that mistake building the People page. You can’t unsee it.)</p><p>If d is more than a + b, the leg is straight and the foot falls short. Don’t stretch it. Lower the hips.</p><p>Longer chains, such as a spine or a tail, have no neat formula. <b>CCD</b> turns each joint in turn towards the target. <b>FABRIK</b> drags points along the chain and back. Both repeat until close. Eberly covers IK from p. 339.</p>
<h3>27.6 Planting the feet</h3><ol><li>Drive phase by distance (case 22).</li><li>When a foot lands, remember its place in the world.</li><li>While it’s down, solve the leg to that place.</li><li>Cast a ray down for the floor’s height and tilt.</li><li>Lower the hips so the lower foot can reach.</li><li>Let go gradually as the foot lifts.</li></ol>
<h3>27.7 Frame-rate-independent sampling</h3><p><code>x += (target − x) × 0.1</code> every frame is twice as quick at 120 Hz as at 60. Make it depend on time:</p>${eq('x = target + (x − target) e^(−rate·dt)')}<p>Two steps of 8 ms now land exactly where one of 16 does. It’s fog again.</p>`,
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
clues:['sampleTrack: the last key blends into the first. How long is that gap?','twoBone: draw the triangle and drop a line from the knee to the hip–target line. Two right angles.','For the out direction, take the arrow to the pole and remove the part that runs along the leg. Which case taught you that?'],
ask:['Why blend local poses and not global ones?','Walk and run blend badly unless you do what first?','Derive two-bone IK on the board. What does the pole vector fix?','Code-driven or root motion for a platform game? For a wall climb?','Why is x += (target − x) × 0.1 a bug?','How would you get an hour of animation into 20 MB?'],
reads:[['s','12.4'],['s','12.6.1'],['s','12.6.2.2'],['s','12.7.2'],['s','12.8'],['s','12.10'],['s','12.11.4.2'],['p',316],['p',339]],
show:()=>{const C=76,R=24,g=Array(C*R).fill(' '),S=[[7,'.'],[7,'-'],[7,'+'],[7,'#']],put=(a,b,c)=>{for(let i=0;i<=40;i++){const x=a[0]+(b[0]-a[0])*i/40,y=a[1]+(b[1]-a[1])*i/40,q=Math.round(4+x*18),r=Math.round(R-2-y*18*.6*1.1);if(q>=0&&q<C&&r>=0&&r<R)g[r*C+q]=i%40?c:'o'}};for(let k=0;k<7;k++){const x=.35+k*.55,ph=(k/6)*Math.PI*2,fx=x+.3*Math.cos(ph),fy=Math.max(0,.24*-Math.sin(ph));for(const[o,c]of[[0,'#'],[Math.PI,':']]){const F=[x+.3*Math.cos(ph+o),Math.max(0,-.24*Math.sin(ph+o)),0],r=twoBone([x,1.02,0],F,[x+5,.6,0],.55,.53);put([x,1.02],r.knee,c);put(r.knee,r.foot,c)}}for(let c=0;c<C;c++)if(g[(R-1)*C+c]===' ')g[(R-1)*C+c]='=';return{cols:C,rows:R,chars:g.join('')}},showNote:'Seven moments of a walk to the right. I place only the feet. Your solver finds every knee.'},

{id:28,t:'Faces',story:'A face reads as alive mostly through the eyes, the brows and the mouth. This case covers blend shapes for expression, visemes for speech, eye movement, and how much of a face survives at the resolution of a character grid.',
q:'What makes a face read as alive, and how do I move one?',
body:`<h3>28.1 Limits of skeletal faces</h3><p>A face has few joints and many soft shapes: skin sliding over bone, pulled by about forty muscles. So sculpt the result. A <b>blend shape</b>, or morph target, is the same mesh with every point moved to another expression. Store only the differences:</p>${eq('v = base + Σ w<sub>i</sub> × delta<sub>i</sub>')}<p>They add, so a smile and a blink work together. Same vertex order in every shape, or the face turns inside out.</p><p>A smile moves perhaps a tenth of the points, so store a list of <b>which</b> points and their deltas. For 50 shapes on 10,000 points: 50 × 10,000 × 12 bytes is 6 MB dense. Sparse at a tenth, with two bytes for each index: 0.7 MB.</p>
<h3>28.2 Blend shapes</h3><p>Paul Ekman and Wallace Friesen’s <b>Facial Action Coding System</b> (1978) lists what each muscle does: inner brow raise, lid tighten, lip corner pull. Build shapes for actions, not emotions. “Happy” is then a mixture: cheeks up and lip corners pulled. A smile without the cheeks is the one that looks false. Phone face trackers report about fifty such numbers, which is why fifty is a common count.</p><p>Two shapes that fight, such as jaw open and lips together, add up to something no face does. Sculpt a <b>corrective</b> and weight it by the product of the two.</p><p><b>Bones still help:</b> a jaw turns about a hinge, and a straight-line shape cuts across that arc. Many rigs use bones for jaw, eyes and head, and shapes for the rest.</p>
<h3>28.3 Visemes</h3><p>Sounds that look alike share a mouth shape: a <b>viseme</b>. P, b and m are all closed lips. A dozen or so are enough. Two rules matter more than accuracy: close the lips fully on p, b and m, and begin each shape slightly <b>before</b> its sound. Blend between neighbours, because mouths never reach every shape in full.</p>
<h3>28.4 Eyes and gaze</h3><p>People look at eyes before anything else. In order of value:</p><ul><li><b>They look at something.</b> Turn each eye to the target, within about 35° sideways and 25° up or down. Beyond that, turn the head.</li><li><b>They jump, then hold.</b> Real eyes move in quick jumps, <b>saccades</b>, of 20 to 200 ms. A smooth glide looks drugged.</li><li><b>They blink,</b> every 2 to 10 seconds. Shut in about 0.1 s and open slower. Lids also follow the eye down.</li><li><b>They shine.</b> One small highlight. Without it the eye is dead.</li></ul>
<h3>28.5 Subsurface scattering</h3><p>Light enters skin, scatters and comes out nearby, mostly red. So the edge of a shadow on a face is soft and warm. That’s <b>subsurface scattering</b>. The real thing blurs light across the surface. A cheap stand-in lets light <b>wrap</b> past the edge:</p>${eq('wrapped = max(0, (N·L + w) / (1 + w)) / (1 + w)')}<p>The last division matters. Without it the face receives more light than arrived. Add up Lambert over all directions and you get π. Add this up and you get π as well, for any w. That’s an <b>energy-conserving</b> change, and it’s a good thing to be able to prove.</p>
<h3>28.6 Rendering dark skin</h3><p>Many pipelines were tuned on pale faces, as film stock was before them. On dark skin, less light returns from inside, so more of what you see is the surface shine, which is about the same strength for everyone. Get that right and the form reads beautifully. Get it wrong, by raising ambient or turning the colour up, and the face goes grey and flat.</p><ul><li>Keep albedo honest and low. Light the scene for the person.</li><li>Use a bright, soft highlight, with roughness that changes over the face.</li><li>Use a rim or side light to draw the shape.</li><li>Judge it next to the background, after tone mapping.</li></ul><p>Afro-textured hair isn’t a few flat strips either. Treat an afro as a soft volume with a broken edge and light scattering inside. Treat locs and braids as real geometry: tubes you can skin. The People page does a simple version of both.</p>
<h3>28.7 Faces at low resolution</h3><p>You can only show what you sample. An eye is about a fifth of a face’s width. To tell iris from white you need at least four samples across it, so 20 across the face. At two samples a letter that’s <b>ten letters</b> as a bare minimum, and forty before an expression reads. On your platform a face is two letters wide. So: no faces in the crowd, and a <b>close-up</b> when you talk to someone. That’s a design answer to a sampling problem, and it’s the right one.</p>
<h3>28.8 The uncanny valley</h3><p>Nearly human and slightly wrong disturbs people more than clearly drawn. Masahiro Mori called it the uncanny valley in 1970. Letters keep you safely on the near side of it. Use that.</p>`,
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
clues:['morph: loop over the shapes, then over the points each one lists. Two different numbers index the delta list and the result.','gaze: yaw uses right and forward. Pitch uses up, and the flat distance, not forward alone.','If the energy check fails, what did you do after clamping?'],
ask:['Bones or blend shapes for a jaw? Why do rigs use both?','Prove that normalised wrap lighting returns the same total as Lambert.','You have 2 MB for a face rig. What do you cut first?','Why do faces on many engines look grey when the skin is dark, and how do you fix it?','Your character’s eyes look dead. Give me five fixes in order.','At what distance should your station stop drawing a face? Show the sum.'],
reads:[['s','12.1.3'],['s','12.6.6.3'],['s','11.3.3.5'],['p',349]],also:'Ekman and Friesen, Facial Action Coding System, 1978. Masahiro Mori, “The Uncanny Valley”, 1970.',
show:()=>{const C=76,R=24,g=Array(C*R).fill(' '),N=24,base=[],id={};const add=(n,f)=>{id[n]=base.length/3;for(let k=0;k<=N;k++)base.push(...f(k/N),0)};add('top',t=>[(t-.5)*.7,-.42]);add('low',t=>[(t-.5)*.7,-.46]);add('bl',t=>[-.5+t*.36,.46]);add('br',t=>[.14+t*.36,.46]);const sh=(...p)=>{const i=[],d=[];p.forEach(([n,f])=>{for(let k=0;k<=N;k++){i.push(id[n]+k);d.push(...f(k/N),0)}});return{i,d}},U=t=>(2*t-1)**2,smile=sh(['top',t=>[(t-.5)*.16,.2*U(t)-.05]],['low',t=>[(t-.5)*.16,.2*U(t)-.08]]),jaw=sh(['low',t=>[0,-.26*(1-U(t))]],['top',t=>[-(t-.5)*.14,0]]),up=sh(['bl',t=>[0,.13]],['br',t=>[0,.13]]),cross=sh(['bl',t=>[.05*t,-.16*t]],['br',t=>[-.05*(1-t),-.16*(1-t)]],['top',t=>[0,-.12*U(t)]],['low',t=>[0,-.12*U(t)]]);const X=[[0,0,0,0],[1,0,.2,0],[.2,1,1,0],[0,0,0,1]];X.forEach((w,f)=>{const p=morph(base,[smile,jaw,up,cross],w),cx=9.5+f*19,put=(x,y,c)=>{const q=Math.round(cx+x*13),r=Math.round(R/2-y*13*.6*1.25);if(q>=0&&q<C&&r>=0&&r<R)g[r*C+q]=c};for(let a=0;a<6.3;a+=.04)put(Math.cos(a)*.68,Math.sin(a)*1.02,'.');for(let i=0;i<p.length;i+=3)put(p[i],p[i+1],i/3<id.bl?'=':'#');const e=gaze([0,0,0],[[0,0,1],[.6,0,1],[0,.6,1],[-.6,-.2,1]][f].map(v=>v),.6,.4);for(const s of[-.32,.32]){for(let a=0;a<6.3;a+=.2)put(s+Math.cos(a)*.15,.22+Math.sin(a)*.1,'-');put(s+e.yaw*.18,.22+e.pitch*.16,'@')}});return{cols:C,rows:R,chars:g.join('')}},showNote:'One set of points and four shapes: resting, smiling, surprised, cross. The eyes use your gaze.'},

{id:29,t:'Crowds on a phone',needs:[3],story:'Many people on screen must fit a frame budget of about 33 ms on a phone. This case covers level of detail, culling, lower update rates with distance, and drawing people in batches.',
q:'Who deserves how much work this frame?',
body:`<h3>29.1 The frame budget</h3><p>30 frames a second is 33 ms. The room, its light and the letters take most of it. Say 8 ms for people. One skinned body of 15,000 points costs your JavaScript about 3 ms. So <b>two</b> bodies, not sixty. Everything below follows from that.</p><p>Interviewers want to hear this order: budget, measure, then technique.</p>
<h3>29.2 Screen size and level of detail</h3>${eq('letters tall = rows/2 × zoom × height / distance')}<p>Detail should follow size on screen, not distance. Zoom in and a far person is suddenly large.</p>${tb(['Size','Draw','Motion'],['Talking to you','Full head, shapes, eyes','Everything, every frame'],['Over 20 letters','Skinned body, few hundred points','Every frame'],['8 to 20','Impostor with normals','8 walk pictures'],['3 to 8','Flat card','4 pictures'],['Under 3','One dark letter, or nothing','None'])}<p>Each step is a <b>level of detail</b>, or LOD. Eberly covers sprites, discrete and continuous levels from p. 376.</p>
<h3>29.3 Stable level-of-detail switching</h3><p>Someone standing at exactly 8 letters, swaying, would switch every frame. Ask for 10% more to move up and 10% less to move down. That’s <b>hysteresis</b> again, from case 20. Hide the switch with a dither, or make it while they’re behind a pillar.</p>
<h3>29.4 Culling</h3><ol><li><b>Outside the view.</b> Wrap each person in a sphere and test it against the sides of the view. A sphere is cheap and never wrong in the dangerous direction: it may keep someone hidden, but never drops someone visible.</li><li><b>Behind walls.</b> Platforms are made of rooms and doors. Draw through the doors only. That’s <b>portal</b> culling.</li><li><b>Front to back.</b> Draw near people first. Those behind fail the depth test early and cost almost nothing.</li></ol><p><b>Trap.</b> Someone out of view can still cast a shadow into it, or appear in the wet floor. Cull separately for each.</p><p>For the side test, work in camera space: x right, z forward. The right edge of the view is the line x = z × a, where a = aspect ÷ zoom. The distance outside it is (|x| − z·a) ÷ √(1 + a²). Compare that with the radius. Compare |x| with z·a + r and you’ll wrongly drop people near the edge of a wide view, because the edge is slanted.</p>
<h3>29.5 Animation level of detail</h3><ul><li><b>Update rates.</b> Far people get a new pose every second, fourth or eighth frame, staggered so they don’t all land on one (case 20’s <code>share</code>).</li><li><b>Share poses.</b> Twelve walk cycles with different phases and heights look like sixty people.</li><li><b>Fewer bones.</b> No fingers past five metres.</li><li><b>Bake.</b> Store skinned positions in a texture, one row for each frame. The GPU reads them and does no skinning. Good for thousands, poor for blending.</li></ul>
<h3>29.6 Batching</h3><p>On a GPU, sixty draws of one mesh cost sixty lots of setup. <b>Instancing</b> sends the mesh once with a list of places, colours and phases. In your letter engine, the same idea is one impostor sheet shared by everyone of a kind.</p>
<h3>29.7 Last resorts</h3><p>Sort by distance and take detail from the <b>farthest</b> first until the total fits. Never from whoever is talking. The picture degrades where nobody is looking, and the frame rate holds.</p>
<h3>29.8 A plan for TRIPLE BLACK</h3><ol><li>Model one body with swappable hair and coats (cases 24 to 26).</li><li>Animate it with a distance-driven walk and IK feet (case 27).</li><li>Offline, render it from 8 directions × 8 phases into mask, normal, depth and colour (case 23).</li><li>On the platform, draw impostors, relit by the station’s own lamps, and reflected in its floor.</li><li>When you talk to someone, cut to a close-up with the real head (case 28).</li></ol><p>It’s better than a full 3D crowd here: same picture at eight letters tall, a thirtieth of the cost, and it runs on the phone in your hand.</p>`,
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
clues:['pickLod is two small loops. Which limit do you compare with to go finer, and which to go coarser?','For inView, turn the centre into camera space with your axes: three dot products. Then it’s a flat drawing.','In fitBudget, after moving someone one level, who is the farthest who can still drop? It may be the same person.'],
ask:['Sixty people, 8 ms, a phone. Talk me through your decisions in order.','Why choose detail by size on screen and not by distance?','When does frustum culling give a wrong picture?','Instancing, baked animation textures or impostors for a stadium? Compare memory, speed and flexibility.','What would you measure first, and what would change your mind?'],
reads:[['p',376],['p',378],['p',379],['s','11.2.7.1'],['s','11.1.1.5'],['s','12.8.6'],['s','10.8']],
show:()=>{const C=76,R=30,g=Array(C*R).fill(' '),col=new Float32Array(C*R*3).fill(.4),cam={pos:[0,1.6,0],yaw:0,pitch:0,zoom:1.3},K=[[1,.7,.2],[.3,1,.6],[.4,.7,1],[.45,.45,.45]];let n=0;for(let r=0;r<R;r++)for(let c=0;c<C;c++){const x=(c-C/2)*.42,z=(R-3-r)*.72;if(Math.abs(Math.abs(x)-z*1.6/1.3)<.3&&z>0)g[r*C+c]='.';if(((c*7+r*13)%11)===0&&z>1){const s=lettersTall(1.75,Math.hypot(x,z),1.3,72),l=pickLod(s,1,[20,8,5],.05),v=inView([x,.9,z],.9,cam,1.6);g[r*C+c]=v?'0123'[l]:'-';col.set(v?K[l]:[.25,.2,.2],(r*C+c)*3)}}g[(R-3)*C+C/2]='@';col.set([1,1,1],((R-3)*C+C/2)*3);return{cols:C,rows:R,chars:g.join(''),colors:col}},showNote:'The crowd from above. You are the @. Numbers are your levels of detail, and dashes were culled.'}
]})());
