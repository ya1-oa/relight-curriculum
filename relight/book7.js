// F2 as a book (CP-0051). See book1.js.
{
const { run, more, a, ask, OLD, box, c, tab } = window.BOOKKIT;
const o = OLD('F2');

BOOK('F2', {
why: `You type a few words, and out of a thousand of your own notes the right one comes up first. In this module you build that, without a library, and it takes about sixty lines. The idea behind it is a little shocking: you treat a text as an arrow in space, and look for the arrow that points the same way. The same arrows turn up later in your renderer, where they’re real ones. After that come two other pieces of mathematics that programmers can’t do without. One is how to be certain that a loop is right. The other starts with the remainder of a division, like the time on a clock, and an hour later you’ve built the lock that protects your bank account. It follows MIT’s 18.06 for the arrows and 6.042 for the rest. School arithmetic is enough to start.`,

order: '1 2 F2-2 3 4 F2-10a 5 6 7 8 F2-4 F2-9 F2-10 9 10 11 12 13 F2-1 14 15 16 17 18 19 20 F2-5 21 22 23 24 F2-3 25 26 F2-6 F2-7 27 F2-8 v'.replace(' F2-10a', ''),

lesson: `
<h3>1. A text is an arrow</h3>
<p>Start with something smaller than a text. (3, 4) is two numbers in a fixed order, and you can draw it: three steps to the right, four steps up, and an arrow from where you began to where you ended. A list of numbers like that is a <b>vector</b>.</p>
<p>How long is the arrow? The steps to the right and the steps up make a right angle, so it’s Pythagoras. 3² + 4² is 25, and the root of that is 5. If there are three numbers, or three thousand, you do the same: square them all, add, take the root. You can’t draw it any more, but nobody stops you from calculating.</p>
<p>Now take a text and count its words. “The cat eats cat food” has the, cat, eats and food in it, and the counts are 1, 2, 1, 1. That’s a vector too, in a space with one direction for every word. I admit that it’s an odd thing to do. But two texts about cats have big numbers in the same places, so their arrows ought to point roughly the same way. And a text about cars should point somewhere else entirely.</p>
<p>So we need a way to ask two arrows whether they point the same way.</p>
${more(`${a('https://www.3blue1brown.com/topics/linear-algebra', '3Blue1Brown’s Essence of Linear Algebra')} shows the next few pages as moving pictures. Nothing I can write is as good as watching it.`)}

<h3>2. One number for two arrows</h3>
<p>Multiply them place by place, and add up:</p>
${c(`(3, 4) . (2, 1) = 3*2 + 4*1 = 10`)}
<p>That’s the <b>dot product</b>. It’s big if both have big numbers in the same places. For our texts, that means the same words.</p>
<p>It also knows about angles, and you can see it with Pythagoras. Take two arrows a and b from the same point, and connect their ends. The third side of that triangle is b − a. How long is it? If you square it and multiply out, you get</p>
${c(`|b - a|² = |a|² + |b|² - 2 (a . b)`)}
<p>But if there’s a right angle between a and b, Pythagoras says that it’s just |a|² + |b|². Both can only be true if the dot product is 0. So 0 means a right angle. More than 0 means that they point roughly the same way, and less than 0 that they point away from each other.</p>
<p>There’s still a problem. A text that says everything twice has a dot product twice as large with everything, and it isn’t twice as much about cats. The length gets in the way. So divide by both lengths:</p>
${c(`cos = (a . b) / (|a| * |b|)`)}
<p>What’s left is only the direction. It’s 1 if they point the same way, 0 at a right angle, −1 if they’re opposite. (It really is the cosine that you may remember from school. You don’t need to know that to use it.) This is called <b>cosine similarity</b>, and when somebody talks to you about embeddings and semantic search, this line is what’s running underneath.</p>
${box('Try it: are (1, 2, 2) and (2, 1, −2) at right angles? How long is the first?', '2 + 2 − 4 = 0, so yes. Its length is √(1 + 4 + 4) = 3.')}

<h3>3. The nearest place you can get to</h3>
<p>Here’s a different question that turns out to be the same one. You’re standing in a field at b = (2, 1). A straight road starts at (0, 0) and goes in the direction a = (3, 4). At which point of the road are you closest to it?</p>
<p>You’d walk straight at the road, so that you meet it at a right angle. Any other way is longer. And we have a test for right angles. Call the place p. It’s on the road, so it’s some number x times a. The way from there to you is b − x·a, and that must be at a right angle to a:</p>
${c(`a . (b - x a) = 0
x = (a . b) / (a . a) = 10 / 25 = 0.4`)}
<p>So p is 0.4 · (3, 4) = (1.2, 1.6). The way to it is (0.8, −0.6), and 3 · 0.8 − 4 · 0.6 is 0, as it should be. This is called the <b>projection</b> of b onto a.</p>
<p>What if the road has no direction, a = (0, 0)? Then you’d divide by zero. When you write it as code, that’s the first test.</p>
<p>And here’s something nice. You measured the same thing three times and got 2, 3 and 7. Which single number fits best? Your measurements are a point in space, (2, 3, 7). The points where all three are equal lie on a road, in the direction (1, 1, 1). The closest one is x = (2 + 3 + 7)/3 = 4. It’s the average. You’ve been doing projections since fifth grade.</p>

<h3>4. A line that misses everything a little</h3>
<p>Now the version that makes people a living. You measured 1 at time 0, 2 at time 1, and 4 at time 2. You think it should be a straight line, and it isn’t quite. Which line is the best?</p>
<p>A line is c + d · time. At our three times it gives c · (1, 1, 1) + d · (0, 1, 2). You can choose c and d. So this time you can go in two directions, not only along a road, and it’s more like a floor. You want the point on the floor that’s right below b = (1, 2, 4). The way to it has to be at right angles to <i>both</i> directions. That’s two conditions, and with the dot products worked out they are</p>
${c(`3c + 3d = 7
3c + 5d = 10`)}
<p>Take the first away from the second: 2d = 3. So d = 3/2, and then c = 5/6. The line misses the three points by 1/6, −2/6 and 1/6.</p>
<p>It’s called <b>least squares</b>, because out of all lines, this one makes the sum of the squared misses as small as possible. Every trend line in every spreadsheet is this. If you put the directions into a matrix A as its columns, and write A<sup>T</sup> for A tipped over on its side, all those dot products together become A<sup>T</sup>A x = A<sup>T</sup>b. You’ll see that line in books, and now you know that it only says “at right angles to everything you can reach”.</p>
<p>One thing can go wrong. If all three measurements were taken at the same moment, the two directions are the same one, and the floor is only a road. Then there are infinitely many best lines. You can’t tell a slope from a single moment.</p>
${more(`${a('https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/resources/lecture-15-projections-onto-subspaces/', 'Lecture 15 of 18.06')}, by Gilbert Strang, who makes this look obvious.`)}

<h3>5. A machine for arrows</h3>
<p>I just said “matrix” in passing. It’s a rectangle of numbers, and what it does is take an arrow and give you another one.</p>
${o.pre[0]}
<p>Each number of the result is a dot product of one row with the arrow. That’s how you calculate it. It doesn’t tell you what it <i>does</i>, though. For that, feed it the two simplest arrows. (1, 0) gives you (2, 0), which is the first column. (0, 1) gives you (1, 3), the second one. Every other arrow is made of those two. (3, 4) is three of the first and four of the second, so the result is 3 · (2, 0) + 4 · (1, 3) = (10, 12). The same as above.</p>
<p>So the columns tell you where the basic directions end up, and that’s all there is to know. It means that you can write a matrix down without any formula. A quarter turn to the left: where does (1, 0) go? Up, to (0, 1). Where does (0, 1) go? To (−1, 0). Write those down as columns, and you’re finished.</p>
${o.pre[1]}
<p>That works for anything that treats sums fairly, so that it doesn’t matter whether you add two arrows first or afterwards. Such a thing is called <b>linear</b>. Turning is linear, and so are stretching and mirroring. Moving a thing to somewhere else isn’t, and you’ll see in a moment why that’s annoying.</p>

<h3>6. One after the other</h3>
<p>First turn, then stretch. Or first stretch, then turn. Is it the same? Let S double everything sideways and T be the quarter turn, and send (1, 0) through both.</p>
<p>Turn first: it points up, (0, 1), and there’s nothing sideways left to double. Stretch first: (2, 0), and then it’s turned to (0, 2). So no. With matrices the order counts.</p>
<p>Two of them, one after the other, can be made into a single one, and that’s what multiplying matrices is. The one that acts first is on the right, next to the arrow: in A(Bx), B goes first. The number in row i and column j is the dot product of row i of A with column j of B.</p>
<p>The brackets don’t matter for the result, and they matter a lot for you. Say A and B have a thousand rows and columns. You want A·B·x. If you multiply A by B first, that’s a million numbers with a thousand multiplications each, about two billion operations. If you do B·x first and then A times that, it’s four million. The same answer, five hundred times faster, and all you did was move a bracket. Somebody at your next job is doing it the slow way.</p>

<h3>7. The fourth number</h3>
<p>Now the annoying thing. A game has to move objects, and a matrix can’t. Whatever matrix you take, (0, 0, 0) goes to (0, 0, 0). But a thing at the origin should be able to move like everything else.</p>
<p>The way out is a trick, and it’s a lovely one. Give every point a fourth number that’s always 1. Then a fourth column can add something, because it’s multiplied by that 1:</p>
${o.pre[2]}
<p>And what about a direction, like “up”? It hasn’t got a place, and if you move the house, up stays up. So give a direction a 0 in the fourth position. The same matrix then adds zero times the shift, and leaves it alone. In your renderer you’ll be very glad of the difference between a point and a direction, usually about an hour after you’ve mixed them up.</p>

<h3>8. Farther is smaller</h3>
<p>One more step and you have a 3D picture. A thing twice as far away looks half as big. So to put a point on the screen, divide its x and its y by its distance z:</p>
${c(`(2, 1, 4)  ->  (2/4, 1/4) = (0.5, 0.25)`)}
<p>That’s all there is to perspective. Painters in Florence worked it out around 1420. It isn’t linear, since it divides, so no matrix can do it by itself, and it’s always a separate step at the end.</p>
<p>What about a point behind you? Its z is negative, dividing works fine, and it lands on the screen, upside down, in front of your nose. And at z = 0 you divide by zero. Everybody who writes a renderer sees this happen once. You could be the one who tests for it first.</p>

<h3>9. The first domino</h3>
<p>We leave the arrows now for something quite different. In F2a you proved things for all cases by splitting them up. But a loop can go round any number of times. How do you prove something about infinitely many rounds?</p>
<p>Think of a row of dominoes that never ends. I can’t watch them all fall. But if I know that the first one falls, and that each one that falls knocks over the next, then I don’t need to watch. This is <b>induction</b>. Show it for 0. Then show that <i>if</i> it’s true for some number, it’s true for the next.</p>
<p>Take 1 + 2 + … + n. I say it’s n(n + 1)/2. For 0, there’s nothing to add, and the formula gives 0. Good. Now suppose that it’s right up to n, and add the next number, n + 1:</p>
${c(`n(n+1)/2 + (n+1) = (n+1)(n/2 + 1)
                 = (n+1)(n+2)/2`)}
<p>That’s the same formula with n + 1 in it. So it’s true for 0, so for 1, so for 2, and on and on.</p>
<p>It feels like cheating, doesn’t it? You assume the thing that you want to prove. But you don’t. You only prove that one domino hits the next. A function that calls itself works in just the same way. You write it as if the call for the smaller thing were already right.</p>

<h3>10. Ask for more</h3>
<p>Now and then the domino doesn’t reach the next one, and there’s a strange cure.</p>
<p>A square courtyard, 2 by 2 tiles, or 4 by 4, or 8 by 8, doubling each time. In the middle there’s to be a statue on one tile. You want to cover the rest with L-shaped pieces of three tiles. Can it always be done?</p>
<p>Try it with the dominoes. Cut the big square into four quarters. Each is the size before, so it can be covered, except … the statue is in the middle of the big one, and that’s the <i>corner</i> of one quarter. The other three have no statue at all. What we assumed was about a statue in the middle. It doesn’t help.</p>
<p>So claim more. Say that it can be done <i>wherever</i> the statue is. That’s a much bolder claim, and it’s easier to prove. The statue is in one of the quarters. Put one L in the center, so that it sticks one tile into each of the other three. Now each quarter has exactly one tile that’s taken care of, somewhere. And “somewhere” is what we assumed. All four can be covered.</p>
<p>Because you claim more, you’re also allowed to assume more. Remember it when you’re writing a function that calls itself and it doesn’t quite work. Very often it has to return a little more than you were asked for.</p>
${more(`Chapter 5 of ${a('https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-spring-2015/resources/mit6_042js15_textbook/', 'the 6.042 textbook')} has this courtyard with pictures.`)}

<h3>11. What stays the same</h3>
<p>You have two jugs and a fountain. One jug holds 9 gallons, the other holds 3. You can fill one, empty one, or pour one into the other. Get me exactly 4 gallons.</p>
<p>Try for a minute. You’ll get 9, 6, 3. Try as long as you like and you won’t get 4, and I can say that without having seen what you did. At the start both jugs hold 0. Filling makes it 9 or 3. Pouring adds or takes away amounts that were there already. If both are multiples of 3 before a step, they’re multiples of 3 afterwards. They were at the start. So they always are, and 4 isn’t one.</p>
<p>A sentence like that, which no step can break, is called an <b>invariant</b>. It’s the most useful thing in this whole module. A program can take a billion different roads, and with the right sentence you don’t have to look at any of them. You only look at one step.</p>
<p>There’s one trap. You have to check the step from <i>every</i> state in which the sentence is true, even from those that you’re sure never come up, because being sure is what we’re trying to get to. If some step breaks it there, the sentence is too weak. Then do what you did with the statue, and claim more.</p>
${run('Is the statement checked before each round, or after it?', `
def sum_to(n):
    total, i = 0, 0
    while i < n:
        assert total == i * (i + 1) // 2
        i = i + 1
        total = total + i
    assert total == n * (n + 1) // 2
    return total

print(sum_to(100))
`)}
<p>Swap the two lines in the loop and see which <code>assert</code> complains. An assert doesn’t prove anything. It’s a watchman, and it catches a wrong invariant fast.</p>

<h3>12. Right, and finished</h3>
<p>Here’s how you prove a program. Robert Floyd worked it out in the sixties, and he noticed that there are two separate questions. Is the result right, <i>if</i> it ever stops? And does it stop?</p>
<p>Take the phone book. We’re looking for the first place in a sorted list where the value is at least x.</p>
${o.pre[3]}
<p>The sentence that stays true: everything before <code>lo</code> is below x, and everything from <code>hi</code> on is at least x. At the start there’s nothing before 0 and nothing after the end, so it’s true. If <code>a[mid]</code> is below x, so is all that’s before it, since the list is sorted, and lo can jump to mid + 1. If not, everything from mid on is at least x, and hi can come down to mid. And at the end lo and hi are the same place. Everything before it is below x and everything after isn’t. That’s the place we were looking for.</p>
<p>And does it stop? Find a whole number that’s never negative and gets smaller each round. Here it’s hi − lo. Since mid is always below hi, and mid + 1 is above lo, either branch makes it smaller. So it can’t go on forever.</p>
${o.tab[0]}
<p>Now change <code>mid + 1</code> to <code>mid</code>. It looks harmless. With lo = 4 and hi = 5, mid is 4, and lo becomes 4. Nothing got smaller, and your program hangs until somebody kills it. The invariant was fine, by the way. It would never have given a wrong answer.</p>

<h3>13. Safe and stuck</h3>
<p>That last remark deserves a page of its own, since it’s how real systems fail.</p>
<p>There’s a bridge in the textbook that holds 1,000 cars. A car pays 3 dollars when it drives on and 2 when it leaves. Some engineer had a clever idea: let cars on only while the money taken at the entry minus the money taken at the exit is less than 3,000. Is it safe?</p>
<p>Each car on the bridge accounts for 3 dollars in that difference. So three times the number of cars is never more than the difference, and if that’s under 3,000, there are fewer than 1,000 cars. You can check it step by step. It never breaks. The bridge is safe, and you could sign for it.</p>
<p>But every car that has <i>left</i> paid 3 and then 2. One dollar stays in the difference forever. After 3,000 cars have crossed, the bridge is empty, the difference is 3,000, and the light is red. It’ll be red until the end of time.</p>
<p>“Nothing bad happens” is called <b>safety</b>. “Something good keeps happening” is called <b>progress</b>, and one doesn’t give you the other. A bridge that’s closed is very safe. So for every lock, every limit and every queue that you write, ask both.</p>

<h3>14. What’s left over</h3>
<p>Here begins the third part, and it starts with the clock on the wall. It’s 10 o’clock. What time is it in 100 hours? You don’t count. You divide by 24 and look at what’s left.</p>
${o.pre[5]}
<p>That’s the <b>remainder</b>, <code>%</code>. If two numbers have the same remainder, people say that they’re the same <b>modulo</b> 24, “mod 24” for short. On the clock face they are.</p>
<p>Mind the second line. In Python the result is 6, which is what you want. In C, Java and JavaScript, −90 % 24 is −18, and if that’s an index into a table, you’re reading somewhere you shouldn’t. It’s worth a test whenever you move a program from one language to the other.</p>
<p>What makes remainders so handy is that you may take them whenever you like. What’s the last digit of 1,237 · 4,568? You don’t need the whole thing. 7 · 8 is 56, so it’s 6. You threw away nearly everything before you multiplied, and it made no difference. That means a computer can work with numbers of a thousand digits and never hold one that’s larger than it has to be.</p>

<h3>15. Thirteen multiplications too many</h3>
<p>How would you work out 3<sup>13</sup>? Twelve multiplications. And 3<sup>1000000</sup>? You’d be there a while. Unless you square. 3, 9, 81, 6,561: each step doubles the exponent. And 13 is 8 + 4 + 1.</p>
<p>So keep three numbers. x gets squared each round. z starts as the exponent and gets halved. Whenever z is odd, there’s an x left over, and y collects it.</p>
${tab(['x', 'y', 'z', 'y · x<sup>z</sup>'], [['3', '1', '13', '3<sup>13</sup>'], ['9', '3', '6', '3<sup>13</sup>'], ['81', '3', '3', '3<sup>13</sup>'], ['6,561', '243', '1', '3<sup>13</sup>'], ['43,046,721', '1,594,323', '0', '1,594,323']])}
<p>Look at the last column. It never changes. That’s the invariant, and it’s the reason why it works. At the end z is 0, x<sup>0</sup> is 1, and all of it is in y. For an exponent of a million it’s 20 rounds.</p>
<p>And if you want it modulo something, take the remainder after each multiplication, and nothing gets big. You’ll need this in five pages, with an exponent that has six hundred digits.</p>

<h3>16. Older than algebra</h3>
<p>What’s the largest number that divides both 259 and 70? You could look for all the divisors. For numbers with six hundred digits, you couldn’t. Euclid knew a better way, around 300 BC, and it’s the oldest algorithm that’s still in daily use.</p>
<p>Whatever divides both 259 and 70 also divides 259 − 3 · 70, which is what’s left over, 49. And it works backwards too. So you may swap the pair (259, 70) for (70, 49), and the answer’s the same. Do it again until nothing’s left over:</p>
${o.pre[6]}
<p>There’s your invariant once more: the pair changes and its answer doesn’t. It’s quick, since after two steps the first number is less than half of what it was. The result is called the <b>greatest common divisor</b>, gcd.</p>
<p>Now do the bookkeeping. In every line, write what’s left as “so many times 259 plus so many times 70”. You begin with 49 = 259 − 3 · 70, and you put each line into the next. At the end it says</p>
${c(`7 = 3 * 259 - 11 * 70`)}
<p>You can always write the gcd like that. In class they call it the <b>Pulverizer</b>, after its name in India, where it was found about fifteen hundred years ago. Work through these three lines by hand, because the next page needs them, and the lab wants exactly those two columns.</p>
${box('Try it with 26 and 21.', '26 = 21 + 5, and 21 = 4 · 5 + 1. So 5 = 26 − 21, and 1 = 21 − 4 · (26 − 21) = 5 · 21 − 4 · 26. Check it: 105 − 104.')}

<h3>17. Dividing on a clock</h3>
<p>Dividing by 3 is the same as multiplying by a third, and a third is the number that gives 1 when you multiply it by 3. On a clock there are no thirds. But is there a number that gives 1?</p>
<p>Take a clock with 7 hours. 3 · 1 = 3, 3 · 2 = 6, 3 · 3 = 9, which is 2, 3 · 4 = 5, 3 · 5 = 15, and that’s 1. So here 5 is “a third”. It’s called the <b>inverse</b> of 3, and dividing by 3 means multiplying by 5.</p>
<p>On a clock with 6 hours, the multiples of 3 are 3, 0, 3, 0. You never get to 1. The trouble is that 3 and 6 have a 3 in common. If the gcd is 1, there’s always an inverse, and otherwise there isn’t.</p>
<p>And how do you find it when the clock has a number of hours with six hundred digits? With the Pulverizer. For 7 on a clock of 40, it gives you 1 = 3 · 40 − 17 · 7. On that clock, 40 is 0. So −17 · 7 is 1, and −17 is the same as 23. Check it: 7 · 23 = 161 = 4 · 40 + 1.</p>
${o.pre[7]}

<h3>18. Back to where you started</h3>
<p>Take the powers of 3 on the clock with 7 hours:</p>
${o.tab[2]}
<p>After six steps you’re back at 1. It’s no accident. If p is a prime, and k isn’t a multiple of it, then k<sup>p−1</sup> is always 1 modulo p. Pierre de <b>Fermat</b> wrote it in a letter in 1640.</p>
<p>Here’s why, for 3 and 7. Multiply all the hours from 1 to 6 by 3. You get 3, 6, 2, 5, 1, 4. The same six numbers, shuffled. So the product of all of them hasn’t changed. But we’ve put in a 3 six times. So 3<sup>6</sup> must have been 1. Nothing in there cares that it was 3 and 7.</p>
<p>If the number of hours n isn’t a prime, count only those that have an inverse. That count is called φ(n), “phi”, and k<sup>φ(n)</sup> is 1 for each of them. If n is made of two primes, p · q, then φ(n) = (p − 1)(q − 1). Multiples of p and of q are out, and the rest are in.</p>
<p>So in an exponent you can’t use the remainder mod n. It goes round after φ(n) steps and not after n. People get this wrong on paper all the time, and you’ll have questions about it.</p>

<h3>19. A lock that anyone can close</h3>
<p>You want to send me a secret, and we’ve never met. If we both need the same key, how do I get it to you? Anyone who can listen to that can listen to everything. For two thousand years that was simply the problem with secrets.</p>
<p>In 1977 three people at MIT, Ron Rivest, Adi Shamir and Leonard Adleman, found a lock with two keys. One closes it, and I can print that one in the newspaper. The other opens it, and it never leaves my house. You’ve got all the parts by now. Here it is with numbers small enough to check:</p>
${tab(null, [['I choose two primes', 'p = 3, q = 11'], ['multiply them', 'n = 33'], ['and work out φ(n)', '2 · 10 = 20'], ['choose e, with no factor in common with 20', 'e = 3'], ['find its inverse on the clock of 20', 'd = 7, since 3 · 7 = 21'], ['tell the whole world', 'e = 3 and n = 33'], ['tell nobody', 'd, p, q and φ(n)']])}
<p>You want to send the number 2. You work out 2<sup>3</sup> = 8, and send 8. I work out 8<sup>7</sup> modulo 33, with the squaring from before, and I get 2.</p>
<p>Why does it come back? Together we’ve raised it to the power 3 · 7 = 21, and that’s one more than 20. After 20 steps you’re back at 1, and then there’s one more step, and that’s your message.</p>
<p>And somebody who’s listening? He has e, n and the 8. To find d he’d need φ(n), and for that he’d have to split n into p and q. With 33 that’s easy. With six hundred digits, nobody knows how to do it in a reasonable time. Nobody has proved that it can’t be done, either. That’s worth thinking about for a moment, considering what’s behind it.</p>

<h3>20. How locks get broken</h3>
<p>RSA itself has held up for nearly fifty years. What gets broken is the way people use it.</p>
<p>The primes come from random numbers. You draw a large number, test whether it’s prime, and draw again if it isn’t. Around numbers of 1,024 bits, about one in 710 is prime, so it doesn’t take long. But suppose that a cheap router makes its key just after it’s been switched on, when it has seen nothing random yet. Two routers might pick the same p, with different second primes. Each n by itself is safe. Now take both, and ask Euclid for their gcd. Out comes p, at once, and both are open. Researchers have found thousands of such keys on the open internet.</p>
<p>Or a company gives all its employees the same n and different keys, to save work. From d you can work out p and q, with a few lines that you’ll write in the lab. So each employee can read everybody’s mail.</p>
<p>That’s why nobody should use a cipher of his own making for anything real, and you can build as many as you like for learning. Building one and then breaking it is the best way to find out why.</p>
${more(`${a('https://cryptopals.com/', 'The Cryptopals challenges')} are a series of small exercises where you do just that, on your own machine. People get hooked on them.`)}

<h3>21. Splitting up a number</h3>
<p>I’m thinking of a number below 15. Divided by 3 it leaves 2, and divided by 5 it leaves 3. Those that leave 3 when divided by 5 are 3, 8 and 13. Only 8 leaves 2 when divided by 3. So it’s 8.</p>
<p>It always works like that. If the divisors have no factor in common, the remainders tell you exactly which number it was, as long as it’s below their product. This is the <b>Chinese remainder theorem</b>, and there’s a puzzle like it in a Chinese book from around the fourth century.</p>
<p>You can use it to split a big multiplication into small ones that don’t need each other. 732 · 1,204, with the divisors 97, 98 and 99:</p>
${o.tab[3]}
<p>Each column is done by itself. There’s only one number below 941,094 with the remainders 83, 14 and 30, and it’s 881,328, the answer. When you multiply on paper, each digit waits for the carry from its neighbor, as in the adder from F1. Here nobody waits for anybody. If you’ve got three workers, that’s worth something.</p>

<h3>22. Birthdays</h3>
<p>The last part is about chance, and only as much of it as you need for the lab. F2b takes its time with it.</p>
<p>A probability is a number between 0, never, and 1, certain. If a die is fair, more than 4 has a chance of 2 in 6. If two things have nothing to do with each other you may multiply: two sixes, 1/6 · 1/6.</p>
<p>Now, how many people do you need in a room before two of them probably have the same birthday? Think of a number before you go on. A lot of people say 183, since that’s half a year.</p>
${run('How likely is it with 4, 10, 23, 40 and 57 people?', `
free = 1.0
for people in range(1, 60):
    # the next one needs a day
    # that nobody has yet
    free *= (365 - (people - 1)) / 365
    if people in (4, 10, 23, 40, 57):
        print(people, round(1 - free, 3))
`)}
<p>It’s the pairs that count, and 23 people make 253 pairs. The rule of thumb is that trouble starts at about the square root of twice the number of days. For random IDs of 32 bits, that’s about 93,000. There are four billion of them, and with less than a hundred thousand objects you’ve probably given two of them the same one.</p>

<h3>23. On average</h3>
<p>The average of a random number is called its <b>expected value</b>. Take each value times its probability, and add up. For a die that’s 3.5, which no die has ever shown, so don’t expect it.</p>
<p>There’s one fact about averages that does most of the work. You may always add them. The average of A + B is the average of A plus the average of B, even if A and B depend on each other in some horrible way. So how many pairs of people share a birthday, on average, in a class of 30? There are 435 pairs, each has a chance of 1 in 365, so it’s 435/365, about 1.2. You never had to think about triples or anything.</p>
<p>And now a question that you’ll meet in every job. A request to some service works with probability p. If it fails, you try again. How many tries does it take on average? Say it’s E. The first try always happens. Then, if it fails, you’re standing exactly where you stood at the beginning, and need E more:</p>
${c(`E = 1 + (1 - p) * E
E = 1 / p`)}
<p>With p = 1/4 it’s four tries. It’s a beautiful little argument, and it rests on something that it doesn’t mention: that each try has nothing to do with the one before. If the server’s down for the next ten tries, they fail together. You’ll simulate that, and watch the formula turn into nonsense.</p>

<h3>24. What the formula didn’t say</h3>
<p>Before you do, make a guess. A try works with p = 1/2, so the formula says two tries on average. Now the server is down for the first ten. How many tries will you need?</p>
${box('Guess, and then open.', 'Twelve. Ten that can’t work, and then you’re at the beginning, and it’s two more on average.')}
<p>Six times as many as planned, and that’s for one client. When a server goes down, all of its clients do this at the same time. It comes back up, still a bit shaky, and gets hit by everybody’s retries at once. C3 has a whole page about that.</p>
<p>When you see a formula, ask what it’s assuming. Here it was the word “independent”, and it’s the one that’s wrong most often when things go bad, because things tend to go bad together.</p>

<h3>25. At most this far</h3>
<p>An average alone tells you more than you’d think. Your service answers in 50 milliseconds on average. Can more than half of the answers take 100 or longer? No. If they did, those alone would bring the average above 50, even if all the others took no time at all. In general the chance of being at least x is no more than the average divided by x. That’s <b>Markov’s bound</b>. It only needs numbers that can’t be negative.</p>
<p>If you also know how much the numbers scatter, you can say more. Take the distance from the average, square it, and average that. It’s called the <b>variance</b>. For a die it’s about 2.9. And the chance of being x or more away from the average is at most the variance divided by x². That’s <b>Chebyshev’s bound</b>.</p>
<p>They’re both quite rough. The truth is usually much better. But they’re always true, whatever the numbers look like, and when somebody asks “what’s the worst it could be?”, that’s what you want.</p>

<h3>26. How many do you have to ask?</h3>
<p>A country votes. You want to know what share is for one side, to within 4 percent. How many people do you ask? And does it matter whether the country has five million people or three hundred?</p>
<p>One answer is a 0 or a 1. Its variance is p(1 − p), and that’s never more than 1/4. Take the average of n answers that have nothing to do with each other, and the variance is n times smaller. We want to be off by 0.04 or more in at most 5 percent of all cases. Chebyshev says:</p>
${c(`1/(4n) / 0.04² <= 0.05
n >= 3125`)}
<p>The size of the country isn’t in there. A spoonful tells you how the soup tastes, however big the pot is, as long as it’s been stirred. (Stirring is the hard part. People who pick up the phone aren’t a random sample of anything.)</p>
<p>This is what “95 percent confidence” means. It’s a statement about the method: out of a hundred polls done this way, 95 land within 4 percent. It doesn’t say that <i>your</i> poll is right with 95 percent probability. Yours either is or it isn’t.</p>

<h3>27. Saying it out loud</h3>
${ask('How do you know that this loop ends, and that its result is right?', 'Two separate arguments. For the result I look for a sentence that’s true before the first round and that each round keeps true, and then I read off what it says when the loop stops. For the ending, I look for a whole number that can’t go below zero and gets smaller each round. For binary search the sentence is: everything left of lo is too small, everything from hi on is large enough. And the number is hi − lo.', 'What if you write lo = mid? (Then with two neighbors nothing gets smaller, and it hangs.)')}
${ask('Roughly, how does public-key encryption work?', 'There are two keys. Everybody may have the public one, and it only locks. The private one unlocks. In RSA, the public key contains the product of two large primes, and to work out the private one, you’d have to split it, and nobody knows how to do that fast. It’s slow, so in practice you use it to agree on an ordinary key and encrypt the rest with that. I’d never write it myself for real use.', 'What goes wrong if two devices pick the same prime? Which kind does a website use today? (Mostly not RSA for agreeing on the key any more; N9 has it.)')}
${ask('How does a search by meaning work, with embeddings?', 'A model turns each text into a list of numbers, so that texts with similar meaning point in similar directions. For a question you do the same, and look for the texts with the largest cosine. If all vectors have length 1, that’s just the dot product. With a few thousand texts you can compare with all of them. With millions you use an index that finds nearly the best ones much faster. The closest text isn’t necessarily a right one, so you have to measure how often it is.', 'Why divide by the length? What does a zero vector do to the formula?')}
${ask('You have 4 servers and pick one with key % 4. Now you add a fifth. What happens?', 'Nearly everything moves. A key stays only if its remainder is the same for 4 and for 5, and that’s 4 out of 20, one in five. So 80 percent of the cache is suddenly in the wrong place, and the database behind it gets all of that at once. With consistent hashing only about a fifth would move, the part that the new server takes over.', 'How does that work? (Put servers and keys on a ring, and each key goes to the next server.)')}`,

project: { name: 'nearest', goal: 'A small search engine for your own notes, without any library.', stages: [
 ['l2', 'who has the most words?', `<p>Take the plain dot product first, without dividing by anything, and see what it does.</p>${run('Which text wins for “cat food”? Is that right?', `
from collections import Counter
texts = {
 'pets': 'the cat eats cat food',
 'cars': 'the car needs fuel',
 'long': 'food food food food and more'}
q = Counter('cat food'.split())
for name, t in texts.items():
    c = Counter(t.split())
    print(name, sum(q[w] * c[w]
                    for w in q))
`)}<p>A text that shouts one word four times beats the one about cats. You know what to do about it. In the next exercise you write the function for it.</p>`, ['I worked out one of the three numbers by hand.', 'I can say why “long” gets too many points.']],
 ['F2-2', 'only the direction counts', '<p>Divide by both lengths, with the function that you’ve just written. Then point it at a folder with at least ten texts of your own, and print the best three for a question.</p>', ['If I put the same text into a file twice, nothing changes.', 'An empty file and a word that’s nowhere don’t crash it.']],
 ['l4', 'rare words say more', '<p>“The” is in every text, so it can’t help you find one. “Chebyshev” is in one of them, and if that’s in your question, you’re nearly done. So give every word a weight, log(number of texts / number of texts with this word in it).</p><p>Work it out by hand for three words before you write it: one that’s in all of them, one that’s in half, and one that’s in a single text.</p>', ['A word that’s in every text has the weight 0.', 'I wrote five questions, and for each the text that I’d want, before I searched for anything.']]] },

tasks: {
'F2-2': { title: 'Do they point the same way?', task: 'Four functions: <code>dot</code>, the length, the arrow with the same direction and length 1, and the cosine. (3, 4) has the length 5, and it points the same way as (6, 8), so for those two the cosine is 1.</p><p>Start with <code>dot</code>. For (1, 2) and (3, 4) it’s 1 · 3 + 2 · 4 = 11. The other three are made from it, in one or two lines each. Then read what the contract says about an arrow with no length, because a text can be empty.',
  hints: ['The length is the root of an arrow’s dot product with itself.', 'For the paper: multiply out |a − b|² with dot products, and compare it with the law of cosines.'],
  done: ['All checks pass.', 'I worked out on paper why a · b = |a||b| cos θ.', 'I wrote down what a search engine should do with a text whose arrow is zero.'] },
'F2-4': { title: 'Onto the screen', task: 'Move a point, turn it, and bring it onto the screen. It’s the first half of every 3D program there is. The point (2, 1, 4) has to land at (0.5, 0.25) when the zoom is 1.</p><p>Do <code>project</code> first, it’s one division. Then read twice what the contract wants for a point that’s behind you.</p><p>For <code>turnY</code>, don’t look for a formula. Ask where (1, 0, 0) ends up and where (0, 0, 1) does. Those are two of the columns.',
  hints: ['Number r of the result is the dot product of row r with (x, y, z, 1).', 'For a quarter turn the cosine is 0 and the sine is 1. Try that first, and see whether +z goes to +x.'],
  done: ['All checks pass.', 'I took one point through a turn, a move and the projection by hand, and the code says the same.', 'I can explain why no 3 × 3 matrix can move the origin, and what the added 1 changes.'] },
'F2-9': { title: 'With a pencil: arrows', task: 'Eight questions about projections, matrices, and what they cost.</p><p>To warm up: how much of (3, 4) lies in the direction of (1, 0)? It’s 3 divided by 1, so 3. What’s left is (0, 4), and that’s at right angles, as it has to be. You can check every projection like this.',
  hints: ['Take the dot product of what’s left with the direction. If it isn’t 0, something went wrong.'],
  done: ['I did each one on paper first, and I know why I missed the ones that I missed.'] },
'F2-10': { title: 'For your GitHub: finish nearest', task: 'It finds texts, and it gives rare words more weight. Now find out how good it is.', teach: `
<pre>
$ python3 nearest.py notes/ "locks and waiting"
0.41  deadlock.md
0.22  threads.md
0.05  shopping.md
</pre>
<p>(The numbers are made up.) Your arrows have thousands of places, and nearly all of them are 0. So don’t store those. A dictionary with only the words that are there does the job, and to multiply two of them you go through the smaller one.</p>
<p>Then write twenty questions, and beside each the text that you’d want to see. Do it before you look at any results, or you’ll fool yourself. Count how often the right one comes first, and how often it’s among the first three. Do that for the plain version and for the one with the weights, and put both in a table.</p>
<p>That table is what makes this project worth showing. Anybody can write a search. Very few people can tell you how often theirs is right. The method with the weights is called <b>tf-idf</b>, by the way, and search engines lived on it for decades.</p>
<p class="more">More: ${a('https://en.wikipedia.org/wiki/Cosine_similarity', 'cosine similarity')}.</p>`,
  hints: ['The length of each text’s arrow doesn’t change. Work it out once and keep it.', 'What’s the length of the arrow of an empty file?'],
  done: ['It searches a folder with at least 50 real texts, such as my own notes or the documents of a project.', 'The README has the table with 20 questions for both versions.', 'It shows a question that fails, and says why. (Different words for the same thing are a good place to look.)', 'I can say how the time and the memory grow with the number of texts.'] },
'F2-1': { title: 'The phone book, with a proof', task: 'You know binary search. Write it so that you could defend it in court. In [2, 5, 5, 9], the first place with at least 5 is place 1. For 10 there’s none, and the answer is 4, the length.</p><p>Finish this sentence before you type anything: “Everything to the left of lo is …, and everything from hi on is …”. It has to be true before the loop starts, and each branch has to keep it. Once the sentence stands there, the code more or less writes itself.',
  hints: ['Look in lo ≤ i &lt; hi. Everything before lo is smaller than x. What’s true from hi on?', 'Which number gets smaller in both branches?'],
  done: ['All checks pass.', 'I have the proof on paper: true at the start, kept by each branch, and what it says at the end.', 'I found a list by hand for which <code>lo = mid</code> never ends.'] },
'F2-5': { title: 'Lab, parts 1 and 2: what never changes, and RSA', task: 'In part 1 you write down, for three small machines, a sentence that stays true. The computer then tries to break it. It takes states that no run would ever reach, does one step, and looks whether your sentence survives. So it has to say what the proof needs, and nothing less. In part 2 you go from the gcd to RSA, and at the end you break a careless version of it. Python’s own <code>pow</code> and <code>gcd</code> are hidden from you.</p><p>Two jugs with 6 and 9 gallons first, on paper. The amounts are always multiples of what?</p><p>Before the Pulverizer, do the lines for 259 and 70 by hand until you have 7 = 3 · 259 − 11 · 70. Then let your code keep the same two columns.',
  hints: ['For binary search the sentence has two halves, one about the left of lo and one about hi and beyond.', 'An inverse from the Pulverizer can come out negative. Bring it back onto the clock.', 'φ(n): start with n, and for each different prime p that divides it, take away one p-th of what you have.'],
  done: ['4 of 4 for part 1 and 4 of 4 for part 2.', 'I wrote Floyd’s argument for binary search in a few lines: start, step, end, and what gets smaller.', 'I wrote a paragraph on why RSA also brings back a message that shares a factor with n. The checker tests that for every message.'] },
'F2-3': { title: 'Is it really two tries?', task: 'Write it and see. <code>tries</code> goes on until one attempt works and says how many it took. <code>meanTries</code> does that many times and takes the average. Then <code>outageTries</code> lets the server be down for a while first.</p><p>Take a coin and do ten runs by hand, counting throws until you get heads. Your first function does the same, with <code>rand() &lt; p</code> for the coin.',
  hints: ['When the outage is over, how many more tries do you expect?'],
  done: ['All checks pass.', 'I can explain E = 1 + (1 − p)E in words, and solve it.', 'I can say why it’s 12 on average, and not 2, with an outage of 10 and p = 0.5.'] },
'F2-6': { title: 'Lab, part 3: how sure can you be?', task: 'How likely are two equal birthdays? How many tries does it take on average, if you give up after the fifth? How many people does a poll need? You work all of it out exactly, as fractions, and the checker counts every single outcome to see whether you’re right.</p><p>For three people it’s 1 − 365/365 · 364/365 · 363/365. Do that with Python’s <code>Fraction</code>, and you have the pattern for all.</p><p>For the tries that give up, start as on the page: the first one always happens. What’s left if it fails? The same problem with one try fewer.',
  hints: ['Count pairs. Each one collides with probability 1/d, and averages may be added.', 'For adding variances it’s enough if any two of them have nothing to do with each other.'],
  done: ['4 of 4 for part 3, and <code>python3 check_mathlab.py all</code> passes ten times in a row.', 'I have the derivation for the tries that give up.', 'I worked out how many things you can put into 2³² places before two of them probably share one, and what that means for IDs.'] },
'F2-7': { title: 'With a pencil: the rest', task: 'Twenty-six questions in three groups: what stays true, whole numbers, and chance. One group is enough for an evening.</p><p>To warm up for the second group: gcd(12, 18). 18 leaves 6 when divided by 12, 12 leaves 0 when divided by 6, so it’s 6.',
  hints: ['If it’s about something that stays true, ask what one step does to it.', 'For a power on a clock, make the exponent smaller with Fermat or Euler first.'],
  done: ['I checked every answer, and for each miss I found the step where it went wrong.'] },
'F2-8': { title: '“We simply try again up to five times”', task: 'Somebody has written that into a design. Prove that it ends at all, work out what it costs on average, and say how sure you can be after a test with 200 requests. And then say where it goes wrong anyway.</p><p>Write down the state first: how many tries are left, and has it worked? One of the two goes down each time. That’s half of the proof.',
  hints: ['The number of tries left is the one that gets smaller.', 'What did the formula assume without saying so?'],
  done: ['I wrote it first and marked it afterwards.'] }
}
});
}
