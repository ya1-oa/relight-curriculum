// F3, data structures: the lesson, rewritten to the teaching standard at CP-0039. Exercises, traps and the last check stay
// in residency.js. Sources: MIT 6.006 (Spring 2020) lectures 1 to 5 and 8, recitations 1 to 5 and 8; MIT 6.046J (Spring
// 2015), the recitation on union-find for amortized cost. The programs were run with Python 3.12.
{
const more = t => `<p class="more">More: ${t}</p>`, a = (u, t) => `<a href="${u}">${t}</a>`;
const run = (ask, code) => `<pre class="run" data-ask="${ask}">${code}</pre>`;
const ask = (q, strong, next) => `<details class="ask"><summary>“${q}”</summary><p><b>A strong answer.</b> ${strong}</p>${next ? `<p><b>What they may ask next.</b> ${next}</p>` : ''}</details>`;
const tryit = (q, ans) => `<details><summary>Try it: ${q}</summary><p>${ans}</p></details>`;
const PY = 'https://docs.python.org/3/', W = 'https://en.wikipedia.org/wiki/', C6 = 'https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/';
const tb = (head, ...rows) => `<div class="scroll"><table class="tb"><thead><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;

Object.assign(window.RES.F3, {
why: `A program can be correct and still useless, because it takes an hour for something that should take a second. Very often the reason is one line that looks up something in the wrong kind of container. This module is about the containers: lists, dictionaries and heaps, how they work inside, and what each operation costs. You build all of them yourself. It is also the subject that coding interviews ask about most.`,
lesson: `
<h3>1. Two programs with the same result</h3>
<p>Here is a small task: read a text, and find the first word that has appeared before. In “the cat saw the dog” it is the second “the”.</p>
<p>The first idea is to keep a list of the words seen so far, and to look into it before adding the next one. The second program is the same, with one difference: it uses a set. In Python, a <b>set</b> is a dictionary without values. It only knows which keys it holds.</p>
<p>To make both work as hard as possible, the test uses 5,000 words that are all different.</p>${run('Both programs do the same steps. How many times faster is the second one: 2, 20 or 200?', `
from time import perf_counter

def first(words, seen, put):
    for w in words:
        if w in seen:
            return w
        put(w)

words = [f'word{i}'
         for i in range(5000)]

t = perf_counter()
seen = []
first(words, seen, seen.append)
t = perf_counter() - t
print('list', round(t, 4))

t = perf_counter()
seen = set()
first(words, seen, seen.add)
t = perf_counter() - t
print('set ', round(t, 4))
`)}
<p>The difference is large, and it isn’t fixed. Double the number of words and run it again. The time of the set doubles too. The time of the list becomes about four times as long.</p>
<p>The reason is the line <code>if w in seen</code>. For a list, Python has to compare <code>w</code> with every word in it, one after the other. For the 5,000th word that is 4,999 comparisons. For a set it computes where the word would have to be, and looks only there. Section 5 shows how.</p>
<p>Count the comparisons of the first program. The second word needs 1, the third 2, and the last 4,999. Together:</p>
<div class="scroll eq"><span>1 + 2 + … + 4,999 = 5,000 × 4,999 / 2 = 12,497,500</span></div>
<p>The second program makes 5,000 lookups and 5,000 insertions.</p>${tryit('With 100,000 words, how many comparisons does the first program make?', '100,000 × 99,999 / 2 = 4,999,950,000, about five thousand million. The set needs 200,000 operations.')}

<h3>2. Counting steps in place of seconds</h3>
<p>Seconds depend on the computer, and on what else it is doing. So we count <b>steps</b>, and we ask how the number of steps grows when the input grows. The size of the input is called n. Above, n was the number of words.</p>
<p>The list needs n × (n − 1) / 2 steps, which is ½n² − ½n. For large n the first part decides nearly everything. With n = 5,000 the second part is 2,500 out of twelve million. And the ½ depends on what we call one step. So both are left out, and we say: the cost grows like n², written <b>O(n²)</b>. Read it as “order n squared”.</p>
<p>The set needs 2n steps, so its cost is <b>O(n)</b>.</p>
<p>Three letters are in use. They answer different questions:</p>${tb(['Written', 'Means'], ['O(n²)', 'it grows <b>at most</b> as fast as n²'], ['Ω(n²)', 'it grows <b>at least</b> as fast as n²'], ['Θ(n²)', 'both: it grows exactly like n²'])}
<p>In conversation most people say O and mean Θ. In an interview you can do the same, and it is good to know the difference if they ask.</p>
<p>This is what the common ones mean if one step takes a thousand-millionth of a second (a nanosecond):</p>${tb(['Cost', 'n = 1,000', 'n = 1,000,000'], ['O(log n)', '10 ns', '20 ns'], ['O(n)', '1 µs', '1 ms'], ['O(n log n)', '10 µs', '20 ms'], ['O(n²)', '1 ms', '17 minutes'], ['O(2ⁿ)', 'never', 'never'])}
<p><b>log n</b> is the number of times you can halve n until 1 is left. A million can be halved about 20 times. S1 used this to find a name in a phone book.</p>
<p>What is left out can matter. For ten words the list may be faster than the set, because looking through ten things is quick and computing a place takes some time. The letters say who wins <b>in the end</b>, when n gets large.</p>${tryit('A program takes 2 seconds for 10,000 items and 8 seconds for 20,000. What do you suspect?', 'Twice the input takes four times as long, so O(n²). For 40,000 items you should expect about 32 seconds. Look for a loop inside a loop, or for a lookup in a list inside a loop.')}${more(`${a('https://www.bigocheatsheet.com/', 'a table of the usual costs')}. And ${a(C6, 'the MIT course 6.006')}, which this module follows, with videos of the lectures.`)}

<h3>3. What counts as one step?</h3>
<p>If we count steps, we must agree what a step is. The usual agreement is a simple computer, called the <b>word-RAM</b>. Its memory is one long row of boxes, and each box has an address (S3, section 4). In one step it can add, multiply or compare two numbers, or read or write one box whose address it knows.</p>
<p>From this follows why reading <code>names[7]</code> is one step however long the list is. The items stand side by side. The address of number 7 is the address of the beginning plus 7 times the size of an item: one multiplication, one addition, one reading.</p>
<p>It also follows that a line of Python isn’t a step. Some short expressions hide a loop:</p>${tb(['You write', 'What it costs', 'Why'], ['<code>s[i]</code>', 'O(1)', 'the address can be computed'], ['<code>s.append(x)</code>', 'O(1), amortized', 'section 4'], ['<code>s.pop()</code>', 'O(1), amortized', 'takes the last one away'], ['<code>s.pop(0)</code>', 'O(n)', 'all others move one place'], ['<code>s.insert(0, x)</code>', 'O(n)', 'the same'], ['<code>x in s</code>', 'O(n)', 'looks at each'], ['<code>x in d</code>', 'O(1), expected', 'd is a set or dictionary, section 5'], ['<code>s[a:b]</code>', 'O(b − a)', 'copies that part'], ['<code>sorted(s)</code>', 'O(n log n)', 'section 9'])}
<p><b>O(1)</b> means: a fixed number of steps, whatever n is. It doesn’t mean fast. It means that it doesn’t get slower.</p>${tryit('A queue of 100,000 jobs is a list. Each job is taken with pop(0). What does it cost to take all?', 'Each pop(0) moves all jobs that are left: 99,999, then 99,998 and so on, together about 5,000 million moves. Use collections.deque, which takes from the front in O(1).')}${more(`${a('https://wiki.python.org/moin/TimeComplexity', 'the costs of Python’s containers')}, kept by its community, and ${a(PY + 'library/collections.html#collections.deque', 'deque')}.`)}

<h3>4. A list that grows</h3>
<p>Items that stand side by side are quick to read. But what happens when you add one more, and the place behind the last item already belongs to something else? The list has to move: take a larger piece of memory, copy everything, and add the new item there.</p>
<p>If the new piece has room for just one more, the next append has to copy everything again. Appending n items then copies 1 + 2 + 3 + … items, which is O(n²) together.</p>
<p>The repair is simple. When the list is full, take <b>twice</b> as much room. Most appends then find a free place.</p>${run('A list grows to 1,000 items. How many copies with one more place each time, and how many with doubling?', `
def copies(n, grow):
    room, size, copied = 1, 0, 0
    for _ in range(n):
        if size == room:
            copied += size
            room = grow(room)
        size += 1
    return copied

for n in (10, 100, 1000, 10000):
    one = copies(n, lambda r: r+1)
    two = copies(n, lambda r: r*2)
    print(f'{n:6}{one:10}{two:7}')
`)}
<p>With doubling, the copies are 1 + 2 + 4 + 8 and so on up to the last time it was full. Each number in this row is one more than the sum of all before it. So the whole sum is less than twice the last, and less than 2n. For n appends, fewer than 2n copies: on average, fewer than two for each.</p>
<p>One single append can still be slow, when it is the one that copies. But it can’t happen often. Such a cost is called <b>amortized</b> O(1): any n operations in a row cost at most a fixed number of steps times n.</p>
<p>There are two more ways to see it, and you will meet their names. In the <b>accounting</b> method, each append pays three coins. One is for writing the item. Two are saved, and when the list is full, the savings pay for the copying. The <b>potential</b> method writes the same idea as a formula: it measures how much is saved up in the present state.</p>
<p><b>When the list gets shorter.</b> Should it give memory back when it is only half full? Think of a full list of 8 places. Append: it grows to 16 and holds 9. Remove one: it is half full, so it shrinks to 8. Append again: it grows again. Every step copies everything. So wait until it is only a <b>quarter</b> full, and then halve the room. After each change of size there is then enough space in both directions.</p>${tryit('Why three coins and not two?', 'After doubling from 4 to 8 places, four new items fit. When it is full again, 8 items have to be copied, but only the 4 new ones can have saved something. So each saves two: one for itself and one for an old item. With the coin for writing, that is three.')}${more(`${a('https://github.com/python/cpython/blob/main/Objects/listobject.c', 'Python’s own list, in C')}: look for list_resize. It grows by about an eighth and not to double. The proof works for every factor above 1.`)}

<h3>5. How a dictionary finds a key at once</h3>
<p>A list finds item number 7 at once, because it can compute the address from the number. A dictionary does the same with keys that aren’t numbers. It first turns the key into a number, and then the number into a place.</p>
<p>Do it by hand. Take 5 places, numbered 0 to 4. The rule: add up the positions of the letters in the alphabet (a = 1, b = 2), and take the remainder after dividing by 5.</p>${tb(['Key', 'Sum', 'Remainder by 5'], ['cat', '3 + 1 + 20 = 24', '4'], ['dog', '4 + 15 + 7 = 26', '1'], ['ant', '1 + 14 + 20 = 35', '0'], ['bee', '2 + 5 + 5 = 12', '2'], ['cow', '3 + 15 + 23 = 41', '1'])}
<p>The rule is called a <b>hash function</b>, and the row of places a <b>hash table</b>. To find “bee”, compute its place, 2, and look there. Nobody has to look at the others.</p>
<p>Two keys got the same place: dog and cow, at 1. This is a <b>collision</b>. It can’t be avoided, since there are more possible words than places. The simplest answer is that each place holds a short list, called a <b>chain</b>. At place 1 stand dog and cow. To find cow, look at place 1 and compare with each key in the chain.</p>
<p>That is all. Here it is as a program:</p>${run('Which keys share a place, and how many comparisons does it take to find cow?', `
def place(key, m):
    total = 0
    for c in key:
        total += ord(c) - 96
    return total % m

table = [[] for _ in range(5)]

def put(key, value):
    chain = table[place(key, 5)]
    for pair in chain:
        if pair[0] == key:
            pair[1] = value
            return
    chain.append([key, value])

def get(key):
    chain = table[place(key, 5)]
    for k, v in chain:
        print('  compared with', k)
        if k == key:
            return v

words = ['cat', 'dog', 'ant',
         'bee', 'cow']
for i, w in enumerate(words):
    put(w, i)
for chain in table:
    print(chain)
print('cow is', get('cow'))
`)}
<p>If the keys are spread evenly, the average chain holds n / m keys, where m is the number of places. This number is called the <b>load</b>. Keep it near 1, by doubling the table when it gets full, as in section 4. Then a lookup takes a fixed number of steps on average, however many keys there are.</p>
<p><b>What a key needs.</b> Its hash must never change while it is in the table. If you could change “cat” into “cut” inside, it would still stand at place 4, and a search would look at the place of “cut”. That is why Python refuses a list as a key, and accepts a tuple, which can’t be changed. And two keys that are equal must have the same hash.</p>${tryit('Where does “act” go, and what does that say about our rule?', 'To place 4, like cat, because it has the same letters. Every word meets all its anagrams. A good hash function also uses the order of the letters.')}${more(`${a('https://craftinginterpreters.com/hash-tables.html', 'Robert Nystrom builds a hash table in C')}, without chains, step by step. And ${a('https://github.com/python/cpython/blob/main/Objects/dictobject.c', 'Python’s dictionary')}, with long comments on its design.`)}

<h3>6. Keys that all want the same place</h3>
<p>Take 100 places and the rule “remainder by 100”. Now the keys are order numbers that all end in 00: 100, 200, 300. Every one goes to place 0. The table has become a list with extra work, and finding a key is O(n) again.</p>
<p>For <b>every</b> fixed rule there are such keys. If somebody sends them on purpose, a server that puts them into a dictionary can be brought to a stop with little data.</p>
<p>The way out is chance. Don’t fix the rule. Choose it at random, from a family of good rules, when the table is made. Nobody can then prepare keys that are bad for it. The family used in 6.006 is this:</p>
<div class="scroll eq"><span>h(k) = ((a × k + b) mod p) mod m</span></div>
<p>Here p is a prime number larger than every key, and a and b are chosen at random, a not 0. It can be proved that two different keys then meet with a chance of at most about 1 in m, whatever the keys are. A family with this property is called <b>universal</b>.</p>${run('The keys are 100, 200, … , 5000. How long is the longest chain with each rule?', `
import random
m = 100
keys = range(100, 5001, 100)
# 50 keys

def longest(h):
    count = [0] * m
    for k in keys:
        count[h(k)] += 1
    return max(count)

print('k mod 100:',
      longest(lambda k: k % m))

p = 1_000_003
for _ in range(5):
    a = random.randrange(1, p)
    b = random.randrange(p)
    print('random   :', longest(
        lambda k: (a * k + b) % p % m))
`)}
<p>Now the word <b>expected</b> in “O(1) expected” is clear. It is an average over the choices of the program, and it holds for every input. It isn’t a hope that the input is friendly.</p>
<p>So there are three kinds of promise, and interviewers like to hear them kept apart:</p>${tb(['Promise', 'What it says'], ['worst case', 'no input of size n costs more'], ['expected', 'the average over the program’s own random choices, for every input'], ['amortized', 'any n operations in a row cost at most n times this'])}
<p>Adding a key to a hash table is O(1) <b>expected and amortized</b>: expected because of the chains, amortized because of the doubling.</p>${tryit('A dictionary lookup must never take longer than a millisecond, not even once. Is a hash table right?', 'Not without more work. One insertion may have to rebuild the whole table, and a chain can be long by bad luck. A balanced tree (F4) promises O(log n) for each single operation. Or build the table before the time matters, and never change it.')}${more(`${a('https://en.wikipedia.org/wiki/Universal_hashing', 'universal hashing')}, with the proof. And ${a(PY + 'reference/datamodel.html#object.__hash__', 'why Python mixes a random number into the hash of a text')}.`)}

<h3>7. Two structures that work together</h3>
<p>A <b>cache</b> keeps a few results that were slow to get. When it is full, something has to go, and a good choice is the one that hasn’t been used for the longest time. In English that is <i>least recently used</i>, <b>LRU</b>.</p>
<p>What must it do quickly?</p>
<ul><li>Find a result by its key.</li><li>Note that a key was used just now.</li><li>Throw out the one that waited longest.</li></ul>
<p>A dictionary does the first in O(1), but it doesn’t know the order of use. A list in order of use does the third, but to move a key to the end it has to be found first, and then all others move up.</p>
<p>A <b>linked list</b> helps. Each item, called a <b>node</b>, knows its neighbours: the one before and the one after. The items needn’t stand side by side in memory. To take a node out, join its two neighbours to each other. That is two changes, whatever the length. But finding a node in it is slow, since you have to go from one to the next.</p>
<p>So use both. The dictionary maps each key to its node. The linked list keeps the nodes in order of use. Each covers the weakness of the other, and all three operations are O(1).</p><pre>
dictionary          order of use
 a ─────────────┐
 b ───┐         │
 c ───┼────┐    │
      ▼    ▼    ▼
old   b ⇄  c ⇄  a   new

use b:
old   c ⇄  a ⇄  b   new
</pre>
<p>You build this in F3-4. It is one of the questions asked most often in interviews, because it can’t be solved with one structure alone.</p>${tryit('Why does each node also have to store its key?', 'When the oldest node is thrown out, its entry in the dictionary must go too. From the node you need the key to find that entry.')}${more(`${a(PY + 'library/functools.html#functools.lru_cache', 'functools.lru_cache')}, which adds such a cache to a function with one line.`)}

<h3>8. Data in order</h3>
<p>A list that is sorted can do things that a dictionary can’t: find the next larger value, the smallest, everything between two dates. And it finds a key in O(log n) by halving, as in S1. Its weakness is adding: the others have to move, so O(n).</p>
<p>Often it is enough to sort once and then go through the list. Two examples.</p>
<p><b>Two numbers with a given sum.</b> Which two of 2, 5, 8, 11, 14 add up to 19? Put a finger on the smallest and one on the largest. 2 + 14 = 16 is too small. The 2 can’t be part of the answer, since it has just been tried with the largest partner there is. So move the left finger on. 5 + 14 = 19: found. If a sum is too large, move the right finger. Each move rules out one number for good, so n − 1 moves are enough.</p>
<p><b>Meetings that overlap.</b> Sort them by when they begin. Then go through them, and keep the last one of the result in view. If the next begins before that one ends, they overlap: make it longer. Otherwise start a new one. After sorting, each meeting has to be compared with one other only.</p>${run('Which meetings become one?', `
meetings = [
    (14, 15), (9, 11), (10, 12),
    (12, 13), (16, 18), (17, 17.5)]
done = []
for start, end in sorted(meetings):
    if done and start <= done[-1][1]:
        a, b = done[-1]
        done[-1] = (a, max(b, end))
    else:
        done.append((start, end))
print(done)
`)}
<p>Look at two decisions in this program. <code>&lt;=</code> joins meetings that only touch, 10 to 12 and 12 to 13. And <code>max</code> is needed for the last pair: 17 to 17.5 lies inside 16 to 18, and without it the long meeting would become shorter. When an interviewer gives you such a task, ask about touching ends before you write.</p>${tryit('For the two numbers, when is a hash table better than sorting?', 'If you need it once and the list isn’t sorted: one pass with a table is O(n), and sorting costs O(n log n). Sorting needs no extra table and is good if you have many different sums to look for, or if the list is sorted already.')}${more(`${a(PY + 'library/bisect.html', 'bisect')}, Python’s search in a sorted list.`)}

<h3>9. Sorting by merging</h3>
<p>Take two small piles of cards, each already sorted, with the smallest on top. It is easy to make one sorted pile from them: look at the two top cards, take the smaller, and repeat. Each card is taken once, so n cards take at most n − 1 comparisons.</p>
<p>That is the whole idea of <b>merge sort</b>. To sort a pile, divide it into two halves. Sort each half, in the same way. Then merge them. A pile of one card is already sorted, and there it stops.</p><pre>
      5 2 7 1
     /       \\
   5 2       7 1
   / \\       / \\
  5   2     7   1     divided
   \\ /       \\ /
   2 5       1 7      merged
     \\       /
      1 2 5 7         merged
</pre>${run('How many comparisons for 1,000 numbers? n × log₂ n would be about 9,966.', `
import random
count = 0

def merge_sort(a):
    global count
    if len(a) < 2:
        return a
    mid = len(a) // 2
    left = merge_sort(a[:mid])
    right = merge_sort(a[mid:])
    out, i, j = [], 0, 0
    while (i < len(left)
           and j < len(right)):
        count += 1
        if left[i] <= right[j]:
            out.append(left[i]); i += 1
        else:
            out.append(right[j]); j += 1
    return out + left[i:] + right[j:]

print(merge_sort([5, 2, 7, 1]), count)
count = 0
nums = [random.random()
        for _ in range(1000)]
ok = merge_sort(nums)==sorted(nums)
print(ok, count)
`)}
<p>Count the work by levels. At the top, n cards are merged. One level down there are two piles of n/2, again n cards together. Every level costs about n. How many levels are there? As many as you can halve n: log₂ n. So O(n log n).</p>
<p>The <code>&lt;=</code> has a purpose. When two cards are equal, the left one goes first, so equal cards keep the order that they had. Such a sort is called <b>stable</b>. You use it when you sort a table by name and then by city: within a city, the names are still in order.</p>${tryit('Change <= to < and sort pairs by their first number only. What gets lost?', 'The sorting is still right, but pairs with an equal first number come out in the reverse of their old order when they meet in a merge. The sort is no longer stable.')}${more(`${a('https://visualgo.net/en/sorting', 'VisuAlgo')} shows each method in motion. ${a('https://github.com/python/cpython/blob/main/Objects/listsort.txt', 'How Python sorts')}, told by its author: merge sort that looks for parts that are already in order.`)}

<h3>10. The cost of a program that calls itself</h3>
<p>For merge sort we can write the cost as an equation. Let T(n) be the steps for n items. There are two calls with half the items, and then the merging:</p>
<div class="scroll eq"><span>T(n) = 2 × T(n/2) + n</span></div>
<p>An equation in which T appears on both sides is a <b>recurrence</b>. To solve it, draw the calls as a tree, and write into each the work that it does itself:</p><pre>
level                     together
0          n                  n
1      n/2   n/2              n
2    n/4 n/4 n/4 n/4          n
…
last  1 1 1 1 1 … 1           n
</pre>
<p>There are log₂ n + 1 levels with n in each, so T(n) is Θ(n log n).</p>
<p>Now change the numbers and see which part wins.</p>
<ul><li><b>T(n) = 2 × T(n/2) + 1.</b> One step in each call. The levels cost 1, 2, 4, 8, … and the last has n calls. The last level costs as much as all others together. Θ(n).</li><li><b>T(n) = T(n/2) + 1.</b> Halving, as in the phone book. One call on each level, log₂ n levels. Θ(log n).</li><li><b>T(n) = 2 × T(n/2) + n².</b> The levels cost n², n²/2, n²/4, … The first is larger than all others together. Θ(n²).</li><li><b>T(n) = 2 × T(n − 1) + 1.</b> The size shrinks by one only, and the calls double each time, n levels deep. Θ(2ⁿ).</li></ul>
<p>So look at how the cost changes from one level to the next. If it stays the same, multiply by the number of levels. If it grows, the last level decides. If it shrinks, the first does.</p>
<p>The <b>master theorem</b> says this for all recurrences of the form T(n) = a × T(n/b) + n<sup>c</sup>. From one level to the next there are a times as many calls, and each does b<sup>c</sup> times less. So compare a with b<sup>c</sup>:</p>${tb(['Compare', 'Which level decides', 'T(n)'], ['a &gt; b<sup>c</sup>', 'the last', 'Θ(n<sup>log<sub>b</sub> a</sup>)'], ['a = b<sup>c</sup>', 'all the same', 'Θ(n<sup>c</sup> log n)'], ['a &lt; b<sup>c</sup>', 'the first', 'Θ(n<sup>c</sup>)'])}
<p>The strange exponent in the first row is only the number of calls on the last level: a × a × … × a, log<sub>b</sub> n times, is n<sup>log<sub>b</sub> a</sup>.</p>
<p><b>An example.</b> Two large numbers of n digits can be multiplied with 3 multiplications of half the length, plus some additions: T(n) = 3 × T(n/2) + n. Here a = 3 and b<sup>c</sup> = 2, so the last level decides: Θ(n<sup>log₂ 3</sup>), about n<sup>1.585</sup>. The method from school needs n². This was found by Anatoly Karatsuba in 1960.</p>
<p>The rule has a longer form for the middle case. If each call does n<sup>c</sup> × (log n)<sup>k</sup> steps, with k at least 0, the result has one more logarithm: Θ(n<sup>c</sup> (log n)<sup>k+1</sup>).</p>${tryit('T(n) = 4 × T(n/2) + n², and T(n) = 4 × T(n/2) + n. Which is which?', 'In both, a = 4. For the first, b^c = 4: all levels cost the same, Θ(n² log n). For the second, b^c = 2: the last level decides, with n^(log₂ 4) = n² calls, Θ(n²).')}${more(`${a(W + 'Master_theorem_(analysis_of_algorithms)', 'the master theorem')}, and ${a(W + 'Karatsuba_algorithm', 'Karatsuba’s method')} with an example in numbers. Python uses it for very large integers.`)}

<h3>11. Why sorting can’t be faster, and when it can</h3>
<p>Can somebody clever sort with fewer comparisons than n log n? If the program learns about the items <b>only by comparing two of them</b>, the answer is no, and the proof is short.</p>
<p>Take three items a, b, c. They can stand in 6 orders, and the program has to find out which one it is. Each comparison has two answers. After one comparison at most 2 cases can be told apart, after two at most 4, after three at most 8. So for 6 orders two comparisons aren’t always enough, and three are needed.</p>
<p>For n items there are n! orders (n! is 1 × 2 × 3 × … × n). So we need at least log₂(n!) comparisons, and that grows like n log n.</p>${run('How close does merge sort (at most about 9,000 above) come to the limit for 1,000 items?', `
from math import log2, factorial
for n in (3, 10, 100, 1000):
    need = log2(factorial(n))
    print(n, 'items: at least',
          round(need, 1))
    print('   n log n:',
          round(n * log2(n), 1))
`)}
<p>The same argument shows that a search by comparisons needs at least log₂ n of them. So halving is the best possible.</p>
<p>The word “only” in the first sentence is the way out. A hash table finds a key in O(1), because computing an address has far more than two outcomes. Sorting can use that as well.</p>
<p><b>Counting sort.</b> A thousand people are to be sorted by age. Make 120 boxes. Put each person into the box of their age, in the order in which they come. Then empty the boxes from 0 to 119. No two people were ever compared. With n items and u boxes that is O(n + u). It is stable, since each box keeps the order.</p>
<p><b>Radix sort.</b> For numbers up to a million you would need a million boxes. Instead, sort several times with ten boxes, by one digit each time. Begin with the <b>last</b> digit:</p><pre>
        by ones  by tens  by hundreds
 329     720      720      329
 457     355      329      355
 657     436      436      436
 839     457      839      457
 436     657      355      657
 720     329      457      720
 355     839      657      839
</pre>
<p>Look at the last step. 329 and 355 both go into box 3. They stay in the right order, because the step before had put 329 first, and the sort is stable. With an unstable sort, each step would destroy the one before.</p>${tryit('Is counting sort good for a list of 50 telephone numbers?', 'No. The numbers go up to thousands of millions, so nearly all boxes would be empty, and going through them would take most of the time. It is good if the range isn’t much larger than the number of items.')}${more(`${a(W + 'Radix_sort', 'radix sort')}, used in the 1920s already, for punched cards.`)}

<h3>12. A heap: always the smallest first</h3>
<p>In an emergency room the next patient is the most urgent one, and new patients arrive all the time. A sorted list gives the most urgent at once, but each arrival costs O(n). An unsorted list takes arrivals at once, but finding the most urgent costs O(n). A <b>heap</b> does both in O(log n).</p>
<p>It is a tree with one rule: <b>no parent is larger than its children.</b> (This is a min-heap. With “smaller” it is a max-heap.) The smallest item is then always at the top. The rest is only partly in order, and that is why it is cheap.</p><pre>
          2
        /   \\
       5     4
      / \\   /
     9   6 7

row:  2 5 4 9 6 7
at:   0 1 2 3 4 5
</pre>
<p>The tree is filled from left to right, so it needs no links. It stands in a plain list, and the places can be computed: the children of place i are at 2i + 1 and 2i + 2, and its parent is at (i − 1) // 2. Check it: 5 is at place 1, and its children are at 3 and 4, which are 9 and 6.</p>
<p><b>Add 3.</b> Put it at the end, at place 6. Its parent is at place 2, the 4. The rule is broken, so exchange them. Now its parent is the 2, and the rule holds. Stop.</p>
<p><b>Take the smallest.</b> The top becomes free. Move the last item there. It is probably too large, so exchange it with the smaller of its children, and go on down until the rule holds.</p>
<p>Both follow one path between top and bottom. The tree has about log₂ n levels, so the cost is O(log n).</p>${run('In which order do the patients leave? The smaller number is more urgent.', `
import heapq
room = []
for p in [(3, 'arm'), (1, 'heart'),
          (4, 'cold'), (2, 'burn')]:
    heapq.heappush(room, p)
print('as a list:', room)
p = heapq.heappop(room)
print('next:', p)
heapq.heappush(room, (1, 'head'))
while room:
    p = heapq.heappop(room)
    print('next:', p)
`)}
<p><b>The largest k of many.</b> A thousand million numbers come in, one after the other, and you want the 100 largest. Sorting would need all of them in memory. Keep a min-heap with 100 numbers instead. At its top is the <b>smallest of the best</b>. If a new number is larger than that, it takes its place. Otherwise forget it. Each number costs at most O(log 100).</p>
<p>Why is that right? Say what is true after every number: <b>the heap holds the 100 largest so far.</b> It is true after the first 100. A new number belongs to them exactly if it is larger than the smallest of them. So it stays true with each step, and at the end it is true for all. A sentence like this, which is true before and after each round of a loop, is called an <b>invariant</b>. F2 explains how to prove one.</p>
<p><b>Building a heap from a whole list</b> can be done in O(n), which surprises most people. Begin with the last parent and go back to the top, letting each sink to its place. Half of the items are at the bottom and don’t move. A quarter can sink by one level, an eighth by two. The sum n/4 × 1 + n/8 × 2 + n/16 × 3 + … is less than n. Adding the items one by one costs O(n log n) in the worst case.</p>
<p>If you build a heap and then take out the smallest again and again, the list is sorted: <b>heap sort</b>, O(n log n), with no second list.</p>${tryit('Is the list 1, 5, 2, 7, 4 a min-heap?', 'No. The 4 is at place 4, and its parent is at place (4 − 1) // 2 = 1, the 5. A child is smaller than its parent.')}${more(`${a(PY + 'library/heapq.html', 'heapq')}, with a good explanation at the end of the page. And ${a('https://visualgo.net/en/heap', 'a heap in motion')}.`)}

<h3>13. Choosing a structure</h3>
<p>Don’t begin with “I could use a hash table”. Begin with the operations: write down what the program has to do, and how often. This list is called the <b>interface</b>. Then look for the structure that is fast at the operations that happen often.</p>${tb(['', 'find a key', 'add, remove', 'smallest', 'all in order'], ['list', 'O(n)', 'O(n)', 'O(n)', 'O(n log n)'], ['sorted list', 'O(log n)', 'O(n)', 'O(1)', 'O(n)'], ['hash table', 'O(1) expected', 'O(1) expected, amortized', 'O(n)', 'O(n log n)'], ['balanced tree (F4)', 'O(log n)', 'O(log n)', 'O(log n)', 'O(n)'], ['heap', 'O(n)', 'O(log n) to add, or to take the smallest', 'O(1)', 'O(n log n)'])}
<p>(In a plain list, adding at the end is O(1). Removing a given key costs O(n), because it has to be found.)</p>
<p>Three examples:</p>
<ul><li><b>Who is logged in?</b> Find by name, add, remove, all of them often. Nobody asks for an order. A hash table.</li><li><b>A calendar.</b> “What comes next after 3 o’clock?” needs an order, and meetings are added and moved. A balanced tree, or a database index, which is one on disk (B2).</li><li><b>Which of 50 servers has the least work?</b> The smallest, again and again, while the numbers change. A heap.</li></ul>
<p>6.006 has two names that help to ask the right question. A <b>sequence</b> keeps things in an order that you choose, such as a playlist. A <b>set</b> keeps things by their key, such as a phone book.</p>${tryit('A game shows the ten best scores of all time, and a million players send scores. What do you keep?', 'If only the ten best are ever shown: a min-heap of ten, and nothing else. If each player also wants to see “your place is 48,211”, you need an order over all of them: a balanced tree in which each node knows its size (F4).')}

<h3>14. Experiments and homework</h3>
<p>Write down what you expect before each experiment. The first four take a few minutes in the programs above.</p>
<ol><li><b>Find the crossing.</b> In section 1, how few words must there be until the list is as fast as the set? Measure many rounds, since one is too short for the clock.</li><li><b>Another factor.</b> In section 4, let the room grow by a half (<code>r * 3 // 2 + 1</code>) and by a tenth. How many copies for each item? What do you pay in the other direction?</li><li><b>Break your hash table.</b> In section 5, find five English words that all go to place 1.</li><li><b>Order that is already there.</b> Count the comparisons of merge sort for a list that is sorted. Then add one line that skips the merge when the left half ends before the right half begins. How many now?</li><li><b>Ask Python.</b> Print <code>sys.getsizeof(s)</code> while a list grows to 100 items, and find the moments when it moves.</li></ol>
<p>Homework, on paper or in your own files:</p>
<ol><li>Take a program that you wrote before. Mark each line that hides a loop, and write its cost beside it.</li><li>Do the heap by hand: add 7, 3, 9, 1, 4, 2, then take three out. Draw the tree after each step.</li><li>Write the LRU cache once more from an empty file, a week after F3-4, without looking.</li><li>In your renderer, <a href="#case-20">case 20</a> asks for the worst frame and the 95th percentile, and <a href="#case-24">case 24</a> finds holes in a mesh with a dictionary of edges. Which structure do they use, and what would be slower?</li></ol>

<h3>15. Explain it to an interviewer</h3>
<p>Say the answer aloud before you open it: how it works, an example with numbers, what it costs, and when it fails.</p>${ask('How does a hash table work?', 'It turns the key into a number with a hash function, and the number into a place in an array. Different keys can get the same place, so each place holds a short chain, or one looks at the next free places. With an even spread and a table that doubles when it fills up, find, add and remove take O(1) on average. In the worst case all keys meet in one place, and it is O(n). A hash function with a random part prevents that somebody does it on purpose.', 'What can be a key? Why does the order of a set seem random? What happens during a resize?')}${ask('Your endpoint got slow as the number of users grew. What do you look for?', 'First I measure where the time goes. Then I look at how it grows: if twice the users take four times as long, there is a loop in a loop. Often it is a lookup in a list inside a loop, or a query for each user. I build a dictionary once before the loop, or fetch all in one query. Then I measure again.', 'How would you prove that it is O(n²) and not something else? What if the dictionary doesn’t fit into memory?')}${ask('Find the 100 most frequent search terms of a day.', 'Count with a hash table: one pass, O(n). Then keep a min-heap of 100 while going through the counts, O(u log 100) for u different terms. If the counts don’t fit into one machine, divide the terms by their hash, so that each term is counted in one place only, and merge the 100 best of each.', 'Why divide by hash and not by time? What if an approximate answer is enough?')}${ask('When is O(n log n) better than O(n)?', 'For small n, or when the O(n) way has large hidden costs. Radix sort needs several passes and extra memory, and a good O(n log n) sort can beat it on short keys and real caches. The letters compare growth and not times, so I measure at the sizes that I really have.', 'At which size would you test? How do you make sure that the measurement is fair?')}

<h3>16. The lab</h3>
<p><code>lab/dslab/</code> (Python) has four parts, and the checker counts what you do.</p>
<ul><li><b>Part 1, a dynamic array.</b> It counts every copy. The checker wants O(1) copies for each append on average, little unused room, and no copying back and forth when you add and remove in turn.</li><li><b>Part 2, a hash table</b> with chains, random hashing and resizing. The checker sends keys that defeat a simple remainder.</li><li><b>Part 3, a heap</b> (a max-heap) with push, pop, building in O(n), and heap sort. The checker counts exchanges.</li><li><b>Part 4, sorting:</b> merge sort, counting sort and radix sort. The function <code>sorted</code> is hidden, comparisons are counted, and the order of equal items is checked.</li></ul>
<p>The three small exercises F3-1 to F3-3 and the cache in F3-4 run in the page.</p>`
});
}
