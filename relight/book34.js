// J3, J4, Z2 and D0 as books (CP-0058). See book1.js.
{
const { run, runjs, more, a, ask, OLD, box, c, tab } = window.BOOKKIT;
{
const o = OLD('J3');
BOOK('J3', {
why: `Part of your Roblox game runs on somebody else’s phone. He can open it up and change it, and there’s nothing that you can do about that. Most people won’t. But one’s enough, and he’ll tell his friends. Roblox says so quite openly in its own documentation: if a player can make something happen on the server, somebody’s going to abuse it. So who do you believe, and what? It’s the same question that every website has, and every bank, and there’s no nicer place to practice it, because here you can be the cheater yourself. In your own game. You’ll make a small one, for four people, with coins in it, and then you’ll try to steal them. It’s from Roblox’s pages about security and about storing data.`,
order: '1 2 3 4 J3-1 5 6 J3-2 7 J3-3 8 9 J3-4 10 11 v',
lesson: `
<h3>1. One box for everything</h3>
<p>You’ll be writing in Luau. It’s a small language, and it’s related to Lua, and you’ll be reading it within an hour. There’s only one box to put things into, and it’s called a table. It’s a list, and it’s a dictionary, and it’s an object, all in one. And two names can mean the same table. You’ve known that since the clumsy programs.</p>
${o.pre[0]}
<p>If you write <code>--!strict</code> at the top, somebody reads along while you’re typing, and complains about the types. When it’s running, he’s gone. It’s like TypeScript.</p>
<p>And put your rules into a file like this one, a ModuleScript. Then the server can use them, and the player’s side can, and so can your tests.</p>

<h3>2. Two kinds of scripts</h3>
<p>Some of your scripts run on Roblox’s computers, and the others run on his. They talk to each other through things that are called remotes. And he can use any of those, whenever he likes, with whatever he likes in it. A thousand times a second. He doesn’t need your button for that.</p>
<p>So what does the server have to ask, before it does anything? Four things, and in this order. Is that even a number? Is it a sensible number? May he do that, is he alive, is he close enough, is it his turn? And how often’s he been here in the last second?</p>

<h3>3. Not a number</h3>
<p>And in the second one there’s a trap, and it’s a lovely one. There’s a number that isn’t a number, and it’s called NaN. You get it if you divide 0 by 0. And if you compare it with anything, whatever it is, the answer’s always “no”.</p>
${o.pre[1]}
<p>“Is he farther away than ten?” No. “Well, then he may.” HIT! And the other one asks, “Is he within ten?” No. “Then he may not.”</p>
<p>The two look exactly the same, and you’d have read over it. So write it the second way, always. Don’t look for a reason to say no. Look for a reason to say yes, and if there isn’t one, it’s a no.</p>

<h3>4. So why’s he telling you?</h3>
<p>But hold on. Why’s he sending you the distance at all? You know where he’s standing. You know where the other one’s standing. Work it out yourself!</p>
<p>It’s nearly always like that. He may only tell you what he <i>wants</i>. “I’m striking at number 17.” And never what’s come of it. “I’ve hit number 17, and it was 40 points.”</p>
<p>And be a little generous with him. He saw the other one in a place where he’d been a fifth of a second ago, maybe. If somebody runs 16 studs in a second, that’s 3.2 studs. Allow him that, and nothing more. Or the honest ones will be angry with you, and there are more of those.</p>
${box('Somebody picks up a coin. His side sends the coin, and the server adds <code>coin.Value</code>. What does the cheater send?', 'A table that he’s made himself, { Value = 1000000 }. So let him send a number only, look for that coin in your own list, and take the value from there. And it’s even better without a remote: the server notices by itself when somebody touches a coin.')}

<h3>5. Winding up</h3>
<p>Now they’re fighting. And you know that from the traffic light. He’s standing there, he’s winding up, he’s striking, he’s getting his balance back, and now and then he’s stunned. Each of those takes its time, and then there’s the next.</p>
${o.pre[2]}
<p>If you press every 700 milliseconds, you get 9. If you press every 100, it’s 10. And if you go at it like a madman, every 10 milliseconds, it’s 10 as well. There’s no check in there that says “not so fast!”. It’s only that there’s no arrow from “winding up” to “winding up”.</p>
<p>It’s the best kind of protection. You didn’t forbid it. It just isn’t there.</p>

<h3>6. It has to feel quick</h3>
<p>That table’s on the server, and the server’s a long way away. So if he waited for it, he’d press, and for a tenth of a second nothing would happen. So his side starts the movement right away. “I’m sure it’ll be fine.” And if the server says no, it stops.</p>
<p>Now and then it looks a bit odd. His arm goes up, and comes down again, and nothing’s happened. But it hardly ever does, because the honest ones are hardly ever told no. And the cheaters can look as odd as they like.</p>

<h3>7. Somebody’s gone</h3>
<p>Four people are playing. And then one of them’s in a tunnel, or his mother’s calling him. He’s gone, in the middle of a fight. What happens?</p>
<p>Think about it <i>now</i>, and write it down. Does he lose? Does the other one win? Does his figure just stand there, and can somebody hit it? And what about his coins? There isn’t one right answer. But if you don’t decide it, then your code’s going to decide it, and it isn’t very tactful.</p>
<p>And then pull the plug on one of them. You can try that out with several players, right there in Studio.</p>

<h3>8. A hundred and ten</h3>
<p>And now the coins have to be there tomorrow. Roblox keeps them for you, each under a key. So you read the old number, 100, and you add 10, and you write 110. And on another server, at the same moment, somebody’s done the very same thing. And there’s 110, and there should be 120. You’ve met that before. It was money then, too.</p>
${o.pre[3]}
<p>So this time you hand over a <i>function</i>. “Take whatever’s there, and do this to it.” And if somebody’s been quicker, it’s simply called again, with the new number. And that means that nothing else may happen in there. If you give him a sword in the middle of it, he may get two.</p>

<h3>9. He changed servers</h3>
<p>And there’s a quieter one. He leaves server A, and a second later he’s on server B. B loads his coins. And A hasn’t saved them yet! Now A saves. And later on B saves, on top of it. And what he’d earned on A is gone. He’ll write to you, and you won’t believe him.</p>
<p>So whoever loads him writes his own name on it, and in that same function. “This one’s with me.” And the other one has to wait until it’s let go. Or until some time’s gone by, because server A may have crashed, and then nobody would ever let go of it.</p>
<p>And when a server’s shut down, you only get a little time to save everybody. So save them all at the same time. If you do it one after the other, the last ones in the line lose their evening.</p>
${more(`${a('https://create.roblox.com/docs/scripting/security/security-tactics', 'Roblox about security')}, and ${a('https://create.roblox.com/docs/cloud-services/data-stores', 'about storing data')}.`)}

<h3>10. Be the thief</h3>
<p>And now the nicest evening of this whole module. You’ve built it, and now you break in. In your own game, and nowhere else. Open the command bar, and send your remotes some nonsense. Text. That number that isn’t one. Minus five. A table. A million. The same thing, a thousand times.</p>
<p>Make a list, and write down what happened to each. Somebody at a job interview’s going to ask you whether you know anything about security. And you’ll say, “I once tried for a whole evening to rob myself.”</p>

<h3>11. Saying it out loud</h3>
${ask('How do you protect a game against cheaters?', 'I assume that the client’s in the hands of the cheater, so it may only send intentions. The server checks type, range, permission and frequency, refuses anything that isn’t proven to be fine, NaN included, and computes the result from its own state. I allow a small tolerance for latency. Everything refused is logged, since a pattern says more than one case. What I can’t prevent is somebody seeing what his client knows, so I don’t send him what he shouldn’t see.', 'An honest player with a bad connection keeps being refused. What do you do?')}
${ask('How do you save player data safely?', 'With an atomic update function and not with read and write, so that two servers can’t lose each other’s changes. The function has no side effects, because it may run more than once. A session lock with an expiry makes sure that only one server has the player. I save at intervals, when he leaves, and for all at once at shutdown, with retries. The data has a version, so that I can convert old saves.', 'Saving fails when he’s buying something. What do you show him?')}
${ask('How is this related to web security?', 'It’s the same boundary. A remote’s an endpoint, and the client’s a browser that anybody can replace with a script. Both need validation on the server, authorization for each object, rate limits and idempotent updates. “The price comes from the form” is the same mistake as “the coin’s value comes from the client”. The difference is the time pressure: a game has to react at once, so it predicts and corrects.', 'Which of those four have you seen missing on a real website?')}`,
project: { name: 'coin court', goal: 'A Roblox game for four, and you’ve tried to rob it yourself.', stages: [
 ['J3-1', 'twenty pieces of nonsense', '<p>Write what the server checks when somebody strikes. And then a list with twenty messages that no honest person would ever send. Every one of them has to be refused, and your server mustn’t stumble over any of them.</p>', ['The number that isn’t one, a table, and a thousand messages a second are all on my list.']],
 ['J3-3', 'four people', '<p>Three minutes. Everybody’s picking up coins, and you can push each other away. Try it with four, and then pull the plug on one of them.</p>', ['If somebody leaves, the others just go on.', 'A strike feels immediate, although the server decides.']],
 ['J3-4', 'tomorrow', '<p>Now the coins have to last. Change servers, quickly. Shut it down while four people are in it. And let the saving fail, on purpose.</p>', ['In all three cases, not one coin was lost, and none was there twice.']],
 ['l10', 'the break-in', '<p>Put the game out, and put the rules with their tests on GitHub. And the README has your list in it. What you tried, and what became of it.</p>', ['The list’s in the README.', 'I compared it with an online shop, out loud.']]] },
tasks: {
'J3-1': { title: 'He says he’s hit somebody', task: 'People who cheat send whatever they like. “I’ve hit him, from 500 meters away.” Your server believes nothing, and looks at everything itself.</p><p>Write two lists. What does the message <i>say</i>? And what does the server <i>know</i>? Only the second one counts. And then write the checks, in the order that it says above.',
  hints: ['Use the limiter that you built for the arcade.', 'For the distance, which position do you take? The one in the message, or the one that you know?'],
  done: ['All checks pass.', 'I have the same in Luau, with <code>--!strict</code>, on a RemoteEvent, and I tried it with forged messages from the command bar.', 'For each field of the message, I know what a cheater could put into it.'] },
'J3-2': { title: 'There’s no arrow', task: 'Somebody’s standing, striking, getting his balance back, or stunned. A table says what may come after what, and you test it in Luau.</p><p>Draw them, with the arrows. May one strike while one’s stunned? If there isn’t any arrow, the answer’s no, and you didn’t have to write anything for it.',
  hints: ['How long each of them takes belongs in the table, and not in the code.', 'You’ve built the same thing in JavaScript, for the game with the lamps.'],
  done: ['I have the table with all five of them in a ModuleScript, and tests for what’s allowed and for what isn’t.', 'I have two people of my own, who look different and move differently, and one can swap them without losing anything.'] },
'J3-3': { title: 'Pull the plug', task: 'Try your game with several people, and pull the plug on one of them in the middle of a fight.</p><p>Write down beforehand what ought to happen. Who wins? What does the other one see? What’s saved? And then look at what does happen.',
  hints: ['Studio can start a server with several players, on your own computer.', 'What should the other one see when he’s suddenly alone?'],
  done: ['I recorded it with several players.', 'I compared what somebody had before he left with what he had when he came back.', 'I have lines from the server’s log, with messages that were refused.'] },
'J3-4': { title: 'Tomorrow it’s still there', task: 'What they’ve earned is saved, even if the server’s being shut down at that moment, or if the store says “not now”.</p><p>Two servers save the same player at the same time. With reading, adding and writing, one of them’s lost. Write that down, line by line, who does what. And then look at <code>UpdateAsync</code>.', teach: `
<p>Use <code>UpdateAsync</code>. Put a version number into the data. If it fails, try again, and wait a bit longer each time. And in <code>BindToClose</code>, save everybody at once. Work in a private place while you’re testing.</p>`,
  hints: ['One <code>task.spawn</code> for each of them, and then wait for all. Why not one after the other?'],
  done: ['I loaded old data of version 1, and it came out as version 2.', 'I shut it down while people were playing, and everybody’s things are there.', 'I gave somebody the same thing twice, and he has it once.'] }
}
});
}

{
const o = OLD('J4');
BOOK('J4', {
why: `You press a key and you run, right away. But the game isn’t really happening on your computer. It’s on a server, and that’s fifty milliseconds away, and it takes another fifty until it’s answered. So how come you’re running already? Somebody’s cheating, and it’s your own computer, and it’s doing it for your sake. In this module you build that trick, and a second one, for everybody else on the screen. And then there’s the sword that the dragon leaves behind, and nobody gets that twice, and if it says “1 percent”, it <i>is</i> one percent. You’ll prove it. The tricks with the time come from articles by Valve and by Gabriel Gambetta.`,
order: '1 2 3 J4-1 4 J4-2 5 6 J4-3 7 J4-4 8 9 J4-5 10 11 v',
lesson: `
<h3>1. Through honey</h3>
<p>You only send what you’ve pressed, and a number. “17: to the right.” The server works out the whole game, and twenty times a second it tells everybody where everything is. And if somebody sends “I’ve hit him for 9,000”? Nothing. There isn’t any message like that.</p>
<p>It’s safe. And it’s horrible. You press, and for a tenth of a second nothing happens. And then you’re moving, and you let go, and you’re still moving. It’s like walking through honey. Try it in your own little game, put in 100 milliseconds. You won’t stand it for a minute.</p>

<h3>2. Don’t wait</h3>
<p>So your computer doesn’t wait. It says, “the server will agree, it nearly always does”, and it moves you right away. And it remembers each key that it hasn’t heard back about.</p>
<p>And then a message comes. “After your key number 2, you were at 1.” Well, that’s old. You’ve pressed two more since then. What do you do with that? If you believe it, you jump back. If you don’t, what’s the server for?</p>
<p>Here’s what you do. Cross out all the keys up to number 2, that’s settled. Go to where the server says that you were. And then press all the other keys again. All of them, at once, before anybody’s seen anything.</p>

<h3>3. Somebody stood in the way</h3>
${o.pre[0]}
<p>Look at the fourth line. The server says 1, and you go back to 1, and press 2 and 3 again, and you’re at 3. And you’d been at 3! Nobody’s noticed a thing. That’s how it is nearly all the time.</p>
<p>But at key 2 somebody was standing in the way, and only the server knew. So two lines later you were at 4, and you’re at 3 now. There’s a little jump. Spread it over a few pictures, and it looks as if he’d stumbled.</p>
<p>And all of that only works if the server and you have exactly the same <code>step</code>, with steps of the same length. So that’s why the world with the tide came first.</p>
${box('What would one see if one left out pressing the keys again?', 'With each message you’d jump back to where you were a tenth of a second ago, and then forward again. He’d be trembling.')}

<h3>4. Everybody else is in the past</h3>
<p>And the others? You don’t know what <i>they’re</i> pressing. You only get told where they are, twenty times a second, and not very regularly, and now and then one of the messages is lost. If you put them there, each time, they hop like frogs.</p>
<p>So do something strange. Draw them <i>late</i>. A tenth of a second, on purpose. Then you nearly always know where he was before, and where he was after, and you can let him glide from the one to the other:</p>
${o.pre[1]}
<p>The message at 150 is missing. On the left you can see where he stands still and then jumps. And on the right, nothing. He just walks.</p>

<h3>5. He was behind the wall already</h3>
<p>Think about what that means. You’re in the present, and everybody that you’re looking at is in the past. So you aim at somebody, and you’re very good, and you shoot, and he isn’t there any more. He hasn’t been there for a while.</p>
<p>That isn’t fair. So the server goes back in its memory. “What did you see, at that moment?” And it tries your shot <i>there</i>. Hit!</p>
<p>And now ask the other one. He’d run around the corner. He was safe, behind a wall. And he’s dead. “That’s impossible! I was behind the wall!” And he’s right, too. There’s no way that’s fair to both of them. So you have to decide, and most shooting games are on the side of the one who’s shooting.</p>

<h3>6. The dragon’s sword</h3>
<p>The dragon’s dead, and there’s a sword. Two servers report it at the same time. Or one of them reports it, and crashes, and wakes up, and reports it once more. And somebody’s got two swords, and sells one of them, and the whole village talks about it.</p>
<p>You know how this goes. A gift needs a name, and the name’s made of facts. This player, dragon number 88, first place. And the database takes each name only once, in the same transaction in which he gets the sword. The second one bounces off. And then you don’t say “error”. You say, “that’s all right, he’s got it already”.</p>

<h3>7. One in a hundred</h3>
<p>“Legendary, 1 percent.” Is that true? You’ve written it there. Now somebody’s opened 300 boxes, and he hasn’t got one, and he says that you’re a crook. Are you? Have you ever looked?</p>
<p>So draw a lot of them, and count. It’ll never be exactly right. But how far off may it be? There’s a number for that. For each kind, take what you’ve counted, minus what you’d expected, squared, and divide that by what you’d expected. And add it all up. It’s called chi-squared:</p>
${o.pre[2]}
<p>With three kinds, it should stay below 5.99. And look at the first two lines. With a hundred draws, you can’t tell the honest one and the dishonest one apart. It takes thousands. So the man with the 300 boxes doesn’t know anything yet, and neither do you.</p>
<p>And even an honest one goes over the limit once in twenty times. That’s just luck. So before you accuse anybody, do it again, with another seed.</p>

<h3>8. A thousand people on one square</h3>
<p>It works, and there are four of you. And then you think, why not a thousand?</p>
${o.pre[3]}
<p>Everybody has to hear about everybody. So with ten times as many people it isn’t ten times as much, it’s a hundred times. 600 megabytes a second, and that’s only where they’re standing.</p>
<p>So you’d only tell each of them about those who are <i>near</i> him. And then you’d cut the world into pieces, with a server for each, and then somebody walks across the border in the middle of a fight. Each of those is a project of its own, and people get paid very well for it. Start with four.</p>

<h3>9. Be quiet</h3>
<p>And now other people are going to play it. Before they do, write down what you believe about them. But write it so that it can turn out to be <i>wrong</i>. “They’ll like it” can’t be wrong. “At least three out of five will find the door without my help.” That can.</p>
<p>And then you sit next to them, and you’re quiet. He’s looking straight at the door. He’s walking past it. You’ve got your hand over your mouth. Don’t say it. If you have to explain something, that’s a result, and you write it down.</p>
<p>And afterwards you change <i>one</i> thing. And then you go and find five others. Those first five know now where the door is.</p>

<h3>10. Two sliders</h3>
<p>The nicest thing that you can show somebody is a page with two players on it, side by side, and a few sliders. Here’s how far away the server is. Here’s how many messages get lost. And a switch for each of the tricks.</p>
<p>He pulls it to 200 milliseconds, and turns everything off, and tries to walk. “Oh, that’s awful.” And then you turn on the one. And then the other. You won’t have to explain anything about networks. He’s <i>felt</i> it.</p>
${more(`${a('https://www.gabrielgambetta.com/client-server-game-architecture.html', 'Gabriel Gambetta’s series')}, which has such a page in it, and ${a('https://developer.valvesoftware.com/wiki/Source_Multiplayer_Networking', 'Valve about its network code')}.`)}

<h3>11. Saying it out loud</h3>
${ask('How do you make an online game feel immediate?', 'The server’s authoritative, and clients send numbered inputs. My own character’s predicted: I apply the input at once and keep it until it’s confirmed. When a snapshot comes, I take the server’s position and replay the unconfirmed inputs, which only shows if we disagreed. Others I draw about 100 ms in the past, between two snapshots. For shots the server rewinds to what the shooter saw. What it costs is that somebody can be hit behind a wall.', 'How large does that delay have to be with 5 percent loss?')}
${ask('How do you prevent a reward from being given twice?', 'Each reward gets a key made from facts, like player, fight and place, and the table has a unique rule on it. The insert and the item go into one transaction. A second attempt violates the rule, and I treat that as “already done” and not as an error. Then it doesn’t matter whether two servers report it or one repeats it after a crash. I test it with many reports at the same time.', 'The item’s in another database. And now?')}
${ask('How does the design change from 4 to 1,000 players?', 'The traffic grows with the square if everybody hears about everybody. So each client only gets what’s near him, far things less often, and only what’s changed. One process can’t simulate it all, so the world’s divided among servers, and then I need a handover at the borders, and a service that knows who’s where. And a failure now hits many people, so state has to be saved more often. I’d measure with simulated players long before.', 'All thousand want to stand on the same square.')}`,
project: { name: 'lagroom', goal: 'A small game for four people over a bad network that you’ve made up, and it still feels immediate.', stages: [
 ['l2', 'three in one page', '<p>One page in the browser, and three squares in it. The server, and two players. Between them there’s a network that you’re only pretending, with a slider for how slow it is and one for how much gets lost. And first without any tricks at all.</p>', ['I felt how awful 200 ms are.', 'They only send keys.']],
 ['J4-2', 'the two tricks', '<p>Now both of them, and a switch for each. And draw a shadow where the server thinks that somebody is. It’s a strange feeling to run ahead of your own shadow.</p>', ['With 200 ms, I still move right away.', 'If one in ten messages is lost, the others still walk smoothly.']],
 ['J4-4', 'what’s in the box', '<p>Whoever’s found ten lamps gets something, and it says on it how likely that is. The server counts, and each gift has a name. And you’ve tested what it says on the box.</p>', ['If it’s reported twice, it’s given once.', 'The test of the odds is in the repository, with several seeds.']],
 ['J4-5', 'five people', '<p>Put the page out, with all of its switches. And then go and find people, and be quiet.</p>', ['It runs on a phone.', 'I wrote down what three people really did, and not what I’d expected.']]] },
tasks: {
'J4-1': { title: 'Two and three again', task: 'You press a key and your figure moves at once, although the server only answers 100 milliseconds later. If it says something else, you put it right, and hardly anybody sees it.</p><p>Three keys, one step each. And then the server says, “You’re at 1, and I know about number 1.” Which ones do you press again? 2 and 3. So you’re at 3, where you were. Nobody’s noticed.',
  hints: ['Keep the ones that the server hasn’t confirmed. When it tells you something, begin there, and do those again.', 'You and the server have to use the same <code>move</code>. What happens if you don’t?'],
  done: ['All checks pass.', 'I recorded my terminal game with a delay of 150 ms, with the trick and without.', 'I worked out how many keys are waiting for an answer, on average, at 60 a second and 150 ms.'] },
'J4-2': { title: 'A little late', task: 'You hear where the others are, and it’s irregular. So show them a little late, on purpose, and then you can draw a smooth line between two places that you know.</p><p>At time 0 he’s at 0, and at time 100 he’s at 10. You’re showing everything 100 late. So what do you show at time 150? You show time 50, and there he was at 5.',
  hints: ['Keep them sorted by the server’s time. Which two are on either side of the moment that you’re showing?', 'And what do you show if nothing newer’s come?'],
  done: ['All checks pass.', 'I know why one shows the past, and how far back it has to be if 20 come in a second and 1 in 20 is lost.', 'I know what the server has to work out when somebody aims at what he sees.'] },
'J4-3': { title: 'Angrier and angrier', task: 'The weaker he gets, the angrier he is. And his treasure’s there only once for each player, whatever he tries.</p><p>There are three phases. One begins at 1, one at 0.6, and one at 0.3. Which one is he in at <i>exactly</i> 0.6? It says so in the contract above. And then give somebody the same reward twice.',
  hints: ['One hit takes him past two of those limits at once. Which phase is he in then?', 'What makes a reward <i>this</i> reward? The player, the fight, the thing?'],
  done: ['All checks pass.', 'I have the same as a table in SQL, with the rule that there’s only one.', 'I changed the test that I’d written for the bookings, and twelve reports at the same time leave one row.'] },
'J4-4': { title: 'Is it one in a hundred?', task: 'If it says “1 in 100”, it should be that. Draw things with the odds that you’ve published, and test whether it comes out right.</p><p>The weights are 3 and 1. In 400 draws you’d expect 300 and 100, and you’ve got 290 and 110. That’s 100/300 + 100/100, and that’s 1.33. Is that suspicious?',
  hints: ['Put all the weights behind each other on one line, and pick a place on it at random. Which piece is it in?', 'Chi-squared compares what you’ve counted with what you’d expected. How large may it get, just by luck?'],
  done: ['All checks pass.', 'I wrote a note for the players: how it works, how likely each thing is, and how I tested it.', 'I tried out how many draws it takes to notice that something’s 1 percent and not 2.'] },
'J4-5': { title: 'Your hand over your mouth', task: 'Write down what you believe about the people who’ll play it. Build the smallest thing that could prove you wrong. And then watch real people, and be quiet.</p><p>One sentence that can be wrong. “At least three out of five find the door without help.” And write down beforehand what you’ll change if they don’t.', teach: `
<p>“Players will change who they are at least twice in one go, because each time it opens up another way.” That can turn out to be wrong, and so it’s a good one. For each of them, write down what you’d have to see.</p>
<p>Let five people play, or as many as you can find, and only if they feel like it. Don’t explain anything. Write down how far they got, what went wrong, and where they didn’t know what to do. And then change one thing, and try again.</p>`,
  hints: ['If you have to explain something, write that down. It’s a result.'],
  done: ['I wrote my page of sentences before I built anything.', 'I have notes for each of the players.', 'I changed one thing, and know what I saw before it and after it.'] }
}
});
}

{
const o = OLD('Z2');
BOOK('Z2', {
why: `Nearly everything that’s running on your computer was written by people that you’ve never met. And you’re using it, every day, and you’ve never paid most of them anything. Are you even allowed to? And how does one say thank you? There’s a very good way. You repair something for them. It can be tiny. A sentence in the instructions that had you stuck for an hour. And it’s one of the best things that you can show an employer, because somebody who doesn’t know you has looked at your work and said, “yes, we’ll take that”. I’m not a lawyer, and this isn’t legal advice. It’s only what every programmer ought to know.`,
order: '1 2 3 Z2-1 4 Z2-2 5 6 Z2-3 7 Z2-4 8 9 Z2-5 10 11 v',
lesson: `
<h3>1. It’s lying there in the open</h3>
<p>You find some code on GitHub, and it does exactly what you need. Everybody can see it. May you take it?</p>
<p>Look for a file that’s called LICENSE. There isn’t one? Then no. It’s his. It’s been his since he typed the first line, and he didn’t have to register it anywhere. That you can <i>read</i> it doesn’t mean that you may take it. You can read a book in a shop, too.</p>
<p>And now look at your own. Is there one in there? If there isn’t, then nobody may use anything that you’ve made. You didn’t mean that, did you? For things that you want to show people, lots of them take MIT. It’s short. Read it once.</p>

<h3>2. What he’d like in return</h3>
<p>A license is a permission, and there are conditions:</p>
${o.tab[0]}
<p>With the first kind, leave his name on it, and do as you like. With the second, if you pass it on, you have to pass on <i>your</i> code as well, under the same conditions. Somebody thought that up so that what’s free stays free. It’s a clever idea, and if you’re selling an app, you should know about it before, and not after.</p>
<p>A lot depends on whether you’re passing it on. If there’s such a tool running on your own server, and nobody else gets it, then with the GPL there’s nothing that you have to do. With the AGPL there may be.</p>
${box('There are 20 useful lines in an answer on Stack Overflow. May you copy them?', 'They have a license, CC BY-SA, and it wants the name of whoever wrote them, and there are conditions for passing them on. For a few ordinary lines hardly anybody’s going to argue. But the clean way is to understand them, write your own, and put the link into a comment.')}

<h3>3. And, or</h3>
<p>And then it says on the package: <code>MIT OR Apache-2.0</code>. That’s friendly, you can choose. If it says <code>AND</code>, you’ve got to do both. And if both words are in there, then it’s like plus and times. The AND goes first.</p>
${o.pre[0]}
<p>Look at the third one. If you read it from left to right, you’d have said that it depends on Zlib. But it’s “MIT, <i>or</i> those other two”, and MIT’s fine, so you’re done. You’ve built that little reader yourself, for your own language. Two levels, and it’s the same again.</p>
<p>And remember that it’s only what the package <i>says</i>. There may be a file in there that came from somewhere else.</p>

<h3>4. Good morning, I’m new here</h3>
<p>Take something that you use every day. Download it. Not in order to change anything. Pretend that you’re starting there on Monday.</p>
<p>There’s usually a file, CONTRIBUTING, and it says how they’d like to have things. Read it. Then get <i>one</i> test to run. Just one. That may take an hour, and you’ll swear. But afterwards you’ve got everything set up, and you know where things are, and you know if they’re tidy people.</p>
<p>And if two of their tests fail before you’ve touched anything? Write that down. Otherwise you’ll be looking for your own mistake tomorrow, and it isn’t yours.</p>

<h3>5. It’s his evening</h3>
<p>You’ve found a bug! Somewhere there’s somebody who’s going to read about it. He’s had a long day, and he’s doing this for nothing. So what would you like him to have in his hand?</p>
<p>A few lines that he can run, and it breaks. Which version, and which system. What happened, word for word. And what you’d <i>expected</i>, and why. That’s the one that’s easiest to forget. “It doesn’t work” isn’t enough. “It says in the instructions that it should do this, here’s the sentence, and it does that.”</p>
<p>And it’s got something in it for you, too. You go looking for that sentence, and now and then it isn’t there. It says something else. And then it wasn’t a bug, and nobody’s had to be embarrassed.</p>

<h3>6. Is this one?</h3>
<p>So look at this. Two functions from the same drawer in Python, and they both take a <code>key</code>:</p>
${o.pre[1]}
<p>One of them’s happy, and the other one falls over. “bisect is broken!!!” Is it?</p>
<p>It’s in the instructions. The one uses the key on the new thing, and the other one doesn’t. They meant it like that. You may find it odd, I do. But it isn’t broken. So if you write to them, “could you put in an example that shows this? I’d expected …”, then somebody will probably say, “good idea”. And you’ve done something for everybody who’s going to trip over it after you.</p>
<p>And look through the old reports first, also the ones that are closed. And never send any real data from a customer. Make something up that breaks in the same way.</p>

<h3>7. In somebody else’s kitchen</h3>
<p>You’ve been invited, and you’re helping with the cooking. You don’t start by rearranging the cupboards.</p>
<p>It’s the same here. Change <i>one</i> thing. You see something ugly on the next line, and leave it alone. Write a test that fails without your change and passes with it. And do it in their style, even if yours is nicer. They’ve got to live with it for years, and you’re going home.</p>
<p>And if it’s anything larger than a repair, ask first. “Would you like to have this?” It’s the saddest thing. Somebody works on it for a week, and it’s really good, and nobody wanted it.</p>

<h3>8. Nobody’s answering</h3>
<p>You’ve sent it, and you’re proud of it, and nothing happens. A day, a week. They don’t dislike you. They’ve got jobs, and children. After two weeks or so, you can ask once, nicely.</p>
<p>And then there’s an answer. “Could you call this something else, and there’s a case missing.” And it stings a bit, doesn’t it? He’s right, though. Or he isn’t, and then you tell him why, and you don’t get louder. Thank him, either way. He’s just spent his evening on your code.</p>
<p>And it may be that they don’t want it. Then write down why. I’d still talk about it at an interview. How somebody tells that story says a lot about him.</p>

<h3>9. Whose was that?</h3>
<p>If you take something and its license says that you may, then his name comes along. In a comment, with the address, and exactly which version. And if you were only allowed to read it, then close it, and write your own, from what you’ve understood. And <i>still</i> say where you got the idea. It doesn’t cost anything. And everybody who reads your code later will trust the rest of it a little more.</p>
<p>And then turn that around. Somebody’s standing in front of <i>your</i> work. You’ve written there that it’s three times as fast. Can he try that? Without asking you? Put everything into one box. Which version, which settings, which data, and one command. And then go to another computer and do only what it says there. You’ll get stuck after about two minutes.</p>
${more(`${a('https://choosealicense.com/', 'Choose a license')}, by GitHub, ${a('https://opensource.guide/how-to-contribute/', 'how to contribute')}, and ${a('https://goodfirstissue.dev/', 'things to begin with')}, in lots of projects.`)}

<h3>10. Half a page</h3>
<p>And when it’s done, write half a page about it. What was broken, and how you noticed. What you tried first. What they said. What came of it. And the link, so that anybody can go and read the whole conversation.</p>
<p>It’s a strange thing, that link. Everything else in your portfolio is you, telling people how good you are. This is somebody else.</p>

<h3>11. Saying it out loud</h3>
${ask('Which licenses do you know, and what is the difference?', 'Permissive ones like MIT, BSD and Apache 2.0 mostly want the notice kept, and Apache adds a patent grant. Copyleft like the GPL wants the source of the whole program under the same license if I pass it on, and the AGPL also if people only use it over a network. Without a license I may not use it at all. In a project I let a tool list the licenses of all dependencies, and for anything unusual I ask somebody whose job that is.', 'A library changes its license in the next version. What do you do?')}
${ask('Tell me about a contribution to an open project.', 'Tell it in this order. What is the project, and what do you use it for? What did you run into? How did you make it small? What did you change, and which test shows it? What did they ask for, and what did you do about it? And how did it end, also if it was refused? Have the link ready. Two minutes.', 'What would you do differently the next time?')}
${ask('How do you write a good bug report?', 'So that somebody can see it in ten seconds: the smallest program that shows it, exact versions and the command, the actual output word for word, and what I expected, with the place in the documentation. Before that I look for old reports and try the newest version. No real customer data. And I say what I’ve already excluded, and keep it friendly.', 'You can’t make it small. What do you send?')}`,
project: { name: 'giving back', goal: 'A contribution to a project that isn’t yours, finished and sent.', stages: [
 ['Z2-1', 'your own house first', '<p>Let your program go through everything that one of your projects uses. And then give each of your repositories a license. And wherever there’s something in them that isn’t yours, write down whose it is.</p>', ['Every one of my public repositories has a license.', 'I know the license of each library that I use.']],
 ['Z2-3', 'what cost you an hour?', '<p>Take something that you really use. Get its tests to run. And then think back. What held you up? A sentence that wasn’t clear? An example that wasn’t there? A little bug?</p>', ['I can show somebody the problem in ten seconds.', 'I looked through the old reports.']],
 ['Z2-4', 'one thing', '<p>One change, one test, and the way that they like it. And then you wait, and when they say something, you answer.</p>', ['It’s been sent, and I answered everything that they said.', 'If it was refused, I understood why.']],
 ['l10', 'half a page', '<p>What it was, what you did, how it ended. And the link.</p>', ['It’s in my portfolio.', 'I told the story out loud in two minutes.']]] },
tasks: {
'Z2-1': { title: 'May I?', task: 'May you use this library in your product? Its license says “MIT OR GPL-3.0”. Write a program that understands sentences like that, and answers yes or no.</p><p><code>MIT OR GPL-3.0</code>, and only MIT’s allowed. Yes, because you can choose. With an AND it would be no. Write down both as tests. And then the ones with brackets.',
  hints: ['One function for each level. OR, then AND, then WITH, and then a name or a bracket.', 'In which of the two do you get to choose?'],
  done: ['All checks pass.', 'I let a tool such as pip-licenses, license-checker or cargo-deny loose on one of my projects. And I have each package whose license asks for something, and what that means for me.'] },
'Z2-2': { title: 'It’s Monday', task: 'Get to know a project that you use every day, as if you were starting there tomorrow. And then describe it for somebody who really is. Which version did you look at? What’s its license? How does one run a test? And take one of the tests, and explain it line by line.</p><p>Download it, and get one single test to run. That may take an hour. It’s the best hour that you can spend on somebody else’s project.', teach: `
<p>FastAPI, Pydantic, raylib and termbox2 are good ones, or anything else that you really use. Run the smallest part of its tests that makes sense.</p>`,
  hints: ['There’s usually a command for running just one file of tests.'],
  done: ['I have the command, what it printed, and how long it took.'] },
'Z2-3': { title: 'Forty lines', task: 'Take a real bug from that project, and show it in as few lines as you can. Whoever has to repair it will be grateful to you.</p><p>Copy the example from the report. Take out a line. Does it still break? Take out the next one. And stop when you can’t do without any of them.',
  hints: ['Write the versions into the script. It should still break next year.', 'You’ve had a program do this for you, in the module about shrinking.'],
  done: ['My script has fewer than 40 lines. It breaks with one version and works with another, and I named both.', 'I wrote down why I think that it happens, before I read what they’d said. And then how far off I was.'] },
'Z2-4': { title: 'Small, and done', task: 'Your first contribution to something that isn’t yours. It’s small, it’s complete, and it’s the way that they like it.</p><p>Read the last three that they’ve accepted. What do those have in common? And then pick something that you can finish in one evening.', teach: `
<p>It may be a sentence in the documentation, or a test that’s missing, or a small repair with a test.</p>`,
  hints: ['Look for labels like “good first issue”. And before you begin with anything larger, ask.'],
  done: ['I have the link, and I say honestly how it stands: open, changes wanted, accepted or closed.', 'If it wasn’t accepted, I know why, and what I’ll take from it.'] },
'Z2-5': { title: 'Everything in one box', task: 'Take the best result in your portfolio, a number that you’re proud of. Pack up everything that somebody needs in order to get it again without asking you: the exact version of the code, what has to be installed, the data or how to make it, the settings, the command, the machine that you had, and how far off he may be before you’d call it wrong.</p><p>And then go to another computer, or to an empty container, and do only what it says there. Wherever you get stuck first, that’s the first thing that’s missing.',
  hints: ['It’s best if there’s one command that does all of it.', 'What did you use that isn’t written down? A version, a file, a setting?'],
  done: ['Somebody else got the same result, or I did on another machine, and it was within the range that I’d given.'] }
}
});
}

{
const o = OLD('D0');
BOOK('D0', {
why: `You’ve built a lot by now. And if you were sitting in a room with an empty file and a clock, and there was nobody that you could ask? What would be left? That’s what an interview is. So we’ll do one, here, before it counts. Forty-five minutes, and you’re honest with yourself, and you record it. And afterwards you’ll know exactly what’s missing, and you won’t have to go through “everything once more”, which is the kind of plan that one gives up on the second day. Do it now, and again in a few weeks. And if you’ve jumped here from the very first page, in order to see what you can skip, that’s fine, too. Do it anyway. In a year, you’ll want to know how you started.`,
order: '1 2 D0-1 3 D0-2 4 D0-3 5 6 7 D0-4 8 9 v',
lesson: `
<h3>1. You nodded</h3>
<p>You read a solution and you nod. Yes, clear, I know that. And then there’s an empty file, and the cursor’s blinking, and nothing comes. There’s nothing wrong with you. It’s because those are different things:</p>
${o.tab[0]}
<p>You can explain it. You can do it. And you can see that it fits <i>here</i>. None of them gives you the others for free. Somebody can explain an index beautifully and never think of one. And in the last one nobody’s even told you the name.</p>

<h3>2. Ten thousand changes</h3>
<p>Here’s one of the third kind. Yesterday everything was fine. Since then there have been ten thousand changes, and now it’s broken. Trying out one of them takes ten minutes. What do you do? Don’t read the program yet.</p>
${o.pre[0]}
<p>Thirteen tries, and that’s a bit more than two hours. And if you’d gone through them one by one, it would’ve been more than two months. Nobody said “binary search”. Nobody will. They’ll say, “it’s broken, and we don’t know since when”.</p>

<h3>3. Forty-five minutes</h3>
<p>Get a plain editor that doesn’t help you, and no AI. A clock. Paper. And something that records your voice.</p>
<p>Ten minutes, you explain something. Out loud, as if there were somebody sitting there who keeps asking. Take the first exercise of this module. Then twenty minutes, you write something, and that’s the second one. Say what you’re going to do before you do it. And for each test, say what it’s for. Then ten minutes, you run it, and you read your own code as if it were somebody else’s. And the last five, you write down what was missing.</p>
<p>And then you stop. Also if you were nearly there.</p>
${box('May I look something up if I get stuck?', 'Not in these 45 minutes. As soon as you do, you’re measuring something else. But write down <i>what</i> you would’ve looked up. That’s your first result.')}

<h3>4. Listen to it</h3>
<p>And afterwards you listen to the recording. All of it. It’s horrible, I know. Is that my voice? Do I really say “basically” that often?</p>
<p>Have your sheet next to you. Each time that you got stuck, make a mark. And make another one for each sentence that you couldn’t have defended, if somebody had said, “Why?” You’ll hear those. You get a little faster there, and a little quieter.</p>
<p>Do it anyway, and do it on the same evening, while you still know what you’d been thinking.</p>

<h3>5. What was it, exactly?</h3>
<p>“I have to learn databases.” That won’t help you. That isn’t a gap, that’s a continent. Write one line for each of your marks. What happened, what would’ve been right, and what <i>kind</i> of thing it was:</p>
${o.tab[1]}
<p>Say that you’ve written something that adds up a list, and it breaks if the list’s empty. So, more about lists? But a minute earlier, you’d said out loud, “and you mustn’t forget the empty one”. So you <i>knew</i> that. You just didn’t walk through your own code with it. It’s the fifth kind. And no book’s going to help you with that one. Ten little functions will, each of them walked through on paper, and you start with nothing in it.</p>
<p>Count them. Whichever there’s most of, that’s what you’ll be doing for the next four weeks.</p>

<h3>6. Zero, one or two</h3>
<p>And how good was what you said? “Quite good” isn’t a measurement. So take these four, and give yourself points. And if you’re not sure, take the lower one:</p>
${o.tab[2]}
<p>You know those four. They’ve been at the end of every single module. And now look at the last one, when it fails. That’s where it’s easiest to get a zero, because nobody’s asked you for it. If you say it anyway, “and it’s no good if there are only three rows”, they’ll look up from their paper.</p>

<h3>7. What did you quarrel about?</h3>
<p>“Tell me about a project.” And then people list what it can do. It’s got a login. It’s got a dark mode. And whoever’s listening is thinking about lunch.</p>
<p>Tell him about <i>one</i> decision. The one where you went back and forth for days. He’ll want to know how it came out. This way, or that way, and why, and what could’ve gone wrong, and how you found out. And what you still don’t know today.</p>
<p>And never make up a number. If you didn’t measure it, say so, and say how you would. I’ve got nothing against “I don’t know”, as long as there’s a second sentence after it.</p>

<h3>8. Somebody else</h3>
<p>And then you need a person. A friend, somebody from work, a stranger on one of those sites for practicing. Because you’re much too nice to yourself. You only ask yourself what you know.</p>
<p>Give him the four points, and a list of subjects, and tell him to be stubborn. And then mark yourself, too, before he tells you. How far apart are you? It’s usually not where you’d thought.</p>
<p>And in four weeks you do it all again, with other questions. Put the two lists next to each other. Some of it will be gone. And there’ll be new things on it, and they’ll be harder ones. That’s how you can tell.</p>

<h3>9. Saying it out loud</h3>
${ask('Tell me about a project that you are proud of.', 'One sentence about what it is and for whom. Then the hardest decision: what you chose, what the alternative was, and the reason, with a number if you have a true one. What could have gone wrong, and how you tested that. What you’d do differently, and what you still don’t know. Three to five minutes, and then stop, so that he can ask.', 'And what was your part in it?')}
${ask('An endpoint has become slow. What do you do?', 'First I make “slow” precise: which one, since when, for whom, at which percentile, and what changed then. Then I separate working from waiting, CPU time against elapsed time, or a trace. I write down a few explanations with what each of them predicts, for example that the number of queries grows with the rows, and measure what rules out the most. I repair one thing, measure again, and add a check so that I notice it next time.', 'It’s only slow on Mondays.')}
${ask('What do you do if you don’t know something?', 'I say so, right away. Then I say what I do know that’s close to it, and how I’d find out: a small experiment, the documentation, or whom I’d ask. If I can make a guess, I call it a guess and say what would prove me wrong. And afterwards I write it down and look it up, because it tends to come again.', 'Then guess. How many lines of code are there in a browser?')}`,
project: { name: 'mock interview', goal: 'An honest interview with yourself, recorded, and a plan for the next four weeks.', stages: [
 ['l4', 'the first round', '<p>Forty-five minutes, as it says above, with a recording. And then you listen to it, and make your list, with what kind each of them is.</p>', ['There’s a recording, and I listened to it to the end.', 'Each gap’s one exact sentence.']],
 ['l5', 'four weeks', '<p>Count them. Take the kind that there’s most of, and plan three times twenty minutes for each week. And write down exactly what you’ll do. “Study algorithms” doesn’t count.</p>', ['It fits on one page, and there are dates on it.']],
 ['D0-4', 'with a human being', '<p>Ask somebody to interview you. Give him the four points, and tell him to be stubborn.</p>', ['Somebody asked me questions that I hadn’t known before.', 'I have two marks for the same answer, mine and his.']],
 ['l8', 'and once more', '<p>After four weeks, the first round again, with other questions. What’s gone? And what’s new?</p>', ['I have both of the lists side by side.', 'I know what I’ll do next.']]] },
tasks: {
'D0-1': { title: 'One click', task: 'Follow one single click through a whole system that you know, from the button to the finished thing. Take one that starts a job in the background: in ClaimetApp, if you can, or in something that you’ve built here. Describe it in order, with the real names. Draw a box around each transaction. And then pick three of the arrows. If everything stopped exactly there, what would the user see, and what would be in the database?</p><p>Choose a button. Write down the first thing that happens after the click, with the file and the function. And then the next. Don’t guess. Look.', teach: `
<p>In a typical Django application, it goes through the proxy, the application server, the middleware, the table of URLs, the view, the database, the queue and the worker. Name each of them in <i>your</i> code, with the file and the table. That list’s only a guide, and yours may look different.</p>
<p>And then look at each arrow that goes across the edge of a transaction. The view puts a job into the queue, and its transaction isn’t finished yet. There’s a quick worker, and he looks into the database, and there’s no such row. Or it’s all rolled back, and he’s working on something that’s never existed. In Django there’s <code>transaction.on_commit()</code>, and it runs something only when it’s really done.</p>`,
  hints: ['Begin with the button. Which address does it call, and which function answers?', 'Write down everything in there that’s written to the database. Which of it’s inside of <code>atomic</code>? Or is <code>ATOMIC_REQUESTS</code> switched on?', 'Is the job put into the queue before the commit, or after?'],
  done: ['I drew it by hand, with my own names in every box.', 'For each arrow I know whether somebody’s waiting for the answer.', 'I explained it out loud in less than ten minutes, without notes.'] },
'D0-2': { title: 'The payments', task: 'Add up payments for each account. But some of the lines are broken, and some come twice. You say exactly which ones you’ve left out, and why.</p><p>Two good lines and one that’s there twice, by hand. What’s the sum, and what do you say about the third? And then type 0.1 + 0.2 into the browser. That’s why we’re counting in cents.', teach: `
<p>All amounts are whole cents. 0.1 + 0.2 isn’t 0.3, and if you add up a lot of those, it gets worse. Whole numbers up to 2<sup>53</sup> are exact.</p>
<p>The contract above settles a few things that are easy to leave open. Which of two that have the same id counts? Which rule’s looked at first? And is an id used up, even if the line was broken? Write a test for each of those sentences, before you write the function.</p>`,
  hints: ['Get the good lines right first. Then add one rule at a time.', 'There’s been a line with a broken account. Which ids have you seen by then?', 'An empty <code>{}</code> isn’t quite empty. What does <code>totals["constructor"]</code> give you, before you’ve put anything in?'],
  done: ['All checks pass, and I began with an empty file.', 'I know how the time and the extra memory grow with the number of lines, and why.', 'I can explain what goes wrong with an account that’s called <code>__proto__</code>, and two ways around it.'] },
'D0-3': { title: '“It’s slow”', task: 'One of your endpoints has become slow. Say exactly what that means. And then give three explanations. For each: what would one have to see if it were true? How would you measure that? And which result would prove you <i>wrong</i>? At the end, say which one you’d measure first, and why.</p><p>Since when’s it slow? For whom? How slow? Turn it into a sentence with numbers. And then the first suspect, too many queries. What would you have to see if it’s that? And what if it isn’t?', teach: `
<p>“For large accounts, the slowest five in a hundred take twice as long since Tuesday.” That sentence alone has already let a few suspects go.</p>
<p>An explanation’s only any good if it could turn out to be wrong. One query for each row? Then there have to be more queries if there are more rows. If 10 rows and 1,000 rows make the same number of them, it wasn’t that. Is somebody waiting for a lock? Then the time goes by inside of the database, and nobody’s doing anything. Is the processor busy? Then the time that it’s been working is nearly all of the time that’s gone by.</p>
<p>And measure first whatever lets the most of them go. Compare the time that the processor’s been working with the time on the clock, and you know right away whether it’s working or waiting.</p>`,
  hints: ['If two of your explanations say that you’ll see the same thing, then they aren’t two yet.', 'Write down the command, or the tool. “Check the database” isn’t enough.'],
  done: ['I did this with a real endpoint of mine, or with one that I’d made slow on purpose.'] },
'D0-4': { title: 'Five minutes', task: 'Tell somebody about a project that was really yours, in three to five minutes. Write down what you’d say, in full or as notes. Leave out what it can do. Tell about one decision. Why this way and not the other? What was the risk, and how did you test it? And what don’t you know?</p><p>Which decision did you quarrel about with yourself the longest? Write that one down. That’s your story.', teach: `
<p>Here’s an order that works. Who’s it for, in one sentence. The decision. The alternative. The reason, and a number, if you’ve got a true one. What could have gone wrong, and how you tested it. And what you don’t know.</p>
<p>Don’t make up a number. “I didn’t measure that” is a good answer, if you go on and say how you would.</p>`,
  hints: ['If there wasn’t any alternative, say so. You took what was there. And then say what you’d compare it with today.'],
  done: ['I recorded it, and it’s between three and five minutes long.', 'I listened to it, and wrote down what I’ll leave out the next time.'] }
}
});
}
}
