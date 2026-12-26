// Pictures and worlds, written from the first line to the last (CP-0046): G1 rays, G2 triangles and trees, T1 your engine, T0 the engine in C++, G3 models, G4 characters, G5 a world that repeats.
{
const { more, a, run, js, cc, sh, code, ask, tryit, talk, work, tb } = GROW, eq = t => `<div class="scroll eq"><span>${t}</span></div>`;

/* ---------- G1 ---------- */
Object.assign(window.RES.G1, {
why: `How does a computer draw a ball? One way is wonderfully simple. For each place on the screen, send out a ray and ask: what does it hit first? This is how your ASCII renderer works, and also the films of Pixar. In this module you work out the two most important answers yourself, for the ball and the box, and in the end a lit ball with a shadow stands in your terminal, made of letters. The mathematics is that of F2, and the camera follows David Eberly’s book, chapter 2.`,
lesson: `
<h3>From a pixel to a ray</h3>
<p>Imagine your eye at a point, and in front of it a window with a grid. Through each little field goes a straight line into the world. This is the <b>ray</b>. It has a start O and a direction D, and every point on it can be written like this:</p>
${eq('P(t) = O + t · D')}
<p>t is how far you go. If D has the length 1, t is simply the distance. Negative t lies behind you.</p>
${run('A ball in ten lines. Why is y multiplied by 2? Try it without.', `
W, H = 38, 18
for row in range(H):
    line = ''
    for col in range(W):
        x = (col - W / 2) / H
        y = (H / 2 - row) / H * 2
        line += '#' if x*x + y*y < .7 \\
                else '.'
    print(line)
`)}
<p>A letter in the terminal is about twice as high as it is wide. If you treat it as a square, your ball becomes an egg. So one step to the side counts only half as much as a step down. This is the first correction in every ASCII renderer (case 1).</p>

<h3>A sphere</h3>
<p>A ball consists of all points that are at a distance r from the centre C. Put the ray in, and you get an equation with t²:</p>
${eq('t² + 2bt + c = 0, with m = O − C, b = m · D, c = m · m − r²')}
<p>You know the solution from school: t = −b ± √(b² − c). A line usually goes in on one side of the ball and out on the other. That is why there are two solutions. Three cases are important:</p>
<ul><li>Nothing under the root (b² − c is negative): the ray <b>misses</b>.</li><li>c is positive: you stand <b>outside</b>. Take the smaller t, the entry.</li><li>c is negative: you stand <b>inside</b>. The smaller one lies behind you, so take the larger.</li></ul>
${run('Now with light. Move the light to the left: (-2, 3, -2).', `
from math import sqrt
def dot(a, b): return sum(
    x * y for x, y in zip(a, b))
def unit(v):
    n = sqrt(dot(v, v))
    return [x / n for x in v]
def sphere(O, D, C, r):
    m = [o - c for o, c in zip(O, C)]
    b, c = dot(m, D), dot(m, m) - r * r
    q = b * b - c
    if q < 0: return None
    t = -b - sqrt(q)
    if t < 0: t = -b + sqrt(q)  # inside
    return t if t > 0 else None

L = unit((2, 3, -2))            # to the light
C, r = (0, 0, 4), 1.5
for row in range(17):
    line = ''
    for col in range(38):
        D = unit(((col - 18.5) / 17,
                  (8 - row) / 8.5, 2))
        t = sphere((0, 0, 0), D, C, r)
        if t is None: line += ' '; continue
        P = [t * d for d in D]
        N = [(p - c) / r for p, c in zip(P, C)]
        light = max(0, dot(N, L))
        line += '.:-=+*#%@'[int(light * 8.9)]
    print(line)
`)}
<p>The <b>normal</b> N is the direction that points straight out of the surface. On a ball it is simply from the centre to the point. How bright is the place? As much as it is turned towards the light, and that is N · L (Lambert, case 6). If somebody stands inside the ball, the normal must be turned round.</p>
${tryit('Ball at (0, 0, 5) with radius 2, ray from the origin along (0, 0, 1). Compute both t in your head.', 'It goes in at 3 and out at 7. With the formula: b = −5, c = 25 − 4 = 21, b² − c = 4, t = 5 ± 2.')}

<h3>A box</h3>
<p>A box that stands straight is the overlap of three <b>slabs</b>: between left and right, between bottom and top, between front and back. For each, compute when the ray goes in and when it goes out. You are in the box when you are in <b>all three</b>:</p>
${run('The second ray seems to go towards the box. Why does it miss?', `
def box(O, D, lo, hi):
    near, far = float('-inf'), float('inf')
    for o, d, a, b in zip(O, D, lo, hi):
        if d == 0:              # parallel
            if not a <= o <= b: return None
            continue
        t1, t2 = sorted(((a - o) / d,
                         (b - o) / d))
        near, far = max(near, t1), min(far, t2)
        print(f'   in {t1:5.2f} out {t2:5.2f}')
    if near > far or far <= 0: return None
    return near if near > 0 else far
lo, hi = (-1, -1, 4), (1, 1, 6)
print(box((0, 0, 0), (0, 0, 1), lo, hi))
print(box((0, 0, 0), (.6, 0, .8), lo, hi))
print(box((0, 0, 5), (0, 0, 1), lo, hi))
`)}
<p>The <b>last</b> entry and the <b>first</b> exit decide. The second ray leaves the slab “left to right” at 1.67 and gets into “front to back” only at 5. It was never in both. The third one starts inside, so take the exit.</p>
<p>The line with <code>d == 0</code> looks superfluous, since dividing by 0 gives “infinite” on many machines and everything works out. Except when the start lies exactly on the wall. Then it is 0/0, which is no number, and every comparison with it is false. Such a mistake appears once in a thousand pictures as a single black dot.</p>

<h3>Is the point in shadow?</h3>
<p>You have hit something. Is it lit? Send a second ray, from there to the light. If it meets something on the way, the place lies in shadow. You need only yes or no here, so you may stop at the first thing you find.</p>
<p>Now everyone makes the same mistake once. The start lies exactly <b>on</b> the surface, and through rounding perhaps a hair’s breadth inside. Then the ball shadows itself, and is covered with black freckles. So start a little way outside: P + 0.001 · N.</p>
${tryit('What does one more light cost?', 'One more ray for each place that is hit. With 12,000 characters and three lights, up to 36,000 more questions to the whole world. That is why one stops early, and why G2 builds a tree.')}

<h3>Rays or triangles</h3>
<p>There is also the other way round. For each <b>thing</b> ask: which places on the screen does it cover? That is what graphics cards do, with millions of triangles. A second table remembers for each place how far away the nearest thing is so far (the <b>depth buffer</b>).</p>
${tb(['', 'goes through', 'gets for free'], ['<b>Rays</b>', 'all pixels, and for each the things', 'shadows, mirrors, glass'], ['<b>Triangles</b>', 'all triangles, and for each its pixels', 'speed, since hardware is built for it'])}
<p>Today’s games do both: triangles for the picture, and rays for reflections.</p>
${more(`${a('https://raytracing.github.io/books/RayTracingInOneWeekend.html', 'Ray Tracing in One Weekend')}, free, with wonderful pictures, and case 1 of your own renderer.`)}

${work([
 '<b>Go inside.</b> Put the eye into the ball. What do you see, and which lines have to be right for it?',
 '<b>Freckles.</b> Add a floor and shadows, and start the shadow ray exactly on the surface.',
 '<b>Two balls.</b> Which one is in front? Add a second one, and take the smaller t.',
 '<b>Count.</b> How many ray tests does a picture of 120 × 40 with 20 objects and 2 lights need?'], [
 'Derive the equation of the ball on paper, from |P − C|² = r², without looking.',
 'Compute a ray against a box by hand, with numbers of your own, and check with the program.',
 'Draw three rays: one misses, one starts inside, one has the ball behind it. Write the signs of b and c beside them.'])}
${talk(
 ask('How does a ray tracer work?', 'For each pixel a ray goes from the eye into the scene. I look for the nearest object that it hits: for a ball by solving a quadratic equation, for a box by intersecting three intervals. At the hit I take the normal and compute how much it is turned to the light. A second ray to the light says if something is in between. For mirrors, the ray goes on. I built one that draws with letters, and I can show it.', 'What is slow about it, and what do you do against it?'),
 ask('Ray casting or rasterisation?', 'Rasterising goes through the triangles and asks which pixels each covers. Hardware does that extremely fast, and memory access is regular. Rays go through the pixels and ask what they hit. They need a tree over the objects, but shadows, mirrors and glass come by themselves. For a few round shapes in a terminal, rays are simpler. For a game with millions of triangles, one rasterises first.', 'What is the depth buffer for?'),
 ask('Your picture has small black dots on lit surfaces. What is it?', 'Probably the shadow rays start on the surface itself, and rounding puts some of them inside. So the object shadows itself. I move the start a little along the normal, with a distance that fits the size of the scene. If the dots stay, I look for numbers that aren’t numbers, such as 0 divided by 0 at a parallel wall.', 'What happens if the distance is too large?'))}
`});

/* ---------- G2 ---------- */
Object.assign(window.RES.G2, {
why: `Every 3D game consists of triangles, millions of them, with pictures stretched over them. In this module you draw such a triangle yourself, with a texture that lies correctly in space. Then you build a tree that finds the right one among thousands of objects with a dozen questions. And at the end you follow a triangle through the graphics card. The sources are Eberly’s book, sections 2.2 to 2.6 and 3.1, and for the tree the ideas of F3 and F4.`,
lesson: `
<h3>Three weights</h3>
<p>A triangle has three corners, each with a colour. Which colour is in the middle? And near one corner? For each point there are three numbers that say how much each corner has a say. They add up to 1, and they are simply <b>areas</b>:</p>
${run('Which letter is in which corner? What are the weights exactly in the middle?', `
def area2(A, B, P):      # twice the area
    return (B[0]-A[0]) * (P[1]-A[1]) \\
         - (B[1]-A[1]) * (P[0]-A[0])
def weights(A, B, C, P):
    whole = area2(A, B, C)
    return (area2(B, C, P) / whole,
            area2(C, A, P) / whole,
            area2(A, B, P) / whole)
A, B, C = (2, 1), (36, 6), (12, 17)
for y in range(18):
    line = ''
    for x in range(38):
        w = weights(A, B, C, (x, y))
        if min(w) < 0: line += ' '
        else: line += 'abc'[w.index(max(w))]
    print(line)
print([round(w, 2) for w in weights(
    A, B, C, (50 / 3, 24 / 3))])
`)}
<p>If one of them is negative, the point lies outside. So the same three numbers also say <b>which pixels belong to the triangle</b>. They are called <b>barycentric coordinates</b>.</p>
<p>The area can also be negative, namely if the corners are listed the other way round. This is used on purpose: with a closed body, one sees only triangles that are turned towards us. The others can be left out at once (<b>back-face culling</b>). That halves the work.</p>

<h3>Why textures bend</h3>
<p>You stand on a road that runs into the distance. Half way up the picture, is that half way along the road? No. What is far away is squeezed together. So you may not simply share out the texture evenly over the screen:</p>
${run('A road from distance 1 to distance 4. How far along it is the middle of the picture?', `
def wrong(s): return s
def right(s, w0=1, w1=4):
    # u goes from 0 to 1
    top = (1 - s) * 0 / w0 + s * 1 / w1
    bottom = (1 - s) / w0 + s / w1
    return top / bottom
print('middle:', wrong(.5), right(.5))
for f in (wrong, right):
    print(f.__name__)
    for row in range(12):        # far on top
        s = 1 - (row + .5) / 12
        stripe = int(f(s) * 12) % 2
        half = 4 + row
        print(('#' if stripe else '-')
              .center(1) * half * 2)
`)}
<p>In the second picture the stripes get narrower towards the top, as in reality. The middle of the picture is only a <b>fifth</b> of the way.</p>
<p>Why this formula? On the screen, neither the place nor the distance w changes evenly, but <b>1/w</b> does, and u/w too. (Take a straight line in space, divide by w, and you see it.) So share out these two evenly, and divide at the end. The first PlayStation didn’t do that. That is why the walls swim in its games.</p>

<h3>A tree of boxes</h3>
<p>1,000 balls and a ray. Asking all of them means 1,000 questions, for every pixel. Better: put the balls into boxes, these into larger ones, up to one large box. If the ray misses a box, <b>everything</b> in it is done:</p>
${run('1,000 balls. How many must be tested with the tree? Is the answer the same?', `
import random
from math import sqrt
rng = random.Random(2)
balls = [([rng.uniform(-20, 20) for _ in 'xyz'],
          .4) for _ in range(1000)]
def bounds(bs): return (
    [min(c[i] - r for c, r in bs)
     for i in range(3)],
    [max(c[i] + r for c, r in bs)
     for i in range(3)])
def build(bs):
    lo, hi = bounds(bs)
    if len(bs) <= 4: return lo, hi, bs, None
    ax = max(range(3),
             key=lambda i: hi[i] - lo[i])
    bs = sorted(bs, key=lambda b: b[0][ax])
    m = len(bs) // 2
    return lo, hi, None, (build(bs[:m]),
                          build(bs[m:]))
def enter(O, D, lo, hi):
    n, f = 0, 1e9
    for o, d, a, b in zip(O, D, lo, hi):
        t1, t2 = sorted(((a-o)/d, (b-o)/d))
        n, f = max(n, t1), min(f, t2)
    return n if n <= f else None
def hit(O, D, ball):
    global tests; tests += 1
    (C, r) = ball
    m = [o - c for o, c in zip(O, C)]
    b = sum(x*y for x, y in zip(m, D))
    q = b*b - sum(x*x for x in m) + r*r
    if q < 0 or -b - sqrt(q) < 0: return 1e9
    return -b - sqrt(q)
def search(node, O, D, best=1e9):
    lo, hi, leaf, kids = node
    e = enter(O, D, lo, hi)
    if e is None or e > best: return best
    if leaf: return min([best] +
        [hit(O, D, b) for b in leaf])
    kids = sorted(kids, key=lambda k:
        enter(O, D, k[0], k[1]) or 0)
    for k in kids:
        best = search(k, O, D, best)
    return best
tree, same, slow, fast = build(balls), 0, 0, 0
for _ in range(50):
    D = [rng.uniform(-1, 1) for _ in 'xyz']
    n = sqrt(sum(x*x for x in D))
    D = [x / n for x in D]; O = [0.01, 0, 0]
    tests = 0
    x = min(hit(O, D, b) for b in balls)
    slow += tests; tests = 0
    y = search(tree, O, D); fast += tests
    same += x == y
print(same, 'of 50 equal;', slow / 50,
      'against', fast / 50, 'tests')
`)}
<p>This is called a <b>bounding volume hierarchy</b>, BVH. Two rules make it quick: first the <b>nearer</b> of two boxes, and leave out every box that begins <b>behind</b> the best hit so far. And is the answer certain to be right? Yes. Everything lies inside its box. If the box is out of the question, so is everything in it.</p>
<p>There is no guarantee for the worst case. If all boxes overlap, the ray has to look into every one.</p>
${tryit('The things move in every picture. Must the tree be built anew each time?', 'Not necessarily. One can keep the tree and only adjust the boxes, from bottom to top. If things have moved far, the boxes get large and overlap. Then build it anew now and then.')}

<h3>On the graphics card</h3>
<p>A triangle goes through these stages, millions of them in every picture:</p>
<ol><li><b>Vertex shader:</b> a small program of yours, once for each <b>corner</b>. It says where the corner is on the screen.</li><li><b>Clipping:</b> what sticks out is cut off. Then comes the division by w.</li><li><b>Rasterising:</b> which pixels are covered, and with which three weights? The hardware does that.</li><li><b>Fragment shader:</b> your second program, once for each <b>pixel</b>. It says the colour.</li><li><b>Depth test:</b> is there something nearer already? Otherwise write it down.</li></ol>
<p>The card does the same for many pixels at once, in lockstep. If half of a group goes into the <code>if</code> and the other half into the <code>else</code>, the group does <b>both</b>, one after the other. So a shader avoids large branches.</p>

<h3>What is physics and what isn’t</h3>
<p>When you explain your renderer, be honest about this. Lambert’s N · L is real geometry: the same light is spread over a larger area. The constant “ambient” light is a <b>guess</b> in place of all the light that comes from the walls. And the shiny spot by Blinn and Phong is a formula that <b>looks</b> right, and in which light even appears out of nowhere. That is fine. Only don’t call it physical.</p>
${more(`${a('https://webgl2fundamentals.org/', 'WebGL2 Fundamentals')}, the best way to your first shader, and ${a('https://learnopengl.com/', 'Learn OpenGL')}.`)}

${work([
 '<b>Turn it round.</b> List the corners as A, C, B. What does the program draw, and why?',
 '<b>Always the farther box first.</b> Reverse the sorting in search(). How many tests now?',
 '<b>Leave out the second rule</b> (e > best). Is the answer still right? How many tests?',
 '<b>More balls.</b> 100, 1,000 and 10,000: does the number of tests grow like n, or like log n?'], [
 'Compute the three weights of a point of your choice by hand, with the areas.',
 'Derive on paper why 1/w is a straight line on the screen.',
 'Take a game that you know. Name three effects, and for each: physics or a trick?'])}
${talk(
 ask('What happens between a triangle and the screen?', 'A vertex shader moves each corner to its place, then it is clipped and divided by w. The hardware finds the covered pixels and their three weights, and blends the values of the corners with them, corrected for perspective. A fragment shader computes the colour, and the depth test decides if it is visible. I can explain the weights as ratios of areas, and why one interpolates u/w and 1/w.', 'Why does a branch in a shader cost more than you think?'),
 ask('What is a BVH?', 'A tree in which each node has a box around everything below it. A ray that misses the box skips the whole branch. I build it by cutting along the longest side at the median, and visit the nearer child first, so that the best hit prunes the rest. With 1,000 balls I measured 12 tests for each ray in place of 1,000, with exactly the same result as testing all.', 'What about moving objects? What is the worst case?'),
 ask('Why did textures wobble in old games?', 'Because they were shared out evenly over the screen, without regard to depth. On a surface that runs into the distance, the middle of the picture isn’t the middle of the surface. Right is to interpolate u/w and 1/w, which are linear on the screen, and to divide for each pixel. That was too expensive at the time.', 'Where would you still save the division today?'))}
`});

/* ---------- T1 ---------- */
Object.assign(window.RES.T1, {
why: `On your website there is already an engine that works, <code>js/tb/engine3d.mjs</code>. Much of it wasn’t written by you by hand. That is exactly the situation that awaits you in every job: here is code by others, please make it faster and break nothing. In this module you learn the order in which one goes about it: read, derive one part yourself, measure, then change <b>one</b> thing. At the end the engine belongs to you, because you can explain it.`,
lesson: `
<h3>Read it as specifications</h3>
<p>Don’t read from top to bottom. Begin with what is called in every picture, and go inwards from there: <code>render</code>, then <code>cast</code> and <code>shade</code>, then <code>draw</code>. And <code>pick</code> for the clicks. Write <b>one line</b> for each function:</p>${sh(`cast(ray, boxes)
  needs:     a direction of length 1
  returns:   the nearest hit {t, box, normal}, or null
  changes:   nothing
  called by: render (once for each cell), pick`)}
<p>These are the contracts from P4, only fetched out of the code afterwards. And if a function uses something that isn’t among its arguments, such as a global variable or the time, write that down in <b>red</b>. There you will get your surprises later.</p>
${tryit('You can’t say in one line what a function does. What does that tell you?', 'Either you haven’t understood it yet, or it does several things. Both are worth writing down. The second is a candidate for dividing.')}

<h3>Derive, then compare</h3>
<p>Take one part, for example ray against box. Close the file. Derive it on paper from G1: three slabs, last entry, first exit, a parallel ray, a start inside. Write it down. <b>Then</b> open the file and compare line by line.</p>
<p>For each difference there are three possibilities: the same thing in other words, something left out on purpose, or a mistake. How do you find out which? With a test for every case that you have derived. If one fails, you have found something out about the engine. And if it passes, about yourself.</p>
<p>Why not read first? Because one nods at everything while reading. Only when you have your own version in your hand do you notice that a line is missing.</p>

<h3>Measure before you change</h3>
<p>“It is slow” isn’t enough. Where? A picture has at least two parts: <b>finding</b> what each cell sees, and <b>lighting</b> it. Measure both separately, from a fixed place with a fixed size, 200 times, and take the middle value (R9).</p>
${js('Finding takes 9 ms, lighting 3. Which half would you improve?', `
const find = 9, light = 3;
const all = find + light;
for (const [what, f, l] of [
  ['nothing', 1, 1],
  ['lighting twice as fast', 1, 2],
  ['finding twice as fast', 2, 1],
  ['finding only when moving', 1e9, 1]]) {
  const t = find / f + light / l;
  console.log(what.padEnd(26),
    t.toFixed(1), 'ms,',
    Math.round(100 * (1 - t / all))
      + '% saved');
}
`)}
<p>Look at the last line. If the camera stands still, every cell sees the same thing as before. Only the light flickers. So one needn’t compute the first part again at all. This is the idea of case 5, and it brings more than any clever trick in the loop. <b>Not doing something</b> is always the fastest.</p>

<h3>One change at a time</h3>
<p>Now change something. The rules are strict, and they save you whole weekends:</p>
<ol><li>Write down <b>beforehand</b> what you expect.</li><li>Change <b>one</b> thing.</li><li>Measure.</li><li>Prove that nothing else has changed.</li><li>One commit, with all of this in the message.</li></ol>
<p>How does one prove the fourth? For the picture it is easy with ASCII: save twelve pictures from fixed places as text beforehand, and compare them letter by letter.</p>
${js('Someone has “only tidied up a little”. Does the test notice it?', `
const shades = ' .:-=+*#%@';
const draw = f => {
  let s = '';
  for (let y = 0; y < 5; y++) {
    for (let x = 0; x < 24; x++)
      s += shades[f((x + y * 3) / 36)];
    s += '\\n';
  }
  return s;
};
const before = draw(v => Math.floor(v * 10));
const after = draw(v => Math.round(v * 9));
let n = 0;
for (let i = 0; i < before.length; i++)
  if (before[i] !== after[i]) n++;
console.log(before);
console.log(after);
console.log(n, 'characters differ');
`)}
<p>With the naked eye one would hardly have seen it. But equal pictures don’t prove that <b>clicking</b> still works. Go through the things that one can do, too: the E key, the boards, the conversations. And work in a copy. The live site is changed only when all this is done.</p>
${more(`${a('https://www.joelonsoftware.com/2000/04/06/things-you-should-never-do-part-i/', 'why one shouldn’t rewrite everything from scratch')}, an old and still true article.`)}

${work([
 '<b>Predict the profile.</b> Write down in percent where the time goes. Then measure. By how much were you wrong?',
 '<b>Break something on purpose</b> that the pictures don’t show. Do you find it with your list of actions?',
 '<b>Measure the measurement.</b> The same version, twice 200 pictures. How far apart are the two middle values?',
 '<b>Take away the camera’s movement:</b> find once, light in every picture. How many pictures per second do you get?'], [
 'Write the one-line contracts for ten functions of the engine.',
 'Write the message for a commit that you would like to read as a colleague.',
 'A week later: write ray against box once more, from an empty file.'])}
${talk(
 ask('You are given a large program that you don’t know. What do you do first?', 'I get it running and run its tests. Then I follow one real action from the beginning to the end, for example a click up to the picture, and write a line for each function: needs, returns, changes. Hidden dependencies I mark. I derive one central part myself and compare. Before I change something, I write tests that hold on to today’s behaviour. The first change is small.', 'How long does that take? What if there are no tests?'),
 ask('How do you prove that an optimisation has broken nothing?', 'I keep outputs from before for fixed inputs, here pictures as text, and compare exactly. What can’t be seen in the output, such as clicks, I test separately. I change one thing for each commit, so that a mistake can be found and taken back. And I say what I haven’t tested.', 'What if the output may differ a little, for example with floating-point numbers?'),
 ask('Tell me about an optimisation that you made.', 'I would tell it with my engine: the time was 9 ms for finding and 3 for lighting. The camera stood still most of the time, so I compute the finding only when it moves, and the lighting in each picture. Prediction, measurement, twelve equal pictures, and a list of actions that I went through. And what I tried that brought nothing.', 'What would you do next, and why haven’t you?'))}
`});

/* ---------- T0 ---------- */
Object.assign(window.RES.T0, {
why: `This is the great piece of work: your renderer once more, in C++, and in the end a game that runs in a real terminal window. No engine, no library, 52 cases that you solve one by one. You know nearly everything for it already: the pictures from the cases in JavaScript, the language from X1, the threads from X2. Here are the rules that hold it together, with the reason for each. The one about the clock is from Jason Gregory’s book, chapter 8.`,
lesson: `
<h3>What is in the kit</h3>
<p>In the folder <code>hall-cpp</code> are a header with all contracts, a file for each case whose body is empty, and a program that tests everything.</p>
${tb(['Cases', 'What you build'], ['1 to 35', 'the renderer, once more in C++'], ['36 to 42', 'the terminal: keys, colours, time, threads, sound'], ['43 to 52', 'a complete game on a grid'])}
<p>For each case the same way: derive on paper, write, test, next. Don’t copy your JavaScript line by line. Write it anew from your sheet, and compare afterwards. Only that shows you whether you can still do it.</p>

<h3>Rules, and the reason for each</h3>
<p><b>Only the 95 ordinary characters.</b> That is the style. And it has a practical side: two pictures are equal if their letters are equal. So one can test pictures like texts.</p>
<p><b>The terminal is always given back.</b> Your game hides the cursor and switches the window over. If it crashes, the user sits in front of a broken window. So let an object do the tidying up in its destructor (X1):</p>
${cc('The game “crashes”. Is the cursor visible again afterwards?', `
#include <iostream>
#include <stdexcept>
struct Screen {
  Screen()  { std::cout << "\\x1b[?25l"
      "[cursor hidden]\\n"; }
  ~Screen() { std::cout << "\\x1b[?25h\\x1b[0m"
      "[cursor back, colours reset]\\n"; }
  Screen(const Screen&) = delete;
};
void game() {
  Screen s;
  std::cout << "\\x1b[38;2;255;180;60m"
               "a lamp glows\\n";
  throw std::runtime_error("lost in the fog");
}
int main() {
  try { game(); }
  catch (std::exception& e) {
    std::cout << e.what() << "\\n";
  }
}`)}
<p>The strange signs beginning with <code>\\x1b</code> are commands to the terminal: <code>?25l</code> hides the cursor, <code>38;2;r;g;b</code> sets the colour. One thing remains: Ctrl+C ends a program <b>without</b> destructors. Case 36 deals with it.</p>
<p><b>One picture, one write.</b> Put the whole picture together in memory and send it in one go. With many small pieces, the window sometimes draws in between, and one sees half of the old picture and half of the new. That is called <b>tearing</b>.</p>
<p><b>Equal steps.</b> The game computes in steps of always the same length, for example 1/60 of a second, however long a picture takes (G5). Otherwise people jump higher on a quick computer.</p>
<p><b>Threads share nothing.</b> Each one gets its own rows. And the test is strict: the picture from 8 threads must be equal to the one from a single thread, letter by letter (X2).</p>
${tryit('Which of the five rules can one test automatically?', 'Equal pictures with 1 and 8 threads; the number of writes for each picture; equal game results with different picture rates; only permitted characters. Only the restored terminal needs a trick: run the game in a pseudo-terminal, and read what it sent last.')}

<h3>Which evidence is missing</h3>
<p>This has to be said honestly. The kit was built with GCC and Clang, and run under sanitizers and with Wine, a program that imitates Windows. It has <b>not</b> been run in a real window of Windows Terminal, and not been built with Microsoft’s compiler. So nobody knows yet how fast it draws there, or whether that compiler accepts every file. Finding this out is part of <b>your</b> work: build with <code>build.bat</code>, start, write down what happens. If something doesn’t work, that is a result.</p>

<h3>Reporting a case</h3>
<p>Keep a diary, four lines for each case. In half a year these lines are worth more than the code:</p>${sh(`Case 47, the grid ray caster
  Paper   the step from one grid line to the next, and why the
          unnormalised direction removes the fisheye effect
  Code    src/c47.cpp, 41 lines; 6 of 6 tests, sanitizers silent
  Wrong   a ray exactly along x: 0/0. The test for parallel rays
          found it, not the sanitizer
  Later   written again after a week in 18 minutes; one sign wrong`)}
<p>The third line is the one that an interviewer will ask about. A diary with nothing but successes isn’t believed, and it doesn’t help you either.</p>
${more(`${a('https://learn.microsoft.com/en-us/windows/console/console-virtual-terminal-sequences', 'the list of terminal commands')}, and ${a('https://gafferongames.com/post/fix_your_timestep/', 'Fix Your Timestep!')}.`)}

${work([
 '<b>Tear it.</b> Send every line by itself and then wait a millisecond. What does it look like? Then all in one go.',
 '<b>Kill it.</b> End your game with Ctrl+C, with kill, and with an exception. In which case is the terminal broken afterwards?',
 '<b>How many bytes</b> does a coloured picture of 120 × 40 have, if you set the colour before each character? And only when it changes?',
 '<b>1, 2, 4, 8 threads:</b> time for a picture. Where does it stop getting faster, and why?'], [
 'Write the way from a key press to the changed picture as a list, with the name of your function for each step.',
 'Write case 1 in C++ from an empty file, with a clock beside you.',
 'Which three things does your diary say you got wrong most often?'])}
${talk(
 ask('Tell me about your engine.', 'It draws a 3D world with letters in a terminal, in C++, without libraries. For each cell a ray finds the nearest object, then light and shadow, then a character by brightness. The game computes in fixed steps, and pictures are drawn as fast as possible. Several threads share the rows, and the result is equal to that of one, byte for byte. I wrote it case by case, with a derivation on paper and tests, and first in JavaScript.', 'What was the most difficult bug? What would you do differently?'),
 ask('How do you get smooth pictures in a terminal?', 'I build the picture in memory and send it with a single write. I send a colour command only when the colour changes, and only the parts that are different from the last picture. The cursor is hidden. Then the time for drawing is measured separately from computing, because in a terminal the output is often the slower part.', 'How do you read keys without waiting for Enter?'),
 ask('How do you make sure that a game behaves equally on every machine?', 'The simulation goes in steps of a fixed length, and never sees the real time. What has passed is collected, and as many steps are made as fit. Chance comes from a generator with a seed. So the same inputs give the same game, and I can test it by replaying. If a step takes longer than its own length, I limit the number, and the game slows down.', 'What do you do with the rest that isn’t a whole step?'))}
`});

/* ---------- G3 ---------- */
Object.assign(window.RES.G3, {
why: `You build a lamp in Blender, and it looks good. In the game it lies on its side, is a hundred times too large, or black. Everybody has been through that. A model isn’t a picture but a file full of numbers, and Blender and the game must understand the same thing by them. Here you learn these few rules, and to check them with a small program, not with your eyes. The rules are from the format glTF 2.0, and the geometry from Eberly, chapter 2. Where a button is in Blender can change; the manual is linked.`,
lesson: `
<h3>Units and axes</h3>
<p>The format glTF says: lengths in <b>metres</b>, <b>Y</b> points up, and a figure looks in the direction +Z. In Blender, <b>Z</b> points up. So when exporting, everything is turned: (x, y, z) becomes (x, z, −y). Blender does that by itself. But if you know it, you aren’t surprised at the numbers in the file.</p>
<p>More important is another trap. In Blender, an object has a form, and in addition a <b>position, rotation and scale</b>. If you pull a cube to three times its height, the form is still a cube, and beside it stands “scale 3 in z”. Everything that you do afterwards with the form, such as a rounded edge, is stretched along with it. So before each export: <b>Apply → Rotation &amp; Scale</b>. Then the numbers are in the form, and the scale is 1.</p>
<p>And put the <b>origin</b> where you will want to hold the thing: a lamp at its foot, a door at its hinge.</p>
${tryit('Your floor pieces are 2 m wide, with the origin in the middle. One is 2.001 m wide by mistake. What does one see after 50 pieces?', 'If each is placed where the last one ended, they are off by 5 cm at the end. On a fixed grid you would see tiny overlaps that flicker. So build on a grid, with the origin at the corner, and check the sizes with a program.')}

<h3>Which way is out</h3>
<p>A triangle has a front and a back. The front is where its corners run <b>anticlockwise</b>. Games don’t draw the backs, to save time (G2). So if two corners are swapped, there is a hole:</p>
${run('Three triangles. Which one would be invisible from above?', `
def normal(A, B, C):
    u = [b - a for a, b in zip(A, B)]
    v = [c - a for a, c in zip(A, C)]
    return (u[1]*v[2] - u[2]*v[1],
            u[2]*v[0] - u[0]*v[2],
            u[0]*v[1] - u[1]*v[0])
A, B, C = (0, 0, 0), (1, 0, 0), (0, 0, -1)
print('A B C   :', normal(A, B, C))
print('A C B   :', normal(A, C, B))
def mirror(p): return (-p[0], p[1], p[2])
print('mirrored:', normal(*map(mirror,
                               (A, B, C))))
`)}
<p>The second one, and the mirrored one too. When you mirror something, anticlockwise becomes clockwise. That is why mirrored arms and wings disappear so often. In Blender, switch on <b>Face Orientation</b>: everything must be blue from outside, and nothing red.</p>

<h3>Texture coordinates</h3>
<p>To put a picture on a body, one unfolds it, as one cuts open a cardboard box. The cuts are called <b>seams</b>. Each corner of each face then has a place (u, v) in the picture.</p>
<p>A corner on a cut lies at <b>two</b> places in the picture. So it stands twice in the file. The same happens at a hard edge, because there are two directions for the light there. A cube has 8 corners, but 24 in the file. Don’t be alarmed by that.</p>
<p>Two rules for good quality. First, put a chessboard on it: the squares must be square and equally large everywhere. Second, the same number of pixels for each metre on all things, for example 512. Otherwise a sharp lamp stands beside a blurred bench.</p>
<p>A <b>trim sheet</b> is one picture with strips: wood, metal, edge, writing. All pieces of a kit use it. So the game needs only <b>one</b> material for a whole station.</p>

<h3>Moving detail into a texture</h3>
<p>You want scratches, screws and rounded edges, but not a million triangles. So build two versions: a rich one and a simple one. For each pixel of the texture, a ray goes from the simple surface to the rich one, and notes the <b>direction of the surface</b> there. That is a <b>normal map</b>. The simple lamp is then lit as if the screws were there.</p>
<p>Only the outline gives it away. If there are ugly spots after baking, the rays began too near or too far away. Change that distance, and don’t paint over the result.</p>

<h3>What survives the export</h3>
<p>glTF knows only a few properties of a material: colour, metal or not, rough or smooth, normal, shadow in corners, own light. Everything else that you have built in Blender out of nodes is <b>lost</b>, unless you bake it into one of these.</p>
<p>Never trust your eyes alone. The file is partly plain text, and a program can check it, every time:</p>
${run('One of the four pieces is wrong. Which one, and what was forgotten?', `
import json
gltf = json.loads('''{"nodes": [
 {"name": "floor", "mesh": 0},
 {"name": "pillar", "mesh": 1},
 {"name": "sign", "mesh": 2,
  "scale": [0.01, 0.01, 0.01]},
 {"name": "bench", "mesh": 3}],
 "sizes": [[2, 0.1, 2], [0.4, 3, 0.4],
           [90, 180, 5], [1.8, 0.5, 0.6]]}''')
plan = {'floor': 2, 'pillar': 3,
        'sign': 1.8, 'bench': 1.8}
for n in gltf['nodes']:
    s = n.get('scale', [1, 1, 1])
    raw = max(gltf['sizes'][n['mesh']])
    big = max(a * b for a, b in zip(
        gltf['sizes'][n['mesh']], s))
    note = [] if s == [1, 1, 1] else [
        'scale not applied']
    if abs(big - plan[n['name']]) > .001:
        note.append('wrong size')
    print(f"{n['name']:7} {big:5.2f} m",
          *(note or ['ok']))
`)}
<p>(In a real file, the size stands under <code>accessors</code> as <code>min</code> and <code>max</code>.) The sign has the right size only as long as nobody ignores its scale. Many tools do. Keep this check, and let it run at every export. It finds the same mistake also the tenth time.</p>
<p>And write down the origin and the licence of everything that you didn’t make yourself (Z2).</p>
${more(`${a('https://docs.blender.org/manual/en/latest/addons/import_export/scene_gltf2.html', 'Blender’s manual on glTF')}, and ${a('https://github.khronos.org/glTF-Validator/', 'a checker for your file')}, by the makers of the format.`)}

${work([
 '<b>Make all mistakes once.</b> Export a lamp with a scale that isn’t applied, one with a face turned round, and one with a material from nodes. Load all three into a viewer.',
 '<b>Count.</b> How many corners does Blender show for a cube, and how many are in the file? And with smooth shading?',
 '<b>The chessboard</b> on three of your models. Where are the squares stretched?',
 '<b>Bake with three distances,</b> and look at the edges.'], [
 'Draw your lamp on paper from three sides, with measurements in metres, before you open Blender.',
 'Work out how many triangles a platform of your station needs, with 100 floors, 12 pillars and 8 benches.',
 'Write a list of ten points that you check before each export.'])}
${talk(
 ask('A model arrives wrong in the game. What do you check?', 'First size and direction: are rotation and scale applied, metres or centimetres, which axis is up? Then the origin. If parts are missing, the winding: a mirrored part has its faces inside out. If it is black or grey, the material: only a few properties survive the export. I load the file into an empty scene and have a script that compares sizes and names with a plan.', 'How would you automate that for 500 models?'),
 ask('What is a normal map?', 'A texture that stores a direction for every point of a surface in place of a colour. The lighting uses it, so a flat surface looks as if it had scratches and screws. It is made by sending rays from a simple model to a detailed one. The silhouette stays simple, so one sees the trick at the edge.', 'Why is it usually bluish?'),
 ask('What makes a model cheap to draw?', 'Few triangles where one doesn’t see them, but above all few materials, since each change costs. So a kit shares one trim sheet. Repeated things are drawn as instances. Distant ones get simpler versions. And I count before I optimise: often eight benches cost more than a hundred floors.', 'What is the difference between a draw call and a triangle in cost?'))}
`});

/* ---------- G4 ---------- */
Object.assign(window.RES.G4, {
why: `A figure stands, breathes, walks and turns its head. Under its skin is a skeleton of a few dozen bones, and it moves the thousands of points of the surface. How does that work? The mathematics fits into one line, and you compute it yourself here, up to the famous mistake at the elbow. Then come the things no program can check: when does a movement look alive? The sources are Gregory’s book, chapter 12, Eberly’s section 5.4, and for the movement the book by the animators Thomas and Johnston.`,
lesson: `
<h3>Every bone is a change of basis</h3>
<p>If you raise your upper arm, your hand comes along, although it did nothing itself. For each bone says only how it stands <b>relative to its parent</b>: the hand to the forearm, the forearm to the upper arm. To find out where the hand is, go from the shoulder outwards:</p>
${run('Only the shoulder turns. Which of the three points move?', `
from math import cos, sin, radians
def turn(p, deg):
    c, s = cos(radians(deg)), sin(radians(deg))
    return (c*p[0] - s*p[1], s*p[0] + c*p[1])
def joints(shoulder, elbow, l1=3, l2=2):
    e = turn((l1, 0), shoulder)
    h = turn((l2, 0), shoulder + elbow)
    return (0, 0), e, (e[0]+h[0], e[1]+h[1])
def show(ps):
    print([(round(x, 1), round(y, 1))
           for x, y in ps])
show(joints(0, 0))
show(joints(45, 0))
show(joints(45, 90))
def draw(ps):
    g = [[' '] * 36 for _ in range(12)]
    for (x, y), (u, v) in zip(ps, ps[1:]):
        for i in range(21):
            t = i / 20
            X, Y = x + t*(u-x), y + t*(v-y)
            g[int(10 - Y*2)][int(8 + X*4)] = '#'
    for x, y in ps:
        g[int(10 - y*2)][int(8 + x*4)] = 'O'
    print('\\n'.join(map(''.join, g)))
draw(joints(45, 60))
`)}
<p>Now the skin. It was modelled in <b>one</b> pose, with the arms spread, the <b>bind pose</b>. To move a point with its bone: first ask where it was <b>as seen from the bone</b> at that time. Then put it there again, seen from the bone as it stands now. In matrices (F2):</p>
${eq('K = bone now × (bone in the bind pose)⁻¹')}
<p>If the bone hasn’t moved, K changes nothing. That is the very first test for your program. It finds most mistakes.</p>

<h3>Several bones for one vertex</h3>
<p>At the elbow, both bones should have a say. So each point gets <b>weights</b>, for example a quarter upper arm and three quarters forearm. Compute where each would put it, and take the average:</p>
${run('The forearm turns by 90 and by 180 degrees. What happens to the distance from the elbow?', `
from math import cos, sin, radians, hypot
def about(p, c, deg):      # turn p round c
    a = radians(deg)
    x, y = p[0] - c[0], p[1] - c[1]
    return (c[0] + cos(a)*x - sin(a)*y,
            c[1] + sin(a)*x + cos(a)*y)
elbow, p = (3, 0), (3.5, .5)
def skin(p, deg, w):
    a = p                       # upper arm
    b = about(p, elbow, deg)    # forearm
    return tuple(w * x + (1 - w) * y
                 for x, y in zip(a, b))
def far(q): return round(
    hypot(q[0] - elbow[0], q[1] - elbow[1]), 2)
print('at rest', far(p))
for deg in (45, 90, 150, 180):
    print(deg, 'degrees:',
          far(skin(p, deg, .25)),
          far(skin(p, deg, .5)))
`)}
<p>The arm gets <b>thinner</b> when it bends. At 180 degrees and with equal weights, the point lands exactly in the middle of the bone: the arm is squeezed together like a sweet wrapper. This isn’t a mistake in your program. It is a weakness of the method, and all games know it. The remedy: additional small bones that share out the turning.</p>
<p>And the weights must add up to exactly 1. With 0.9, every point is pulled a tenth of the way to the origin. Usually at most four bones for each point are stored. So keep the four largest, and divide by their sum.</p>

<h3>A mesh that can bend</h3>
<p>Bend a sheet of cardboard and a piece of cloth. The cardboard has one crease, and the cloth bends softly. A mesh bends only where it has points. So an elbow or a knee needs at least <b>three rings</b> of edges close together. Test it <b>before</b> you animate: put each joint at its limit, and look. A knee that looks bad at 120 degrees won’t be saved by any animation.</p>

<h3>Clips</h3>
<p>A walk is a <b>clip</b>: poses at certain times, and in between they are blended. It repeats itself for ever. If the last pose is equal to the first and both are played, the figure stands still for one picture at each step. One sees that at once, and it takes hours to find. So leave out the last.</p>
<p>And when it changes from walking to running? If one blends at any moment, the left foot is in front in one clip and the right one in the other, and the legs pass through each other. So one says for each clip how far it is, from 0 to 1, the <b>phase</b>. Both must have the same.</p>
<p><b>Sliding feet:</b> the walk was drawn for 1.4 m per second. If the game moves the figure at 2 m per second, the feet slide as on ice. So play it faster, by 2 / 1.4.</p>
${tryit('How does your game know how fast the clip “really” is?', 'Measure how far the foot on the ground moves backwards relative to the body during one cycle, and divide by the time. Write this number beside the clip, as data.')}

<h3>Timing</h3>
<p>Two old masters from Disney wrote down what makes a movement alive. Three of their rules already get you a long way. <b>Wind up:</b> whoever jumps goes down first. <b>Follow through:</b> the coat arrives later than the man. <b>Ease:</b> nothing starts and stops abruptly.</p>
${run('Two movements from left to right in the same time. Which one looks like a machine?', `
def ease(t): return t * t * (3 - 2 * t)
def windup(t):             # goes back first
    s = 1.7
    return t * t * ((s + 1) * t - s)
for name, f in (('even', lambda t: t),
                ('ease', ease),
                ('windup', windup)):
    print(name)
    for i in range(9):
        x = 4 + round(28 * f(i / 8))
        print(' ' * x + 'o')
`)}
<p>In a game there is a conflict: winding up takes time, but the player has pressed the button <b>now</b>. The usual solution is that something visible happens in the very first picture, a jerk or a sound, and the full movement follows.</p>

<h3>Where the camera stands</h3>
<p>From below, a figure looks powerful, and from far above, lost. If it runs to the right, it should also run to the right in the next shot. Otherwise one thinks that it has turned round. And here is the best test for a pose: fill it in completely black. Can one still see what it is doing? If not, change the pose and not the light.</p>
${more(`${a('https://docs.blender.org/manual/en/latest/animation/armatures/index.html', 'Blender’s manual on skeletons')}, and ${a('https://github.com/KhronosGroup/glTF-Tutorials/blob/main/gltfTutorial/gltfTutorial_020_Skins.md', 'how glTF stores a skin')}, step by step.`)}

${work([
 '<b>Weights of 0.45 and 0.45.</b> Put them into skin(), and look where the points go.',
 '<b>Forget the inverse.</b> Use only “bone now” in a small program with two bones. What does the arm look like in the rest pose?',
 '<b>Count a real walk.</b> Film yourself while walking, and note the time of each contact with the ground.',
 '<b>One movement, three characters.</b> Animate a ball that hops: heavy, happy, tired. Only the timing may differ.'], [
 'Compute by hand where a point at the elbow gets to if the forearm turns by 90 degrees and the weights are one half each.',
 'Draw three silhouettes of one figure. Ask someone what they are doing.',
 'Watch ten seconds of an animated film picture by picture, and write down where the winding up begins.'])}
${talk(
 ask('How does skeletal animation work?', 'Bones form a tree, and each stores its pose relative to its parent. For each bone I compute a matrix that takes a point from the rest pose into the bone’s space and out again at its present pose. Each point of the skin has up to four bones with weights that add to one, and its place is the weighted average. This is done in the vertex shader. The poses come from clips that are blended.', 'Why does an arm get thinner when twisted?'),
 ask('The feet of your character slide. Why?', 'The clip was made for one speed, and the game moves the figure at another. I measure how far the clip really walks in one cycle, and play it faster or slower accordingly, or blend between walking and running at the same phase. For exactness on stairs one corrects the leg afterwards so that the foot stays where it is.', 'What is inverse kinematics?'),
 ask('How do you test skinning code?', 'First: in the rest pose, no point may move at all. Second: turn one bone by 90 degrees, with a point whose result I computed by hand. Third: all weights add to one. Then the extreme poses, by eye. Most mistakes are a wrong order of matrices or a forgotten inverse, and the first test finds them.', 'What does it cost for 100 characters?'))}
`});

/* ---------- G5 ---------- */
Object.assign(window.RES.G5, {
why: `Your game crashed after 40 minutes. How do you find out why? If you could play exactly these 40 minutes again, with every step and every coincidence, it would be simple. That is possible, if the world has <b>one</b> property: the same start and the same commands always give the same result. Then you also get saved games, replays and network games almost for free. Here you build such a world. The idea of repeating from a log is from C3, and the one of equal steps from an article by Glenn Fiedler.`,
lesson: `
<h3>State, commands and view</h3>
<p>Divide the game into three. The <b>world</b> is nothing but data. A single function may change it:</p>
${eq('step(world, commands) → new world')}
<p>And the <b>picture</b> only looks. It never changes anything. Keys, the network, the editor: all of them only make <b>commands</b>, which are checked before they have an effect. Then the following is true: whoever has the first world and the list of commands can make <b>every</b> later world again.</p>
${js('A whole game in one function. Which command is refused?', `
const step = (w, cmds) => {
  const n = { ...w, tick: w.tick + 1 };
  for (const c of cmds) {
    if (c.do === 'walk' &&
        Math.abs(c.dx) === 1 &&
        n.x + c.dx >= 0 && n.x + c.dx < 10)
      n.x += c.dx;
    else if (c.do === 'lamp') n.lamp = !n.lamp;
    else console.log('refused', c);
  }
  return n;
};
const start = { tick: 0, x: 8, lamp: false };
const log = [[{do:'walk', dx:1}], [],
  [{do:'walk', dx:1}], [{do:'lamp'}],
  [{do:'walk', dx:-1}]];
const play = () => log.reduce(step, start);
console.log(play());
console.log(JSON.stringify(play()) ===
            JSON.stringify(play()));
`)}

<h3>What breaks it</h3>
<p><code>step</code> may depend on nothing but its two arguments. That sounds easy. These are the usual leaks:</p>
<ul><li><b>The clock.</b> <code>Date.now()</code> gives something else each time. Count steps.</li><li><b>Chance.</b> <code>Math.random()</code> too. Build a generator whose state is part of the world.</li><li><b>The order.</b> Some tables give their contents in a different order each time (R7). Sort first.</li><li><b>Decimal numbers.</b> On another machine, or with another compiler, they may differ in the last digit (X2). If two machines must agree exactly, use whole numbers.</li><li><b>Threads,</b> if it matters who is finished first.</li></ul>

<h3>A generator you can check by hand</h3>
<p>“Chance” in a computer is a formula that makes numbers look wild. This one, by George Marsaglia, needs only one number as its state and three lines:</p>
${js('Same seed, same numbers? And what happens with the seed 0?', `
const next = x => {
  x ^= x << 13;
  x ^= x >>> 17;
  x ^= x << 5;
  return x >>> 0;     // as unsigned number
};
const some = (seed, n) => {
  const out = [];
  let x = seed;
  while (n--) out.push((x = next(x)) % 100);
  return out.join(' ');
};
console.log(next(1));
console.log(some(1, 10));
console.log(some(1, 10));
console.log(some(2, 10));
console.log(some(0, 10));
const count = Array(6).fill(0);
for (let i = 0, x = 7; i < 60000; i++)
  count[(x = next(x)) % 6]++;
console.log(count);
`)}
<p>Each of the three lines can be undone. So no two states lead to the same next one, and the numbers run in a large circle. Marsaglia chose 13, 17 and 5 so that <b>all</b> numbers except 0 lie in a single circle: over four billion steps before anything repeats. 0 stays 0 for ever, so never use it as a seed. And never use this for secrets: from one number one can compute the next (B6).</p>

<h3>Fixed steps</h3>
<p>The world should move in steps of always 1/60 second. But pictures take different times: 10 ms, then 30, then 20. So collect the time that has passed, and take out as many whole steps as fit:</p>
${js('Pictures take 10, 30, 20 and 500 ms. How many steps does each one get?', `
const dt = 1000 / 60, MAX = 5;
let rest = 0;
for (const ms of [10, 30, 20, 500, 16]) {
  rest += ms;
  let steps = 0;
  while (rest >= dt && steps < MAX) {
    rest -= dt; steps++;      // step(world)
  }
  if (steps === MAX) rest = 0;  // give up
  console.log(ms + ' ms:', steps, 'steps,',
    rest.toFixed(1), 'ms left, draw at',
    (rest / dt).toFixed(2));
}
`)}
<p>With the last number one draws <b>between</b> the last two states, for example 40% of the way. Then movements are smooth although the steps are coarse.</p>
<p>And why the limit of 5? If a step takes longer than 1/60 second, you owe more and more steps, and for these you need still more time. The program never catches up. It is called the <b>spiral of death</b>. With the limit, the game gets slower and doesn’t freeze.</p>

<h3>Proving two runs equal</h3>
<p>Two machines played the same game. Do they agree? Compare not the whole world but its fingerprint after every step:</p>
${js('Machine B used one random number for a pretty effect. When do the worlds part, and when would one SEE it?', `
const next = x => { x ^= x << 13;
  x ^= x >>> 17; x ^= x << 5; return x >>> 0 };
const hash = s => {
  let h = 2166136261;
  for (const c of s) h = Math.imul(
    h ^ c.charCodeAt(0), 16777619);
  return h >>> 0;
};
const step = w => {
  let { tick, h, target, rng } = w;
  tick++;
  h += Math.sign(target - h);
  if (tick % 600 === 0) {
    rng = next(rng); target = rng % 200; }
  return { h, rng, target, tick };
};
let a = { h: 0, rng: 7, target: 50, tick: 0 };
let b = a, first = 0, seen = 0;
while (!seen) {
  a = step(a); b = step(b);
  if (b.tick === 1210)       // the mistake
    b = { ...b, rng: next(b.rng) };
  if (!first && hash(JSON.stringify(a)) !==
      hash(JSON.stringify(b))) first = a.tick;
  if (a.h !== b.h) seen = a.tick;
}
console.log('hash differs at', first);
console.log('visible at     ', seen);
`)}
<p>The hash points to the <b>cause</b>, and the screen only hundreds of steps later to the result. The rule that follows: effects that only one machine sees get a generator of their own, outside of the world.</p>
<p>And when you save the game? The state that you save is a <b>snapshot</b> (C3). The decisive test: play from the beginning to the end, and play from the snapshot to the end. Both must have the same hash. If not, something is missing in the snapshot. Usually it is the state of the generator.</p>
${tryit('JSON.stringify depends on the order in which the fields were made. Why is that a danger here?', 'Two equal worlds would get different hashes if one of them had its fields added in another order. So write the fields in a fixed order, or sort the keys first.')}
${more(`${a('https://gafferongames.com/post/fix_your_timestep/', 'Fix Your Timestep!')} by Glenn Fiedler, and ${a('https://en.wikipedia.org/wiki/Xorshift', 'xorshift')}.`)}

${work([
 '<b>Leak on purpose.</b> Put Date.now() into step() in the first program, play twice, and compare.',
 '<b>Forget the generator</b> in the snapshot. After how many steps does the difference show itself?',
 '<b>Remove the limit</b> MAX, and let a step take 20 ms. What happens to the page?',
 '<b>Find it by halves.</b> You have saved 10,000 hashes from two machines. Find the first difference with 14 comparisons.'], [
 'Compute the first output of the generator for the seed 1 by hand, in binary.',
 'List everything in your game that would have to be in a snapshot.',
 'Explain to a player why his replay doesn’t work any more after an update.'])}
${talk(
 ask('How do you make a game reproducible?', 'The world is plain data, and one function makes the next one from the old one and the commands. It sees no clock, no global chance and no unordered tables. Time comes in fixed steps, and the random generator’s state is part of the world. Then I can store the commands and replay every game. To check, I compare a hash after each step. The first difference shows the cause.', 'What are the problems with floating-point numbers between machines?'),
 ask('Why a fixed time step?', 'With a variable one the result depends on the speed of the computer: other jumps, objects that fly through walls, and no replays. So I collect the real time, make equal steps, and draw between the last two states so that it looks smooth. A limit prevents the program from never catching up when a step is too slow.', 'What does the player notice of the delay by one step?'),
 ask('How would you store a world that runs for weeks?', 'As a snapshot from time to time, plus the commands since then. After a crash I load the last snapshot and repeat the rest, as a database does. The test: the way from the beginning and the way from the snapshot must give the same hash. When the program changes, old commands may give other results, so snapshots carry a version and are converted.', 'How large does the log get? When do you cut it?'))}
`});
}
