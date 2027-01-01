// F5 as a book (CP-0052). See book1.js. The measured numbers come from the older text.
{
const { run, more, a, ask, OLD, box, c, tab } = window.BOOKKIT;
const o = OLD('F5');

BOOK('F5', {
why: `A van has twenty stops to make and should be back in the evening. Which round is the shortest? There are sixty quadrillion of them, and nobody in the world knows a way to find the best one that’s always quick. The van has to leave at eight all the same. In this module you write a planner that finds a good round in no time, and that also tells you how good: “at most 9 percent longer than the best, whichever that is”. How can you know that, without knowing the best one? That’s the most interesting trick in here. Before that you’ll meet rules that sound right and aren’t, coins that do better than careful plans, and water pipes that can tell you who should get which job. It follows MIT’s 6.046, Design and Analysis of Algorithms, and it needs F3 and F4.`,

order: '1 2 3 4 5 6 7 F5-1 8 9 10 F5-2 11 12 13 14 F5-3 15 16 17 18 19 20 21 F5-4 F5-5 22 F5-7 23 24 F5-6 v',

lesson: `
<h3>1. A friend’s advice</h3>
<p>You have one room, and lots of people want it. Each has a time when he’d start and one when he’d be finished. You’d like to fit in as many as possible. A friend says: “Take the short ones first. They use up the least time.”</p>
<p>That sounds right. Before you go on, try to find three meetings for which it’s bad advice. It’s good practice, and it only takes three.</p>
${run('Which rule gives 2 meetings, and which gives 1?', `
meetings = [(0, 5), (4, 7), (6, 11)]

def plan(order):
    taken = []
    for m in sorted(meetings, key=order):
        if all(m[1] <= t[0] or
               m[0] >= t[1]
               for t in taken):
            taken.append(m)
    return taken

print('shortest first',
      plan(lambda m: m[1] - m[0]))
print('ends first    ',
      plan(lambda m: m[1]))
`)}
<p>The short one sits in the middle and blocks both of the others. One example, and the rule’s finished. It doesn’t matter how often it’s right.</p>
<p>The other rule, “take whoever’s done first”, did well. Is it always right? Here an example doesn’t help you. A thousand don’t either.</p>

<h3>2. Three thousand days</h3>
<p>Well, let’s see what a thousand do. I made up 3,000 days with ten meetings each and let four sensible rules compete. How often did each of them miss the best?</p>
${tab(['Take the one that …', 'Missed the best'], [['starts first', '1,335 times'], ['is shortest', '165 times'], ['gets in the way of the fewest others', 'never'], ['ends first', 'never']])}
<p>Two of them got through without a single mistake. One of these two is wrong.</p>
<p>Take four meetings that fit together perfectly: 0 to 3, 3 to 6, 6 to 9, 9 to 12. Add one from 5 to 7. It’s in the way of two. Then pile up a few on both sides, 2 to 4 three times and 8 to 10 three times, so that all the good ones are in the way of more than two. Now the rule takes the one from 5 to 7, and there goes your perfect day.</p>
<p>Three thousand tests didn’t find it. Random tests are wonderful for mistakes that happen often. This one needs eleven meetings that somebody has put there with bad intentions.</p>

<h3>3. Swap it</h3>
<p>So the last rule needs a reason. Here it is.</p>
<p>Somebody shows me his best plan, and it doesn’t begin with the meeting that ends first. Fine. I take his first one out, and put mine in, the one that ends first. Does it get in anybody’s way? It can’t. It’s finished before his would have been, so everything that came after his still fits. He’s got just as many meetings as before. So there’s a best plan that begins like mine. Then look at the rest of the day, and do it again.</p>
<p>Nearly every proof for a simple rule goes like this. Take somebody else’s best solution, change it a little so that it looks more like yours, and show that it didn’t get worse. It’s known as an <b>exchange argument</b>, and a method that grabs whatever looks best and never takes it back is called <b>greedy</b>.</p>
<p>If you can’t find the swap, be suspicious. Maybe you’re just not seeing it. Or it’s like the rule with the fewest others, and it’s waiting for eleven meetings.</p>

<h3>4. Now they pay</h3>
<p>Change one little thing. Each meeting brings you some money, and you want to have as much as possible in the evening.</p>
<p>The swap breaks at once. My meeting ends earlier than yours, but yours pays more. So the greedy rule’s gone, and with it the whole beautiful argument. And “the most valuable first” is no good either:</p>
${box('0 to 3 pays 5, 2 to 5 pays 6, 4 to 7 pays 5. What’s best, and what does “the most valuable first” give?', 'The first and the third, 10 together. The most valuable one pays 6 and blocks both.')}
<p>You know what to do from F4. Sort them by when they end. Look at the last one. Either you leave it out, and then you want the best of all the others. Or you take it, and get its money, plus the best of those that are over before it starts. Take whichever is more. How many are over before it starts? They’re sorted, so you find that with halving.</p>
<p>Two problems, nearly the same words, and one is done with a rule and the other needs a table. You can’t see it from the outside.</p>

<h3>5. As few rooms as possible</h3>
<p>Another small change. All the meetings have to take place, and you want to rent as few rooms as you can. Go through them in the order in which they start. If a room’s free, use it. If not, open a new one.</p>
${run('How many rooms, at least? Look for the busiest moment first.', `
import heapq
meetings = [(9, 11), (9, 10), (10, 12),
            (10, 11), (11, 13)]
rooms = []       # when each gets free
for start, end in sorted(meetings):
    if rooms and rooms[0] <= start:
        heapq.heapreplace(rooms, end)
        print(start, end, 'reuses a room')
    else:
        heapq.heappush(rooms, end)
        print(start, end, 'opens room',
              len(rooms))
print(len(rooms), 'rooms')
`)}
<p>Is that really the fewest? Think of the moment when you open room number five. You only do that because four others are taken. So right now, five meetings are going on at the same time. Nobody on earth can put those into four rooms.</p>
<p>Look at what’s different about this argument. I didn’t compare myself with anyone else’s plan. I found something that <i>no</i> plan can beat, and I’m standing right on it. So I’m done. We’ll use this again and again until the end of the module, and it’s how you’ll be able to say “at most 9 percent” about a van.</p>

<h3>6. The middle one</h3>
<p>A million salaries, and you want the one in the middle, the <b>median</b>. You could sort them all, but that’s far more than you were asked for.</p>
<p>Take any one of them. Go through the others and put them on two piles, smaller and larger. If there are 700,000 on the smaller pile, then the middle one’s in there, and you can throw the other pile away. Do it again with what’s left.</p>
<p>If you’re lucky, about half disappears each time, and n + n/2 + n/4 and so on is 2n. If you’re unlucky it’s the smallest each time, and only one disappears. That’s ½n². And if you always take the first one, somebody will give you a list that’s sorted already, and you’ll be unlucky every single time.</p>
${run('The middle one of 1,001 numbers, without sorting. How many comparisons does it take?', `
import random
count = 0

def pick(a, i):     # i-th smallest
    global count
    p = random.choice(a)
    count += len(a)
    low = [x for x in a if x < p]
    same = [x for x in a if x == p]
    high = [x for x in a if x > p]
    if i < len(low):
        return pick(low, i)
    if i < len(low) + len(same):
        return p
    return pick(high,
                i - len(low) - len(same))

a = list(range(1001))
random.shuffle(a)
for _ in range(4):
    count = 0
    print(pick(a, 500), count)
`)}
<p>So choose it by chance. Now there’s no bad list any more. There are only bad coins, and your coins don’t know the list. Half of the time you’ll hit something in the middle half, and then at least a quarter is gone. (There’s also a way to do it without any luck, with groups of five. It’s a lovely proof, and in practice the coins are faster.)</p>
<p>And if you go on with <i>both</i> piles each time, in the end everything’s sorted. That’s <b>quicksort</b>.</p>

<h3>7. Two kinds of luck</h3>
<p>Run that program again. The number of comparisons jumps around. The answer’s always 500. So the luck is only in the time. Methods like that are called <b>Las Vegas</b>.</p>
<p>There’s a second kind, where it’s the other way round. Somebody has multiplied two big tables of numbers, A and B, and says that the result is C. You’d like to check. Doing it again takes n³ steps, for a thousand rows that’s a billion. Try this. Throw a coin for each column and write down a list r of zeros and ones. Work out B times r, and then A times that. And C times r. That’s three small multiplications, a few million steps. If C is right, the two results must agree.</p>
${run('One number in C is wrong. How often does one round notice?', `
import random
A = [[1, 2], [3, 4]]
B = [[5, 6], [7, 8]]
C = [[19, 22], [43, 51]]  # 50 is right

def times(M, v):
    return [sum(m * x for m, x
                in zip(row, v))
            for row in M]

def looks_right():
    r = [random.randrange(2)
         for _ in range(2)]
    return times(A, times(B, r)) \\
        == times(C, r)

seen = sum(not looks_right()
           for _ in range(1000))
print('noticed', seen, 'of 1000')
all10 = sum(all(looks_right()
                for _ in range(10))
            for _ in range(1000))
print('10 rounds miss it', all10,
      'times in 1000')
`)}
<p>It notices half of the time. The wrong number is in some column, and if the coin for this column says 0, it never enters into it. That sounds rather poor. But throw again, and you get a new chance. After twenty rounds you’ve missed it less than once in a million. This is a <b>Monte Carlo</b> method: always quick, and with a tiny chance of being wrong. You choose how tiny.</p>
<p>Would you use something that might be wrong? Your bank does. The primes for its locks are found like this.</p>

<h3>8. The express line</h3>
<p>You remember the trees in F4 that kept turning so as not to become a stick. It was a fair amount of work. Here’s another way to do the same job, and it’s so simple that it feels like cheating.</p>
<p>Take a sorted linked list. Finding something means going from one to the next, like a subway that stops everywhere. So build an express line above it that stops at every second station. And one above that, at every fourth. To get somewhere, take the fastest line as long as the next stop isn’t too far, then change to the one below.</p>
<p>And when a new station opens? You’d have to rebuild all the lines. So don’t plan them. For each new station, throw a coin. Heads, it also gets a stop on the line above. Heads again, on the one above that. Tails, and that’s it. Nothing ever gets rebuilt. It’s called a <b>skip list</b>, and there’s one inside Redis.</p>
<p>Why should that work? Go backwards, from where you ended up to the start. At each station, ask whether it has a stop one line higher. Half of the time it does, and then that’s where you came from. So on each line you spend about two steps, and there are about log₂ n lines. For 16,384 keys that’s 28. I measured 29.0.</p>
${more(`${a('https://redis.io/glossary/redis-sorted-sets/', 'What Redis does with them')}.`)}

<h3>9. No collisions at all</h3>
<p>The hash table in F3 had those short lists for when two keys wanted the same place. Usually they’re short. Suppose that you know all the keys from the start and they never change, like the words of a language or the keywords of Python. Can you build a table where nobody ever collides?</p>
<p>Make it huge. Put n keys into n² places. There are about ½n² pairs, and each has a chance of at most 1 in n² to collide. That’s half a collision on average. So at least every second rule that you draw is perfect. Draw one and test it. If it’s no good, draw again. It won’t take long.</p>
<p>But a thousand keys and a million places? That’s a lot of empty shelves. So do it in two steps. The first rule sends the keys into n groups, and most of those are tiny. Each group then gets a small table of its own, with k² places for its k keys and no collisions inside. Three keys, nine places. And if you add up all those little squares, it’s less than 2n on average.</p>
<p>So you have a table where every search takes exactly two steps, always, and it’s not even big. It’s called <b>perfect hashing</b>.</p>

<h3>10. What the coins do for you</h3>
<p>That was three times the same thing. The median, the express line, the table. Each time there was a careful way that takes a lot of thought to get right, and each time you could throw a coin instead and be just as good, with a tenth of the code.</p>
<p>It’s worth asking why. A careful plan is something that the world can be against. There’s always a list, or a set of keys, or an order of arrivals, that’s bad for it, and sorted data and nasty people see to it that it turns up. A coin has no plan, so there’s nothing to be against.</p>
<p>And when it’s about the time, you usually get more than an average. For the skip list, a search that’s much slower than usual is so unlikely that you won’t see one, and it gets more unlikely the more keys you have. That matters, because if you do a billion searches a day, you do see things that happen once in a million.</p>
<p>Build the first two in the lab now, and then we’ll go to the waterworks.</p>

<h3>11. Pipes</h3>
<p>Water comes out of a spring s and goes through pipes to a town t. Each pipe can only carry so much. Wherever pipes meet, what goes in has to come out. How much can the town get?</p>
<p>Four points, s, a, b and t. Pipes from s to a, from s to b, from a to b, from a to t, from b to t. Each carries 1. Here’s a simple idea: find any way from s to t that still has room, send what fits, do it again.</p>
<p>Say that the first way you find is s, a, b, t, straight through the middle. Now s–a and b–t are full. From s you can get to b, and there you’re stuck. So it’s 1? But look, 2 would have been possible: one over a and one over b. Your first choice was unlucky, and greedy never takes anything back.</p>
<p>So let it. There’s one unit running from a to b. Allow a new way to use that pipe <i>backwards</i>, from b to a. What does that mean? It means that the unit which ran from a to b doesn’t do that any more. It goes from a to t, and the new one takes over its place at b.</p>
${run('The first way goes right through the middle. What becomes of it in the second step?', `
from collections import deque
cap = {('s','a'): 1, ('s','b'): 1,
       ('a','b'): 1, ('a','t'): 1,
       ('b','t'): 1}
room = {}
for (u, v), k in cap.items():
    room[u, v] = k
    room.setdefault((v, u), 0)

def way():
    came = {'s': None}
    q = deque('s')
    while q:
        u = q.popleft()
        for (x, y), r in room.items():
            if x == u and r > 0 \\
                    and y not in came:
                came[y] = u
                q.append(y)
    if 't' not in came:
        return None
    path = ['t']
    while path[-1] != 's':
        path.append(came[path[-1]])
    return path[::-1]

def send(path):
    for u, v in zip(path, path[1:]):
        room[u, v] -= 1
        room[v, u] += 1
    print('sent 1:', ' '.join(path))

send(['s', 'a', 'b', 't'])  # bad start
while (p := way()):
    send(p)
print('no way is left')
`)}
<p>For each pipe you keep two numbers: the room that’s left, and how much you could take back. That’s all. It’s by Ford and Fulkerson, from 1956, and the picture with both numbers is called the <b>residual network</b>.</p>

<h3>12. The narrowest place</h3>
<p>When no way is left, it stops. Is that the most that’s possible? You can prove it, and the proof falls out of the program for free.</p>
<p>Draw a line across the map, with s on one side and t on the other. Everything that gets to the town has to cross that line somewhere. So it can’t be more than the pipes that cross it can carry. That’s true for every line you could draw. Such a line is a <b>cut</b>.</p>
<p>Now draw a special one. The program has stopped. Put on the side of s everything that you can still reach, and t isn’t among it. Look at a pipe that crosses over. It must be full, or you could have gone along it. And a pipe that comes back must be empty, or you could have taken something back. So everything that can cross this line <i>does</i> cross it. We’re sending exactly what this line can carry, and nobody can send more than any line can carry.</p>
<p>So you’ve got the largest flow and the narrowest place, and each proves the other. This is the <b>max-flow min-cut theorem</b>. I find it one of the nicest things in all of computer science. Your program doesn’t just give an answer. It hands over a proof that anyone can check with a pencil, without reading a line of your code. And if somebody wants more water, it shows him which pipes to replace.</p>
${box('Try it: s→a 5, s→b 3, a→t 4, b→t 6. How much, and where’s the narrow place?', '4 over a and 3 over b, so 7. The line with s and a on one side is crossed by a→t (4) and s→b (3), and that’s 7.')}

<h3>13. Who gets which job?</h3>
<p>Some people can do some of the jobs. You want as many as possible to have work, one job each. Where’s the water?</p>
<p>Draw a pipe for 1 from s to every person. One from each person to every job that she can do. And one from every job to t. If everything’s a whole number, the flow comes out in whole numbers too. So one unit that runs over Ana and job 2 means that Ana does job 2.</p>
<p>Now watch what “backwards” means here. Ben can only do job 1, and Ana has it. But Ana could also do job 2. So she moves over and makes room for him. The program finds that by itself, and also when it’s a chain of twelve people who each have to move over by one.</p>
<p>And the narrow place? Your boss asks why only seven of the nine have work. Don’t say “the program says so”. Read the cut. It’s a short list of people and jobs, seven of them, and every possible pair has one of the seven in it. So there can’t be eight pairs. Now he knows where he has to change something.</p>

<h3>14. Can they still win?</h3>
<p>It’s September, and your baseball team will have 76 wins if it wins everything from now on. Nobody else has more than that yet. Is there still hope?</p>
<p>Look at three of the rivals. Together they have 215 wins, and they still play 14 games against each other. Each of those games has a winner, and it’s one of the three. So in the end they’ll have 229 together. Divide by three. One of them must have at least 77. Your team’s out, and you couldn’t see it by looking at any one of the rivals.</p>
<p>How does one find such a group among thirty teams? With water. Each game sends one unit, its win, to one of its two teams. And no team may take more than it can have without passing 76. If all the games get rid of their wins, there’s hope. If they can’t, the narrow place names the group.</p>
<p>This is what you should take with you from these pages. Nobody will ever come to you with pipes. They’ll come with people and shifts, with teams and games, with pictures that have a front and a background. Ask yourself what could be a unit that has to get from one end to the other.</p>
${more(`${a('https://en.wikipedia.org/wiki/Maximum_flow_problem', 'More problems that are water')}.`)}

<h3>15. Two numbers that prove it</h3>
<p>The narrow place was a proof that you can’t do better. There’s something like that for a much larger family of problems, and it begins in a bakery.</p>
<p>A loaf of bread earns 3 and a cake 5. Each takes an hour of work, and there are 6 hours. A loaf needs one shelf in the oven, a cake two, and there are 10. Two loaves and four cakes use up everything, and bring in 26. Could a better baker make 27?</p>
${c(`     x +  y <=  6     hours
     x + 2y <= 10     shelves
make 3x + 5y as large as possible`)}
<p>Take the first line once and the second one twice, and add them up. 3x + 5y ≤ 6 + 20. On the left it says exactly what you earn. So nobody, however clever, gets more than 26. It’s a proof in one line, and all I had to find were the numbers 1 and 2.</p>
<p>Something like this, where you want a sum to be large and all the conditions are sums, is called a <b>linear program</b>, and there are always such numbers if there’s a best answer. It’s called <b>duality</b>. The numbers even mean something. One more hour of work would be worth 1 to you, and one more shelf would be worth 2. Now you know whether to buy an oven.</p>
<p>You’d never write the solver yourself. There are libraries for it, and airlines plan their crews with them. Your part is to write down the conditions, and to check the answer with the proof.</p>
${box('Make x + y as large as possible, with x + 2y ≤ 8 and 2x + y ≤ 7. Add the two lines. What do you see?', '3x + 3y ≤ 15, so x + y ≤ 5. And x = 2, y = 3 keeps both conditions and gives 5. So that’s the best.')}
${more(`${a('https://docs.scipy.org/doc/scipy/reference/generated/scipy.optimize.linprog.html', 'linprog in SciPy')}. It only makes things small, so give it −3 and −5.`)}

<h3>16. Is mine a hard one?</h3>
<p>And then there are the problems from the end of F4, where nobody has anything. Before you give up on yours, you should be sure that it’s one of those. The way to show it is to take a problem that’s known to be hard, and dress it up as yours.</p>
<p>Here’s one, done completely. Known to be hard: do some of these numbers add up to t? I want to know about this one: can these numbers be split into two piles with the same sum?</p>
<p>Take 3, 5 and 6, and t = 8. Together they’re 14. Now I add two numbers of my own, 14 + 8 = 22 and 2 · 14 − 8 = 20, and I ask you to split 3, 5, 6, 22 and 20 into two equal piles. All together it’s 56, so 28 on each side. My two numbers can’t be on the same side, since they’re 42. So one side has the 20, and needs exactly 8 more. From where? From 3, 5 and 6. To split my piles, you had to find out whether some of the old numbers make 8.</p>
<p>So if you had a quick way to split piles, you’d also have a quick way for the other. Nobody has one for the other. So you don’t have one for piles either.</p>
<p>In general it’s σ + t and 2σ − t, where σ is the sum of the old ones. When you show something like this, always check both directions: if there’s an answer to the one, there’s an answer to the other, <i>and</i> the other way round. People forget the second half.</p>

<h3>17. Give something up</h3>
<p>So it’s hard, and the van still leaves at eight.</p>
<p>There are three things that you’d like. It works for everything you throw at it. It’s always quick. And the answer’s always the best. For a hard problem, nobody knows how to get all three. So decide which one you can do without:</p>
${o.tab[1]}
<p>There’s a fourth way that isn’t in the table: a rule that usually does well, and nobody can say how well. That’s called a <b>heuristic</b>. Often it’s the right choice. Just be honest about it, and don’t call it optimal in the brochure.</p>
<p>And ask what’s wanted. “The perfect round for 200 parcels” turns out to mean “a decent one, in five seconds, and Mrs. Miller has to get hers before noon”. That’s a different problem. It’s quite likely an easier one.</p>

<h3>18. At most twice</h3>
<p>Now the first row of that table. How can you promise “at most twice as many as the best”, when nobody knows the best?</p>
<p>A town wants cameras. Every street should have one at one of its two ends, at least. Use as few as possible. It’s a hard problem, called <b>vertex cover</b>. Here’s what you do. Go through the streets one by one. If a street has no camera yet, put one at <i>both</i> ends.</p>
<p>It looks wasteful. But look at the streets where you did that. No two of them share a corner, or the second one would have had a camera already. So the best plan in the world needs a separate camera for each of those streets. You used two for each. So you’ve used at most twice as many as the best plan, and I still don’t know what it is.</p>
${o.pre[6]}
<p>The second rule there, always take the corner with the most open streets, looks smarter. It often is. And it promises you nothing. On an example from the lecture where 720 cameras are enough, it took 1,044, and with larger ones of the same kind it gets as bad as you like. In real life, run both and keep the better one. Then you’ve got the promise <i>and</i> the luck.</p>

<h3>19. A round for the van</h3>
<p>Now yours. What’s the thing that no round can beat?</p>
<p>Take the best round there is, whatever it may be. Leave out one of its roads. What’s left connects all the stops, without a circle. So it’s a tree that touches everybody. And the <i>cheapest</i> such tree, you can find in a second. That was Kruskal. So the cheapest tree is never longer than the best round. There’s your limit.</p>
<p>It gets better. Walk around that tree with one hand on the branches, so that you go along each road twice, once out and once back. You’ve been everywhere, and it’s twice the length of the tree. Now skip the stops that you’ve already seen and go straight to the next. Going straight is never longer. So this round is at most twice the tree, and so at most twice the best.</p>
<p>In 400 tries with eight stops, the worst that I saw was 1.44 times the best. The promise is what holds for the 401st. (A cleverer way, by Nicos Christofides in 1976, promises 1.5. It took 44 years until somebody could prove anything better, and then it was better by less than a billionth of a billionth.)</p>
<p>And notice that this gives you something for <i>any</i> round, wherever it came from. Divide its length by the length of the tree. If that’s 1.09, the round is at most 9 percent too long. For a thousand stops you’ll never know the best round, and you can still say that.</p>

<h3>20. As close as you like</h3>
<p>Two more of the same kind, because they show how different such promises can be.</p>
<p>You need a team that has every one of a hundred skills, with as few people as possible. Take whoever has the most skills that you’re still missing, and again. That can be more than twice the best. If t people would be enough, then one of them has at least a t-th part of what’s missing, so each choice takes away at least that much. Work it out, and you never need more than about ln n + 1 times as many as the best. For a hundred skills, that’s 5.6 times. It isn’t great. It’s also been proved that nobody can promise much more, unless P is NP.</p>
<p>Splitting a heap of numbers into two piles is at the other end. There you can <i>choose</i> how close you want to be. Say 10 percent. Take the nine largest numbers and try all the ways to split just those. Then put the rest on the lighter pile, one after the other. The small ones that come late can’t do much harm. If you want 5 percent, take nineteen. You pay with time, and you pay a lot. But there’s a dial, and the customer can turn it.</p>

<h3>21. Only ten cameras</h3>
<p>The second row of the table: exact, and quick as long as some number is small. Back to the cameras. The town has a thousand corners and money for ten. Is that enough?</p>
<p>Trying all groups of ten corners is hopeless, that’s a number with 24 digits. But look at one street, any street. It needs a camera at one of its ends. That’s only <i>two</i> possibilities. Try the first, and you’ve got nine cameras left and fewer streets. If that leads nowhere, try the second. Ten cameras, doubling each time: about a thousand tries. The size of the town hardly matters. The ten does.</p>
<p>And before you start, make the town smaller. Is there a corner where more than ten streets meet? If it had no camera, all of its streets would need one at their other end, and that’s more than ten. So it must have one. Put it there, and you’re down to nine. When no such corner’s left, ten cameras can cover at most a hundred streets. If there are more, the answer’s no. If not, you only have to search a hundred streets, however big the town was.</p>
<p>In the lab there’s one with 4,221 streets and 17 cameras, and it takes no time at all. Real problems often have a small number like that somewhere in them. Look for it before you say that it can’t be done.</p>
${box('Streets 1–2, 2–3, 3–4, 4–5. Are two cameras enough?', 'One end of the first street. Try 1: then 2–3, 3–4 and 4–5 are left for a single camera, and that’s no good. Try 2: 3–4 and 4–5 are left, and 4 does both. So yes, 2 and 4.')}

<h3>22. Hard isn’t secret</h3>
<p>Here’s an idea that two very clever people had in 1978. If it’s so hard to find out which numbers add up to a sum, build a lock out of it. The sender adds up some of the public numbers, and only the owner knows a trick for finding out which ones. It was one of the first locks with a public key.</p>
<p>It was broken in a few years. What went wrong? “Hard” means that there are <i>some</i> examples that nobody can solve. A lock needs nearly <i>every</i> example to be hard. And theirs weren’t just any numbers. They had to have a special shape, or the owner’s trick wouldn’t have worked, and the attackers went for the shape.</p>
<p>It works in your favor as well. Can you color a map with three colors, so that neighbors are always different? In general it’s one of the hard ones. For a big random graph it’s easy, because the answer’s nearly always no, and you quickly find the small piece that shows it. So when somebody tells you that your problem is hard, ask: what do <i>my</i> examples look like? The one that nobody can solve may never come through your door.</p>

<h3>23. Things to try</h3>
<p>Expect something before you run it.</p>
<p>Let the computer make a thousand days with five meetings each, and compare “shortest first” with trying everything. How often is it wrong?</p>
<p>In the program for the median, always take the first number and not a random one, and give it a list that’s sorted. Use 500 numbers, or Python stops you before you see anything.</p>
<p>In the one with the pipes, make all of them carry 1,000 except the one in the middle. If each round still sends one unit, how many rounds is that? What should a round send?</p>
<p>And one without a computer. Explain “whoever ends first” to somebody at the kitchen table, with matches of different lengths. When you’ve convinced her, write the proof down in five sentences. Then look for a plan in your own life that’s made by a simple rule, like the order in which you do your deliveries, and try to find the day on which it’s a bad one.</p>

<h3>24. Saying it out loud</h3>
${ask('How do you know that a greedy algorithm is right?', 'I try to break it first, with small examples, and I compare it with trying everything on thousands of random ones. That only finds common mistakes. Then I need a reason. Usually it’s a swap: take any best solution, change it a little towards what my rule does, and show that it doesn’t get worse. Or I find a limit that nobody can beat, and show that I reach it, as with the number of rooms.', 'Can you give me a rule that looks right and isn’t? (The one with the fewest conflicts.)')}
${ask('Your manager wants the perfect schedule, and the problem is NP-hard. What do you say?', 'That nobody knows a way that’s always perfect and always quick, and that we can get two of the three. Then I’d ask what matters. How large is it? With twelve jobs, exact is no problem. Is a plan good enough that’s provably within ten percent? I’d build something that gives a good plan in seconds, together with a limit that no plan can beat, so that he can see how much there would be left to gain.', 'Where does the limit come from? How do you find out whether it’s really hard, and not just hard for you?')}
${ask('What’s the difference between a Las Vegas and a Monte Carlo algorithm?', 'Las Vegas is always right, and luck decides how long it takes, like quicksort with a random pivot. Monte Carlo always takes the same time, and with a small chance it’s wrong, like testing whether a large number is prime. I can make that chance as small as I like by repeating it. After 20 rounds with a half each, it’s one in a million.', 'Where would you accept a wrong answer once in a billion? Where wouldn’t you?')}`,

project: { name: 'roundtrip', goal: 'A planner for a round through many stops that also says how good its answer is.', stages: [
 ['l3', 'try them all', `<p>For a few stops you can try every order. It’s hopeless for twenty, but it’s always right, and you’ll use it to judge everything else.</p>${run('Five stops. How many orders does it try?', `
from itertools import permutations
from math import dist
stops = [(0, 0), (4, 0), (4, 3),
         (0, 3), (2, 5)]

def length(order):
    r = list(order) + [order[0]]
    return sum(dist(stops[a], stops[b])
               for a, b in zip(r, r[1:]))

rounds = [(0,) + p for p in
          permutations(range(1, 5))]
best = min(rounds, key=length)
print(len(rounds), 'orders')
print(best, round(length(best), 2))
`)}<p>Now with 8, 9 and 10 stops. Time them, and work out how long 15 would take. Then 20.</p>`, ['I know how many orders there are for n stops.', 'I wrote down my prediction for 15 stops.']],
 ['F5-1', 'the nearest one, and a trap for it', '<p>Always go to the nearest stop that’s left. That’s what most people would do, it’s a few lines, and it’s quick for thousands of stops. How good is it? Make 200 random maps with 8 stops and compare it with the exact one.</p><p>Then set a trap. Find a map where it does badly. Put all the stops on one line, with the start in the middle, and watch it jump from side to side.</p>', ['I know the average and the worst result in 200 maps.', 'I have a map on which it’s at least 20 percent too long.']],
 ['l19', 'say how good it is', '<p>Work out the cheapest tree for your stops, with the Kruskal that you wrote in F4. Divide the length of your round by it. Now you can say “at most 1.38 times the best” for a thousand stops, where nobody knows the best.</p><p>Then walk around the tree and skip what you’ve seen. That one comes with a promise. Compare it with the nearest-stop rule on your maps. The one with the promise isn’t always the shorter one.</p>', ['The tree is never longer than the exact round, in 200 tests.', 'My tool prints the round together with its limit.']]] },

tasks: {
'F5-1': { title: 'Lab, part 1: rules, and a lucky pick', task: 'Meetings in one room, meetings that pay, as few rooms as possible, the median, and the check of a big multiplication. Five functions, and all of them come from the last few pages.</p><p>Start with the meetings that only count. Write nine of them on paper as lines, always take the one that ends first if it still fits, and count. Your first function does just that.',
  hints: ['When they pay: in which order must they be so that you only ever need answers that you have already?', 'For the rooms: which of the running meetings ends first, and who can tell you quickly?', 'select: what happens to your two piles if all the numbers are equal?', 'Multiply so that you never multiply two tables. Always a table and a list.'],
  done: ['5 of 5 for part 1.', 'I wrote the swap for the meetings in my own words, in five sentences at most.', 'I have an example of my own on which “shortest first” is wrong.'] },
'F5-2': { title: 'Lab, part 2: express lines, and a perfect table', task: 'The list with the express lines, and the hash table without collisions.</p><p>Build the list on paper with ten numbers and a real coin. Heads, and it gets a stop one line higher. Then look for one of them, and mark your way. If you do that once, you can write the code from the drawing.</p><p>One helper does nearly everything: on each line, find the last node before the key.',
  hints: ['How many lines does a node stop on? Throw the coins before you make it.', 'In the second step, how many keys does each group have? When is a rule good enough, and what do you do when it isn’t?'],
  done: ['3 of 3 for part 2.', 'I have a drawing of a list with 8 keys, made with real coins, and the way of one search in it.'] },
'F5-3': { title: 'Lab, part 3: water, jobs and baseball', task: 'You write the flow, with taking back. Then you read the narrow place from it. After that you hand out jobs and find out whether a team is still in the race, and both are only a matter of drawing the right pipes.</p><p>Four points and five pipes on paper first, and start with the bad way through the middle.</p><p>Keep each pipe and its way back next to each other in a list. Then from number e you get to the other one with a single small operation. Which?',
  hints: ['After the last search, which points had been reached? That’s one side of the line.', 'For the jobs: a pipe between a person and a job must never be part of the narrow place. How large must it be?', 'For the league: who are the points, and what’s one unit of water? How much may each team take?'],
  done: ['5 of 5 for part 3.', 'I drew the four points after the second step, with both numbers on each pipe.'] },
'F5-4': { title: 'Lab, part 4: done by Friday', task: 'The cameras twice, once with a promise and once exactly. The team with all the skills. The round for the van. Two piles, with a dial. And a problem that you dress up as another one.</p><p>Begin with the cameras: a street without one gets one at each end. Before you write it, say aloud why that’s at most twice what’s needed.',
  hints: ['cover_exact: take the corners that must have one first. When you’ve placed one, there are fewer left to place. What does that change for the others?', 'The round: in which order do you visit a tree if you never want to come back to a stop?', 'split: if the error may be 0.3, how many of the largest do you try in all ways?'],
  done: ['5 of 5 for part 4, and <code>python3 check_hardlab.py all</code> passes ten times in a row.', 'For each of the first four, I can say which of the three wishes it gives up.', 'I wrote down both directions for the problem in disguise.'] },
'F5-5': { title: 'With a pencil', task: 'Twelve questions about plans, luck, water and promises. Draw the meetings as lines, one below the other. For the water, look for a narrow place that carries exactly as much as you’ve found, and you’re done.',
  hints: ['For the rooms, count how many are running at one moment.'],
  done: ['I got all 12 in the end, and wrote a line about each one that I had wrong.'] },
'F5-7': { title: 'For your GitHub: finish roundtrip', task: 'You have three ways to make a round and a limit for each. Now make the rounds better.', teach: `
<p>Look at a drawing of a round that isn’t very good, and you’ll usually see two roads that cross. Take both out, and connect the ends the other way. Now they don’t cross, and it’s shorter. Do that for every pair of roads, again and again, as long as it helps. It’s called 2-opt, it’s ten lines, and it’s astonishing how far it gets you.</p>
<p>Then the table for the README. Random maps, all four ways: the exact one up to about ten stops, the nearest stop, the walk around the tree, and the one that uncrosses roads. For each, the average, the worst case, and the time.</p>
<p>Draw the rounds. Letters in a grid will do, or an SVG file, which is only text. People understand a picture with crossing roads in a second, and then they’ll read your table.</p>
<p>And use it once for something real. If you drive or ride for a living, you have a list of stops from last week. How much shorter would the day have been?</p>`,
  hints: ['For the exact one with a table: which stops have I seen, and where am I now? You don’t need to remember more.', 'Taking out two roads means turning round everything that’s between them.'],
  done: ['For up to 10 stops, every result is compared with the exact one.', 'The README has a table with the average and the worst case of each way, and the times.', 'It draws the round.', 'I can say exactly what the promise is, and for what kind of distances it holds.'] },
'F5-6': { title: 'She wants the best plan', task: 'A workshop has 12 machines and 200 orders for the week. The owner wants a program that finds the best plan: every order on a machine that can do it, as early as possible, and with as little changing of tools as possible. She’s heard that computers can do that.</p><p>Write her a page before you write any code. Be honest, and be so useful that she wants to hire you anyway.</p><p>Take her wish apart first. “Every order gets a machine that can do it” is one thing, and you know how to do that. “As little changing of tools as possible” is quite another.',
  hints: ['What would convince <i>her</i> that a plan is good?', 'Leave out one wish after the other. When does it get easy?'],
  done: ['I wrote it before any code, and marked it afterwards.'] }
}
});
}
