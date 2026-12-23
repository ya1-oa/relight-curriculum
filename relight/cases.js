// Cases 2 to 14. Text, contracts, paper traces and checks. The checks test behaviour; the learner writes the functions.
window.CASES=(()=>{
const mx=(c,...v)=>`<span class="mx c${c}">${v.map(x=>`<i>${x}</i>`).join('')}</span>`;
const eq=(...a)=>`<div class="scroll eq">${a.map(x=>x[0]==='<'?x:`<span>${x}</span>`).join('')}</div>`;
return [
{id:2,t:'Choosing characters by shape',story:`Most ASCII renderers choose a character by brightness alone, from a short ramp such as .:-=+*#%@. A / and a - can hold the same amount of ink and point different ways, so edges come out ragged. This case matches each character to the picture by where its ink sits. The method is Alex Harri’s, with a simpler grid, and the distance is Gregory’s magnitude of a vector (section 5.2.4.3) in six dimensions.`,
q:`Which of the 95 printable characters has its ink in the same places as this piece of the picture?`,
body:`<h3>2.1 The characters</h3><p>ASCII has 128 codes. Codes 0 to 31 and 127 are control codes. The other 95, from 32 to 126, print: a space and 94 marks. This course uses only those.</p>
<p>A ramp of ten characters maps brightness to one of ten steps and nothing else. Suppose a cell is dark on its lower right half. Its average is 0.5, and the ramp gives the same character as for an even grey. The edge inside the cell is lost before anything is drawn.</p>
<h3>2.2 A character as six numbers</h3>
<div data-fig="letters"></div><p>Divide the cell into 2 columns and 3 rows. In each zone take the average of the ink, from 0 to 1. The six averages, left to right and then down, are the character’s <b>shape vector</b>.</p>
<p><i>By hand.</i> A cell of 4 × 6 pixels has zones of 2 × 2. Fill its bottom row only. The two lower zones each have 2 of 4 pixels: (0, 0, 0, 0, 0.5, 0.5). Fill the top row instead: (0.5, 0.5, 0, 0, 0, 0). The ink is the same, 4 of 24 pixels, and the vectors share no non-zero place.</p>
<p>More zones would describe the shape better, and would make each comparison dearer. Six is enough to tell the strokes / \\ - _ | apart.</p>
<h3>2.3 How close are two shapes?</h3><p>Treat each vector as a point and take the distance between them:</p>
<div class="scroll eq"><span>d² = Σ (aᵢ − bᵢ)²</span></div>
<p>Compare d² rather than d. The square root always increases, so if d₁² &lt; d₂² then d₁ &lt; d₂, and the nearest is the same. At 80 × 40 cells and 95 characters there are 304,000 comparisons a frame, so leaving out 304,000 roots is worth the thought.</p>
<p><i>Example.</i> The patch (1, 0) in two zones. Against (0.8, 0.1): 0.04 + 0.01 = 0.05. Against (0.5, 0.5): 0.25 + 0.25 = 0.5. The first is nearer, though both have about the same total.</p>
<h3>2.4 Using the whole range</h3><p>No character fills a zone. If the inkiest upper left zone in the font holds 0.5, a patch asking for 1.0 is far from all of them, and the match is decided by the other five zones.</p>
<p>Divide each zone by the largest value that <i>any</i> character has in that zone. Every zone then reaches 1 somewhere. Find the six maxima first, over all characters, and divide afterwards.</p>
<p>Dividing each character by its <i>own</i> largest value is a different operation, and a wrong one. A full stop with a single zone at 0.2 would become 1.0 there, the same as an @. The difference between faint and strong would be gone, and that is what brightness is.</p>`,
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
clues:[`The ink is one list, row after row. Which two operations give you the row and the column of place i?`,`From the row and the column follows the zone. Add up each zone and count its values, and divide at the end.`,`<code>closestPaint</code> in the example compares three numbers. What has to change for six?`],
ask:[`Prove that leaving out the square root never changes which character is nearest. When would you need the root after all?`,`What happens to a full stop and to an @ if each is divided by its own largest value?`,`A patch that is evenly 0.5 has no character near it. How far is the best one, and what could you do about it?`],
reads:[['s','5.2.4.3']],also:`The method is Alex Harri’s, from the essay linked on the Cases page. He takes six circles, and this case a grid of 2 × 3.`,
show:()=>{const s=normaliseShapes(G.ink.map(k=>glyphShape(k,G.w,G.h))),C=58,R=22,o=[];for(let j=0;j<R;j++)for(let i=0;i<C;i++){const w=[];for(let z=0;z<6;z++){const x=((i+.25+(z&1)*.5)/C*2-1)*C*.6/R,y=1-(j+(.5+(z>>1))/3)/R*2,d=Math.hypot(x,y);w.push(d<.82&&d>.5?1:d<.3?(x-y+.5):0)}o.push(G.chars[pickGlyph(s,w.map(v=>Math.max(0,Math.min(1,v))))])}return{cols:C,rows:R,chars:o.join('')}}},

{id:3,t:'The camera',story:`A camera is a position and three unit directions: right, up and forward. This case builds them from two angles and finds the ray through each cell. The products are Gregory’s (sections 5.2.4.7 and 5.2.4.8). The camera model is Eberly’s section 2.3.1, pages 43 to 47, with one difference in convention that is easy to trip over.`,
q:`In which direction does the eye look through this cell, for a given position and pair of angles?`,
body:`<h3>3.1 The dot product</h3><div class="scroll eq"><span>a · b = a₁b₁ + a₂b₂ + a₃b₃ = |a| |b| cos θ</span></div>
<p>The second form follows from the law of cosines. Expand |a − b|² = |a|² + |b|² − 2 a · b, and compare it with |a|² + |b|² − 2|a||b| cos θ.</p>
<div data-fig="dot"></div><p>For unit vectors the dot product <i>is</i> the cosine: 1 in the same direction, 0 at right angles, −1 opposite. With one unit vector u, a · u is the length of a’s shadow on u, as in F2. (1, 2, 3) · (4, −5, 6) = 4 − 10 + 18 = 12.</p>
<h3>3.2 The cross product</h3><div class="scroll eq"><span>a × b = (a₂b₃ − a₃b₂, a₃b₁ − a₁b₃, a₁b₂ − a₂b₁)</span></div>
<p>It is at right angles to both. Check with the dot product: a · (a × b) = a₁a₂b₃ − a₁a₃b₂ + a₂a₃b₁ − a₂a₁b₃ + a₃a₁b₂ − a₃a₂b₁, and the six terms cancel in pairs. Its length is |a||b| sin θ, the area of the parallelogram.</p>
<p>Exchange a and b and every term changes sign, so b × a = −(a × b). Of the two directions at right angles to both, the order chooses one.</p>
<h3>3.3 Unit vectors</h3><p>Dividing a vector by its length keeps the direction. (3, 0, 4) has length 5 and becomes (0.6, 0, 0.8). The zero vector has no direction, and dividing gives 0/0. Decide what <code>unit</code> should do with it before it happens in the middle of a frame.</p>
<h3>3.4 Three directions at right angles</h3><p>Our screen has x to the right and y up, with z forward, into the scene. Then</p>
<div class="scroll eq"><span>right = up × forward</span></div>
<p>Check: (0, 1, 0) × (0, 0, 1) = (1·1 − 0·0, 0, 0) = (1, 0, 0).</p>
<p>Eberly lists his axes as D, U, R, for direction, up and right, with R = D × U, and calls the system right-handed (p. 44). Ours, in the order right, up, forward, is left-handed. Both describe the same camera. Put his formula into our layout and right becomes left: turn your head one way, and the scene turns with you.</p>
<h3>3.5 Two angles</h3><p><b>Yaw</b> a turns about the vertical, positive to the right. Seen from above, forward goes from (0, 0, 1) to (sin a, 0, cos a). <b>Pitch</b> b then tilts up:</p>
<div class="scroll eq"><span>forward = (sin a cos b, sin b, cos a cos b)</span></div>
<p>Its length is 1: sin²a cos²b + cos²a cos²b + sin²b = cos²b + sin²b. Right doesn’t change with pitch: (cos a, 0, −sin a). And up = forward × right. Work that one out for a = b = 0 and see that it is (0, 1, 0).</p>
<p>At b = 90°, forward is (0, 1, 0) whatever a is. The formula for right still answers, because it uses a directly. If you compute right as (0, 1, 0) × forward instead, it is the zero vector there.</p>
<h3>3.6 A ray for each cell</h3><p>Case 1 gives a cell the coordinates (x, y), with y from −1 to 1. Place that picture at a distance <code>zoom</code> in front of the eye:</p>
<div class="scroll eq"><span>ray = unit(zoom · forward + x · right + y · up)</span></div>
<p>The upper edge, y = 1, is seen at the angle atan(1/zoom): 45° for zoom 1, and 26.6° for zoom 2. A larger zoom gives a narrower view.</p>
<p>The rays aren’t evenly spaced in angle. With zoom 1, the cells between x = 0 and 0.1 span 5.7°, and those between 0.9 and 1.0 span 3.0°. That is why things near the edge of a wide view look stretched.</p>`,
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
clues:[`Draw it from above, with yourself at the origin. After a small turn to the right, how far forward does a step take you, and how far to the side?`,`Forward and right are known. Which order of the cross product gives up, and not down? Try it with no turn at all.`,`A ray is a sum of three arrows. Which of them does the zoom make longer?`],
ask:[`Name two later calculations that go wrong if <code>rayDir</code> returns a vector whose length isn’t 1.`,`What does the picture show if right is computed as forward × up?`,`At a pitch of 90°, what does a change of yaw do to the view? Which of your formulas still works there?`],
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

{id:5,t:'The G-buffer',needs:[1,3,4],story:`If a frame casts every ray again although only a lamp has moved, most of its work repeats the last frame’s. This case stores what each ray hit, so that lighting can be computed again without casting. Gregory describes the idea as deferred rendering, with a G-buffer (section 11.3.4). The arrangement in memory follows F1 and X2.`,
q:`What has to be stored about each cell, so that a moving lamp never needs a new ray?`,
body:`<h3>5.1 What lighting needs</h3><p>Case 6 will compute light from four things: where the surface is, which way it faces, what colour it is, and whether there is one. Nothing else about the scene matters to it. Store these for each cell, and the geometry is no longer needed for that frame.</p>
<p>Gregory gives the same list for games, with a few more: how shiny it is, how fast it moves. The store is called the <b>G-buffer</b>, G for geometry. His reason for it is that lights then cost work only for what is visible in the end.</p>
<h3>5.2 From a grid to a line</h3><p>Memory is one sequence of addresses. Put row after row:</p>
<div class="scroll eq"><span>index = row × cols + col</span></div>
<p>The way back: col is the remainder of index ÷ cols, and row the whole part. On a screen 10 wide, row 2, column 3 is 23, and 23 = 2 × 10 + 3.</p>
<p>It works both ways because 0 ≤ col &lt; cols. A col of 10 would land on row 3, column 0, a cell that exists. So a missing bounds check draws on the wrong side of the screen and reports nothing.</p>
<p>A normal has three parts, stored together: cell 23 uses 69, 70 and 71.</p>
<h3>5.3 Arrays of plain numbers</h3><p>A JavaScript array may hold anything, and the engine has to allow for it. A <code>Float32Array</code> holds only 32-bit numbers, one after another. It has a fixed length and starts with zeros.</p>
<p>For 80 × 40 cells: 1 + 3 + 3 + 3 = 10 numbers a cell, 3,200 cells, 4 bytes each, 128,000 bytes. A cache block of 64 bytes holds 16 of them, so a pass that reads depth alone touches 200 blocks. With one object for each cell it would touch at least 3,200, one for each. X2 does this count in general.</p>
<p>A 32-bit float keeps about 7 decimal digits. At 100 m from the origin, neighbouring values are 0.0000076 m apart, which is finer than anything drawn here.</p>
<h3>5.4 Cells that hit nothing</h3><p>Give them depth ∞. Any test "is it nearer?" then works without a special case, since every real depth is smaller. The other values stay 0, and must not be used: a colour of 0 looks like a black surface, and a normal of 0 has no direction. Check depth before lighting.</p>
<h3>5.5 When is the store out of date?</h3><p>Everything in it depends on the camera, the shapes and their colours. It doesn’t depend on any lamp. So:</p>
<div class="scroll"><table class="tb"><thead><tr><th>What changed</th><th>Cast again</th><th>Light again</th></tr></thead><tbody><tr><td>camera, shape, screen size</td><td>yes</td><td>yes</td></tr><tr><td>lamp position, colour, power</td><td>no</td><td>yes</td></tr><tr><td>nothing</td><td>no</td><td>no</td></tr></tbody></table></div>
<p>A <b>cache</b> is right only while everything it was computed from is unchanged. Write that list down where the store is built. The usual error is a new kind of change, such as a door that opens, that nobody added to it.</p>
<h3>5.6 Any source will do</h3><p>Here <code>march</code> fills the store. In case 8 triangles will. Lighting reads four arrays and can’t tell. That is P4’s specification again: the arrays are the contract, and either side can be replaced.</p>
<p>One thing has to be agreed: what depth means. This case stores the distance <i>along the ray</i>. Case 8 finds the depth along <i>forward</i>, and has to convert it.</p>`,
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
clues:[`Say in one sentence what happens for one cell. Which of your four functions appear in it?`,`The point is the eye plus something along the ray. How much?`,`Store the depth only, and look at it. Then add the others one by one.`],
ask:[`List everything the buffer depends on. Which of these does a lamp change?`,`The point could be left out and computed again from other stored values. From which ones, and what would it save in bytes?`,`How large is the buffer with six samples in each cell, at 80 × 40? How many cache lines does a pass over the depths read?`],
reads:[['s','11.3.4'],['s','11.1.4.6'],['s','11.1.4.8'],['p',107]],
show:()=>{const s=p=>Math.min(Math.hypot(p[0]+.9,p[1],p[2])-.9,Math.hypot(p[0]-1,p[1]+.4,p[2]+.4)-.5,p[1]+.9),b=surfaces(64,26,3,5,{pos:[0,.3,-4],yaw:0,pitch:-.08,zoom:1.5},s,()=>[1,1,1]),c=new Float32Array(64*26*3);let t='';for(let k=0;k<64*26;k++){const h=b.depth[k]<30;for(let i=0;i<3;i++)c[k*3+i]=h?b.normal[k*3+i]*.5+.5:0;t+=h?RAMP[Math.max(1,Math.min(9,Math.round(13-b.depth[k]*1.6)))]:' '}return{cols:64,rows:26,chars:t,colors:c}}},

{id:6,t:'Diffuse lighting and relighting',needs:[3],story:`With the G-buffer from case 5, moving a light costs only the lighting. This case computes the light from one lamp: Lambert’s diffuse term, a fall-off with distance and Blinn’s highlight, as in Eberly’s section 2.6.2, pages 92 to 98, and Gregory’s 11.1.3.2.`,
q:`How much light does this surface send to the eye from this lamp?`,
body:`<h3>6.1 The cosine</h3><p>A beam of width w falls straight on a surface and lights a strip of width w. Tilt the surface by θ, and the same beam covers w / cos θ. The same light over a larger area leaves cos θ of it for each part. That is <b>Lambert’s law</b>. With unit vectors N, the normal, and L, from the surface <i>to</i> the lamp:</p>
<div class="scroll eq"><span>facing = max(0, N · L)</span></div>
<p>At 60° it is 0.5. Beyond 90° the lamp is behind the surface and the cosine is negative, so it is cut off at 0. Without the cut, a second lamp’s light would be partly subtracted.</p>
<p>Eberly’s D points the other way, from the lamp to the surface, so his equation 2.79 (p. 96) has max(−N · D, 0). Take his formula with our vector, and the lit side goes dark.</p>
<h3>6.2 Falling off with distance</h3>
<div data-fig="fade"></div><p>Light from a point spreads over a sphere of area 4πd². Twice the distance, a quarter of the light. But 1/d² has no limit as d approaches 0. Eberly’s equation 2.76 (p. 94) divides by c₀ + c₁d + c₂d², and he notes that c₀ &gt; 0 prevents the overflow. With c₀ = 1, c₁ = 0 and c₂ = 1/reach²:</p>
<div class="scroll eq"><span>fade = 1 / (1 + (d / reach)²)</span></div>
<p>One number to choose, with a meaning: at d = reach half the light is left. At 3 × reach, 0.1. Far away it behaves as 1/d² again.</p>
<h3>6.3 The highlight</h3><p>A polished surface sends light mostly in the mirrored direction. Blinn’s version (Eberly, p. 97) asks how nearly the surface is turned to reflect the lamp to the eye. If it were a mirror facing exactly right, its normal would lie halfway between L and V, the direction to the eye:</p>
<div class="scroll eq"><span>H = unit(L + V),   shine = max(0, N · H)<sup>power</sup></span></div>
<p>The power makes the spot small. If N · H = 0.95, about 18° off, a power of 8 leaves 0.66 and a power of 200 leaves 0.00004.</p>
<p>When N · L &lt; 0 the lamp is behind, and there is no highlight, even if N · H is positive. Test for that separately.</p>
<h3>6.4 Ambient light</h3><p>A surface that no lamp reaches isn’t black in a real room, because light arrives from the other surfaces. Gregory calls the ambient term a gross approximation of that. It is a constant here, and case 10 computes what it stands for.</p>
<h3>6.5 Together</h3><p>For each cell with a finite depth, with f = power × facing × fade × lamp colour and s = 0.5 × shine × fade × power × lamp colour:</p>
<div class="scroll eq"><span>out = colour × (ambient + f) + s</span></div>
<p>The highlight isn’t multiplied by the surface colour. In plastic or skin, that light is reflected at the outer surface and never enters the material that gives the colour, so a red ball has a white spot. Metals do tint it.</p>
<p><i>Numbers.</i> Colour (0.8, 0.2, 0.2), a white lamp of power 1, facing 0.5, fade 0.5, shine 0, ambient 0.1: f = 0.25, and out = (0.28, 0.07, 0.07).</p>`,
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
clues:[`L must point <i>from the surface to the lamp</i>. Which of the two do you subtract?`,`First the ambient light alone, for one cell. Then the diffuse light, then the highlight, with a run after each.`,`Three numbers for each cell: at which places does cell k keep its normal?`],
ask:[`How does the result change if the normal has length 2 and nobody notices?`,`Two lamps, one of them behind the surface, and no cut at zero. What is the result?`,`Why is the highlight on a red plastic ball white? For which materials would you colour it?`],
reads:[['p',94],['p',95],['p',96],['p',97],['s','11.1.3.2'],['s','11.1.3.3']],
show:()=>{const C=64,R=26,b={cols:C,rows:R,depth:new Float32Array(C*R).fill(Infinity),point:new Float32Array(C*R*3),normal:new Float32Array(C*R*3),color:new Float32Array(C*R*3)};_each(C,R,(x,y,k)=>{[[-.75,0,.7,.9,.3,.2],[.8,-.1,.55,.3,.7,.6]].forEach(([cx,cy,r,...c])=>{const u=(x-cx)/r,v=(y-cy)/r,w=1-u*u-v*v;if(w>0){const z=-Math.sqrt(w);b.depth[k]=4+z*r;b.point.set([x,y,z*r],k*3);b.normal.set([u,v,z],k*3);b.color.set(c,k*3)}})});return _lit(C,R,relight(b,{pos:[.1,1.3,-1.4],color:[1,.85,.6],power:1.7,reach:1.6},[0,0,-4],.06))}},

{id:7,t:'Shadows',story:`Case 6 lights every surface that faces the lamp, even with a wall between them. This case asks whether anything is in the way. It sends a ray from the surface to the lamp through the same scene function as case 4. Gregory describes the two methods that triangle renderers use instead in section 11.3.3.1.`,
q:`Is there anything between this point and the lamp?`,
body:`<h3>7.1 One more ray</h3><p>Start at the surface point P and march towards the lamp. If something is hit before the lamp, P is in shadow. Case 4 proved that each step of <code>march</code> stays clear of every surface, so nothing on the way can be jumped over.</p>
<p>A renderer with triangles can’t ask this question of a single point cheaply. So it either builds the volume of space that is in shadow, or draws the scene once from the lamp and stores the depths: a shadow map (Eberly, section 20.13, p. 945).</p>
<h3>7.2 Two errors at the ends</h3><p><i>At the start.</i> P is on the surface, where the distance is 0, so the march would stop at once and everything would be in shadow. Rounding puts some points a little outside and others a little inside, and the picture shows speckles. Start at P + eN with a small e. If e is too small the speckles stay. If it is too large, the shadow separates from the foot of the object that casts it.</p>
<p>Lifting along the <i>normal</i> moves directly away from the surface. Lifting along the ray by e moves only e × (N · L) away. For a lamp near the horizon that is almost nothing.</p>
<p><i>At the end.</i> A wall behind the lamp isn’t in the way. Stop when the distance travelled reaches the distance to the lamp.</p>
<h3>7.3 Soft edges</h3><p>A lamp with a size is partly hidden from some points. They form the <b>penumbra</b>, a rim whose width grows with the distance between the blocker and the floor. With a lamp of width w at distance a from the blocker, and the floor at distance b beyond it, similar triangles give w × b / a.</p>
<p>The march offers an estimate at almost no cost. At a distance t along the ray, the nearest surface is h away. So the ray passes it at an angle of about h/t. Small angles mean nearly blocked. Inigo Quilez’s formula takes the smallest over the march:</p>
<div class="scroll eq"><span>light = min(1, hardness × h / t)</span></div>
<p>With hardness 8, passing 0.2 away after 4 units gives 0.4. It isn’t physics. The width comes from the hardness and not from any lamp. And a ray that skims along a floor finds that floor close beside it all the way, so a low lamp darkens the floor for no reason.</p>
<h3>7.4 What it costs</h3><p>One march for each cell and lamp, whenever the lamp moves. At 3,200 cells, 3 lamps and 20 steps, that is 192,000 evaluations of the scene. Where N · L ≤ 0 the answer can’t matter, so skip those cells. In a closed room, that is often about half of them.</p>
<h3>7.5 Which terms are blocked</h3><p>The shadow multiplies the diffuse light and the highlight, because both come straight from the lamp. Ambient light doesn’t, so it stays. If it is multiplied too, shadows become black holes.</p>`,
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
clues:[`The march needs an end. Which distance is it, and when do you know it?`,`If everything is dark, print the first distance. What is it, and why?`,`The soft version keeps the smallest value of a quotient. What do you begin with if nothing was near?`],
ask:[`Compare lifting by 0.01 along the normal and along a ray that leaves at 5° to the surface. How far from the surface is each?`,`What can be seen at the foot of a column if the lift is 0.2?`,`A lamp stands low over a floor. What is h/t along the ray, although nothing is in the way?`],
reads:[['s','11.3.3.1']],also:`The estimate for soft shadows is Inigo Quilez’s, described on iquilezles.org.`,
show:()=>{const s=p=>Math.min(Math.hypot(p[0]+.6,p[1]-.7,p[2])-.6,Math.hypot(p[0]-1,p[1]-.4,p[2]-.6)-.4,p[1]);return _art(64,26,(x,y)=>{const l=Math.hypot(x*.6,y*.6-.35,1),d=[x*.6/l,(y*.6-.35)/l,1/l];if(d[1]>-.01)return 0;const t=-1.9/d[1],p=[d[0]*t,0,-3.6+d[2]*t];return .06+.9*softShadow(p,[0,1,0],[-2.2,3,-1.4],s,7)/(1+t*t*.03)})}},

{id:8,t:'Rasterising triangles',needs:[1,3],story:`To find what a mesh covers, casting a ray against every triangle for every cell is slow. This case goes the other way: project each triangle once, find the cells it covers, and keep the nearest. The projection is Eberly’s section 2.2.4, the scan of a triangle his 3.1.4 to 3.1.6 (pp. 158 to 164), and the depth buffer Gregory’s 11.1.4.8.`,
q:`Which cells lie inside this triangle, and which depth does it have at each?`,
body:`<h3>8.1 Two orders for the same loop</h3><p>A ray caster asks each cell about each object. A rasterizer asks each triangle about its cells. For T triangles covering c cells each on average, the second costs about T + cT. The first, without a tree, costs cells × T. For 3,200 cells, 1,000 triangles and 10 cells each, that is 11,000 against 3,200,000.</p>
<h3>8.2 Projection</h3><p>Undo case 3. Let Q = P − eye. The depth is Q · forward, and</p>
<div class="scroll eq"><span>x = zoom × (Q · right) / depth,   y = zoom × (Q · up) / depth</span></div>
<p>It inverts the ray formula: the ray through (x, y) is a multiple of zoom · forward + x · right + y · up, and Q is that direction times depth/zoom.</p>
<p>With the eye at the origin, P = (2, 1, 4) and zoom 1: depth 4, x = 0.5, y = 0.25. Behind the eye depth is negative, and the division gives a point that looks valid and is upside down. At depth 0 there is no answer. So reject small depths before dividing. A triangle that crosses that limit should properly be cut there (Eberly, 2.4.3). This case drops it.</p>
<h3>8.3 Inside or outside</h3>
<div data-fig="tri"></div><p>For an edge from A to B and a point P:</p>
<div class="scroll eq"><span>E = (Bx − Ax)(Py − Ay) − (By − Ay)(Px − Ax)</span></div>
<p>It is the third component of (B − A) × (P − A): twice the area of the triangle ABP, positive if P lies to the left when going from A to B. Go round the triangle anticlockwise and the inside is always on the left, so P is inside if all three values are positive. If the triangle is given clockwise, all three are negative.</p>
<h3>8.4 Three weights</h3><p>Divide each edge value by the area of the whole. The results add up to 1. G2 derives them as <b>barycentric coordinates</b>. The weight of A comes from the edge opposite, B to C: at A it is 1, and on BC it is 0. Any value given at the corners can be blended with them, with the correction below.</p>
<h3>8.5 A cell on a shared edge</h3><p>Two triangles share an edge that passes exactly through a cell’s centre, so E = 0 for both. If both draw the cell, it is drawn twice. If neither does, there is a hole. Eberly (p. 163) uses the <b>top-left rule</b>: a cell on an edge belongs to the triangle for which that edge is at the top or on the left.</p>
<p>Why it works: both triangles see the edge, but from opposite sides. Going round each anticlockwise, one passes it from A to B and the other from B to A. Any rule that depends only on the <i>direction</i> of the edge, and says yes to exactly one of the two directions, gives the cell to exactly one triangle.</p>
<h3>8.6 Depth isn’t linear on the screen</h3><p>Halfway across the screen between depth 1 and depth 3, the depth isn’t 2. G2 shows that 1/depth is what changes linearly: (1/1 + 1/3)/2 = 2/3, so the depth is 1.5. Other values need the same care: blend value/depth and 1/depth, then divide. Early 3D consoles left this out, and their textures bend as you move.</p>
<h3>8.7 Which is in front</h3><p>Keep the nearest depth so far for each cell. Draw only if the new one is smaller, then store it. The result doesn’t depend on the order of the triangles. Sorting them from back to front instead fails when three overlap in a ring, or two cross (Gregory, figure 11.38).</p>
<p><i>Matching case 5.</i> That store holds the distance along the <i>ray</i>. Triangles give the depth along <i>forward</i>. The ray is a unit vector, so</p>
<div class="scroll eq"><span>ray distance = depth / (ray · forward)</span></div>
<p>They are equal only in the centre. At the edge of a zoom 1 view, 45° out, they differ by a factor of 1.41, and without the conversion a wall made of triangles would hide a sphere from case 4 that stands in front of it.</p>`,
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
clues:[`First test every cell of the screen. When the checks pass, limit it to the rectangle round the triangle.`,`If the area is negative, the triangle runs clockwise. Exchange two corners. What else has to be exchanged with them?`,`On a shared edge, the neighbour goes from B to A where you go from A to B. Which question about a direction gets opposite answers for the two?`],
ask:[`Take one edge and show that your rule gives its cells to exactly one of the two triangles. What about a horizontal edge?`,`Two rails run into the distance. Where on the screen is the point halfway between a near sleeper and a far one? Derive 1/depth from it.`,`Count the work for 100 large triangles and for a million small ones, with rays and with rasterising.`],
reads:[['p',37],['p',124],['p',158],['p',163],['s','11.1.4.4'],['s','11.1.4.7'],['s','11.1.4.8']],
show:()=>{const C=64,R=26,n=C*R,z=new Float32Array(n).fill(Infinity),col=new Float32Array(n*3),t=Array(n).fill(' '),cam={pos:[0,.9,-4.2],yaw:0,pitch:-.2,zoom:1.6},V=[];for(let i=0;i<8;i++){const x=i&1?1:-1,y=i&2?1:-1,w=i&4?1:-1,a=.6;V.push([x*Math.cos(a)+w*Math.sin(a),y,w*Math.cos(a)-x*Math.sin(a)].map(v=>v*.8))}[[0,1,3,2],[4,5,7,6],[0,1,5,4],[2,3,7,6],[0,2,6,4],[1,3,7,5]].forEach((f,i)=>{const q=f.map(k=>project(V[k],cam));[[0,1,2],[0,2,3]].forEach(T=>fillTriangle(...T.map(k=>q[k]),C,R,3,5,(c,r,d,a,b,w)=>{const k=r*C+c;if(d<z[k]){z[k]=d;col.set([[1,.5,.3],[1,.5,.3],[.3,.8,.7],[1,.9,.5],[.6,.5,1],[.5,.9,.4]][i],k*3);t[k]=RAMP[Math.round(2+7*Math.max(a,b,w))]}}))});return{cols:C,rows:R,chars:t.join(''),colors:col}}},

{id:9,t:'Planar reflection',needs:[3],story:`A polished floor shows the scene upside down. For a flat mirror the direction of the reflected ray has an exact formula, and casting that ray finds what the floor sees. Eberly derives the direction as equation 20.2 and describes the other method, drawing the scene mirrored, in section 20.10 (p. 935).`,
q:`What does the floor show at this point to an eye at that place?`,
body:`<h3>9.1 The mirrored direction</h3>
<div data-fig="mirror"></div><div class="scroll eq"><span>R = D − 2(N · D)N</span></div>
<p><i>Example.</i> Looking down and ahead, D = (0, −0.6, 0.8), at a floor with N = (0, 1, 0). N · D = −0.6, so R = (0, −0.6 + 1.2, 0.8) = (0, 0.6, 0.8). The forward part is unchanged and the vertical part is reversed.</p>
<h3>9.2 Where it comes from</h3><p>F2’s projection splits D into a part along N, which is (N · D)N, and the rest, which lies in the surface. A mirror reverses the first and keeps the second:</p>
<div class="scroll eq"><span>R = (D − (N · D)N) − (N · D)N</span></div>
<p><i>The length is kept:</i> the two parts are at right angles, and changing the sign of one doesn’t change the sum of squares. <i>Reflecting twice gives D back.</i> Both make good tests. The formula needs N to have length 1. With |N| = 2, the term is four times too large. It doesn’t matter whether N points up or down, because N appears twice.</p>
<h3>9.3 How much is reflected</h3><p>Look straight down into water and you see the bottom. Look across it and you see the sky. The share that is reflected grows as the view flattens. Schlick’s approximation of the physical law, from 1994, is</p>
<div class="scroll eq"><span>F = f₀ + (1 − f₀)(1 − cos θ)⁵</span></div>
<p>where θ is the angle between the view and the normal, and f₀ is the share at θ = 0: about 0.02 for water and 0.04 for glass and most plastics. For f₀ = 0.04, F is 0.04 at 0°, 0.07 at 60°, 0.41 at 80° and 1 at 90°. So a floor needs reflections mostly in the distance.</p>
<p>The colour is then a blend: F × reflected + (1 − F) × the surface’s own.</p>
<h3>9.4 Following the ray</h3><p>Start at the hit point, lifted along the normal as in case 7, and march along R. Store what it hits in a <b>second G-buffer</b>. When a lamp moves, both buffers are lit again and neither is cast again. When the camera moves, both are out of date.</p>
<p>One detail is often wrong. The highlight on the <i>reflected</i> object depends on the direction from which it is seen, and it is seen from the floor. When lighting the second buffer, the eye is the bounce point.</p>
<h3>9.5 Drawing the scene twice</h3><p>With triangles, there is no ray to follow. Eberly’s method mirrors every vertex through the plane, draws the result only where the mirror is, using the stencil buffer, and blends the mirror over it. Two things follow from mirroring. The order of each triangle’s corners reverses, so back-face culling must be turned round (p. 152). And whatever stands behind the mirror must be clipped away, or it would appear in front.</p>
<p>It works only for flat mirrors, since only they map the scene by one matrix. Case 21 takes a mirror that sees a mirror.</p>`,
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
clues:[`Draw D arriving and N upright. Which part of D points along N, and which sign has it?`,`Look straight down first. What is in the bracket, and what is left of the formula?`,`If the reflected ray hits something at a distance near 0, you have solved this in another case. In which?`],
ask:[`What does <code>reflect</code> return if N has length 2? Work it out for a ray straight down.`,`Compare, for a floor that covers a third of the screen, one more march for each cell with drawing the whole scene a second time.`,`The second buffer is out of date when the camera moves, and isn’t when a lamp does. Prove it from the list of what it stores.`],
reads:[['p',933],['p',935],['s','11.3.3.3'],['s','11.3.1.4']],also:`The approximation is from Christophe Schlick, "An Inexpensive BRDF Model for Physically-based Rendering", 1994.`,
show:()=>_art(64,26,(x,y)=>{const l=Math.hypot(x*.55,y*.55-.12,1),d=[x*.55/l,(y*.55-.12)/l,1/l],o=[0,1,-4],hit=(o,d)=>{let b=Infinity,v=0;[[-.8,.8,.3,.8],[1,.5,-.2,.5]].forEach(([cx,cy,cz,r])=>{const p=[o[0]-cx,o[1]-cy,o[2]-cz],h=p[0]*d[0]+p[1]*d[1]+p[2]*d[2],q=h*h-(p[0]**2+p[1]**2+p[2]**2-r*r);if(q>0){const t=-h-Math.sqrt(q);if(t>.001&&t<b){b=t;v=.12+.85*Math.max(0,(-.5*(p[0]+d[0]*t)+.7*(p[1]+d[1]*t)-.5*(p[2]+d[2]*t))/r)}}});return v};const v=hit(o,d);if(v)return v;if(d[1]>-.01)return .04;const t=-o[1]/d[1],p=[o[0]+d[0]*t,0,o[2]+d[2]*t],c=((Math.floor(p[0]*1.5)+Math.floor(p[2]*1.5))&1?.16:.06);return c+hit(p,reflect(d,[0,1,0]))*Math.min(1,.25+fresnel(-d[1],.04))})},

{id:10,t:'Indirect light',needs:[3],story:`Light reaches a surface from a lamp, and also from every other surface. A red wall colours a white ceiling. Adding that up is an integral over all directions, which can be estimated by averaging random samples. The mathematics is 6.042J’s on expectation and variance (F2). The equation is James Kajiya’s, from 1986, and Gregory places it among the other methods in section 11.3.3.`,
q:`How do you add up light from all directions when you can only ask about one at a time?`,
body:`<h3>10.1 An average in place of an integral</h3><p>The light leaving a point is the sum, over every direction in the hemisphere above it, of the light arriving from there times the cosine from case 6. There is no formula for the arriving light, but it can be looked up for any <i>one</i> direction, by casting a ray.</p>
<p><b>Monte Carlo integration:</b> choose directions at random and average f(x)/p(x), where p(x) is how likely that choice was. The expected value is Σ p(x) × f(x)/p(x) = Σ f(x), the sum that was wanted, whatever p is, as long as p &gt; 0 wherever f is. Dividing by p corrects for directions that are chosen too often.</p>
<h3>10.2 How fast the noise falls</h3>
<div data-fig="average"></div><p>F2 showed that the variance of a sum of independent values is the sum of their variances. For the average of n samples, the variance is therefore σ²/n, and the typical error σ/√n. Four times the samples halve the error. From 100 samples to a tenth of the noise takes 10,000.</p>
<h3>10.3 A running average</h3><p>There is no need to keep the samples:</p>
<div class="scroll eq"><span>newₙ = old + (sample − old) / n</span></div>
<p>Because n × new = (n − 1) × old + sample. For 2, 4, 9: 2, then 2 + (4 − 2)/2 = 3, then 3 + (9 − 3)/3 = 5, which is 15/3. Begin again at n = 1 when the camera or anything else moves.</p>
<h3>10.4 Choosing better directions</h3><p>The cosine makes directions near the horizon count for little, so rays sent there are mostly wasted. Choose directions with probability proportional to the cosine. The hemisphere’s cosines add up to π, so p = cos θ/π. In f/p the cosine cancels, and what is left is the plain average of the arriving light times the surface colour. This is <b>importance sampling</b>.</p>
<p><i>How to choose them:</i> take a random point on a unit sphere, add N, and make the length 1. The sphere touches the surface at P. A direction at angle θ from N meets the sphere at distance 2 cos θ. Seen from P, an area dA there covers an angle proportional to cos θ × dA/(4 cos²θ). So equal areas of the sphere give directions with a density proportional to cos θ.</p>
<h3>10.5 A random point on a sphere</h3><div class="scroll eq"><span>z = 1 − 2r₁,   a = 2πr₂,   s = √(1 − z²),   point = (s cos a, s sin a, z)</span></div>
<p>It is even because a slice of a sphere of height dz has area 2πs × dz/s = 2π dz, whatever its height. Archimedes knew that. Choosing the <i>angle</i> from the pole evenly instead would crowd points at both poles.</p>
<h3>10.6 Following a path</h3><ol><li>Cast a ray. If it reaches a lamp or the sky, add its light times the colour that is left, and stop.</li><li>Multiply the colour that is left by the surface’s.</li><li>Choose a direction as above, and go on, up to a fixed number of bounces.</li><li>Put the result in the cell’s running average.</li></ol>
<p>Coloured light on walls, soft shadows and dark corners come out of these four steps, and none of them mentions any of the three. Stopping after a fixed number of bounces leaves a little light out. With surfaces that reflect half, the light after 5 bounces is at most 1/32.</p>
<p>It is too slow for a moving picture on a phone. Compute it once for each station and store it with the walls, which is what Gregory calls precomputed lighting.</p>`,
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
clues:[`With a count of 1, what must be left of the old value?`,`First the point on the sphere: is its distance from the centre 1? Then add the normal.`,`An average cosine of ½ means that all directions are equally likely. Which step gives those near the normal more weight?`],
ask:[`Where does the cosine go, if the directions are chosen in proportion to it? Write the quotient f/p.`,`The random point can lie exactly opposite the normal. What is the sum then, and what do you do?`,`For which surfaces of a station could the indirect light be computed once and stored? What would make it wrong?`],
reads:[['s','11.1.3.1'],['s','11.3.3'],['s','11.3.3.2']],also:`James T. Kajiya, "The Rendering Equation", SIGGRAPH 1986.`,
show:()=>{let q=1;const r=()=>(q=(q*16807)%2147483647)/2147483647;return _art(64,26,(x,y)=>{const l=Math.hypot(x*.6,y*.6-.4,1),d=[x*.6/l,(y*.6-.4)/l,1/l];if(d[1]>-.01)return .8;const t=-2/d[1],p=[d[0]*t,0,-3.8+d[2]*t];let a=0;for(let i=1;i<=48;i++){const h=hemisphere([0,1,0],r(),r());let open=1;for(const c of[[-.7,.7,0,.7],[.9,.45,.2,.45]]){const o=[p[0]-c[0],-c[1],p[2]-c[2]],b=o[0]*h[0]+o[1]*h[1]+o[2]*h[2];if(b<0&&b*b-(o[0]**2+o[1]**2+o[2]**2-c[3]**2)>0)open=0}a=blend(a,open,i)}return a*a*.9})}},

{id:11,t:'More detail per character',needs:[],story:`A terminal has a fixed number of characters. To show more, each has to say more. This case covers sampling several times inside a cell, fitting any brightness into 0 to 1, correcting for how screens respond, and dividing the work between a character and its colour. Gregory treats the first in 11.2.6.1 and the second in 11.3.2.`,
q:`How can the same number of characters show more?`,
body:`<h3>11.1 What each method buys</h3><div class="scroll"><table class="tb"><thead><tr><th>Method</th><th>Gains</th><th>Costs</th></tr></thead><tbody><tr><td>shape, case 2</td><td>six values in a cell instead of one</td><td>95 comparisons a cell</td></tr><tr><td>samples</td><td>thin things stop flickering</td><td>n² rays a cell</td></tr><tr><td>tone and gamma</td><td>dark and bright areas both visible</td><td>a few operations a cell</td></tr><tr><td>more cells</td><td>everything</td><td>in proportion to the cells</td></tr></tbody></table></div>
<p>Going from 80 to 120 columns, with rows to match, is 1.5² = 2.25 times the cells. Four samples in each cell cost 4 times the rays, but also supply shape matching with its zones.</p>
<h3>11.2 Several samples in a cell</h3><p>A wire thinner than a cell is hit by some rays and missed by others, and flickers as it moves. Divide the cell into n × n parts and sample the middle of each, at (i + ½)/n. For n = 2: 0.25 and 0.75.</p>
<p>Why the middle? The average of a function over a small box is nearly its value at the centre, because on both sides of it the differences cancel. At a corner they all lie on one side. Averaging n² samples of an edge gives n² + 1 possible steps between dark and light. Gregory calls this supersampling, and compares cheaper methods that take extra samples only along edges.</p>
<h3>11.3 Any brightness into 0 to 1</h3><p>Three lamps can add up to 3. Cutting off at 1 makes every bright area the same flat white. Reinhard’s curve is</p>
<div class="scroll eq"><span>out = v / (1 + v)</span></div>
<p>It is increasing, so the order of brightnesses is kept. Near 0 it is about v, so dark areas hardly change. It approaches 1 and never reaches it. 1 becomes 0.5, 3 becomes 0.75, 9 becomes 0.9. The cost is that a white wall lit normally now shows as 0.5. Multiply by an exposure first.</p>
<h3>11.4 What a screen does with a number</h3><p>Send a screen 0.5, and it gives about 0.5<sup>2.2</sup> = 0.22 of its full light. To <i>show</i> half the light, send 0.5<sup>1/2.2</sup> = 0.73. This <b>gamma</b> curve spends more of the 256 available steps on dark tones, where the eye sees small differences.</p>
<p>All arithmetic on light has to be done before the curve. Average black and white: half the light, which needs the value 0.73. Averaging the <i>encoded</i> values 0 and 1 gives 0.5, which shows as 0.22. Edges smoothed that way look too dark. So: light, tone, encode, in that order, and encode once.</p>
<h3>11.5 Ink and hue</h3><p>With no coloured background, a character has two controls: how much ink it has, and the colour of the ink. If both follow the brightness, a surface at 0.3 is shown at about 0.3 × 0.3.</p>
<p>Separate them. Let ink = max(r, g, b), and the colour = (r, g, b)/ink, whose largest part is always 1. (0.4, 0.2, 0.1) becomes ink 0.4 with colour (1, 0.5, 0.25). The product is the original, so nothing is lost. For black the division is 0/0, so give zeros.</p>
<h3>11.6 The same work on a graphics card</h3><p>A fragment shader is a small program that the card runs for every pixel, many at a time. This one draws stripes:</p>
<pre>#version 300 es
precision highp float;
out vec4 color;
void main() {
  float s = step(0.5, fract(gl_FragCoord.x / 16.0));
  color = vec4(vec3(s), 1.0);
}</pre>
<p>It can read textures and can’t write to other pixels, so the engine becomes passes: one that marches and writes the G-buffer into textures, one that lights them, and one that looks up each character in a picture of the font. Get the plain version right first. It is then the oracle for the other, as in B5. The checks here don’t cover shaders.</p>`,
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
clues:[`<code>cellToScreen</code> already finds the middle of a cell. What is the middle of a part of it?`,`0 and 1 must stay where they are. Test these two first.`,`Which value makes the division impossible, and what should the result be?`],
ask:[`What is wrong if you average several samples <i>after</i> the gamma curve? Calculate it for black and white.`,`Compare the four methods for a station: what does each cost, and what would you see of it?`,`A surface has the brightness 0.3. How bright is it if both the ink and the colour are reduced to 0.3?`],
reads:[['s','11.2.6.1'],['s','11.3.2']],also:`Erik Reinhard and others, "Photographic Tone Reproduction for Digital Images", 2002.`,
show:()=>_art(64,26,(x,y)=>{const f=(x,y)=>{const a=Math.atan2(y,x),r=Math.hypot(x,y);return r<.9&&Math.sin(a*14)>0?2.5*(1-r*.7):0};const h=2/26,w=h*.6;let v;if(x<0)v=Math.min(1,f(x+.95>0?x+.75:9,y));else{v=0;const s=subCells(4);for(const[a,b]of s)v+=f(x-.75+(a-.5)*w,y+(b-.5)*h);v=encode(toneMap(v/s.length))}return v}),showNote:'Left: one sample, clamped. Right: your sixteen samples, tone mapped and encoded.'},

{id:12,t:'Positional sound',needs:[],story:`Two ears find a sound’s direction from the difference in loudness and in arrival time. A room adds copies of it, later and weaker. This case computes loudness, direction, panning and one echo from positions in the scene, after Gregory’s chapter 14, sections 14.1.3 and 14.4.`,
q:`Which numbers tell two ears where a sound is, and how large the room is?`,
body:`<h3>12.1 Loudness and distance</h3><p>A point source spreads its <i>power</i> over a sphere, so power falls as 1/d², as light does. What a loudspeaker is given is pressure, or amplitude, and power goes with its square. So amplitude falls as 1/d:</p>
<div class="scroll eq"><span>loudness = near / d,   for d &gt; near</span></div>
<p>and 1 inside <code>near</code>, or it would grow without limit. Twice the distance halves the amplitude. In decibels that is 20 log₁₀(1/2) = −6.0.</p>
<h3>12.2 Direction</h3><p>Use case 3’s camera. Let Q be the vector from the ear to the source. Its parts along right and forward give the angle:</p>
<div class="scroll eq"><span>angle = atan2(Q · right, Q · forward)</span></div>
<p>0 is ahead, positive to the right, ±π behind. <code>atan2</code> takes both parts and so knows the quarter. A plain arctangent of the quotient can’t tell ahead from behind, since both signs change together.</p>
<p><i>What the ear itself does.</i> The head is about 0.2 m wide. A sound from the side reaches the far ear up to about 0.2/343 = 0.6 ms later, and duller, since high notes don’t bend round the head as well. Panning reproduces only the difference in loudness.</p>
<h3>12.3 Constant power</h3>
<div data-fig="pan"></div><p>Give each ear half when the sound is in the middle, and the power is 0.5² + 0.5² = 0.5: the sound becomes weaker as it passes in front. To keep it even, L² + R² has to be 1. The cosine and sine of one angle do that. Let β go from 0 at full left to 90° at full right:</p>
<div class="scroll eq"><span>L = cos β,   R = sin β</span></div>
<p>In the middle each gets 0.707. Gregory calls this the constant power pan law (14.4.4.2).</p>
<p>Two speakers can’t show a sound <i>behind</i> you. Angles beyond ±90° have to be folded to the front, and the listener isn’t told.</p>
<h3>12.4 An echo is a mirror image</h3><p>Sound reflects from a flat wall as light does in case 9. Mirror the source through the wall. The path from the image straight to the ear is as long as the real path by way of the wall, because the mirror keeps lengths.</p>
<p><i>Numbers.</i> Ear at x = 0, source at x = 2, wall at x = 5. The image is at 2 × 5 − 2 = 8. The echo travels 8 m and arrives after 8/343 = 23.3 ms. The direct sound takes 2/343 = 5.8 ms. The echo is 17.5 ms later and, by the first section, a quarter as loud, before the wall absorbs any.</p>
<p>The first few echoes tell a listener how large a room is. Later ones come so thickly that they merge into <b>reverberation</b>, a tail that fades over a time given by how much the surfaces absorb. Gregory separates the direct sound, the early reflections and the late tail (14.1.3.4).</p>
<h3>12.5 What to add, in order</h3><ol><li>Loudness and direction from real positions, updated each frame, and changed gradually. A sudden jump in loudness is heard as a click.</li><li>An echo from the nearest walls, whose positions the scene already has.</li><li>A low-pass filter for sounds behind something. Case 7’s shadow ray says whether anything is in the way.</li><li>One reverberation for each room, blended at the doors.</li></ol>
<p>The Web Audio API has a node for each of these, and the numbers from this case are their parameters.</p>`,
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
clues:[`The angle goes from −90° to 90°, and the calculation needs 0° to 90°. Two steps.`,`Put the ear, the source and the wall on one line. Where is the mirrored source, and how far from the ear?`,`You need right and forward from case 3, without their vertical part.`],
ask:[`Compute the power in the middle for a pan that gives each ear half. How many decibels are missing?`,`Case 7 can tell whether something is between you and a sound. What would you change in the sound if it is?`,`Which walls of a platform give the first echoes for somebody in the middle, and how many milliseconds apart?`],
reads:[['s','14.1.3.1'],['s','14.1.3.4'],['s','14.4.3'],['s','14.4.4.2'],['s','14.4.5']],sound:()=>[-3,-2,-1,0,1,2,3].map(i=>{const s=[i*1.5,0,3],d=Math.hypot(s[0],3),p=pan(bearing([0,0,0],0,s)),e=echo([0,0,0],s,7);return{l:p[0]*loudness(d,2),r:p[1]*loudness(d,2),at:d/343,e:loudness(e.distance,2),eat:e.delay}})},

{id:13,t:'Movement and collision',needs:[3],story:`A player should walk at the same speed whatever the frame rate, and slide along a wall rather than stop. This case does both with the distance function from case 4. The timing is Gregory’s section 8.5, and pushing out along the normal is the simplest form of the collision response in his 13.5.3.`,
q:`How does a pressed key become a step that ends at a wall and slides along it?`,
body:`<h3>13.1 Speed in units for each second</h3><p>A step of 0.1 m a <i>frame</i> is 6 m/s at 60 frames a second and 12 at 120. Use</p>
<div class="scroll eq"><span>step = speed × Δt</span></div>
<p>At 3 m/s and Δt = 0.05 s, 0.15 m. After a pause, Δt may be several seconds, and the step would pass through a building. Gregory’s remedy for breakpoints (8.5.5) is to replace any Δt that is too large. Here the limit is 0.1 s.</p>
<p>The walk is then right for constant speed. For a jump, where the speed changes, the result still depends on Δt: G5’s fixed steps are the answer.</p>
<h3>13.2 From keys to a direction</h3><p>Forward minus back is −1, 0 or 1, and right minus left likewise. Combine them with the camera’s forward and right, taken flat, so that looking down doesn’t slow you.</p>
<p>Two keys together give a vector of length √2. Walking diagonally would be 41% faster. Bring any vector <i>longer than 1</i> back to 1. With no key pressed the length is 0, so don’t divide.</p>
<h3>13.3 The player has a size</h3><p>Treat the player as a sphere of radius r. It touches a wall when its centre is nearer than r. <code>scene(p)</code> returns exactly that distance, so the collision test is one comparison.</p>
<p>In other words, a sphere moving among shapes is a <i>point</i> moving among the same shapes grown by r. Growing a shape by r means subtracting r from its distance.</p>
<h3>13.4 Sliding</h3><p>Take the whole step first. If the distance d at the new place is less than r, push out along the wall’s normal by r − d.</p>
<p><i>Example.</i> Wall at x = 5, r = 0.5. From x = 4.4 step by (0.3, 0, 0.2): x = 4.7, d = 0.3. Push back by 0.2: x = 4.5. The 0.2 along z is untouched.</p>
<p><i>Why that is sliding.</i> Divide the step into the part along the normal and the part along the wall, as in case 9. The push changes only the first. For a flat wall one push is exact, because the distance grows at the same rate as you move out.</p>
<p>In a corner, pushing out of one wall can push into the other. Each round leaves a smaller overlap if the corner is wide enough, so repeat a few times. In a narrow gap it may never settle. Then keep the old position, since staying is always legal.</p>
<p>Leave the floor out of the scene that you walk against. Its normal points up, and you would be lifted by a radius.</p>
<h3>13.5 Steps that are too long</h3><p>Between two positions nothing is checked. A step longer than the wall is thick, plus 2r, can go from one free place to another through it. That is <b>tunnelling</b>. Divide the step into parts no longer than r. With r = 0.3 and Δt at most 0.1 s, walking at 3 m/s needs one, and running at 9 m/s needs three. Gregory describes the alternative, testing the whole swept path at once.</p>
<h3>13.6 What am I looking at?</h3><p>Of all things within reach, take the one whose direction makes the largest dot product with the view, and at least 0.9, which is about 26° from the centre. Direction means unit length: without dividing, a distant thing beats a near one. A thing exactly where you stand has no direction.</p>
<h3>13.7 The order of a frame</h3><p>Read the keys, move, find what is looked at, rebuild the G-buffer if the camera moved, light, choose characters, write. Moving <i>before</i> drawing means that a key pressed now is visible in this frame and not in the next.</p>`,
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
clues:[`First without turning. Then replace the two fixed directions by the camera’s, laid flat.`,`How much is missing to the radius?`,`In a corner, print the position after each push. Which wall pushed last, and into what?`],
ask:[`You could also go back to the old position. What would walking along a wall feel like then?`,`A wall is 0.2 thick, the radius is 0.3, and there are 30 frames a second. From which speed can a step pass through?`,`What happens to a player if the floor is part of the scene? How would you add stairs?`],
reads:[['s','8.5.2'],['s','8.5.5'],['s','9.5.4.1'],['s','13.5.3.6'],['p',663]],
show:()=>{const s=p=>Math.min(Math.hypot(p[0]+.5,p[2])-.5,Math.hypot(p[0]-1,p[2]-.35)-.35,1-Math.abs(p[2])),C=64,R=26,t=[];_each(C,R,(x,y)=>t.push(s([x,0,y])<0?'#':' '));for(const z of[-.6,-.1,.12,.5]){let p=[-1.4,0,z];for(let i=0;i<150;i++){p=slide(p,[.03,0,0],.08,s);const c=Math.floor((p[0]/(C*.6/R)+1)/2*C),r=Math.floor((1-p[2])/2*R);if(c>=0&&c<C&&r>=0&&r<R&&t[r*C+c]===' ')t[r*C+c]='o'}}return{cols:C,rows:R,chars:t.join('')}},showNote:'Seen from above. Four walkers all press right. Your slide decides where they go.'},

{id:14,t:'Two outputs from one engine',needs:[],story:`One engine can draw to a terminal and to a web page if it doesn’t know which it is drawing to. This case defines what lies between them and writes the terminal’s half. The separation is P4’s. The escape codes are listed in Microsoft’s documentation of console virtual terminal sequences.`,
q:`What must the engine hand over, so that a terminal and a web page can both show it?`,
body:`<h3>14.1 What passes between them</h3><p>The engine returns <code>{chars, colors}</code>: a string of cols × rows characters and three numbers for each. A terminal, a page and a test each read that. None of the engine’s code mentions a screen.</p>
<p>The test is the most useful of the three. Two frames are equal if their arrays are, so a change that should alter nothing can be checked without looking.</p>
<h3>14.2 Escape codes</h3><p>A terminal prints the characters it receives, except after the character ESC (code 27, written <code>\\x1b</code>), which begins an instruction:</p>
<div class="scroll"><table class="tb"><thead><tr><th>Sent</th><th>Effect</th></tr></thead><tbody><tr><td><code>\\x1b[H</code></td><td>cursor to the top left</td></tr><tr><td><code>\\x1b[38;2;255;128;0m</code></td><td>following text in this red, green, blue</td></tr><tr><td><code>\\x1b[0m</code></td><td>normal again</td></tr><tr><td><code>\\x1b[?25l</code> and <code>h</code></td><td>hide and show the cursor</td></tr><tr><td><code>\\x1b[?1049h</code> and <code>l</code></td><td>a separate screen, and back</td></tr></tbody></table></div>
<p>The last two change the state of the user’s terminal. The program must undo them however it ends, or leave behind a shell with no cursor.</p>
<h3>14.3 Why a frame flickers</h3><p>If you clear the screen and then draw, the terminal may show the empty state in between. Move the cursor to the top left and write over the old frame instead. Then every cell goes from its old character directly to the new one.</p>
<p>Send the frame in one write. Each write is a system call (C1), and between two writes the terminal may draw what it has so far. 3,200 small writes give it 3,200 chances to show half a frame.</p>
<h3>14.4 Sending less</h3><p>A colour code is up to 19 bytes: <code>\\x1b[38;2;</code> is 7, three numbers of up to 3 digits with two semicolons are 11, and <code>m</code> is 1. With one for each cell, 3,200 cells take 3,200 × 20 = 64,000 bytes a frame, or 1.9 MB/s at 30 frames a second.</p>
<p>The colour stays set until it is changed. So send a code only when it differs from the last one <i>sent</i>. If on average four neighbours share a colour, it is 800 × 19 + 3,200 = 18,400 bytes. Rounding each part to a multiple of 8 makes more neighbours equal.</p>
<p>A space shows no ink, so its colour can’t matter. Send no code for it, and <i>don’t record its colour as sent</i>. That second half is the usual mistake, and the next character then appears in the wrong colour.</p>
<h3>14.5 Running it in a terminal</h3><p>The workshop exports your engine as one file, <code>hall.mjs</code>. Run it with <code>node hall.mjs</code>, in Windows Terminal, on a Mac or on Linux. On Android it needs a terminal application that has Node, such as Termux.</p>
<p>A plain terminal sends a character when a key is pressed, and again while it is held, but nothing when it is released. The exported file treats a key as held for a short time after each character. The C++ track reads real key events (case 38).</p>
<h3>14.6 Putting it into the site</h3><p>The present engine is a class in <code>js/tb/engine3d.mjs</code>. The site uses <code>setWorld</code>, <code>resize</code>, <code>render</code>, <code>pick</code>, <code>project</code>, <code>load</code>, <code>live</code> and <code>paint</code>. Those are the interface. Keep them, and what is behind them can be replaced (T1):</p>
<ol><li>Take a picture of every platform on a branch, for comparison.</li><li>Divide <code>shade()</code> in two: what finds the surface, and what lights it. The first fills a G-buffer.</li><li>Keep the exact ray–box test. The stations are lists of boxes, and G1’s three divisions are quicker than marching.</li><li>Add shadows for the nearest few lamps.</li><li>Put reflections in a second buffer, rebuilt only when the camera moves.</li><li>Replace the drawing: no coloured blocks, but case 11’s division into ink and colour with case 2’s shapes.</li><li>Sort boxes into sections along the platform, and test only those that a ray can reach.</li></ol>
<p>One commit for each, with every platform loading after each. Cases 15 to 20 take the other way, and build a station of your own first.</p>`,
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
clues:[`What did the terminal receive last? Only that decides whether a colour has to be sent.`,`First the characters without any colour.`,`Before the first character no colour was sent. Which value never equals a real one?`],
ask:[`Each write is a system call. What can the terminal show between two of them?`,`Measure a real frame: bytes with a colour for every character, and bytes with your rule.`,`You want to send frames over the network as well. Which files change?`],
reads:[['s','8.2'],['s','11.1.4.6'],['s','10.8']],also:`Compare every escape code with Microsoft’s page "Console Virtual Terminal Sequences" before you use it in Windows Terminal.`}
]})();
