// Cases 15 to 20: from a lit room to TRIPLE BLACK and a game engine.
window.CASES.push(...(()=>{
const eq=(...a)=>`<div class="scroll eq">${a.map(x=>`<span>${x}</span>`).join('')}</div>`;
return [
{id:15,t:'Texture mapping',story:'The posters in TRIPLE BLACK are pictures mapped onto wall boxes. To shade a hit point with a texture, the engine needs the point\'s coordinates on the surface (u, v) and a way to sample the picture there without flicker at a distance.',
q:'This ray hit the wall here. Which spot of the poster is that?',
body:`<h3>15.1 Texture coordinates</h3><p>A picture has its own coordinates: <b>u</b> runs 0 to 1 across it, <b>v</b> runs 0 to 1 down it. Once you know u and v, the size of the picture stops mattering.</p><p>On a box face, u is how far along the face you are. A wall from z = 2 to z = 6, hit at z = 3, gives (3 − 2) ÷ 4 = 0.25. For v, the top of the wall is 0, so turn it round: 1 − (height up the wall).</p>
<h3>15.2 Texture orientation</h3><p>Stand in front of a wall facing you and one behind you. “Along x” runs left to right on one and right to left on the other. Use the same u on both and half your posters are backwards. The test: u must grow <b>towards the viewer’s right</b>.</p><ul><li>Wall facing −z (you look along +z): right is +x. Use x as it is.</li><li>Wall facing +z: right is −x. Flip it.</li><li>Wall facing +x: right is +z. Use z as it is.</li><li>Wall facing −x: right is −z. Flip it.</li></ul><p>Floors and ceilings have no up. We use x for u and z for v.</p>
<h3>15.3 Bilinear filtering</h3><p>A picture is a grid of <b>texels</b>. Their middles sit at (0.5, 1.5, 2.5…) ÷ width: case 1 again. Pick the closest and you get blocks. Blend the nearest four and you get a smooth picture. That’s <b>bilinear</b> filtering.</p><p>Find your place: x = u × width − 0.5. The whole part picks the left texel, and the fraction f says how far you are towards the next. Blend across the top pair, blend across the bottom pair, then blend those two.</p>${eq('blend = a × (1 − f) + b × f')}<p>A picture 2 wide, black then white. At u = 0.5: x = 0.5, so f = 0.5 and you get grey. At u = 0.25: x = 0, so pure black. At the edges a neighbour is missing, so use the edge texel again.</p>
<h3>15.4 Wrapping modes</h3><p>Multiply u by the number of copies and keep only the fraction. With 3 copies, u = 0.5 becomes 1.5, so 0.5 of the second copy. For negative numbers, subtract the floor: −0.25 becomes 0.75. Plain <code>%</code> gives −0.25 and breaks.</p>
<h3>15.5 Procedural textures</h3><p>Tiles need no picture at all. Divide by the tile size, keep the fraction, and anything under the gap is grout. Shift every second row by half a tile and you have a subway wall.</p>
<h3>15.6 Mipmapping</h3><p>From far away one letter covers fifty texels, and choosing four makes it sparkle. Keep smaller copies of the picture, each half the size, and read from the copy that matches. Those are <b>mipmaps</b>. The site’s posters will need them.</p>`,
ex:`// A different problem: read a temperature between two hourly readings.
const hourly = [12, 14, 20, 18];
function tempAt(hour) {
  const i = Math.min(hourly.length - 1, Math.floor(hour));
  const j = Math.min(hourly.length - 1, i + 1);    // reuse the last one
  const f = hour - i;
  return hourly[i] * (1 - f) + hourly[j] * f;
}
tempAt(1.5);   // 17
tempAt(3.5);   // 18`,
contract:`<ul><li><code>faceUV(p, n, min, max)</code> returns <code>[u, v]</code> for a point on a box. <code>n</code> is the face’s normal.</li><li><code>wrap(u, copies)</code> returns a value from 0 up to, but not including, 1.</li><li><code>sample(tex, u, v)</code>: <code>tex</code> is <code>{w, h, d}</code>, where <code>d</code> holds r, g, b, a from 0 to 255 for each texel, row by row. Return a blended <code>[r, g, b]</code> from 0 to 1.</li><li><code>tiles(x, y, w, h, gap)</code> returns 0 in the grout and 1 on a tile. Grout is the first <code>gap</code> of each tile, left and bottom. Odd rows shift by half a tile.</li></ul>`,
stub:`function faceUV(p, n, min, max) {
  return [0, 0];
}

function wrap(u, copies) {
  return u;
}

function sample(tex, u, v) {
  return [1, 1, 1];
}

function tiles(x, y, w, h, gap) {
  return 1;
}
`,
trace:[['A wall facing +x, from z = 2 to 6 and y = 0 to 4, hit at z = 5, y = 3. u =',()=>faceUV([0,3,5],[1,0,0],[-1,0,2],[0,4,6])[0]],['Same hit. v =',()=>faceUV([0,3,5],[1,0,0],[-1,0,2],[0,4,6])[1]],['wrap(−0.4, 1) =',()=>wrap(-.4,1)],['A row of two texels, 0 and 200 (out of 255). The value at u = 0.625, from 0 to 255 =',()=>sample({w:2,h:1,d:[0,0,0,255,200,0,0,255]},.625,.5)[0]*255]],
tests:[['u grows towards the viewer’s right on all four walls',()=>{const a=[0,0,0],b=[4,2,8];return _same(faceUV([1,1.5,0],[0,0,-1],a,b),[.25,.25])&&_same(faceUV([1,1.5,8],[0,0,1],a,b),[.75,.25])&&_same(faceUV([4,.5,2],[1,0,0],a,b),[.25,.75])&&_same(faceUV([0,.5,2],[-1,0,0],a,b),[.75,.75])}],
['Floors use x and z',()=>_same(faceUV([1,2,6],[0,1,0],[0,0,0],[4,2,8]),[.25,.75])],
['Wrapping works past 1 and below 0',()=>_near(wrap(.5,3),.5)&&_near(wrap(-.25,1),.75)&&_near(wrap(1,1),0)&&wrap(.9999999,4)<1],
['Texel middles come back exactly',()=>{const d=[];for(let i=0;i<12;i++)d.push(i*20,255-i*20,i,255);const t={w:4,h:3,d};for(let y=0;y<3;y++)for(let x=0;x<4;x++){const i=y*4+x;if(!_same(sample(t,(x+.5)/4,(y+.5)/3),[i*20/255,(255-i*20)/255,i/255]))return false}return true}],
['Half way between four texels is their average, and edges don’t read outside',()=>{const t={w:2,h:2,d:[0,0,0,255,100,0,0,255,200,0,0,255,40,0,0,255]};return _near(sample(t,.5,.5)[0],85/255)&&_near(sample(t,0,0)[0],0)&&_near(sample(t,1,1)[0],40/255)}],
['Tiles have grout on two sides and a shifted second row',()=>tiles(.01,.5,1,1,.1)===0&&tiles(.5,.02,1,1,.1)===0&&tiles(.5,.5,1,1,.1)===1&&tiles(.5,1.5,1,1,.1)===0&&tiles(.05,1.5,1,1,.1)===1&&tiles(-.5,.5,1,1,.1)===1]],
clues:['Draw each wall from above with yourself in front of it. Mark your right hand. Which way is z or x growing there?','For sample, do one row only: two texels, one fraction. Then use that twice.','If texel middles are slightly off, what did you forget to subtract?'],
ask:['What happens on the far side of a pillar if you forget to flip?','Why is the half subtracted in sample but added in cellToScreen?','Where on the platform will you notice missing mipmaps first?'],
reads:[['p',99],['p',104],['p',108],['p',171],['s','11.1.2.5']],
show:()=>{const w=32,h=32,d=[];for(let y=0;y<h;y++)for(let x=0;x<w;x++){const r=Math.hypot(x-15.5,y-13),v=r<9?255:y>22?((x+y)%6<3?200:60):40+y*3;d.push(v,v*.6,v*.3,255)}const T={w,h,d},C=64,R=26,c=[];let s='';_each(C,R,(x,y)=>{const on=Math.abs(x)<.62&&Math.abs(y)<.7;let q;if(on)q=sample(T,(x+.62)/1.24,(.7-y)/1.4);else{const t=tiles(x+9,y+9,.34,.2,.03)?.34:.1;q=[t*.8,t,t*.9]}const m=Math.max(...q);s+=RAMP[Math.max(0,Math.min(9,Math.round(m*9)))];c.push(...q.map(v=>v/m*(.5+.5*m)))});return{cols:C,rows:R,chars:s,colors:c}}},

{id:16,t:'Billboards',story:'The shadow people in TRIPLE BLACK are flat images that turn to face the camera. This case builds the billboard: a rectangle on a vertical axis, rotated towards the eye, with transparency.',
q:'How does something flat look alive from every side?',
body:`<h3>16.1 Axis-aligned billboards</h3><p>A person on the platform is a flat picture standing on the floor. It turns about the upright axis so it always faces you. That’s a <b>billboard</b>. Eberly calls them sprites when they’re used for particles.</p><p>Turn only left and right. If the card also tips back when you look down, people seem to fall over.</p><p>The card’s normal is the flat arrow from it to your eye, made unit length. Its right side, as you see it, comes from your camera work in case 3: up × (where you look). You look along −n, so right = (−n<sub>z</sub>, 0, n<sub>x</sub>). Check it: you’re at z = −5 looking forward, n = (0, 0, −1), so right = (1, 0, 0).</p>
<h3>16.2 Ray–plane intersection</h3><p>Rays meet flat things with one division:</p>${eq('t = ((C − O) · N) / (D · N)')}<p>C is any point on the plane. If D · N is zero, you’re looking along the card and miss it. If t is negative, it’s behind you.</p><p>Then measure from the card’s middle: along right, divided by width, plus a half, gives u. Height above its feet gives v, turned round so 0 is the top.</p>
<h3>16.3 Alpha testing</h3><p>The card is a rectangle but a person isn’t. Keep a <b>mask</b> saying where the ink is. If the ray lands on empty mask, it carries on to whatever is behind. So a miss on the mask must count as a miss, not as black.</p>
<h3>16.4 Animated billboards</h3><p>A walk is a few pictures shown in turn. Choose by time, never by counting frames:</p>${eq('picture = floor(t × pictures per second), wrapped round')}<p>Better still, choose by distance walked, so feet never slide on the floor.</p>
<h3>16.5 Text signs</h3><p>You already have a picture of every letter: the ink from case 2. Stand them side by side and you have a texture that says <code>CENTRAL</code>. Hang it with case 15. A sign glows, so skip the lamps and use its colour directly.</p>
<h3>16.6 Limits of billboards</h3><p>Billboards fail up close and from above. The next step is a body made of parts joined at hinges, each part a triangle mesh from case 8, each joint a matrix. Gregory §12.2 starts there. A walkable terminal game doesn’t need it.</p>`,
ex:`// A different problem: a sundial's shadow. Where does a ray meet the ground?
function landsAt(tip, sunDir) {              // the ground is y = 0
  if (Math.abs(sunDir[1]) < 1e-9) return null;   // light runs along it
  const t = -tip[1] / sunDir[1];
  return t < 0 ? null : [tip[0] + sunDir[0] * t, tip[2] + sunDir[2] * t];
}
landsAt([0, 2, 0], [0.6, -0.8, 0]);   // [1.5, 0]`,
contract:`<ul><li><code>billboard(pos, eye)</code> returns <code>{right, normal}</code>, both flat and unit length.</li><li><code>hitSprite(o, d, s)</code>: <code>s</code> is <code>{x, y, z, w, h, spr, flip}</code>. The feet stand at x, y, z. <code>spr</code> is <code>{w, h, a}</code>, where <code>a</code> is a mask from 0 to 255, and 128 or more is solid. The card faces <code>o</code>. If <code>flip</code> is true, mirror the mask left to right. Return <code>{t, u, v}</code>, with u before flipping, or <code>null</code>.</li><li><code>frameAt(t, perSecond, count)</code> returns a whole number from 0 to count − 1.</li><li><code>signText(word, glyphs)</code> returns a texture <code>{w, h, d}</code> for case 15: white ink on black, alpha 255. Letters not in <code>glyphs.chars</code> become spaces.</li></ul>`,
stub:`function billboard(pos, eye) {
  return { right: [1, 0, 0], normal: [0, 0, -1] };
}

function hitSprite(o, d, s) {
  return null;
}

function frameAt(t, perSecond, count) {
  return 0;
}

function signText(word, glyphs) {
  return { w: 1, h: 1, d: [0, 0, 0, 255] };
}
`,
trace:[['Eye (0, 1, 0), looking along (0, 0, 1), at a card standing at (0, 0, 6). t =',()=>6],['Same card, 2 wide. The ray hits 0.5 to your right of its middle. u =',()=>.75],['8 pictures a second, 4 pictures. At t = 0.8, which one?',()=>frameAt(.8,8,4)],['Letters are 8 wide. How wide is the texture for CENTRAL?',()=>signText('CENTRAL',G).w]],
tests:[['The card faces you from any side, and stays upright',()=>{for(const e of[[0,9,-5],[4,0,3],[-2,-8,6]]){const b=billboard([1,0,1],e),x=e[0]-1,z=e[2]-1,l=Math.hypot(x,z);if(!_same(b.normal,[x/l,0,z/l])||!_same(b.right,[-z/l,0,x/l]))return false}return true}],
['A straight look hits the middle',()=>{const h=hitSprite([0,1,0],[0,0,1],{x:0,y:0,z:6,w:2,h:2,spr:{w:1,h:1,a:[255]}});return !!h&&_near(h.t,6)&&_near(h.u,.5)&&_near(h.v,.5)}],
['Right is right, up is up, and outside is a miss',()=>{const s={x:0,y:0,z:5,w:2,h:2,spr:{w:1,h:1,a:[255]}},u=v=>{const l=Math.hypot(...v);return v.map(q=>q/l)},h=hitSprite([0,1,0],u([.5,.5,5]),s);return !!h&&_near(h.u,.75)&&_near(h.v,.25)&&hitSprite([0,1,0],u([1.2,0,5]),s)===null&&hitSprite([0,1,0],[0,0,-1],s)===null}],
['Holes let the ray through, and flip mirrors them',()=>{const s={x:0,y:0,z:5,w:2,h:2,spr:{w:2,h:1,a:[255,0]}},l=Math.hypot(.5,5),L=[-.5/l,0,5/l],R=[.5/l,0,5/l];return !!hitSprite([0,1,0],L,s)&&hitSprite([0,1,0],R,s)===null&&hitSprite([0,1,0],L,{...s,flip:true})===null&&!!hitSprite([0,1,0],R,{...s,flip:true})}],
['Walk pictures go round by time',()=>frameAt(0,8,4)===0&&frameAt(.3,10,8)===3&&frameAt(1.05,10,8)===2],
['A sign is built from the letters’ own ink',()=>{const t=signText('A\u00e9',G),i=G.chars.indexOf('A');if(t.w!==16||t.h!==12)return false;for(let y=0;y<12;y++)for(let x=0;x<16;x++){const v=x<8?G.ink[i][y*8+x]*255:0,k=(y*16+x)*4;if(Math.abs(t.d[k]-v)>1||t.d[k+3]!==255)return false}return true}]],
clues:['Draw it from above: you, the card, its normal. Which arrow is the normal, and which way does it point?','Do the plane first and ignore the mask. Does the middle hit at the right distance?','For signText, which letter does column x belong to, and which column of that letter?'],
ask:['Why mustn’t the card tip back when you look down?','Two people overlap. How does the nearer one win, and what if you test the mask too late?','Where would you use distance walked in place of time?'],
reads:[['p',378],['s','12.1.1'],['s','12.4.1']],
show:()=>{const w=20,h=40,a=[];for(let y=0;y<h;y++)for(let x=0;x<w;x++){const u=x-9.5,head=Math.hypot(u,y-5)<4.5,body=y>=10&&y<26&&Math.abs(u)<4+y*.1,legs=y>=26&&Math.abs(Math.abs(u)-2.6-(y-26)*.12)<1.8;a.push(head||body||legs?255:0)}const sp={w,h,a},S=[{x:-1.5,y:0,z:4.5,w:.9,h:1.8,spr:sp},{x:.2,y:0,z:6.5,w:.9,h:1.8,spr:sp},{x:1.5,y:0,z:3.8,w:.9,h:1.8,spr:sp}],T=signText('MIND THE GAP',G),C=72,R=28;let s='';const c=[];_each(C,R,(x,y)=>{const l=Math.hypot(x*.62,y*.62,1),d=[x*.62/l,y*.62/l,1/l],o=[0,1.35,0];let b=1e9,v=[.1,.12,.12],g=0;for(const q of S){const k=hitSprite(o,d,q);if(k&&k.t<b){b=k.t;g=1;const e=3/q.z;v=[.95*e,.6*e,.3*e]}}if(!g){const t=7/d[2],X=d[0]*t,Y=1.35+d[1]*t;if(X>-3&&X<3&&Y>2.7&&Y<3.7){const tx=Math.floor((X+3)/6*T.w),ty=Math.floor((3.7-Y)*T.h),q=T.d[(ty*T.w+tx)*4]/255;v=[.1+q*.9,.06+q*.7,.03+q*.2]}else if(Y<0){v=[.16,.17,.16]}}const m=Math.min(1,Math.max(...v));s+=RAMP[Math.round(m*9)];c.push(...v.map(q=>Math.min(1,q/m*(.4+.6*m))))});return{cols:C,rows:R,chars:s,colors:c}}},

{id:17,t:'Fog',story:'Light travelling through air is partly absorbed and replaced by the colour of the air, more so over longer distances. Exponential fog models this with one parameter. This case adds fog, haze and glow around lights.',
q:'What happens to light on its way through dirty air?',
body:`<h3>17.1 Fog: absorption</h3><p>Every metre of fog keeps the same share of what’s left. Lose 10% a metre and after 2 metres you have 0.9 × 0.9 = 0.81. Shrink the metres to nothing and that becomes the exponential:</p>${eq('fog = 1 − e^(−k × distance)')}<p>That’s how much has been replaced by the fog’s own colour. With k = 0.1 at 10 m: 1 − e⁻¹ = 0.632. Then mix: surface × (1 − fog) + fog colour × fog.</p><p>Eberly lists linear, exponential and range-based fog on p. 123. Range-based uses true distance, not depth, so the fog doesn’t shift as you turn your head. Your store already holds distance along the ray. You get the good one free.</p>
<h3>17.2 Haze: in-scattering</h3><p>Stand a lamp in dusty air and you see the air glow round it. Every bit of air along your ray catches some lamplight and sends some to you. Nearby air catches 1/r², where r is its distance to the lamp. Add up the whole ray.</p><p>Let s be the spot where your ray passes closest to the lamp, and h how far away it passes. A point t along the ray is √(h² + (t − s)²) from the lamp. So you need the sum of 1/(h² + (t − s)²) from 0 to the surface. Calculus has an exact answer:</p>${eq('haze = ( atan((D − s)/h) + atan(s/h) ) / h')}<p>D is how far your ray goes before it hits something. If a pillar stands in front of the lamp, D is short and the glow is cut. You get light shafts for nothing.</p><p>If h is 0 you look straight into the lamp and the sum is endless. Never let h go under 0.05.</p>
<p><b>New maths here.</b> If integrals are new to you, do it the slow way first: chop the ray into 1000 pieces, add them up, and see the formula agree. That’s what my check does.</p>
<h3>17.3 Glow: scattering in the eye</h3><p>Very bright things bleed into their surroundings, in your eye and in any lens. Gregory calls it <b>bloom</b>. Three steps:</p><ol><li>Keep only the part above a threshold.</li><li>Blur it.</li><li>Add it back to the picture before tone mapping.</li></ol><p>The simplest blur is an average over a small square. At the edge of the screen, divide by how many cells you really used, or the borders go dark.</p><p><b>Make it fast.</b> Blur every row, then blur the result down every column. Same answer. A 9 × 9 square drops from 81 reads a cell to 18.</p>
<h3>17.4 Glow in empty cells</h3><p>Glow spreads light into empty cells, so they get a letter of their own: a dot, a comma. That halo of small marks round a lamp is the most beautiful thing ASCII does.</p>`,
ex:`// A different problem: a coffee going cold. Same law as fog.
function coffee(minutes, start = 90, room = 20, k = 0.05) {
  const cooled = 1 - Math.exp(-k * minutes);
  return start * (1 - cooled) + room * cooled;
}
coffee(0);    // 90
coffee(20);   // about 45.8

// Smoothing a noisy list, dividing by what is really there:
const xs = [0, 9, 0, 0];
xs.map((_, i) => { const n = xs.slice(Math.max(0, i - 1), i + 2);
                   return n.reduce((a, b) => a + b) / n.length; });   // [4.5, 3, 3, 0]`,
contract:`<ul><li><code>fog(distance, k)</code> from 0 to 1. An infinite distance gives 1.</li><li><code>mixColor(a, b, t)</code> returns a new colour.</li><li><code>haze(o, d, distance, lampPos)</code> returns the sum of 1/r² along the ray, with the closest pass never under 0.05. It must also work for lamps behind you.</li><li><code>bright(list, threshold)</code>: <code>list</code> has three numbers per cell. Return a new <code>Float32Array</code> with the amount above the threshold, or 0.</li><li><code>blur(list, cols, rows, radius)</code> returns a new <code>Float32Array</code>: the average over a square of cells, (2 × radius + 1) wide, counting only cells on the screen.</li></ul>`,
stub:`function fog(distance, k) {
  return 0;
}

function mixColor(a, b, t) {
  return a;
}

function haze(o, d, distance, lampPos) {
  return 0;
}

function bright(list, threshold) {
  return new Float32Array(list.length);
}

function blur(list, cols, rows, radius) {
  return list;
}
`,
trace:[['fog at 5 m with k = 0.2 (2 decimals) =',()=>Math.round(fog(5,.2)*100)/100],['Surface 0.8, fog colour 0.1, fog 0.5. Mixed =',()=>mixColor([.8,0,0],[.1,0,0],.5)[0]],['Lamp 1 m to the side, level with your eye. Your ray goes forward for ever: s = 0, h = 1. haze is π ÷ what?',()=>Math.PI/haze([0,0,0],[0,0,1],1e9,[1,0,0])],['A lone value 18 in a corner, blurred with radius 1. The corner becomes',()=>blur([18,0,0,...Array(45).fill(0)],4,4,1)[0]]],
tests:[['Fog starts at nothing, ends at everything, and never turns back',()=>_near(fog(0,.3),0)&&_near(fog(10,.1),1-Math.exp(-1))&&_near(fog(Infinity,.1),1)&&fog(5,.2)<fog(6,.2)],
['Two short fogs equal one long one',()=>_near((1-fog(3,.2))*(1-fog(4,.2)),1-fog(7,.2))],
['Mixing keeps both ends and leaves the inputs alone',()=>{const a=[1,.5,0],b=[0,.5,1];return _same(mixColor(a,b,0),a)&&_same(mixColor(a,b,1),b)&&_same(mixColor(a,b,.25),[.75,.5,.25])&&a[0]===1}],
['haze agrees with adding up thousands of pieces',()=>{for(const[L,D]of[[[1,0,3],6],[[.4,.3,5],4],[[-2,1,-1],8]]){let s=0;const N=20000;for(let i=0;i<N;i++){const t=(i+.5)/N*D;s+=D/N/(L[0]**2+L[1]**2+(L[2]-t)**2)}if(Math.abs(haze([0,0,0],[0,0,1],D,L)-s)>.002*s)return false}return true}],
['Looking straight into a lamp stays finite',()=>{const v=haze([0,0,0],[0,0,1],9,[0,0,4]);return Number.isFinite(v)&&v>20&&v<70}],
['bright keeps only the overflow',()=>_same(bright([.5,1.5,1],1),[0,.5,0])],
['Blur leaves flat areas flat, right up to the border',()=>{const b=blur(Array(5*4*3).fill(.7),5,4,2);return b.length===60&&Array.from(b).every(v=>_near(v,.7,1e-5))}],
['A dot spreads evenly and keeps its colours apart',()=>{const a=Array(7*7*3).fill(0);a[(3*7+3)*3+1]=9;const b=blur(a,7,7,1);return _near(b[(2*7+4)*3+1],1,1e-5)&&_near(b[(3*7+3)*3+1],1,1e-5)&&b[(3*7+5)*3+1]===0&&b[(3*7+3)*3]===0&&a[(3*7+3)*3+1]===9}]],
clues:['For haze, find s first. It’s how far along your ray the lamp sits. Which product gives that?','Once you have s, Pythagoras gives h: you know the full distance to the lamp.','For blur, write the slow version: four loops. Pass the checks, then split it in two.'],
ask:['Why is fog mixed but glow added?','Why does the haze of a lamp behind a pillar disappear in your version, and is that right?','Should glow come before or after tone mapping? What changes?'],
reads:[['p',123],['s','11.3.2'],['s','14.1.3.2']],
show:()=>{const C=72,R=28,n=C*R,a=new Float32Array(n*3),L=[[-1.6,2.2,5,[1,.75,.4]],[1.5,2.2,9,[.5,.9,.8]]];_each(C,R,(x,y,k)=>{const l=Math.hypot(x*.6,y*.6,1),d=[x*.6/l,y*.6/l,1/l],o=[0,1.3,0];let D=20;if(d[1]<-.001)D=Math.min(D,-1.3/d[1]);if(d[1]>.001)D=Math.min(D,1.9/d[1]);const px=d[0]*6/d[2],pil=Math.abs(px-.55)<.35;if(pil)D=Math.min(D,6/d[2]);let v=pil?[.1,.1,.11]:[.2,.2,.19];v=mixColor(v,[.03,.04,.05],fog(D,.16));for(const q of L){const h=haze(o,d,D,q);for(let i=0;i<3;i++)v[i]+=q[3][i]*h*.07}for(let i=0;i<3;i++)a[k*3+i]=v[i]});const b=blur(bright(a,.7),C,R,3);for(let i=0;i<a.length;i++)a[i]+=b[i]*1.4;return _lit(C,R,a)}},

{id:18,t:'Scenes as data',story:'TRIPLE BLACK has about twenty places, built from boxes listed in places.mjs. Writing every box by hand doesn\'t scale. This case reads a place from a text map and a legend, builds its boxes, and splits it into chunks so that rays test only nearby boxes.',
q:'How do I draw a place once and let the engine build it?',
body:`<h3>18.1 Text maps and legends</h3><p>Use your alphabet. <code>#</code> is wall, <code>.</code> is floor, and any other letter marks a thing: <code>@</code> for you, <code>T</code> for a terminal.</p><pre>#########
#...T...#
#.#####.#
#@......#
#########</pre><p>Change the text and the world changes, with no code touched. Gregory calls this <b>data-driven</b>. It’s the line between writing one game and having an engine.</p>
<h3>18.2 Grid to world coordinates</h3><p>Column c covers x from c × size to (c + 1) × size. Rows run down the page, but z runs forward, so the top row is the furthest away. In a map of R rows, row r covers z from (R − 1 − r) × size. One flip, as in case 1.</p>
<h3>18.3 Merging boxes</h3><p>Nine wall letters in a row could be nine boxes, or one long box. Every ray tests every box, so one is nine times better. Walk along each row and close a box when the wall stops.</p>
<h3>18.4 Ray–box intersection (slab method)</h3><p>Marching suits soft shapes. For boxes, solve it. A box is three pairs of parallel planes. Along each axis the ray enters a pair and leaves it:</p>${eq('t1 = (min − o) / d','t2 = (max − o) / d')}<p>The smaller is the entry, the larger the exit. You’re inside the box only while you’re inside <b>all three</b> pairs. So take the <b>latest entry</b> and the <b>earliest exit</b>. If the entry comes before the exit, you hit, at the entry.</p><p>The axis with the latest entry is the face you hit. Its normal points against your direction along that axis.</p><p>Ray from (0, 0, 0) along (0.6, 0, 0.8) at a box from (3, −1, 3) to (5, 1, 9). In x: 5 to 8.33. In z: 3.75 to 11.25. In y, d is 0 and you’re between the planes, so it never limits you. Latest entry 5, earliest exit 8.33: a hit at t = 5 on the x face.</p><p>Dividing by zero gives infinity in JavaScript, and the arithmetic still works. It fails only if you sit exactly on a plane and slide along it, which gives 0 ÷ 0. Nudge zeros to a tiny number.</p>
<h3>18.5 Spatial partitioning into chunks</h3><p>A platform is long and thin. Cut it into chunks along z and list which boxes touch each. A ray that stops after 12 metres only needs the chunks it crosses. Big boxes such as the floor go in every chunk they touch.</p>
<h3>18.6 Easing curves for moving geometry</h3><p>Things that move need to start and stop gently. Feed time from 0 to 1 through this curve:</p>${eq('s = x² (3 − 2x)')}<p>It starts at 0, ends at 1, and its speed is zero at both ends. A quarter of the way through, it has covered only 0.156 of the distance.</p>
<h3>18.7 Loading and unloading places</h3><p>Each room is its own map. A door is a thing with a destination: which room, which spot. Load the new room while the screen is dark, or behind a train ride. Your station already does this. Gregory calls it an air lock.</p>`,
ex:`// A different problem: when can all three of us meet?
// Each person is free from one hour to another.
function meeting(people) {
  const start = Math.max(...people.map(p => p[0]));   // latest arrival
  const end = Math.min(...people.map(p => p[1]));     // earliest leaver
  return start < end ? [start, end] : null;
}
meeting([[9, 14], [11, 17], [10, 13]]);   // [11, 13]
meeting([[9, 10], [11, 17], [10, 13]]);   // null`,
contract:`<ul><li><code>hitBox(o, d, min, max)</code> returns <code>{t, n}</code> or <code>null</code>. Starting inside the box counts as <code>null</code>.</li><li><code>hitWorld(o, d, boxes)</code> returns <code>{t, n, i}</code> for the nearest box, or <code>null</code>. Each box has <code>min</code> and <code>max</code>.</li><li><code>readMap(rows, size, height)</code> returns <code>{boxes, things}</code>. <code>rows</code> is a list of strings. Join walls that touch within a row. Things are <code>{kind, x, z}</code>, with the position at the middle of the cell. Dots and spaces are floor.</li><li><code>bucket(boxes, size)</code> returns an object from chunk number to a list of box numbers. Chunk c covers z from c × size to (c + 1) × size.</li><li><code>ease(x)</code>, held at 0 below 0 and at 1 above 1.</li></ul>`,
stub:`function hitBox(o, d, min, max) {
  return null;
}

function hitWorld(o, d, boxes) {
  return null;
}

function readMap(rows, size, height) {
  return { boxes: [], things: [] };
}

function bucket(boxes, size) {
  return {};
}

function ease(x) {
  return x;
}
`,
trace:[['Ray from the origin along (0, 0, 1). Box from (−1, −1, 4) to (1, 1, 7). t =',()=>hitBox([0,0,0],[0,0,1],[-1,-1,4],[1,1,7]).t],['The row “##.###.#” becomes how many boxes?',()=>readMap(['##.###.#'],1,3).boxes.length],['5 rows, size 2. The middle of row 1 is at z =',()=>readMap(['....','.T..','....','....','....'],2,3).things[0].z],['ease(0.5) =',()=>ease(.5)]],
tests:[['Head on, from all six sides, with the right face',()=>{for(let a=0;a<3;a++)for(const s of[1,-1]){const o=[0,0,0],d=[0,0,0],n=[0,0,0];o[a]=-5*s;d[a]=s;n[a]=-s;const h=hitBox(o,d,[-1,-1,-1],[1,1,1]);if(!h||!_near(h.t,4)||!_same(h.n,n))return false}return true}],
['A slanted ray matches the worked numbers',()=>{const h=hitBox([0,0,0],[.6,0,.8],[3,-1,3],[5,1,9]);return !!h&&_near(h.t,5)&&_same(h.n,[-1,0,0])}],
['Misses, boxes behind you and starting inside all give null',()=>hitBox([0,0,0],[0,0,1],[2,-1,4],[3,1,7])===null&&hitBox([0,0,0],[0,0,1],[-1,-1,-7],[1,1,-4])===null&&hitBox([0,0,0],[0,0,1],[-1,-1,-1],[1,1,1])===null],
['Sliding exactly along a face doesn’t break it',()=>{const h=hitBox([1,0,-5],[0,0,1],[-1,-1,-1],[1,1,1]);return h===null||Number.isFinite(h.t)}],
['The nearest box wins, whatever the order',()=>{const B=[{min:[-1,-1,8],max:[1,1,9]},{min:[-1,-1,3],max:[1,1,4]},{min:[5,5,1],max:[6,6,2]}],h=hitWorld([0,0,0],[0,0,1],B);return !!h&&h.i===1&&_near(h.t,3)&&hitWorld([0,0,0],[0,1,0],B)===null}],
['Every wall letter is solid and every floor letter is open',()=>{const M=['#####','#.T.#','#.#.#','#@..#','#####'],w=readMap(M,2,3),s=(x,z)=>w.boxes.some(b=>x>b.min[0]&&x<b.max[0]&&z>b.min[2]&&z<b.max[2]&&b.min[1]===0&&b.max[1]===3);return M.every((r,j)=>[...r].every((c,i)=>s(i*2+1,(4-j)*2+1)===(c==='#')))}],
['Walls in a row are joined, and things land in the right place',()=>{const w=readMap(['#####','#.T.#','#@###'],2,3);return w.boxes.length===5&&w.things.length===2&&w.things.some(t=>t.kind==='T'&&t.x===5&&t.z===3)&&w.things.some(t=>t.kind==='@'&&t.x===3&&t.z===1)}],
['Long boxes appear in every chunk they touch, and only those',()=>{const b=bucket([{min:[0,0,0],max:[1,1,25]},{min:[0,0,12],max:[1,1,13]},{min:[0,0,-4],max:[1,1,-2]}],10);return _same(b[0],[0])&&_same(b[1],[0,1])&&_same(b[2],[0])&&_same(b[-1],[2])&&!b[3]}],
['Easing starts still, ends still and stays in range',()=>ease(-1)===0&&ease(2)===1&&_near(ease(.5),.5)&&_near(ease(.25),.15625)&&ease(.01)<.001&&ease(.99)>.999]],
clues:['For hitBox, do one axis on paper: a wall from 3 to 5, and you at 0. When do you enter, and when do you leave?','Which of the three entries tells you the face? Remember its axis as you go.','For readMap, how do you know a run of walls has ended? There are two ways it can end.'],
ask:['Why the latest entry and not the earliest?','Could you join walls between rows too? What would it save on a TRIPLE BLACK platform?','What should happen to a chunk list when the train moves?'],
reads:[['p',686],['p',693],['s','13.3.6.2'],['s','15.3'],['s','16.4.2']],
show:()=>{const M=['###########','#....#....#','#.##.#.##.#','#.#.....#.#','#...###...#','#.#.....#.#','#####.#####','    #.#    ','    #.#    '],w=readMap(M,1.5,2.2);return _art(72,28,(x,y)=>{const l=Math.hypot(x*.7,y*.7,1),d=[x*.7/l,y*.7/l,1/l],o=[5.5*1.5,1.2,.3],h=hitWorld(o,d,w.boxes);let t=h?h.t:1e9,v=h?(h.n[0]?.95:.62):0;if(d[1]<-.001&&-1.2/d[1]<t){t=-1.2/d[1];v=.3}if(d[1]>.001&&1/d[1]<t){t=1/d[1];v=.16}return v*Math.exp(-t*.11)})},showNote:'A room you can read in the page source as nine lines of text, seen from its doorway.'},

{id:19,t:'Entities and state',story:'Characters in TRIPLE BLACK talk, remember what you did and change over time (data/tb-world.mjs). This case builds an entity list with stable ids, components, and saved state.',
q:'How does a world keep track of who is in it, what they’re doing and what has changed?',
body:`<h3>19.1 Entities and components</h3><p>A lamp, a guard and a ticket are all the same to the engine: an <b>id</b>, a <b>kind</b>, some data such as position, and perhaps an <code>update</code> that runs every step.</p><p>Why an id and not the object itself? Because things vanish. Hold on to a guard who has left and your code refers to something that no longer exists. Hold on to number 7, ask the world for it, and get an honest “no one here”. Never reuse a number. Gregory calls these handles.</p>
<h3>19.2 Mutation during iteration</h3><p>A guard updates and removes the ticket next to him. If you’re half way through the list, everything after it shifts by one and somebody is skipped. A lamp adds a moth, which updates straight away and adds another, for ever.</p><p>The rule: during a tick, walk over a <b>copy</b> of who was there at the start. Skip anyone removed since. Newcomers wait for the next tick.</p>
<h3>19.3 Edge-triggered input</h3><p>Your keys say what’s down <i>now</i>. Walking wants that. A door doesn’t, or it opens and shuts sixty times a second. A press is: down now, and <b>not</b> down last frame. Keep last frame’s keys and compare.</p>
<h3>19.4 Dialogue as a graph</h3><p>Dialogue looks like writing but it’s a graph. Each stop has a line to say and some choices, and each choice names the next stop.</p><pre>{ hello: { say: 'You came down.', choices: [['Who are you?', 'who'], ['Leave', 'end']] },
  who:   { say: 'I keep the Lamp.', choices: [['Leave', 'end']] },
  end:   { say: 'Mind the gap.', choices: [] } }</pre><p>So you can write every conversation without touching code, and test it by walking the graph. Can every stop reach an end?</p><p>The same shape runs guards (patrol, notice, chase) and doors (shut, opening, open). It’s called a <b>state machine</b>.</p>
<h3>19.5 Serialisation</h3><p>JSON keeps numbers, text, lists and plain objects. It throws functions away without telling you. So save the data and each thing’s kind. On loading, look up the kind and give it its habit back.</p><p>Save the next id as well. Forget it, and after loading a new thing takes the number of an old one.</p>
<p><b>Trap.</b> You’ll change your game after people have saved. Put a version number in the file from the first day, and read old ones kindly.</p>
<h3>19.6 Events and messages</h3><p>When the train arrives, the sign, the crowd and the sound all care. Don’t let the train know about all of them. Let it announce <code>arrived</code>, and let each one listen. You can build that from a list of functions. It’s the next thing your engine will want.</p>`,
ex:`// A different problem: a cloakroom. Tickets outlive coats.
const room = { coats: {}, next: 1 };
function leaveCoat(coat) { const n = room.next++; room.coats[n] = coat; return n; }
function collect(n) { const c = room.coats[n] ?? null; delete room.coats[n]; return c; }
const a = leaveCoat('red'), b = leaveCoat('blue');
collect(a);          // 'red'
collect(a);          // null: already gone, and it says so
leaveCoat('green');  // 3, never 1 again`,
contract:`<ul><li><code>pressed(now, before)</code> returns an object holding true for each key that has just gone down.</li><li><code>makeWorld()</code> returns <code>{things: [], next: 1}</code>.</li><li><code>add(world, thing)</code> gives the thing an <code>id</code>, stores it and returns the id. <code>find(world, id)</code> returns it or <code>null</code>. <code>remove(world, id)</code>.</li><li><code>tick(world, dt)</code> calls <code>thing.update(thing, world, dt)</code> for each thing that has one, following the copy rule.</li><li><code>nextLine(script, at, choice)</code> returns the name of the next stop, or <code>null</code> if there is no such choice.</li><li><code>freeze(world)</code> returns a string. <code>thaw(text, kinds)</code> returns the world, with <code>update</code> taken from <code>kinds[kind].update</code>.</li></ul>`,
stub:`function pressed(now, before) {
  return now;
}

function makeWorld() {
  return { things: [], next: 1 };
}

function add(world, thing) {
  return 0;
}

function find(world, id) {
  return null;
}

function remove(world, id) {

}

function tick(world, dt) {

}

function nextLine(script, at, choice) {
  return null;
}

function freeze(world) {
  return '';
}

function thaw(text, kinds) {
  return makeWorld();
}
`,
trace:[['Three things are added and the second is removed. The next id given out is',()=>{const w=makeWorld();add(w,{});const b=add(w,{});add(w,{});remove(w,b);return add(w,{})}],['Use is held for 60 frames. How many times does pressed report it?',()=>{let b={},n=0;for(let i=0;i<60;i++){const k={use:true};if(pressed(k,b).use)n++;b=k}return n}],['5 things at the start of a tick. The first adds 2 and removes 1 that hasn’t moved yet. How many updates run?',()=>4]],
tests:[['Only fresh presses count',()=>{const p=pressed({use:true,left:true,right:false},{left:true,right:true});return p.use===true&&!p.left&&!p.right&&!pressed({},{}).use}],
['Ids are never reused, and a missing thing is null',()=>{const w=makeWorld(),a=add(w,{kind:'lamp'}),b=add(w,{kind:'cat'});remove(w,b);const c=add(w,{kind:'door'});return a!==b&&c!==b&&c!==a&&find(w,b)===null&&find(w,c).kind==='door'&&find(w,a).id===a}],
['Everyone is updated once, with the right time',()=>{const w=makeWorld();for(let i=0;i<4;i++)add(w,{n:0,update(s,W,dt){if(W===w)s.n+=dt}});add(w,{n:5});tick(w,.5);return w.things.every((t,i)=>t.n===(i<4?.5:5))}],
['Removing someone mid-tick skips them and nobody else',()=>{const w=makeWorld(),log=[];const ids=[];for(let i=0;i<5;i++)ids.push(add(w,{i,update(s,W){log.push(s.i);if(s.i===1){remove(W,ids[0]);remove(W,ids[2])}}}));tick(w,1);return _same(log,[0,1,3,4])&&w.things.length===3}],
['Newcomers wait for the next tick',()=>{const w=makeWorld();let n=0;const moth={update(s,W){n++;if(n<50)add(W,{...moth})}};add(w,{...moth});tick(w,1);if(n!==1)return false;tick(w,1);return n===3}],
['Conversation follows the map',()=>{const s={a:{say:'',choices:[['x','b'],['y','c']]},b:{say:'',choices:[]},c:{say:'',choices:[['z','a']]}};return nextLine(s,'a',1)==='c'&&nextLine(s,'c',0)==='a'&&nextLine(s,'b',0)===null&&nextLine(s,'a',7)===null}],
['A saved world comes back alive, with its ids',()=>{const K={cat:{update(s,W,dt){s.x+=dt}}},w=makeWorld();add(w,{kind:'cat',x:1,pos:[1,2,3],update:K.cat.update});const gone=add(w,{kind:'lamp'});remove(w,gone);const t=freeze(w);if(typeof t!=='string')return false;const v=thaw(t,K);tick(v,2);const n=add(v,{kind:'lamp'});return v.things[0].x===3&&_same(v.things[0].pos,[1,2,3])&&w.things[0].x===1&&n!==gone&&n!==v.things[0].id}]],
clues:['Who was in the room when the tick began? Where do you keep that answer?','Before you update someone, how can you check they’re still here?','What does JSON.stringify do with a function? Try it on paper, then in the console.'],
ask:['Why is an id safer than holding the thing itself?','What breaks, and how long after, if you forget to save the next id?','Draw the state machine of a train door. Which state did you forget?'],
reads:[['s','9.5.4.1'],['s','16.2.1'],['s','16.5.3'],['s','16.6.1'],['s','16.4.5'],['s','16.8']]},

{id:20,t:'Performance',story:'A full scene (posters, people, fog, many boxes and lights) has to render at an interactive frame rate on a phone. This case measures where the time goes and removes work: caching, early-outs and frame budgets.',
q:'Where does the time go, and what can I stop doing?',
body:`<h3>20.1 Profiling</h3><p>You will guess wrong. Everyone does. At 30 frames a second you have 33 ms for everything. At 60 you have 16.7.</p><p>An average hides the trouble. Nineteen frames of 10 ms and one of 200 average 19.5, and it feels broken. Look at the <b>worst</b> frame, and at the <b>95th percentile</b>: sort the times, and take the one that 95% are at or below.</p>
<h3>20.2 Caching</h3><p>The cheapest work is work you skip. If the camera, the screen and the moving boxes are the same as last frame, the store is still good. Build a key from everything the answer depends on. Same key, same answer.</p><p><b>Trap.</b> Leave something out of the key, such as the train, and it will freeze on the platform until you turn your head.</p>
<h3>20.3 Amortisation across frames</h3><p>Soft shadows and bounce light change slowly. Refresh a quarter of the cells each frame and nobody will notice. Choose every fourth cell, not the top quarter of the screen, or you’ll see a line sweep down.</p>
<h3>20.4 Dynamic quality scaling</h3><p>Work grows with the square of the width: half the columns, a quarter of the letters. So if a frame took four times too long, halve the columns.</p>${eq('new columns = columns × √(budget / time)')}<p>Go up again slowly, and only with plenty of room to spare. If both rules use the same line, the picture flickers between two sizes. The space between them is called <b>hysteresis</b>. A thermostat has it too.</p>
<h3>20.5 Common hot spots</h3><ol><li><b>Small lists.</b> <code>[x, y, z]</code> made a million times a second must be cleaned up, and the cleaning stutters. In the hottest loop, use plain numbers.</li><li><b>Boxes far away.</b> Use your chunks from case 18.</li><li><b>Lamps far away.</b> Past four times its reach, a lamp gives under 6%.</li><li><b>Choosing letters.</b> Remember answers you’ve already worked out.</li></ol>
<h3>20.6 Replacing the TRIPLE BLACK engine</h3><p>The workshop gives you one file for this. It wraps your <code>frame</code> so your site can’t tell the difference. Clicking, name tags, dialogue and trains keep working, because they still use the old class underneath.</p><ol><li>Make a branch.</li><li>In the workshop, press <b>Copy TRIPLE BLACK engine</b>. Save it as <code>js/tb/hall-engine.mjs</code>.</li><li>In <code>js/tb/app.mjs</code>, change line 8 to import <code>Engine</code> from <code>'./hall-engine.mjs'</code>.</li><li>Open every platform. To go back, change that line back.</li></ol>
<h3>20.7 What went wrong in my own attempt</h3><p>I ran this swap on a copy of your site with a private version of these cases. Clicking, tags, dialogue and trains all survived. My first picture was grey soup. Three things fixed it:</p><ul><li><b>Give black back.</b> Gamma lifts the dark end, so every dark cell got a letter and nothing stood out. After encoding, choose a black point and a white point and stretch between them:</li></ul>${eq('out = max(0, (v − black) / (white − black))')}<p>I used 0.3 and 0.92. Empty cells are what make the others visible.</p><ul><li><b>Less haze than you think.</b> A station has many lamps, and each one adds to every ray. I cut mine to a fifth.</li><li><b>Fewer samples when letters are tiny.</b> Your site draws letters a few pixels wide. At that size nobody sees their shape, so one sample is enough. Save the six for big letters.</li></ul><p><b>The honest cost.</b> With letters only, your photographs lose fine detail. The eye mural at Central reads well as coloured blocks and poorly as letters at the same size. Try smaller letters for murals, redraw them with strong simple shapes, or keep dim blocks behind those walls only. That’s a design decision, and it’s yours.</p>
<h3>20.8 Inputs to the frame function</h3><p>In the workshop, <code>s.station</code> is a practice platform in the same format as the real ones. On the site it’s the real one.</p><ul><li><code>boxes</code>: each has <code>min</code>, <code>max</code> and <code>mat</code>. Moving ones change every frame and have <code>dyn</code>.</li><li><code>mat</code>: <code>c</code> is the colour. <code>tex</code> names a picture. <code>face</code> is the only side that shows it, such as <code>'+x'</code>, and the box’s <code>side</code> is the material for the rest. <code>rep</code> is copies across and down. <code>sub</code> is the part of the picture to use: left, top, width, height. <code>tint</code> multiplies it. <code>glow</code> or <code>emit</code> means it makes its own light. <code>wet</code> is how much it reflects. <code>proc</code> names a pattern, such as <code>'tile'</code>.</li><li><code>lights</code>: <code>x, y, z</code>, colour <code>c</code>, power <code>i</code>, reach <code>r</code>.</li><li><code>people</code>: exactly the cards <code>hitSprite</code> takes, with a <code>mat</code>.</li><li><code>textures</code>: a Map from name to the texture <code>sample</code> takes.</li><li><code>amb</code>, <code>fog</code> (a colour) and <code>fogK</code>.</li><li><code>cam</code>: <code>{pos, yaw, pitch, zoom}</code>. If <code>driven</code> is true, the site is steering, so use it as it is.</li></ul>`,
ex:`// A different problem: the café queue, on average and at its worst.
const waits = [2, 2, 3, 2, 2, 3, 2, 2, 3, 29];
waits.reduce((a, b) => a + b) / waits.length;    // 5 minutes: sounds fine
Math.max(...waits);                              // 29: that person won't return

// Remember the last answer:
let lastOrder = null, lastDrink = null, made = 0;
function brew(order) {
  if (order !== lastOrder) { made++; lastDrink = 'a hot ' + order; lastOrder = order; }
  return lastDrink;
}
brew('tea'); brew('tea'); brew('tea'); made;     // 1`,
contract:`<ul><li><code>frameStats(times)</code> returns <code>{average, worst, p95}</code>. For p95, sort the times and take position <code>ceil(0.95 × count)</code>, counting from 1. Leave the list as you found it.</li><li><code>remember(make)</code> returns a function <code>(key, ...args)</code>. It calls <code>make(...args)</code> only when the key differs from last time. Otherwise it returns the last answer.</li><li><code>share(total, frame, parts)</code> returns the list of cells to refresh this frame: every <code>parts</code>-th cell, starting at a different one each frame, so that <code>parts</code> frames cover everything once.</li><li><code>chooseColumns(cols, ms, budget)</code>: over budget, use the square-root rule, rounded down to an even number and never under 40. Under 60% of budget, add 8, up to 160. Otherwise, no change.</li></ul>`,
stub:`function frameStats(times) {
  return { average: 0, worst: 0, p95: 0 };
}

function remember(make) {
  return (key, ...args) => make(...args);
}

function share(total, frame, parts) {
  return [];
}

function chooseColumns(cols, ms, budget) {
  return cols;
}
`,
trace:[['Times 10, 10, 10, 50. The average =',()=>frameStats([10,10,10,50]).average],['Same four times. p95 =',()=>frameStats([10,10,10,50]).p95],['80 columns took 64 ms. The budget is 16. New columns =',()=>chooseColumns(80,64,16)],['10 cells in 4 parts. How many does frame 1 refresh?',()=>share(10,1,4).length]],
tests:[['Average, worst and 95th percentile',()=>{const t=Array.from({length:20},(_,i)=>20-i),c=[...t],f=frameStats(t);return _near(f.average,10.5)&&f.worst===20&&f.p95===19&&_same(t,c)}],
['Sorting is by number, not by text',()=>frameStats([9,10,100,8]).worst===100&&frameStats([100,9,10]).p95===100],
['Same key, no work. New key, new work',()=>{let n=0;const f=remember((a,b)=>{n++;return a+b});return f('k',1,2)===3&&f('k',9,9)===3&&n===1&&f('j',4,4)===8&&n===2&&f('k',1,1)===2&&n===3}],
['An answer of nothing is still an answer',()=>{let n=0;const f=remember(()=>{n++});f('a');f('a');return n===1}],
['The parts cover every cell exactly once',()=>{for(const[t,p]of[[10,4],[64,8],[7,3],[5,1]]){const a=[];for(let f=7;f<7+p;f++)a.push(...share(t,f,p));a.sort((x,y)=>x-y);if(!_same(a,Array.from({length:t},(_,i)=>i)))return false}return true}],
['Too slow shrinks by the square root, with a floor',()=>chooseColumns(80,64,16)===40&&chooseColumns(120,40,33)===108&&chooseColumns(60,900,16)===40],
['Plenty of room grows gently, and the middle holds still',()=>chooseColumns(80,10,33)===88&&chooseColumns(80,25,33)===80&&chooseColumns(160,2,33)===160&&chooseColumns(156,2,33)===160]],
clues:['JavaScript’s sort has a surprise with numbers. What does [9, 10, 8].sort() give?','For remember, how do you tell “no answer yet” from “the answer was undefined”?','For share, write out the cells for frames 0, 1, 2 and 3 with 4 parts. What’s the first cell each time?'],
ask:['What belongs in the key for your station’s store? List everything.','Why must growing and shrinking use different limits?','Which single change saved you the most time on your phone? Give the numbers.'],
reads:[['s','10.8'],['s','8.5.2.4'],['s','11.2.7.1'],['s','13.3.6.1']]}
]})());
