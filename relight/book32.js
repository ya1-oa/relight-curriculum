// G3, G4 and G5 as books (CP-0058). See book1.js.
{
const { run, runjs, more, a, ask, OLD, box, c, tab } = window.BOOKKIT;
{
const o = OLD('G3');
BOOK('G3', {
why: `You’ve built a lantern in Blender, and you’re proud of it. Then you put it into your game, and it’s lying on its side. Or it’s a hundred times too big. Or it’s black. It’s nothing that you did wrong in Blender, usually. A model’s only a file full of numbers, and Blender and the game have to mean the same thing by them. There are only a few rules. In this module you learn them, and then you build five pieces that fit together like bricks, so that you can make any station out of them. And you’ll check them with a small program, and not with your eyes. The rules come from the format glTF 2.0, and the geometry from Eberly, chapter 2. Where a button is in Blender changes now and then, so the manual’s linked.`,
order: '1 2 3 G3-1 4 5 6 G3-2 7 G3-3 8 9 G3-4 10 v',
lesson: `
<h3>1. Which way is up?</h3>
<p>In the file, it’s meters, and Y points up, and if somebody’s standing there, he’s looking toward +Z. In Blender, <i>Z</i> points up. So when it’s exported, everything’s turned: (x, y, z) becomes (x, z, −y). Blender does that for you. But if you ever look into the file and wonder who’s swapped your numbers, that was it.</p>
<p>And put the origin where you’d take hold of the thing. A lantern at its foot. A door at its hinge. If it’s in the middle of the door, then the door turns around its middle, and you’ll laugh, and then you’ll do it again.</p>

<h3>2. Three times as tall</h3>
<p>But here’s a trap. You take a cube, and you pull it up until it’s three times as tall. What have you got? A tall box, you think. Blender’s written down something else. “There’s a <i>cube</i>. And then make it three times as tall.”</p>
<p>That’s two things. And from then on, whatever you do to the cube is stretched along. You round off an edge, and it’s an egg. So before you export, always: <b>Apply → Rotation &amp; Scale</b>. Then it’s really a tall box, and the scale says 1.</p>
${box('Your floor pieces are 2 m wide. One’s 2.001 by mistake. What do you see after fifty of them?', 'If each is put where the last one ended, you’re 5 cm off. On a fixed grid they overlap by a hair, and it flickers. So work on a grid, and let a program check the sizes.')}

<h3>3. On paper first</h3>
<p>Before you open Blender, draw it. From the front, and from the side, with a length that you know. Forty centimeters, say. It doesn’t have to be pretty.</p>
<p>If you don’t, this is what’ll happen. You’ll open the program and push something around, and after two hours you’ll have a lantern that somehow came about. With a drawing, you’re <i>building</i> something. And when it’s done, put the two next to each other, from the same side. It’s like the derivation on paper before the code. You know by now that I’m stubborn about that.</p>

<h3>4. There’s a hole in it</h3>
<p>A triangle has a front and a back. The front’s where you see its corners going around counterclockwise. And games don’t draw the backs, to save time. So if somebody’s swapped two corners, there’s a hole, and you can see right through it.</p>
${o.pre[0]}
<p>The second one’s the wrong way around. And so’s the third, and all I did there was to hold it up to a mirror. What was counterclockwise is clockwise now. That’s why it’s always the left arm that disappears.</p>
<p>In Blender you can switch on “Face Orientation”. Blue’s fine. If there’s anything red on the outside, you’ve found it.</p>

<h3>5. A cardboard box</h3>
<p>How do you get a picture onto a body? You cut it open and lay it flat, like a cardboard box. The cuts are called seams. And now each corner has a place on the picture.</p>
<p>A cube has 8 corners. Look into the file, and there are 24. Don’t panic. A corner that’s on a cut is in <i>two</i> places on the picture, so it has to be in there twice. And if an edge is sharp, the light comes from two directions there, so it’s twice again.</p>
<p>And then put a chessboard on it. Are all the squares square? And are they the same size everywhere? If not, your picture’s going to be stretched there.</p>

<h3>6. One sheet for everything</h3>
<p>You have a beautiful lantern, and every rivet’s sharp. And right beside it there’s a bench, and it’s all mush. Nobody will say, “that bench is mush”. They’ll say, “it looks cheap somehow”. So decide on a number. 512 dots for each meter, say, and everything gets that.</p>
<p>And for your five pieces, you don’t make five pictures. You make one, with strips on it. Wood. Metal. An edge. Some writing. Each piece takes its bits from there. So the game needs one single material for the whole station, and that’s about the best thing that you can do for it.</p>

<h3>7. Screws that aren’t there</h3>
<p>You’d like scratches, and screws, and round edges. And you don’t want a million triangles. So build it twice, a rich one and a poor one. Then for each dot of the picture, somebody goes from the poor one to the rich one, and writes down which way the surface is pointing there. And then you light the poor one, as if the screws were there.</p>
<p>That’s a <b>normal map</b>, and it’s a wonderful swindle. There’s only one thing that gives it away. Look at the outline. It’s the poor one’s.</p>
<p>And if there are ugly smears on it, he’d started looking from too close, or from too far away. There’s a number for that. Change the number, and don’t paint over the smears.</p>

<h3>8. What gets lost in the mail</h3>
<p>In Blender you can build a material with forty little boxes and wires between them, and it’s gorgeous. The file knows about six things. Color, metal or not, rough or smooth, that map from the page before, shadows in the corners, and whether it glows. Everything else stays at home.</p>
<p>So if it’s black in the game, that’s what’s happened. It isn’t your fault and it isn’t the game’s. Bake it into one of those six, and it’ll travel.</p>

<h3>9. Don’t trust your eyes</h3>
<p>And now don’t load it and look at it and say “that seems fine”. Part of that file is plain text. So let a program read it, every single time:</p>
${o.pre[1]}
<p>The sign’s the right size. But only as long as nobody ignores its scale, and plenty of tools do. Somebody forgot to apply it. Your eyes would’ve said that it’s fine.</p>
<p>Make a list of ten things that you check, and put them into that program. It’ll find the same mistake the tenth time as well, and by then you won’t be looking any more.</p>
${more(`${a('https://docs.blender.org/manual/en/latest/addons/import_export/scene_gltf2.html', 'Blender’s manual about glTF')}, and ${a('https://github.khronos.org/glTF-Validator/', 'a checker for your file')}, from the people who made the format.`)}

<h3>10. Saying it out loud</h3>
${ask('A model arrives wrong in the game. What do you check?', 'In this order: size and axes, with a cube of one meter beside it. Whether scale and rotation were applied. Where the origin is. Whether faces point outward, since missing parts are usually flipped. Then the materials, because only a few properties survive the export. And after the second time I don’t do it by eye any more, I let a script read the file and compare it with a table.', 'It’s right in the viewer and wrong in the engine. And now?')}
${ask('What is a normal map?', 'A texture that stores a direction for each texel, and not a color. The lighting uses that in place of the real surface direction, so a simple mesh looks as if it had screws and scratches. It’s made by casting rays from the simple model to a detailed one. It doesn’t change the shape, so the outline and the shadow stay simple, and at a flat angle it gives itself away.', 'Why are most of them bluish?')}
${ask('What makes a model cheap to draw?', 'Few triangles for its size on the screen. Above all few materials, since each change is a separate draw call, so a kit shares one texture. Few corners that have to be doubled because of seams and hard edges. Textures no larger than one can see. And simpler versions for far away. But I’d measure, because often it isn’t the models at all.', 'A hundred lanterns, all the same. How do you draw those?')}`,
project: { name: 'station kit', goal: 'Five pieces with which one can build any station of the Hall, checked by a program.', stages: [
 ['l3', 'squared paper', '<p>Draw the lantern and the five pieces, with meters beside them, on a grid of two. Floor, wall, pillar, steps, and one that you choose. And mark where you’d take hold of each.</p>', ['My drawings are in the repository, as photos.']],
 ['G3-2', 'twenty pieces', '<p>Build them, with one sheet for all. And then put a platform together out of twenty. Get down on your knees with the camera, and look along the floor. Is there light coming through anywhere?</p>', ['There’s one material for all of them.', 'A platform of 20 pieces has no gaps, and nothing flickers.']],
 ['G3-4', 'the inspector', '<p>A script reads each of the files, and compares them with a table. How large, where’s the origin, is the scale 1, how many triangles, which materials. And then make one that’s wrong, on purpose, and see if he notices.</p>', ['He found the wrong one, and said clearly what was wrong with it.', 'The checker from Khronos has nothing to complain about either.']],
 ['l10', 'with one finger', '<p>Make a page on which one can turn the station with a finger. There’s a free library, three.js, or a thing called model-viewer that’s even easier. And give your models a license.</p>', ['One can turn the station on a phone.', 'I explained out loud why models arrive wrong, with three examples.']]] },
tasks: {
'G3-1': { title: 'A lantern', task: 'Design a lantern for your station, on paper, with measurements. And then build it in Blender.</p><p>Draw it from the front, with one length that you know. In Blender, start with a plain box that’s exactly that tall, and nothing else. Everything else grows out of that.', teach: `
<p>Draw it from the side as well. Build it at its real size, in meters. Leave the Mirror, the Bevel and the Array switched on, so that you can still change your mind. Apply the scale. And put the origin at its foot.</p>`,
  hints: ['Blender can color the faces by which way they point. Where in your renderer do you need that to be right?'],
  done: ['My drawing and the model are next to each other, from the same side.', 'I know how many triangles it has, and that all of them point outward.', 'I compared the measurements.'] },
'G3-2': { title: 'Like bricks', task: 'Five pieces that fit together in every way, and all of them take their surface from one picture.</p><p>One wall, two meters wide. Put a copy beside it. Is there a gap? Can you see where the one ends? Only when those two fit, make the third piece. And before you begin, decide on the grid, and on how many dots there are for each meter.',
  hints: ['512 dots for a meter. How much of a picture with 2,048 does a wall of two meters take?'],
  done: ['With a chessboard on all five, the squares are all the same size.', 'I put them together into a scene, and there aren’t any gaps.', 'I worked out how much memory one picture for all takes, and how much five would.'] },
'G3-3': { title: 'The swindle', task: 'A lantern with every scratch has too many triangles for a game. Put the details into a picture, and lay that on a simple one. Hardly anybody will notice.</p><p>Practice with a cube that has round edges, and a plain one. If you get dark stripes, look at the distance between the two first.',
  hints: ['If it’s smeared, change how far away Blender’s looking for the rich one.'],
  done: ['I have three pictures: the rich one, the poor one, and the poor one with the map.', 'I know how many triangles each has, and I repaired at least one mistake.', 'I have a picture from the side, where the swindle doesn’t work.'] },
'G3-4': { title: 'Did it arrive?', task: 'Export them, and then prove that they’ve arrived as they left. The size, which way they face, and the surface.</p><p>Write down how tall it is, and how many triangles it has. Load the file into an empty scene, and measure both again. If that’s right, try the next program: your own renderer or a viewer, and then the engine.',
  hints: ['Export a cube of one meter along with them.', 'In the file Y’s up, and in Blender Z is. Who turns it? Can you see that in the file?'],
  done: ['For each piece and each place where it arrives, I compared size, direction, origin, materials and normals.', 'For everything that isn’t mine, I know the license.'] }
}
});
}

{
const o = OLD('G4');
BOOK('G4', {
why: `Somebody’s standing under a lamp. He’s breathing. He takes three steps, and looks up. There’s a skeleton under his skin, with a few dozen bones, and it’s moving thousands of little points, and the math for that fits into one line. You’ll work it out yourself, including the famous place at the elbow where it goes wrong. And then come the things that no program can tell you. When’s somebody <i>alive</i>? You’ll make one, a lamplighter, who stands and walks and lights his lamp, in your own engine, and whose feet don’t slide. It’s from Gregory’s book, chapter 12, from Eberly’s section 5.4, and for the life in it there’s the book by two old men from Disney, Thomas and Johnston.`,
order: '1 G4-1 2 3 4 G4-2 5 6 7 G4-3 8 G4-4 9 G4-5 10 v',
lesson: `
<h3>1. Completely black</h3>
<p>Before there are any bones, there’s a question. Who is he?</p>
<p>Take a pencil and fill him in, all black, no face, no buttons. Can you still tell who that is? An old man, a proud one, a child that’s lost something? If you can’t, no beard in the world’s going to help him. It’s how he <i>stands</i>.</p>
<p>It’s the best test that there is, and it’s good for everything after this, too. Each pose that you’ll ever make, fill it in with black. If you can’t see what he’s doing, change the pose. Don’t change the light.</p>

<h3>2. It came along by itself</h3>
<p>Lift your arm. Your hand came along, didn’t it? It didn’t do anything. So for each bone you only write down how it’s standing <i>to the one before it</i>. The hand to the forearm, and the forearm to the upper arm. And if you’d like to know where the hand is, you start at the shoulder and go out.</p>
${o.pre[0]}
<p>Only the shoulder turned, and two of the three points moved. In the third one the elbow’s bent as well.</p>

<h3>3. Where were you before?</h3>
<p>And now there’s skin on it. Somebody made that, with the arms stretched out, and it’s called the <b>bind pose</b>. So how do you move one point of the skin?</p>
<p>You ask it: when you were made, where were you, <i>seen from your bone</i>? A hand’s breadth to the left, it says. And now the bone’s somewhere else. So go there, and a hand’s breadth to its left, that’s where you are. In one line:</p>
<pre>K = bone now × (bone in the bind pose)⁻¹</pre>
<p>And there’s a lovely test in there. If the bone hasn’t moved, then K does nothing at all. So before you animate anything, run it with everybody standing still. Not one point may move. It takes a minute, and if it fails, you don’t have to look at anything else yet.</p>

<h3>4. The candy wrapper</h3>
<p>At the elbow, two bones would like to have a say. So each point has weights, a quarter of this one and three quarters of that. You work out where each of them would put it, and you take the middle.</p>
${o.pre[1]}
<p>It gets closer and closer to the bone. And at 180 degrees, with half and half, it’s <i>zero</i>. The arm’s as thin as a thread there. It looks like a piece of candy in its wrapper, and that’s what people call it.</p>
<p>You haven’t done anything wrong. It’s what you get for taking the middle of two places. Every game has it. People put in a few extra bones that share the turning, and then it’s less. And an arm needs a few rings of points close together at the elbow, or it breaks like cardboard.</p>
<p>And the weights have to add up to exactly one. If it’s 0.9, then the whole man’s pulled a little toward the middle of the world.</p>

<h3>5. One picture too many</h3>
<p>A walk’s a <b>clip</b>. He’s like this at this time, and like that at that time, and in between you blend. And then it starts from the beginning. The first and the last pose are the same, so that it fits. That’s right, isn’t it?</p>
<p>And there’s a tiny jerk in each step. You see it right away and you look for it for hours. If the last one’s the same as the first, and you play both, he’s standing still for one picture. Leave out the last.</p>

<h3>6. Left foot, right foot</h3>
<p>He’s walking, and now he starts to run. So you blend from the one to the other. And his legs go right through each other! In the walk his left foot’s in front, at that moment, and in the run it’s his right.</p>
<p>So for each clip you have to know how far along it is, from 0 to 1. And you only go from one to the other at the same number. It’s called the <b>phase</b>.</p>
<p>And then there’s the one that you’ve seen in a hundred games. He’s skating. His feet slide over the floor as if it were ice. The walk was made for 1.4 meters a second, and the game’s pushing him along at 2. So play the clip faster, by 2 divided by 1.4. And where do you get the 1.4? You measure how far he gets with one round. Write that number down beside the clip.</p>

<h3>7. Down before up</h3>
<p>Get up and jump. What did you do first? You went <i>down</i>.</p>
<p>Two old men at Disney wrote down everything that they’d learned in forty years, and if you only take three things from them, you’ll get a long way. Before you do something, go the other way first. Nothing starts at once and nothing stops at once. And the coat arrives later than the man.</p>
${o.pre[2]}
<p>All three take the same time. The first one’s a machine. The second one weighs something. And the third one <i>wants</i> something.</p>

<h3>8. But I’ve pressed the button!</h3>
<p>And here’s where a game’s different from a film. In a film he may go down first, for a third of a second, and it’s beautiful. In a game somebody’s pressed a button, and for a third of a second nothing happens. “The controls are bad.”</p>
<p>You can’t have both, so cheat. In the very first picture there has to be <i>something</i>. A little jerk, or a sound. And then the real movement comes. Our ears and our eyes are easily satisfied. They only want to know that somebody’s heard them.</p>

<h3>9. Where are you standing?</h3>
<p>And then you’re the one with the camera. From down below he looks mighty. From far up above he’s lost. You haven’t changed a thing about him.</p>
<p>And if he’s running to the right, then in the next shot he has to be running to the right as well. If you step over to the other side, he’ll seem to have turned around, and everybody’s confused and nobody knows why.</p>
<p>Take ten seconds of a cartoon that you love, and go through it picture by picture. Where does he start to go the other way? Where’s the camera, and why there? After that evening you won’t be able to watch one in peace any more. I’m sorry about that.</p>
${more(`${a('https://docs.blender.org/manual/en/latest/animation/armatures/index.html', 'Blender’s manual about skeletons')}, and ${a('https://github.khronos.org/glTF-Tutorials/gltfTutorial/gltfTutorial_020_Skins.html', 'how a skin’s stored in the file')}, step by step.`)}

<h3>10. Saying it out loud</h3>
${ask('How does skeletal animation work?', 'A skeleton’s a tree of joints, and each pose stores each joint relative to its parent. From the root outward I get where each joint is now. Each vertex was bound in one pose, so I take it into the joint’s space with the inverse bind matrix and out again with the present one. With several joints the results are blended by weights that add up to one. Clips are keyframes for the joints, sampled and blended.', 'Why do elbows collapse, and what can one do?')}
${ask('The feet of your character slide. Why?', 'The clip was made for another speed than the one the game moves him with. I measure how far the foot travels in a cycle and play the clip at the speed that fits, or let the movement come out of the animation. If it only happens when changing from walking to running, the clips aren’t in phase. For slopes and exact contact I’d pin the foot with inverse kinematics.', 'He turns while walking, and the feet slide anyway.')}
${ask('How do you test skinning code?', 'First in the bind pose: no vertex may move. Then one joint with one vertex that I can work out by hand. The weights of each vertex have to add up to one. Turning the root turns everything. Then extreme poses, looked at from two sides, as pictures that I compare after each change. And I load a model from somewhere else, to see that it isn’t only my own mistakes that agree.', 'The bind pose is fine, and everything else is wrong. What do you suspect?')}`,
project: { name: 'the lamplighter', goal: 'A figure of your own that stands, walks and lights a lamp, in your engine.', stages: [
 ['G4-1', 'ask five people', '<p>Three of them, all black. Show them to five people, and ask what sort of person each of them is. Don’t help. And then take the one about whom they agree.</p>', ['I have the answers of five people.']],
 ['G4-2', 'five bad poses', '<p>Before you animate anything: five poses, as extreme as you can think of. Sitting down with crossed legs. Reaching up. Take pictures from the front and from the side, and repair the weights until you can look at all of them.</p>', ['In the bind pose, not one point moves, in my own program.', 'The five poses are in the repository.']],
 ['G4-4', 'he walks', '<p>He stands, he walks, he lights the lamp. In your engine. And when he goes from the one to the other, look at his feet. Then look again.</p>', ['His feet don’t slide.', 'There isn’t any jerk between standing and walking.']],
 ['G4-5', 'twenty seconds', '<p>A little film, without words. Who’s this man? Show it to somebody who doesn’t know anything about him, and ask. And then don’t say, “well, actually …”.</p>', ['The film’s in my portfolio.', 'What he said is close to what I’d meant.']]] },
tasks: {
'G4-1': { title: 'Ten in ten minutes', task: 'Three people, and only as black shapes. If you can tell them apart like that, they’re good. Then you model one of them, so that he can bend.</p><p>Draw ten little shapes in ten minutes. No details. Show each of them to somebody for one second. Which ones does he remember?',
  hints: ['Case 30 of your renderer’s about what an outline needs, so that one can read it.', 'How many rings does a joint need, so that the outside can stretch?'],
  done: ['I have the three outlines, large, and 64 dots tall.', 'I have a picture of the mesh at the elbow, the knee and the shoulder.', 'Somebody else can say who’s who, at 64 dots.'] },
'G4-2': { title: 'Bones', task: 'He gets bones. And each point of his skin learns which of them it belongs to, and how much.</p><p>Only one arm, with two bones. Bend it by 90 degrees, and look at the inside of the elbow. Whatever you have to repair there, you’ll need everywhere.',
  hints: ['When you’ve done one side, copy the weights to the other.'],
  done: ['I have the five poses, before and after.', 'I know how many bones at most have a say in one point, and how many my engine allows.', 'I can explain one place that gets thin when it’s twisted.'] },
'G4-3': { title: 'Three movements', task: 'He stands, he walks, and he does something. And one should see who he is, even when he’s only standing there.</p><p>Film yourself walking, from the side. Then pick out four pictures: the foot touches down, the lowest point, the legs pass each other, the highest point. Set those four, and nothing in between. It’ll already walk.',
  hints: ['The big poses first. Then what’s between them. And the curves come at the very end.'],
  done: ['All of them repeat without a jump.', 'I know how fast the walk is, and nothing slides at that speed.', 'For what he does, I can say where he gets ready, where he does it, and what comes after.'] },
'G4-4': { title: 'Into the engine', task: 'Bring him into your engine. If he goes slowly he walks slowly, and his feet stay where they are.</p><p>Measure how far he gets in one round of the walk. 1.4 meters, say. Then how fast he’s going tells you how fast the clip has to run.',
  hints: ['Compare the names, the lengths and the number of pictures per second with what’s in Blender.', 'What happens if you blend walking and standing, half and half, and don’t look at the phase?'],
  done: ['I recorded him walking, stopping, and doing what he does.', 'I have a list of everything that was wrong after the export, and how I repaired it.'] },
'G4-5': { title: 'Three shots', task: 'In three shots, tell us who he is. Not a word.</p><p>Write one sentence about him. “He’s pretending that he isn’t afraid.” And then ask of each shot: does one see <i>that</i>?',
  hints: ['Three little drawings first.'],
  done: ['For each of the three, I wrote down where the camera is, and why there.', 'I wrote down what somebody said who didn’t know him.'] }
}
});
}

{
const o = OLD('G5');
BOOK('G5', {
why: `Your game crashed, and it had been running for forty minutes. Why? If you could only play those forty minutes again, exactly the same, every step and every stroke of luck. You can. If your world has <i>one</i> property, and it’s this: the same beginning and the same commands always give the same end. And once you have that, you get so much for nothing. Saved games. Replays. Two people who play together. So you’ll build a world like that, with a tide in it, and lamps, and a few people walking, and it runs for ever, and every minute of it can be played again. The idea with the log’s from the module about queues, and the one about equal steps from an article by Glenn Fiedler.`,
order: '1 2 3 G5-1 4 5 G5-2 6 G5-3 7 8 G5-4 9 G5-5 10 v',
lesson: `
<h3>1. Only one may touch it</h3>
<p>Cut your game into three. There’s the world, and that’s only data. There’s <i>one</i> function that may change it. And there’s the picture, and that may only look.</p>
<pre>step(world, commands) → new world</pre>
<p>Keys, the network, a button on the page, none of them changes anything. They only make <i>commands</i>, and somebody looks at those before anything happens:</p>
${o.pre[0]}
<p>His street has ten places, and he’s standing on the last one. He’d like to go one further, and nobody lets him. And then look at the last line. Play it twice, and it’s the same, down to the last letter. So whoever has the first world and the list of commands can make every world that ever came after.</p>

<h3>2. Leaks</h3>
<p>So <code>step</code> may depend on those two things and on nothing else. It sounds easy. And then there are the leaks, and each of them has cost somebody a week.</p>
<p>The clock. It’s later each time that you look. Count steps. Chance. Somebody writes <code>Math.random()</code>, and it’s over. The order of things in a table. You’ve seen that it can be a different one each time. And decimal numbers, because on another machine the last digit may be different, and then it’s different in a minute, and in ten minutes nothing’s the same. If two computers have to agree, take whole numbers.</p>
<p>Put one of those in on purpose, and watch. It’s better to have met them.</p>

<h3>3. Chance that isn’t</h3>
<p>But you <i>need</i> chance. Somebody has to turn left now and then. So you take a formula that makes numbers that look wild. This one’s from George Marsaglia, and it’s three lines long:</p>
${o.pre[1]}
<p>The same start, and the same numbers. And its whole memory’s one number, and that’s part of the world. So if you save the world, you’ve saved all the luck that’s still to come. I like that sentence.</p>
<p>You can undo each of those three lines. So no two states can lead to the same next one, and it all goes around in one huge circle, more than four billion steps long. Only zero stays zero, for ever. Never start with that. And never use it for a secret. If somebody’s seen one of the numbers, he knows the next one.</p>

<h3>4. Thirty pictures, or a hundred and forty-four</h3>
<p>Now it has to run. The world goes in steps of a sixtieth of a second. But the pictures don’t care. One takes 10 milliseconds, and the next one takes 30. So put the time that’s gone by into a jar. And each time that there’s enough in the jar for a step, take it out and do one.</p>
${o.pre[2]}
<p>Sometimes it’s no step at all, and sometimes it’s two. And what’s left in the jar stays for the next time. You can use it, too: if it’s 40 percent of a step, draw everybody 40 percent of the way between the last place and the new one. Then it’s smooth.</p>

<h3>5. The spiral of death</h3>
<p>Why does it stop at five? Look at the picture that took half a second. Thirty steps are due.</p>
<p>Say that a step takes longer than a sixtieth. So while you’re catching up, more steps are due. And for those you need even longer. And then even more are due. You’ll never get there, and the page is dead. That’s really what it’s called.</p>
<p>With a limit, the game gets a bit slower for a moment. And nobody dies.</p>

<h3>6. No, and here’s why</h3>
<p>The commands come from people, and people want strange things. “Put lamp 7 at (2, 3).” There’s one there already. So before <i>anything’s</i> changed, look at all of it. And if it isn’t all right, say why, and give back the old world, and not one hair on it has moved.</p>
<p>And never change the old one. Make a new one. You know that from React and you know it from money. Here you get something extra for it. You still have yesterday’s world. So somebody presses “undo”, and you just hand it to him.</p>

<h3>7. Where did it go wrong?</h3>
<p>Two machines are playing the same game. Do they still agree? You don’t compare the whole world. You take a fingerprint of it, after each step:</p>
${o.pre[3]}
<p>Machine B had used up one random number, for a few sparks. It was only for show! And the fingerprints were different in that very step. But on the screen you couldn’t see anything until hundreds of steps later, when somebody went to a different place. If you’d only looked at the screen, you’d have searched in the wrong place, for days.</p>
<p>So sparks get a die of their own, and it isn’t part of the world.</p>

<h3>8. From the beginning, or from the middle</h3>
<p>And saving? You can keep all the commands since the beginning of time. After a year it’ll take a while to load. So now and then you save the world itself, and from there on only the commands. It’s a snapshot. You’ve done that with the bank.</p>
<p>And there’s one test that tells you if you’ve forgotten anything. Play from the beginning to the end. And then play from the middle to the end. Is it the same fingerprint? If not, something’s missing in your snapshot, and I’ll tell you what it is. It’s the die.</p>
${box('<code>JSON.stringify</code> writes the fields in the order in which they were made. Why’s that dangerous here?', 'Two worlds can be exactly the same and have different fingerprints, because in one of them somebody added a field later. Sort the names first.')}

<h3>9. “My replay doesn’t work any more”</h3>
<p>You’ve brought out version 1.1. You’ve only made the jump a tiny bit higher. And somebody writes to you: his replay from last week, the one where he wins, it’s broken. In the middle of it he runs into a wall, and keeps on running.</p>
<p>Of course. All that his replay has in it is a list of keys. And with your new jump, the same keys lead somewhere else. So write the version into it. And either you keep the old rules around, or you tell him nicely that it’s a replay for 1.0. Every big game that has replays has had this.</p>
${more(`${a('https://gafferongames.com/post/fix_your_timestep/', 'Fix Your Timestep!')} by Glenn Fiedler, and ${a('https://en.wikipedia.org/wiki/Xorshift', 'xorshift')}.`)}

<h3>10. Saying it out loud</h3>
${ask('How do you make a game reproducible?', 'All of the state’s in one place, and a single step function changes it, from nothing but the state and the commands. No clock, no global randomness, the generator’s state belongs to the world, collections are walked in a fixed order, and where machines have to agree exactly I use integers. Then the first state and a command log are a replay. I check with a hash per step, and the first step that differs leads me to the cause.', 'Somebody adds particles. What do you tell him?')}
${ask('Why a fixed time step?', 'So that the game behaves the same at any frame rate. With a variable step, integration errors differ, so people jump higher on a fast machine, or fall through floors on a slow one. I collect real time and take out fixed steps, with a limit so that it can’t spiral, and blend between the last two states for drawing. It’s also what makes replays possible.', 'What does the player see when the limit’s reached?')}
${ask('How would you store a world that runs for weeks?', 'As a log of commands plus a snapshot every so often. To load I take the newest snapshot and replay from there, and older logs can go, if nobody wants to rewind that far. I test that replaying from the start and from a snapshot end with the same hash. Everything carries a version, and for an old version there’s a conversion for snapshots, since old logs only fit old rules.', 'How often do you take a snapshot?')}`,
project: { name: 'tideworld', goal: 'A small world that runs for ever, and of which every minute can be played again exactly.', stages: [
 ['G5-1', 'nothing but numbers', '<p>A tide that comes and goes. A few lamps. A few people walking, and now and then one of them changes his mind. Only data, and only whole numbers, and one function. No picture.</p><p>Let it run for 100,000 steps, and print the fingerprint. Then do that on your phone.</p>', ['It’s the same fingerprint on my computer and on my phone.']],
 ['G5-3', 'somebody may take part', '<p>Now one can light a lamp, or stop somebody. Each command’s looked at. And then it goes into a log, with the number of the step.</p>', ['If a command’s refused, it says why, and nothing’s changed.', 'The steps are always the same length, whatever the pictures do.']],
 ['G5-4', 'a leak', '<p>Play the log from the beginning. And then from a snapshot in the middle. And then put a leak in, on purpose, somewhere deep down. And find it, only from the fingerprints. You know how to look for something in a long list.</p>', ['Both ways end with the same fingerprint.', 'I found my leak with fewer than 20 comparisons.']],
 ['G5-5', 'the last minute', '<p>Put it on your page. The picture in your style, and the same world in words, for somebody who can’t see it. And a button: “Play the last minute again”.</p>', ['The button works.', 'I explained out loud what breaks it, with my own leak.']]] },
tasks: {
'G5-1': { title: 'By hand', task: 'Chance that one can have again. The same start gives the same “random” numbers, on every computer. Without that there aren’t any replays, and no fair tests.</p><p>Start with 1, and do the three steps on paper. The first, at least: <code>1 ^ (1 &lt;&lt; 13)</code> is 8193. And then compare with your function.',
  hints: ['After each shift, <code>&gt;&gt;&gt; 0</code> makes it positive again.', 'There’s one number that never changes. You can’t start with that one.'],
  done: ['All checks pass.', 'I did two rounds from 1 by hand, in binary.', 'On my own page, everything that’s random comes from a die that’s part of the world.'] },
'G5-2': { title: 'The jar', task: 'One computer draws 30 pictures a second and another one draws 144. The game has to run equally fast on both. So cut the time into equal steps, and draw in between.</p><p>A step’s 10 milliseconds, and a picture took 25. So that’s two steps, and 5 stay in the jar. Do that for 25, 25 and 25.',
  hints: ['Why’s there a largest number of steps for one picture?', 'What’s left, divided by the length of a step. What does that tell whoever’s drawing?'],
  done: ['All checks pass.', 'By hand: pictures of 10, 25, 5 and 40 ms, with steps of 16.', 'My own page runs on it, and if I change the size of the window, the world doesn’t notice.'] },
'G5-3': { title: 'Lamp 7', task: 'People send commands. “Put lamp 7 at (2, 3).” You do it, or you say exactly why not. And the old world stays as it is, always.</p><p>Put a lamp down, and then look at the old world. Has it really not changed? And then put a second one in the same place.',
  hints: ['Copy what’s on the way to the change, and share all the rest.', 'Look at everything before you change anything.'],
  done: ['All checks pass.', 'The panel on my page sends these commands, and shows the reason right beside the button.', 'I know why “undo” is suddenly so easy.'] },
'G5-4': { title: 'Once more, exactly', task: 'Store only the commands, and play a whole game again. And a fingerprint at the end tells you whether it’s really the same.</p><p>Ten commands, twice, and the same fingerprint. And then swap two of the names in an object. Does the fingerprint change? It mustn’t. That’s what <code>canonical</code> is for.',
  hints: ['Sort the names, on every level. But leave lists in their order.', 'FNV-1a starts with 0x811c9dc5. XOR, and then multiply by 16777619, with <code>Math.imul</code>.'],
  done: ['All checks pass.', 'My page stores the first world and the commands, and after loading it shows the same fingerprint on my phone and on my computer.'] },
'G5-5': { title: 'All of it', task: 'Put it together on your own page. The world runs in equal steps, it obeys commands, your renderer draws it, and one can also read it as text.</p><p>One lamp, and one button that switches it. And the button only sends a command. If it works like that, you can add everything else.',
  hints: ['Whoever’s drawing reads the world. He never reads the panel.'],
  done: ['I recorded it: three lamps, load the page again, the same three lamps, and the same fingerprint at step 400 on two devices.', 'The text has every lamp in it and every command, and I tried it with the screen reader on my phone.'] }
}
});
}
}
