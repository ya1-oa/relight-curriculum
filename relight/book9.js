// F3 as a book (CP-0052). See book1.js.
{
const { run, more, a, ask, OLD, box, c, tab } = window.BOOKKIT;
const o = OLD('F3');

BOOK('F3', {
why: `Somewhere on your computer there’s a folder with ten thousand photos, and some of them are in there two or three times. You could write a program that finds them, tonight. It’d be right, and it would run until Thursday. By the end of this module you’ll have one that takes a few seconds, and the difference is a single question that you ask before you start: what do I want to look up? This is the module about the containers, the lists and dictionaries and heaps, how they work inside, and what each thing costs. You’ll build every one of them yourself. It’s also what coding interviews ask about more than anything else. It follows MIT’s 6.006, Introduction to Algorithms.`,

order: '1 2 3 4 5 6 7 8 9 F3-5 10 11 F3-4 12 F3-1 13 F3-2 14 15 F3-9 16 17 18 19 F3-3 20 F3-6 F3-7 F3-10 21 22 F3-8 v',

lesson: `
<h3>1. Two programs, one answer</h3>
<p>Take a text and find the first word that you’ve seen before. In “the cat saw the dog”, that’s the second “the”.</p>
<p>So you keep the words you’ve met so far, and look each new one up before you add it. You can keep them in a list. Or you can keep them in a set, which is a dictionary without values. The program’s the same, apart from one word. To make both of them sweat, I’ve given them 5,000 words that are all different.</p>
${o.pre[0]}
<p>Did you guess 200? And it gets worse. Double the number of words and run it again. The set takes twice as long, which is fair. The list takes four times as long.</p>
<p>It’s the line <code>if w in seen</code>. It looks the same in both. For a list, though, Python has to go through it from the front and compare. By the time you’re at the last word, that’s 4,999 comparisons, for one line. Add them all up and it’s 12,497,500. The set goes to one place and looks there.</p>
<p>How does it know the place? That’s the best trick in this module, and it’s five pages away. First we need a way to talk about “gets worse”.</p>

<h3>2. Forget the seconds</h3>
<p>Seconds depend on your computer, and on what else it’s doing. So let’s count steps, and only ask how the count grows when there’s more to do.</p>
<p>With n words, the list needs 1 + 2 + 3 and so on, up to n − 1. That’s ½n² − ½n. For n = 5,000, the first part is twelve and a half million, and the second is 2,500. Nobody’s going to miss it. And the ½ depends on what you call a step. So throw both away and say that it grows like n². It’s written <b>O(n²)</b>, and you say “O of n squared”. The set needs about 2n steps, so it’s O(n).</p>
${tab(['Cost', 'n = 1,000', 'n = 1,000,000'], [['O(log n)', '10 ns', '20 ns'], ['O(n)', '1 µs', '1 ms'], ['O(n log n)', '10 µs', '20 ms'], ['O(n²)', '1 ms', '17 minutes'], ['O(2<sup>n</sup>)', 'never', 'never']])}
<p>That’s with a nanosecond for each step. Look at the last two columns of O(n²). With a thousand things it’s a millisecond, and you’d never notice it on your own machine. Then a customer comes who has a million.</p>
<p>(You’ll also see Ω, which means “at least this fast it grows”, and Θ for “exactly like this”. When people say O, they nearly always mean Θ. You can do the same. It’s nice to know the difference if somebody asks.)</p>
${box('A program takes 2 seconds for 10,000 things and 8 seconds for 20,000. What do you suspect?', 'Twice as much and four times as long, so it’s n². Look for a loop inside a loop. Or for a lookup in a list inside a loop, which is the same thing in disguise.')}
${more(`${a('https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/', 'MIT 6.006')} has the lectures on video. This module follows them.`)}

<h3>3. How many photos?</h3>
<p>Before you go on, let’s look at the folder with the ten thousand photos. The simple way is to compare each file with every other one. That’s ½n², so 49,995,000 comparisons of two files. If a comparison takes a millisecond, which is optimistic, you’ll wait for fourteen hours.</p>
<p>Write it anyway. It’s the next thing you’ll do. It’s so simple that it can’t be wrong, and later, when you have a clever version, you’ll want something that you can trust to compare it with. A slow program that’s surely right is one of the most useful things you can own.</p>

<h3>4. Loops in disguise</h3>
<p>If you want to count steps, you have to know what a step is. Adding two numbers is one. Reading one place on the street, if you know its number, is one. That’s why <code>names[7]</code> takes the same time in a list of ten and a list of ten million. The names stand side by side, so the seventh is at the beginning plus seven times the size. You’ve been there in <code>peek</code>.</p>
<p>But a line of Python isn’t a step. Some very short lines have a loop hidden in them:</p>
${tab(['You write', 'It costs', 'Because'], [['s[i]', 'O(1)', 'the place can be worked out'], ['s.append(x)', 'O(1), mostly', 'more on the next page'], ['s.pop()', 'O(1), mostly', 'takes the last one'], ['s.pop(0)', 'O(n)', 'everybody moves up one'], ['s.insert(0, x)', 'O(n)', 'the same, the other way'], ['x in s', 'O(n)', 'looks at each'], ['x in d', 'O(1), expected', 'd is a set or a dictionary'], ['s[a:b]', 'O(b − a)', 'copies that part'], ['sorted(s)', 'O(n log n)', 'you’ll write it yourself']])}
<p>O(1) means that it doesn’t get slower when there’s more. It doesn’t mean that it’s fast.</p>
<p>My favorite in this list is <code>pop(0)</code>. Somebody needs a line of jobs, first come, first served, and takes them from the front of a list. With ten jobs in the test it’s fine. With a hundred thousand, every job that leaves makes all the others move up one place, and that’s five billion moves for doing nothing. Python has a thing called <code>deque</code> for this, which can take from either end.</p>
${more(`${a('https://wiki.python.org/moin/TimeComplexity', 'What Python’s containers cost')}, kept up by its community.`)}

<h3>5. When the list is full</h3>
<p>Things that stand side by side are quick to find. But what if you want to add one, and the place after the last is taken by somebody else? Then the whole list has to move. Get a bigger piece of memory, copy everything over, and put the new one at the end.</p>
<p>How much bigger? If you only make room for one more, you’ll be moving again next time, and the time after that.</p>
${o.pre[1]}
<p>Half a million copies against a thousand. If you double each time you have to move, moving gets rarer as the list gets longer. And you can work out what it costs: the moves copy 1 + 2 + 4 + 8 and so on, and in that row, each number is one more than all the ones before it together. So the whole thing is less than twice the last move. Per item, that’s less than two copies.</p>
<p>One single <code>append</code> can still be slow, if it’s the one that has to move the house. But that can’t happen often. When any n operations in a row cost at most some fixed amount each, on average, it’s called <b>amortized</b>, like a machine that you pay off over the years.</p>
${more(`${a('https://github.com/python/cpython/blob/main/Objects/listobject.c', 'Python’s own list')} is written in C, and you can read it now. Look for list_resize. It grows by about an eighth and not to double, and the argument still works.`)}

<h3>6. And when it’s empty again</h3>
<p>If a list shrinks, should it give the memory back? Sure. When?</p>
<p>The obvious answer is: when it’s only half full, halve it. Try it on paper with 8 places, all taken. Add one. Now there are 16 places and nine things in them. Take one away. Eight in 16, half full, so back to 8 places. Add one. Move again to 16. Every single operation moves the whole house. It would have been better not to be so tidy.</p>
<p>So wait until it’s only a <i>quarter</i> full, and then halve it. After every move, whichever way, there’s plenty of room in both directions before the next. You’ll find the same trick in a thermostat, which doesn’t switch on at 68 and off at 68, and for the same reason.</p>
<p>In the lab the checker will add and remove at exactly the worst moment, to see whether you thought of it.</p>

<h3>7. Working out the place</h3>
<p>Now the trick. A list finds number 7 at once because it can calculate where it is. We’d like to do that with “cat”. So turn the word into a number, and the number into a place.</p>
<p>Take five places, 0 to 4, and do it by hand. Add up the letters, with a as 1 and b as 2, and take the remainder by 5.</p>
${o.tab[3]}
<p>Where’s “bee”? You don’t search. 2 + 5 + 5 is 12, the remainder is 2, go to place 2 and there it is. It took no longer than it would with a million words. That’s a <b>hash table</b>, and the rule that makes a number out of a word is a <b>hash function</b>. You met one in Git that did the same job.</p>
<p>But look at dog and cow. They both want place 1. This is a <b>collision</b>, and you can’t get rid of them, because there are more words than places. (You know the pigeons from F2a.) So let each place hold a short list. At place 1 there are dog and cow, and if you’re looking for cow you go to place 1 and compare with two words, and not with five.</p>
${o.pre[2]}
<p>Read it slowly. That’s all a dictionary is. If the words are spread evenly, each of those short lists has about n / m words in it, for m places. Keep that near 1, by doubling the table when it fills up, as you did with the list, and a lookup takes a handful of steps however many there are.</p>
${more(`${a('https://craftinginterpreters.com/hash-tables.html', 'Robert Nystrom builds one in C')}, step by step, without the short lists.`)}

<h3>8. What can be a key?</h3>
<p>Try to use a list as the key of a dictionary, and Python says <code>unhashable type</code>. It’s one of the first errors that everybody gets, and now you can see why it’s there.</p>
<p>Suppose that it allowed it. You put something in under [1, 2]. Python works out the place from the 1 and the 2. Then somebody appends a 3 to that very list. It’s still lying at the old place, but if you look for it, the calculation leads you somewhere else. It’s in there, and you’ll never find it again. So a key must be something that can’t change, like a number, a text or a tuple.</p>
<p>And two keys that are equal must give the same number, or you’d look in the wrong place for something that’s there. If you write a class of your own and tell Python when two of them are equal, you have to tell it that as well.</p>
${box('Where does “act” go with our rule? What does it say about the rule?', 'To place 4, where cat is, since it has the same letters. Every word meets all of its anagrams. A good hash function cares about the order of the letters too.')}

<h3>9. Somebody who wants to hurt you</h3>
<p>Take 100 places and the remainder by 100. That’s a sensible rule. Now the keys are order numbers, and they happen to be 100, 200, 300. They all go to place 0. Your clever table is a list again, with extra work.</p>
<p>That can happen by accident. It can also happen on purpose. For any rule that you can write down, there are keys that all collide. If somebody knows your rule, he can send a web server a form with a few hundred thousand such names in it, and one small request keeps it busy for minutes. In 2011 it turned out that this worked against most of the languages that websites are written in.</p>
<p>What can you do, if every rule has bad keys? Don’t tell him the rule. Better, don’t know it yourself. Let the table roll the dice when it’s made:</p>
${c(`place = ((a * k + b) mod p) mod m`)}
<p>p is a prime larger than all keys, and a and b are random. For any two different keys, the chance that they collide is then at most about 1 in m, <i>whatever</i> the keys are.</p>
${o.pre[3]}
<p>This is why the table of costs said O(1), <b>expected</b>. It’s an average over the table’s own dice, and it holds for every input. You aren’t hoping that people are nice. In an interview, keep the three kinds apart, because hardly anybody does. The <b>worst case</b> is a promise for every single time. Expected is an average over your own dice. Amortized is an average over many operations in a row. Adding to a hash table is expected <i>and</i> amortized.</p>
${more(`${a('https://en.wikipedia.org/wiki/Universal_hashing', 'Universal hashing')} has the proof for 1 in m.`)}

<h3>10. Two half answers</h3>
<p>Your browser keeps pictures so that it doesn’t have to fetch them again. There’s only so much room. When it’s full, something has to go, and a good guess is the one that hasn’t been used for the longest time. You know the name from F1, <b>LRU</b>.</p>
<p>So it has to find a picture by its name, quickly. It has to note that one was just used. And it has to throw out the one that’s waited longest. Which container does that?</p>
<p>A dictionary finds by name, and has no idea who was used when. A list in order of use knows who’s last, but if you use one from the middle, you have to find it, take it out, and move everybody else up. Neither of them can do it. It’s one of the most common questions in interviews, and that’s the reason.</p>
<p>Don’t read on right away. What’s missing in each of them, and could one help out the other?</p>

<h3>11. Neighbors holding hands</h3>
<p>Here’s a kind of list where nobody has to move up. Each thing knows its two neighbors, the one before and the one after, and that’s the only order there is. They can be anywhere in memory. It’s called a <b>linked list</b>. If you want to take somebody out of the middle, his two neighbors join hands, and he’s gone. Two changes, whether there are ten or ten million.</p>
<p>It’s hopeless at finding anybody, of course. You’d have to go from hand to hand. But we have somebody who’s good at finding.</p>
${o.pre[4]}
<p>The dictionary tells you where the thing is, and the linked list knows the order. If b is used, the dictionary leads you straight to it, its neighbors join hands, and it goes to the end of the row. If you need room, the one at the other end goes. Each step takes the same time, always.</p>
<p>Put two such structures side by side and each covers for the other. When you’re asked for something that no container can do, ask yourself which two could do it together.</p>
${box('When the oldest one is thrown out, you’re holding it by the hand. Why does it need to have its own name written on it?', 'Because its entry in the dictionary has to go as well, and from the thing alone you couldn’t find that.')}

<h3>12. Two fingers</h3>
<p>So why does anybody bother to sort? Because a hash table throws the order away. Ask it for the next larger one, or for everything between March and May, and it has to look at all it has. A sorted list just knows.</p>
<p>And sometimes sorting turns a hard question into a walk. Which two of these numbers add up to 19?</p>
${c(`2   5   8   11   14
^                 ^`)}
<p>Put a finger on the smallest and one on the largest. 2 + 14 is 16. Too small. Now think about the 2. It’s just been tried with the largest partner that there is, and it wasn’t enough. So the 2 is out, for good. Move the left finger. 5 + 14 is 19.</p>
<p>If the sum’s too large, the right one is out, by the same argument. Each step gets rid of one number, so you’re through after n − 1 steps at most. With two loops it would have been ½n².</p>
<p>You’re about to solve this one twice, like this and with a table, and it’s probably the most famous interview question there is.</p>

<h3>13. Meetings</h3>
<p>Here’s another walk. Some meetings overlap, and you want to see when you’re busy at all.</p>
${run('Which meetings become one?', `
meetings = [
    (14, 15), (9, 11), (10, 12),
    (12, 13), (16, 18), (17, 17.5)]
done = []
for start, end in sorted(meetings):
    if done and start <= done[-1][1]:
        last = done[-1]
        last[1] = max(last[1], end)
    else:
        done.append([start, end])
for m in done:
    print(m)
`)}
<p>Because they’re sorted by when they begin, you only ever have to compare with the last one. If this one doesn’t reach it, it can’t reach any that came before.</p>
<p>Two small decisions are hidden in there. The <code>&lt;=</code> says that a meeting that ends at 12 and one that begins at 12 are one long block. Maybe that’s right. Maybe your boss wants to see the gap. And <code>max</code> looks unnecessary, until you find the meeting from 17 to 17:30 that lies inside the one from 16 to 18. Without it, the long meeting would suddenly end at half past five.</p>
<p>If you get a question like this in an interview, ask about the two that touch before you write anything. It’s half the reason why they ask it.</p>

<h3>14. Cards</h3>
<p>I keep saying “sort it”. How do you do that?</p>
<p>Take two small piles of cards, each one already in order, with the smallest on top. Making one sorted pile out of those is easy. Look at the two on top, take the smaller, and again. Every card gets picked up once.</p>
<p>Now you have one big pile that’s a mess. Cut it into two halves. If only those were sorted! Well, sort them. How? Cut each into halves. And so on, until you’re holding single cards, and a single card is always in order.</p>
${run('How many comparisons for 1,000 numbers? n · log n would be 9,966.', `
import random
count = 0

def merge_sort(a):
    global count
    if len(a) <= 1:
        return a
    half = len(a) // 2
    left = merge_sort(a[:half])
    right = merge_sort(a[half:])
    out, i, j = [], 0, 0
    while i < len(left) \\
            and j < len(right):
        count += 1
        if left[i] <= right[j]:
            out.append(left[i])
            i += 1
        else:
            out.append(right[j])
            j += 1
    return out + left[i:] + right[j:]

print(merge_sort([5, 2, 7, 1]))
numbers = random.sample(range(9999), 1000)
count = 0
merge_sort(numbers)
print(count, 'comparisons')
`)}
<p>It’s called <b>merge sort</b>. At the top, n cards are merged. One level down there are two piles with half as many, and that’s n again. Every level costs n, and there are as many levels as you can halve n. So it’s O(n log n).</p>
<p>The <code>&lt;=</code> has a job here too. If two cards are equal, the one from the left goes first, so equal cards stay in the order they had. A sort like that is called <b>stable</b>. Sort your customers by name, and then by city with a stable sort, and within each city they’re still in order by name.</p>
${more(`${a('https://visualgo.net/en/sorting', 'VisuAlgo')} shows it moving. ${a('https://github.com/python/cpython/blob/main/Objects/listsort.txt', 'How Python sorts')}, told by the man who wrote it, is a pleasure to read.`)}

<h3>15. What does a function cost that calls itself?</h3>
<p>For merge sort you can write it down as an equation. T(n) is the cost for n cards. It calls itself twice with half as many, and then merges:</p>
${c(`T(n) = 2 T(n/2) + n`)}
<p>Don’t try to solve it with algebra. Draw it. Write into each call the work that it does by itself, and add up each level:</p>
${o.pre[8]}
<p>Here all the levels are the same, so multiply by how many there are. But it doesn’t have to be like that. Take 2 T(n/2) + 1, one step for each call. The levels cost 1, 2, 4, 8, and the last one has as much in it as all the others together. So count the last one, and it’s O(n). Or take 2 T(n/2) + n². The levels cost n², a half of that, a quarter. The first one is most of it, and it’s O(n²).</p>
<p>So all you need to know is whether the levels grow, shrink, or stay as they are. If there are a calls, each with n/b, and the call itself does n<sup>c</sup> steps, then each level costs a/b<sup>c</sup> times as much as the one above it:</p>
${o.tab[5]}
<p>This is called the <b>master theorem</b>. You’ve got a page with eight of those coming up, and I’d draw each one before looking at the table.</p>
${box('In 1960 Anatoly Karatsuba, 23 years old, found a way to multiply two long numbers with three multiplications of half the length: T(n) = 3 T(n/2) + n. Is that better than school?', 'a = 3 and b<sup>c</sup> = 2, so the levels grow, and the last one counts: n to the power of log₂ 3, about n<sup>1.585</sup>. In school it was n². His professor had just announced a conjecture that n² couldn’t be beaten. Python uses this for very long numbers.')}

<h3>16. Nobody can do better</h3>
<p>Could somebody very clever sort with fewer comparisons? People tried for years. Then somebody proved that they could stop.</p>
<p>Take three cards. They can lie in six different orders, and your program has to find out which one it is. Each comparison gives it a yes or a no. After one, it can tell two cases apart. After two, four. That’s not enough for six, so it’ll sometimes need three.</p>
<p>With n cards there are n! orders, 1 · 2 · 3 and so on up to n. So you need log₂(n!) comparisons at least.</p>
${o.pre[9]}
<p>For a thousand cards it’s 8,530, and merge sort took around 8,700. There’s hardly anything left to gain. The same argument says that finding something among n sorted things takes log₂ n comparisons at least, so nobody will ever beat the phone book either.</p>
<p>It’s the twenty questions from F1 again, by the way. You’re buying information, and each comparison is worth one bit.</p>

<h3>17. Unless you don’t compare</h3>
<p>There was a small condition in that proof. It’s about programs that <i>compare</i>. What if you don’t?</p>
<p>A thousand people are to be sorted by age. Put up 120 boxes, and let everyone go to the box with their age on it. Then empty the boxes from 0 to 119. Done, in order, and no two people were ever compared. It’s called <b>counting sort</b>, and it takes n steps and one for each box. The way out of the proof is that choosing one of 120 boxes tells you a lot more than a yes or a no.</p>
<p>For numbers up to a million you’d need a million boxes. Instead, take ten, and go through several times, one digit after another. Start with the last digit, which feels wrong:</p>
${o.pre[10]}
<p>Look at 329 and 355 in the last step. They both go into box 3. They come out in the right order only because the step before had put 329 in front, and equal ones keep their order. If the sort weren’t stable, each step would wreck what the last one had done. This is <b>radix sort</b>, and in the 1920s there were machines the size of a desk that did it with punched cards.</p>
${box('Would you sort 50 telephone numbers with boxes?', 'Not with one box for each number, there’d be billions of empty ones to go through. It only pays when the numbers don’t go much higher than there are things to sort.')}

<h3>18. The emergency room</h3>
<p>Patients come in all the time, and whoever is worst off goes next. If you keep them sorted, it’s easy to say who’s next, and each new one costs O(n) to put in. If you don’t, it’s the other way round.</p>
<p>What if you sort them only a little? Arrange them in a tree with a single rule: nobody is more urgent than the one above. So the most urgent is at the top. Below that, it’s a mess, and nobody cares.</p>
${o.pre[11]}
<p>This is a <b>heap</b>. It doesn’t even need a tree. Write it into a list, row by row, and you can calculate who’s where: below place i are 2i + 1 and 2i + 2, and above it is (i − 1) // 2. Check it with the 5.</p>
<p>A new one comes in. Put it at the end, and let it climb as long as it’s more urgent than the one above. When the top leaves, put the last one in its place and let it sink, always trading with the more urgent of the two below. Both follow one path between the top and the bottom, and with a million patients that’s twenty steps.</p>
${o.pre[12]}
<p>When you turn a whole list into a heap, don’t add them one by one. Start in the middle and go backwards to the front, and let each one sink. Half of them are at the bottom and can’t go anywhere. A quarter can sink by one, an eighth by two. Add that up and it’s less than n. Most people won’t believe you.</p>
${more(`${a('https://docs.python.org/3/library/heapq.html', 'heapq')} is the one in Python, and there’s a good explanation at the bottom of its page.`)}

<h3>19. The hundred largest of a billion</h3>
<p>A billion numbers go by, one after the other, and you want the hundred largest. You can’t keep them all. How much do you have to remember?</p>
<p>A hundred. Keep them in a heap, with the <i>smallest</i> on top. Along comes a new one. If it’s not larger than the one on top, it doesn’t belong to the best hundred, and you forget it. If it is, the one on top has to go. That’s the one you have at hand anyway.</p>
<p>It’s the wrong way round, isn’t it? You want the largest, and you keep the smallest on top. But the one on top is the one who’s closest to being thrown out, so that’s who you need to see. This turns up in all sorts of places: the top ten of a game, the slowest requests of a day, the best matches in your search engine from F2.</p>
<p>How do you know that it’s right? After each number, the heap holds the hundred largest so far. It was true after the first hundred, and each step keeps it true. You know what that’s called.</p>

<h3>20. Ask what it has to do</h3>
<p>You’ve now got five ways to keep things, and here’s how to choose. Don’t begin with “I could use a hash table”. Write down what your program has to do, and how often. Then look for whoever is good at what happens most.</p>
${o.tab[6]}
<p>Who’s logged in right now? Find by name, add, remove, thousands of times a minute, and nobody ever asks for an order. A hash table. A calendar, “what’s next after three o’clock?”, with things coming and going? That needs an order that you can change, and it’s the balanced tree from F4. Which of fifty servers has the least to do? A heap.</p>
<p>And your photos? What do you do most? You look whether there’s already one like this. So “like this” has to become a key.</p>

<h3>21. Four things to try</h3>
<p>Before the interviews, a few things to try. They take five minutes each, and you’ll remember them longer than anything that I’ve said. Write down what you expect first.</p>
<p>How few words must there be on the first page until the list is as fast as the set? You’ll have to repeat it many times, since one round is too short for the clock. There is such a number, and it’s larger than most people think.</p>
<p>Let the list grow by a half each time and not to double, and then by a tenth. How many copies is that for each item? What do you save?</p>
<p>Give merge sort a list that’s already in order, and count. Then add one line: if the last of the left half isn’t larger than the first of the right half, you’re done. Count again.</p>
<p>And print <code>sys.getsizeof(s)</code> while a list grows to 100. You can see it move house.</p>
<p>Then take a program that you wrote before this module, and go through it with the table of loops in disguise. If you find a <code>pop(0)</code>, I won’t tell anybody.</p>

<h3>22. Saying it out loud</h3>
${ask('How does a hash table work?', 'It works out from the key where the thing must be. A hash function turns the key into a number, and the remainder by the size of the table is the place. If two keys get the same place, that place holds a short list, or you try the next one along. If the table gets too full it’s doubled and everything’s put in again. So finding, adding and removing are O(1) expected. The worst case is O(n), if all keys collide.', 'What can’t be a key, and why? What if somebody sends you bad keys on purpose? When would you rather have a tree? (When you need an order.)')}
${ask('Your endpoint got slow as the number of users grew. What do you look for?', 'First I’d measure whether the time grows with the number of users, or with its square. If it doubles and the time gets four times as long, I look for a loop in a loop. Often the inner one is hidden: a lookup in a list, a pop from the front, or one database query for each row. The repair is usually a dictionary that I build once before the loop, or one query for all of them.', 'How would you prove that this was it? (The same measurement before and after, with 1,000, 2,000 and 4,000 users.)')}
${ask('Find the 100 most frequent search terms of a day.', 'Count with a hash table, one pass. Then keep a heap with 100 entries and the smallest count on top, and go through the counts once. That’s O(n) for counting and O(m log 100) for m different terms. If they don’t fit into memory, I split them by the hash of the term into files, so that each term is in exactly one, count each file, and merge the best hundred of each.', 'Why not sort them all? What if it’s about the last hour, all the time?')}
${ask('When is O(n log n) better than O(n)?', 'When n is small enough, or the steps are cheaper. O hides a factor. Going through a sorted list in order is very kind to the cache, and a hash table jumps all over memory. If I need the result in order anyway, or if the data’s sorted already, sorting wins too. In the end I’d measure with the sizes that we really have.', 'Have you got an example with numbers? (You do, if you did the first experiment on the last page.)')}`,

project: { name: 'dupes', goal: 'A tool that finds files with the same content in a folder, quickly.', stages: [
 ['l3', 'the one that can’t be wrong', `<p>Compare everything with everything. Try it on texts first, then on real files.</p>${run('Six texts. How many comparisons?', `
files = {'a': 'x', 'b': 'yy', 'c': 'x',
         'd': 'z', 'e': 'yy', 'f': 'x'}
names = list(files)
count = 0
for i in range(len(names)):
    for j in range(i + 1, len(names)):
        count += 1
        if files[names[i]] \\
                == files[names[j]]:
            print(names[i], names[j])
print(count, 'comparisons')
`)}<p>For a real folder, <code>os.walk</code> gives you all the files in it and below. Take one with a hundred files, and time it.</p>`, ['It works on a real folder with 100 files.', 'I worked out how many comparisons it’d be for 10,000.']],
 ['l9', 'what’s “like this”?', '<p>Two files of different size can’t be the same. And you can get the size without opening the file. So make a dictionary: the size is the key, and the value is a list of names. Then only look at lists with more than one name in them.</p><p>Print how many files are left. In most folders nearly all of them are gone by now, and you haven’t read a single byte.</p>', ['I know how many of my files share their size with another one.', 'Everything that the slow version found is still in there.']],
 ['F3-5', 'a name made from the contents', '<p>For those that are left, do what Git does. Take <code>hashlib.sha256</code> of the contents, and that’s your next key. Read the file in pieces of 1 MB and hand them over one after the other, since a film doesn’t fit into memory.</p><p>There’s one more step that saves a lot. Hash only the first 4 KB of each, and do the whole file only if those agree. Count the bytes that you read, with and without it.</p>', ['The slow version and the fast one find the same groups in the same folder.', 'I have a small table: files left and bytes read after each step.']]] },

tasks: {
'F3-5': { title: 'Lab, parts 1 and 2: a list that grows, a table that can’t be tricked', task: 'You write the list that moves house, and it counts every single copy. Then the hash table with random numbers in its rule, and the checker sends it 4,096 keys that were picked to annoy you.</p><p>First on paper: with room for 1, 2, 4, 8 and so on, how many copies do eight appends cost? 1 + 2 + 4 = 7. Then do it for a thousand, so that you’ll know whether your counter is right.</p><p>Get memory with <code>[None] * size</code> and move things yourself. If you call <code>append</code> on it, Python does the work and you see nothing. For the table, draw new random numbers each time you rebuild it. All of the checker’s keys are multiples of 2<sup>20</sup>. What would k mod 4096 do to those?',
  hints: ['Grow when it’s full. Shrink when less than a quarter is used.', 'In each short list, keep the key and the value together as a pair.'],
  done: ['2 of 2 for part 1 and 3 of 3 for part 2.', 'I counted the copies for 1,000 appends on paper, and can say why it’s never more than 2n.', 'I can explain why every fixed rule has bad keys, and what the dice change about it.'] },
'F3-4': { title: 'The cache that forgets', task: 'Room for three. When the fourth comes, whoever was used longest ago has to go. Every operation takes the same time, with three things in it or three million.</p><p>Play it with slips of paper first. Put a, b, c. Look at a. Put d. Who goes? It’s b. Watch your hands while you do it: which slip did you have to find, and what did you do with the order?</p><p>Here’s something that saves a lot of ifs. Put an extra node at each end that never holds anything. Then every real one always has two neighbors, even when it’s the only one.',
  hints: ['Two small helpers will do: take a node out, and put a node at the front.', 'When you throw out the last node, how do you know which key to delete from the table?'],
  done: ['All checks pass with a list of my own.', 'I drew all the pointers before and after a <code>get</code> on one in the middle.', 'I wrote it again in about ten lines with JavaScript’s <code>Map</code>, which remembers the order, and compared the two.'] },
'F3-1': { title: 'The most famous question', task: 'Which two numbers add up to 9? In [2, 7, 11, 15], it’s the ones at places 0 and 1. You’ll solve it twice.</p><p>Write the simple way with two loops on paper first. Then look at the inner loop and ask what it’s doing. It’s asking “is there a 7 somewhere?”, over and over. You know somebody who can answer that at once.</p><p>For the second version, sort and use two fingers. Since you have to return places and not numbers, sort the <i>places</i> by the numbers that are there.',
  hints: ['Look for the partner before you put the present number into the table. Which check fails otherwise?', 'If you sort a list of places, the original stays as it was.'],
  done: ['All checks pass.', 'I wrote down why a finger may move, for both directions.', 'I can say which one I’d use for a sorted file that’s too big for memory, and why.'] },
'F3-2': { title: 'Busy times', task: '[1, 3), [2, 5) and [8, 9) become [1, 5) and [8, 9). You’ve seen the idea. This time there are rules for everything: what happens when two only touch, when one is empty, and when somebody gives you nonsense.</p><p>The round bracket means that the end doesn’t belong to it. [1, 3) has 1 and 2 in it. That’s how you write times if you want them to fit together without gaps, and it’s why [1, 3) and [3, 5) make exactly [1, 5).</p><p>Draw five of them as lines, sorted by where they begin, and go along with your finger. What’s the one thing you need to remember?',
  hints: ['When two overlap, the new end is the larger one. Which case goes wrong if you simply take the later one?', 'Check all of them before you change anything.'],
  done: ['All checks pass, starting from an empty file.', 'The sentence that stays true in my loop is there as a comment.', 'I worked out how many hours two days have if you write them as 00:00 to 23:59, and how many with half-open ones.'] },
'F3-9': { title: 'With a pencil: functions that call themselves', task: 'Eight equations, and for each the cost. Draw a tree for each one first and add up the levels, even if you can see the answer in the table.</p><p>A small one to start with: T(n) = T(n/2) + 1, and T(1) = 0. For 8 it goes 8, 4, 2, 1. Three steps, so 3.',
  hints: ['Work out log<sub>b</sub> a first and compare it with c.', 'If the size only shrinks by subtracting, the table doesn’t help. Draw it.'],
  done: ['I got each one right, or found my mistake and wrote it down.', 'I have a tree on paper for the first and the fourth.'] },
'F3-3': { title: 'The fullest rooms', task: 'People walk into rooms and out again. A screen shows the three fullest ones, at any moment. There are 200,000 rooms, so you can’t sort them each time.</p><p>Do it without a heap first. A table with the counts, and sort when somebody asks. Get all the checks for the rules to pass like that. Then take the sorting out, put your own heap in, and see whether they still pass. That way you’re never fixing two things at once.</p><p>Rooms with the same count need a fixed order, or the screen flickers between them. Here it’s by name.',
  hints: ['The heap holds k rooms, and the one that should leave first is on top. Of two rooms with the same count, who’s that, "ant" or "bee"?', 'You can build the heap at the moment somebody asks, from the counts.'],
  done: ['All checks pass with my own heap.', 'I did push and pop by hand on a heap of 7, with every trade marked.', 'I worked out what <code>top(k)</code> costs for 200,000 rooms and k = 10, and what sorting would.'] },
'F3-6': { title: 'Lab, parts 3 and 4: a heap, and three ways to sort', task: 'A heap in a plain list, this time with the largest on top, and a way to sort that comes out of it for free. Then merge sort, counting sort and radix sort. The checker hides <code>sorted</code> from you, counts your comparisons, and looks whether equal things kept their order.</p><p>Draw the list [9, 5, 8, 1, 3] as a tree. Then push a 10 and let it climb.</p><p>Count every trade in <code>swaps[0]</code>. That’s how the checker sees whether you built the heap the clever way, from the middle backwards, or one by one. Radix sort has to use your own counting sort, with digits in base n.',
  hints: ['build_heap goes from n // 2 − 1 down to 0 and lets each one sink.', 'Merge sort is stable if it takes from the left half when two are equal.'],
  done: ['3 of 3 for part 3 and 2 of 2 for part 4, and <code>python3 check_dslab.py all</code> passes ten times in a row.', 'I compared the number of trades for building a heap from 4,096 increasing keys, in both ways.', 'I can explain why radix sort starts with the last digit.'] },
'F3-7': { title: 'With a pencil: the rest', task: 'Twelve questions about cost, hashing, heaps and sorting. For a small one to begin with: ten comparisons can tell 1,024 cases apart. So to find one of a thousand things you need ten at least.',
  hints: ['When it’s about what nobody can do better, count how many cases have to be told apart.'],
  done: ['I checked every answer, and for each miss I found the step where it went wrong.'] },
'F3-10': { title: 'For your GitHub: finish dupes', task: 'You have all three steps. Now make it something that you’d dare to run on your own photos.', teach: `
<pre>
$ python3 dupes.py ~/Pictures
3 files, 4.1 MB each, 8.2 MB wasted
  2024/beach.jpg
  backup/beach.jpg
  old/IMG_0043.jpg
</pre>
<p>(The numbers are made up. Yours won’t be.)</p>
<p>It must never delete anything. It tells you what it found, and you decide. That’s one sentence for the README, and people will look for it.</p>
<p>Then think about the odd cases. Empty files: they’re all the same, so is that a finding? Files that you aren’t allowed to read. Two names that lead to the same file. Decide for each one, and write a test.</p>
<p>The table that makes it interesting has a row for each step: how many files are left, how many bytes were read, how long it took. Put the slow version in as well. In an interview you can go through that table from top to bottom, and it tells the whole story of this module: what do I look up, and what’s it like to be the key?</p>
<p class="more">More: ${a('https://docs.python.org/3/library/hashlib.html', 'hashlib')} and ${a('https://docs.python.org/3/library/os.html#os.walk', 'os.walk')}.</p>`,
  hints: ['A large file mustn’t be in memory all at once.', 'What do two names for the same file look like to your program? Look at <code>os.stat</code>.'],
  done: ['It finds the same groups as the slow version in a folder with at least 200 files.', 'It copes with empty files, files it can’t read, and links, and the README says how.', 'The README has a table with time and bytes for both ways.', 'I can explain why equal hashes mean equal files in practice, and what I’d do to be completely sure.'] },
'F3-8': { title: 'Fifty thousand jobs a minute', task: 'Jobs come in, 50,000 a minute, each with a priority and an ID. The most important goes first. Some get canceled by their ID. And a screen shows the ten most urgent. What do you use? Write a page, and defend it.</p><p>List the four operations first. Beside each, write which question it asks. “Who’s the largest?” “Who has this number?” Then see who can answer what. No single one can do it all, and you’ve been there before.',
  hints: ['A heap can’t find anything by ID. Somebody else has to tell it where the thing is.'],
  done: ['I wrote it first and marked it afterwards.'] }
}
});
}
