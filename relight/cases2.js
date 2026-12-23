// Cases 15 to 20: from a lit room to TRIPLE BLACK and a game engine.
window.CASES.push(...(()=>{
const eq=(...a)=>`<div class="scroll eq">${a.map(x=>`<span>${x}</span>`).join('')}</div>`;
return [
{id:15,t:'Texture mapping',story:`A poster is a picture on a wall. When a ray hits the wall, the engine needs the matching place in the picture, called (u, v), and a colour read from there without blocks or sparkle. This follows Eberly’s section 2.6.3, pages 99 to 116.`,
q:`Which place of the poster belongs to this place on the wall?`,
body:`<h3>15.1 Two numbers for a place in a picture</h3><p>u runs from 0 to 1 across the picture and v from 0 to 1 down it. The size in pixels doesn’t enter, so a sharper copy can replace the picture without a change to the wall.</p>
<p>On a wall from z = 2 to z = 6, hit at z = 3: u = (3 − 2)/(6 − 2) = 0.25. For v the wall’s top is 0, while height grows upwards, so v = 1 − (y − min)/(max − min).</p>
<h3>15.2 Which way is right?</h3><p>Face two opposite walls of a room in turn. Along one, x grows to your right, along the other to your left. If u = x on both, one poster is a mirror image.</p>
<p>u has to grow towards the <i>viewer’s</i> right. The viewer looks along −N, so by case 3 their right is up × (−N) = (−N<sub>z</sub>, 0, N<sub>x</sub>). For a wall whose normal is −z, that is +x. The other three:</p>
<div class="scroll"><table class="tb"><thead><tr><th>Normal</th><th>Viewer’s right</th><th>u</th></tr></thead><tbody><tr><td>−z</td><td>+x</td><td>as measured</td></tr><tr><td>+z</td><td>−x</td><td>1 − measured</td></tr><tr><td>+x</td><td>+z</td><td>as measured</td></tr><tr><td>−x</td><td>−z</td><td>1 − measured</td></tr></tbody></table></div>
<p>Floors have no top, so here u follows x and v follows z.</p>
<h3>15.3 Reading between the texels</h3><p>A picture w texels wide has their centres at (i + ½)/w, as in case 1. To find the place among the centres, invert: i = uw − ½ (Eberly’s equation 2.94, p. 104). Let i₀ be the whole part, rounded down, and f the rest.</p>
<div class="scroll eq"><span>colour = (1 − f) × texel(i₀) + f × texel(i₀ + 1)</span></div>
<p>In two dimensions, do that along the upper pair and the lower pair, then between the two results: <b>bilinear filtering</b>, a weighted average of four, whose weights add up to 1.</p>
<p>Two texels, black and white. At u = 0.5: i = 0.5, f = 0.5, grey. At u = 0.25: i = 0, black. At u = 0.1, i = −0.3, so i₀ = −1, which doesn’t exist. Use the edge texel, as Eberly’s clamp-to-edge mode does (2.92). Rounding <i>towards zero</i> gives 0 there and a wrong f. Round down.</p>
<h3>15.4 Repeating</h3><p>For n copies, multiply u by n and keep the part after the point: u − floor(u). For −0.25 that is 0.75. The remainder operator in JavaScript and C gives −0.25, which reads outside the picture. Eberly calls this repeat mode, and shows it beside clamping and mirroring on p. 100.</p>
<h3>15.5 Patterns without a picture</h3><p>A tiled wall can be computed. Divide x and y by the size of a tile. The whole parts say which tile, and the rest says where in it. If the rest is smaller than the gap, it is grout. Shift every second row by half a tile. It takes no memory and stays sharp at any distance near you. Far away it sparkles like any other fine pattern.</p>
<h3>15.6 When the picture is too fine</h3><p>Far off, one cell covers 50 texels, and four of them decide its colour. A small movement picks another four, so the wall glitters. The right colour is the average of all 50.</p>
<p>Compute the averages in advance: copies at half the size, a quarter, and so on, down to one texel. These are <b>mipmaps</b>. Together they add ¼ + 1/16 + … = 1/3 to the memory. Read from the copy in which one cell covers about one texel: level log₂ of the number of texels across the cell. For 50 that is 5.6. Eberly computes the number from how fast (u, v) changes across the screen (2.105, p. 114).</p>`,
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
clues:[`Draw each of the four walls from above, and yourself in front of it. Does x or z grow towards your right hand?`,`Begin with one row: two texels and a fraction. Then use the same function for the upper row, the lower row and between them.`,`If the picture is shifted by half a texel, compare your formula with the place of a texel’s centre.`],
ask:[`A pillar has a picture on each side. Which of the four are mirrored if you never turn u round?`,`<code>cellToScreen</code> adds a half, and <code>sample</code> subtracts one. Show that both express the same rule.`,`On which surface of a platform does a missing mipmap show first? Estimate the number of texels in a cell there.`],
reads:[['p',99],['p',104],['p',108],['p',171],['s','11.1.2.5']],
show:()=>{const w=32,h=32,d=[];for(let y=0;y<h;y++)for(let x=0;x<w;x++){const r=Math.hypot(x-15.5,y-13),v=r<9?255:y>22?((x+y)%6<3?200:60):40+y*3;d.push(v,v*.6,v*.3,255)}const T={w,h,d},C=64,R=26,c=[];let s='';_each(C,R,(x,y)=>{const on=Math.abs(x)<.62&&Math.abs(y)<.7;let q;if(on)q=sample(T,(x+.62)/1.24,(.7-y)/1.4);else{const t=tiles(x+9,y+9,.34,.2,.03)?.34:.1;q=[t*.8,t,t*.9]}const m=Math.max(...q);s+=RAMP[Math.max(0,Math.min(9,Math.round(m*9)))];c.push(...q.map(v=>v/m*(.5+.5*m)))});return{cols:C,rows:R,chars:s,colors:c}}},

{id:16,t:'Billboards',story:`The shadow people of TRIPLE BLACK are flat pictures that turn to face you. This case builds one: a rectangle that turns about a vertical axis, with parts that let the ray through. Eberly calls such rectangles billboards (section 7.1, p. 379), and Gregory treats animation from cels in 12.1.1.`,
q:`How can a flat picture look right from every side?`,
body:`<h3>16.1 Turning to face the eye</h3><p>The rectangle stands at C. Its normal points to the eye, ignoring height:</p>
<div class="scroll eq"><span>N = unit(eyeₓ − Cₓ, 0, eye<sub>z</sub> − C<sub>z</sub>)</span></div>
<p>It turns about the vertical only. If it also tipped back when you look down from a stair, figures would seem to fall over. By case 15, the viewer’s right is (−N<sub>z</sub>, 0, N<sub>x</sub>). Check: with the eye at z = −5 looking ahead and the card at 0, N = (0, 0, −1), and right = (1, 0, 0).</p>
<p>If the eye is directly above the card, the horizontal part is zero and has no direction. Keep any fixed one.</p>
<h3>16.2 A ray and a plane</h3><p>Points X of the plane satisfy (X − C) · N = 0. Put in X = O + tD:</p>
<div class="scroll eq"><span>t = ((C − O) · N) / (D · N)</span></div>
<p>If D · N = 0 the ray runs along the plane, and there is no answer. If t ≤ 0 the plane is behind. Otherwise let Q = O + tD − C. Then u = Q · right / width + ½, and v = 1 − Q<sub>y</sub>/height, since C is where the feet stand. Outside 0 to 1 the ray misses.</p>
<h3>16.3 Holes in the card</h3><p>A person isn’t a rectangle. Keep a mask with the picture, from 0 to 255, and count 128 and more as solid. If the ray lands where the mask is empty, <i>it hasn’t hit</i>: it goes on, and something farther away may be visible.</p>
<p>So the test belongs inside the function that looks for the nearest hit. If you choose the nearest card first and look at its mask afterwards, a person standing behind it disappears wherever the rectangle covers them. Eberly describes the same test for triangles as alpha testing (p. 122).</p>
<h3>16.4 Moving pictures</h3><p>A walk is a few pictures shown in turn. Choose by the clock:</p>
<div class="scroll eq"><span>picture = floor(time × pictures per second) mod count</span></div>
<p>and not by adding 1 in each frame, or the walk speeds up on a faster machine (case 13). Better for a walk is distance: picture = floor(distance / length of a step). The feet then match the ground at every speed, and stop when the person stops.</p>
<h3>16.5 Signs from the font</h3><p>Case 2 already has the ink of every character as a small picture. Copy them side by side into one image, white on black, and it is a texture for case 15. If each is 8 wide, column c of character k goes to column 8k + c. A sign gives its own light, so its colour skips case 6.</p>
<h3>16.6 Where it stops working</h3><p>From above, a card that stays upright shows its top edge. Close up, both of your eyes would see the same flat picture. When two cards cross, they cut each other in a line. A body with volume needs a mesh, a skeleton and weights: cases 24 to 26.</p>`,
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
clues:[`Draw the card, the eye and the line between them from above. Which end of it does the normal point to?`,`Ignore the mask at first. Is the middle of the card hit at the right distance?`,`Column x of the sign: which letter is it in, and which column of that letter is it?`],
ask:[`What would you see from a balcony if the card also turned upwards towards you?`,`Two people stand one behind the other. What goes wrong if you find the nearest card first and look at its mask afterwards?`,`For which movements would you choose the picture by distance, and for which by time?`],
reads:[['p',378],['s','12.1.1'],['s','12.4.1']],
show:()=>{const w=20,h=40,a=[];for(let y=0;y<h;y++)for(let x=0;x<w;x++){const u=x-9.5,head=Math.hypot(u,y-5)<4.5,body=y>=10&&y<26&&Math.abs(u)<4+y*.1,legs=y>=26&&Math.abs(Math.abs(u)-2.6-(y-26)*.12)<1.8;a.push(head||body||legs?255:0)}const sp={w,h,a},S=[{x:-1.5,y:0,z:4.5,w:.9,h:1.8,spr:sp},{x:.2,y:0,z:6.5,w:.9,h:1.8,spr:sp},{x:1.5,y:0,z:3.8,w:.9,h:1.8,spr:sp}],T=signText('MIND THE GAP',G),C=72,R=28;let s='';const c=[];_each(C,R,(x,y)=>{const l=Math.hypot(x*.62,y*.62,1),d=[x*.62/l,y*.62/l,1/l],o=[0,1.35,0];let b=1e9,v=[.1,.12,.12],g=0;for(const q of S){const k=hitSprite(o,d,q);if(k&&k.t<b){b=k.t;g=1;const e=3/q.z;v=[.95*e,.6*e,.3*e]}}if(!g){const t=7/d[2],X=d[0]*t,Y=1.35+d[1]*t;if(X>-3&&X<3&&Y>2.7&&Y<3.7){const tx=Math.floor((X+3)/6*T.w),ty=Math.floor((3.7-Y)*T.h),q=T.d[(ty*T.w+tx)*4]/255;v=[.1+q*.9,.06+q*.7,.03+q*.2]}else if(Y<0){v=[.16,.17,.16]}}const m=Math.min(1,Math.max(...v));s+=RAMP[Math.round(m*9)];c.push(...v.map(q=>Math.min(1,q/m*(.4+.6*m))))});return{cols:C,rows:R,chars:s,colors:c}}},

{id:17,t:'Fog',story:`Air absorbs some of the light from a surface and adds light of its own. This case derives fog from the share lost in each metre, computes the glow in the air around a lamp by an exact integral, and adds the glow that very bright things have in an eye or a lens. Eberly’s fog is in 2.6.5 (p. 123), and Gregory’s bloom in 11.3.2.`,
q:`What happens to light on its way through dusty air?`,
body:`<h3>17.1 Fog</h3><p>Suppose each metre lets through a share p of the light. After d metres p<sup>d</sup> is left. Write p = e<sup>−k</sup>:</p>
<div class="scroll eq"><span>left = e<sup>−kd</sup>,   fog = 1 − e<sup>−kd</sup></span></div>
<div class="scroll eq"><span>colour = surface × (1 − fog) + fog colour × fog</span></div>
<p>With k = 0.1 at 10 m, fog = 0.632. To choose k, decide where half is lost: k = ln 2 / distance, so for 20 m, 0.035. An infinite distance gives fog 1, which is right for cells that hit nothing.</p>
<p>Eberly lists fog by depth and fog by distance. By <i>depth</i>, a post near the edge of the view clears and thickens as you turn your head, because its depth changes and its distance doesn’t. Case 5 stores the distance along the ray, which is the right one.</p>
<h3>17.2 The air around a lamp</h3><p>Air at a distance r from a lamp receives light in proportion to 1/r² and scatters some of it to you. Add that up along the ray.</p>
<p>Let s be the place on the ray nearest to the lamp and h the distance there. By Pythagoras, r² = h² + (t − s)². The derivative of atan(x/h)/h is 1/(h² + x²), so</p>
<div class="scroll eq"><span>∫₀<sup>D</sup> dt / (h² + (t − s)²) = (atan((D − s)/h) + atan(s/h)) / h</span></div>
<p>s = (lamp − O) · D is a dot product, and h² = |lamp − O|² − s². D is the distance to the surface, so a pillar in front of the lamp ends the integral early, and the glow is cut off along its edge.</p>
<p>As h → 0 the ray goes through the lamp and the integral has no limit. Keep h at 0.05 or more. <i>Check it</i> by adding up 1,000 short pieces. For D = 10, s = 5, h = 1 both give 2 × atan(5) = 2.747.</p>
<p>This treats the air as lit wherever the lamp could reach. It doesn’t ask whether a wall shades that air, so it leaks around corners.</p>
<h3>17.3 Glow</h3><p>An eye and a lens spread a little of any very bright light. Gregory calls the effect bloom:</p>
<ol><li>Take what is above a threshold.</li><li>Blur it.</li><li>Add it to the picture, before tone mapping.</li></ol>
<p>The blur here is the average over a square of (2r + 1)² cells. At the border fewer cells exist, so divide by the number actually used, or the edges go dark.</p>
<p><i>Doing it faster.</i> The average over a square is the average of its rows’ averages. So blur along the rows, then blur that along the columns. For r = 4 that is 9 + 9 = 18 reads instead of 81. At the border it is still right, because each row of the square has the same number of cells on the screen.</p>
<h3>17.4 Light where there was nothing</h3><p>The blur puts small values into cells that were empty. With case 11’s division they get a faint character, a dot or a comma, in the lamp’s colour. So a ring of small marks appears round each lamp without a rule for it.</p>
<p><i>Fog is mixed and glow is added.</i> Fog replaces light that was lost, so its shares must add up to 1. Glow is a small part of light that came from elsewhere.</p>`,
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
clues:[`How far along the ray is the point nearest to the lamp? One product of case 3 gives it.`,`The distance to the lamp and s are two sides of a right triangle. Which one is missing?`,`Write the slow version with four loops. When it passes, divide it into two passes and compare.`],
ask:[`Fog replaces light and glow adds light. What would be wrong with adding fog?`,`A pillar hides the lamp, and the glow in front of the pillar is still there. Which part of the integral is that?`,`Compare glow before and after tone mapping for a lamp of brightness 9. Which one is brighter at the edges?`],
reads:[['p',123],['s','11.3.2'],['s','14.1.3.2']],
show:()=>{const C=72,R=28,n=C*R,a=new Float32Array(n*3),L=[[-1.6,2.2,5,[1,.75,.4]],[1.5,2.2,9,[.5,.9,.8]]];_each(C,R,(x,y,k)=>{const l=Math.hypot(x*.6,y*.6,1),d=[x*.6/l,y*.6/l,1/l],o=[0,1.3,0];let D=20;if(d[1]<-.001)D=Math.min(D,-1.3/d[1]);if(d[1]>.001)D=Math.min(D,1.9/d[1]);const px=d[0]*6/d[2],pil=Math.abs(px-.55)<.35;if(pil)D=Math.min(D,6/d[2]);let v=pil?[.1,.1,.11]:[.2,.2,.19];v=mixColor(v,[.03,.04,.05],fog(D,.16));for(const q of L){const h=haze(o,d,D,q);for(let i=0;i<3;i++)v[i]+=q[3][i]*h*.07}for(let i=0;i<3;i++)a[k*3+i]=v[i]});const b=blur(bright(a,.7),C,R,3);for(let i=0;i<a.length;i++)a[i]+=b[i]*1.4;return _lit(C,R,a)}},

{id:18,t:'Scenes as data',story:`TRIPLE BLACK’s places are lists of boxes. Writing each box by hand takes long and breaks easily. This case reads a place from a map made of characters, builds the boxes, and arranges them so that a ray tests only those nearby. Gregory describes the data side in 15.3 and 16.4. The box test is Eberly’s, from pages 686 to 693, and G1’s.`,
q:`How do you describe a place once, so that the program builds it?`,
body:`<h3>18.1 A map as text</h3><pre>#########
#...T...#
#.#####.#
#@......#
#########</pre>
<p><code>#</code> is wall, <code>.</code> is floor, and any other character marks a thing: <code>@</code> is you, <code>T</code> a terminal. Changing the text changes the place, with no program touched. Gregory calls an engine that works this way <b>data-driven</b>. It also moves errors to one place: check the map when it is read, for rows of unequal length, for two <code>@</code>, for a gap in the outer wall.</p>
<h3>18.2 From characters to metres</h3><p>Column c covers x from c × size to (c + 1) × size. Rows go down the page and z goes forward, so the top row is the farthest. With R rows, row r begins at z = (R − 1 − r) × size. For the map above, R = 5, and <code>@</code> in row 3 stands at z from 1 to 2 for size 1, with its middle at 1.5.</p>
<p>It is case 1’s flip again. Forget it, and the place is a mirror image: every left turn becomes a right turn.</p>
<h3>18.3 Fewer boxes</h3><p>The top row could be nine boxes or one. A ray tests them all, so join walls that touch within a row. The map has 9 + 2 + 7 + 2 + 9 = 29 wall characters. Joined, they are 1 + 2 + 3 + 2 + 1 = 9 boxes.</p>
<p>Joining also removes the seams. Two boxes that share a side have two faces inside the wall, and rounding can let a ray through between them.</p>
<h3>18.4 The box test</h3><p>G1 derives it: for each axis the interval in which the ray is inside, then the <i>latest</i> entry and the <i>earliest</i> exit. If the entry comes before the exit and isn’t negative, the ray hits at the entry, on the face of the axis that gave it. The normal points against the direction along that axis.</p>
<p><i>Example.</i> From the origin along (0.6, 0, 0.8), box from (3, −1, 3) to (5, 1, 9). x: 5 to 8.33. z: 3.75 to 11.25. y: always inside. Latest entry 5, earliest exit 8.33: a hit at t = 5 with normal (−1, 0, 0).</p>
<p>Division by zero gives ±∞, which is right. 0/0 isn’t a number, and appears only when the origin lies exactly on a face and the ray runs along it. Replace a zero component by a tiny value.</p>
<h3>18.5 Testing only what is near</h3><p>A platform is long and narrow. Divide it along z into sections, and for each list the boxes that touch it. A ray that ends after 12 m crosses only a few sections. A box such as the floor is listed in every section that it touches, so remember which boxes a ray has tested, or test the floor several times.</p>
<p>Choose the size of a section by counting. With 200 boxes spread over 100 m and sections of 10 m, each holds 20 and a few long ones, and a 12 m ray looks at two sections: about 45 tests instead of 200. Much smaller sections cost more in lists than they save.</p>
<h3>18.6 Starting and stopping gently</h3><p>A train that starts at full speed looks wrong. Send the time x, from 0 to 1, through</p>
<div class="scroll eq"><span>s = x²(3 − 2x)</span></div>
<p><i>Where it comes from.</i> The simplest curve with four conditions, s(0) = 0, s(1) = 1 and speed 0 at both ends, is a cubic. s = ax³ + bx² meets the two at 0. The others give a + b = 1 and 3a + 2b = 0, so a = −2 and b = 3. At x = ¼, s = 0.156. The speed is greatest in the middle: 1.5 times the average.</p>
<h3>18.7 From place to place</h3><p>Each room has its own map. A door is a thing with a destination: a room and a spot in it. Load the new room while nothing can be seen, or during a ride. Gregory describes such an <b>air lock</b> in chapter 16. If the destination is named and not numbered, a missing room can be reported when the map is read, not when somebody opens the door.</p>`,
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
clues:[`One axis on paper: a wall from 3 to 5, and you at 0. At which t do you enter, and at which do you leave?`,`The latest entry gives the distance. Remember which axis it came from.`,`A run of walls can end at another character. Where else can it end?`],
ask:[`Draw a ray in two dimensions that is inside each pair of lines at some time but never inside both. What do the latest entry and the earliest exit say?`,`Walls could also be joined across rows. How many boxes would the map in this case need then?`,`A train moves from one section into the next. What has to change in the lists, and when?`],
reads:[['p',686],['p',693],['s','13.3.6.2'],['s','15.3'],['s','16.4.2']],
show:()=>{const M=['###########','#....#....#','#.##.#.##.#','#.#.....#.#','#...###...#','#.#.....#.#','#####.#####','    #.#    ','    #.#    '],w=readMap(M,1.5,2.2);return _art(72,28,(x,y)=>{const l=Math.hypot(x*.7,y*.7,1),d=[x*.7/l,y*.7/l,1/l],o=[5.5*1.5,1.2,.3],h=hitWorld(o,d,w.boxes);let t=h?h.t:1e9,v=h?(h.n[0]?.95:.62):0;if(d[1]<-.001&&-1.2/d[1]<t){t=-1.2/d[1];v=.3}if(d[1]>.001&&1/d[1]<t){t=1/d[1];v=.16}return v*Math.exp(-t*.11)})},showNote:'A room you can read in the page source as nine lines of text, seen from its doorway.'},

{id:19,t:'Entities and state',story:`The people of TRIPLE BLACK talk, remember and change. This case keeps a list of things with ids that stay valid, updates them safely, runs conversations from data, and saves all of it. It follows Gregory’s chapter 16, sections 16.2, 16.5, 16.6 and 16.8.`,
q:`How does a world know who is in it, and what has changed?`,
body:`<h3>19.1 Things and their ids</h3><p>To the engine a lamp, a guard and a ticket are alike: an <b>id</b>, a <b>kind</b>, some data, and perhaps a function <code>update</code> that runs every step.</p>
<p>Why refer to a thing by its id? Suppose the guard remembers <i>the object</i> he is following, and it is removed. His reference still works: the object exists in memory for as long as he holds it, and he follows a ghost. An id has to be looked up each time, and the answer may be "no such thing". Gregory’s name for this is a <b>handle</b> (16.5).</p>
<p>Give out ids in increasing order and never use one twice. Otherwise the guard’s number 7 may come to mean somebody else. H1 and X1 reuse slots and add a generation number for the same reason.</p>
<h3>19.2 Changing the list while going through it</h3><p>A guard’s update removes the ticket beside him. In a plain loop over the list, everything after the ticket moves up one place, and the next thing is skipped. P1 has the same bug with a Python list. Or a lamp’s update adds a moth, which is updated in the same pass and adds another, without end.</p>
<p>The rule: at the start of a step, copy the list. Go through the copy, skip whatever has been removed meanwhile, and leave newcomers for the next step. Then a step’s work is fixed before it begins.</p>
<p>There is a finer question. Does a guard updated <i>after</i> the train see the train’s new position or its old one? Here, the new one. So the order matters, and Gregory (16.6.3) discusses systems that update in groups to control it. Keep the order fixed, or G5’s replays won’t repeat.</p>
<h3>19.3 A press is a change</h3><p>The keyboard tells you what is down <i>now</i>. For walking, that is right. A door that opens while E is down opens and closes 60 times a second. A <b>press</b> is: down now, and not down in the last frame. Keep the last frame’s keys, compare, and then store the present ones. If you store them first, nothing is ever pressed.</p>
<h3>19.4 A conversation is a graph</h3><pre>{ hello: { say: 'You came down.', choices: [['Who are you?', 'who'], ['Leave', 'end']] },
  who:   { say: 'I keep the Lamp.', choices: [['Leave', 'end']] },
  end:   { say: 'Mind the gap.', choices: [] } }</pre>
<p>Each stop has a line and some choices, and each choice names the next stop. It is F4’s directed graph, so its questions have answers. Does every named stop exist? Can every stop be reached from the first, by a search? Can every stop reach one without choices, by a search backwards? Run those checks when the file is loaded, and no player will be caught in a conversation.</p>
<p>Doors and guards have the same form: P4’s state machine.</p>
<h3>19.5 Saving</h3><p>JSON stores numbers, text, lists and plain objects. A function is <i>left out without an error</i>. So save each thing’s data and its kind. When loading, look the kind up and give the function back.</p>
<p>Save the counter for ids too. Without it, the first thing created after loading gets number 1 again, which somebody already has, and the error shows only when both are looked up.</p>
<p>Put a version number in the file from the first day. Loading then begins with: which version is this, and how do I bring it up to date?</p>
<h3>19.6 Events</h3><p>When the train arrives, the sign, the crowd and the sound all have to know. If the train calls each of them, it depends on all three. Let it announce <code>arrived</code>, and let others ask to be told: a list of functions for each name. The train then has no knowledge of them. Gregory covers the choice between calling them at once and collecting events for the end of the step (16.8). At once is simpler, and lets an event cause another in the middle of an update.</p>`,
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
clues:[`Who was there when the step began? Where is that list while others are added?`,`Somebody on the list may have been removed by somebody before them. How do you find out?`,`What does <code>JSON.stringify</code> make of an object that contains a function? Try it.`],
ask:[`A guard follows somebody who has been removed. What happens with a reference, and what with an id?`,`You forget to save the counter for ids. Write down the steps after which two things have the same one.`,`Draw the states of a train’s door. What happens if somebody presses the button while it is closing?`],
reads:[['s','9.5.4.1'],['s','16.2.1'],['s','16.5.3'],['s','16.6.1'],['s','16.4.5'],['s','16.8']]},

{id:20,t:'Performance',story:`A full scene has to be drawn many times a second on a phone. This case measures first, then leaves out work: what hasn’t changed, what can wait, and what can’t be seen. Gregory’s sections 8.5.2 and 10.8 cover the measuring, and X2 and R9 the reasons.`,
q:`Where does the time of a frame go, and which part of it isn’t needed?`,
body:`<h3>20.1 Measuring frames</h3><p>At 30 frames a second there are 33.3 ms for everything, and at 60, 16.7.</p>
<p>Nineteen frames of 10 ms and one of 200 average 19.5 ms, which sounds good. The player sees the one. Report the worst frame and the <b>95th percentile</b>: sort the times and take the one at position ⌈0.95 × n⌉, counting from 1. For these 20 that is the 19th, 10 ms, and it hides the bad frame. That is why the worst is reported as well.</p>
<p>Time the parts separately, as T1 does. Speeding up a part that takes a tenth of the frame can never gain more than a tenth.</p>
<h3>20.2 Not doing it again</h3><p>If nothing that the G-buffer depends on has changed, the last one is still right. Make a <b>key</b> from everything it depends on: camera, screen size, positions of moving boxes. Same key, same answer.</p>
<p>If something is missing from the key, it will be wrong only sometimes. Leave out the train, and it stands still until you turn your head. Case 5’s list is the key. When in doubt, include it: too large a key costs time, and too small a one gives wrong pictures.</p>
<h3>20.3 Spreading the work</h3><p>Soft shadows and indirect light change slowly. Compute a quarter of the cells in each frame: in frame f, the cells whose number leaves remainder f mod 4. After four frames all are new. Taking every fourth cell spreads the old and new values evenly. Taking the top quarter would show a line moving down the screen.</p>
<p>The price is that a value may be up to three frames old, so when the camera moves, compute everything.</p>
<h3>20.4 Fewer cells when it is slow</h3><p>Rows go with columns, so the work grows with the square of the width. For a frame that took T when it should have taken B:</p>
<div class="scroll eq"><span>new columns = columns × √(B / T)</span></div>
<p>Four times too slow, half the width. Going up needs another threshold. If you shrink above 33 ms and grow below 33, the size changes back and forth, since each size brings the time to the other side. Grow only below 60% of the budget, and in small steps. A gap between two thresholds is called <b>hysteresis</b>, and a thermostat has one too.</p>
<p>Going up by 8 from 80 columns raises the work by (88/80)² = 1.21. From 60% of the budget that gives 73%, safely below the limit.</p>
<h3>20.5 Where the time usually is</h3><ul><li><b>Small lists.</b> A new <code>[x, y, z]</code> for each step of each ray makes millions of objects that have to be collected. In the innermost loop use separate numbers.</li><li><b>Boxes that can’t be hit.</b> Case 18’s sections.</li><li><b>Lamps that are far away.</b> Case 6’s fade at four times its reach is 1/17, under 6%.</li><li><b>Choosing characters.</b> Neighbouring frames ask for the same shapes. Round the six values to a few levels, and remember the answer for each combination.</li></ul>
<h3>20.6 Putting it into the site</h3><p>The workshop gives you one file. It contains a class with the old engine’s interface, which uses your frame for drawing and the old class for everything else, so clicks, name tags, conversations and trains go on working:</p>
<ol><li>Make a branch.</li><li>In the workshop choose <b>Copy TRIPLE BLACK engine</b>, and save it as <code>js/tb/hall-engine.mjs</code>.</li><li>In <code>js/tb/app.mjs</code>, change the import on line 8 to <code>import { Engine } from './hall-engine.mjs'</code>.</li><li>Open every platform. To go back, change the line back.</li></ol>
<p>Check that line 8 still is the import. The site may have changed since this was written.</p>
<h3>20.7 What a trial of it showed</h3><p>This swap was tried once, on a copy of the site, with a private solution of these cases. Clicks, tags, conversations and trains worked. The first picture was an even grey, and three things improved it:</p>
<ul><li><b>A black point.</b> Gamma lifts dark values, so every dark cell got a character, and nothing stood out. After encoding, stretch: out = max(0, (v − black)/(white − black)), with 0.3 and 0.92 there. The empty cells are what make the others visible.</li><li><b>Less haze.</b> A station has many lamps, and case 17 adds each of them to every ray. A fifth was enough.</li><li><b>One sample when characters are tiny.</b> If a character is a few pixels wide, nobody sees its shape.</li></ul>
<p>What was lost: photographs. With characters only, the mural at Central was hard to read at the size at which the coloured blocks had shown it well. The choices are smaller characters on murals, pictures redrawn with large simple shapes, or blocks behind those walls only.</p>
<h3>20.8 What your frame function receives</h3><p>In the workshop <code>s.station</code> is a practice platform in the same form as the real ones.</p>
<div class="scroll"><table class="tb"><thead><tr><th>Field</th><th>Content</th></tr></thead><tbody><tr><td><code>boxes</code></td><td><code>min</code>, <code>max</code>, <code>mat</code>; those that move have <code>dyn</code></td></tr><tr><td><code>lights</code></td><td><code>x, y, z</code>, colour <code>c</code>, power <code>i</code>, reach <code>r</code></td></tr><tr><td><code>people</code></td><td>what <code>hitSprite</code> takes, with a <code>mat</code></td></tr><tr><td><code>textures</code></td><td>a Map from a name to what <code>sample</code> takes</td></tr><tr><td><code>amb</code>, <code>fog</code>, <code>fogK</code></td><td>ambient light, fog colour, fog density</td></tr><tr><td><code>cam</code></td><td><code>{pos, yaw, pitch, zoom}</code>; if <code>driven</code> is true, use it as it is</td></tr></tbody></table></div>
<p>A <code>mat</code> has a colour <code>c</code>. It may name a picture, <code>tex</code>, shown only on <code>face</code> (such as <code>'+x'</code>), with the box’s <code>side</code> as the material elsewhere. <code>rep</code> is the number of copies across and down, <code>sub</code> the part of the picture to use, <code>tint</code> a factor, <code>proc</code> a pattern such as <code>'tile'</code>. <code>glow</code> or <code>emit</code> means that it gives light, and <code>wet</code> is the share it reflects.</p>`,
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
clues:[`What does <code>[9, 10, 8].sort()</code> return, and why?`,`How do you distinguish "never computed" from "computed, and the result was undefined"?`,`Write down the cells for the frames 0 to 3 with four parts. What is the first one each time?`],
ask:[`List everything your station’s buffer depends on. What would you see if one of them were missing from the key?`,`Let both thresholds be 33 ms, and follow the size over five frames.`,`Which change gained the most on your phone? Give the times before and after, and Amdahl’s limit for it.`],
reads:[['s','10.8'],['s','8.5.2.4'],['s','11.2.7.1'],['s','13.3.6.1']]}
]})());
