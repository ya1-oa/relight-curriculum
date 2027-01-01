// E3 and E4 as books (CP-0055). See book1.js.
{
const { run, runjs, more, a, ask, OLD, box, c, tab } = window.BOOKKIT;
{
const o = OLD('E3');
BOOK('E3', {
why: `A cable between two cities is cut, and on both sides people go on shopping. Now there are two truths. What do you do when the cable’s repaired? Amazon had that question with its shopping carts, and in 2007 they wrote down their answer, a store called Dynamo. You’re going to build one like it. Every copy may be changed at any time, even when it can’t reach the others, and when they meet again nothing’s lost. At the end you’ll have three servers running on your own machine, and you’ll shoot one of them in the middle of somebody’s shopping.`,
order: '1 2 3 4 5 6 7 8 9 E3-1 10 11 12 13 E3-2 14 E3-3 15 16 E3-4 17 E3-5 E3-6 18 v',
lesson: `
<h3>1. A pen, a book and a lamp</h3>
<p>There are two servers, one in the north and one in the south, and both have a copy of the same cart. There’s a pen in it. Then the line between them breaks. The customer puts a book into the one in the north. Her husband, on his own phone, reaches the one in the south, and puts in a lamp. And then the line’s back.</p>
${run('The latest one wins. That sounds fair. What’s lost?', `
north = (10.00, {'pen'})
south = (10.00, {'pen'})
# the line is broken
north = (10.05, {'pen', 'book'})
south = (10.07, {'pen', 'lamp'})
# the line works again
winner = max(north, south,
             key=lambda c: c[0])
print('latest wins:',
      sorted(winner[1]))
print('both together:',
      sorted(north[1] | south[1]))
`)}
<p>The book’s gone. She’d put it in, and it said “added”, and it’s gone.</p>
<p>So put both together, and it’s all there. Much better! But now try this one: in the south, somebody takes the pen <i>out</i>. When they meet, the north still has it. What does your rule do? Work it out before you turn the page. You’ll need this cart for the whole module.</p>

<h3>2. Yes or no</h3>
<p>The pen comes back. We’ll take care of that, but it’ll take us a few pages.</p>
<p>First there’s a question that comes before all the others. The line’s broken, and a customer’s standing in front of the lonely server. What should it say to her? It could say: “No. I can’t ask the others, so I can’t be sure.” Then all the copies stay the same, and she has to wait. Or it says: “Yes, of course. I’ll write it down, and we’ll sort it out later.”</p>
<p>Both are honest, and it depends on what you’re selling. One book too many in a cart never hurt anybody. But you can’t sell the same seat in the theater twice. And it isn’t a question for engineers, really. Many banks let their cash machines say yes for small amounts when the line’s down. Somebody there has done the math.</p>
<p>This module’s about “yes”. It’s often called <b>eventual consistency</b>: when nobody’s writing any more and all the messages have arrived, all the copies are the same. Notice what that sentence <i>doesn’t</i> say. It doesn’t say when.</p>

<h3>3. Two out of three</h3>
<p>Every key lives on, say, three servers. Let’s call them its homes. You write, and when two of them have said “got it”, you’re done. Somebody reads, and waits for two answers.</p>
<p>Can he miss what you wrote? Two of the three have it. He’s asking two. For him to miss it, he’d need two servers that don’t have it, and there’s only one. So no. With N homes, W for writing and R for reading, they always meet if W + R is more than N.</p>
${o.pre[0]}
<p>In real life it’s better than that, because the write goes to all three, and the others get it a moment later. How much later? Some people computed it in 2012, from measurements of real systems, for W = R = 1:</p>
${o.tab[0]}
<p>Look at the last line. It starts out well, and then it takes the longest by far. A few of its writes are very slow, and it’s always those few that you have to wait for.</p>
${box('N = 5, and there are a hundred reads for each write. What do you take for W and R?', 'R = 1 and W = 5 is cheapest for the readers, but then no server may be down when you write. R = 2 and W = 4 lets one of them fail.')}

<h3>4. An eleventh server</h3>
<p>If there are a hundred servers, which three are the homes of a key? Simple: take the hash, and the rest when you divide by ten, if there are ten. That works wonderfully until you buy an eleventh. Then nearly every key has a different home, and you’re copying everything.</p>
<p>So think of the face of a clock. Each server gets a place on it, by its hash, and so does each key. A key belongs to the first server that comes after it, clockwise. And its other homes are the next ones after that. When a new server comes, it stands somewhere on the clock, and it only takes over the piece just before it.</p>
${o.pre[1]}
<p>91 percent have to move with the simple rule, and with the clock it’s about a tenth. And that tenth all goes to the new one, which is exactly what you’d want. It’s called <b>consistent hashing</b>. Each server gets many places and not just one, 200 here, so that the pieces come out about equal.</p>
<p>Amazon used this, and then changed it, and the reason’s nice. To give a new server its keys, an old one had to search through everything it had, and in the busy weeks before Christmas that could take nearly a day. So later they cut the circle into equal pieces beforehand, and a piece was a file, and you could just send the file. In the lab you’re given this part.</p>

<h3>5. “Failed”</h3>
<p>So if W + R is more than N, you always read the newest. It sounds like a promise. Let’s see if we can break it.</p>
<p>A write is on its way, and it’s reached one of the three. Ana happens to ask that one, and sees the new value. A second later Ben asks the other two, and sees the old one. For the two of them, time’s running backward.</p>
<p>Or only one server answered, and the customer was told: “Sorry, that didn’t work.” But that one server <i>has</i> it. And it’ll pass it on. So “failed” doesn’t mean that it didn’t happen. It means “I don’t know”. If she tries again, and it was “add one more”, she may end up with two. That’s why a second try should carry the same number as the first.</p>
<p>And then two people write at the same moment, and each reaches two of the three. Both were told “done”. Neither has seen the other. Which one’s the newer one?</p>
<p>There’s no answer to that. I don’t mean that it’s hard. And that’s what we’re going to deal with now.</p>

<h3>6. Whose clock?</h3>
<p>“Just take the later one.” It’s what everybody says first. You’ve seen what it costs, a book. But let’s look at it once more, because it’s worse than that. Later by <i>whose</i> clock? If one server’s a minute fast, then for a minute it wins against everybody, even against people who really came after it. A phone whose clock is a day ahead wins for a day.</p>
${o.pre[2]}
<p>In a larger test with the lab’s store, one change in five was lost like that, and each of them had been confirmed. With what comes next, it was none.</p>
<p>Sometimes the clock’s good enough. Where’s the delivery van? The last position is fine, because nobody needs the older one. You just have to decide it, and not let it happen to you.</p>

<h3>7. A better question</h3>
<p>Don’t ask which one came later. Ask this: when the second person wrote, had he <i>seen</i> the first one’s change? If he had, he replaced it on purpose, and his counts. If he hadn’t, they’re both right. They’re <b>concurrent</b>, and only the shop can decide what to do with them.</p>
<p>How can you tell what somebody’s seen? Let each server number its writes, a1, a2, a3, and b1, b2. Then what a person knows fits on a little slip of paper: “from a everything up to 3, and from b everything up to 1”. It’s called a <b>version vector</b>. And two slips are easy to compare:</p>
${o.pre[3]}
<p>In the second pair, one of them knows a3 and the other doesn’t, and the other knows b1. Each has something that the other’s missing. So neither is newer.</p>
<p>When you read, you’re given the slip along with the value. When you write, you hand it back, and it says: that’s what I’d seen when I decided. You’ve done exactly this with the <code>ETag</code> in your web server.</p>
${box('Why isn’t one number enough, that everybody counts up?', 'Two servers would both count from 5 to 6, and then two different carts would have the same number. It says how many changes there were, and not which.')}

<h3>8. The trap in it</h3>
<p>Two customers both write through server a. Neither of them has read anything. The first one’s value gets {a: 1}, and the second one’s {a: 2}. By our beautiful rule the second is newer, so it replaces the first. But he’d never <i>seen</i> the first! Something’s been lost, and the slip says that everything’s in order.</p>
<p>It took until 2010 for somebody to write down the repair, and it’s tiny. Two things were mixed up. Which write <i>was</i> this? That’s one single event, (a, 2), and it’s called a <b>dot</b>. And what had its writer <i>seen</i>? That’s the slip. Keep them apart.</p>
${o.pre[4]}
<p>So now each key has the values that are visible, each with its dot, and one slip that says everything that this copy has ever heard of. To write something means: take away what I’d seen, and add mine. The two carts stand next to each other until somebody reads them both and puts them together.</p>
<p>Sometimes a program is tempted to save a little. It’s got two values, and it sends only the newer one to its friend, along with the whole slip. Then the friend thinks that it knows about both. But it’s only got one, so it concludes that the other was replaced. And at the next meeting it’s gone, on all of them. So always send the whole thing.</p>

<h3>9. Two servers meet</h3>
<p>And now the pen. Copy 1 has a value, and copy 2 doesn’t. Why not? There are two possible reasons, and they want opposite things. Maybe copy 2 never heard of it. Then it’s news, and it stays. Or copy 2 <i>had</i> it, and somebody took it out. Then it has to go.</p>
<p>And you can tell which, because of the slip:</p>
${o.tab[1]}
<p>That’s the entire rule.</p>
${o.pre[5]}
<p>The lamp’s gone and the book’s still there. And look at the last line. If b had thrown away its slip along with the lamp, the lamp would look like news. So when you delete something, something has to stay behind. It doesn’t have to be much.</p>
<p>Now try three things on paper. Does it matter who’s first and who’s second? If there are three copies, does it matter which two meet first? And what if they meet twice? It makes no difference, any of it. Think about what that means. Messages may be late, and in any order, and arrive twice, and you don’t care. All the trouble with the network has been packed into one small function, and you can test that on your desk.</p>
${box('Which of these don’t care about order and repetition: the larger of two, the sum, putting sets together, the average?', 'The larger one and the sets. If you add the same number twice, the sum’s wrong. And with the average it matters who you take first: try 0, 0 and 9.')}

<h3>10. Five likes</h3>
<p>Two values next to each other are honest, but somebody has to put them together, and for some things you can settle that once and for all.</p>
<p>A counter, say. Both copies stand at 5. Each of them gets a like. Now both say 6. What’s right, 6 or 7? You can’t tell. The number 6 doesn’t know where it came from. So let each server count only its <i>own</i> likes, and keep a row with everybody’s:</p>
${o.pre[6]}
<p>Seven. And if they meet a second time it’s still seven, because you’re taking the larger one each time and not adding. If you want to count down too, keep two rows, one for up and one for down. Things like this have a name, <b>CRDT</b>, and you can build quite a lot of them if you keep to the three laws from the last page.</p>

<h3>11. Ana takes it out, and Ben puts it in</h3>
<p>Now a set. Ana removes the lamp while Ben adds one. Neither has seen the other. What should come out?</p>
<p>There isn’t a right answer. You have to choose. In the lab, adding wins. Each time that something’s added it gets a dot, and removing only takes away the dots that you’ve seen. Ana never saw Ben’s, so his stays. For a list of people who may enter a building, I’d choose the other way round. Keeping somebody out by mistake is a nuisance, and letting him in may be worse.</p>
<p>The nice thing is that you don’t need a list of everything that was ever removed. If a dot’s on the slip and not in the set, it was removed. We added and removed 3,000 things, and what was left at the end was a single number.</p>

<h3>12. Ten lamps</h3>
<p>Is there anything that can’t be merged? Yes. There are ten lamps in the warehouse. Both servers are selling them, and they can’t talk. No clever rule in the world brings back a lamp that’s been sold twice.</p>
<p>So you have to think of it beforehand. Six of them are yours to sell, and four of them are mine. Each of us sells from his own pile without asking anyone. If mine’s empty, I ask you for a few of yours, and only then do we need the line. It’s an old idea, and it’s called <b>escrow</b>.</p>
<p>And some things need everybody to agree. You can collect the bids for an auction on ten servers, with no trouble. But to say who’s <i>won</i>, somebody has to be sure that there are no more.</p>
${more(`${a('https://crdt.tech/', 'crdt.tech')} collects explanations, papers and programs.`)}

<h3>13. A different kind of test</h3>
<p>How do you test something like this? In most programs you write down an input and what should come out. Here there are thousands of stories that could happen, and the bad ones are the ones that you didn’t think of.</p>
<p>So let chance make them up. Take four copies. Let random people write, and read, and delete, and let random pairs meet. Meanwhile somebody else keeps a list, a stupid, complete, slow one, of who had seen what. After each step, work out from the list what should be visible, and compare. That’s what the checker of the lab does, and when it finds something it shows you the story.</p>
<p>And then check the three laws directly, on random carts.. You’ll do that with your own cart in a minute.</p>

<h3>14. Ten in a hundred thousand</h3>
<p>A server was away for an hour. It has a hundred thousand keys, and perhaps ten of them are out of date. Which ones? Sending all of them over would be silly.</p>
<p>So make fingerprints. Put the keys into many small groups, and each group gets a hash of what’s in it. Sixteen of those get one together, and sixteen of <i>those</i>, up to a single one at the top. Two servers compare the top. If it’s the same, everything’s the same, and they’re done after one message. If not, they look at the sixteen below, and only go on where something’s different.</p>
${o.pre[7]}
<p>It’s searching by halves again. And it’s what Git does with its trees. Here’s what came out with the lab’s version:</p>
${o.tab[2]}
<p>It hardly matters how many keys there are. It matters how many are <i>different</i>.</p>

<h3>15. Three helpers</h3>
<p>Now put it all together. What brings the copies back to each other? There are three helpers, and each one covers what the others miss.</p>
<p>When you read, you’re asking several homes anyway. If one of them’s behind, send it the merged version right away. So whatever’s read often is repaired often. And if a home’s down while you’re writing, somebody else takes it in, like a neighbor who takes in a package, with a note on it: “this is for number 3”. And in the background, now and then, two of them compare their trees. That’s for everything that nobody reads, and for the notes that got lost.</p>
<p>None of them can do any harm, because all they ever do is merge.</p>
<p>But be careful with the neighbor. He isn’t a home. If you read, you ask the homes, and you don’t see what’s standing in his hallway. So as soon as you have neighbors, W + R > N isn’t a guarantee any more. Amazon calls that a sloppy quorum, and they knew what they were doing.</p>

<h3>16. What did Amazon choose?</h3>
<p>Mostly three homes, two for writing and two for reading. But with W = 1 they’d take your cart as long as a single server was alive. It’s just that if that one’s disk breaks before it’s told anybody, it’s gone, and you’d been told “saved”. And for a catalog, which is read all day and changes once a week, R = 1 and W = N.</p>
<p>They didn’t look at the average, either. They looked at the slowest one in a thousand. One page on their site asked more than 150 services. If each of them is slow once in a thousand times, how many pages have at least one slow one? Work it out: 1 − 0.999<sup>150</sup>. It’s one page in seven.</p>
<p>And they’re honest in that paper. To keep the slips short, they throw away the oldest entry when there are more than about ten. You know by now why that ought to make you nervous. They write that it hasn’t caused any trouble, and that they haven’t looked at it very closely.</p>
${more(`${a('https://www.allthingsdistributed.com/files/amazon-dynamo-sosp2007.pdf', 'The paper on Dynamo')}. You can read it from the first page to the last now.`)}

<h3>17. The code that never runs</h3>
<p>So the store hands you two carts, and now it’s up to you. Amazon took everything that was in either of them. Nothing that was added got lost, but things that you’d taken out could come back. They say so in the paper. For a shop that was the smaller evil. With the set that you’ve built, it wouldn’t happen.</p>
<p>How often does it happen at all? In one day, 99.94 percent of the requests saw only one version. So the part of your program that puts two carts together practically never runs. It’ll run for the first time on the day when it matters, and nobody will have looked at it for two years. So your tests have to <i>make</i> conflicts.</p>
<p>Something to do with a friend: take one shopping list and copy it onto two sheets. Five minutes apart, each of you changes his own, and then you merge them. You’ll find out quickly what kind of a rule you’d have needed.</p>
<p>One more warning about all of this. It assumes that a server doesn’t lose its disk. If one starts again, empty, under its old name, it’ll count from 1 again and use its old dots a second time. Give it a new name.</p>

<h3>18. Saying it out loud</h3>
${ask('What is eventual consistency, and when is it good enough?', 'Each copy accepts writes even when it can’t reach the others, and when the writing stops and all the messages have arrived, they’re all the same. It doesn’t say when that is, and in between, people see different things. It’s good enough when being wrong for a while is cheaper than saying no: likes, carts, profile names. It isn’t when something can only be given away once, like a seat.', 'Your boss says: “But it must never be wrong.” What do you ask him?')}
${ask('Two users change the same record on different servers. How do you notice, and what do you do?', 'Not with clocks, since the later one would silently wipe out the other. With each value I keep which write it was and what its writer had seen. If neither had seen the other, they’re concurrent, and I keep both. Then either the data type has a rule, a counter per server, a set with dots, or the application merges them field by field, or I ask the user.', 'How does a deletion survive that? Why mustn’t you forget it right away?')}
${ask('How does consistent hashing work?', 'Servers and keys are hashed onto a circle, and a key belongs to the next server clockwise, with the following ones as its other copies. If a server’s added, only the keys in the piece before it move, about one in n, and not nearly all of them as with hash modulo n. Each server gets many places so that the pieces are even.', 'One key is asked for more often than all the others together. Does that help?')}`,
project: { name: 'cartstore', goal: 'A shopping cart on several servers that loses nothing when they can’t talk.', stages: [
 ['l2', 'what would a customer expect?', '<p>Take the program from the first page, and make up six short stories. One takes something out while the other adds it. Both take it out. Both change the number of pens, one to 2 and the other to 5. Write down for each what the customer would expect. Don’t think about how you’ll do it yet.</p><p>Then look which of your stories go wrong with “the latest wins”, and which with “both together”. You’re writing your tests.</p>', ['I have a story in which “the latest wins” loses something.', 'I have one in which putting them together brings back what was taken out.']],
 ['E3-2', 'a cart that merges', '<p>Build the cart out of the set from part 2, with a number for each thing. Then let chance make ten thousand carts, and test the three laws on them. Who’s first makes no difference. Who meets whom first makes no difference. Meeting twice makes no difference.</p><p>And now run your six stories.</p>', ['The three laws hold for 10,000 random carts.', 'What’s been taken out stays out, unless somebody puts it back in.']],
 ['E3-4', 'shoot one of them', '<p>Three processes on your machine, each with your store in it and a small HTTP interface. Python’s <code>http.server</code> will do. And a client that goes shopping.</p><p>Then kill one of the three. Go on shopping. Start it again, and watch it catch up. Record your terminals while you do that. It’s thirty seconds, and it says more than any page.</p>', ['Shopping went on while one of them was down.', 'Afterwards all three had the same carts, and I can show it.']],
 ['E3-6', 'five pictures', '<p>The README tells the story of one cart in five pictures. Before the break, a change on each side, the meeting, and what came out. And a paragraph about what your store does <i>not</i> promise. People trust you more when that’s in there.</p>', ['README, recording and tests are on GitHub.', 'I explained out loud when I wouldn’t build it like this.']]] },
tasks: {
'E3-1': { title: 'Merging, part 1: which is newer?', task: 'Two people change the same thing on two servers that can’t talk. Which one’s newer? Often neither is, and your program has to notice that, and keep both.</p><p>Look at {a: 2, b: 1} and {a: 1, b: 2}. Is one of them at least as large everywhere? No. So neither had seen the other. That comparison is your first function.',
  hints: ['Think of a vector as a set of events. Then all three functions are questions about sets.', 'The new dot has to be larger than two numbers. Which?', 'To merge, go through the values of the one copy and ask two questions about each dot. Then the same for the other.'],
  done: ['4 of 4 for part 1.', 'I did the example with the shopping list and a third server by hand, before I ran it.'] },
'E3-2': { title: 'Merging, part 2: things that merge by themselves', task: 'A counter, a set, and the stock of a shop. Build them so that it makes no difference who meets whom, and how often.</p><p>Two servers each count one more. If all you’ve stored is “1” and “1”, is it 1 or 2 afterwards? Write down what each of them has to store so that it comes out right.',
  hints: ['Which numbers may only one server ever change? Keep those apart, and merging’s easy.', 'If somebody’s seen a time that’s ahead of his own clock, he mustn’t write an earlier one.', 'The set is part 1 in another shape. Which dots belong to which thing?', 'For the stock, write down who gave how much to whom. Each server changes only its own rows.'],
  done: ['5 of 5 for part 2.', 'For the counter and the set I showed on paper that order and repetition don’t matter.'] },
'E3-3': { title: 'Merging, part 3: find the difference', task: 'Two servers have a million entries each, and three of them are different. Find those, without sending the million.</p><p>Put eight entries on paper, and make one of them different. Compare the top, and then only where it’s different. Count your comparisons. And then think of a million.',
  hints: ['Store the hashes by their path. The parent of a path is the path without its last digit.', '<code>step</code> has no memory. All it needs is in the message, and in its own tree.', 'A key may be missing on either side. Which keys do you have to look at in the last group?'],
  done: ['3 of 3 for part 3.', 'I drew the messages for one changed key, with the number of hashes in each.'] },
'E3-4': { title: 'Merging, part 4: the store', task: 'Everything together now. Several servers, and any of them may fail. The others stand in for it, and pass on what it missed.</p><p>To begin with, three copies, write to two and read from two. Draw every possible choice. There are nine. In each of them, find the server that’s in both groups. Then start with put and get, when nothing goes wrong at all, and get that to pass.',
  hints: ['Give each request a number, and keep what you know about it in one place. When are you finished with it?', 'An answer may come twice, or belong to a request from before a crash. How do you notice?', 'Then add timeouts, repair, the neighbor, and the trees. One test at a time.', 'Every cell that arrives goes through the same function: merge it with your own, and if there was anything new in it, update the trees.'],
  done: ['8 of 8 for part 4.', 'I drew one <code>put</code> while a home’s down, with times, until the note has been delivered.'] },
'E3-5': { title: 'With a pencil', task: 'Thirteen questions about copies, counts and votes.</p><p>To warm up: five copies, write to three, read from three. 3 + 3 − 5 = 1, so at least one of them is in both groups.',
  hints: ['For the chances, count the ways to pick servers that all don’t have it yet.'],
  done: ['13 of 13, and a line of explanation for each one that I’d missed.'] },
'E3-6': { title: 'Likes, carts, seats and names', task: 'An app runs in two cities, and the line between them breaks now and then. It has likes on pictures. It has shopping carts. It sells seats for a concert. And there are the names in people’s profiles. How do you store each of these? One page for all four.</p><p>For each of them ask: what would be worse, to say no, or to be wrong for a while? For the likes and for the seats you’ll find opposite answers.',
  hints: ['If both cities say yes, can you still fix it afterwards? And who pays for that?'],
  done: ['I wrote it before I looked at the list, and marked it afterwards.'] }
}
});
}

{
const o = OLD('E4');
BOOK('E4', {
why: `You post a comment, load the page again, and it’s gone. You load it once more, and it’s back. Did you imagine that? No, and nothing was broken, either. Two copies of the data had answered you, and one was a little behind. In this module you’ll build a judge. He’s given a record of who asked what, and when, and what the answer was, and he tells you whether the store has lied. Along the way there are clocks that work without knowing the time, and a lock that’s still safe when the person who holds it falls asleep. It goes back to a paper by Leslie Lamport from 1978, and comes up to what Google does with atomic clocks.`,
order: '1 2 3 4 E4-1 5 6 7 8 9 E4-2 10 11 12 E4-3 13 14 15 16 E4-4 17 E4-5 E4-6 18 v',
lesson: `
<h3>1. Two logs</h3>
<p>Two computers keep a log. In the one it says “12:00:03, order received”. In the other, “12:00:05, payment received”. Which was first?</p>
<p>The order, you’ll say. But no two clocks in the world show quite the same time. If one of them’s three seconds behind, it was the other way around. So what do you <i>really</i> know?</p>
<p>That’s what Lamport asked in 1978, and there are only three things. Within one program, what’s earlier comes before what’s later. A message is sent before it’s received. And if a comes before b and b before c, then a comes before c. That’s it. Anything else is guessing.</p>
${o.pre[0]}
<p>a3 and b3 have nothing to do with each other. They’re <b>concurrent</b>. That doesn’t mean “at the same moment”. It means that neither can have had any influence on the other, and nobody inside of the system will ever be able to say which was first. You’ve had those before, with the carts. There the slip of paper recorded just this.</p>
${box('Ana writes to Ben, and then Ben goes and buys milk. At some point Carla buys bread. What’s certain?', 'Ana’s writing was before Ben’s reading, and so before the milk. Carla’s bread is concurrent with everything, whatever her clock says.')}

<h3>2. A clock that doesn’t know the time</h3>
<p>Now make a clock that shows this order and nothing else. Everybody has a counter. Each step adds one. When you send a message, you write your number on it. And whoever gets it takes the larger of the two, his own or the one on the message, and adds one.</p>
${o.pre[1]}
<p>Follow any chain of steps and messages with your finger. The numbers always go up. So if something came before something else, its number’s smaller. But careful, it doesn’t work in the other direction. c’s 2 is less than b’s 6, and they’ve never heard of each other.</p>
<p>What’s it good for, then? Put your name next to the number, for when two are equal. (3, a) comes before (3, b). Now all the events in the whole system stand in one line. Everybody can work it out for himself, and everybody gets the <i>same</i> line. Is it the true order? It’s one that could be true. Often that’s all you need.</p>

<h3>3. Nobody’s in charge</h3>
<p>Three programs share a printer, and only one may print at a time. Normally there’d be a server that hands out the turns. You can do it without.</p>
<p>If you want to print, tell everybody, with your number on it. If somebody tells you that, put it on your list and say “noted”. When you’re done, tell everybody, and they cross you out.</p>
<p>So when’s it your turn? When yours is the smallest on your list, <i>and</i> you’ve had something from everybody with a larger number than yours. That second part’s the clever one. Ben’s messages come in the order in which he sends them. If I’ve had something from him that’s later than my request, there can’t be an earlier request of his still on its way.</p>
<p>It has one big weakness, and you’ve probably seen it. If one of them’s off, nobody ever prints again.</p>
${box('With three programs, how many messages does one print job need?', 'Two to ask, two “noted”, and two at the end. Six. In general, 3 · (n − 1).')}

<h3>4. Why not just ask a server?</h3>
<p>First come, first served. Isn’t that simpler? It is, and it can be unfair.</p>
<p>Ana sends her request to the server. Then she writes to Ben: “I’ve asked for the printer.” Ben reads it and thinks, good idea, and asks as well. His request happens to be faster. He gets the printer, although hers certainly came first, and both of them know it. With the numbers that can’t happen.</p>
<p>The printer’s only an example. If all of them carry out the same commands in the same order, they all end up in the same state. That’s the idea under most of the systems that keep several equal copies, and you’ll build one of those later.</p>

<h3>5. Three lines, and a verdict</h3>
<p>Now for the judge. Each customer writes down when his question began, when the answer came, and what it was. Here’s a store that has lied:</p>
${run('Which line can’t be true?', `
# (begin, end, what, value)
history = [(0, 2, 'write', 1),
           (3, 5, 'write', 2),
           (6, 8, 'read', 1)]
for b, e, what, v in history:
    bar = ' ' * b + '#' * (e - b)
    print(bar.ljust(10), what, v)
`)}
<p>The 2 had been written, and it was over and done with, before anybody read. So he should have seen a 2. Now let the read begin at 4, when the write isn’t finished yet. May it see the 1?</p>
<p>It may. And what would we want from a perfect store? That it behaves as if there were only one copy, and as if each thing happened in one single moment, somewhere between its beginning and its end. That’s called <b>linearizable</b>. To judge a record, you look for such a moment in each bar, so that the story makes sense.</p>

<h3>6. Once one person has seen it</h3>
<p>Here are five cases. Cover the right side and decide for yourself:</p>
${o.tab[0]}
<p>It’s the fourth that’s interesting. While somebody’s writing, both answers are all right, the old one and the new one. But as soon as <i>one</i> reader has seen the new one, it’s happened. From then on it holds for everybody. With the carts, Ana saw the new value and a second later Ben saw the old one. So that store isn’t linearizable, even if two and two is more than three.</p>
${box('A write goes on from 0 to 10. Reads: 1–2 gives the old one, 3–4 the new, 5–6 the new. Possible?', 'Yes. Put the moment of the write at 2.5, for example.')}

<h3>7. What about transactions?</h3>
<p>You had a word for those, serializable. As if they’d gone one after the other, in some order. It sounds like the same thing. Do you see the difference?</p>
<p>You transfer some money, and the bank says “done”. Then you ask for your balance. May it show you the old one? If all you’ve been promised is “serializable”, yes! There’s an order in which your question comes first, and nobody said that it has to be the order in which things really happened.</p>
${o.tab[1]}
<p>So when a database has a nice long word on its website, look up what it promises, and about what.</p>
<p>Linearizable has two things going for it. You can test each key by itself, and if each one’s fine, then the whole store is. And it never forces anybody to wait. Your program may use locks, but the definition doesn’t ask for any.</p>

<h3>8. No answer</h3>
<p>You send a write, and the line goes dead. Did it happen?</p>
<p>You don’t know. In your record it has a beginning and no end. It could have happened at any moment after that, or never. So what does the judge do with it? If he leaves it out, then later on somebody reads a value “that nobody ever wrote”, and he’ll convict a store that’s done nothing wrong. So it has to stay in, as something that <i>may</i> have happened.</p>
<p>And if the customer sends it a second time, and the server does it twice? Then a value can come back that somebody had already replaced. That’s why every request needs a number, and the server has to recognize it.</p>
${box('Write 1 is done. Write 2 got no answer. Then people read 1, 1, 2, 2. And in another record, 1, 2, 1. What’s your verdict?', 'The first is fine: the 2 happened after the second read. The other one isn’t. Once somebody’s seen the 2, the 1 can’t come back.')}

<h3>9. Twenty-five lines that can convict a database</h3>
<p>Let a program look for the order. You can’t try them all, since ten operations already have 3.6 million. But two thoughts help.</p>
<p>Only a few can come <i>next</i>. Of those that you haven’t placed yet, take the one that ends first. Anything that began after that end can’t be next. And the second thought you’ve had twice by now, with the memo and with the regular expressions. If you’ve placed the same operations and arrived at the same value, it doesn’t matter in which order you did it. So remember where you’ve been.</p>
${o.pre[2]}
<p>The last one’s possible, although somebody read a 1 and then somebody read a 0. The two reads overlap, so the 0 may have been first.</p>
<p>How much does the memory help? We gave it records with five customers, in which one read was impossible. So it had to go through everything:</p>
${o.tab[2]}
<p>It can still get stuck. If a lot of operations all overlap, there’s no clever way around it. Many short tests with few customers find more than one long one.</p>

<h3>10. Both of them read nothing</h3>
<p>Suppose you don’t care about the real time. Nobody’s comparing watches. Then there’s a weaker promise that looks just as good from where you’re sitting. There’s one order for everything, and your own things are in it in your order. That’s called <b>sequentially consistent</b>. You may see something that’s an hour old. But you’ll never miss what you wrote yourself, and you’ll never go backward.</p>
<p>And here something breaks that you’d just got used to. You can’t test one key at a time any more. Ana writes x and reads y. Ben writes y and reads x. Can both of them find nothing?</p>
${o.pre[3]}
<p>No. Whoever goes first, the other one finds something. But two processors that really share a memory <i>can</i> both read 0, and you’ve seen it. So they don’t even keep this weaker promise, unless you ask them to.</p>

<h3>11. My comment’s gone</h3>
<p>All of this costs waiting. If you write in New York and somebody reads in Tokyo, it can’t be fast and linearizable, since the news has to travel. So most systems promise less. Then the question is: which of the mistakes really <i>hurt</i>?</p>
<p>I write a comment, load the page again, and it isn’t there. That one hurts. The promise against it is called <b>read your writes</b>. And: I saw a comment, load the page again, and it’s gone. The promise against that is <b>monotonic reads</b>.</p>
<p>In 1994 some people at Xerox said: then let’s promise just that, and to one user at a time. If all the writes go through one leader, it’s cheap. His log has positions, 1, 2, 3. Every copy knows how far it’s got. And the user remembers the highest position that he’s written or seen.</p>
${o.pre[4]}
<p>One number. It fits into a cookie. And it only makes <i>him</i> wait, when none of the copies is far enough, and not everybody else.</p>
${box('After you save something, an app reads from the leader for one minute, and after that from any copy. What’s that good for, and when does it break?', 'You’ll see your own writes, as long as every copy is less than a minute behind. One bad day it’ll be ten minutes. The number from the log is always right.')}

<h3>12. “No, never!”</h3>
<p>In a chat, Ben sees “No, never!”. A moment later he sees the question. That’s funny once.</p>
<p>It’s the third of four such promises. An answer may only be shown where the question’s already known. And the fourth is that my own writes stay in my order. If there’s no leader, and every server takes writes, as with the carts, then one number isn’t enough for this. The user has two slips, one for what he’s read and one for what he’s written. A server will do if it’s at least as far in every entry.</p>
${o.tab[3]}
<p>We tried it with four servers, 150 times for each. Without any check, all four promises were broken in every run. With all four checks, none of them ever was. And each check alone protected its own promise, and not a single other one.</p>

<h3>13. Don’t give it away, lend it</h3>
<p>A server hands out a lock. “You may change this file.” And then that client crashes. Nobody’s ever going to give it back, and everything’s standing still.</p>
<p>So don’t give it. Lend it, for thirty seconds. It’s called a <b>lease</b>. When the time’s up, it’s free, and nobody has to say anything.</p>
<p>But now there are two clocks in it. You asked at 100.0 on your clock, and the answer came at 104.0. Until when is it yours? Until 130, and not until 134, because the server may have started counting right away. And better stop at 129, in case your clock’s a bit slow. They don’t have to show the same time. They only have to run at about the same speed.</p>
<p>And take the right clock. The normal time of day jumps when somebody corrects it. In Python, you want <code>time.monotonic()</code>.</p>

<h3>14. The man who fell asleep</h3>
<p>Your client looks at its clock. Two seconds left, good. And in that moment the laptop’s closed. Or the system decides to tidy up its memory. A minute later it wakes up and sends its write. It <i>had</i> checked, and it had been right. But the lock belongs to somebody else by now.</p>
<p>So check once more? He can fall asleep after that check, too. He can fall asleep after any check. So <i>he</i> can’t solve it. It has to be solved at the door.</p>
${o.pre[5]}
<p>Each time the lock’s lent, there’s a number with it, and it always goes up. Each write has to carry that number. And the store remembers the largest that it’s seen, and turns away anybody with a smaller one. It’s called a <b>fencing token</b>. You can try the sleeping man at home: lease, check, press Ctrl-Z, wait, and type <code>fg</code>.</p>
<p>There’s a well-known article by Martin Kleppmann about this. It’s about a way to lend locks with five Redis servers. He says that it gives out no growing number, so the store’s got nothing to check, and that it’s only safe as long as nothing’s ever very late. And things are late: he mentions a case at GitHub where packets took 90 seconds. The author of Redis disagreed, in an article of his own, which we haven’t read. So you’ve only heard one side here.</p>
${more(`${a('https://martin.kleppmann.com/2016/02/08/how-to-do-distributed-locking.html', 'Martin Kleppmann: How to do distributed locking')}.`)}

<h3>15. A phone call</h3>
<p>There’s a hole in Lamport’s order. You change something on one computer. Then you pick up the phone and call a friend, and he changes something on another. The system doesn’t know about the phone. It may put his change before yours.</p>
<p>You could read him your number over the phone. Or you use real clocks that are good enough. How good can they get, if everybody sends his time along and whoever’s behind sets his clock forward? There’s a bound for that in the same paper. We tried it with six programs in a ring, where the bound comes to 30 milliseconds. The worst that we saw in 20 runs was 19.</p>
<p>It’s good. But it’s only “about”. And then Google did something that I find quite beautiful.</p>

<h3>16. A clock that admits it</h3>
<p>They’ve got atomic clocks in their data centers. And when you ask what time it is, you don’t get a time. You get two: it’s between this and this, for certain.</p>
<p>With that, there are just two rules for writing something. Take the <i>later</i> one as your time. And then wait, until the <i>earlier</i> one has gone past it. Only then say “done”.</p>
${o.pre[6]}
<p>When you hear “done”, that moment’s over, everywhere on earth. Anybody who starts after that gets a later time, even if his clock’s bad. So the phone call’s safe. What it costs is a short wait for each write, about as long as the clock’s uncertain. In 2012, they were uncertain by about 4 ms on average, in each direction.</p>
<p>And if your clocks are only good to 100 ms? It’s still right, and every write takes a fifth of a second. I like that in a design. When things go badly it gets slow, and not wrong.</p>

<h3>17. Who judges the judge?</h3>
<p>Your program’s going to say that a database has lied. It had better be right. So the checker compares it with one that really does try every order, on small random records. We also gave our own 102 records from a real database, etcd, that had been tested with a tool called Jepsen. In 23 of them there’s an order, and in 79 there isn’t. And ours came to the same verdict each time as Porcupine, which is the one that people use for this.</p>
<p>There’s one thing that it can never do. If a record’s fine, that only means that nobody’s caught him <i>yet</i>.</p>
<p>And before you read on: open some app on two devices. Change something on the one, and load it on the other, quickly, a few times. How long does it take? Does it ever go backward? You’ve got names for it now.</p>
${more(`${a('https://jepsen.io/analyses', 'The reports of Jepsen')}, in which real databases are caught.`)}

<h3>18. Saying it out loud</h3>
${ask('What does linearizable mean?', 'The system behaves as if there were one copy, and as if each operation took effect at a single moment between its call and its answer. So once a write has finished, or once anyone has seen it, every later read sees it. I’d draw three bars: a long write, a short read that returns the new value, and a later read that returns the old one. That’s not linearizable. It costs waiting, since copies have to agree before they answer.', 'How’s that different from serializable? When don’t you need it?')}
${ask('Why can’t you order events by their timestamps?', 'Because clocks on different machines disagree, and they jump when they’re corrected. What’s certain is the order within one process, and that sending comes before receiving. A Lamport clock gives numbers that never contradict that. If I need to tell “before” from “concurrent”, I need a vector. If I have to respect real time, I need clocks with a known error, and I have to wait it out.', 'How big is the error on your own servers? How would you find out?')}
${ask('How do you make sure that a job runs only once in a cluster?', 'With a lease, so that a crashed holder doesn’t block everyone. But a lease isn’t enough, because the holder can pause after checking it. So the lock service gives out a growing number, and the store refuses writes with an older one. And for something like charging a customer, each charge gets a key of its own, customer and month, and the store accepts that only once. Then it doesn’t even matter if the job runs twice.', 'The payment company doesn’t know your numbers. What now?')}`,
project: { name: 'historian', goal: 'A judge that finds out if a store has lied.', stages: [
 ['l6', 'be the judge', '<p>Draw five short records, with bars, like the one with the three lines. Give your verdict on each, and a reason. Make two of them so that they’re only just allowed.</p><p>Then give them to somebody else, if you’ve got somebody, and see whether he agrees with you. Keep them in a file with one operation in each line. They’re your first tests.</p>', ['I have five records, with my verdict and a reason.', 'Two of them are only just allowed.']],
 ['E4-2', 'let it judge', '<p>Give your checker a command. It reads such a file, draws the bars, and says yes or no. If it’s yes, it shows an order that explains everything.</p><p>If it’s no, it does something better. It leaves out one operation after the other, as long as the answer stays no, until nothing more can go. What’s left is the lie, all by itself.</p>', ['My five records get the verdicts that I’d given them.', 'It reduced a record of 30 lines to a few.']],
 ['E4-4', 'catch a real one', '<p>Now go after something real. Your own keepdb, or your cartstore, with five clients at once that write down everything. What does the judge say?</p><p>If it passes, make it lie. Answer one read in fifty from an old copy. And find out how many operations it takes until he’s caught.</p>', ['The record of a real store was judged.', 'The lie that I’d built in was found, and I know after how many operations.']],
 ['E4-6', 'the smallest lie', '<p>In the README, tell the story of the smallest lie that you’ve found, with its bars. Somebody who’s never heard of any of this should understand it in a minute. And say what your judge can’t do.</p><p>If you’ve found out that your cartstore fails: of course it does. Say why that’s all right.</p>', ['README and tests are on GitHub, with one commit for each stage.', 'I explained out loud what “linearizable” means, with three bars.']]] },
tasks: {
'E4-1': { title: 'Time, part 1: order without a clock', task: 'Two computers never have quite the same time. Find out all the same what came first, with a counter, and then build a lock out of it that has nobody in charge.</p><p>Draw two lines, with three messages going back and forth. Number the events by the rule. Then find two that have nothing to do with each other, and look at their numbers.',
  hints: ['For <code>before</code>: each event has at most two others right in front of it. Which?', 'The receiver’s number has to be larger than two things.', 'For the lock, keep two things about everybody else: his open request, and the last number that you’ve had from him.'],
  done: ['3 of 3 for part 1.', 'I drew three programs with messages, put the number on each event, and marked two that are concurrent.'] },
'E4-2': { title: 'Time, part 2: the judge', task: 'Here’s a record. Who asked, when, and what was the answer? Could one honest copy have said all that? Your program decides.</p><p>Draw three bars first: write 1, somebody reads 1, somebody reads 0. Where would each of them have to happen? Move the bars around until it’s possible, and then until it isn’t.',
  hints: ['Place one operation after the other. When have you succeeded? Think of those that never got an answer.', 'Which ones may come next? You only have to compare their beginnings with one number.', 'The ones that you’ve placed fit into one whole number, a bit for each.', 'A search that’s 1,000 deep is too deep for recursion in Python. Keep a list of the open choices yourself.'],
  done: ['5 of 5 for part 2.', 'I changed one thing in the example and gave my own verdict before the program did.'] },
'E4-3': { title: 'Time, part 3: two promises', task: 'You change your picture, load the page again, and there’s the old one. It doesn’t have to be like that. Build a session that keeps two promises to its user.</p><p>Write them down as sentences. “I see what I’ve written myself.” “I never go back in time.” Now, what’s the least that the session has to remember to keep both of them?',
  hints: ['What does it have to remember after a <i>read</i>, although the copy only gave it a value?', 'If a copy’s far enough for one key, it’s far enough for all. Why?'],
  done: ['3 of 3 for part 3.', 'I wrote a sentence for each promise about what happens if the session forgets its number.'] },
'E4-4': { title: 'Time, part 4: the man who fell asleep', task: '“You have the key for ten seconds.” And then he falls asleep, wakes up after twelve, and goes on writing. Build the lock, and the door that turns him away. And then the clock that admits how wrong it is.</p><p>Play it with somebody, or with two coffee cups. The second one gets a higher number. Write down the comparison that the store makes.',
  hints: ['When does the lock server have to give out a <i>new</i> number? Could anybody else have had the lock in between?', 'The holder stops when his own time, stretched by how wrong his clock may be, reaches the end.', 'A server needs one number that all new times have to be larger than. What raises it?', 'A reader only has to wait for some of the open writes. Two things have to be true of those.'],
  done: ['5 of 5 for part 4.', 'I have the two lines that prove it: a write that begins after “done” gets a later time.'] },
'E4-5': { title: 'With a pencil', task: 'Twelve questions about counters, leases and waiting.</p><p>To warm up: your counter’s at 7, and a message arrives with a 3 on it. What’s your counter now? The larger one’s 7, so it’s 8.',
  hints: ['With leases, decide first whose clock a number belongs to.'],
  done: ['12 of 12, and a line of explanation for each one that I’d missed.'] },
'E4-6': { title: 'How much is enough?', task: 'An app has servers in three countries. People change their passwords. People write comments, and answer other people’s. And every night a job charges all the customers, and it must run only once. Which promise does each of these need, and what does it cost? One page for all three.</p><p>For each of them, imagine the most embarrassing thing that could happen, and write it down in one sentence. Then look for the promise that prevents exactly that.',
  hints: ['Who’d notice the mistake: the same person, somebody else, or the bank?', 'What if the job stops in the middle, and somebody starts it again?'],
  done: ['I wrote it before I looked at the list, and marked it afterwards.'] }
}
});
}
}
