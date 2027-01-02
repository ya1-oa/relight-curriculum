// G1, G2, T1 and T0 as books (CP-0058). See book1.js.
{
const { run, runjs, more, a, ask, OLD, box, c, tab, cpp } = window.BOOKKIT;
{
const o = OLD('G1');
BOOK('G1', {
why: `How does a computer draw a ball? You’ve done it, in your renderer. But could you do it again, in an hour, with an empty file and nobody to ask? In interviews for anything with pictures, that’s a question they really like, because it fits on one page and you can’t bluff. So that’s what this module’s for. You’ll work out the two answers that matter, for the ball and for the box, on paper, and in the end there’s a ball with light on it in your terminal, with a shadow and a mirror, and you’ll have written it from memory. The math is the one from the module about arrows, and the camera’s David Eberly’s, chapter 2.`,
order: '1 2 3 4 5 G1-1 6 7 8 G1-2 9 10 v',
lesson: `
<h3>1. An egg</h3>
${run('A ball in ten lines. Why’s y multiplied by 2? Try it without.', `
W, H = 38, 18
for row in range(H):
    line = ''
    for col in range(W):
        x = (col - W / 2) / H
        y = (H / 2 - row) / H * 2
        line += ('#' if x*x + y*y < .8
                 else '.')
    print(line)
`)}
<p>Take out the 2, and you’ve got an egg. A letter in the terminal is about twice as high as it’s wide. So one step to the side is only half as far as one step down, and somebody has to tell your program.</p>
<p>It’s a small thing, and it’s usually the first one that goes wrong. And if we’re honest, it’s only a circle so far. There’s no light on it, and there’s no space behind it. For that we need something else.</p>

<h3>2. Through a window</h3>
<p>You’re standing at a window with a grid on it, like squared paper. Look through one of the little squares. There’s a straight line, from your eye, through that square, out into the world. What does it hit first? That’s the color of that square. Do that for each of them, and you’ve got a picture.</p>
<p>That line’s called a <b>ray</b>. It starts at O and goes in the direction D, and every place on it is</p>
<pre>P(t) = O + t · D</pre>
<p>where t is how far you’ve gone. If D has the length 1, then t’s simply the distance. And if it’s negative, it’s behind you, and you don’t care.</p>
<p>That’s the entire method. The films from Pixar are made like that, only with more rays.</p>

<h3>3. In, and out again</h3>
<p>A ball’s all the places that are equally far from its middle. So put the ray into that sentence, and do the algebra. You’ll get something with a t² in it, and you had that in school:</p>
<pre>t² + 2bt + c = 0
m = O − C,  b = m · D,  c = m · m − r²</pre>
<p>There are two answers, and that’s exactly right. A line goes into a ball on one side, and comes out on the other. If there’s a minus under the root, it’s missed it. And there’s one thing that I like about c. If it’s positive, you’re standing outside. If it’s negative, you’re standing <i>in</i> the ball, and then the first answer’s behind you, so take the second.</p>
<p>Do it in your head once. The ball’s at 5, straight ahead, and its radius is 2. You go in at 3, and out at 7. Now put that through the formula. b is −5, and c is 25 − 4.</p>
${box('What does it look like from inside a ball?', 'You see it all around you, and what you see is the inside of the far wall. The direction that the surface points has to be turned around, or else it’s pitch dark.')}

<h3>4. Turned toward the light</h3>
<p>And now it gets light. At the place where you’ve hit it, which way does the surface <i>look</i>? On a ball that’s easy. From the middle, straight out. It’s called the normal. And how bright is it there? As much as it’s turned toward the lamp. You know how to ask that, it’s one multiplication with two arrows.</p>
${o.pre[1]}
<p>Look at that. Forty characters, ten different signs, and it’s round. Move the light to the left, to (−2, 3, −2). Put your eye somewhere else. Play with it for a while. There’s no hurry.</p>

<h3>5. Three walls</h3>
<p>A box that’s standing straight is three things at once. It’s between left and right. It’s between top and bottom. And it’s between front and back. For each of those, you can work out when the ray goes in and when it comes out again. And you’re in the box when you’re in all three.</p>
${o.pre[2]}
<p>So the <i>last</i> going in and the <i>first</i> coming out decide. The second ray looks as if it were aiming right at it. But it’s out of “left and right” at 1.67, and it only gets to “front and back” at 5. It was never in both.</p>
<p>There’s a line in there that looks superfluous, <code>d == 0</code>. If you leave it out it works, nearly always. And then your eye’s exactly on the wall, and it’s zero divided by zero, and that’s no number, and every comparison with it is false. Once in a thousand pictures, there’s a single black dot. You’d look for that one for a week.</p>

<h3>6. Freckles</h3>
<p>You’ve hit something. Is it in the shadow? Send a second ray from there to the lamp. If there’s anything in the way, yes. You don’t need to know what, or where, so stop at the first thing.</p>
<p>And then you run it, and your ball’s covered with black freckles. Don’t worry, that’s normal. You’re starting exactly <i>on</i> the surface, and because of rounding you’re sometimes a hair’s breadth inside of it. So the ball’s standing in its own light. Start a tiny bit outside, one thousandth in the direction of the normal, and they’re gone.</p>
<p>And each lamp costs another ray for each place. With three of them, a picture of 120 by 40 asks the whole world some twenty thousand questions. That’s why you stop early.</p>

<h3>7. The other way round</h3>
<p>There’s another way to draw, and it’s the one in your graphics card. We’ve been asking each square, “what do you see?”. You could also go to each <i>thing</i> and ask, “which squares do you cover?” And then somebody has to remember, for each square, how close the nearest thing is so far.</p>
${o.tab[0]}
<p>For a long time it was: games do the one, and films do the other. Today the games do both. Triangles for the picture, and rays for what’s in the puddles.</p>

<h3>8. It looks at itself</h3>
<p>And for a puddle, or a mirror, there’s one more line. If a ray hits something that shines, it bounces off and goes on:</p>
<pre>R = D − 2 (D · N) N</pre>
<p>And then you just ask the very same question again, with the new ray. What does it hit? The function calls itself. And if there are two mirrors, facing each other, it’ll call itself until tomorrow. So decide how often you’ll follow it. Three times is plenty, nobody’s ever noticed the fourth.</p>
<p>Where’s that line from? Draw it. The arrow comes in, and you take away the part of it that goes into the wall. Then you take it away once more.</p>
${more(`${a('https://raytracing.github.io/books/RayTracingInOneWeekend.html', 'Ray Tracing in One Weekend')}, free, and with wonderful pictures.`)}

<h3>9. An empty file</h3>
<p>Now close this. Put the clock on the table. An empty file, a ball, a floor, a shadow, a mirror.</p>
<p>You’ll get stuck. When you do, don’t look right away. Draw it. Nearly everything in here you can work out again from one drawing and one sentence. “A ball’s all the places that are equally far from the middle.” If you have that sentence, you have the formula, in five minutes.</p>
<p>And mark each place where you did have to look. Then put it away for a week, and do it again.</p>

<h3>10. Saying it out loud</h3>
${ask('How does a ray tracer work?', 'For each pixel I send a ray from the eye through it into the scene, and look for the nearest thing that it hits. For a ball that’s a quadratic equation, and for a box the overlap of three slabs. At the hit I compute the normal, and light it by how much it’s turned toward the lamp. A second ray to the lamp says whether it’s in shadow, and for a mirror a reflected ray asks the same question again, up to a limit. It costs pixels times objects, so for big scenes there’s a tree.', 'Derive the sphere for me. Here’s the pen.')}
${ask('Ray casting or rasterization?', 'Rasterization goes over the triangles and asks which pixels each of them covers, with a depth buffer for what’s in front. Hardware’s built for it. Ray casting goes over the pixels and asks what each of them sees, so shadows, mirrors and glass come naturally, but each ray has to search the scene. Games draw with the first and add the second where it pays.', 'Which one’s your ASCII renderer, and why?')}
${ask('Your picture has small black dots on lit surfaces. What is it?', 'Probably the shadow rays start on the surface and hit it again because of rounding. I start them a little outside, along the normal. If it’s single dots in odd places, I’d look for a NaN, for example from 0 divided by 0 in the box test. To tell them apart I color the pixel red when the value isn’t a number.', 'You move the start out, and now there are bright lines where things touch. What have you done?')}`,
project: { name: 'one ball', goal: 'The smallest complete ray tracer that you can write from memory: a page of code, with light, shadow and a mirror.', stages: [
 ['l4', 'the first try', '<p>An empty file. A ball, one light, and ten signs from dark to bright. Try to get by without this module. And wherever you do have to look, make a mark in the file.</p>', ['It’s round in my terminal, and not an egg.', 'I marked where I’d had to look.']],
 ['G1-1', 'a floor to stand on', '<p>Give it a floor with a chessboard on it, and a box, and shadows. What did you get first, freckles, or a shadow in the wrong place?</p>', ['There aren’t any freckles.', 'When the light moves, the shadow moves the right way.']],
 ['l8', 'a mirror', '<p>Make the ball a mirror. It’s one line, and then a limit. And then look for the chessboard in it. It’s bent, and it’s beautiful.</p>', ['I can see the chessboard in the ball.']],
 ['l9', 'a week later', '<p>Once more, from an empty file, with the clock. Put both of them into the repository, and both times. If you apply somewhere where they make pictures, that’s the folder to show them.</p>', ['The second time took me less than an hour.', 'I worked out the formula for the ball out loud, at a board.']]] },
tasks: {
'G1-1': { title: 'Where exactly?', task: 'Send out a ray, and work out exactly where it hits a ball, or a box. And which way the surface points there. Every picture that you’ll ever make in 3D starts with this.</p><p>From (0, 0, 0), straight ahead, and there’s a ball at (0, 0, 5) with radius 1. It hits at 4, and the surface looks back at you, (0, 0, −1). That’s your first test.',
  hints: ['For the ball: what do the signs of the two answers tell you about where you’re standing?', 'For the box: remember which pair of walls it was, for the last going in, and for the first coming out.'],
  done: ['All checks pass.', 'I have both on paper, and one of my examples starts inside.', 'I compared mine with <code>intersect</code> in my site’s <code>engine3d.mjs</code>, case by case.'] },
'G1-2': { title: 'Four old friends', task: 'Four cases of your renderer, once more, and this time so that you can explain each line. Then measure how long a picture takes.</p><p>Case 1 turns cells into places, case 3’s the camera, case 6 is the light and case 7 the shadows. If you’ve done them already, write case 1 again without looking. And then: with twice as many columns, and the same camera, how much longer will it take? Guess, and then try 80 and 160.',
  hints: ['Twice the columns, and twice the rows, that’s four times the cells. If it isn’t about four times as long, something in there doesn’t depend on the cells. What?'],
  done: ['All four pass.', 'I have both times, and what the one is divided by the other.', 'I recorded myself answering the question from the last page.'] }
}
});
}

{
const o = OLD('G2');
BOOK('G2', {
why: `Every game that you’ve ever played is made of triangles. Millions of them, with pictures stretched over them. So you’re going to build a small graphics card, in software. It draws one triangle, and then it draws it with a picture on it, and the picture lies there as it should and doesn’t swim. Then a cube, and then a whole model. Then you’ll build a tree that finds one thing among ten thousand with about thirty questions. And at the end you do the same on the real card, and put the pictures next to each other. It’s from Eberly’s book, sections 2.2 to 2.6 and 3.1, and from your own trees and graphs.`,
order: '1 2 3 4 G2-1 5 6 G2-2 7 8 G2-3 9 G2-4 G2-5 10 11 v',
lesson: `
<h3>1. How much of a corner are you?</h3>
<p>A triangle has three corners, and each has a color. What color’s the middle? And close to one of the corners? For each place inside, there are three numbers that say how much each corner gets to say. They add up to one. And they’re just areas:</p>
${o.pre[0]}
<p>If one of them’s negative, you’re outside. So the same three numbers also tell you which dots belong to the triangle. They’ve got a long name, <b>barycentric</b>, and it only means that it has to do with where the weight is.</p>

<h3>2. From behind</h3>
<p>Write down the corners in the other order. What happens? The area’s negative. Nothing’s broken. You’re looking at it from behind.</p>
<p>And that’s useful. Think of a ball, or a house, or a person. Whatever’s closed, you only ever see the triangles that are turned toward you. The others are on the far side. So if the area’s negative, don’t even draw it. That’s half the work gone, for one comparison.</p>
<p>And it’s also why now and then there’s a hole in a model. Somebody’s swapped two corners.</p>

<h3>3. A road</h3>
<p>You’re standing on a long, straight road. Look at the middle of your picture. Is that halfway down the road?</p>
<p>No, of course not. What’s far away is squeezed together. So if you stretch a picture over a triangle, you can’t just share it out evenly over the screen:</p>
${o.pre[1]}
<p>The stripes in the second one get thinner toward the top, as they should. The middle of the picture’s only a fifth of the way.</p>

<h3>4. Why it used to swim</h3>
<p>Where does that formula come from? On the screen, neither the place nor the distance changes evenly. But <i>one divided by</i> the distance does. Take a straight line in space, divide by how far away it is, and you’ll see it. So you share out 1/w evenly, and u/w, and right at the end you divide the one by the other.</p>
<p>That’s one division for each dot. The first PlayStation left it out, because it was expensive. And if you’ve ever played one of those games, you’ve seen it. The walls move. The floor swims when you walk past. People who grew up with that get homesick when they see it, and somebody had simply saved a division.</p>

<h3>5. Boxes in boxes</h3>
<p>And now there are a thousand balls, and one ray. Are you going to ask all of them? For every dot?</p>
<p>Put the balls into boxes, a few in each. And put those boxes into larger boxes, until there’s one big one. And then you ask the big one: “Does it hit you?” If it doesn’t, you’re done. If it does, you ask the two inside.</p>
${o.pre[2]}
<p>It’s the same answer, every time, and it takes a fraction of the questions. It’s called a <b>BVH</b>.</p>

<h3>6. The nearer one first</h3>
<p>There are two small rules in there that make it quick. Of the two boxes, look into the nearer one first. And if a box begins farther away than the best thing that you’ve found, forget about it. They belong together. If you look into the near one first, you’ll probably find something, and then you don’t have to open the other.</p>
<p>Turn the first rule around, and look at the number of tests. It’s still right. It’s only stupid.</p>
<p>And can it ever be wrong? No. If something’s in a box, and the ray doesn’t touch the box, then it doesn’t touch what’s in it, either. That’s all there is to prove. But there’s no promise for the worst case. If all of the boxes overlap, you’ll have to look into each of them.</p>
${box('Everything moves, in every picture. Do you have to build the tree again each time?', 'You can keep it and only adjust the boxes, from the bottom up. If things have gone far, the boxes get large and overlap, and it’s slow. Then build it again, now and then.')}

<h3>7. In the card</h3>
<p>On the real thing, a triangle goes through a few hands, and you write two of them yourself. First there’s a small program for each <i>corner</i>, and that says where it ends up on the screen. Then what sticks out is cut off. Then somebody finds out which dots it covers, with the three numbers from the first page, and that one’s built into the hardware. And then there’s your second program, and it runs for each <i>dot</i>, and says what color it is. And at the end somebody asks if there’s something closer already.</p>
<p>You’ve done all five of them in software by now. So when you write your first shader, and it looks strange, you’ll know who’s calling you, and how often.</p>
${more(`${a('https://webgl2fundamentals.org/', 'WebGL2 Fundamentals')}, and I don’t know a better way to your first shader, and ${a('https://learnopengl.com/', 'Learn OpenGL')}.`)}

<h3>8. Marching in step</h3>
<p>Why’s that card so quick? There are a great many of them in there, and none of them’s very clever, and they march in step. A whole group of dots does the same thing at the same moment.</p>
<p>And then you write an <code>if</code>. Half of the group would like to go left, and the other half would like to go right. They can’t split up. So they all go left, and half of them do nothing. And then they all go right, and the other half does nothing. So in a shader, a big <code>if</code> costs you both sides.</p>

<h3>9. Physics, and tricks</h3>
<p>When somebody asks you about your renderer, be honest about this. What’s real, and what’s a trick?</p>
<p>That something’s darker when it’s turned away, that’s real. The same light’s spread over more wall. And that bit of light everywhere, even in the darkest corner? That’s made up. It stands for all the light that bounces off the walls, and nobody wanted to work that out. And the shiny spot on the ball is a formula that somebody found because it <i>looks</i> right. If you add it up, there’s sometimes more light coming out than went in.</p>
<p>And that’s fine! Nobody’s going to measure it. But don’t call it physics. Somebody who knows will be sitting across the table, one day.</p>

<h3>10. Somebody who can’t see it</h3>
<p>One more thing. You’ve built a world. And there’s somebody who can’t see it. What does he get?</p>
<p>You could say, well, it’s a 3D world. But all of it’s already in your data. There’s a place, and it has a name. There are people in it, and things, and you can do something with them. “You’re on the platform. There’s a woman with a lantern, and a bench. You can talk to her, or sit down, or go through the gate.” That’s a whole game! Some of the best games that were ever made looked like that.</p>
<p>So make a page out of it, from the same data. It’ll take you an evening, and it’ll be right for ever, as long as you don’t write it by hand.</p>

<h3>11. Saying it out loud</h3>
${ask('What happens between a triangle and the screen?', 'The vertex shader moves each corner to clip space. What’s outside is clipped, and then it’s divided by w. Triangles that face away are dropped. The rasterizer finds the pixels that it covers, with barycentric weights, and interpolates with 1/w so that textures are right in perspective. The fragment shader computes the color for each, and the depth test keeps the nearest. Then it’s blended or written.', 'Where in there would you look if half of your triangles are missing?')}
${ask('What is a BVH?', 'A tree of boxes around the objects. A ray that misses a box can skip everything in it. I go into the nearer child first, and skip boxes that start behind the best hit so far, so usually it’s about log n tests. It’s correct because everything lies inside its box. It gets bad when boxes overlap a lot. For moving scenes I refit the boxes and rebuild now and then.', 'How do you decide where to split?')}
${ask('Why did textures wobble in old games?', 'The hardware interpolated the texture coordinates linearly on the screen. In perspective that’s wrong, only 1/w and u/w are linear there. To be correct there’s a division per pixel, and that was too expensive. So the error was largest on big triangles seen at an angle, and games cut their floors into small ones to hide it.', 'Derive why 1/w is linear.')}`,
project: { name: 'triangles', goal: 'A small graphics card in software: triangles with textures, correct in perspective, with a depth buffer.', stages: [
 ['G2-1', 'the floor', '<p>Two triangles, and that’s a floor, with a chessboard on it, and it goes off into the distance. Build a switch into it, “wrong” and “right”. And flip it back and forth a few times.</p>', ['When I flip the switch, one sees it at once.']],
 ['l6', 'who’s in front?', '<p>A cube, and then a whole model, from a simple file. OBJ’s nice, you can read it with your eyes. A second table remembers how close the nearest thing is. Leave out the ones that you’re seeing from behind, and count them.</p><p>And then draw everything in the opposite order. It has to be the same picture.</p>', ['What’s closer is in front, in whatever order I draw.', 'About half of the triangles were left out.']],
 ['G2-2', 'and now with rays', '<p>The very same scene, with rays and your tree. Put the two pictures on top of each other. And then find out which one’s quicker, with a hundred triangles, and with ten thousand.</p>', ['The two agree, except along the edges.', 'I have a table with both times.']],
 ['G2-3', 'on the real card', '<p>And once more, with a shader, in the browser. Then put all three pictures into the README, side by side. Two of them are yours down to the last dot. And the third one now as well, really.</p>', ['The page runs on my phone.', 'I explained the five hands in the card out loud.']]] },
tasks: {
'G2-1': { title: 'Three weights', task: 'A graphics card only draws triangles. For each place in one, work out how close it is to each of the corners. And with that you can lay a picture on it, and it isn’t bent.</p><p>(0, 0), (4, 0), (0, 4), and the place is (1, 1). The weights are a half, a quarter and a quarter. Check it: ½·(0, 0) + ¼·(4, 0) + ¼·(0, 4).',
  hints: ['You’ve written the function for the edges before, in case 8 of your renderer.', 'And it’s 1/w that changes evenly.'],
  done: ['All checks pass.', 'I drew a tilted square with a pattern on it, both ways, side by side.', 'For an edge that goes from depth 1 to depth 3, I worked out how wrong the middle is.'] },
'G2-2': { title: 'Ten thousand balls', task: 'Ten thousand balls, and you’d have to ask every one of them, for each ray. So put them into boxes, and those into larger ones. If a ray misses a box, you can skip everything that’s in it.</p><p>Eight balls in a row, on paper. Divide them in the middle. And again. How many questions does a ray need that only hits the last one?',
  hints: ['Each box keeps what’s around everything below it. When may you skip a whole branch?', 'Go into the nearer one first. What does that do to the best that you’ve found?'],
  done: ['All checks pass.', 'I drew the number of tests for 2,000, 20,000 and 200,000 balls, and the logarithm beside it.', 'I built a scene where the tree hardly helps, and I know why.'] },
'G2-3': { title: 'Your first shader', task: 'A cube with a picture on it, and light, and it’s drawn by the real card, with programs that you’ve written.</p><p>One triangle first, in one color. If you can see that, the hardest part’s behind you, and I mean it. Then the cube. Then the light. Then the picture. One thing at a time.', teach: `
<p>Follow WebGPU Fundamentals until it gets to textures. And then write your own. There are buffers for the corners of a cube and for which three belong together. There’s a small block of values with the matrix and the direction of the light. The first program hands on the place, the normal and where it is on the picture. And the second one has the light from case 6 of your renderer in it, and the reflection from case 9.</p>
<p>Measure it with timestamp queries, if your browser has those. If not, measure the time between the pictures. And say which of the two it was.</p>`,
  hints: ['If the screen’s black, go back to one triangle in one color, and change one thing at a time from there.'],
  done: ['I recorded the page while it’s running.', 'I measured two sizes, and two numbers of cubes, and know which of them it depends on.', 'I have a drawing of every buffer, and when it’s made and when it’s freed.'] },
'G2-4': { title: 'Rush hour', task: 'Fill your station with people until it stutters. And then try the methods from case 29 of your renderer, one after the other, and measure what each of them brings.</p><p>First draw 10, 100 and 1,000 people without any trick, and write down the times. Is that a straight line? That’s your ruler.',
  hints: ['Between two measurements, change one thing.', 'Before you run it, guess from how many tests there’ll be.'],
  done: ['Cases 22 to 29 pass.', 'I have a table: how many people, which method, and how long the slow pictures take, on a machine that I’ve named.', 'I know which plan I’d take for my own game, and with which numbers.'] },
'G2-5': { title: 'In words', task: 'Somebody can’t see your world. Give it a second shape, in words, in which one can go everywhere and do everything.</p><p>Describe one place in three sentences. Where am I, who’s here, and what can I do? And then close your eyes, and use that with a screen reader.', teach: `
<p>The descriptions are there already, in <code>data/tb-world.mjs</code> and the files around it. Write a program that makes a page out of them: a heading for each place, lists of the people and the things, and a button for each thing that one can do. And if somebody’s asked his computer for less motion, stop the swaying of the camera in the 3D view.</p>`,
  hints: ['Make it from the data, and never by hand. Otherwise it’s out of date after the next change.'],
  done: ['A test compares the page with the data, and nothing’s missing.', 'I recorded it with the keyboard only, and once with a screen reader.'] }
}
});
}

{
const o = OLD('T1');
BOOK('T1', {
why: `There’s an engine on your website, and it works. And a good part of it you didn’t write by hand. So somebody asks you how it works, and you say, “well …”. That’s exactly what’s waiting for you in every job. Here’s some code, somebody else wrote it, he’s gone, please make it faster and don’t break anything. There’s an order in which one goes about that. Read it. Work out one part of it yourself. Measure. And then change <i>one</i> thing. At the end of this module you’ll be able to explain that engine, line by line, and then it’s yours, whoever typed it.`,
order: '1 2 T1-1 3 T1-2 4 5 T1-3 6 7 T1-4 8 9 T1-5 10 v',
lesson: `
<h3>1. Don’t start at the top</h3>
<p>You open <code>js/tb/engine3d.mjs</code>, and you start to read. Line 1. Line 2. At line 60 you’ve forgotten line 20, and at line 200 you go and make some tea.</p>
<p>A program isn’t a novel. Start where it’s <i>called</i>. Something happens in each picture. So find that function, and go in from there. Render, then what it calls, then what those call. And then there’s another way in, when somebody clicks.</p>
<p>And for each function you write down a few lines:</p>
${o.pre[0]}
<p>What it needs, what it gives back, and what it <i>changes</i>. It’s a contract. You usually write those first. This time you’re digging them up.</p>

<h3>2. In red</h3>
<p>While you’re doing that, keep a red pen. If a function uses something that nobody’s handed to it, something global, or the time, write that down in red. That’s where you’ll be surprised later on. You’ll change something over here, and over there a lamp goes out.</p>
<p>And if you can’t say in one sentence what a function does? Then either you haven’t understood it yet, or it does three things. Both are worth writing down.</p>
<p>And write down the ones that you understand the least. Three of them. But not “I don’t understand this”. A question that an experiment could answer. “What happens if I leave out this line?” You can find that out in a minute.</p>

<h3>3. Close the file</h3>
<p>Take one part. A ray and a box, say. And now close the file. You know how that goes, so work it out on paper, and write your own.</p>
<p>And <i>then</i> open it again, and put the two side by side, line by line. Here’s a line that you don’t have. Why? Maybe it’s the same thing in other words. Maybe somebody left something out on purpose. Or it’s a mistake. And how do you find out whose? You write a test, for each case that you worked out on paper.</p>
<p>Why not just read it first? Because you’ll nod. It’s what one does when one reads. “Yes, yes, clear.” Only when you’ve got your own version in your hand do you notice that there’s a line missing, and you don’t know which of you is the fool.</p>

<h3>4. Twelve pictures</h3>
<p>Before you change a single thing, make sure that you’ll notice if you break it. And here you’re lucky. Your engine makes <i>text</i>. So stand in a fixed place, take a picture, and save it as a file. Twelve of those, in different places. And from now on you can compare them letter by letter.</p>
${o.pre[2]}
<p>“I’ve only tidied up a little.” With your eyes, you wouldn’t have seen that.</p>
<p>And it isn’t enough. The pictures can be the same, and nobody can click on anything any more. So make a second list, of everything that one can <i>do</i>: the E key, the boards, the conversations. And go through it by hand.</p>

<h3>5. Nine and three</h3>
<p>“It’s slow.” Where? Each picture has at least two halves. Finding out what each cell’s looking at, and then lighting it. Measure both of them, separately, from the same place, 200 times, and take the middle one. Say that it’s nine milliseconds, and three. Which would you work on?</p>
${o.pre[1]}
<p>Look at the last line. If you’re standing still, then every cell sees what it saw before! Only the light’s flickering. So you don’t have to do that half at all. You could have spent a week on making the loop faster, and here’s something that brings more than that, and it’s an <code>if</code>.</p>

<h3>6. Strict</h3>
<p>And now you may change something. But there are rules, and they’ll save you whole weekends. Write down what you expect. Change one thing. Measure. Compare the twelve pictures. And then commit it, with all of that in the message.</p>
<p><i>One</i> thing. You’ll see three while you’re in there, and it’ll itch. Write the other two down. If you do all three, and it’s slower, which of them was it?</p>
<p>And do it in a copy. The real site only changes at the very end.</p>

<h3>7. It didn’t work</h3>
<p>One of your three will bring nothing. It was the one that you were proudest of. Measure it again, and it still brings nothing.</p>
<p>Take it out. It hurts, I know. It makes the code harder to read, and it doesn’t make anything faster, so what’s it doing in there? But write it down. “I tried this, I expected a fifth, and it was nothing.” Somebody’s going to have the same idea in a year, and it’ll be you.</p>

<h3>8. What do you say to your colleague?</h3>
<p>Somebody’s going to read your commits. Maybe he’s applying for your old job. So what would <i>you</i> have liked to find, on the first day, in this file?</p>
<p>“Improve performance.” Thank you. “Reuse the hits when the camera hasn’t moved. Finding them took 9 of 12 ms in Central. Now it’s 3 when standing still, and nothing’s changed when walking. All twelve pictures are the same. I also clicked through the boards.” That took a minute, and it answers every question that he’s going to have.</p>
${more(`${a('https://www.joelonsoftware.com/2000/04/06/things-you-should-never-do-part-i/', 'Why one shouldn’t rewrite everything from scratch')}. It’s an old article, and it’s still true.`)}

<h3>9. Seven days</h3>
<p>And then there’s the last one, and nobody’s going to check whether you’ve done it. Put it in your calendar now. In seven days, an empty file, and no notes. Write the ray and the box again.</p>
<p>If it works, it’s yours. If you stop somewhere, look at exactly where. That’s the line that you’d only ever nodded at.</p>

<h3>10. Saying it out loud</h3>
${ask('You are given a large program that you don’t know. What do you do first?', 'I get it to run, and its tests. Then I follow one thing that a user does, all the way through, and note each function with one line: what it needs, what it returns, what it changes. I mark hidden dependencies. I read the last commits, and ask whoever still knows. Then I do something tiny, all the way to production, to learn how it’s done here. I don’t improve anything in the first week.', 'There aren’t any tests. And now?')}
${ask('How do you prove that an optimisation has broken nothing?', 'I record what it does beforehand: outputs for fixed inputs, here pictures as text, and compare them exactly afterwards. For what one can’t record like that, I have a list of actions to go through. I change one thing at a time, so that I know what’s to blame. And if the output’s allowed to differ a little, I say how much before I look.', 'The pictures are the same and a user says that it’s broken. What have you missed?')}
${ask('Tell me about an optimization that you made.', 'Tell this one. How slow was it, and who noticed? How did you measure it, and what did you think before you looked? What was it really? What did you change, and what did it bring, in numbers? How did you know that nothing was broken? And what did you try that brought nothing? Two minutes.', 'Why hadn’t anybody done that before?')}`,
project: { name: 'my engine, understood', goal: 'The engine of your own website, mapped, measured and improved in three steps that can be proved.', stages: [
 ['T1-1', 'the map', '<p>Every function, with its few lines, and a drawing of who calls whom. What’s hidden’s in red. Work in a copy.</p><p>Then ask somebody to find “the light flickers” on your map. Give him a minute.</p>', ['With my map, somebody else found the right place in a minute.']],
 ['T1-3', 'one command', '<p>A small page that measures finding and lighting, each by itself, from three fixed places, and that saves the twelve pictures. One command, and you’ll run it thirty times today.</p>', ['The middle value moves by less than 5 percent.', 'The twelve pictures are in the repository.']],
 ['T1-4', 'three', '<p>Three improvements. For each of them there’s what you’d expected, what you measured, and the proof. One of them may fail. Then it doesn’t stay, and it’s still written down.</p>', ['All twelve pictures are the same, or I meant to change them.', 'I went through everything that one can do, by hand.']],
 ['l9', 'home', '<p>And now onto the real site, with a pull request to yourself, and the numbers in it. Then write a short piece about it for your page. What was slow, what you thought, and what it was.</p>', ['The real site’s faster, and I measured it on my phone.', 'I can explain every function of my engine.']]] },
tasks: {
'T1-1': { title: 'A map', task: 'Before you improve an engine, somebody else’s or your own from last year, you draw a map. Who calls whom, and what for?</p><p>Press one key, and follow it until something changes on the screen. Write down each function on the way. That’s the main road. And then the side streets. The file’s <code>js/tb/engine3d.mjs</code>, and the rest of the site calls <code>setWorld</code>, <code>resize</code>, <code>render</code> and <code>pick</code>.',
  hints: ['For each of them, note what it <i>changes</i>, and not only what it gives back.'],
  done: ['The list’s complete.', 'I have the three that I understand the least, each with a question that an experiment could answer.'] },
'T1-2': { title: 'Two versions', task: 'Work out on paper how you find where a ray hits a box. And only then look at how your engine does it.</p><p>In two dimensions first, a rectangle and a line. When’s it between left and right? When’s it between top and bottom? It’s inside from the later one on.',
  hints: ['Your own from the module with the ball has passed its tests. So let that one be the judge.'],
  done: ['I have it on paper, also for a ray that goes along a wall, for one that misses, and for one that starts inside.', 'I have a table of every difference, and in which case one notices it, and who’s right.', 'There’s a test for each row.'] },
'T1-3': { title: 'Where does it go?', task: 'Where does your engine spend its time? You guess. And then you measure, in three different places: Central, the Studio and the Hall.</p><p>Write down three percentages, for finding the surface, for the light, and for printing. They have to add up to 100. And then put in the clocks, in a copy, with the same number of cells and the same camera each time.',
  hints: ['<code>performance.now()</code> before and after. Leave out the first few pictures. Why?'],
  done: ['For each place I have the middle and the slow ones of each part, over 200 pictures.', 'I know which part’s the largest, and how much I could win at the very most.'] },
'T1-4': { title: 'One at a time', task: 'Make it better in three small steps. After each of them you measure and compare the pictures, and you could always go back.</p><p>Save the pictures as they are now. That’s the first thing. And then start with what the clocks found, and not with what looks easy.',
  hints: ['Case 20 of your renderer has a list of where the time usually goes.'],
  done: ['There are three commits, each with the time before and after.', 'The pictures are the same, or I can explain the difference.', 'I tested clicking, the name tags and the conversations after each.'] },
'T1-5': { title: 'Seven days later', task: 'A week’s gone by. An empty file, and no notes. Can you still write the ray and the box?</p><p>Put it in your calendar today. When the day comes, write without looking, and mark in red whatever you had to look up.',
  hints: ['If you stop, write down exactly where. That’s the line to study.'],
  done: ['I wrote it without notes, and know how long it took.', 'I recorded myself explaining each line.'] }
}
});
}

{
const o = OLD('T0');
BOOK('T0', {
why: `This is the big one. Your renderer, once more, in C++, and at the end there’s a game, and it runs in a real terminal window. There’s no engine and no library. There’s you, and 52 cases, one after the other. You’ve got nearly everything for it. You’ve made the pictures before. You know the language. You know how to let four people draw without getting in each other’s way. So there isn’t much to read in this module. There are a few rules that hold it all together, and a reason for each. The one about the clock’s from Jason Gregory’s book, chapter 8. Take your time. It’s a few weeks, and it’s the thing that people will ask you about.`,
order: '1 2 T0-1 3 4 T0-2 5 T0-3 6 T0-4 7 T0-5 8 T0-6 9 10 v',
lesson: `
<h3>1. Fifty-two</h3>
<p>There’s a folder, <code>hall-cpp</code>. In it there’s a header with all the contracts, and a file for each case, and they’re empty. And a program that tests everything.</p>
${o.tab[0]}
<p>It goes the same way each time. On paper, then write it, then test it, then the next. And please don’t copy your JavaScript line by line. I know it’s right there. Write it from your sheet, and compare afterwards. You want to know if you can still <i>do</i> it. Copying only tells you that you can type.</p>

<h3>2. Ninety-five signs</h3>
<p>You may use the ordinary signs on the keyboard, and there are ninety-five of them, and nothing else. That’s the style. That’s what it <i>looks</i> like.</p>
<p>And there’s something practical about it. Two pictures are the same if their letters are the same. So you can test a picture like any other text. People who make real games would give a lot for that.</p>
<p>And keep a diary from the first day. Four lines for each case:</p>
${o.pre[1]}
<p>The third line’s the one that matters. Somebody who’s interviewing you will ask about that one. If a diary’s full of successes, nobody believes it, and it won’t help you either.</p>

<h3>3. Leave it as you found it</h3>
<p>Your game hides the cursor. It takes over the whole window. And then it crashes. Now somebody’s sitting in front of a terminal with no cursor and everything’s orange, and he has to close the window. He won’t start your game again.</p>
<p>You know who tidies up, whatever happens:</p>
${cpp('The game crashes. Is the cursor back afterwards?', o.pre[0])}
<p>Those odd signs that begin with <code>\\x1b</code> are commands to the terminal. Hide the cursor. This color, please. And there’s one thing left. If somebody presses Ctrl+C, the program’s gone without any tidying up. There’s a case for that.</p>

<h3>4. All of it, in one go</h3>
<p>You’ve drawn the picture, and now you’re sending it, line by line. It’s quick, but in between, the window sometimes shows what it’s got. So for a moment there’s half of the new one and half of the old one, and it flickers. That’s called tearing.</p>
<p>Put the whole picture together in memory, and then send it with <i>one</i> call. Try it both ways. Send each line by itself and wait for a millisecond, so that you can see it properly. It’s ugly.</p>
<p>And then count how many bytes a colored picture of 120 by 40 has, if you say the color before every letter. And then only when it changes. You’ve done that for the little display.</p>

<h3>5. Everybody gets his own rows</h3>
<p>Your picture has rows, and your computer has cores. So each of them gets some of the rows, and nobody ever writes into anybody else’s. And that’s all. There isn’t a single lock in it.</p>
<p>And the test’s strict. The picture from eight of them has to be the same as from one, letter by letter. If it isn’t, somebody’s been in somebody else’s rows.</p>
<p>Measure it with one, two, four and eight. It’ll stop getting faster somewhere. By now you’ve got a few ideas why.</p>

<h3>6. Somebody lives there</h3>
<p>And from a ball you go on to a world. Rooms, and people who aren’t all the same height, and a station that one can walk through. It’s only data. This wall goes from here to there, and that man’s standing by the bench.</p>
<p>So first the data, and then the drawing. If you have one room with four walls, and you can walk around in it without going through them, you’ve got the hard part. A station’s just more of it.</p>
<p>Go and stand in a real one for ten minutes, if you can. Look at how people stand when they’re waiting. Nobody stands like a soldier. They all lean on something.</p>

<h3>7. The same height, everywhere</h3>
<p>If the game does one step for each picture, then on a fast computer people jump higher. That’s really happened, in games that you could buy.</p>
<p>So the world goes in steps that are always the same length, a sixtieth of a second, and the pictures come whenever they come. There’s a whole module about that, and it’s coming soon. For now you only need the rule: if a picture took a long time, do two steps, and if it didn’t, do none.</p>
<p>And before you build the game, write three sentences. What do you do in it? What can go wrong? When have you won? If you can’t, you haven’t got a game yet. You’ve got a place.</p>
${more(`${a('https://gafferongames.com/post/fix_your_timestep/', 'Fix Your Timestep!')}, and ${a('https://learn.microsoft.com/en-us/windows/console/console-virtual-terminal-sequences', 'the list of commands for the terminal')}.`)}

<h3>8. What nobody knows yet</h3>
<p>And I have to be honest about something. We’ve built that kit with GCC and with Clang. It ran under the sanitizers, and with Wine, which pretends to be Windows. But it’s never been in a real window of Windows Terminal, and nobody’s built it with Microsoft’s compiler. So we don’t know how fast it draws there, or if that compiler takes every file.</p>
<p>You’ll be the first. Build it with <code>build.bat</code>, start it, and write down what happens. If something doesn’t work, that’s a result. And give an early version to somebody with a Windows computer <i>today</i>, and not at the end. “A DLL is missing.” It’s always that. It’s better to hear it now.</p>

<h3>9. Ten minutes with a stranger</h3>
<p>And when it runs, put somebody in front of it, and say nothing. He’ll press the wrong key. He’ll walk into a wall and not notice that it’s a wall. He won’t find the thing that you thought was obvious.</p>
<p>Don’t explain. Write it down. And then change one thing. You’ve spent weeks with this, and you can’t see it any more. He’s seeing it for the first time, and nobody can ever do that twice.</p>

<h3>10. Saying it out loud</h3>
${ask('Tell me about your engine.', 'It draws a 3D world in a terminal, with letters, in C++ without libraries. For each cell a ray’s traced on a grid, lit, and turned into a sign and a color. The simulation runs in fixed steps, rendering’s split by rows over threads and gives the same bytes for any number of them, and each frame’s one write. An object restores the terminal, whatever happens. I tested frames as text. And then tell one thing that went wrong, and how you found it.', 'Why a terminal?')}
${ask('How do you get smooth pictures in a terminal?', 'I build the whole frame in one buffer and send it with a single write, so that it can’t tear. I only send a color when it changes, and only cells that are different from the last frame, if jumping there is cheaper than sending what’s in between. I measure bytes per frame and time per write, since often it’s the terminal that’s slow and not my program.', 'The terminal can’t keep up. What do you do?')}
${ask('How do you make sure that a game behaves equally on every machine?', 'The world moves in fixed steps, and elapsed time is collected in an accumulator, with a limit, so that it can’t spiral. Drawing may happen at any rate and blends between the last two states. Randomness comes from a seed that belongs to the world. Then I can replay the same inputs on two machines and compare a hash after each step.', 'And floating-point numbers?')}`,
project: { name: 'hall-cpp', goal: 'Your renderer in C++, and a game that runs in a real terminal window.', stages: [
 ['T0-1', 'the first picture', '<p>Cases 1 to 11. And the diary, from today on, four lines for each. When it’s done, put the picture beside the one from your JavaScript. Letter by letter.</p>', ['It’s the same picture as from my JavaScript version.', 'There are eleven entries in my diary.']],
 ['T0-3', 'it moves', '<p>Cases 36 to 40. Keys, time, colors, threads. It moves now. And whatever happens, the terminal’s all right again afterwards.</p>', ['After Ctrl+C, the terminal’s in order.', 'One thread and eight threads give the same bytes.']],
 ['T0-5', 'yours', '<p>Cases 43 to 52, and that’s a game. And then make it into <i>your</i> game. Another place. Another rule. Somebody who wasn’t in there before.</p>', ['Somebody else has played it for ten minutes.', 'At least one of the rules is my own.']],
 ['T0-6', 'somebody else’s computer', '<p>A real one, with Windows on it. Build it there, start it, and write down honestly what happens. Then a release, and one minute of video.</p><p>And then take a day off. You’ve built an engine.</p>', ['It’s run on a computer that isn’t mine.', 'The release has a video, and an honest list of what doesn’t work yet.']]] },
tasks: {
'T0-1': { title: 'Cases 1 to 11', task: 'Your renderer, in C++. The grid, the camera, the ball, light, shadow, reflection. One case after the other, and the tests tell you when you may go on.</p><p>Case 1, on paper: which cell’s in the middle of the picture? Then the code, and then <code>./run_tests 1</code>. When it’s green, go on.', teach: `
<p>Open <a href="#cpp">the C++ track</a>. For each case: the paper, the code, and then <code>./run_tests N</code>, with the sanitizers on.</p>`,
  hints: ['Compare each one with your JavaScript version. Where’s the first place that they differ?'],
  done: ['Cases 1 to 9 and 11 pass, with the sanitizers on.', 'I have a page of paper for each of them.', 'I have a picture that my C++ made.'] },
'T0-2': { title: 'A real window', task: 'Let it run in a real console on Windows. Colors, keys, no flicker, and everything’s tidy at the end, also after a crash.</p><p>Only one thing first. Print a red letter, and set everything back. And then end it with Ctrl-C. Is the window still all right?',
  hints: ['Throw an exception in the middle of a picture. Which object puts the window back in order?'],
  done: ['Cases 36 to 39 pass.', 'I recorded it: Ctrl+C in the middle of a picture, and the window’s as it was.', 'Two keys at once are both recognized, and each is let go by itself.'] },
'T0-3': { title: 'Your rows, my rows', task: 'The picture has rows, and you have several cores. Deal them out, so that each thread only writes into its own.</p><p>Two threads, the top half and the bottom half. Compare it with the picture from a single one. Every letter has to be the same. And only then measure.',
  hints: ['You know when a result can depend on how many threads there are. Can it here?'],
  done: ['Case 40 passes, and on Linux or a Mac the thread sanitizer’s quiet.', 'The hash of the picture’s the same for 1, 2, 4 and 8.', 'From my times I worked out how much of it can’t be divided.'] },
'T0-4': { title: 'Somebody on a bench', task: 'From balls to a world. Rooms, people who don’t all look the same, and a station that one can walk through.</p><p>One room, four walls, and you can walk in it without going through them. Then one person. The station’s made out of those.',
  hints: ['First the data, from case 18, and only then the drawing.'],
  done: ['The cases pass.', 'I recorded a station of my own in the terminal.', 'I put the dark figures beside the same place on my site.'] },
'T0-5': { title: 'The game', task: 'A game in the terminal, and you see it through your own eyes, with your own people and your own rules.</p><p>Three sentences first. What do you do, what can go wrong, and when have you won? And then build only the shortest way from the beginning to the end.',
  hints: ['The loop in case 52 has five steps: keys, moving, light, drawing, and out with it. Keep it that simple.'],
  done: ['Cases 43 to 52 pass, and whole pictures are compared by their hash.', 'One can play it, on a map of mine.', 'I have the same picture in gray, in 16 colors, in 256 and in all of them.'] },
'T0-6': { title: 'A double click', task: 'Sounds that you’ve made yourself. And a program that a friend with Windows can start with a double click.</p><p>And give him an early version today. What does it say? If a DLL’s missing, then you want to know that now.',
  hints: ['<code>/MT</code> puts the C++ library into the program. What happens without that, on a clean computer?'],
  done: ['I built it with Microsoft’s compiler, through <code>build.bat</code>, and noted its version.', 'I recorded it in Windows Terminal, on a real computer.', 'I started it on a clean system. Windows Sandbox is enough for that.'] }
}
});
}
}
