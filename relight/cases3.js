// Case 21: reflections, light travel and a floor that is nothing but mirror.
window.CASES.push((()=>{
const eq=(...a)=>`<div class="scroll eq">${a.map(x=>`<span>${x}</span>`).join('')}</div>`;
return {id:21,t:'Mirrors and the image method',needs:[3,9],story:'A flat mirror shows objects as if they were behind it, at the same distance. This case computes the mirror image of a point, the point on the mirror where the reflected ray meets it, and uses that to draw a fully reflective floor.',
q:'When I look at a mirror, where is the thing I’m seeing, and how did its light get to me?',
body:`<h3>21.1 The law of reflection</h3><p>A lamp sends light out in every direction, in straight lines, at 299,792,458 metres a second. That’s about 30 centimetres in a billionth of a second, or <b>one nanosecond</b>. When it meets a surface, three things can happen:</p><ul><li><b>It’s swallowed</b> and becomes heat. Black paint does this.</li><li><b>It scatters</b> in every direction. Paper, brick, skin. This is the diffuse light of case 6, and it looks the same from everywhere.</li><li><b>It bounces</b> off in one exact direction. Mirrors, still water, polished metal.</li></ul><p>Every real surface is a mixture. The shares can’t add up to more than all the light that arrived. A renderer that breaks that rule glows for no reason.</p>
<h3>21.2 Deriving the reflection path</h3><p>Light leaves the lamp, touches the floor once, and reaches your eye. Out of all the places it could touch, which one? Drag the touch point and watch the total length. Then press the button.</p>
<div data-fig="travel"></div>
<p>The true path is the <b>shortest</b> one. Pierre de Fermat worked out that light takes the quickest route, and that’s the same thing here. At that point, and only there, the angle in equals the angle out.</p>
<h3>21.3 The mirror image of a point</h3><p>Why does the shortest path have equal angles? Fold the picture. Reflect the lamp through the floor to an image of the lamp the same distance below. The path from lamp to floor to eye has exactly the length of the path from <b>image</b> to floor to eye. And the shortest way from the image to you is a straight line.</p><p>So a mirror isn’t a picture on a surface. <b>It’s a window into a second room.</b> Your eye believes light came straight, so it sees the lamp where the image is: below the floor, as deep as the lamp is high.</p>${eq('image = P − 2 ((P − Q) · N) N')}<p>Q is any point on the mirror and N is its normal. It’s the formula from case 9, used on a place and not a direction. For a floor at y = 0, it only flips the sign of y.</p><p>Eye at (0, 1, 0), lamp at (4, 3, 0). The image is at (4, −3, 0). The straight line to it drops 4 while crossing 4, so it reaches the floor after dropping 1: at x = 1. The light travelled √(4² + 4²) = 5.66 m, in 18.9 nanoseconds.</p>
<h3>21.4 Handedness under reflection</h3><p>A floor mirror flips up and down and nothing else. A wall mirror flips front and back. It never swaps left and right. You do that, by imagining yourself turned round to stand in its place. It’s the same single flip as the window matrix in case 1.</p>
<h3>21.5 A fully reflective floor</h3><p>Go back to the lamp on the first page and set the floor to <b>Mirror</b>. Then drag the lamp and look for these:</p><ul><li><b>The floor has no colour.</b> It scatters nothing, so you never see <i>it</i>. You only see what it shows you.</li><li><b>Shadows on the floor are gone.</b> A shadow is a place where scattered light is missing. No scatter, no shadow. You still see shadows on the reflected wall.</li><li><b>The lamp doesn’t light the floor.</b> It appears once, as its own reflection, in one spot. Move your eye and the spot moves. A wet floor stretches that spot into a streak, because it’s slightly rough.</li><li><b>The ball touches its twin.</b> That contact is how people judge whether something stands on a floor. Get it wrong and everything floats.</li></ul><p>Set it to Wet and you get some of each. A wet floor also scatters less than a dry one, so it looks darker. Most real floors are a mixture like this.</p>
<h3>21.6 Recursive reflection</h3><p>Stand between two mirrors and you see yourself again and again, each one further off and darker. Each bounce keeps only a share. At 90%, five bounces leave 0.9⁵ = 0.59 and twenty leave 0.12. A good bathroom mirror is close to that, and slightly green, so the far copies turn green.</p>
<div data-fig="corridor"></div>
<p>So follow the ray in a loop, carrying one number for each colour: how much of the light at the next place will survive the trip back to you. Call it <b>what’s left</b>. It starts at 1.</p><ol><li>Find the surface. Nothing there? Stop.</li><li>Add its own light, times the share it <i>doesn’t</i> mirror, times what’s left.</li><li>Multiply what’s left by the share it does mirror.</li><li>If almost nothing is left, or you’ve bounced enough, stop.</li><li>Lift off, reflect, go again.</li></ol><p><b>Follow light backwards.</b> Real light goes from lamp to eye, but almost none of it reaches your eye. So start at the eye and walk the path the other way. The path is the same in both directions. That’s called reversibility, and every ray method rests on it.</p>
<h3>21.7 Glossy reflection</h3><p>Brushed steel and damp concrete are millions of tiny mirrors, each tilted a little. So the bounce goes <i>near</i> the perfect direction. Nudge the direction by a small random arrow, take several, and average. Case 10 gave you both tools. Small nudges give a soft reflection that’s sharp near the contact and blurs with height. That’s what you see on a wet platform.</p>
<h3>21.8 Three implementations in games</h3><ul><li><b>Follow rays</b>, as here. Right for any shape, and the dearest.</li><li><b>Draw the room twice.</b> Reflect the camera through the floor, draw, and show that picture in the floor. Eberly does this in §20.10. Perfect for one flat mirror, and fast for triangles.</li><li><b>Look it up.</b> Reuse what’s already on screen, or a picture of the room made earlier. Gregory covers environment maps. Cheap, and wrong at the edges.</li></ul>
<h3>21.9 The speed of light</h3><p>Not in a room. Your frame lasts 33 million nanoseconds and the trip takes 19. Games treat light as instant, and they’re right to. Sound is a million times slower, which is why case 12 needs delays and this one doesn’t. It is the same construction: case 12’s echo also came from an image source.</p>`,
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
clues:['Draw the floor as a line, with the lamp above it. Put the image below. Now take a ruler.','touchPoint is a straight line from the eye to the image, meeting a plane. You met that plane in case 16.','For follow, keep two things through the loop: the light so far, and what’s left. Write down both for two bounces by hand.','If roughen points below the surface, you know a function that turns a direction back up.'],
ask:['Why can’t a perfect mirror have a shadow on it?','Stand in front of a wall mirror and raise your right hand. What has actually been flipped?','To see yourself from head to toe, how tall must a mirror be? Prove it with image points. Does stepping back help?','Why is it fair to follow light backwards from the eye?','For a TRIPLE BLACK platform on a phone, which of the three ways would you choose, and why?'],
reads:[['p',933],['p',935],['p',938],['s','11.1.2.1'],['s','11.1.3.1'],['s','11.3.3.3'],['s','11.3.1.4']],also:'For more on light’s shortest path, read about Fermat’s principle. Richard Feynman’s QED explains why mirrors really work.',
show:()=>{const balls=[{c:[-1.05,.75,3.6],r:.75,k:[.9,.25,.15],m:.06},{c:[.75,.95,4.6],r:.95,k:[.05,.06,.07],m:.88},{c:[1.35,.32,2.7],r:.32,k:[1,.7,.2],m:.04}],L=[-1.6,3.2,1.6],C=76,R=32,a=new Float32Array(C*R*3),U=v=>{const l=Math.hypot(...v);return v.map(x=>x/l)};
const look=(o,d)=>{let t=1e9,h=null;for(const b of balls){const q=[0,1,2].map(i=>o[i]-b.c[i]),B=q[0]*d[0]+q[1]*d[1]+q[2]*d[2],D=B*B-(q[0]**2+q[1]**2+q[2]**2-b.r**2);if(D<0)continue;const s=-B-Math.sqrt(D);if(s>1e-4&&s<t){t=s;const p=o.map((x,i)=>x+d[i]*s);h={p,n:p.map((x,i)=>(x-b.c[i])/b.r),k:b.k,m:b.m}}}
const plane=(i,v,n,k,m)=>{const s=(v-o[i])/d[i];if(s>1e-4&&s<t){t=s;h={p:o.map((x,j)=>x+d[j]*s),n,k,m}}};plane(1,0,[0,1,0],[0,0,0],.97);plane(2,7.5,[0,0,-1],[.3,.45,.42],0);plane(0,-3.4,[1,0,0],[.5,.42,.3],0);plane(0,3.4,[-1,0,0],[.28,.3,.5],0);plane(1,4.4,[0,-1,0],[.12,.12,.14],0);if(!h)return null;
if(h.m<.9&&h.n[1]<.99){const u=Math.abs(h.n[0])>.9?h.p[2]:h.p[0];if(h.p[2]>7.4||Math.abs(h.p[0])>3.3)if(((h.p[1]/.5)%1+1)%1<.1||((u/.9)%1+1)%1<.06)h.k=h.k.map(x=>x*.45)}
const v=L.map((x,i)=>x-h.p[i]),D2=v[0]**2+v[1]**2+v[2]**2,l=U(v),f=Math.max(0,h.n[0]*l[0]+h.n[1]*l[1]+h.n[2]*l[2])*19/(1.5+D2);return{p:h.p,n:h.n,color:h.k.map((x,i)=>x*(.2+f*[1,.88,.7][i])),mirror:h.m}};
_each(C,R,(x,y,i)=>{const d=U([x*.62,y*.62-.1,1]);a.set(follow([0,1.5,-1],d,look,6),i*3)});return _lit(C,R,a)},showNote:'Your follow, with six bounces. The floor is all mirror. The big ball is too, so you can find the room inside it, and the ball inside the floor.'}
})());
