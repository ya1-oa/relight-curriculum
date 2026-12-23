// Case 21: reflections, light travel and a floor that is nothing but mirror.
window.CASES.push((()=>{
const eq=(...a)=>`<div class="scroll eq">${a.map(x=>`<span>${x}</span>`).join('')}</div>`;
return {id:21,t:'Mirrors and the image method',needs:[3,9],story:`A flat mirror shows things as if they stood behind it, as far behind as they are in front. This case proves that, finds the point on the mirror where the eye sees a lamp, and follows rays between several mirrors. The formula is case 9’s, applied to points (Eberly 20.2, p. 933, and 20.10, p. 935).`,
q:`Where is the thing that I see in a mirror, and which way did its light take?`,
body:`<h3>21.1 What a surface does with light</h3><p>Light that reaches a surface is absorbed, scattered in all directions, or mirrored in one direction. Case 6 computes the second and case 9 the third. The three shares add up to 1. If a renderer’s shares add up to more, a room with light walls grows brighter with every bounce, without end.</p>
<p>So when a floor mirrors a share m, only 1 − m of the light is left to be scattered. A wet floor looks darker than a dry one, apart from its reflections.</p>
<h3>21.2 The shortest path by way of the mirror</h3>
<div data-fig="travel"></div><p>Light goes from a lamp to the floor and on to the eye. Of all the points where it could touch the floor, it takes the one that makes the whole path <b>shortest</b>. That is Fermat’s principle, for light in a single material. Drag the point in the figure and watch the length.</p>
<h3>21.3 The image</h3><p>Mirror the lamp through the floor. For <i>any</i> point X on the floor, the distance from the lamp to X equals that from the image to X, because the mirror keeps lengths and leaves X where it is. So the path lamp–X–eye is as long as image–X–eye. The shortest way from the image to the eye is a straight line, and the point sought is where that line crosses the floor.</p>
<p>Equal angles follow. The line meets the floor at one angle on both sides, and mirroring the lower half gives the incoming ray at the same angle.</p>
<div class="scroll eq"><span>image = P − 2((P − Q) · N) N</span></div>
<p>with Q any point of the mirror. For a floor at y = 0 it changes the sign of y.</p>
<p><i>Example.</i> Eye (0, 1, 0), lamp (4, 3, 0), image (4, −3, 0). From the eye to the image the line falls 4 while going 4 across. It has fallen 1 after a quarter of the way: x = 1. The light travelled √(16 + 16) = 5.66 m. If the eye and the lamp aren’t both in front of the mirror, there is no such point.</p>
<h3>21.4 Does a mirror swap left and right?</h3><p>A floor changes the sign of one coordinate, y, and a wall mirror the one that points into the wall. Neither changes left and right. What does change is <b>handedness</b>: a matrix with one sign changed has determinant −1 (F2), so a right hand becomes a left one, and a triangle’s corners run the other way round. You see left and right swapped because you compare the image with yourself <i>turned round</i> to face you, and turning does swap them.</p>
<h3>21.5 A floor that is all mirror</h3>
<div data-fig="corridor"></div><p>On the first page choose the floor <b>Mirror</b>. Then look for what follows from m = 1:</p>
<ul><li>The floor itself can’t be seen, since it scatters nothing.</li><li>No shadow lies on it. A shadow is missing scattered light, and there is none to miss.</li><li>The lamp appears in it once, at the point computed above, and that point moves with your eye.</li><li>The ball touches its image. People judge whether a thing stands on a floor by that contact. If the lift in the code is too large, a gap opens there.</li></ul>
<h3>21.6 Mirrors that see mirrors</h3><p>Between two mirrors the ray goes back and forth. With a share m at each, m<sup>n</sup> is left after n: at 0.9, 0.59 after 5 and 0.12 after 20. Follow it in a loop, with a number <code>left</code> for the share that still counts:</p>
<ol><li>Find what the ray hits. Nothing: stop.</li><li>Add its own light × (1 − m) × left.</li><li>Multiply left by m. If little is left, or there were enough bounces: stop.</li><li>Lift off, reflect, go on.</li></ol>
<p>The loop starts at the <i>eye</i>, against the direction of the light. That is allowed because a path is the same in both directions. It is done because almost no ray from a lamp ever reaches the eye.</p>
<p><i>How many bounces?</i> For less than 1% to be left at m = 0.9 takes 44, since 0.9<sup>44</sup> = 0.0097. At m = 0.5 it takes 7.</p>
<h3>21.7 Rough mirrors</h3><p>Brushed steel is like many tiny mirrors, each tilted a little. Send several rays, each turned by a small random amount from the exact direction, and average (case 10). If a random turn points below the surface, choose again or reflect it up, or the ray would start inside the floor. Near the point of contact, the reflected thing is close, and small turns hardly spread. Farther up they spread more. So the image is sharp at the foot and blurred at the head.</p>
<h3>21.8 Three ways it is done</h3><div class="scroll"><table class="tb"><thead><tr><th>Method</th><th>Right for</th><th>Cost</th></tr></thead><tbody><tr><td>follow rays</td><td>any shape</td><td>the most</td></tr><tr><td>draw the scene again, mirrored (Eberly 20.10)</td><td>one flat mirror</td><td>one more drawing</td></tr><tr><td>look it up in a picture made earlier, or in this frame</td><td>distant things, and what is on the screen</td><td>little</td></tr></tbody></table></div>
<p>The third shows nothing that isn’t in the picture. That is why reflections in many games vanish at the edge of the screen.</p>
<h3>21.9 How long does light take?</h3><p>Light travels 0.2998 m in a nanosecond. The 5.66 m take 18.9 ns, and a frame lasts 33,000,000. So a renderer treats light as immediate. Sound needs 16.5 ms for the same path, half a frame. Case 12 therefore computes delays, from the same image point.</p>`,
ex:`// A different problem: one cushion in billiards. Where do I aim on the rail?
// The table is flat, and the rail runs along y = 0.
function aim(ball, pocket) {
  const image = [pocket[0], -pocket[1]];              // the pocket, behind the rail
  const t = ball[1] / (ball[1] - image[1]);           // how far along until y = 0
  return ball[0] + (image[0] - ball[0]) * t;
}
aim([0, 2], [9, 1]);   // 6: aim at x = 6

// What is left of £100 after a 20% loss, three times over?
let left = 100;
for (let i = 0; i < 3; i++) left *= 0.8;
left;                  // about 51.2`,
contract:`<ul><li><code>mirrorPoint(p, q, n)</code> returns the image of p. The mirror goes through q, and n is its unit normal.</li><li><code>touchPoint(lamp, eye, q, n)</code> returns the place on the mirror where the eye sees the lamp, or <code>null</code> if they aren’t both in front of it, on the side n points to.</li><li><code>lightTime(points)</code> returns the <b>nanoseconds</b> light needs to go through the points in order.</li><li><code>follow(o, d, look, bounces)</code> returns <code>[r, g, b]</code>. <code>look(o, d)</code> gives <code>null</code> or <code>{p, n, color, mirror}</code>. <code>color</code> is the light the surface sends out by itself, and <code>mirror</code> is its share from 0 to 1. <code>bounces</code> is how many times you may reflect. Stop when less than 0.01 is left. Lift off by 0.001 before each new ray.</li><li><code>roughen(r, n, amount, r1, r2)</code> returns a unit direction near r, never pointing below the surface. Amount 0 returns r. The r1 and r2 are random numbers from 0 to 1.</li></ul>`,
stub:`function mirrorPoint(p, q, n) {
  return p;
}

function touchPoint(lamp, eye, q, n) {
  return null;
}

function lightTime(points) {
  return 0;
}

function follow(o, d, look, bounces) {
  return [0, 0, 0];
}

function roughen(r, n, amount, r1, r2) {
  return r;
}
`,
trace:[['A floor at y = 1. A lamp at height 4. Its image is at height',()=>mirrorPoint([0,4,0],[0,1,0],[0,1,0])[1]],['Floor at y = 0. Eye (0, 2, 0), lamp (6, 1, 0). The light touches at x =',()=>touchPoint([6,1,0],[0,2,0],[0,0,0],[0,1,0])[0]],['Four bounces off mirrors that keep half. What is left?',()=>.0625],['You see half a mirror: its own colour 0.2, showing a wall of 0.8. The result =',()=>follow([0,1,0],[0,-1,0],(o,d)=>d[1]<0?{p:[0,0,0],n:[0,1,0],color:[.2,0,0],mirror:.5}:{p:[0,5,0],n:[0,-1,0],color:[.8,0,0],mirror:0},5)[0]]],
tests:[['The image sits as far behind as you stand in front, even for a tilted mirror',()=>_same(mirrorPoint([2,3,1],[9,0,9],[0,1,0]),[2,-3,1])&&_same(mirrorPoint([1,0,0],[0,0,0],[.6,.8,0]),[.28,-.96,0])&&_same(mirrorPoint(mirrorPoint([3,1,4],[1,1,1],[0,.6,.8]),[1,1,1],[0,.6,.8]),[3,1,4])],
['The touch point matches the worked numbers',()=>_same(touchPoint([4,3,0],[0,1,0],[0,0,0],[0,1,0]),[1,0,0])],
['Angle in equals angle out, and no other point is shorter',()=>{const L=[3,2,5],E=[-1,1.5,0],p=touchPoint(L,E,[0,-1,0],[0,1,0]);if(!p||!_near(p[1],-1))return false;const D=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]),len=q=>D(L,q)+D(q,E);if(!_near((L[1]+1)/D(L,p),(E[1]+1)/D(E,p)))return false;for(const[x,z]of[[.2,0],[-.2,0],[0,.2],[0,-.2],[.1,.1]])if(len([p[0]+x,-1,p[2]+z])<=len(p))return false;return true}],
['Behind the mirror there is nothing to see',()=>touchPoint([4,-3,0],[0,1,0],[0,0,0],[0,1,0])===null&&touchPoint([4,3,0],[0,-1,0],[0,0,0],[0,1,0])===null],
['Light takes about 3.34 nanoseconds a metre',()=>_near(lightTime([[0,0,0],[0,0,1]]),3.33564,1e-4)&&_near(lightTime([[4,3,0],[1,0,0],[0,1,0]]),Math.sqrt(32)*3.3356409,1e-4)],
['A perfect mirror shows none of its own colour',()=>_same(follow([0,1,0],[0,-1,0],(o,d)=>d[1]<0?{p:[0,0,0],n:[0,1,0],color:[9,9,9],mirror:1}:{p:[0,5,0],n:[0,-1,0],color:[.1,.2,.3],mirror:0},5),[.1,.2,.3])],
['Two facing mirrors fade as they should, and stop on time',()=>{let k=0;const r=follow([0,1,0],[0,-1,0],(o,d)=>{k++;return d[1]<0?{p:[0,0,0],n:[0,1,0],color:[1,0,0],mirror:.5}:{p:[0,2,0],n:[0,-1,0],color:[0,1,0],mirror:.5}},3);return k===4&&_near(r[0],.5+.125)&&_near(r[1],.25+.0625)}],
['It gives up when almost nothing is left, and a miss adds nothing',()=>{let k=0;follow([0,1,0],[0,-1,0],(o,d)=>{k++;return{p:[0,d[1]<0?0:2,0],n:[0,d[1]<0?1:-1,0],color:[1,1,1],mirror:.05}},50);return k===2&&_same(follow([0,1,0],[0,1,0],()=>null,5),[0,0,0])}],
['Each new ray starts just off the surface, in the mirrored direction',()=>{let ok=false;follow([0,1,0],[.6,-.8,0],(o,d)=>{if(d[1]<0)return{p:[.75,0,0],n:[0,1,0],color:[0,0,0],mirror:1};ok=_same(d,[.6,.8,0])&&o[1]>0&&o[1]<.01&&Math.abs(o[0]-.75)<.01;return null},5);return ok}],
['Rough bounces stay near, stay above, and spread with the amount',()=>{const r=[.8,.6,0],n=[0,1,0],dev=a=>{let s=0;for(let i=0;i<2000;i++){const v=roughen(r,n,a,(i+.5)/2000,(i*.618)%1);if(!_near(Math.hypot(...v),1,1e-4)||v[1]<-1e-6)return NaN;s+=1-(v[0]*r[0]+v[1]*r[1])}return s/2000};return _same(roughen(r,n,0,.3,.7),r)&&dev(.1)>0&&dev(.1)<.02&&dev(.5)>dev(.1)&&dev(1)>dev(.5)}]],
clues:[`Draw the floor as a line, the lamp above it and its image below. What does a ruler from the eye to the image show?`,`The line from the eye to the image crosses the plane of the mirror. You computed such a crossing in case 16.`,`Two values go through the loop: the light collected so far, and the share that is left. Work out both for two bounces on paper.`,`A direction that points into the surface can be mirrored out of it. Which function does that?`],
ask:[`What is a shadow on a surface that scatters nothing?`,`Raise your right hand in front of a wall mirror. Which coordinate has changed its sign, and which of them do people name?`,`How tall must a mirror be for you to see yourself completely? Prove it with image points. Does it help to step back?`,`Light goes from the lamp to the eye, and the program from the eye to the lamp. Why is the result the same, and why is this direction chosen?`,`Which of the three ways would you choose for the wet floor of a platform on a phone? Support it with numbers from case 20.`],
reads:[['p',933],['p',935],['p',938],['s','11.1.2.1'],['s','11.1.3.1'],['s','11.3.3.3'],['s','11.3.1.4']],also:`On the shortest path: Fermat’s principle. Richard Feynman explains in "QED" why it holds.`,
show:()=>{const balls=[{c:[-1.05,.75,3.6],r:.75,k:[.9,.25,.15],m:.06},{c:[.75,.95,4.6],r:.95,k:[.05,.06,.07],m:.88},{c:[1.35,.32,2.7],r:.32,k:[1,.7,.2],m:.04}],L=[-1.6,3.2,1.6],C=76,R=32,a=new Float32Array(C*R*3),U=v=>{const l=Math.hypot(...v);return v.map(x=>x/l)};
const look=(o,d)=>{let t=1e9,h=null;for(const b of balls){const q=[0,1,2].map(i=>o[i]-b.c[i]),B=q[0]*d[0]+q[1]*d[1]+q[2]*d[2],D=B*B-(q[0]**2+q[1]**2+q[2]**2-b.r**2);if(D<0)continue;const s=-B-Math.sqrt(D);if(s>1e-4&&s<t){t=s;const p=o.map((x,i)=>x+d[i]*s);h={p,n:p.map((x,i)=>(x-b.c[i])/b.r),k:b.k,m:b.m}}}
const plane=(i,v,n,k,m)=>{const s=(v-o[i])/d[i];if(s>1e-4&&s<t){t=s;h={p:o.map((x,j)=>x+d[j]*s),n,k,m}}};plane(1,0,[0,1,0],[0,0,0],.97);plane(2,7.5,[0,0,-1],[.3,.45,.42],0);plane(0,-3.4,[1,0,0],[.5,.42,.3],0);plane(0,3.4,[-1,0,0],[.28,.3,.5],0);plane(1,4.4,[0,-1,0],[.12,.12,.14],0);if(!h)return null;
if(h.m<.9&&h.n[1]<.99){const u=Math.abs(h.n[0])>.9?h.p[2]:h.p[0];if(h.p[2]>7.4||Math.abs(h.p[0])>3.3)if(((h.p[1]/.5)%1+1)%1<.1||((u/.9)%1+1)%1<.06)h.k=h.k.map(x=>x*.45)}
const v=L.map((x,i)=>x-h.p[i]),D2=v[0]**2+v[1]**2+v[2]**2,l=U(v),f=Math.max(0,h.n[0]*l[0]+h.n[1]*l[1]+h.n[2]*l[2])*19/(1.5+D2);return{p:h.p,n:h.n,color:h.k.map((x,i)=>x*(.2+f*[1,.88,.7][i])),mirror:h.m}};
_each(C,R,(x,y,i)=>{const d=U([x*.62,y*.62-.1,1]);a.set(follow([0,1.5,-1],d,look,6),i*3)});return _lit(C,R,a)},showNote:'Your follow, with six bounces. The floor is all mirror. The big ball is too, so you can find the room inside it, and the ball inside the floor.'}
})());
