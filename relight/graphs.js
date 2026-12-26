// F4, trees, graphs and dynamic programming: the lesson, rewritten to the teaching standard at CP-0039. Exercises, traps
// and the last check stay where they were. Sources: MIT 6.006 (Spring 2020) lectures 6, 7, 9 to 19 with their recitations;
// MIT 6.046J (Spring 2015) on spanning trees, union-find and difference constraints. Programs run with Python 3.12.
{
const more = t => `<p class="more">More: ${t}</p>`, a = (u, t) => `<a href="${u}">${t}</a>`;
const run = (ask, code) => `<pre class="run" data-ask="${ask}">${code}</pre>`;
const ask = (q, strong, next) => `<details class="ask"><summary>“${q}”</summary><p><b>A strong answer.</b> ${strong}</p>${next ? `<p><b>What they may ask next.</b> ${next}</p>` : ''}</details>`;
const tryit = (q, ans) => `<details><summary>Try it: ${q}</summary><p>${ans}</p></details>`;
const PY = 'https://docs.python.org/3/', W = 'https://en.wikipedia.org/wiki/', RB_ = 'https://www.redblobgames.com/pathfinding/';
const tb = (head, ...rows) => `<div class="scroll"><table class="tb"><thead><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;

Object.assign(window.RES.F4, {
why: `Which tasks must be done before this one? What is the quickest way home? What has to be rebuilt after a change? These questions sound different, and they are the same kind of problem: things, and connections between them. Once you see that, a known method solves it. This module teaches the methods for trees and graphs, and then dynamic programming, a way to solve a large problem by writing down the answers to small ones.`,
lesson: `
<h3>1. Things and connections</h3>
<p>Here is the map of a small underground railway. The number is the time in minutes.</p><pre>
Home ──4── Bridge ──3── Park
  │          │            │
  2          1            6
  │          │            │
Mill ──7── Tower ──2── Harbour
</pre>
<p>A <b>graph</b> is exactly this: a set of things, and a set of connections between two of them. A thing is called a <b>vertex</b> (plural vertices) or node, and a connection an <b>edge</b>. A number on an edge is its <b>weight</b>.</p>
<p>Many things are graphs that don’t look like maps:</p>${tb(['Vertices', 'Edges'], ['web pages', 'links'], ['files of a program', 'one file imports another'], ['courses', 'one must be taken before another'], ['states of a game', 'one move'], ['the stops of a conversation (renderer, case 19)', 'the choices'])}
<p>An import has a direction: from the file that imports to the one that is imported. Such a graph is <b>directed</b>. The railway goes both ways, so it is <b>undirected</b>.</p>
<p><b>How to store it.</b> For each vertex, keep a list of its neighbours. In Python that is a dictionary of lists. It is called an <b>adjacency list</b>, adjacent meaning next to.</p>${run('How many entries do all lists have together, for 7 connections in both directions?', `
lines = [
    ('Home', 'Bridge', 4),
    ('Bridge', 'Park', 3),
    ('Home', 'Mill', 2),
    ('Bridge', 'Tower', 1),
    ('Park', 'Harbour', 6),
    ('Mill', 'Tower', 7),
    ('Tower', 'Harbour', 2)]
graph = {}
for a, b, minutes in lines:
    graph.setdefault(a, []).append(b)
    graph.setdefault(b, []).append(a)
for place, near in graph.items():
    print(place, near)
print(sum(len(v)
          for v in graph.values()))
`)}
<p>From now on, V is the number of vertices and E the number of edges. This way of storing needs V lists with 2E entries, so O(V + E) memory. The other way is a table with V rows and V columns, with a 1 where there is a connection. It answers “are these two connected?” in one step, and needs V² boxes. For a million web pages that would be a million million boxes, nearly all empty.</p>${tryit('A directed graph has 10 vertices. How many edges can it have at most, if no edge leads back to its own vertex?', 'Each of the 10 can lead to 9 others: 90. In general V × (V − 1). So E can be anything between 0 and about V², which is why costs name both letters.')}${more(`${a(RB_ + 'grids/graphs.html', 'Red Blob Games: grids and graphs')}, on how the map of a game becomes a graph.`)}

<h3>2. Looking around in circles: breadth-first search</h3>
<p>Which way from Home to Harbour has the fewest stops? Do what water does when it spreads. First look at all places one stop away. Then at all places two stops away that haven’t been seen, and so on.</p>
<p>On the map: one stop from Home are Bridge and Mill. From Bridge you reach Park and Tower, two stops away. From Mill you reach Tower, which is known already. From Park you reach Harbour: three stops.</p>
<p>The program needs two things. A <b>queue</b> holds the places that are waiting: new ones go to the end, and the next one is taken from the front. So nearer places always come first. And a dictionary remembers for each place from where it was reached first. It serves twice: it says what has been seen, and at the end it leads back along the way.</p>${run('It finds a way with three stops. Which one, if there are two?', `
from collections import deque
graph = {
 'Home': ['Bridge', 'Mill'],
 'Bridge': ['Home', 'Park', 'Tower'],
 'Park': ['Bridge', 'Harbour'],
 'Mill': ['Home', 'Tower'],
 'Tower': ['Bridge', 'Mill',
           'Harbour'],
 'Harbour': ['Park', 'Tower']}

def fewest_stops(graph, start, goal):
    came_from = {start: None}
    queue = deque([start])
    while queue:
        here = queue.popleft()
        print('at', here)
        if here == goal:
            break
        for near in graph[here]:
            if near not in came_from:
                came_from[near] = here
                queue.append(near)
    if goal not in came_from:
        return None
    way = [goal]
    while way[-1] != start:
        way.append(came_from[way[-1]])
    return way[::-1]

print(fewest_stops(graph,
                   'Home', 'Harbour'))
`)}
<p>This is <b>breadth-first search</b>, BFS. Each vertex enters the queue once, and each edge is looked at once from either end. So the cost is O(V + E), as much as reading the graph.</p>
<p><b>Why is it the fewest stops?</b> Places leave the queue in order of their distance: first distance 0, then all of distance 1, then all of 2. So when a place is reached for the first time, no shorter way can come later.</p>
<p><b>Mark a place when it enters the queue,</b> not when it leaves. Otherwise the same place can enter many times before its turn comes.</p>${tryit('Two people are connected if they have acted in the same film. How do you find the shortest chain between two actors?', 'The actors are the vertices, and a common film is an edge. BFS from one of them until the other is reached. Store the film with the edge, so that you can print the chain.')}${more(`${a(RB_ + 'a-star/introduction.html', 'Red Blob Games: Introduction to A*')} begins with BFS, with pictures that you can change. F4-5 is your own version.`)}

<h3>3. Going deep: depth-first search</h3>
<p>The other way to explore is how most people go through a maze. Go on as far as you can. When there is nothing new, go one step back and try the next way. This is <b>depth-first search</b>, DFS. It visits everything that can be reached, also in O(V + E). It does <b>not</b> find the shortest way.</p>
<p>Its strength is something else: it knows when it is <b>finished</b> with a vertex, that is, when everything behind it has been seen. Use this to put tasks in order.</p>
<p>You want to get dressed. An arrow means “before”: socks → shoes, trousers → shoes, trousers → belt, shirt → belt, shirt → jacket, belt → jacket. In which order do you put them on?</p>
<p>Start anywhere and go deep. Write each thing down when it is finished. A thing is finished only after everything that must come later. So the list is the wrong way round. Reverse it.</p>${run('Is the order right? Check each arrow.', `
later = {
 'socks': ['shoes'],
 'trousers': ['shoes', 'belt'],
 'shirt': ['belt', 'jacket'],
 'belt': ['jacket'],
 'shoes': [], 'jacket': []}

finished = []
state = {}      # open, then done

def visit(x, path):
    if state.get(x) == 'done':
        return
    if state.get(x) == 'open':
        loop = path[path.index(x):]
        raise ValueError(
            ' -> '.join(loop + [x]))
    state[x] = 'open'
    for y in later[x]:
        visit(y, path + [x])
    state[x] = 'done'
    finished.append(x)

for x in later:
    visit(x, [])
print(finished[::-1])

later['jacket'].append('trousers')
state, finished = {}, []
try:
    for x in later:
        visit(x, [])
except ValueError as e:
    print('impossible:', e)
`)}
<p>Such an order is called a <b>topological order</b>. It exists exactly if the arrows never lead in a circle. A directed graph without circles is a <b>DAG</b>, for directed acyclic graph.</p>
<p>The second part of the program adds an arrow from jacket to trousers. Now there is a circle, and DFS finds it: it meets a vertex that is still open, so it has come back to its own path. And it can say <b>which</b> circle. “trousers → belt → jacket → trousers” helps the person who has to repair it. “Cycle detected” doesn’t.</p>
<p><b>Why does the reversed order work?</b> Take any arrow from u to v. If DFS comes to u first, it goes on to v before it finishes u. If it comes to v first, it can’t get from v to u, since that would close a circle. In both cases v is finished before u, so after reversing, u stands first.</p>
<p>Your build tool does this, and so do package managers, spreadsheets and the module loader of your browser.</p>
<p><b>A warning.</b> This program calls itself, and Python allows about 1,000 calls inside each other. A chain of 100,000 tasks would stop it. For real data, keep your own list of what is open, as the lab asks.</p>${tryit('A changed file makes everything old that is built from it. Which search finds what must be rebuilt?', 'Any search from the changed file along the arrows “is used by”. In which order to rebuild? In topological order, so that each thing is built after all it needs. That is F4-4.')}${more(`${a('https://visualgo.net/en/dfsbfs', 'both searches in motion')}.`)}

<h3>4. Another way to put tasks in order</h3>
<p>There is a second method, and many people find it easier. Count for each task how many others must come before it. Those with 0 can start. Take one, write it down, and lower the count of everything that waited for it. Whatever gets to 0 can start next.</p>
<p>Do it with the clothes. Counts: socks 0, trousers 0, shirt 0, shoes 2, belt 2, jacket 2. Take socks: shoes 1. Take trousers: shoes 0, belt 1. Take shirt: belt 0, jacket 1. Take shoes. Take belt: jacket 0. Take jacket. Done.</p>
<p>This is <b>Kahn’s algorithm</b>. If nothing is at 0 and tasks are left, there is a circle: each of those left waits for another one that is left. It has one more advantage. Everything that is at 0 at the same time can be done at the same time, by several workers.</p>${tryit('Which of the clothes could three people put on you at the same moment, at the start?', 'Socks, trousers and shirt: all three have the count 0. (Whether that is comfortable is another question.)')}

<h3>5. The quickest way: Dijkstra</h3>
<p>Fewest stops isn’t the same as quickest. From Home to Tower, two stops lead over Bridge (4 + 1 = 5 minutes) or over Mill (2 + 7 = 9).</p>
<p>The idea of BFS still works if we change one thing: always go on from the place that can be reached <b>soonest</b>, and not from the one with the fewest stops. By hand, from Home:</p>${tb(['Go on from', 'What we learn', 'Known times afterwards'], ['Home, 0', 'Bridge 4, Mill 2', 'Mill 2, Bridge 4'], ['Mill, 2', 'Tower 2 + 7 = 9', 'Bridge 4, Tower 9'], ['Bridge, 4', 'Park 4 + 3 = 7. Tower 4 + 1 = 5, better than 9', 'Tower 5, Park 7'], ['Tower, 5', 'Harbour 5 + 2 = 7', 'Park 7, Harbour 7'], ['Park, 7', 'Harbour 7 + 6 = 13, no better', 'Harbour 7'], ['Harbour, 7', '', ''])}
<p>In the third row, Tower gets a better time than it had. This step has a name. To <b>relax</b> an edge means: if going over it gives a better time, write down the better time.</p>
<p>“Always the one that can be reached soonest” is a job for a heap (F3, section 12). One detail: when Tower gets better, the old entry 9 is still in the heap. We leave it there, put in a new one with 5, and skip the old one when it comes out later.</p>${run('What does the program print for a place that can’t be reached?', `
import heapq
graph = {
 'Home': {'Bridge': 4, 'Mill': 2},
 'Bridge': {'Home': 4, 'Park': 3,
            'Tower': 1},
 'Park': {'Bridge': 3, 'Harbour': 6},
 'Mill': {'Home': 2, 'Tower': 7},
 'Tower': {'Bridge': 1, 'Mill': 7,
           'Harbour': 2},
 'Harbour': {'Park': 6, 'Tower': 2},
 'Island': {}}

def quickest(graph, start):
    best = {start: 0}
    heap = [(0, start)]
    while heap:
        t, here = heapq.heappop(heap)
        if t > best[here]:
            print('skip', here, t)
            continue
        for near, m in graph[here].items():
            if t + m < best.get(
                    near, float('inf')):
                best[near] = t + m
                heapq.heappush(
                    heap, (t + m, near))
    return best

times = quickest(graph, 'Home')
print(times)
print(times.get('Island', 'no way'))
`)}
<p>This is <b>Dijkstra’s algorithm</b>, by Edsger Dijkstra, from 1959. With this heap it costs O((V + E) log V).</p>
<p><b>Why is a time final when it leaves the heap?</b> Suppose Tower leaves with 5, and there were a quicker way. That way would have to pass through some place that is still in the heap. But every time in the heap is at least 5, and going on from there only adds minutes. So it can’t be quicker.</p>
<p>The proof uses “going on only adds”. With <b>negative</b> weights that is false, and the algorithm gives wrong answers without any message. Negative weights are rare on maps. They appear with money: an edge that earns something.</p>${tryit('A graph has the edges A→B 2, A→C 5, C→B −4. What does Dijkstra say about B, and what is right?', 'B leaves the heap first with 2 and counts as final. But the way over C costs 5 − 4 = 1. (The program above would correct B later, since it doesn’t mark places as final. Then what comes after B may be done twice, and with other graphs very many times.)')}${more(`the same page of ${a(RB_ + 'a-star/introduction.html', 'Red Blob Games')} goes on to A*, which also looks in the direction of the goal.`)}

<h3>6. Which shortest-path method?</h3>
<p>All of them keep the best time known so far and relax edges until nothing gets better. They differ only in the order in which they relax.</p>
<ul><li><b>All edges cost the same:</b> BFS. O(V + E).</li>
<li><b>No circles (a DAG), any weights:</b> go through the vertices in topological order, and relax the edges out of each. When you come to a vertex, all ways to it have been looked at. O(V + E). It is faster than Dijkstra and allows negative weights.</li>
<li><b>Weights of 0 or more:</b> Dijkstra. O((V + E) log V).</li>
<li><b>Negative weights and circles:</b> <b>Bellman–Ford</b>. Relax all edges, and repeat that V − 1 times. O(V × E).</li></ul>
<p>Why V − 1 rounds? After one round, all best ways with one edge are right. After two, those with two edges. A way that visits no place twice has at most V − 1 edges.</p>
<p>And if something still gets better in round V? Then there is a circle whose weights add up to less than 0. You could go round it for ever and pay less each time, so no shortest way exists. That isn’t only a nuisance. If the vertices are currencies and the edges exchange rates (as logarithms, with the sign turned), such a circle is a way to make money by exchanging it round.</p>${tryit('Dates in a project: each task has a length, and arrows say what comes before. How do you find the longest chain, which decides when the project ends?', 'It is a DAG. Go through it in topological order, and keep the largest sum in place of the smallest. In a graph with circles, finding the longest way is a hard problem (section 14). Without circles it is linear.')}

<h3>7. The way between all pairs</h3>
<p>Sometimes you need the distance from every place to every other, for example for a table of fares. With weights of 0 or more, run Dijkstra once from each place.</p>
<p>A second method has the shortest program of all. Allow the ways to pass through more and more places. At first no place in between is allowed, so only direct connections count. Then allow Home in between, then also Bridge, and so on. Each time ask for every pair: is it shorter to go through the new place k?</p><pre>
for k in places:
    for a in places:
        for b in places:
            d[a][b] = min(d[a][b],
                 d[a][k] + d[k][b])
</pre>
<p>This is <b>Floyd–Warshall</b>. Three loops, so O(V³). For 200 places that is 8 million steps, which is fine. For 100,000 places it is hopeless. The loop over k must be the outer one, since a round uses the finished results of the round before.</p>
<p><b>Negative weights and few edges.</b> Dijkstra would be faster, but it can’t take negative weights. <b>Johnson’s algorithm</b> removes them first. Adding 10 to every edge would be wrong, because a way with more edges would get more. Instead give each vertex v a number h(v), and change every edge from u to v like this:</p>
<div class="scroll eq"><span>new weight = old weight + h(u) − h(v)</span></div>
<p>Go along a way from s to t and add up. Each vertex in between is added once and subtracted once. What is left is the old length plus h(s) − h(t). Every way from s to t changes by the same amount, so the shortest is still the shortest.</p>
<p>Which h makes all edges at least 0? Add one more vertex with an edge of weight 0 to every other, and let h(v) be the distance from it, found with Bellman–Ford. A distance has the property h(v) ≤ h(u) + weight, because otherwise the way over u would be shorter. Moved to one side, that says: the new weight is at least 0.</p>
<p>The same distances solve timetables. “B starts at least 3 days after A” is a condition between two numbers, and it can be drawn as an edge. The distances then satisfy all conditions. If there is a circle below 0, the conditions on it contradict each other, and the circle names them.</p>${tryit('In Floyd–Warshall, how do you see that there is a circle with a negative sum?', 'The distance of some place to itself, which begins at 0, falls below 0.')}

<h3>8. Connecting everything as cheaply as possible</h3>
<p>Another question about the same map. The tracks are old, and only as many as necessary will be repaired, so that every place can still be reached. Which ones, if the numbers are now costs?</p>
<p>To connect 6 places you need 5 tracks. More would make a circle, and in a circle one track is always unnecessary. Such a choice is a <b>spanning tree</b>, and the cheapest is a <b>minimum spanning tree</b>.</p>
<p><b>Kruskal’s way:</b> take the tracks from the cheapest to the dearest. Keep a track if it connects two parts that aren’t connected yet. Otherwise leave it out.</p>${tb(['Track', 'Cost', 'Keep?'], ['Bridge–Tower', '1', 'yes'], ['Home–Mill', '2', 'yes'], ['Tower–Harbour', '2', 'yes'], ['Bridge–Park', '3', 'yes'], ['Home–Bridge', '4', 'yes, and now all six are connected'], ['Park–Harbour', '6', 'no'], ['Mill–Tower', '7', 'no'])}
<p>The sum is 12. A method that takes what looks best at the moment, and never takes it back, is called <b>greedy</b>. Often that is wrong. Here it can be proved right. Divide the places into two groups in any way. Some track must connect the groups. Suppose the best tree uses a dearer one than the cheapest. Put the cheapest in: now there is a circle that crosses between the groups twice. Take the dearer one out. Everything is still connected, and it costs less.</p>
<p><b>Are these two connected already?</b> For this there is a small structure, <b>union–find</b>. Each part has a leader. Every place points to another place in its part, and following the pointers leads to the leader. Two places are in the same part if they have the same leader. To join two parts, let one leader point to the other.</p>${run('How many steps does find take at most, in a part with 6 places?', `
leader = {}

def find(x):
    leader.setdefault(x, x)
    while leader[x] != x:
        x = leader[x]
    return x

tracks = [
    (4, 'Home', 'Bridge'),
    (3, 'Bridge', 'Park'),
    (2, 'Home', 'Mill'),
    (1, 'Bridge', 'Tower'),
    (6, 'Park', 'Harbour'),
    (7, 'Mill', 'Tower'),
    (2, 'Tower', 'Harbour')]
total = 0
for cost, a, b in sorted(tracks):
    ra, rb = find(a), find(b)
    if ra == rb:
        print('leave out', a, b)
        continue
    leader[ra] = rb
    total += cost
    print('keep', a, b)
print('cost', total)
`)}
<p>The pointers can form a long row, and then find is slow. Two small repairs help. Let the leader of the <b>smaller</b> part point to that of the larger. And after each find, let every place on the way point directly to the leader. With both, the cost of one operation is practically constant: at most about 4 steps on average for any number of places that fits into this universe.</p>
<p><b>Prim’s way</b> begins in one place and always adds the cheapest track that leads out of what is connected. It is Dijkstra’s program with one change: the heap is ordered by the cost of the track, and not by the time from the start.</p>${tryit('Does the cheapest net also contain the quickest way from Home to every place?', 'Not in general. Here it does for Tower, but change Home–Tower into a direct track of 4.5: the quickest way would use it, and the cheapest net wouldn’t, since the places are already connected by cheaper ones.')}

<h3>9. Trees that keep things in order</h3>
<p>F3 left a gap. A sorted list finds quickly and adds slowly. A <b>binary search tree</b> does both quickly.</p>
<p>Each node has a key, and up to two children. The rule: everything on the left is smaller, and everything on the right is larger.</p><pre>
          8
        /   \\
       3     10
      / \\      \\
     1   6      14
</pre>
<p><b>Find 6:</b> smaller than 8, go left. Larger than 3, go right. Found. <b>Add 7:</b> search for it. Left at 8, right at 3, right at 6, and there is nothing: that is its place. Each step goes one level down, so the cost is the <b>height</b> of the tree.</p>
<p><b>All in order:</b> first the left part, then the node, then the right part, with the same rule inside each part. This gives 1, 3, 6, 8, 10, 14.</p>
<p>The trouble: add 1, 2, 3, 4, 5 in this order. Each goes to the right of the one before. The tree is a row, and finding is O(n). Data that is already sorted, the best case for a list, is the worst case here.</p>${run('1,000 keys: how high is the tree if they come in order, and how high if they are mixed?', `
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
        level = [c for n in level
                 for c in n[1:] if c]
    return h

for name in ('in order', 'mixed'):
    keys = list(range(1000))
    if name == 'mixed':
        random.shuffle(keys)
    tree = None
    for k in keys:
        tree = add(tree, k)
    print(name, height(tree))
`)}
<p>The best possible height for 1,000 keys is 9.</p>
<p><b>To remove</b> a node with two children, put the next larger key into its place. That is the first one of its right part. It has no left child, so taking it away there is easy.</p>${tryit('How do you find the next larger key after 6 in the tree above?', 'Search for 6, and remember the last node at which you went left. That is 8. (If 6 had a right part, the answer would be the smallest key in it.)')}${more(`${a('https://visualgo.net/en/bst', 'search trees in motion')}, with the balanced kind of the next section under “AVL”.`)}

<h3>10. Keeping a tree low</h3>
<p>A small change of shape can make a tree lower without disturbing the order. It is called a <b>rotation</b>:</p><pre>
      D                 B
     / \\              / \\
    B   E    ◄──►    A   D
   / \\                  / \\
  A   C                 C   E
</pre>
<p>Read both in order: A B C D E each time. Only a fixed number of pointers changes, so it costs O(1).</p>
<p>An <b>AVL tree</b> (Adelson-Velsky and Landis, 1962) has one more rule: at every node, the heights of the left and the right part differ by at most 1. After adding or removing a key, go back up the path, and repair each node where the difference is 2:</p>
<ul><li>Is the tall part on the <b>outside</b>? One rotation lifts it.</li><li>Is it on the <b>inside</b>? One rotation would only move it from one side to the other. First rotate the child, which brings the tall part to the outside. Then rotate the node.</li></ul>
<p>After adding a key, one repair is enough. After removing one, several nodes on the path may need it.</p>
<p><b>How low does that keep it?</b> Ask the other way round: how few nodes can a tree of height h have? Its root has one part of height h − 1, and the other may be one lower, h − 2. So F(h) = 1 + F(h − 1) + F(h − 2), with F(0) = 1 and F(1) = 2. That gives 1, 2, 4, 7, 12, 20, 33, … It more than doubles every two levels, so the height is at most 2 log₂ n. For a million keys the exact limit is 27, and a perfect tree would have 19.</p>
<p><b>Nodes that know more.</b> To check the rule quickly, each node stores the height of its part. In the same way it can store how many keys are in it: 1 + the size of the left + the size of the right. Then “which is the 500th key?” and “at which place is this score?” take O(log n). In general, a node can store anything that can be computed from its own key and what its two children store. After a change, only the nodes on one path have to be computed again.</p>${tryit('Can each node store its place in the whole order?', 'It could be stored but not kept right cheaply: adding one key at the front would change the place of every other. The size of its part changes for the nodes on one path only, and the place can be computed from the sizes on the way down.')}${more(`databases use trees with hundreds of children for each node: module <a href="#res-B2">B2</a>. The trees in C++’s std::map and Java’s TreeMap are ${a(W + 'Red%E2%80%93black_tree', 'red–black trees')}, a relative of AVL.`)}

<h3>11. Answers that build on smaller answers</h3>
<p>You climb a staircase, one or two steps at a time. How many ways are there to climb 10 steps?</p>
<p>Don’t think about 10. Think about the <b>last move</b>. It came from step 9 or from step 8. So the ways to 10 are the ways to 9 plus the ways to 8:</p>
<div class="scroll eq"><span>ways(n) = ways(n − 1) + ways(n − 2)</span></div>
<p>with ways(0) = 1, standing still, and ways(1) = 1. That is a program already:</p>${run('How many calls for 10 steps? And for 25?', `
from functools import cache
calls = 0

def ways(n):
    global calls
    calls += 1
    if n < 2:
        return 1
    return ways(n - 1) + ways(n - 2)

for n in (10, 20, 25):
    calls = 0
    print(n, ways(n), 'calls', calls)

@cache
def ways2(n):
    global calls
    calls += 1
    if n < 2:
        return 1
    return ways2(n-1) + ways2(n-2)

calls = 0
print(90, ways2(90), 'calls', calls)
`)}
<p>The first version is hopeless for 90, because it computes the same things again and again. ways(8) is needed by ways(10) and by ways(9), and each of them computes it anew. The second version writes down every answer and never computes one twice. That is all <b>dynamic programming</b> is: solve a problem by smaller ones of the same kind, and <b>remember the answers</b>.</p>
<p>It can also be written as a loop that fills a table from the small answers to the large: ways[0], ways[1], ways[2], and so on. Both do the same work.</p>
<p>The hard part isn’t the program. It is finding the smaller problems. 6.006 has a recipe with six points, and their first letters make the name SRT BOT. For the stairs:</p>${tb(['Point', 'For the stairs'], ['<b>S</b>ubproblems, in words', 'ways(i) is the number of ways to climb the first i steps'], ['<b>R</b>elate them', 'the last move came from i − 1 or i − 2, so add both'], ['<b>T</b>opological order', 'from small i to large: each needs only smaller ones'], ['<b>B</b>ase cases', 'ways(0) = ways(1) = 1'], ['<b>O</b>riginal problem', 'ways(n)'], ['<b>T</b>ime', 'n subproblems with one addition each: O(n)'])}
<p>In an interview, say the first two points aloud before you write any code. Most mistakes are made there.</p>${tryit('Coins of 1, 3 and 4. What is the smallest number of coins for 6? First take the largest coin each time, then find the subproblem.', 'Largest first gives 4 + 1 + 1, three coins. But 3 + 3 is two. So being greedy is wrong here. Let coins(i) be the smallest number for the sum i. The last coin was 1, 3 or 4: coins(i) = 1 + the smallest of coins(i − 1), coins(i − 3), coins(i − 4), and coins(0) = 0. F4-3 is this program.')}${more(`${a(PY + 'library/functools.html#functools.cache', 'functools.cache')}. The name has little to do with programming: ${a(W + 'Dynamic_programming#History_of_the_name', 'where it comes from')}.`)}

<h3>12. Comparing two texts</h3>
<p>What did somebody change between two versions of a file? Git and every review page show it, and behind it is this question: what is the <b>longest common subsequence</b> of two texts? A subsequence may leave things out, but keeps the order. For “planets” and “patents” it is “pants”, for example: 5 letters. Lines work the same way as letters.</p>
<p>Look at the first letter of each. <b>If they are equal</b>, use them, and go on with the rest of both. <b>If not</b>, at least one of them isn’t used. Try both: leave out the first letter of one, or that of the other, and take the better result.</p>
<p>So the subproblem is: “the longest one for the end of A from i on, and the end of B from j on”. There are |A| × |B| of them, with a fixed number of steps for each.</p>${run('What is the longest common subsequence of your first name and your last name?', `
from functools import cache

def common(a, b):
    @cache
    def best(i, j):
        if i == len(a) or j == len(b):
            return ''
        if a[i] == b[j]:
            return a[i] + best(i+1, j+1)
        x = best(i + 1, j)
        y = best(i, j + 1)
        return x if len(x) >= len(y) else y
    return best(0, 0)

print(common('planets', 'patents'))
old = 'the cat sat on the mat'
new = 'the cat lay on a mat'
first = lambda t: ''.join(
    w[0] for w in t.split())
print(common(first(old), first(new)))
`)}
<p>(The second part compares only the first letters of the words. Comparing whole words needs lists in place of texts. Change the program so that it does.)</p>
<p><b>When the subproblem knows too little.</b> Find the longest rising sequence in 3, 1, 4, 1, 5, 9, 2, 6. The first idea is best(i), the longest in the end from i on. But can 4 be put in front of it? You can’t tell, because best(i) doesn’t say with which number it begins. So ask a sharper question: best(i) is the longest one that <b>begins with number i</b>. Then you can compare: 4 may stand before 5 but not before 2.</p>
<p>That is the most useful trick in this field. If you can’t relate the subproblems, something is missing in them. Add it to the question. The price is more subproblems. An example: you play notes on a keyboard, and moving from one finger to another costs effort. “The easiest way to play from note i on” doesn’t say with which finger it begins. “From note i on, <b>beginning with finger f</b>” does, and has five times as many subproblems.</p>${tryit('Find the longest rising sequence in 3, 1, 4, 1, 5, 9, 2, 6 by hand, from the right to the left.', '6: 1. 2: 2 (2, 6). 9: 1. 5: 2 (5, 9 or 5, 6). 1: 3 (1, 5, 9). 4: 3 (4, 5, 9). 1: 4 (1, 4, 5, 9). 3: 4 (3, 4, 5, 9). The answer is 4.')}${more(`${a('https://blog.jcoglan.com/2017/02/12/the-myers-diff-algorithm-part-1/', 'how Git compares files')}, a series on a faster method for the same question.`)}

<h3>13. Two more examples of good questions</h3>
<p><b>Which part is done last?</b> Put brackets into 2 × 3 + 4 × 5 so that the result is as large as possible. Some operation is done last, and it divides the row into a left and a right part. Try each. Is it enough to make both parts as large as possible? With negative numbers it isn’t: (−3) × (−5) is large because both are small. So compute for each piece of the row two answers, the largest and the smallest. There are about n² pieces with up to n places to divide: O(n³).</p>
<p><b>Packing a bag.</b> Each thing has a weight and a value, the bag carries S kilograms, and each thing can be taken once. Let best(i, s) be the largest value from the first i things with s kilograms of room. The last thing stays out: best(i − 1, s). Or it goes in: its value + best(i − 1, s − its weight). This is the <b>knapsack problem</b>, and it takes O(n × S) steps.</p>
<p>That looks harmless. But S is a <b>number</b> and not a size. If S is given in grams in place of kilograms, the bag is the same, and the table is 1,000 times larger. Ten more binary digits in S make it 1,024 times larger. Such a cost is called <b>pseudopolynomial</b>: fine for small numbers, and hopeless for large ones.</p>${tryit('A shop has 40 products and a budget of 500 dollars. Is knapsack a good method? And if the prices are in cents?', '40 × 500 = 20,000 steps, no problem. In cents 40 × 50,000 = 2 million, still fine. With a budget of 10 million dollars in cents it is 40,000 million, and you need another idea, such as a good answer in place of the best (F5).')}

<h3>14. Problems that nobody can solve quickly</h3>
<p>For the full bag, with large numbers, nobody knows a quick method. Many problems are like this: the shortest round through many towns, a timetable for a school, putting jobs on machines. They have something in common. A solution is <b>hard to find and easy to check</b>. If somebody hands you a timetable, you can see in a minute whether two classes are in one room.</p>
<p>Two names for this. Both speak of questions with the answer yes or no.</p>
<ul><li><b>P</b>: the questions that a program can answer in polynomial time, which means at most n, n², n³ or some other fixed power.</li><li><b>NP</b>: the questions for which a <b>yes can be proved</b> with something that is quick to check. This something is called a certificate. For the timetable it is the timetable. (NP doesn’t mean “not polynomial”.)</li></ul>
<p>Everything in P is also in NP. Whether NP is larger is the most famous open question of computer science. Most people in the field believe that it is.</p>
<p>What is known is how the hard problems hang together. A <b>reduction</b> turns every example of problem A into an example of problem B with the same answer. So if you could solve B quickly, you could solve A quickly. Or the other way round: <b>if A is hard, B is hard too</b>.</p>
<p>An example. A: can these numbers be divided into two groups with equal sums? Turn it into a bag: each number becomes a thing whose weight and value are both that number, and the bag carries half of the whole sum. The bag can be filled to exactly half if and only if the groups exist. A is known to be hard. So the bag is hard as well.</p>
<p>A problem to which <b>every</b> problem in NP can be reduced is called <b>NP-hard</b>, and if it is in NP itself, <b>NP-complete</b>. A quick method for one of them would be a quick method for all.</p>
<p><b>What to do with this at work.</b> If a problem resists you, look for a known hard one that can be turned into it. If you find one, stop looking for a method that is quick, exact, and works for every input. Ask instead: are my numbers small? Are my inputs special? Is a good answer enough? F5 goes on from here.</p>
<p>Mind the direction. That your problem can be turned into the bag shows nothing about yours, since easy things can be made complicated. The hard one must be turned into yours.</p>${tryit('Your colleague says: “Our sorting problem is NP-hard, because I can solve it with a program for timetables.” What is wrong?', 'The direction. This shows that timetables are at least as hard as sorting, which nobody doubts. To show that sorting is hard, a hard problem would have to be turned into sorting.')}${more(`${a('https://www.claymath.org/millennium/p-vs-np/', 'P against NP')}: there is a prize of a million dollars. And ${a(W + 'List_of_NP-complete_problems', 'a list of NP-complete problems')}, for finding a relative of yours.`)}

<h3>15. How to recognise the method</h3>${tb(['You read in the task', 'Think of'], ['fewest steps, moves, changes', 'BFS'], ['cheapest, quickest, with weights', 'Dijkstra'], ['before, depends on, order of tasks', 'topological order'], ['is everything connected, groups, islands', 'BFS or DFS from each unseen vertex, or union–find'], ['connect everything at least cost', 'minimum spanning tree'], ['how many ways, best choice, longest', 'dynamic programming'], ['the k-th, the next larger, how many below', 'a balanced tree with sizes'], ['choose the best set, no quick method in sight', 'is it NP-hard? How small are the numbers?'])}
<p>The first question is always: <b>what are the vertices, and what are the edges?</b> Sometimes a vertex is more than a place. In a maze with a key and a door, a vertex is “this field, with the key” or “this field, without it”. Then a plain BFS solves it.</p>${tryit('Change “cold” into “warm”, one letter at a time, so that each step is an English word. What are vertices and edges, and which method?', 'Vertices: words of four letters. An edge: two words that differ in one letter. The fewest changes: BFS. For example cold, cord, card, ward, warm.')}

<h3>16. Mistakes in the sources</h3>
<p>The notes of 6.006 are very good, and still worth checking. These were found by running them. Finding out why is a good exercise.</p>
<ul><li>Recitation 11 has a graph on which relaxing in a bad order takes very many steps, and gives T(n) = 3 + 2T(n − 2). One section fewer remains each time, and not two, so it is T(n) = 3 + 2T(n − 1) = 3(2ⁿ − 1). Ten sections take 3,069 steps.</li><li>Recitation 16’s program for the distance between two texts makes a table with the two lengths exchanged. With different lengths it can stop with an error.</li><li>Recitation 8’s first program that removes the largest item exchanges it with a place one behind the end of the list.</li><li>Lecture 18 gives the base case of subset sum for x(0, t). With ends of the list as subproblems, the place where nothing is left is x(n, t).</li></ul>

<h3>17. Experiments and homework</h3>
<p>Write down what you expect before each experiment.</p>
<ol><li><b>A stack in place of the queue.</b> In section 2, take from the end with <code>pop()</code>. Which way does it find now? Is it the shortest?</li><li><b>Break Dijkstra.</b> In section 5, make one edge negative, in one direction only. Compare with trying all ways by hand.</li><li><b>Without the tricks.</b> In section 8, join 1,000 places in a row, and count the steps of find. Then let the smaller part point to the larger, and count again.</li><li><b>Follow the memory.</b> In section 11, print n in each call of ways2. In which order are the answers finished?</li></ol>
<p>Homework, on paper or in your own files:</p>
<ol><li>Draw a graph of your own life with at least 12 vertices: people, places, or the files of a project. Write down three questions that a method of this module can answer.</li><li>Do Dijkstra by hand on your map from F4-12, with the table of section 5. Then compare with your program.</li><li>Write the six points of SRT BOT for F4-3 before you open the editor.</li><li>In your renderer: <a href="#case-19">case 19</a> has a conversation, which is a graph. Prove with a search that every stop can be reached. In <a href="#case-25">case 25</a>, why are the parents stored before the children?</li></ol>

<h3>18. Explain it to an interviewer</h3>
<p>Say the answer aloud before you open it: how it works, an example, what it costs, and when it fails.</p>${ask('When do you use BFS, and when DFS?', 'Both visit everything that can be reached, in O(V + E). BFS goes level by level, so it finds ways with the fewest edges. DFS goes deep first, and knows when it has finished a vertex, which gives topological orders and finds circles. BFS can need a lot of memory for a wide graph, and DFS for a deep one. With weights, neither finds the cheapest way.', 'Write BFS now. When do you mark a vertex as seen, and why?')}${ask('Why does Dijkstra fail with negative weights?', 'It treats a vertex as final when it has the smallest time of all that are waiting. That is right only if going on can’t make a way cheaper. A negative edge can. Then I use Bellman–Ford, or, if there are no circles, relax in topological order.', 'What if there is a circle with a negative sum? How do you find it?')}${ask('How do you approach a dynamic programming problem?', 'I say the subproblem in one sentence, and check that its answer is enough to build the larger one. I ask what the last or first decision was, and try all possibilities for it. Then base cases, the order, and the cost: number of subproblems times the work for each. I write it with memory first, test it against trying everything on small inputs, and make a table of it only if I need the speed or the memory.', 'How would you also return the solution and not only its value? Can you use less memory?')}${ask('Design the part of a build tool that decides what to rebuild.', 'Files and results are the vertices, “is made from” the edges. When a file changes, a search along the reversed edges finds everything that depends on it. I rebuild those in topological order, and independent ones at the same time. I compare the content by hash, so that a step whose inputs came out the same is skipped. A circle is an error, and I print it.', 'How do you find dependencies that nobody has declared? Where do you store the hashes?')}

<h3>19. The labs</h3>
<p><code>lab/graphlab/</code> (Python) has four parts. <b>Part 1:</b> BFS, a full DFS that returns an order or the circle, and what must be rebuilt after a change, all without functions that call themselves. <b>Part 2:</b> shortest ways in a DAG, Bellman–Ford and Dijkstra. The checker compares them with Floyd–Warshall. <b>Part 3:</b> union–find with both repairs, and Kruskal. <b>Part 4:</b> the longest common subsequence, the longest rising sequence, a bowling game and coins, compared with trying everything.</p>
<p><code>lab/treelab/</code> (Python) continues. <b>Part 1:</b> an AVL tree. The checker looks at the whole tree after every step, and counts rotations and comparisons. <b>Part 2:</b> the same tree as a list, with sums. <b>Part 3:</b> Floyd–Warshall with the ways, and Johnson. <b>Part 4:</b> brackets, fingers, the bag, the reduction of section 14, and a checker for certificates that must refuse every false proof.</p>`
});
}
