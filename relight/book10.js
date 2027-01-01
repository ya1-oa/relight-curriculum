// F4 as a book (CP-0052). See book1.js.
{
const { run, more, a, ask, OLD, box, c, tab } = window.BOOKKIT;
const o = OLD('F4');

BOOK('F4', {
why: `Draw a map of your part of town. A few places, a few streets, and on each street how many minutes it takes. In this module you write a program that reads your map and tells you the best way through it, also when a bridge is closed. That’s nice to have. What’s much nicer is what else it can do once you’ve seen what a map really is. Which files have to be compiled again after a change? In which order do I install these packages? Is there a way out of this maze if I need a key first? They’re all the same map, and the same few programs answer them. The second half is about problems that can be cut into smaller ones of their own kind, and the end is about the ones that nobody on earth can solve quickly, and what you do when your boss asks for one. It follows 6.006 to the end, with a piece of 6.046.`,

order: '1 2 3 4 5 F4-1 F4-4 6 7 8 F4-2 9 10 F4-5 11 12 13 14 15 16 17 18 19 20 F4-3 21 22 F4-6 23 24 25 26 F4-7 F4-9 F4-10 F4-11 F4-12 27 28 F4-8 v',

lesson: `
<h3>1. Dots and lines</h3>
<p>Here’s a small railway. The numbers are minutes.</p>
${o.pre[0]}
<p>Forget the trains for a moment. There are six dots with names, and lines between some of them. That’s all a map is, as far as a program is concerned. It’s called a <b>graph</b>. A dot is a <b>vertex</b>, a line is an <b>edge</b>, and the number on it is its <b>weight</b>.</p>
<p>Now look around for things that are dots and lines. Web pages, and the links between them. The files of a program, where one imports another. Courses, where you have to take one before the other. The positions in a game, with a line for each move. A conversation in your renderer, where each thing you can say leads somewhere. Nobody would call those a map, and a program can’t tell the difference.</p>
<p>In some of them the lines have a direction. If page A links to B, B doesn’t necessarily link back. Then the graph is <b>directed</b>, and you draw arrows. Our railway goes both ways.</p>
<p>How do you store it? For each place, keep a list of its neighbors:</p>
${o.pre[1]}
<p>Seven lines and fourteen entries, because each line is in there from both ends. You could also make a big table with a row and a column for each place and a 1 where there’s a line. That’s quick to look at. For a million web pages it’d be a million times a million boxes, with nearly nothing in them.</p>

<h3>2. Water</h3>
<p>Which way from Home to Harbor has the fewest stops? Pour some water on Home. After one step it’s at Bridge and Mill. After two, at Park and Tower. After three it’s at Harbor. Since it spreads evenly in all directions, the first drop to arrive has taken the shortest way.</p>
<p>To make a program out of that you need a line where places wait for their turn. New ones go to the back, and you take the next from the front, so the nearer ones always come first. (You know which container to use, and which one not to.) And for each place, note where you came from when you got there first.</p>
${o.pre[2]}
<p>That note does two jobs. It tells you what’s been seen, so that you don’t go round in circles. And at the end you can follow it back from Harbor to Home, and turn the way around.</p>
<p>This is <b>breadth-first search</b>, or BFS. Every place gets into the line once, and every edge is looked at from both ends. So it costs O(V + E), with V for the places and E for the lines, and that’s no more than reading the map.</p>
<p>One small thing that goes wrong in half of all first versions: mark a place when it gets <i>into</i> the line, and not when it comes out. Otherwise three neighbors all put it in, and so do theirs, and your line explodes.</p>
${more(`${a('https://www.redblobgames.com/pathfinding/a-star/introduction.html', 'Red Blob Games')} has this with pictures that you can draw on. It’s the best page on the internet about finding a way.`)}

<h3>3. The maze</h3>
<p>The other way to look around is what most people do in a maze. Go on as far as you can. When you’re stuck, go back one step and try the next way. It’s called <b>depth-first search</b>, DFS, and it also sees everything there is. It’s useless for finding the shortest way. You might reach your neighbor’s house by way of France.</p>
<p>But it knows something that the water doesn’t. It knows when it’s <i>finished</i> with a place, meaning that everything that can be reached from there has been seen. And that turns out to be good for getting dressed.</p>
<p>Socks before shoes. Pants before shoes, pants before belt, shirt before belt, shirt before jacket, belt before jacket. In which order? Start anywhere and go deep. From pants to shoes, and shoes is finished, since nothing comes after shoes. Back to pants, on to belt, on to jacket. Jacket’s finished. Belt’s finished. Pants is finished. So each thing gets finished only after everything that has to come later. Write them down as they finish, and you’ve got the list backwards. Turn it round.</p>

<h3>4. An order, or a circle</h3>
<p>Here it is as a program. In the second half somebody has added a rule: the jacket before the pants.</p>
${o.pre[3]}
<p>An order like this is called a <b>topological order</b>. Your package manager works one out each time you install something, and so does a spreadsheet when you change a cell.</p>
<p>And if there’s a circle, there’s no order. The search notices because it comes to a place that it’s started and hasn’t finished. It must be one of those it’s standing on right now. So it’s bitten its own tail, and it can tell you exactly where. Compare two messages. “Cycle detected.” And “impossible: pants → belt → jacket → pants”. One of them was written by somebody who had once had to find that circle himself.</p>
<p>A directed graph without circles is a DAG. You’ve met it, in Git.</p>
<p>One warning. This program calls itself, and Python gives up after about a thousand calls inside each other. A chain of 100,000 tasks isn’t unusual. The lab makes you keep your own pile, and the checker has such a chain.</p>
${more(`${a('https://visualgo.net/en/dfsbfs', 'Both searches moving')}, side by side.`)}

<h3>5. Who can start?</h3>
<p>There’s another way to find an order, and a lot of people like it better. For each task, count how many others have to come before it. Whoever has 0 can start.</p>
<p>With the clothes: socks 0, pants 0, shirt 0, shoes 2, belt 2, jacket 2. Take the socks, and shoes goes down to 1. Take the pants: shoes 0, belt 1. Take the shirt: belt 0, jacket 1. Take the shoes, take the belt, and now the jacket is at 0.</p>
<p>If nobody’s at 0 and there are still some left, each of those is waiting for another one of them. There’s your circle.</p>
<p>It has one advantage. All that are at 0 at the same moment can be done at the same moment. If you’ve got three workers, give them the socks, the pants and the shirt. That’s how a build tool uses all your cores.</p>
${box('A file has changed. Everything that’s made from it is out of date, and everything that’s made from that. How do you find it all, and in which order do you build it again?', 'Any search from the changed file finds it, going along the arrows “is used by”. Then build in topological order, so that everything’s made after what it needs. That’s one of the next two exercises.')}

<h3>6. Fewest stops, most minutes</h3>
<p>From Home to Tower there are two ways with two stops. Over Bridge it takes 4 + 1, five minutes. Over Mill it’s 2 + 7, nine. The water can’t tell them apart.</p>
<p>But the idea was good. It always went on from the place with the fewest stops. So change one thing: always go on from the place that you can reach <i>soonest</i>. Do it by hand:</p>
${o.tab[1]}
<p>Look at the third row. We knew a way to Tower, with nine minutes, and now there’s a better one, with five. So cross out the nine. This crossing out has a name, a rather odd one. It’s called <b>relaxing</b> an edge.</p>
<p>“Always the soonest” is a job for the heap from F3. When Tower gets better, the old entry with 9 is still in there somewhere, and it’s a nuisance to find it. So leave it. Put in a new one with 5, and when the 9 finally comes out, you’ll see that you know something better, and throw it away.</p>

<h3>7. Dijkstra, over a coffee</h3>
<p>Edsger Dijkstra thought this up in 1956, in about twenty minutes, on a café terrace in Amsterdam with his fiancée, without pencil or paper. He said later that this was why it came out so simple.</p>
${run('What does it say about a place that can’t be reached?', `
import heapq
graph = {
 'Home': {'Bridge': 4, 'Mill': 2},
 'Bridge': {'Home': 4, 'Park': 3,
            'Tower': 1},
 'Park': {'Bridge': 3, 'Harbor': 6},
 'Mill': {'Home': 2, 'Tower': 7},
 'Tower': {'Bridge': 1, 'Mill': 7,
           'Harbor': 2},
 'Harbor': {'Park': 6, 'Tower': 2},
 'Island': {}}

def quickest(graph, start):
    best = {start: 0}
    heap = [(0, start)]
    while heap:
        t, here = heapq.heappop(heap)
        if t > best[here]:
            print('old entry', here, t)
            continue
        for near, m in graph[here].items():
            new = t + m
            if new < best.get(near, 9**9):
                best[near] = new
                heapq.heappush(
                    heap, (new, near))
    return best

print(quickest(graph, 'Home'))
`)}
<p>Island isn’t in the answer at all. What should your program say to somebody who asks for the way there?</p>
<p>With this heap it costs O((V + E) log V). The map in your phone uses the same idea, with a lot of cleverness on top so that it doesn’t have to look at all of Europe.</p>

<h3>8. Why can it be so sure?</h3>
<p>When Tower comes out of the heap with 5, the program treats that as final. How can it know? Maybe there’s a better way that it hasn’t seen.</p>
<p>Suppose there were one. It’d have to go through some place that’s still in the heap. But Tower came out first, so everybody who’s still in there has at least 5. And from there you’d have to go <i>on</i>, and that takes more time. It can’t come out below 5.</p>
<p>It’s a tight little argument, and it has a weak spot. “Going on takes more time.” What if some street takes minus four minutes? On a map that’s silly. But the numbers could be money, and there are edges where you earn some. Then the argument’s gone, and the program gives you wrong answers without a word.</p>
${box('A → B costs 2, A → C costs 5, C → B costs −4. What’s the cheapest way to B, and when does B come out of the heap?', 'By way of C it’s 5 − 4 = 1. But B comes out first, with 2, and if the program treats that as final, it never looks again.')}
<p>So whenever you use Dijkstra, ask whether any weight can be below zero. An interviewer will.</p>

<h3>9. Four programs, one idea</h3>
<p>All ways of finding the shortest way do the same thing. They keep the best that they know for each place, and relax edges until nothing gets better. They only differ in the order. So look at what you’ve got.</p>
<p>All edges cost the same: BFS, and you’re done in O(V + E).</p>
<p>There are no circles: put the places in topological order and go through them once. When you get to a place, every way that leads there has been looked at already. That’s even faster than Dijkstra, and negative numbers don’t bother it.</p>
<p>There are circles, and nothing’s below zero: Dijkstra.</p>
<p>There are circles and negative numbers: go through <i>all</i> the edges and relax each one, and do that V − 1 times. That’s slow, O(V · E), and it’s called <b>Bellman–Ford</b>. Why V − 1? After the first round, everything that you can reach best with one edge is right. After the second, everything with two. And a way that doesn’t visit any place twice has V − 1 edges at most.</p>
<p>And if something still gets better in round number V? Then there’s a circle that you can go around and pay less each time. There’s no cheapest way at all. If the places are currencies and the edges are exchange rates, that’s a machine for printing money, and there are people who look for nothing else all day.</p>

<h3>10. Everybody to everybody</h3>
<p>Sometimes you want a whole table, from each place to every other one, for a list of fares say. You could run Dijkstra once from each. Or you write the shortest program in this module:</p>
${o.pre[5]}
<p>At first, only direct lines count. Then we allow people to change trains at Home. Is any pair better off? Then also at Bridge, and so on. After the last round, every change is allowed. It’s <b>Floyd–Warshall</b>, and the first line has to be on the outside, since each round builds on the one before. Three loops, V³. Two hundred places are nothing. A hundred thousand are out of the question.</p>
<p>If there are few edges and some are negative, there’s a trick by Donald Johnson that I like a lot. You’d love to use Dijkstra, but it can’t have anything below zero. Adding 10 to every edge would be wrong, since ways with more edges would pay more. Instead give each place v a height h(v), and change each edge from u to v like this:</p>
${c(`new = old + h(u) - h(v)`)}
<p>Along a whole way from s to t, every height in the middle is added once and taken away once. All that’s left is h(s) − h(t), and that’s the same for every way from s to t. So the shortest one is still the shortest. And if the heights are well chosen, nothing’s below zero any more. How do you choose them? Let each h(v) be the shortest distance to v from an extra place that has a free line to everybody. You can work that out once with Bellman–Ford. You’ll need this in the second lab.</p>

<h3>11. The cheapest net</h3>
<p>Another question about the same map. The tracks are old. You want to repair as few as possible, so that you can still get everywhere. The numbers are what each repair costs.</p>
<p>For six places you need five tracks. With a sixth there’d be a circle, and in a circle there’s always one that you could leave out. So you’re looking for the cheapest tree that touches everybody, a <b>minimum spanning tree</b>.</p>
<p>Now be greedy. Take the cheapest track there is. Then the next cheapest. Skip one if its two ends are already connected.</p>
${o.tab[2]}
<p>Twelve. You never looked ahead and never took anything back. Usually you pay for that sort of thing. Here you don’t, and there’s a reason. Divide the places into two camps in any way you like. Some track must connect them. If your net used an expensive one although there’s a cheaper one, put the cheaper one in. Now there’s a circle that crosses the border twice. Take the expensive one out. Everything’s still connected, and you’ve saved money.</p>
<p>It’s by Joseph <b>Kruskal</b>, from 1956. And it needs an answer to one question, over and over: are these two connected already?</p>

<h3>12. Follow the leader</h3>
<p>You could run a search each time. There’s something much better, and it’s four lines long.</p>
<p>Every group has a leader. Everybody points at somebody in his own group, and if you follow the pointing you end up at the leader, who points at himself. Two are in the same group if they end up at the same leader. And to join two groups, one leader simply points at the other.</p>
${o.pre[6]}
<p>It’s called <b>union–find</b>. The pointing can become a long chain, and then it’s slow. Two small repairs. Let the leader of the smaller group point at the leader of the larger. And whenever you’ve walked along a chain to the top, let everybody that you met on the way point directly at the leader. With both, it takes about four steps on average, for any number of things that would fit in this universe. That isn’t a figure of speech. The proof is famous, and it’s hard.</p>
${box('Does the cheapest net also have the quickest way from Home to everywhere?', 'Not in general. A direct track from Home to Tower with 4.5 would be quicker than going over Bridge, and the net wouldn’t take it, since the two are connected more cheaply.')}

<h3>13. A list that likes newcomers</h3>
<p>In F3 there was a gap. A sorted list finds things fast, and it takes forever to put something in. A hash table does both, and has no order. We’d like something that has an order and doesn’t mind change.</p>
${o.pre[7]}
<p>Everything on the left of a node is smaller, and everything on the right is larger. Look for 6. Smaller than 8, go left. Larger than 3, go right. There it is. Now put in a 7: look for it, and where you fall off the tree, that’s its place. It’s called a <b>binary search tree</b>, and each step takes you one level down.</p>
<p>To get everything in order: first all that’s on the left, then the node itself, then all that’s on the right. Do the same in each part. 1, 3, 6, 8, 10, 14.</p>
<p>So everything costs as much as the tree is high. How high is it? With 1,000 things, ten levels would do. Now put in 1, 2, 3, 4, 5, in that order, and draw it.</p>

<h3>14. The stick</h3>
<p>You’ve drawn a stick. Each one goes to the right of the last. It’s a linked list with extra effort, and finding something is O(n).</p>
${run('1,000 keys. How high is it if they come in order, and how high if they’re mixed?', `
import random

def add(tree, key):
    if tree is None:
        return [key, None, None]
    node = tree
    while True:
        side = 1 if key < node[0] else 2
        if node[side] is None:
            node[side] = [key, None, None]
            return tree
        node = node[side]

def height(tree):
    level, h = [tree], -1
    while level:
        h += 1
        level = [n for t in level
                 for n in t[1:] if n]
    return h

keys = list(range(1000))
tree = None
for k in keys:
    tree = add(tree, k)
print('in order:', height(tree))
random.shuffle(keys)
tree = None
for k in keys:
    tree = add(tree, k)
print('mixed:', height(tree))
`)}
<p>Isn’t that annoying? Data that’s already sorted is the best thing that can happen to a list, and it’s a disaster for a tree. And sorted data comes all the time. Customer numbers go up. So do dates.</p>
<p>If they come in mixed it’s about twenty levels, which is fine. But you can’t ask your customers to register in random order. The tree has to look after itself.</p>

<h3>15. Turning</h3>
<p>There’s one move that changes the shape of a tree and leaves the order alone.</p>
${o.pre[9]}
<p>Read both from left to right: A B C D E, and A B C D E. It’s called a <b>rotation</b>, and it only changes a couple of pointers. If the right side is too heavy, turn left, and it’s one level lower.</p>
<p>Now make a rule. At every node, the left and the right side may differ in height by one, and not by more. After you’ve put something in, walk back up the way you came and check. If you find a node that’s off by two, repair it. If the tall part is on the outside, one turn does it. If it’s on the inside, one turn would only push it over to the other side. (Try it with paper. You’ll see.) So first turn the child, to bring the tall part outside, and then the node.</p>
<p>It’s called an <b>AVL tree</b>, after Adelson-Velsky and Landis, who published it in 1962. How low does it stay? Ask for the opposite: how few nodes can a tree with a given height have, if it keeps the rule? One node at the top, one side as high as possible, the other one level less. That gives 1, 2, 4, 7, 12, 20, 33. It more than doubles with every two levels. So for a million things it’s 27 levels at the very worst, and a perfect one would have 19.</p>
${more(`${a('https://visualgo.net/en/bst', 'Trees that turn')}, under “AVL”. The one inside C++ and Java is ${a('https://en.wikipedia.org/wiki/Red%E2%80%93black_tree', 'a cousin of it')}.`)}

<h3>16. Nodes that count</h3>
<p>“You’re number 48,211.” A game with a million players tells you that right after your last shot. How?</p>
<p>Let each node also know how many there are in its part: those on the left, those on the right, and itself. When something’s put in, only the nodes on that one way have to be brought up to date, and a turn only touches two. Then, on the way down to your score, each time you go right, add up everybody that you’ve left behind on the left. Twenty steps, and you know your place.</p>
<p>It works for anything that a node can calculate from itself and its two children: the number, the sum, the largest. It doesn’t work for “my place in the whole order”. If somebody comes in at the front, that changes for everyone.</p>
<p>And one more turn of the same idea. Nothing says that there have to be keys in the tree at all. If each node knows how many are on its left, you can find “the seventh one” without any key. So you’ve got a list in which you can put something into the middle in twenty steps. The second lab goes there. A text editor with a very long file does it like this.</p>

<h3>17. The stairs</h3>
<p>Now for something else. You climb a staircase, one or two steps at a time. In how many ways can you climb ten steps?</p>
<p>Don’t think about ten. Think about your last move. You came from step nine, or from step eight. That’s it. So the ways to ten are the ways to nine and the ways to eight, added up:</p>
${run('How many calls for 10 steps? And for 25?', `
from functools import cache
calls = 0

def ways(n):
    global calls
    calls += 1
    if n <= 1:
        return 1
    return ways(n - 1) + ways(n - 2)

@cache
def ways2(n):
    if n <= 1:
        return 1
    return ways2(n - 1) + ways2(n - 2)

for n in (10, 25):
    calls = 0
    print(n, ways(n), 'calls', calls)
print(ways2(90))
`)}
<p>A quarter of a million calls for twenty-five steps. For ninety it would run longer than you’ll live, and the second version is done before you’ve let go of the button. All it has is one word above it, <code>@cache</code>.</p>
<p>Draw the calls for five and you’ll see why. ways(3) is worked out twice, ways(2) three times. The first version has no memory, and keeps solving the same little problems. The second writes down each answer the first time. This is <b>dynamic programming</b>, a grand name for something quite modest: cut the problem into smaller ones of the same kind, and remember the answers. (The man who named it, Richard Bellman, later said that he’d picked a name that no congressman could object to.)</p>

<h3>18. Say it in words</h3>
<p>The program is the easy part. What’s hard is finding the smaller problems. MIT has a recipe for it with six points, whose first letters make a silly name, SRT BOT. For the stairs:</p>
${o.tab[3]}
<p>The first line matters most, and it has to be a whole sentence. “ways(i) is the number of ways to climb the first i steps.” If you can’t write that sentence, don’t write any code. When somebody gets stuck on one of these in an interview, it’s nearly always because he started typing with only a letter in his head and no sentence.</p>
${box('Coins of 1, 3 and 4. What’s the smallest number of coins for 6? Try the greedy way first.', 'The largest first gives 4 + 1 + 1, three coins. But 3 + 3 is two. So greedy is wrong here. Now the sentence: coins(i) is the smallest number of coins that make i. The last coin was a 1, a 3 or a 4, so it’s 1 + the smallest of coins(i − 1), coins(i − 3) and coins(i − 4).')}

<h3>19. What’s changed?</h3>
<p>Git shows you what’s different between two versions of a file. How does it know? It looks for what they have in <i>common</i>, the longest row of lines that’s in both, in the same order, perhaps with others in between. What’s left over in the old file has been taken out, and what’s left over in the new one has been put in.</p>
<p>Do it with letters. “planets” and “patents” have “pants” in common.</p>
${o.pre[11]}
<p>Look at the first letter of each. If they’re the same, take it, and go on with what’s left of both. If not, one of the two is of no use. Which one? You don’t know. So try both and take the better one. That’s it. The sentence is: “best(i, j) is the longest common piece of a from i on, and b from j on”. There are as many of those as the lengths multiplied.</p>
${more(`${a('https://blog.jcoglan.com/2017/02/12/the-myers-diff-algorithm-part-1/', 'How Git really does it')}, a series on a faster way to the same answer.`)}

<h3>20. When the question knows too little</h3>
<p>Find the longest rising row in 3, 1, 4, 1, 5, 9, 2, 6. You may leave numbers out. 1, 4, 5, 9 is one.</p>
<p>So: best(i) is the longest rising row from place i to the end. Now go one step back. Can I put the 4 in front of the best row after it? I don’t know. The answer that I wrote down says “2 long”, and it doesn’t say which number it <i>begins</i> with. If it begins with 5, yes. If it begins with 2, no.</p>
<p>The question knew too little. So ask a sharper one. best(i) is the longest rising row that <i>begins with number i</i>. Now I can compare. It’s the best trick there is in this field. If you can’t connect your small problems to each other, there’s something that you should have asked and didn’t. Put it into the question. You’ll have more small problems, and each of them will be easy.</p>
<p>You play notes on a piano, and changing from one finger to another takes effort. “The easiest way to play from note i on” is stuck in just the same way. With which finger does it begin?</p>
${box('Do the numbers by hand, from the right to the left.', '6: 1. 2: 2 (2, 6). 9: 1. 5: 2. 1: 3 (1, 5, 9). 4: 3 (4, 5, 9). 1: 4 (1, 4, 5, 9). 3: 4 (3, 4, 5, 9). So it’s 4.')}

<h3>21. Which one’s last?</h3>
<p>Put brackets into 2 · 3 + 4 · 5 so that as much as possible comes out. Where do you start?</p>
<p>You start at the end. One of the three operations is done last, and it cuts the row into a left part and a right part. Try each. The two parts are smaller problems of the same kind.</p>
<p>And then you’d like to make both parts as large as possible. That’s a trap, if there are negative numbers around. (−3) · (−5) is 15, and it’s that large because both are so <i>small</i>. So for each part, work out the largest and the smallest. The question knew too little again.</p>
<p>For this kind of problem, a small one is a piece out of the middle, from i to j. There are about n² of those. Asking “what happens last?”, or first, or in the middle, is how you find them.</p>

<h3>22. The bag</h3>
<p>You’re packing a bag that holds 10 kilograms. Every thing has a weight and a value. What do you take?</p>
<p>best(i, s) is the largest value that you can get from the first i things with s kilograms of room. The last thing stays at home, or it comes along and there’s less room for the others. Take the better one. For n things and room for S, that’s n · S small problems. It’s called the <b>knapsack problem</b>, and it looks as if we’ve solved it.</p>
<p>Now weigh everything in grams. It’s the same bag with the same things, and your table is a thousand times larger. S isn’t how much there is to do. It’s just a number somebody wrote down. Add one more zero to it and the program takes ten times as long. That’s fine as long as the numbers are small, and for large ones it’s no solution at all.</p>
<p>And nobody has a better one. I don’t mean that I haven’t got one. Nobody does. For the full bag with large numbers, no quick method is known, and there’s a million dollars waiting for whoever finds one, or shows that there isn’t any.</p>

<h3>23. Hard to find, easy to check</h3>
<p>The bag isn’t alone. The shortest round trip through fifty towns. A timetable for a school. Which job goes on which machine. They have something in common. It’s terribly hard to find an answer, and if somebody hands you one, you can check it in a minute. Just look whether any teacher is in two rooms at once.</p>
<p>There are two names, for questions that can be answered with yes or no. <b>P</b> are those that a program can answer in reasonable time, meaning n or n² or n³, or some other fixed power. <b>NP</b> are those where a yes can be <i>checked</i> in reasonable time, if somebody gives you the solution. (It doesn’t stand for “not P”, though everybody thinks so.)</p>
<p>Everything in P is in NP. If you can find it quickly you don’t need any help checking it. Is there anything in NP that’s not in P? Is finding really harder than checking? You’d think so. Everybody thinks so. In more than fifty years, nobody has been able to prove it.</p>
${more(`${a('https://www.claymath.org/millennium/p-vs-np/', 'The million dollars')} are here.`)}

<h3>24. If you could do this, you could do that</h3>
<p>What we do know is how the hard ones hang together.</p>
<p>Take a heap of numbers. Can you split them into two piles with the same sum? That’s known to be hard. Now watch me turn it into a bag. Each number becomes a thing that weighs that much and is worth that much. The bag holds half of the total. Can you fill it to the brim? If you can, that’s the one pile, and what stays at home is the other.</p>
<p>So if you had a quick program for the bag, you’d have a quick one for the piles. Nobody has one for the piles. So don’t hope for the bag. This is called a <b>reduction</b>.</p>
<p>And there are problems to which <i>every</i> problem in NP can be turned in this way. They’re called <b>NP-complete</b>, and there are thousands of them. Solve one of them quickly, and you’ve solved them all.</p>
<p>Mind the direction. A colleague says: “Our sorting problem is NP-hard. I can solve it with a program for timetables!” That only shows that timetables are at least as hard as sorting. I could also deliver a letter with a jumbo jet. You have to turn the <i>known hard one into yours</i>.</p>

<h3>25. What to tell your boss</h3>
<p>So one day somebody asks you for a program that plans the vans, always finds the best plan, and is quick. You recognize it. It’s an old friend with a new hat. What do you say?</p>
<p>First: you can stop looking for a method that’s quick, always exact, and works for every input. You’ve just saved yourself a month. But that isn’t an answer, and he still has vans.</p>
<p>So ask. Are the numbers small? With twelve vans you can try everything. Is there something special about them, that all the streets are on a grid, say? And would a good plan do, one that’s at most ten percent off? It nearly always would. He doesn’t want the best plan. He wants to pay less for gas than last month. The next module is about nothing else.</p>
${more(`${a('https://en.wikipedia.org/wiki/List_of_NP-complete_problems', 'A list of the known hard ones')}, to see whether yours has a relative.`)}

<h3>26. What kind of thing is this?</h3>
<p>When you’re given a problem, nobody tells you which page of this book it belongs to. There are words that give it away:</p>
${o.tab[4]}
<p>But the first question is always: what are the dots, and what are the lines? And sometimes a dot is more than a place. There’s a maze with a door and a key. You can stand in the same corner with the key or without it, and those are two quite different situations. So make them two dots. “This corner, with the key.” Now the door is just a line that only exists on one of the two maps, and the water from the second page finds the way out.</p>
${box('Turn COLD into WARM, one letter at a time, with a real word at each step. What are the dots and the lines?', 'The dots are words with four letters, and there’s a line between two that differ in one letter. The fewest changes, so BFS. For example cold, cord, card, ward, warm.')}

<h3>27. Four things to try</h3>
<p>Write down what you expect first.</p>
<p>In the program with the water, take from the wrong end of the line, with <code>pop()</code>. It still finds a way. Which one, and why isn’t it the shortest any more?</p>
<p>Give Dijkstra a negative edge, in one direction only, and compare with what you find by hand.</p>
<p>Join a thousand places in a row with union–find, without the two repairs, and count the steps. Then put in the first repair and count again.</p>
<p>And print n in each call of <code>ways2</code>. In which order do the answers get finished? You’ve seen that order before, with the clothes.</p>
<p>And draw a map of something in your life with at least twelve dots: people, files of a project, the steps of your week. Write down three questions that a program from this module could answer. If the renderer’s waiting for you, ${a('#case-19', 'the conversation')} in there is a graph too. Can you prove, with a search, that nobody can get stuck in it?</p>

<h3>28. Saying it out loud</h3>
${ask('When do you use BFS, and when DFS?', 'BFS when I want the fewest steps, because it reaches everything in the order of its distance. DFS when I need to know when I’m finished with something, for an order of tasks or for finding a circle, or when I simply want to visit everything with little code. Both are O(V + E). BFS can need a lot of memory when the graph is wide, and DFS when it’s deep, and with recursion it can run out of stack.', 'How do you print the way, and not only its length? What if the edges have weights?')}
${ask('Why does Dijkstra fail with negative weights?', 'When a place comes out of the heap, it’s taken as final. The reason is that any other way would have to go through a place that’s at least as far away already, and then go on, which can only add. With a negative edge, going on can make it cheaper, so the reason is gone. I’d use Bellman–Ford then, or, if there are no circles, one pass in topological order.', 'What does Bellman–Ford tell you after V rounds? Can you just add a constant to every edge? (No. Ways with more edges would pay more.)')}
${ask('How do you go about a dynamic programming problem?', 'I say the small problem in a full sentence. Then I ask what the last step was, or the first, and which smaller problems are left. If I can’t connect them, the question is missing something, and I add it. Then the smallest cases, the order, and how many small problems there are times the work for each. I write it with a cache first and turn it into a table if memory matters.', 'Show me with coins. Why doesn’t taking the largest coin first work?')}
${ask('Design the part of a build tool that decides what to rebuild.', 'The files are the dots, and an arrow goes from each file to what’s made from it. I keep a hash of the contents of each input. If a hash has changed, I search along the arrows and mark everything that I reach. Then I build in topological order, and whatever has no unfinished inputs can run at the same time. If there’s a circle I print it. And if a rebuilt file comes out exactly the same as before, I can stop there.', 'Why hashes and not dates? What if a tool reads a file that nobody declared?')}`,

project: { name: 'route', goal: 'A tool that finds the best way through a map that you draw yourself.', stages: [
 ['l1', 'your own map', `<p>Think of somewhere you know well. Your part of town, a station, your old school. At least twenty places, and between them the minutes that it really takes you. Each line of the file has two places and a number.</p>${run('Which places can you reach directly from Bridge?', `
text = '''Home,Bridge,4
Bridge,Library,7
Home,Park,6
Park,Library,8'''
near = {}
for line in text.splitlines():
    a, b, m = line.split(',')
    near.setdefault(a, []).append(
        (b, int(m)))
    near.setdefault(b, []).append(
        (a, int(m)))
print(near['Bridge'])
`)}<p>Write yours as <code>map.csv</code> and read it with this. Then put a mistake in it, on purpose, and see what your program says. It should at least tell you which line.</p>`, ['My map has at least 20 places, with times that I know.', 'A wrong line gives a message with its number.']],
 ['l2', 'the fewest stops', '<p>Pour the water on it. Then follow the notes back from the goal to the start, and print the whole way.</p><p>Before you’re happy with it, try the three cases that nobody thinks of: start and goal are the same place, there’s no way at all, and a place that doesn’t exist.</p>', ['It prints a way on my own map, and I checked it by hand.', 'The three odd cases give clear messages.']],
 ['F4-2', 'the quickest', '<p>Now with Dijkstra. Then look for two places on your map where the way with the fewest stops isn’t the quickest. You probably know one, it’s the shortcut that you take. If there isn’t any, put in a slow road.</p><p>And add <code>--closed NAME</code>. A place that’s closed is simply never entered. Where’s the one line in your program where that goes?</p>', ['I have two places for which the two ways are different.', 'With a place closed it finds another way, or says that there isn’t one.']]] },

tasks: {
'F4-1': { title: 'Walk, search, put in order', task: 'Four functions on a graph with arrows: the water, the way that it found, whether there’s a circle, and an order for tasks.</p><p>Draw one with five dots. Color the start, then its neighbors, then theirs, and write down who’s waiting in line at each moment. That’s <code>bfs</code>, and once you have it, <code>path</code> only needs the notes about where you came from.',
  hints: ['Collect all the dots first. Some of them only show up as somebody’s neighbor.', 'If you count who has to come before whom, what does it mean if some never get to zero?', 'For the way, remember for each dot from which one you found it.'],
  done: ['All checks pass.', 'I did the search by hand on the first graph, with the line after each step.', 'I have a graph with four dots in which you meet a place twice and there’s still no circle.'] },
'F4-4': { title: 'What has to be built again?', task: 'You change a chapter. The book has to be made again, and the PDF of the book. The cover doesn’t. Write the function that finds this out. And if somebody has built a circle, it says which one.</p><p>Mind the arrows. The data say “the PDF needs the summary”. The change goes the other way, from the summary to the PDF. So turn all the arrows round before you do anything else.',
  hints: ['For each x that’s made from y, put x into the list of y.', 'A circle is there when an arrow leads to something on the way that you’re standing on <i>right now</i>. Keep that way, and cut it where the name turns up first.'],
  done: ['All checks pass.', 'I drew the graph from the first check with its arrows turned round.', 'I wrote down the message that a user should see when there’s a circle.'] },
'F4-2': { title: 'The quickest way', task: 'Dijkstra, with a heap that you write yourself. The dots are numbers this time, and the graph in the last check is large, so a slow heap won’t do. And it has to refuse negative weights.</p><p>By hand first, with three: a → b costs 1, b → c costs 2, and a → c costs 5. Keep a table with the best that you know so far. For c it changes from 5 to 3.',
  hints: ['Make the lists of neighbors once, before the loop.', 'When something comes out of the heap and it’s worse than what you know, what does that tell you?'],
  done: ['All checks pass with my own heap.', 'I wrote down the heap and the distances after each step for the first graph, and marked the old entries.', 'I have a graph with three dots and one negative weight that makes it give a wrong answer.'] },
'F4-5': { title: 'Lab, parts 1 and 2: search, and the shortest way', task: 'Both searches, an order or the circle that prevents it, and what has to be built again. This time without any function that calls itself, because there’s a chain with 100,000 dots in the test. Then the three programs for the shortest way.</p><p>Write the water first and get its checks to pass. For the deep one, keep your own pile, and put pairs on it: the dot, and how far you’ve got with its neighbors. <code>iter()</code> is handy for the second half.</p><p>Before Bellman–Ford, take the example with four dots from the lecture and work out by hand what you know after 0, 1, 2, 3 and 4 rounds.',
  hints: ['A dot is open as long as it’s on the pile. An arrow to an open one closes a circle.', 'After V − 1 rounds, if an edge still makes something better, the place it leads to can be reached from a circle that pays you.'],
  done: ['3 of 3 for part 1 and 3 of 3 for part 2.', 'I have the table for Bellman–Ford, round by round.', 'I can point at the sentence in the proof for Dijkstra that needs weights of zero or more.'] },
'F4-3': { title: 'Coins and words', task: 'With coins of 1, 3 and 4, what’s the fewest for 6? And can “applepie” be cut into words from a list? Both have to be quick for sizes in the thousands.</p><p>Before you write any code, finish this sentence: “best(a) is the smallest number of coins that …”. Then fill in a table for 0 to 6 by hand. For the words, the sentence starts with “ok(i) says whether the first i letters …”.',
  hints: ['Which coin could have been the last?', 'If the first i letters can be cut up, what has to be true about the last word?'],
  done: ['All checks pass.', 'For both, I wrote down the small problem, how they’re connected, where it starts, the order, and what it costs.', 'I know how much memory each needs, and whether less would do.'] },
'F4-6': { title: 'Lab, parts 3 and 4: nets, and small problems', task: 'Union–find with both repairs, and Kruskal on top of it. Then four puzzles that you cut into smaller ones: the common piece of two texts, the rising row, a bowling game, and coins.</p><p>Do the net on paper with five places first. Sort by length, and take each track that doesn’t close a circle.</p><p>Count every pointer that you follow in <code>self.steps</code>. The checker uses that to see whether the repairs work. For part 4, write the sentence for each puzzle as a comment before the code. All of your answers are compared with trying everything.',
  hints: ['To get the common piece itself, walk through the finished table forward from (0, 0).', 'For the rising row, keep a note for each i which number you went on to.'],
  done: ['2 of 2 for part 3 and 3 of 3 for part 4, and <code>python3 check_graphlab.py all</code> passes ten times in a row.', 'Each of the four puzzles has its sentence and the other five points of the recipe.', 'I can explain why taking the largest coin first fails with 1, 3 and 4.'] },
'F4-7': { title: 'With a pencil: graphs and small problems', task: 'Twelve questions about graphs, trees and dynamic programming.</p><p>To warm up: a → b costs 4, a → c costs 6, b → c costs −3. With one edge, c costs 6. With two, 1. That was one round of Bellman–Ford.',
  hints: ['If the answer might be minus infinity, look for a circle whose weights add up to less than zero.'],
  done: ['I checked every answer, and for each miss I found the step where it went wrong.'] },
'F4-9': { title: 'Lab two, parts 1 and 2: a tree that looks after itself', task: 'You write the AVL tree. The checker puts in 1, 2, 3, 4 and so on, looks at the whole tree after every step, and counts your turns. Then you use the same tree as a list, where you can put something into the middle.</p><p>Put in 1, 2, 3 on paper. It’s a stick. Turn it so that the 2 is on top. That move is all you need, sometimes twice.</p><p>Draw the two cases, tall part outside and tall part inside, before you write <code>rebalance</code>. Then everything else only has to call it on the way back up.',
  hints: ['After a turn, bring the lower of the two nodes up to date first. The upper one reads its numbers.', 'To take out a node with two children, write a helper that takes the first one out of a part, and gives back both that node and what’s left of the part, repaired.'],
  done: ['5 of 5 for part 1 and 4 of 4 for part 2.', 'I drew the tree for 50, 20, 70, 10, 30, 25, in that order, before and after the repair.', 'I can explain why one repair is enough after putting something in, and not always after taking something out.'] },
'F4-10': { title: 'Lab two, parts 3 and 4: all pairs, and the hard ones', task: 'The table from everywhere to everywhere, with the ways and not only the lengths, and Johnson’s trick with the heights. Then brackets, fingers and the bag. And at the end two small functions about the hard problems: one turns piles into a bag, and one checks a solution that somebody gives you, and it mustn’t believe any false one.</p><p>For the table, take three dots on paper and ask for each one in the middle: is it shorter that way? It takes five minutes and saves you an hour.',
  hints: ['For the heights, start every h at 0. That’s the distance after the free lines from the extra place.', 'after[u][v] for a way through k is after[u][k]: it’s the first step of the first half.', 'Somebody will give your checker complete rubbish. Look at what kind of thing it is before you use it.'],
  done: ['4 of 4 for part 3 and 5 of 5 for part 4, and <code>python3 check_treelab.py all</code> passes ten times in a row.', 'The brackets, the fingers and the bag each have their sentence as a comment.', 'I can explain what a quick program for the bag would mean for the piles, and why the other direction shows nothing.'] },
'F4-11': { title: 'With a pencil: trees, heights and hard problems', task: 'Twelve more. For the ones about trees, draw every single step, with the difference in height beside each node. It feels slow, and it’s the fastest way.</p><p>One to begin with: the smallest tree of height 1 that keeps the rule has 2 nodes, and that of height 2 has 4. For height 3 you need one of each and a top: 2 + 4 + 1 = 7.',
  hints: ['Before a turn, write down the difference at the node and at its taller child.', 'For the heights of Johnson, check your h on every single edge.'],
  done: ['I got each one right, or found my mistake and wrote it down.', 'I have the trees of the third and fourth question on paper.'] },
'F4-12': { title: 'For your GitHub: finish route', task: 'Your map works, with closed places. Now prove that it’s right, and add whatever your own way to work needs.', teach: `
<pre>
$ python3 route.py map.csv Home Library
Home &gt; Bridge &gt; Library    11 minutes
$ python3 route.py map.csv Home Library \\
      --closed Bridge
Home &gt; Park &gt; Library      14 minutes
</pre>
<p>For the proof, let the computer make a thousand small maps at random, with six or seven places. For each, try <i>all</i> the ways, one after the other. That’s slow and stupid, and it can’t be wrong. Then compare.</p>
<p>Then add something. One-way streets. A cost for changing lines. Traffic, where a street takes longer at five in the afternoon, and there you’ll have to think again about whether Dijkstra’s argument still holds.</p>
<p>In the README, show your map, as a picture or as a list, and the two places where the shortest way isn’t the quickest. It’s your own town. Nobody else has this project.</p>
<p class="more">More: ${a('https://www.redblobgames.com/pathfinding/a-star/introduction.html', 'Red Blob Games')} goes on from Dijkstra to A*, which also looks in the direction of the goal.</p>`,
  hints: ['What goes wrong if a street has a negative time? Refuse it when you read the file.'],
  done: ['It agrees with trying all ways on 1,000 small random maps.', 'It gives a clear message if there’s no way, or if a place doesn’t exist.', 'The README shows my map, with a case where the shortest way isn’t the quickest.', 'I can explain why a finished place never has to be looked at again, and when that would be wrong.'] },
'F4-8': { title: 'The heart of a build tool', task: 'Something has changed. What has to be built again, in which order, and what do you say if there’s a circle? Design it on one page. It’s the kind of question that you’ll get in an interview for a job with tools, and in a way you’ve already written the answer.</p><p>Take a real example with six files and draw it. Answer everything for those six first, and only then in general.',
  hints: ['A build that works has no circles. What does that buy you when you look for the cheapest way?'],
  done: ['I wrote it first and marked it afterwards.'] }
}
});
}
