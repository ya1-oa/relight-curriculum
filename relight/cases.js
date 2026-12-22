// Cases 2 to 14. Text, contracts, paper traces and checks. The checks test behaviour; the learner writes the functions.
window.CASES=(()=>{
const mx=(c,...v)=>`<span class="mx c${c}">${v.map(x=>`<i>${x}</i>`).join('')}</span>`;
const eq=(...a)=>`<div class="scroll eq">${a.map(x=>x[0]==='<'?x:`<span>${x}</span>`).join('')}</div>`;
return [
{id:2,t:'Choosing characters by shape',story:'Most ASCII renderers pick each character by brightness alone, from a short ramp such as .:-=+*#%@. Edges then come out ragged, because a / and a - can hold the same amount of ink and still point different ways. This case matches characters to the picture by where their ink sits, not just how much there is.',
q:'Which of the 95 printable characters looks most like this patch of picture?',
body:`<h3>2.1 The printable character set</h3><p>ASCII has 128 codes. Codes 0 to 31, and 127, are control signals. Codes 32 to 126 print: a space, then 94 marks. <b>Those 95 are all we use.</b> No blocks, no box lines, no braille.</p>
<p>A brightness ramp such as <code>.:-=+*#%@</code> uses about ten of them and treats each as a grey square. But <code>L</code> and <code>7</code> hold similar amounts of ink in opposite corners. A picture edge running the way <code>/</code> runs should get a <code>/</code>.</p>
<div data-fig="letters"></div>
<h3>2.2 Shape vectors</h3><p>Cut the cell into 2 across and 3 down. In each zone, measure how much is ink: 0 for none, 1 for solid. That gives six numbers, read left to right, then down. This list is the letter’s <b>shape vector</b>.</p>
<p><b>Example.</b> An underscore might measure (0, 0, 0, 0, 0.3, 0.3). A quote mark might be (0.3, 0.3, 0, 0, 0, 0). Same ink, nothing alike.</p>
<h3>2.3 Squared Euclidean distance</h3><p>Treat the six numbers as a point in a six-dimensional room. You can’t picture it, but Pythagoras still works: subtract matching numbers, square each difference, add them up. The smallest total wins.</p>
${eq('(1, 0) to (0.8, 0.1)','→','0.2² + 0.1² = 0.05')}
<p>You can skip the square root. It never changes which total is smallest, and you’ll do this thousands of times a frame.</p>
<h3>2.4 Normalising the zones</h3><p>No letter fills a zone completely. If the inkiest top-left zone in the alphabet is 0.5, a bright patch asking for 1.0 can never be matched well. So divide each zone by the largest value any letter reaches in that zone. Now the alphabet spans 0 to 1, like the picture does.</p>
<p><b>Trap.</b> Find the six largest values first, across all letters, then divide. Scale each letter by its own largest value instead and a dot becomes as strong as an @.</p>`,
ex:`// A different problem: name the closest paint to a colour.
const paints = [['rust', 180, 70, 40], ['moss', 80, 100, 50], ['slate', 70, 80, 95]];
function closestPaint(r, g, b) {
  let best = '', least = Infinity;
  for (const [name, R, G, B] of paints) {
    const d = (r-R)**2 + (g-G)**2 + (b-B)**2;  // squared distance in 3D
    if (d < least) { least = d; best = name; }
  }
  return best;
}
closestPaint(90, 90, 60);   // 'moss'`,
contract:`<ul><li><code>glyphShape(ink, w, h)</code>: <code>ink</code> is a flat list of w × h values from 0 to 1, row by row. Return six zone averages.</li><li><code>normaliseShapes(shapes)</code>: take a list of six-number shapes. Return a new list where the largest value in each zone is 1. Leave an all-zero zone at 0.</li><li><code>pickGlyph(shapes, want)</code>: return the index of the closest shape. On a tie, the first one wins.</li></ul><p>Width is always even and height always divides by 3.</p>`,
stub:`function glyphShape(ink, w, h) {

  return [0, 0, 0, 0, 0, 0];
}

function normaliseShapes(shapes) {

  return shapes;
}

function pickGlyph(shapes, want) {

  return 0;
}
`,
trace:[['A cell 4 wide, 3 tall. Top row of ink: 1, 1, 0, 1. Zone 2 (top right) =',()=>glyphShape([1,1,0,1, 0,0,0,0, 0,0,0,0],4,3)[1]],['Squared distance from (1,0,0,0,0,0) to (0.5,0,0,0,0,0.5) =',()=>.5],['Two letters have zone 1 = 0.2 and 0.5. After normalising, the first becomes',()=>normaliseShapes([[.2,0,0,0,0,0],[.5,0,0,0,0,0]])[0][0]]],
tests:[['A solid cell gives six ones',()=>_same(glyphShape(Array(24).fill(1),4,6),[1,1,1,1,1,1])],
['Each zone reads only its own pixels',()=>{for(let z=0;z<6;z++){const w=6,h=9,k=Array(54).fill(0);for(let y=0;y<3;y++)for(let x=0;x<3;x++)k[((z>>1)*3+y)*w+(z&1)*3+x]=.5;const s=glyphShape(k,w,h);if(!s.every((v,i)=>_near(v,i===z?.5:0)))return false}return true}],
['Normalising uses the largest value across all letters, zone by zone',()=>{const a=[[.2,0,.1,0,0,.4],[.4,0,.3,0,0,.1]],b=normaliseShapes(a);return _same(b[0],[.5,0,1/3,0,0,1])&&_same(b[1],[1,0,1,0,0,.25])&&a[0][0]===.2}],
['Every letter in the alphabet finds itself',()=>{const s=G.ink.map(k=>glyphShape(k,G.w,G.h));return s.every((v,i)=>{const j=pickGlyph(s,v);return j===i||_same(s[j],v)})}],
['The nearest shape wins, and ties go to the first',()=>pickGlyph([[0,0,0,0,0,0],[1,0,0,0,0,0],[1,0,0,0,0,0]],[.9,0,0,0,0,.1])===1&&pickGlyph([[0,0,0,0,0,0],[1,1,1,1,1,1]],[.2,.2,.2,.2,.2,.2])===0]],
clues:['Forget letters. You have a list of numbers in rows. How do you get from a list position to a row and a column?','For each ink value, work out its zone from its row and column. Keep two lists of six: a running total and a count.','For pickGlyph, reread closestPaint. What changes when three numbers become six?'],
ask:['Why can you leave out the square root, and when could you not?','What goes wrong if each letter is normalised by its own largest value?','A patch that is evenly half grey matches many letters badly. What would you try?'],
reads:[['s','5.2.4.3']],also:'Alex Harri’s essay (linked on the Cases page) uses six circles where we use a 2 × 3 grid.',
show:()=>{const s=normaliseShapes(G.ink.map(k=>glyphShape(k,G.w,G.h))),C=58,R=22,o=[];for(let j=0;j<R;j++)for(let i=0;i<C;i++){const w=[];for(let z=0;z<6;z++){const x=((i+.25+(z&1)*.5)/C*2-1)*C*.6/R,y=1-(j+(.5+(z>>1))/3)/R*2,d=Math.hypot(x,y);w.push(d<.82&&d>.5?1:d<.3?(x-y+.5):0)}o.push(G.chars[pickGlyph(s,w.map(v=>Math.max(0,Math.min(1,v))))])}return{cols:C,rows:R,chars:o.join('')}}},

{id:3,t:'The camera',story:'A camera is a position and three directions: forward, right and up. If right is computed with the cross product in the wrong order, turning the head to the left makes the scene slide left too, when it should slide right. This case builds the camera basis and the ray through each cell.',
q:'Standing here, facing that way, in which direction does this cell look?',
body:`<h3>3.1 The dot product</h3><p>Multiply matching parts and add. (1, 2, 3) · (4, −5, 6) = 4 − 10 + 18 = 12.</p><p>When both arrows have length 1, the answer is the cosine of the angle between them. Same way: 1. At right angles: 0. Opposite: −1. <b>Most of rendering is this one sum.</b></p>
<div data-fig="dot"></div>
<h3>3.2 The cross product</h3><p>Two arrows in, one arrow out, at right angles to both. For a = (a₁, a₂, a₃) and b = (b₁, b₂, b₃):</p>
${eq('a × b = (a₂b₃ − a₃b₂,  a₃b₁ − a₁b₃,  a₁b₂ − a₂b₁)')}<p>Each part leaves out its own column and crosses the other two. Swap a and b and the answer points the other way. <b>Order matters.</b></p>
<h3>3.3 Normalisation</h3><p>Divide an arrow by its length and you keep only its direction. (3, 0, 4) has length √(9 + 16) = 5, so it becomes (0.6, 0, 0.8). A dot product only means “cosine” after this.</p>
<h3>3.4 The camera basis</h3><p>Right, up, forward: each length 1, each square to the others. Our choice: <b>x is right, y is up, z is forward</b>. With that layout, right = up × forward. Check it: (0,1,0) × (0,0,1) = (1,0,0).</p>
<p>Eberly lists his camera as forward, up, right and gets right = forward × up. His is right-handed and ours is left-handed. Same camera, different bookkeeping. This is the note you read in case 1, now with teeth.</p>
<h3>3.5 Yaw and pitch</h3><p><b>Yaw</b> turns your head left and right. <b>Pitch</b> tips it up and down. Seen from above, forward starts at (0, 0, 1). Turn by angle a towards the right, and it becomes (sin a, 0, cos a). A quarter turn gives (1, 0, 0): you now face what used to be right.</p><p>Pitch by angle b mixes that flat arrow with straight up: cos b of the flat one, sin b of up.</p>
<h3>3.6 Primary rays</h3><p>Case 1 gave each cell a place (x, y) on the screen. Imagine that screen floating in front of your eye. Start with forward, lean x of the way along right, lean y along up, then make it unit length.</p><p>Hold the screen closer and you see wider. Further away, narrower. That distance is <b>zoom</b>. At zoom 1 the top edge is 45° up. At zoom 2 it is atan(½) = 26.6°.</p>`,
ex:`// A different problem: is the guard facing the intruder?
function canSee(guard, facing, intruder) {     // 2D, angles in radians
  const dx = intruder[0] - guard[0], dy = intruder[1] - guard[1];
  const dist = Math.hypot(dx, dy);
  const look = [Math.cos(facing), Math.sin(facing)];        // length 1
  const agree = (dx * look[0] + dy * look[1]) / dist;       // cosine
  return agree > Math.cos(Math.PI / 6);                     // within 30 degrees
}
canSee([0, 0], 0, [5, 1]);   // true
canSee([0, 0], 0, [1, 5]);   // false`,
contract:`<ul><li><code>dot(a, b)</code> returns a number. <code>cross(a, b)</code> and <code>unit(v)</code> return new lists of three.</li><li><code>axes(yaw, pitch)</code> returns <code>{right, up, forward}</code>. Yaw turns right, pitch tips up, both in radians.</li><li><code>rayDir(x, y, yaw, pitch, zoom)</code> returns the unit direction for a screen point.</li></ul>`,
stub:`function dot(a, b) {
  return 0;
}

function cross(a, b) {
  return [0, 0, 0];
}

function unit(v) {
  return v;
}

function axes(yaw, pitch) {
  return { right: [1, 0, 0], up: [0, 1, 0], forward: [0, 0, 1] };
}

function rayDir(x, y, yaw, pitch, zoom) {
  return [0, 0, 1];
}
`,
trace:[['(2, 0, 1) · (3, 4, −1) =',()=>dot([2,0,1],[3,4,-1])],['The z part of (1, 2, 0) × (3, 4, 0) =',()=>cross([1,2,0],[3,4,0])[2]],['The x part of unit (6, 0, 8) =',()=>unit([6,0,8])[0]],['Facing forward, zoom 1, at screen point (0, 1): the y part of the ray (3 decimals) =',()=>rayDir(0,1,0,0,1)[1]]],
tests:[['Dot product, including negative parts',()=>_near(dot([1,2,3],[4,-5,6]),12)],
['Cross product is square to both, and flips when you swap them',()=>{const a=[1,2,3],b=[-2,.5,4],c=cross(a,b),d=cross(b,a);return _same(c,[6.5,-10,4.5])&&_same(d,[-6.5,10,-4.5])}],
['Unit keeps direction and leaves the original alone',()=>{const v=[3,0,4],u=unit(v);return _same(u,[.6,0,.8])&&v[0]===3}],
['Yaw of a quarter turn faces what used to be right',()=>{const a=axes(Math.PI/2,0);return _same(a.forward,[1,0,0])&&_same(a.right,[0,0,-1])&&_same(a.up,[0,1,0])}],
['Positive pitch looks up',()=>_same(axes(0,Math.PI/2).forward,[0,1,0])],
['At any angle the three axes are unit length and square to each other',()=>{for(const[y,p]of[[.3,.2],[2,-.7],[-1.1,1]]){const a=axes(y,p),k=[a.right,a.up,a.forward];for(let i=0;i<3;i++)for(let j=0;j<3;j++)if(!_near(k[i][0]*k[j][0]+k[i][1]*k[j][1]+k[i][2]*k[j][2],i===j?1:0))return false;const c=[a.up[1]*a.forward[2]-a.up[2]*a.forward[1],a.up[2]*a.forward[0]-a.up[0]*a.forward[2],a.up[0]*a.forward[1]-a.up[1]*a.forward[0]];if(!_same(c,a.right))return false}return true}],
['The centre of the screen looks straight forward',()=>_same(rayDir(0,0,.4,.1,2),axes(.4,.1).forward)],
['Zoom 1 reaches 45° at the top edge, and more zoom narrows the view',()=>{const r=rayDir(0,1,0,0,1),n=rayDir(0,1,0,0,2);return _near(r[1],Math.SQRT1_2)&&_near(r[2],Math.SQRT1_2)&&_near(n[1]/n[2],.5)}]],
clues:['Draw the view from above. Put your eye at the origin. Where is forward after a small turn right? Which side is sine and which is cosine?','Once you have forward and the flat right arrow, one cross product gives you up. Which order?','For rayDir, write the sum in words first: forward, plus some right, plus some up. Where does zoom belong?'],
ask:['Why must rayDir return a unit vector? What would break later if it didn’t?','What happens to right and up if you build them with the cross product the other way round?','At the exact top of the world, pitch = 90°, what becomes strange about yaw?'],
reads:[['p',11],['p',43],['p',44],['s','5.2.4.7'],['s','5.2.4.8']],
show:()=>_art(64,26,(x,y)=>{const d=rayDir(x,y,.5,-.12,1.1);if(d[1]>-.02)return d[1]>.1?0:.12;const t=-1/d[1],u=Math.floor(d[0]*t),v=Math.floor(d[2]*t);return ((u+v)&1?.95:.3)*Math.min(1,6/t)})},

{id:4,t:'Sphere tracing',story:'A signed distance function returns how far a point is from the nearest surface. It doesn\'t say in which direction. Sphere tracing still finds the hit: step along the ray by that distance, which can\'t overshoot, and repeat until the distance is tiny. This case proves that the step is safe, derives the distances to a sphere, a box and a torus, counts the steps, and draws the first solid object.',
q:'If all I know is how far the nearest surface is, how do I find what a ray hits?',
body:`<h3>4.1 Two ways to intersect a ray</h3><p>A ray is P + tD with D of unit length. For a sphere with centre C and radius r, substituting the ray into |X − C|² = r² gives a quadratic in t, and its smaller root is the first hit (Eberly §15.4.1, pp. 698–700). The answer is exact and costs one square root, but every new shape needs its own algebra.</p><p>Sphere tracing needs only a function that says how far a point is from the surface. It is due to John C. Hart (1996). The method is a loop: evaluate the distance at the current point, move that far along the ray, repeat. The rest of this case shows why the loop is safe, derives the distances for three shapes, and works out what the loop costs.</p>
<div data-fig="march"></div>
<h3>4.2 Why a step cannot pass through a surface</h3><p>Let S be a surface and let d(p) be the distance from p to the closest point of S. Suppose we stand at p and move a length of d(p) or less, in any direction, to p′. If that move had crossed S, it would have met S at some point s with |p − s| < d(p). No point of S is that close, so it did not cross.</p><p>A scene function f doesn’t have to be the exact distance. It has to satisfy |f(p)| ≤ d(p). One property is enough to guarantee that. Call f <b>Lipschitz with constant λ</b> if, for every p and q,</p>${eq('|f(p) − f(q)| ≤ λ |p − q|')}<p>Let s be the point of S closest to p. On the surface f(s) = 0, so</p>${eq('|f(p)| = |f(p) − f(s)|')}${eq('≤ λ |p − s| = λ d(p)')}<p>and therefore |f(p)| / λ ≤ d(p). Dividing by λ makes any such function safe to march (Hart 1996, Theorem 1). A true distance has λ = 1: if q is |p − q| away from p, then by the triangle inequality its distance to S can differ from p’s by at most |p − q|.</p><p>Where f is smooth, λ is the largest length its gradient reaches. Take a rippled floor, f = y − ½ sin 2x. Its gradient is (−cos 2x, 1, 0), whose length is at most √(1 + 1) = √2. Used as it stands, f can report up to 1.41 times the distance, and rays will jump through the crests. March f / √2 instead.</p>
<h3>4.3 The sphere</h3><p>The point of a sphere closest to p lies on the line through the centre and p, at distance r from the centre. So the distance is |p − c| − r. At (3, 4, 0) from a sphere of radius 2 at the origin it is 5 − 2 = 3. Inside, the formula goes negative, and its size is the depth below the surface. A function that is positive outside, zero on the surface and negative inside is a <b>signed</b> distance.</p>
<h3>4.4 The box</h3><p>Move the box to the origin. It is the set of points with |x| ≤ h₀, |y| ≤ h₁, |z| ≤ h₂.</p><p><b>Outside.</b> To find the closest point of the box, minimise (x − u)² + (y − v)² + (z − w)² over points (u, v, w) of the box. The three terms don’t share a variable and the limits on u, v and w are independent, so minimise each alone: clamp each coordinate of p to its interval. Eberly computes the squared distance this way in §14.8, p. 663. Along one axis, clamping leaves a gap of |x| − h₀ if p is past the face and 0 if it isn’t. Write q = (|x| − h₀, |y| − h₁, |z| − h₂). The distance is the length of q with its negative components replaced by 0.</p><p><b>Inside.</b> Every component of q is negative. The face in the +x or −x direction is h₀ − |x| = −q₀ away, and the same holds for the other two axes. The nearest face is the smallest of these, so the signed distance is the largest component of q. (Eberly’s function returns 0 here, because it treats the box as solid.)</p><p>Half-sizes (1, 1, 1), point (2, 2, 0): q = (1, 1, −1), the clamped vector is (1, 1, 0), and the distance is √2 ≈ 1.414.</p>
<h3>4.5 The torus</h3><p>A torus is every point within r of a circle. Put the circle in the plane y = 0 with radius R. If k is the point of the circle closest to p, the distance is |p − k| − r, by the argument for the sphere.</p><p>To find k, let ρ = √(x² + z²) and let φ be the angle, seen from above, between p and a point of the circle. By the law of cosines, plus the height,</p>${eq('|p − k|² = ρ² + R² + y²')}${eq('− 2ρR cos φ')}<p>This is smallest at φ = 0, where it equals (ρ − R)² + y². So the distance is √((ρ − R)² + y²) − r. Hart gives the same formula with z as the axis (Eq. 27).</p><p>At the centre of the ring ρ = 0 and every φ is equally close. The formula still gives R − r, but the gradient has no single direction there.</p>
<h3>4.6 Combining shapes</h3><p><b>Union.</b> Outside both shapes, the closest point of “A or B” is the closer of the two closest points, so the distance is min(a, b), exactly. Inside, it is only a bound. Two spheres of radius 1 centred at x = ±½ give −½ at the origin, but the nearest point of the joined surface is on the circle where they meet, √(1 − ¼) ≈ 0.866 away.</p><p><b>Intersection.</b> A point of “A and B” is in A, so it is at least a away, and in B, so it is at least b away. That makes max(a, b) a lower bound (Hart, Theorem 3) and not always the distance. For the quarter-space x ≤ 0, y ≤ 0 seen from (1, 1, 0), max gives 1 and the closest point is √2 away.</p><p><b>Difference.</b> Negating a signed distance swaps inside and outside, so A with B removed is max(a, −b). This is how to cut a doorway. It is a bound too.</p><p>Bounds are safe to march. If a and b have λ = 1, so do min(a, b) and max(a, b). They only cost extra steps.</p>
<h3>4.7 The normal</h3><p>A short move straight away from the closest surface point raises the distance by exactly the length of the move, and no direction does better, because λ = 1. So the gradient of a distance has length 1 and points along the surface normal. Estimate each component with a central difference:</p>${eq('∂f/∂x ≈ (f(x+h) − f(x−h)) / 2h')}<p>Two errors pull h in opposite directions. Expanding both terms in a Taylor series, the even powers cancel and what is left is about h²/6 times the third derivative. Rounding adds about u/h, where u is the relative precision of the numbers. If f and its third derivative are near 1, the sum h²/6 + u/h is smallest when h³ = 3u:</p><ul><li>32-bit floats, u ≈ 6.0 × 10⁻⁸: h ≈ 0.0056.</li><li>JavaScript’s 64-bit numbers, u ≈ 1.1 × 10⁻¹⁶: h ≈ 0.000007.</li></ul><p>The rounding error grows with the size of the coordinates, so choose h larger than the minimum. In this renderer 0.0001 is comfortable; in a shader use a few thousandths. Normalise the result, because at edges, and where f is only a bound, its length isn’t 1.</p>
<h3>4.8 What a ray costs</h3><p>Let a ray approach a flat wall, let c be the cosine of the angle between the ray and the wall’s normal, and let e be the distance still to go <i>along the ray</i>. The distance to the wall is e·c, so one step leaves</p>${eq('e′ = e − e·c = e (1 − c)')}<p>Each step multiplies the remaining distance by 1 − c. Head on, c = 1 and one step arrives. Otherwise, starting e₀ away and stopping when the distance e·c falls below ε, the number of steps is the first whole number n with e₀ c (1 − c)ⁿ < ε:</p>${eq('n > ln(e₀ c / ε) / −ln(1 − c)')}<p>There is one more evaluation than there are steps, because the last one discovers that the ray has arrived. For e₀ = 10 and ε = 0.001:</p><table cellpadding="8" style="text-align:left"><thead><tr><th>c</th><th>Evaluations</th><th>Left over along the ray</th></tr></thead><tbody><tr><td>1</td><td>2</td><td>0</td></tr><tr><td>0.5</td><td>14</td><td>0.0012</td></tr><tr><td>0.1</td><td>67</td><td>0.0096</td></tr><tr><td>0.05</td><td>123</td><td>0.0192</td></tr><tr><td>0.02</td><td>264</td><td>0.0493</td></tr></tbody></table><p>A ray that skims past a surface without hitting it is as bad. Parallel to a wall and 0.1 from it, every step is 0.1, so crossing 60 units takes 600. In a picture the cost gathers along outlines and near the horizon of a floor. Hart saw the same in an image of three blended tori: some areas converged within about 10 iterations, others took more than 100, and the work concentrated at silhouette edges (§4.2).</p>
<h3>4.9 When to stop</h3><p>The loop needs three exits.</p><ul><li><b>Arrival:</b> the distance is below ε. The table’s last column shows the price: the ray stops up to ε / c short, so a surface seen at a grazing angle is drawn slightly too near.</li><li><b>Too far:</b> t has passed the limit of the scene. Return a miss.</li><li><b>Too many steps:</b> without a cap, a field that never shrinks loops until t reaches the limit. Too low a cap turns grazing rays into misses, which appear as holes near the horizon. Use section 4.8 to choose it: a floor seen from height 1 by a ray that descends 0.05 per unit needs 136 evaluations, so a cap of 100 leaves a hole there.</li></ul>`,
ex:`// A different problem: find where a curve crosses zero by safe steps.
// f is Lipschitz with constant 1/2, so |f(x)| is always a safe step (section 4.2).
function firstZero(f, x, limit) {
  for (let i = 0; i < 100; i++) {
    const gap = f(x);
    if (gap < 0.0005) return x;   // close enough
    x += gap;                     // can't overshoot
    if (x > limit) return Infinity;
  }
  return Infinity;                // gave up
}
firstZero(x => (7 - x) / 2, 0, 50);   // about 7`,
contract:`<ul><li><code>ball(p, c, r)</code>, <code>box(p, c, half)</code> and <code>ring(p, c, R, r)</code> return signed distances. The ring lies flat. <code>half</code> is three half-sizes.</li><li><code>march(o, d, scene)</code>: <code>scene</code> is a function from a point to a distance. Return the distance along the ray, or <code>Infinity</code> for a miss. Stop when the distance is below 0.001. Give up beyond 60 units, or after a number of steps you can justify from section 4.8 (at least 500).</li><li><code>slope(p, scene)</code> returns the unit normal.</li></ul>`,
stub:`function ball(p, c, r) {
  return 1;
}

function box(p, c, half) {
  return 1;
}

function ring(p, c, R, r) {
  return 1;
}

function march(o, d, scene) {
  return Infinity;
}

function slope(p, scene) {
  return [0, 1, 0];
}
`,
trace:[['Distance from (0, 5, 0) to a ball at (0, 1, 0), radius 1.5 =',()=>ball([0,5,0],[0,1,0],1.5)],['Distance from (3, 0, 0) to a box at the origin, half-sizes (1, 1, 1) =',()=>box([3,0,0],[0,0,0],[1,1,1])],['Distance from (3, 0, 4) to a ring, R = 3, r = 0.5 =',()=>ring([3,0,4],[0,0,0],3,.5)],['Eye at z = −5 looking forward at a ball of radius 1 at the origin. march gives',()=>Math.round(march([0,0,-5],[0,0,1],p=>Math.hypot(...p)-1)*100)/100],
['Distance from (4, 6, 0.5) to a box at the origin, half-sizes (1, 2, 3) =',()=>box([4,6,.5],[0,0,0],[1,2,3])],['Signed distance from (0.5, 1.8, 0) to that same box =',()=>box([.5,1.8,0],[0,0,0],[1,2,3])],
['A floor f = y − ½ sin 4x must be divided by what λ before marching?',()=>Math.sqrt(5)],['The corner x ≤ 0, y ≤ 0 seen from (3, 4, 0): max(a, b) says 4. The true distance is',()=>5],
['A ray meets a wall with c = 0.2. After one step, what fraction of the distance along the ray is left?',()=>.8],['Same wall, 10 units away along the ray, ε = 0.001. How many evaluations of the scene?',()=>36]],
tests:[['Ball: outside, on the surface and inside',()=>_near(ball([3,4,0],[0,0,0],2),3)&&_near(ball([1,2,3],[1,2,1],2),0)&&_near(ball([0,0,0],[0,0,0],2),-2)],
['Box: face, edge, corner and inside',()=>_near(box([3,0,0],[0,0,0],[1,1,1]),2)&&_near(box([2,2,0],[0,0,0],[1,1,1]),Math.SQRT2)&&_near(box([-2,-2,-2],[0,0,0],[1,1,1]),Math.sqrt(3))&&_near(box([.8,0,0],[0,0,0],[1,2,3]),-.2)],
['Ring: beside it, above it and through the hole',()=>_near(ring([4,0,0],[0,0,0],2,.5),1.5)&&_near(ring([2,1,0],[0,0,0],2,.5),.5)&&_near(ring([0,0,0],[0,0,0],2,.5),1.5)],
['march lands on the ball where the algebra says it should',()=>{const s=p=>Math.hypot(p[0],p[1],p[2])-1;for(const[x,y]of[[0,0],[.3,.2],[-.6,.1]]){const t=march([x,y,-5],[0,0,1],s),e=5-Math.sqrt(1-x*x-y*y);if(!_near(t,e,.01))return false}return true}],
['A miss returns Infinity, and so do a scene that never gets closer and a wall beyond 60 units; a wall at 55 is hit',()=>march([0,0,0],[0,0,1],p=>70-p[2])===Infinity&&_near(march([0,0,0],[0,0,1],p=>55-p[2]),55,.01)&&march([0,3,-5],[0,0,1],p=>Math.hypot(...p)-1)===Infinity&&march([0,0,0],[0,0,1],()=>.01)===Infinity],
['slope points straight out of a ball and straight off a wall',()=>{const n=slope([.6,.8,0],p=>Math.hypot(...p)-1),w=slope([0,0,2],p=>3-p[2]);return _same(n,[.6,.8,0],.002)&&_same(w,[0,0,-1],.002)}],
['Box agrees with clamping to the closest point (Eberly p. 663) at 300 random points, and is right inside',()=>{const U=(a,b)=>a+(b-a)*Math.random();for(let i=0;i<300;i++){const h=[U(.2,2),U(.2,2),U(.2,2)],c=[U(-2,2),U(-2,2),U(-2,2)],p=c.map(v=>v+U(-4,4)),v=p.map((x,k)=>x-c[k]),g=v.map((x,k)=>x-Math.max(-h[k],Math.min(h[k],x))),inside=g.every(x=>x===0),want=inside?-Math.min(...v.map((x,k)=>h[k]-Math.abs(x))):Math.hypot(...g),got=box(p,c,h);if(!(Math.abs(got-want)<1e-6))return `half-sizes ${h.map(x=>x.toFixed(2))}, offset ${v.map(x=>x.toFixed(2))}: expected ${want.toFixed(4)}, got ${Number(got).toFixed(4)}`}return true}],
['Ring agrees with a search over the whole circle at 60 random points',()=>{const U=(a,b)=>a+(b-a)*Math.random();for(let i=0;i<60;i++){const R=U(1,3),r=U(.1,.6),c=[U(-1,1),U(-1,1),U(-1,1)],p=c.map(v=>v+U(-4,4));let m=Infinity;for(let k=0;k<4000;k++){const a=k*Math.PI/2000;m=Math.min(m,Math.hypot(p[0]-c[0]-R*Math.cos(a),p[1]-c[1],p[2]-c[2]-R*Math.sin(a)))}const got=ring(p,c,R,r);if(!(Math.abs(got-(m-r))<.001))return `R ${R.toFixed(2)}, r ${r.toFixed(2)}: the search gives ${(m-r).toFixed(4)}, ring gives ${Number(got).toFixed(4)}`}return true}],
['All three are Lipschitz with constant 1: 3,000 random pairs of points',()=>{const U=()=>Math.random()*8-4,F=[p=>ball(p,[1,0,0],1),p=>box(p,[0,1,0],[1,.5,2]),p=>ring(p,[0,0,1],2,.5)],N=['ball','box','ring'];for(let i=0;i<3000;i++){const p=[U(),U(),U()],s=i%2?1:.01,q=p.map(v=>v+s*U()),d=Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2]),k=i%3,g=Math.abs(F[k](p)-F[k](q));if(!(g<=d+1e-9))return N[k]+` changed by ${g.toFixed(4)} over a distance of ${d.toFixed(4)}`}return true}],
['march never evaluates a point behind a wall 0.02 thick',()=>{for(let i=0;i<40;i++){const a=(Math.random()-.5)*2.4,d=[Math.sin(a),0,Math.cos(a)],w=p=>Math.abs(p[2]-3)-.01;let bad=false;const t=march([0,0,0],d,p=>{if(p[2]>3.001)bad=true;return w(p)});if(bad)return 'a step went through the wall';if(!_near(t,2.99/d[2],.01))return `the wall is ${(2.99/d[2]).toFixed(3)} along the ray, march gave ${t}`}return true}],
['A grazing ray still arrives: a floor seen from height 1, descending 0.05 per unit',()=>{const t=march([0,1,0],[Math.sqrt(1-.0025),-.05,0],p=>p[1]);return t===Infinity?'march gave up on a floor 20 units away: is the step cap too low?':_near(t,20,.1)}],
['A rippled floor divided by its λ: march finds the first crossing, not a later one',()=>{const f=p=>p[1]-.5*Math.sin(4*p[0]);for(let i=0;i<20;i++){const o=[-3+Math.random(),1.2,0],a=.12+.3*Math.random(),d=[Math.cos(a),-Math.sin(a),0];let t=0;while(f([o[0]+t*d[0],o[1]+t*d[1],0])>0)t+=.0005;const got=march(o,d,p=>f(p)/Math.sqrt(5));const y=f([o[0]+got*d[0],o[1]+got*d[1],0]);if(!(got<=t+.001&&Math.abs(y)<.01))return `first crossing at ${t.toFixed(3)}, march gave ${got}`}return true}],
['slope points away from the closest point of a ring, and is unit length even when the field is only a bound',()=>{for(let i=0;i<60;i++){const a=Math.random()*6.283,b=Math.random()*6.283,k=[2*Math.cos(a),0,2*Math.sin(a)],n=[Math.cos(b)*Math.cos(a),Math.sin(b),Math.cos(b)*Math.sin(a)],p=k.map((v,j)=>v+.9*n[j]),g=slope(p,q=>ring(q,[0,0,0],2,.5)/(1+i%3));if(!_same(g,n,.003))return `expected ${n.map(x=>x.toFixed(3))}, got ${g.map(x=>Number(x).toFixed(3))}`}return true}]],
clues:['For march: what is the one number you keep between steps, and how do you get a point from it?','For the box, do one dimension first. Half-size 1, point at 3. Then a point at −3. What makes them agree?','For slope, how many times do you call scene? Write down the points before you write code.'],
ask:['Prove that a step cannot pass through a surface. Then say what kind of bad distance function breaks the proof, and at which line.','What does a ray skimming a floor cost, and where would you see it on screen? Use the formula from section 4.8.','When would you choose the exact box test on Eberly p. 686 over marching?','min(a, b) is exact outside a union and only a bound inside it. Which later computation would notice?','Your march stops at ε = 0.001. Give the largest error in t for a floor met at c = 0.05, and say how you would remove it.'],
reads:[['p',663],['p',686],['p',698],['s','13.3.5.1']],also:'Sphere tracing isn’t in either book. The source is John C. Hart, “Sphere Tracing: A Geometric Method for the Antialiased Ray Tracing of Implicit Surfaces”, The Visual Computer 12(10), 1996, pp. 527–545. Used here: Theorem 1 (a Lipschitz function divided by its constant is a distance bound), Theorem 3 (intersection), Eq. 27 (torus) and §4.2 (cost at silhouettes), checked against the preprint. Hart gives no box formula; that derivation follows Eberly §14.8. The step-count formula and its table are worked out here, not taken from Hart.',
show:()=>{const s=p=>Math.min(ball(p,[-1.1,0,0],.75),box(p,[1.15,-.05,.3],[.5,.7,.5]),ring(p,[0,-.62,-.7],.5,.13));return _art(64,26,(x,y)=>{const l=Math.hypot(x*.5,y*.5,1),d=[x*.5/l,y*.5/l,1/l],t=march([0,.1,-3.6],d,s);if(!(t<40))return 0;const n=slope([d[0]*t,.1+d[1]*t,-3.6+d[2]*t],s);return .12+.85*Math.max(0,(-.5*n[0]+.65*n[1]-.57*n[2]))})}},

{id:5,t:'The G-buffer',needs:[1,3,4],story:'A renderer that recasts every ray each frame repeats work when only the light has moved. If each cell stores what its ray hit (position, normal, colour and depth), lighting can be recomputed from the stored values without casting again. This case builds that store.',
q:'What must I remember about each cell so that I never have to look for it again?',
body:`<h3>5.1 Contents of the G-buffer</h3><p>A lamp doesn’t care how you found the surface. It asks three things. Where is it? Which way does it face? What colour is it? Store those for every cell and you can throw the geometry away.</p><p>That store is the <b>G-buffer</b>, G for geometry. Gregory describes rendering this way as deferred: shapes first, light later.</p>
<h3>5.2 Structure of arrays</h3><p>The screen is a grid, but memory is one long line. Lay the rows end to end:</p>${eq('index = row × cols + col')}<p>On a screen 10 wide, column 3 of row 2 is at 23. Going back: the row is index ÷ 10 without the remainder, and the column is the remainder.</p><p>Facts with three parts, such as a normal, take three places each. Cell 23 uses 69, 70 and 71.</p>
<h3>5.3 Typed arrays</h3><p>A normal JavaScript list can hold anything, so the machine checks every item. <code>Float32Array</code> holds only numbers, packed tightly, 4 bytes each. At 80 × 40 cells, one depth, one point, one normal and one colour is 10 numbers a cell: 32,000 numbers, 128 KB. Your phone won’t notice.</p>
<h3>5.4 Rays that hit nothing</h3><p>Some rays hit nothing. Store a depth of <code>Infinity</code> and leave the rest at zero. Later steps check depth first. Forget, and you’ll light the sky.</p>
<h3>5.5 Invalidation</h3><p>When the camera moves, or a shape moves. <b>Not</b> when a lamp moves. That is the whole trick behind the demo: shapes once, light every frame.</p>
<h3>5.6 Filling the buffer from any renderer</h3><p>Today march fills it. In case 8, triangles will. The lamp in case 6 won’t know the difference.</p>`,
ex:`// A different problem: a seating plan stored as one flat list.
const rows = 3, seats = 4;
const price = new Float32Array(rows * seats);
for (let r = 0; r < rows; r++)
  for (let s = 0; s < seats; s++)
    price[r * seats + s] = 30 - r * 10;    // front row costs most

const i = 6;
[Math.floor(i / seats), i % seats];        // [1, 2]: row 1, seat 2`,
contract:`<p><code>surfaces(cols, rows, cellW, cellH, cam, scene, paint)</code> returns <code>{cols, rows, depth, point, normal, color}</code>.</p><ul><li><code>cam</code> is <code>{pos, yaw, pitch, zoom}</code>.</li><li><code>paint(point, normal)</code> gives you a colour as three numbers from 0 to 1.</li><li><code>depth</code> has one number per cell, the distance along the ray. The others have three per cell. All are <code>Float32Array</code>.</li></ul><p>Use your own <code>cellToScreen</code>, <code>rayDir</code>, <code>march</code> and <code>slope</code>. They’re loaded for you.</p>`,
stub:`function surfaces(cols, rows, cellW, cellH, cam, scene, paint) {
  const n = cols * rows;

  return { cols, rows };
}
`,
trace:[['On a screen 48 wide, the index of column 5, row 3 =',()=>149],['In the normal list, where does the y part of cell 10 live?',()=>31],['A 60 × 30 screen: how many numbers in depth, point, normal and colour together?',()=>18000]],
tests:[['The lists have the right type and length',()=>{const b=surfaces(6,4,1,2,_cam(),p=>Math.hypot(...p)-1,()=>[1,0,0]);return b.depth instanceof Float32Array&&b.depth.length===24&&[b.point,b.normal,b.color].every(a=>a instanceof Float32Array&&a.length===72)}],
['The middle of the screen sees the ball at the right distance',()=>{const b=surfaces(21,11,1,2,_cam(),p=>Math.hypot(...p)-1,()=>[1,0,0]),k=5*21+10;return _near(b.depth[k],4,.01)&&_same([...b.normal.slice(k*3,k*3+3)],[0,0,-1],.01)}],
['Every stored point really lies on a surface',()=>{const s=p=>Math.min(Math.hypot(...p)-1,p[1]+1),b=surfaces(20,12,1,2,_cam(),s,()=>[1,1,1]);let hit=0;for(let k=0;k<240;k++)if(b.depth[k]<1e9){hit++;if(Math.abs(s([...b.point.slice(k*3,k*3+3)]))>.03)return false}return hit>50}],
['Misses have infinite depth and no colour',()=>{const b=surfaces(20,12,1,2,_cam(),p=>Math.hypot(...p)-1,()=>[1,1,1]);return b.depth[0]===Infinity&&b.color[0]===0}],
['Paint is given the point, and its colour lands in the right cell',()=>{const b=surfaces(20,10,1,2,_cam(),p=>p[1]+1,p=>[p[0]>0?1:0,.5,0]);const r=9*20;return b.color[(r+2)*3]===0&&b.color[(r+17)*3]===1&&b.color[(r+17)*3+1]===.5}],
['It works from a moved and turned camera',()=>{const b=surfaces(11,7,1,2,{pos:[-5,0,0],yaw:Math.PI/2,pitch:0,zoom:1},p=>Math.hypot(...p)-1,()=>[1,1,1]);return _near(b.depth[3*11+5],4,.01)}]],
clues:['Say the job for one cell out loud, start to finish. Which of your four functions do you call, and in what order?','You have an eye, a direction and a distance. How do you get the point?','Write the loop for depth only, and run it. Add the others one at a time.'],
ask:['Why doesn’t moving the lamp need a new buffer? What would?','You could skip storing the point and rebuild it later. From what?','If you use six samples per cell for shape matching, how big does the buffer get?'],
reads:[['s','11.3.4'],['s','11.1.4.6'],['s','11.1.4.8'],['p',107]],
show:()=>{const s=p=>Math.min(Math.hypot(p[0]+.9,p[1],p[2])-.9,Math.hypot(p[0]-1,p[1]+.4,p[2]+.4)-.5,p[1]+.9),b=surfaces(64,26,3,5,{pos:[0,.3,-4],yaw:0,pitch:-.08,zoom:1.5},s,()=>[1,1,1]),c=new Float32Array(64*26*3);let t='';for(let k=0;k<64*26;k++){const h=b.depth[k]<30;for(let i=0;i<3;i++)c[k*3+i]=h?b.normal[k*3+i]*.5+.5:0;t+=h?RAMP[Math.max(1,Math.min(9,Math.round(13-b.depth[k]*1.6)))]:' '}return{cols:64,rows:26,chars:t,colors:c}}},

{id:6,t:'Diffuse lighting and relighting',needs:[3],story:'With the G-buffer from case 5, moving a light costs only the lighting pass. This case computes Lambert diffuse lighting with distance falloff for one point light, from a stored position, normal and colour.',
q:'Given a place, a direction it faces and a colour, how bright is it under this lamp?',
body:`<h3>6.1 Lambert’s cosine law</h3><p>Hold a card flat to a torch and it catches the whole beam. Tilt it and the same beam spreads over more card, so each part gets less. The amount is the cosine of the tilt. This is <b>Lambert’s law</b>, and it’s your dot product:</p>${eq('facing = max(0, N · L)')}<p>N is the normal and L is the unit arrow <b>from the surface to the lamp</b>. At 60°, half the light. Past 90° the dot product goes negative, so clamp it: a surface can’t owe light.</p>
<div data-fig="fade"></div>
<p><b>Trap.</b> Eberly’s D points the other way, from the lamp to the surface, so his formula has a minus sign (p. 96). Copy it without turning the arrow round and the lit side goes dark.</p>
<h3>6.2 Attenuation</h3><p>Light spreads over a growing sphere. Twice as far, four times the area, a quarter of the light. But 1/d² explodes as you reach the lamp. Eberly’s version adds a constant underneath (eq. 2.76, p. 94). We use one knob, <b>reach</b>, the distance where light has dropped to half:</p>${eq('fade = 1 / (1 + (d / reach)²)')}<p>At the lamp: 1. At reach: 0.5. At three times reach: 0.1.</p>
<h3>6.3 Specular reflection</h3><p>Polished things show a small bright spot where the lamp bounces towards your eye. Blinn’s shortcut: find the arrow halfway between “to the lamp” and “to the eye”. If the normal lines up with it, you’re looking at the spot.</p>${eq('H = unit(L + V)','shine = max(0, N · H)^power')}<p>Power sets the size. 8 is a soft glow, like skin. 200 is a pinprick, like wet tile. If the lamp is behind the surface, there’s no shine at all.</p>
<h3>6.4 Ambient light</h3><p>Real rooms are never black, because light bounces. Until case 10, fake it with a small constant.</p>
<h3>6.5 The complete lighting equation</h3>${eq('out = colour × (ambient + f) + s')}<p>Here f = power × facing × fade × lamp colour, and s = 0.5 × shine × fade × power × lamp colour. Shine isn’t multiplied by the surface colour: a red ball has a white highlight.</p>`,
ex:`// A different problem: how warm is a roof under the sun?
function roofHeat(tiltDegrees, sunDegrees) {
  // both measured from straight up
  const between = (sunDegrees - tiltDegrees) * Math.PI / 180;
  return Math.max(0, Math.cos(between));
}
roofHeat(0, 60);    // 0.5   flat roof, low sun
roofHeat(40, 60);   // 0.94  tilted towards it
roofHeat(-40, 60);  // 0     the far side of the roof`,
contract:`<ul><li><code>facing(n, toLamp)</code>, with both arrows unit length.</li><li><code>fade(dist, reach)</code>.</li><li><code>shine(n, toLamp, toEye, power)</code>: 0 when the lamp is behind the surface.</li><li><code>relight(buf, lamp, eye, ambient)</code>: <code>buf</code> is the store from case 5 and <code>lamp</code> is <code>{pos, color, power, reach}</code>. Return a new <code>Float32Array</code>, three numbers per cell. Use 32 for the shine power. Misses stay black. Never change <code>buf</code>.</li></ul>`,
stub:`function facing(n, toLamp) {
  return 0;
}

function fade(dist, reach) {
  return 1;
}

function shine(n, toLamp, toEye, power) {
  return 0;
}

function relight(buf, lamp, eye, ambient) {
  const out = new Float32Array(buf.color.length);

  return out;
}
`,
trace:[['Normal straight up, lamp at 60° from straight up. facing =',()=>facing([0,1,0],[Math.sin(Math.PI/3),Math.cos(Math.PI/3),0])],['fade at distance 4 with reach 2 =',()=>fade(4,2)],['Colour 0.8, ambient 0.1, f = 0.5, s = 0. out =',()=>.48]],
tests:[['Face on gives 1, edge on gives 0, behind gives 0',()=>_near(facing([0,1,0],[0,1,0]),1)&&_near(facing([0,1,0],[1,0,0]),0)&&facing([0,1,0],[0,-1,0])===0],
['Half the light at reach, and the square law far away',()=>_near(fade(0,3),1)&&_near(fade(3,3),.5)&&_near(fade(400,1)/fade(200,1),.25,.001)],
['Shine peaks at the mirror angle and tightens with power',()=>{const a=Math.SQRT1_2;return _near(shine([0,1,0],[a,a,0],[-a,a,0],50),1)&&shine([0,1,0],[a,a,0],[0,1,0],8)>shine([0,1,0],[a,a,0],[0,1,0],80)}],
['No shine from a lamp behind the surface',()=>shine([0,1,0],[.8,-.6,0],[-.6,.8,0],2)===0],
['relight adds the pieces up as the contract says',()=>{const b=_cell([0,1,0],[1,.5,.25]),L={pos:[0,2,0],color:[1,.8,.6],power:2,reach:2},o=relight(b,L,[0,3,-3],.1),s=shine([0,1,0],[0,1,0],[0,Math.SQRT1_2,-Math.SQRT1_2],32);return [0,1,2].every(i=>_near(o[i],b.color[i]*(.1+2*.5*L.color[i])+.5*s*.5*2*L.color[i],1e-4))}],
['Misses stay black and the buffer is untouched',()=>{const b=_cell([0,1,0],[1,1,1]);b.depth[0]=Infinity;const o=relight(b,{pos:[0,2,0],color:[1,1,1],power:1,reach:1},[0,1,-1],.5);return o[0]===0&&b.color[0]===1&&o!==b.color}]],
clues:['Draw a floor, a lamp and a point. Draw L. Which subtraction makes that arrow: lamp minus point, or point minus lamp?','Do relight for one cell with ambient only. Then add f. Then add s. Run after each.','Case 5 leaves you an index k. Where does cell k keep its normal?'],
ask:['Why must both arrows be unit length before the dot product?','What would you see if you forgot to clamp facing at zero, with two lamps?','Why isn’t the highlight tinted by the surface colour? Name a material where it should be.'],
reads:[['p',94],['p',95],['p',96],['p',97],['s','11.1.3.2'],['s','11.1.3.3']],
show:()=>{const C=64,R=26,b={cols:C,rows:R,depth:new Float32Array(C*R).fill(Infinity),point:new Float32Array(C*R*3),normal:new Float32Array(C*R*3),color:new Float32Array(C*R*3)};_each(C,R,(x,y,k)=>{[[-.75,0,.7,.9,.3,.2],[.8,-.1,.55,.3,.7,.6]].forEach(([cx,cy,r,...c])=>{const u=(x-cx)/r,v=(y-cy)/r,w=1-u*u-v*v;if(w>0){const z=-Math.sqrt(w);b.depth[k]=4+z*r;b.point.set([x,y,z*r],k*3);b.normal.set([u,v,z],k*3);b.color.set(c,k*3)}})});return _lit(C,R,relight(b,{pos:[.1,1.3,-1.4],color:[1,.85,.6],power:1.7,reach:1.6},[0,0,-4],.06))}},

{id:7,t:'Shadows',story:'Lighting from case 6 brightens every surface that faces the light, including surfaces with a wall between them and the light. A shadow ray from the surface towards the light, tested against the scene, decides whether the light is actually visible.',
q:'Standing on this surface, can I see the lamp?',
body:`<h3>7.1 Shadow rays</h3><p>You already have a tool that finds the first thing along a line. Start at the surface, aim at the lamp, march. If something is in the way before you reach the lamp, this spot is in shadow.</p>
<h3>7.2 Shadow acne and light leaking</h3><p><b>Shadow acne.</b> You start exactly on a surface, so the first distance is 0 and you shadow yourself. The fix is to lift off a little along the normal before you set out.</p><p><b>The lamp that can’t shine past itself.</b> A wall <i>behind</i> the lamp doesn’t block it. Only count hits nearer than the lamp.</p>
<h3>7.3 Soft shadows</h3><p>Real lamps have size. Near the edge of a shadow you see part of the lamp, so the edge blurs, and it blurs more the further the blocker is from the floor. Gregory calls that blurred rim the penumbra.</p><p>Sphere tracing gives you a cheap version, popularised by Inigo Quilez. As you march towards the lamp you keep learning how close you passed to things. A near miss means you were almost blocked:</p>${eq('light = smallest of  hardness × h / t')}<p>h is the distance to the nearest surface at that step, and t is how far you’ve walked. Passing 0.2 away after 4 metres with hardness 8 gives 8 × 0.2 ÷ 4 = 0.4. Clamp to 1 at the top. A real hit gives 0.</p><p>It’s an approximation, not physics. Path tracing in case 10 gets soft shadows honestly, and slowly.</p>
<h3>7.4 Cost</h3><p>One more march per cell per lamp, every time the lamp moves. It’s the most expensive part of relighting. Skip cells that face away from the lamp, because they’re dark already.</p>
<h3>7.5 Combining shadows with lighting</h3><p>Multiply f and s in your relight by the shadow. Leave ambient alone, or shadows turn into holes.</p>`,
ex:`// A different problem: can the two of you talk across the room?
// Walls are intervals on a corridor: [start, end].
function clearLine(me, you, walls) {
  const a = Math.min(me, you), b = Math.max(me, you);
  return walls.every(([s, e]) => e < a || s > b);
}
clearLine(0, 10, [[4, 5]]);     // false  wall between us
clearLine(0, 10, [[12, 13]]);   // true   wall beyond you doesn't count`,
contract:`<ul><li><code>shadow(p, n, lampPos, scene)</code> returns 1 for lit and 0 for blocked.</li><li><code>softShadow(p, n, lampPos, scene, hardness)</code> returns anything from 0 to 1.</li></ul><p>Write the march inside these functions, because you need the in-between distances.</p>`,
stub:`function shadow(p, n, lampPos, scene) {
  return 1;
}

function softShadow(p, n, lampPos, scene, hardness) {
  return 1;
}
`,
trace:[['Nearest miss is 0.3 at t = 6, hardness 10. light =',()=>.5],['The floor point (0,0,0) has a ball at (0,1,0), radius 0.5, between it and a lamp at (0,3,0). shadow =',()=>shadow([0,0,0],[0,1,0],[0,3,0],p=>Math.min(Math.hypot(p[0],p[1]-1,p[2])-.5,p[1]))]],
tests:[['A ball between you and the lamp blocks it',()=>shadow([0,0,0],[0,1,0],[0,3,0],p=>Math.hypot(p[0],p[1]-1,p[2])-.5)===0],
['An open floor doesn’t shadow itself',()=>[0,1,3].every(x=>shadow([x,0,0],[0,1,0],[0,3,0],p=>p[1])===1)],
['Something beyond the lamp doesn’t count',()=>shadow([0,0,0],[0,1,0],[0,2,0],p=>Math.hypot(p[0],p[1]-4,p[2])-1)===1],
['Soft shadow is 0 underneath and close to 1 in the open',()=>{const s=p=>Math.min(Math.hypot(p[0],p[1]-1,p[2])-.5,p[1]);return softShadow([0,0,0],[0,1,0],[0,3,0],s,8)<.01&&softShadow([4,0,0],[0,1,0],[0,3,0],s,8)>.95}],
['The edge is gradual and never leaves 0 to 1',()=>{const s=p=>Math.min(Math.hypot(p[0],p[1]-1,p[2])-.5,p[1]);let mid=0;for(let x=0;x<3;x+=.05){const v=softShadow([x,0,0],[0,1,0],[0,3,0],s,8);if(!(v>=0&&v<=1))return false;if(v>.1&&v<.9)mid++}return mid>=2}],
['More hardness gives a narrower edge',()=>{const s=p=>Math.min(Math.hypot(p[0],p[1]-1,p[2])-.5,p[1]),w=k=>{let n=0;for(let x=0;x<3;x+=.02){const v=softShadow([x,0,0],[0,1,0],[0,3,0],s,k);if(v>.05&&v<.95)n++}return n};return w(30)<w(5)}]],
clues:['How far is the lamp? Your loop must know that number before it starts.','Print the first distance you get. If it’s 0, where are you standing?','For the soft version, keep one extra number through the loop. What does it start at?'],
ask:['Why lift along the normal and not along the ray?','What do you see if the lift is too big?','Why does this soft shadow darken a floor when the lamp is very low?'],
reads:[['s','11.3.3.1']],also:'The soft shadow trick is from Inigo Quilez’s articles at iquilezles.org.',
show:()=>{const s=p=>Math.min(Math.hypot(p[0]+.6,p[1]-.7,p[2])-.6,Math.hypot(p[0]-1,p[1]-.4,p[2]-.6)-.4,p[1]);return _art(64,26,(x,y)=>{const l=Math.hypot(x*.6,y*.6-.35,1),d=[x*.6/l,(y*.6-.35)/l,1/l];if(d[1]>-.01)return 0;const t=-1.9/d[1],p=[d[0]*t,0,-3.6+d[2]*t];return .06+.9*softShadow(p,[0,1,0],[-2.2,3,-1.4],s,7)/(1+t*t*.03)})}},

{id:8,t:'Rasterising triangles',needs:[1,3],story:'Meshes are lists of triangles, and casting a ray against every triangle for every cell is slow. Rasterisation works the other way round: project each triangle to the screen once, find the cells it covers with edge functions, and keep the nearest depth per cell.',
q:'Which cells does this triangle cover, and how deep is it at each one?',
body:`<h3>8.1 Object order and image order</h3><p>Ray methods ask each cell what it sees. <b>Rasterising</b> asks each triangle which cells it covers. For models made of triangles this is far cheaper, and it’s how GPUs draw.</p>
<h3>8.2 Projection</h3><p>Reverse your camera. Subtract the eye. Dot with forward gives depth. Dot with right and up, divide both by depth, multiply by zoom. The division makes far things small.</p><p>Eye at the origin, point (2, 1, 4), zoom 1: depth 4, screen (0.5, 0.25). Behind you, depth is negative and the division gives nonsense, so refuse it early.</p>
<h3>8.3 Edge functions</h3><p>For an edge from A to B and a point P:</p>${eq('edge = (Bx − Ax)(Py − Ay) − (By − Ay)(Px − Ax)')}<p>With y up, positive means P is to the left of A→B. It’s the z part of a cross product. Its size is twice the area of triangle ABP. Walk round a triangle anticlockwise: if P is left of all three edges, it’s inside.</p>
<div data-fig="tri"></div>
<h3>8.4 Barycentric coordinates</h3><p>Divide each edge value by the whole triangle’s, and you get three <b>weights</b> that add to 1. At corner A they read (1, 0, 0). In the middle, a third each. Use them to blend colours, normals or depths across the face.</p>
<h3>8.5 The fill rule</h3><p>Two triangles meet along an edge that passes exactly through a cell’s centre. Both draw it, or neither does, and you get a seam. The rule: a cell on an edge belongs to one side only. The usual choice is <b>top-left</b>: keep it if the edge is the top one or a left one. Any rule works if neighbours always disagree about who owns the edge.</p>
<h3>8.6 Perspective-correct interpolation</h3><p>Perspective bends it. Half way across the screen between depth 1 and depth 3 is <b>not</b> depth 2. What blends evenly is 1 ÷ depth: (1/1 + 1/3) ÷ 2 = 0.667, so the depth is 1.5. Textures need the same treatment, or they swim, as on a PS1.</p>
<h3>8.7 The depth buffer</h3><p>Keep a depth per cell. Draw only if you’re nearer than what’s there, then store yours. That’s the <b>depth buffer</b>, and it’s already in your store from case 5.</p>
<p><b>Trap.</b> march stores distance along the ray. Triangles give depth along forward. They agree only in the centre of the screen. Before mixing them, convert: ray distance = depth ÷ (ray · forward).</p>`,
ex:`// A different problem: did the ball land inside a fenced square?
// Corners go anticlockwise. Left of every fence means inside.
const fence = [[0, 0], [10, 0], [10, 10], [0, 10]];
function inside(p) {
  return fence.every((a, i) => {
    const b = fence[(i + 1) % 4];
    return (b[0]-a[0]) * (p[1]-a[1]) - (b[1]-a[1]) * (p[0]-a[0]) >= 0;
  });
}
inside([3, 4]);    // true
inside([12, 4]);   // false`,
contract:`<ul><li><code>project(p, cam)</code> returns <code>[x, y, depth]</code> in case 1 screen units, or <code>null</code> when depth is under 0.05.</li><li><code>edge(ax, ay, bx, by, px, py)</code>.</li><li><code>fillTriangle(a, b, c, cols, rows, cellW, cellH, put)</code>: corners are <code>[x, y, depth]</code>, in either direction round. For each cell whose centre is covered, call <code>put(col, row, depth, wa, wb, wc)</code> with screen-space weights in corner order. Triangles that share an edge must never both claim a cell, or both skip it.</li></ul>`,
stub:`function project(p, cam) {
  return null;
}

function edge(ax, ay, bx, by, px, py) {
  return 0;
}

function fillTriangle(a, b, c, cols, rows, cellW, cellH, put) {

}
`,
trace:[['edge(0, 0, 4, 0, 0, 3) =',()=>edge(0,0,4,0,0,3)],['Eye at the origin facing forward, zoom 2. The x of point (3, 0, 6) on screen =',()=>project([3,0,6],{pos:[0,0,0],yaw:0,pitch:0,zoom:2})[0]],['Half way on screen between depth 2 and depth 6, the true depth =',()=>3]],
tests:[['edge is twice the signed area and flips with direction',()=>_near(edge(0,0,4,0,0,3),12)&&_near(edge(4,0,0,0,0,3),-12)&&_near(edge(1,1,3,3,2,2),0)],
['project undoes rayDir',()=>{const c={pos:[1,2,-3],yaw:.6,pitch:-.2,zoom:1.4};return[[0,0],[.5,-.3],[-1.1,.8]].every(([x,y])=>{const d=rayDir(x,y,c.yaw,c.pitch,c.zoom),q=project([c.pos[0]+d[0]*5,c.pos[1]+d[1]*5,c.pos[2]+d[2]*5],c);return q&&_near(q[0],x)&&_near(q[1],y)&&q[2]>0&&q[2]<=5.0001})}],
['A point behind you is refused',()=>project([0,0,-2],{pos:[0,0,0],yaw:0,pitch:0,zoom:1})===null],
['Two triangles make a square with no gap and no overlap, whichever way round',()=>{const s=.75,P=[[-s,-s,1],[s,-s,1],[s,s,1],[-s,s,1]];return[[[0,1,2],[0,2,3]],[[2,1,0],[0,2,3]],[[0,1,2],[3,2,0]],[[0,1,3],[1,2,3]]].every(ts=>{const n=Array(256).fill(0);ts.forEach(t=>fillTriangle(...t.map(i=>P[i]),16,16,1,1,(c,r)=>n[r*16+c]++));return n.every((v,k)=>{const c=k%16,r=k>>4,i=c>1&&c<14&&r>1&&r<14;return v===(i?1:0)})})}],
['Weights add to 1 and find the right corner',()=>{let ok=true,far=0;fillTriangle([-.9,-.9,1],[.9,-.9,1],[-.9,.9,1],40,40,1,1,(c,r,d,a,b,w)=>{if(!_near(a+b+w,1))ok=false;far=Math.max(far,b);const x=(c+.5)/20-1;if(Math.abs(-.9+b*1.8-x)>1e-6)ok=false});return ok&&far>.9}],
['Depth follows perspective, not a straight line',()=>{let d=0,N=0;fillTriangle([-.99,-.9,1],[.99,-.9,3],[0,.9,1.5],41,41,1,1,(c,r,z,a,b,w)=>{const e=1/(a/1+b/3+w/1.5);N++;d=Math.max(d,Math.abs(z-e))});return N>100&&d<1e-5}],
['A triangle partly off the screen never writes outside it',()=>{let bad=0,n=0;fillTriangle([-3,-2,1],[3,-2,1],[0,4,1],20,10,1,2,(c,r)=>{n++;if(c<0||r<0||c>19||r>9||c%1||r%1)bad++});return n>100&&!bad}]],
clues:['Start slow and right: test every cell on the screen. Make it faster after the checks pass.','If the whole triangle’s edge value is negative, the corners go clockwise. What two things could you swap?','For a cell exactly on an edge, look at the edge’s direction. The neighbour walks the same edge the other way. Find a yes or no question where the two always answer differently.'],
ask:['Why do the neighbours always disagree under your rule? Show it with one edge.','Where does 1 ÷ depth come from? Try it with two rails.','When would a ray method beat triangles, and the other way round?'],
reads:[['p',37],['p',124],['p',158],['p',163],['s','11.1.4.4'],['s','11.1.4.7'],['s','11.1.4.8']],
show:()=>{const C=64,R=26,n=C*R,z=new Float32Array(n).fill(Infinity),col=new Float32Array(n*3),t=Array(n).fill(' '),cam={pos:[0,.9,-4.2],yaw:0,pitch:-.2,zoom:1.6},V=[];for(let i=0;i<8;i++){const x=i&1?1:-1,y=i&2?1:-1,w=i&4?1:-1,a=.6;V.push([x*Math.cos(a)+w*Math.sin(a),y,w*Math.cos(a)-x*Math.sin(a)].map(v=>v*.8))}[[0,1,3,2],[4,5,7,6],[0,1,5,4],[2,3,7,6],[0,2,6,4],[1,3,7,5]].forEach((f,i)=>{const q=f.map(k=>project(V[k],cam));[[0,1,2],[0,2,3]].forEach(T=>fillTriangle(...T.map(k=>q[k]),C,R,3,5,(c,r,d,a,b,w)=>{const k=r*C+c;if(d<z[k]){z[k]=d;col.set([[1,.5,.3],[1,.5,.3],[.3,.8,.7],[1,.9,.5],[.6,.5,1],[.5,.9,.4]][i],k*3);t[k]=RAMP[Math.round(2+7*Math.max(a,b,w))]}}))});return{cols:C,rows:R,chars:t.join(''),colors:col}}},

{id:9,t:'Planar reflection',needs:[3],story:'A shiny floor shows the scene reflected in it. For a flat mirror, the reflected ray direction has a closed form, and casting it gives what the floor sees. This case adds a reflective floor.',
q:'What does the floor see when I look at it?',
body:`<h3>9.1 The reflection vector</h3><p>Split the incoming arrow into two parts: along the normal, and along the surface. A mirror keeps the second and flips the first.</p>${eq('R = D − 2(N · D)N')}<p>Looking down and forward, D = (0, −0.6, 0.8), at a floor with N = (0, 1, 0): N · D = −0.6, so R = (0, −0.6 + 1.2, 0.8) = (0, 0.6, 0.8). Same forward speed, now going up. This is Eberly’s equation 20.2.</p>
<div data-fig="mirror"></div>
<h3>9.2 Derivation of the reflection formula</h3><p>Take away (N · D)N once and the arrow lies flat along the floor. Take it away again and it comes off the other side by the same amount.</p>
<h3>9.3 The Fresnel effect</h3><p>Look straight down at water and you see the bottom. Look across it and you see the sky. Reflection grows as your view flattens. That’s the <b>Fresnel</b> effect, and Christophe Schlick’s 1994 approximation is what games use:</p>${eq('F = f0 + (1 − f0)(1 − cos)⁵')}<p>f0 is the reflection when looking straight on: 0.02 for water, about 0.04 for most plain things, 0.5 and up for metals. cos is how directly you face the surface. With f0 = 0.04: straight on 0.04, at 60° from the normal 0.07, and edge on, 1.</p>
<h3>9.4 Casting the reflected ray</h3><p>Start at the hit point, lift off a little, and find the next surface along R. March works, and so does anything else. Store it in <b>a second buffer</b>, and the reflection relights with the same lamp. That’s how the demo does it.</p>
<h3>9.5 Rendering the scene mirrored</h3><p>For flat mirrors you can draw the whole scene again, mirrored through the floor, and blend it in. Eberly does this in §20.10. It’s cheap for triangles and only works for flat surfaces.</p>
<p>This case gives you one bounce. Case 21 goes all the way: a floor that is nothing but mirror, mirrors that see mirrors, and the path light takes.</p><p><b>Trap.</b> The reflected surface is lit and shined <i>as seen from the floor</i>, not from your eye. Use the bounce point as the eye when you relight the second buffer.</p>`,
ex:`// A different problem: a ball in a 2D arcade game hits a wall.
function bounceBall(v, wallNormal) {
  const into = v[0] * wallNormal[0] + v[1] * wallNormal[1];
  if (into >= 0) return v;                   // already leaving
  const soft = 0.8;                          // loses some speed
  return [v[0] - (1 + soft) * into * wallNormal[0],
          v[1] - (1 + soft) * into * wallNormal[1]];
}
bounceBall([3, -5], [0, 1]);   // [3, 4]`,
contract:`<ul><li><code>reflect(d, n)</code> returns the mirrored direction.</li><li><code>fresnel(cosine, f0)</code>.</li><li><code>bounce(p, d, n, scene)</code> returns <code>{dir, t}</code>: the mirrored direction, and how far it travels before it hits something. <code>t</code> is <code>Infinity</code> for a miss. It must not hit the surface it starts on.</li></ul>`,needs:[3,4],
stub:`function reflect(d, n) {
  return d;
}

function fresnel(cosine, f0) {
  return 1;
}

function bounce(p, d, n, scene) {
  return { dir: d, t: Infinity };
}
`,
trace:[['D = (0.8, −0.6, 0), N = (0, 1, 0). The y part of R =',()=>reflect([.8,-.6,0],[0,1,0])[1]],['fresnel with cosine 1 and f0 = 0.04 =',()=>fresnel(1,.04)],['fresnel with cosine 0.5 and f0 = 0.04 (2 decimals) =',()=>Math.round(fresnel(.5,.04)*100)/100]],
tests:[['Looking down at a floor bounces up and keeps going forward',()=>_same(reflect([0,-.6,.8],[0,1,0]),[0,.6,.8])],
['Length is kept on a tilted mirror, and bouncing twice returns you',()=>{const n=[.6,.8,0],d=[.48,-.6,.64],r=reflect(d,n);return _near(Math.hypot(...r),Math.hypot(...d))&&_same(reflect(r,n),d)}],
['Fresnel starts at f0 and reaches 1 edge on',()=>_near(fresnel(1,.2),.2)&&_near(fresnel(0,.2),1)&&_near(fresnel(.5,.04),.07)],
['A bounce from an empty floor hits nothing, not the floor',()=>bounce([0,0,0],[0,-.6,.8],[0,1,0],p=>p[1]).t===Infinity],
['A bounce finds the ball above the floor at the right distance',()=>{const s=p=>Math.min(p[1],Math.hypot(p[0],p[1]-3,p[2]-4)-1),b=bounce([0,0,0],[0,-.6,.8],[0,1,0],s);return _near(b.t,4,.05)&&_same(b.dir,[0,.6,.8])}]],
clues:['Draw D arriving and N standing up. Mark the part of D that runs along N. What sign does it have?','For fresnel, work out what is inside the bracket when you look straight on.','If bounce returns t near zero, you’ve met this bug before. Which case?'],
ask:['What does reflect do if n isn’t unit length?','Which is cheaper for a floor: a second march per cell, or drawing the scene twice?','The second buffer goes stale when the camera moves, but not when the lamp does. Why?'],
reads:[['p',933],['p',935],['s','11.3.3.3'],['s','11.3.1.4']],also:'Schlick’s formula is from “An Inexpensive BRDF Model for Physically-based Rendering”, 1994.',
show:()=>_art(64,26,(x,y)=>{const l=Math.hypot(x*.55,y*.55-.12,1),d=[x*.55/l,(y*.55-.12)/l,1/l],o=[0,1,-4],hit=(o,d)=>{let b=Infinity,v=0;[[-.8,.8,.3,.8],[1,.5,-.2,.5]].forEach(([cx,cy,cz,r])=>{const p=[o[0]-cx,o[1]-cy,o[2]-cz],h=p[0]*d[0]+p[1]*d[1]+p[2]*d[2],q=h*h-(p[0]**2+p[1]**2+p[2]**2-r*r);if(q>0){const t=-h-Math.sqrt(q);if(t>.001&&t<b){b=t;v=.12+.85*Math.max(0,(-.5*(p[0]+d[0]*t)+.7*(p[1]+d[1]*t)-.5*(p[2]+d[2]*t))/r)}}});return v};const v=hit(o,d);if(v)return v;if(d[1]>-.01)return .04;const t=-o[1]/d[1],p=[o[0]+d[0]*t,0,o[2]+d[2]*t],c=((Math.floor(p[0]*1.5)+Math.floor(p[2]*1.5))&1?.16:.06);return c+hit(p,reflect(d,[0,1,0]))*Math.min(1,.25+fresnel(-d[1],.04))})},

{id:10,t:'Indirect light',needs:[3],story:'Direct lighting accounts for light that reaches a surface in one step from a lamp. In a real room, light also bounces: a red wall tints a white ceiling. This case estimates one bounce with Monte Carlo integration over the hemisphere.',
q:'If light can come from anywhere, how do I add up everywhere?',
body:`<h3>10.1 Monte Carlo integration</h3><p>Every point receives light from every direction above it. That’s an endless sum. James Kajiya wrote it down in 1986 as the rendering equation. You can’t finish it, but you can <b>sample</b> it: pick directions at random, see what’s there, and average. That’s <b>Monte Carlo</b>, named after the casino.</p>
<h3>10.2 Variance and convergence</h3><p>The noise falls with the square root of the number of samples. 4 times the work halves the noise. 100 times the work gives a tenth. This is why path tracers start grainy and clear up while you stand still.</p>
<div data-fig="average"></div>
<h3>10.3 Progressive accumulation</h3><p>You don’t need to keep every sample. Move the old average a little towards the new one:</p>${eq('new = old + (sample − old) / count')}<p>Average of 2, 4 and 9, one at a time: 2, then 3, then 3 + (9 − 3)/3 = 5. Correct, with one number in memory. When the camera moves, set count back to 1.</p>
<h3>10.4 Importance sampling</h3><p>Light arriving flat counts for little, because of Lambert. So don’t waste rays there. Pick directions in proportion to their cosine, and the cosine cancels out of the sum. Less noise for free.</p><p>There’s a lovely trick. Pick a random point on a unit ball, <b>add the normal</b>, and make the result unit length. That is exactly the cosine spread.</p>
<h3>10.5 Uniform sampling on a sphere</h3><p>From two random numbers r1 and r2, each 0 to 1:</p>${eq('z = 1 − 2·r1','a = 2π·r2','s = √(1 − z²)')}<p>Then the point is (s·cos a, s·sin a, z). Archimedes proved why it’s even: slices of a ball of equal height have equal area.</p>
<h3>10.6 Path tracing, step by step</h3><ol><li>Find the surface. If it glows, add its glow, times whatever colour has survived so far.</li><li>Multiply the surviving colour by the surface colour.</li><li>Pick a cosine direction. Go there. Repeat a few times.</li><li>Add the result to the cell’s running average.</li></ol><p>Red light on the ceiling, soft shadows and dark corners all appear, and you wrote none of them.</p>
<p><b>For the game:</b> don’t run this live. Run it while the player stands still, or run it once and store the bounce light with the walls.</p>`,
ex:`// A different problem: measure pi by throwing darts.
let inside = 0;
const darts = 100000;
for (let i = 0; i < darts; i++) {
  const x = Math.random() * 2 - 1, y = Math.random() * 2 - 1;
  if (x * x + y * y < 1) inside++;       // landed in the circle
}
4 * inside / darts;   // about 3.14, a little different every run`,
contract:`<ul><li><code>hemisphere(n, r1, r2)</code> returns a unit direction on the side n points to, cosine-weighted.</li><li><code>blend(old, sample, count)</code> returns the new average. <code>count</code> includes this sample.</li></ul>`,
stub:`function hemisphere(n, r1, r2) {
  return n;
}

function blend(old, sample, count) {
  return sample;
}
`,
trace:[['Average so far 6 after 3 samples. The 4th is 10. New average =',()=>blend(6,10,4)],['25 times the samples cuts the noise to what fraction?',()=>.2],['r1 = 0.25. The z on the ball =',()=>.5]],
tests:[['blend matches a plain average',()=>{let a=0;[2,4,9,1].forEach((v,i)=>a=blend(a,v,i+1));return _near(a,4)}],
['Directions are unit length and never go below the surface',()=>{for(const n of[[0,1,0],[0,0,-1],[.6,0,.8]])for(let i=0;i<500;i++){const d=hemisphere(n,(i*.618)%1,(i*.414)%1);if(!_near(Math.hypot(...d),1,1e-4)||d[0]*n[0]+d[1]*n[1]+d[2]*n[2]<-1e-6)return false}return true}],
['They lean towards the normal by the right amount (average cosine ⅔)',()=>{let s=0;const N=20000;for(let i=0;i<N;i++)s+=hemisphere([0,1,0],(i+.5)/N,(i*.6180339)%1)[1];return Math.abs(s/N-2/3)<.01}],
['They favour no side',()=>{let x=0,z=0;const N=20000;for(let i=0;i<N;i++){const d=hemisphere([0,1,0],(i+.5)/N,(i*.6180339)%1);x+=d[0];z+=d[2]}return Math.abs(x/N)<.01&&Math.abs(z/N)<.01}]],
clues:['For blend, check count = 1. What must the old value do?','Build the ball point first and check its length is 1. Only then add the normal.','If the average cosine comes out at ½, your directions are even, not cosine-weighted. What did you skip?'],
ask:['Why may you leave the cosine out of the sum when you choose directions this way?','What happens if the ball point lands exactly opposite the normal? How likely is it?','Where would you store bounce light for the TRIPLE BLACK stations, so the phone never computes it?'],
reads:[['s','11.1.3.1'],['s','11.3.3'],['s','11.3.3.2']],also:'James T. Kajiya, “The Rendering Equation”, SIGGRAPH 1986.',
show:()=>{let q=1;const r=()=>(q=(q*16807)%2147483647)/2147483647;return _art(64,26,(x,y)=>{const l=Math.hypot(x*.6,y*.6-.4,1),d=[x*.6/l,(y*.6-.4)/l,1/l];if(d[1]>-.01)return .8;const t=-2/d[1],p=[d[0]*t,0,-3.8+d[2]*t];let a=0;for(let i=1;i<=48;i++){const h=hemisphere([0,1,0],r(),r());let open=1;for(const c of[[-.7,.7,0,.7],[.9,.45,.2,.45]]){const o=[p[0]-c[0],-c[1],p[2]-c[2]],b=o[0]*h[0]+o[1]*h[1]+o[2]*h[2];if(b<0&&b*b-(o[0]**2+o[1]**2+o[2]**2-c[3]**2)>0)open=0}a=blend(a,open,i)}return a*a*.9})}},

{id:11,t:'More detail per character',needs:[],story:'A terminal has a fixed number of cells. To show more detail, each character has to carry more information: shape matching from case 2, sub-cell sampling, colour, and dithering. This case compares those methods.',
q:'How do I put more picture into the same number of characters?',
body:`<h3>11.1 Four ways to gain detail</h3><ol><li><b>Shape</b> (case 2). Six facts per letter in place of one.</li><li><b>More samples.</b> Look several times inside each cell and average, so thin things stop flickering.</li><li><b>Better brightness.</b> Use the whole range the eye has, not the range the maths happens to give.</li><li><b>Smaller cells.</b> 120 columns has 2.25 times the cells of 80, and needs 2.25 times the work.</li></ol>
<h3>11.2 Supersampling</h3><p>Split the cell into n × n small boxes and take the <b>middle</b> of each. For n = 2 that is 0.25 and 0.75 each way. It’s case 1 again, at a smaller size. Gregory calls this supersampling, and the cost is n² times the work.</p>
<h3>11.3 Tone mapping</h3><p>Two lamps can add up to 3.0. Clamp it and bright areas turn to flat paper. <b>Tone mapping</b> squeezes every brightness into 0 to 1. The simplest is Reinhard’s:</p>${eq('out = v / (1 + v)')}<p>1 becomes 0.5. 3 becomes 0.75. Nothing ever reaches 1, so detail survives in the brights.</p>
<h3>11.4 Gamma and the sRGB curve</h3><p>Send a screen half the number and you get about a fifth of the light. To show half the light, send 0.5^(1/2.2) = 0.73. That’s <b>gamma</b>. Do all lighting maths in real light, then encode once, at the very end. Skip it and everything looks muddy and too dark, which is most of what’s wrong with homemade renderers.</p>
<h3>11.5 Letters only: separating colour from shape</h3><p>With no coloured blocks behind the text, a letter has two jobs. Its <b>ink</b> says how bright. Its <b>colour</b> says which hue. If you dim both, dark areas vanish twice. So split them: ink is the largest of r, g and b, and the letter’s colour is r, g and b divided by that.</p><p>(0.4, 0.2, 0.1) becomes ink 0.4 with colour (1, 0.5, 0.25). Multiply them back and you lose nothing.</p>
<h3>11.6 Moving the work to the GPU</h3><p>Your phone has a chip that runs one small program on every pixel at the same time. Here is a complete one. It isn’t your renderer, only stripes:</p><pre>#version 300 es
precision highp float;
out vec4 color;
void main() {
  float s = step(0.5, fract(gl_FragCoord.x / 16.0));
  color = vec4(vec3(s), 1.0);      // runs once per pixel
}</pre><p>The same four ideas move across: march becomes a loop in the shader, your store becomes textures, relight reads them, and a last pass looks up letters in a picture of the alphabet. Get it right in plain JavaScript first. The checks here don’t cover shaders, so you’d compare the two pictures by eye.</p>`,
ex:`// A different problem: record loud music without clipping.
const loud = [0.2, 0.9, 1.8, 4.0];
loud.map(v => Math.min(1, v));                 // [0.2, 0.9, 1, 1]  two notes merged
loud.map(v => 1 - Math.exp(-v)).map(v => +v.toFixed(2));
                                               // [0.18, 0.59, 0.83, 0.98]  all distinct`,
contract:`<ul><li><code>subCells(n)</code> returns n × n pairs <code>[u, v]</code>, the middles of the small boxes, each from 0 to 1, row by row.</li><li><code>toneMap(v)</code> is Reinhard’s formula.</li><li><code>encode(v)</code> applies gamma 2.2 to a value from 0 to 1.</li><li><code>splitColor(rgb)</code> returns <code>[ink, r, g, b]</code>. Black returns four zeros.</li></ul>`,
stub:`function subCells(n) {
  return [[0.5, 0.5]];
}

function toneMap(v) {
  return v;
}

function encode(v) {
  return v;
}

function splitColor(rgb) {
  return [1, rgb[0], rgb[1], rgb[2]];
}
`,
trace:[['subCells(2): the u of the second pair =',()=>subCells(2)[1][0]],['toneMap(4) =',()=>toneMap(4)],['splitColor(0.2, 0.5, 0.1): the green part of the colour =',()=>splitColor([.2,.5,.1])[2]]],
tests:[['One sample sits in the middle, four sit at the quarters',()=>_same(subCells(1)[0],[.5,.5])&&_same(subCells(2).flat(),[.25,.25,.75,.25,.25,.75,.75,.75])],
['For any n, the samples average to the centre',()=>[3,4,5].every(n=>{const s=subCells(n);return s.length===n*n&&_near(s.reduce((a,p)=>a+p[0],0)/s.length,.5)&&_near(s.reduce((a,p)=>a+p[1],0)/s.length,.5)&&s.every(p=>p[0]>0&&p[0]<1)})],
['Tone mapping keeps order, keeps 0, and never reaches 1',()=>_near(toneMap(0),0)&&_near(toneMap(1),.5)&&toneMap(9)>toneMap(8)&&toneMap(1000)<1],
['Encoding lifts the middle and leaves the ends',()=>_near(encode(0),0)&&_near(encode(1),1)&&_near(encode(.5),.7297,.001)],
['Splitting loses nothing, and black is safe',()=>{const c=[.4,.2,.1],s=splitColor(c);return _near(Math.max(s[1],s[2],s[3]),1)&&[0,1,2].every(i=>_near(s[0]*s[i+1],c[i]))&&_same(splitColor([0,0,0]),[0,0,0,0])}]],
clues:['For subCells, look at your own cellToScreen. Which part of it finds a middle?','Test encode with 0 and 1 first. If either moves, the formula is wrong.','What should splitColor do before it divides?'],
ask:['Why must gamma come last, after tone mapping?','Which of the four ways gives you the most for the least work in the TRIPLE BLACK stations?','Why does dimming both ink and colour crush the shadows?'],
reads:[['s','11.2.6.1'],['s','11.3.2']],also:'Reinhard and others, “Photographic Tone Reproduction for Digital Images”, 2002.',
show:()=>_art(64,26,(x,y)=>{const f=(x,y)=>{const a=Math.atan2(y,x),r=Math.hypot(x,y);return r<.9&&Math.sin(a*14)>0?2.5*(1-r*.7):0};const h=2/26,w=h*.6;let v;if(x<0)v=Math.min(1,f(x+.95>0?x+.75:9,y));else{v=0;const s=subCells(4);for(const[a,b]of s)v+=f(x-.75+(a-.5)*w,y+(b-.5)*h);v=encode(toneMap(v/s.length))}return v}),showNote:'Left: one sample, clamped. Right: your sixteen samples, tone mapped and encoded.'},

{id:12,t:'Positional sound',needs:[],story:'Two ears locate a sound by the difference in arrival time and loudness between them, and a room adds echoes and reverberation. This case computes panning, delay and a first echo from positions in the scene.',
q:'What do my ears need so that I know where a sound is, and what kind of room I’m in?',
body:`<h3>12.1 Distance attenuation of sound</h3><p>Sound pressure falls with distance, not distance squared. Twice as far is half the amplitude, which is 6 decibels down. Below some <b>near</b> distance, hold it at full, or it explodes the way light did.</p>${eq('loudness = near / d   (for d beyond near)')}<p>Light power falls with the square, and sound amplitude doesn’t. They’re consistent: power is amplitude squared.</p>
<h3>12.2 Interaural time and level differences</h3><p>Use your camera. Take the arrow from your head to the sound. Dot it with right, dot it with forward. The angle between is <code>Math.atan2(right part, forward part)</code>. Zero is ahead, positive is to your right.</p>
<h3>12.3 Constant-power panning</h3><p>Send half to each ear in the middle and the sound dips as it passes the centre. Loudness follows power, the square. So keep L² + R² = 1. A quarter circle does that by itself, since cos² + sin² = 1. Gregory calls this the constant power pan law.</p><p>In the middle each ear gets 0.707, not 0.5.</p>
<div data-fig="pan"></div>
<h3>12.4 Early reflections and reverberation</h3><p>A wall is a mirror for sound. To find the echo, reflect the <b>source</b> through the wall and draw a straight line from that image source to your ear. The length of that line is how far the echo travelled.</p><p>Source at x = 2, you at x = 0, wall at x = 5. The image source is at x = 8. The echo travels 8 m. At 343 metres a second it arrives after 23 ms, and the direct sound after 6 ms.</p><p>The first few echoes tell you the size of the room. After that they merge into <b>reverb</b>, a tail that fades. Tiles give a long bright one, coats give a short dull one.</p>
<h3>12.5 Priorities for realistic sound</h3><ol><li>Distance and direction from the real positions in your scene.</li><li>First echoes from the nearest walls. You already have the walls.</li><li>High notes lost with distance and behind corners: a low-pass filter. Use your shadow ray to find out if something is in the way.</li><li>A reverb tail per room, blended as you walk between rooms.</li></ol><p>Your site already makes its sounds live with WebAudio, so these numbers can plug straight in.</p>`,
ex:`// A different problem: how far away is the storm?
function stormDistance(secondsAfterFlash) {
  return secondsAfterFlash * 343 / 1000;     // kilometres
}
stormDistance(9);   // about 3.1 km

// Adding powers: two equal, unrelated sounds are 1.41 times the amplitude.
Math.hypot(1, 1);   // 1.414`,
contract:`<ul><li><code>loudness(d, near)</code> is 1 up to near, then falls.</li><li><code>bearing(ear, yaw, source)</code> returns radians, positive to the right. Ignore height.</li><li><code>pan(angle)</code> returns <code>[left, right]</code> for angles from −π/2 (full left) to π/2 (full right).</li><li><code>echo(ear, source, wallX)</code> returns <code>{distance, delay}</code> for a wall standing at x = wallX. Delay is in seconds, at 343 m/s.</li></ul>`,
stub:`function loudness(d, near) {
  return 1;
}

function bearing(ear, yaw, source) {
  return 0;
}

function pan(angle) {
  return [0.5, 0.5];
}

function echo(ear, source, wallX) {
  return { distance: 0, delay: 0 };
}
`,
trace:[['loudness at 8 m with near = 2 =',()=>loudness(8,2)],['Straight ahead: what does the left ear get? (3 decimals)',()=>pan(0)[0]],['Ear at x = 1, source at x = 3, wall at x = 4, same depth. The echo travels',()=>echo([1,0,0],[3,0,0],4).distance]],
tests:[['Full volume up close, then half for each doubling',()=>loudness(.2,1)===1&&loudness(1,1)===1&&_near(loudness(2,1),.5)&&_near(loudness(8,2),.25)],
['Right is positive, left is negative, ahead is zero',()=>_near(bearing([0,0,0],0,[3,0,0]),Math.PI/2)&&_near(bearing([0,0,0],0,[-3,5,3]),-Math.PI/4)&&_near(bearing([1,0,1],0,[1,0,9]),0)],
['Turning your head moves the sound',()=>_near(bearing([0,0,0],Math.PI/2,[5,0,0]),0)&&_near(bearing([0,0,0],Math.PI/2,[0,0,5]),-Math.PI/2)],
['Panning keeps the same power at every angle',()=>{for(let a=-Math.PI/2;a<=Math.PI/2;a+=.1){const[l,r]=pan(a);if(!_near(l*l+r*r,1)||l<-1e-9||r<-1e-9)return false}return _same(pan(-Math.PI/2),[1,0])&&_same(pan(Math.PI/2),[0,1])}],
['The echo takes the mirrored path, on a slant too',()=>{const e=echo([0,0,0],[2,0,6],5);return _near(e.distance,10)&&_near(e.delay,10/343)&&_near(echo([0,0,0],[-2,0,0],-5).distance,8)}]],
clues:['For pan, full left is 0 and full right is a quarter circle. How do you turn −90° to 90° into 0° to 90°?','For echo, put the source, the wall and the image source on one line. How far is each from the wall?','bearing needs your camera’s right and forward, seen from above. You derived them in case 3.'],
ask:['Why does a straight half-and-half pan sound quieter in the middle?','How would you use your shadow function to muffle a sound behind a pillar?','Which two walls of a TRIPLE BLACK platform matter most for its echo?'],
reads:[['s','14.1.3.1'],['s','14.1.3.4'],['s','14.4.3'],['s','14.4.4.2'],['s','14.4.5']],sound:()=>[-3,-2,-1,0,1,2,3].map(i=>{const s=[i*1.5,0,3],d=Math.hypot(s[0],3),p=pan(bearing([0,0,0],0,s)),e=echo([0,0,0],s,7);return{l:p[0]*loudness(d,2),r:p[1]*loudness(d,2),at:d/343,e:loudness(e.distance,2),eat:e.delay}})},

{id:13,t:'Movement and collision',needs:[3],story:'Player movement must run at the same speed at any frame rate, and a player who walks into a wall at an angle should slide along it, not stop dead. This case covers fixed-timestep movement and collision against boxes.',
q:'How do I turn a pressed key into a step that a wall can refuse?',
body:`<h3>13.1 Frame-rate independence</h3><p>Move 0.1 metres a frame, and a 120 Hz phone walks twice as fast as a 60 Hz one. Work in seconds instead: step = speed × Δt. At 3 metres a second and 50 ms, that’s 0.15 m.</p><p>If the app was paused, Δt might be ten seconds, and you’d step through a wall. Cap it. Gregory covers the same problem with breakpoints.</p>
<h3>13.2 Input to velocity</h3><p>Forward minus back gives −1, 0 or 1. Right minus left gives the other. Use your camera’s flat forward and right arrows so that “forward” means where you face.</p><p><b>Trap.</b> Forward and right together make an arrow of length 1.41, so diagonal walking is 41% faster. Players find that within a minute. Scale it back to length 1.</p>
<h3>13.3 The player as a circle</h3><p>A single point would put your eye inside the brick. Give yourself a radius. You touch a wall when the distance from your scene function is less than that radius. You already wrote the collision system. It’s <code>scene(p)</code>.</p>
<h3>13.4 Sliding collision response</h3><p>Take the step, then check. If you’re too close by some amount, push straight back out along the wall’s normal by that amount. The part of your step that ran along the wall survives. That’s sliding, and it needs no special case.</p><p>Wall at x = 5, radius 0.5. From x = 4.4 you step (0.3, 0, 0.2) and land at 4.7. The distance is 0.3, so you’re 0.2 too close. Push back 0.2: x = 4.5, and your 0.2 along z is kept.</p><p>In a corner, pushing off one wall can push you into the other. Do it three or four times.</p><p><b>Leave the floor out</b> of the scene you walk against, or it will push you into the air.</p>
<h3>13.5 Tunnelling and sub-stepping</h3><p>If one step is longer than your radius, you could jump a thin wall between checks. Split long steps into short ones.</p>
<h3>13.6 Choosing what to interact with</h3><p>Of everything within reach, choose the one nearest the centre of your view: the largest dot product with your look direction. Ignore anything outside a narrow cone, so you can’t open a door behind you.</p>
<h3>13.7 The game loop</h3><p>Read keys. Step the world by Δt. Rebuild the store if the camera moved. Relight. Choose letters. Draw. That’s a game.</p>`,
ex:`// A different problem: keep a lift inside its shaft.
function rideLift(y, speed, dt, bottom, top) {
  dt = Math.min(dt, 0.1);                   // a long pause is not a long ride
  y += speed * dt;
  if (y > top) y -= (y - top);              // push back by the overlap
  if (y < bottom) y += (bottom - y);
  return y;
}
rideLift(9.95, 2, 0.05, 0, 10);   // 10
rideLift(5, 2, 30, 0, 10);        // 5.2, not 65`,
contract:`<ul><li><code>walk(keys, yaw, speed, dt)</code> returns a step <code>[dx, 0, dz]</code>. <code>keys</code> has true or false for <code>forward, back, left, right</code>. Cap dt at 0.1.</li><li><code>slide(pos, step, radius, scene)</code> returns the new position. It must never end closer than radius to a surface.</li><li><code>lookingAt(pos, dir, things, reach)</code>: <code>things</code> is a list of <code>{pos}</code>. Return the index nearest the centre of view, within reach and within a cosine of 0.9, or −1.</li></ul>`,needs:[3,4],
stub:`function walk(keys, yaw, speed, dt) {
  return [0, 0, 0];
}

function slide(pos, step, radius, scene) {
  return pos;
}

function lookingAt(pos, dir, things, reach) {
  return -1;
}
`,
trace:[['Speed 4, dt 0.02, forward only, yaw 0. dz =',()=>walk({forward:true},0,4,.02)[2]],['Same, with forward and right held. dz (3 decimals) =',()=>walk({forward:true,right:true},0,4,.02)[2]],['Wall at x = 5, radius 0.5. From x = 4.2, step 0.6. You end at x =',()=>Math.round(slide([4.2,0,0],[.6,0,0],.5,p=>5-p[0])[0]*1000)/1000]],
tests:[['Forward follows your yaw',()=>_same(walk({forward:true},0,2,.05),[0,0,.1])&&_same(walk({forward:true},Math.PI/2,2,.05),[.1,0,0])&&_same(walk({right:true},0,2,.05),[.1,0,0])],
['Diagonal is no faster, and opposite keys cancel',()=>_near(Math.hypot(...walk({forward:true,right:true},.7,3,.05)),.15)&&_same(walk({forward:true,back:true},1,3,.05),[0,0,0])&&_same(walk({},1,3,.05),[0,0,0])],
['A long pause doesn’t throw you across the map',()=>_near(walk({forward:true},0,3,20)[2],.3)],
['You slide along a wall and keep the sideways part',()=>{const p=slide([4.4,0,0],[.3,0,.2],.5,p=>5-p[0]);return _near(p[0],4.5,.01)&&_near(p[2],.2,.01)}],
['Open space leaves your step alone',()=>_same(slide([0,0,0],[.1,0,.2],.3,()=>9),[.1,0,.2])],
['In a corner you stop instead of shaking',()=>{const s=p=>Math.min(5-p[0],5-p[2]);let p=[4,0,4];for(let i=0;i<30;i++){p=slide(p,[.1,0,.1],.5,s);if(s(p)<.495)return false}return _near(p[0],4.5,.02)&&_near(p[2],4.5,.02)}],
['Round a pillar you never enter it',()=>{const s=p=>Math.hypot(p[0],p[2])-1;let p=[-3,0,.2];for(let i=0;i<80;i++){p=slide(p,[.1,0,0],.4,s);if(s(p)<.395)return false}return p[0]>1}],
['E picks what you face, within reach',()=>{const T=[{pos:[0,0,5]},{pos:[.2,0,2]},{pos:[0,0,-1]},{pos:[3,0,1]}];return lookingAt([0,0,0],[0,0,1],T,3)===1&&lookingAt([0,0,0],[0,0,1],T,9)===0&&lookingAt([0,0,0],[0,1,0],T,9)===-1}]],
clues:['Write walk without yaw first. Then swap the plain axes for your camera’s flat ones.','Too close by how much? Say it as radius minus something.','If the corner check fails, print your position after each push. Who moved you last?'],
ask:['Why push along the normal and not straight back the way you came?','What speed would let you pass through a wall 0.2 thick at 30 frames a second?','Why should the floor be left out, and how would you add stairs?'],
reads:[['s','8.5.2'],['s','8.5.5'],['s','9.5.4.1'],['s','13.5.3.6'],['p',663]],
show:()=>{const s=p=>Math.min(Math.hypot(p[0]+.5,p[2])-.5,Math.hypot(p[0]-1,p[2]-.35)-.35,1-Math.abs(p[2])),C=64,R=26,t=[];_each(C,R,(x,y)=>t.push(s([x,0,y])<0?'#':' '));for(const z of[-.6,-.1,.12,.5]){let p=[-1.4,0,z];for(let i=0;i<150;i++){p=slide(p,[.03,0,0],.08,s);const c=Math.floor((p[0]/(C*.6/R)+1)/2*C),r=Math.floor((1-p[2])/2*R);if(c>=0&&c<C&&r>=0&&r<R&&t[r*C+c]===' ')t[r*C+c]='o'}}return{cols:C,rows:R,chars:t.join('')}},showNote:'Seen from above. Four walkers all press right. Your slide decides where they go.'},

{id:14,t:'Two outputs from one engine',needs:[],story:'The same engine can draw to a terminal and to a web page. This case separates the renderer from its output so that a frame can be sent to either one.',
q:'How does the same world speak to a terminal and to a web page?',
body:`<h3>14.1 Separating the renderer from output</h3><p>Your engine should return letters and colours, and know nothing about screens. Then a terminal, a web page and a test are three small readers of the same answer. The workshop already works that way: your <code>frame</code> gets time and keys, and gives back <code>{chars, colors}</code>.</p>
<h3>14.2 Terminal escape codes</h3><p>A terminal reads plain letters, plus <b>escape codes</b>: the ESC character (code 27, written <code>\\x1b</code>) followed by instructions.</p><ul><li><code>\\x1b[H</code> puts the cursor at the top left</li><li><code>\\x1b[38;2;255;128;0m</code> makes the next letters orange</li><li><code>\\x1b[0m</code> goes back to normal</li><li><code>\\x1b[?25l</code> hides the cursor, and <code>\\x1b[?1049h</code> opens a clean second screen</li></ul>
<h3>14.3 Flicker and double buffering</h3><p>Don’t clear the screen. Go to the top left and write over the old frame, in <b>one</b> write. Thousands of small writes are what make terminals crawl.</p>
<h3>14.4 Sending only changes</h3><p>A colour code is up to 19 characters, for one letter. At 80 × 40 that’s 60 KB a frame. But neighbours often share a colour, so send a code only when it changes. Rounding colours to steps of 8 makes more neighbours match, and nobody can see it.</p><p>Spaces have no ink, so their colour never matters. Skip codes for them.</p>
<h3>14.5 Output to a terminal</h3><p>The workshop has a button that gives you one file. Save it as <code>hall.mjs</code> and run <code>node hall.mjs</code>. It works in Windows Terminal, on a Mac and on Linux. On a phone you need a terminal app that can run Node, such as Termux on Android. Terminals don’t say when a key is released, so the runner treats a press as held for a moment.</p><p>Your C version in the terminal track can follow. You’ll be translating something you understand.</p>
<h3>14.6 Output to the web page</h3><p>The old engine is one class in <code>js/tb/engine3d.mjs</code>. The site talks to it through a few methods: <code>setWorld</code>, <code>resize</code>, <code>render</code>, <code>pick</code>, <code>project</code>, and <code>load</code>, <code>live</code> and <code>paint</code> for pictures. <b>Keep those names and replace what’s behind them.</b> The stations won’t know.</p><ol><li><b>Make a branch</b> and take a screenshot of every platform, so you can compare.</li><li><b>Split shade() in two.</b> The half that finds position, normal and colour fills your store. The half that loops over lamps becomes your relight.</li><li><b>Keep the exact box test.</b> The stations are lists of boxes, and solving is faster than marching for those. Your store doesn’t mind who fills it.</li><li><b>Add shadows</b>, using the same box test and only for the few lamps nearest you.</li><li><b>Bring back reflections on phones.</b> Store them in a second buffer and rebuild it only when the camera moves.</li><li><b>Go letters only.</b> In <code>draw()</code>, remove the coloured blocks and the glow behind the text, and use splitColor and pickGlyph.</li><li><b>Skip boxes early.</b> Sort the world into chunks along the platform and test only the chunks a ray can reach.</li></ol><p>Do one step per commit. After each, every platform must still load.</p><p>That’s the by-hand route, and it teaches you the old engine. Cases 15 to 20 take the other route: build a station of your own in the workshop, then swap it in with one changed line.</p>`,
ex:`// A different problem: squeeze a row of repeated bulbs into a short message.
function runs(text) {
  let out = '', i = 0;
  while (i < text.length) {
    let j = i;
    while (text[j] === text[i]) j++;     // walk to where it changes
    out += (j - i) + text[i];
    i = j;
  }
  return out;
}
runs('****--***');   // '4*2-3*'`,
contract:`<p><code>toAnsi(chars, colors, cols, rows)</code> returns one string. <code>chars</code> is a string of cols × rows letters. <code>colors</code> holds three numbers from 0 to 1 per letter, or is <code>null</code>.</p><ul><li>Rows are joined with <code>\\n</code>, with none after the last.</li><li>Use only letters from code 32 to 126. Replace anything else with a space.</li><li>Send a colour code only when the colour changes, never for a space. End with <code>\\x1b[0m</code> if you sent any.</li></ul>`,
stub:`function toAnsi(chars, colors, cols, rows) {
  return '';
}
`,
trace:[['0.5 as a colour from 0 to 255, rounded =',()=>128],['Six orange letters, then four blue. How many colour codes?',()=>(toAnsi('aaaaaabbbb',[...Array(6).fill([1,.5,0]).flat(),...Array(4).fill([0,0,1]).flat()],10,1).match(/\x1b\[38/g)||[]).length],['The printable ASCII letters run from 32 to 126. How many is that?',()=>95]],
tests:[['Plain text comes out in rows',()=>toAnsi('abcdef',null,3,2)==='abc\ndef'],
['Strip the codes and the picture is intact',()=>{const t='Hall  @#/~ lamp.';return toAnsi(t,Array.from({length:48},(_,i)=>(i*37%10)/10),8,2).replace(/\x1b\[[0-9;]*m/g,'')===t.slice(0,8)+'\n'+t.slice(8)}],
['Colours are right, in the right order',()=>toAnsi('x',[1,.5,0],1,1)==='\x1b[38;2;255;128;0mx\x1b[0m'],
['A repeated colour is sent once',()=>(toAnsi('abcdefgh',Array(8).fill([.2,.4,.6]).flat(),4,2).match(/\x1b\[38/g)||[]).length===1],
['Spaces never cost a code',()=>(toAnsi('a  a',[1,0,0, 0,1,0, 0,0,1, 1,0,0],4,1).match(/\x1b\[38/g)||[]).length===1],
['Nothing outside ASCII gets through',()=>{const o=toAnsi('a\u2588\u00e9\tb',null,5,1);return o==='a   b'}]],
clues:['Which one thing must you remember from the previous letter?','Do it without colour first and pass the first check.','What should “the last colour sent” be before you’ve sent any?'],
ask:['Why is one big write better than many small ones?','How many bytes did your change-only rule save on a real frame? Measure it.','Which part of your engine would have to change for a third kind of screen?'],
reads:[['s','8.2'],['s','11.1.4.6'],['s','10.8']],also:'Check escape codes against Microsoft’s “Console Virtual Terminal Sequences” page before relying on them in Windows Terminal.'}
]})();
