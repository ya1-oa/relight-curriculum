// F2b as a book (CP-0051). See book1.js.
{
const { run, more, a, ask, OLD, box, c, tab } = window.BOOKKIT;
const o = OLD('F2b');

BOOK('F2b', {
why: `A server is busy 80 percent of the time, so it’s idle for 20. That sounds comfortable. How long does a request wait in line? The answer surprises most people who run servers, and it’s the reason why things that worked all year fall over on a Friday in December. In this module you build a simulator that shows it, for any load that you like. On the way you’ll find out why nearly all alarms are false, why two correct tables can say opposite things, and what “99 percent accurate” really promises. Chance is a subject in which clever people are wrong with great confidence, so we won’t trust our feelings. We’ll count, and where counting is too much work, we’ll let the computer play the game a hundred thousand times. It follows the last part of the book for MIT’s 6.042.`,

order: '1 2 3 F2b-1 4 5 6 7 8 9 10 F2b-2 11 12 13 14 15 16 17 18 19 F2b-3 F2b-4 F2b-6 20 F2b-5 v',

lesson: `
<h3>1. One clerk</h3>
<p>A small post office with one clerk. Every customer needs exactly three minutes. Four of them come in, at 0, at 2, at 3 and at 9 minutes past. Take a pencil and draw it as a line before you run anything. Who has to wait, and how long?</p>
${run('How long does each one wait?', `
arrive = [0, 2, 3, 9]
work = 3
free = 0      # when the clerk is free
for t in arrive:
    start = max(t, free)
    free = start + work
    print('comes', t, 'waits',
          start - t, 'leaves', free)
`)}
<p>The line with <code>max</code> is all there is to it. You’re served as soon as you’re there <i>and</i> the clerk is free, whichever comes later.</p>
<p>The clerk worked for all twelve minutes, and three of the four had to do hardly any waiting or some. Now imagine that they’d come at 0, 3, 6 and 9. The same number of people, the same clerk, just as busy, and nobody waits at all. So how long you wait doesn’t depend only on how many people come. It depends on how evenly they come, and people don’t come evenly. They come by chance.</p>
<p>So to say anything about the waiting we need to be able to calculate with chance, and there, I’m sorry to say, neither of us can trust his common sense. Let me show you on the next page.</p>

<h3>2. Three doors</h3>
<p>Three doors, and there’s a car behind one of them. You pick a door. The host knows where the car is. He opens one of the other two, an empty one, and asks: do you want to switch to the last one?</p>
<p>Two doors are left, so it can’t matter. That’s what nearly everybody says. When it was in a magazine column in 1990, thousands of readers wrote in to say so, some of them mathematicians, and some weren’t polite about it.</p>
${o.pre[0]}
<p>Two thirds and one third. You should switch. If that annoys you, you’re in good company. Let’s find out where the feeling goes wrong, and do it so carefully that there’s no room for feelings.</p>
<p>Write down every way that the evening can go. The car is behind one of three doors, you pick one of three, and then the host opens one. Draw it as a tree. If your first pick was right, the host has two doors to choose from. If it was wrong, he only has one that’s empty. That gives twelve paths. Switching wins on six of them.</p>
<p>Half! But the paths aren’t equally likely. Multiply along each one. Where the host had no choice, it’s 1/3 · 1/3 = 1/9. Where he had two doors, each path gets only half of that, 1/18. The six winning ones all have 1/9. Together, two thirds.</p>
<p>So here’s the whole method, and it’s the only one you’ll need. Write down everything that can happen. Give each branch its chance, and multiply along the path. Mark the paths that you’re interested in, and add them up.</p>

<h3>3. How do you know that?</h3>
<p>Now change one thing. The host has no idea where the car is. He opens one of the other doors at random, and by luck it’s empty. You see exactly the same as before: your door, an open empty one, and one that’s left. Do you switch?</p>
<p>Now it really doesn’t matter. It’s half and half. In a third of all games, this host would have shown you the car, and those games are out, since you can see that it didn’t happen. They were all games in which switching would have won.</p>
<p>So what you’ve seen isn’t enough. It also matters what you <i>might</i> have seen. Before you calculate anything, ask how the information reached you.</p>
<p>In the language of the books, this is a <b>conditional probability</b>. Pr[A | B] means “the chance of A when we know B”. You throw out all the paths on which B didn’t happen, and compare what’s left:</p>
${c(`Pr[A | B] = Pr[A and B] / Pr[B]`)}
<p>And B has to be exactly what you know. In the first game, that’s not “this door is empty”. It’s “the host, who knows, opened this door”. In the lab you’ll build a small machine that holds a tree like this and answers such questions, and you can play both hosts against each other.</p>

<h3>4. The alarm goes off</h3>
<p>One person in a thousand has a certain disease. There’s a test. It finds 99 percent of the sick, and only 1 percent of the healthy get a false alarm. You’ve taken it, and it’s positive. How worried are you?</p>
<p>Don’t reach for a formula. Get a hundred thousand people into a stadium.</p>
${o.pre[1]}
<p>A hundred of them are sick, and 99 of those get an alarm. But 99,900 are healthy, and one percent of <i>them</i> is 999. So out of eleven people with a positive test, ten are fine. The test is good. There are just so terribly many healthy people that a tiny part of them is larger than nearly all of the sick.</p>
<p>What decides it is how rare the thing was to begin with. That’s called the <b>base rate</b>, and forgetting it is probably the most expensive mistake in this whole subject. “99 percent of the sick test positive” and “99 percent of the positives are sick” sound the same. One is 99, and the other is 9.</p>
<p>A second test helps, as long as it goes wrong for different reasons than the first. If both are fooled by the same thing, it’ll tell you the same nonsense twice.</p>

<h3>5. Your pager</h3>
<p>You might not run a hospital. You’ll probably run a service, though, and there’ll be a monitor that wakes you up.</p>
<p>It looks at 100,000 requests a day, and one in a thousand is bad. It catches 99 percent of those and raises a false alarm for 2 percent of the good ones. Work it out before you read on: that’s 99 real alarms, and 1,998 false ones. After a week, nobody looks any more. After a month, somebody has turned off the sound. And then comes the one that mattered.</p>
<p>Which would help more, catching 99.9 percent instead of 99, or halving the false alarms? The first one gets you one more real alarm a day. The second gets rid of a thousand false ones. When the thing you’re looking for is rare, it’s the false alarms that you have to work on.</p>
<p>If you’d like it as a formula, it’s called <b>Bayes’ rule</b>, and it only says what we did in the stadium:</p>
${c(`Pr[sick | alarm] =
  Pr[alarm | sick] * Pr[sick] / Pr[alarm]`)}
<p>I’d still imagine the people. It’s the same calculation, and much harder to get wrong.</p>
${more(`${a('https://en.wikipedia.org/wiki/Base_rate_fallacy', 'The base rate fallacy')}, with examples from hospitals and airports.`)}

<h3>6. Both tables are right</h3>
<p>A university has two departments. Look at who gets in:</p>
${o.tab[0]}
<p>In the first department women do better. In the second they do better too. Put them together, and they do worse. Check the sums. There’s no trick.</p>
<p>It’s because of where they applied. Nearly all of the women went for the department that turns most people away. This is <b>Simpson’s paradox</b>, and one day you’ll meet it in an A/B test. The new version of a page is better on phones and better on laptops, and worse overall, because for some reason it was mostly shown to people on phones, who never buy much.</p>
<p>So which table should you believe? The numbers won’t tell you. If somebody had split the applicants by the day of the week and got a table like this, you’d shrug and look at the total. The departments matter because they have something to do with who gets in. You have to know something about the world. Arithmetic alone doesn’t get you there.</p>

<h3>7. Nothing to do with each other</h3>
<p>You throw a coin and I throw one. Yours doesn’t care about mine. Then you may multiply: both heads, 1/2 · 1/2. That’s called <b>independence</b>, and it’s nearly always something that you assume and seldom something that you know.</p>
<p>The forecast says a 10 percent chance of rain for each of the next twelve hours. So the chance of a dry afternoon is 0.9<sup>12</sup>, 28 percent? Rain doesn’t work like that. If it’s raining at three, it’s probably raining at four. The wet hours huddle together, and that leaves more dry days than you’d calculated.</p>
<p>Now the one that costs money. A disk fails with 1 percent, so three copies on three disks are lost with one in a million. That’s if the disks have nothing to do with each other. Yours were bought on the same day, came out of the same box, run the same firmware, and sit on the same power supply.</p>
<p>And it can be a matter of life and death. The textbook has a murder trial in which five markers in the blood matched, and an expert multiplied five numbers and got one in 170 million. If you only know that any two of the markers are independent, you can justify one in 17,000. If you know nothing about how they hang together, it’s one in 170. The blood was the same in each case. The number came from the assumption.</p>
<p>When someone shows you a very small probability, ask him what he multiplied.</p>

<h3>8. Hats</h3>
<p>There’s one thing in all of this that never lets you down. Averages add up. Always, even when things are tangled up with each other in the worst way.</p>
<p>A hundred people leave their hats at the door. There’s a power cut, and they each grab one at random. How many get their own? Try to do it with a tree and you’ll go mad, since if 99 have their own, the last one does too. Everything depends on everything.</p>
<p>But ask one person. His chance is 1 in 100. So on average, he contributes a hundredth of a success. There are a hundred of him. Add up: one. One person gets his hat, on average, and it’s the same for a party of five or five thousand.</p>
${run('Is it really one, whatever the size of the party?', `
import random
r = random.Random(1)

def own(n):
    hats = list(range(n))
    r.shuffle(hats)
    return sum(h == i for i, h
               in enumerate(hats))

for n in (5, 50, 500):
    runs = [own(n) for _ in range(4000)]
    print(n, sum(runs) / 4000, max(runs))
`)}
<p>The trick is to cut a hard question into many small ones that can only be answered with 0 or 1. They’re called <b>indicators</b>. Each one’s average is just its probability. In the lab you’ll use it on things that would otherwise take you all night.</p>

<h3>9. The last one takes forever</h3>
<p>There’s one of six little figures in each box of cereal. How many boxes until your child has all six?</p>
<p>The first box always has a new one. For the second kind, five out of six boxes are good, so that takes 6/5 on average (you know that from F2, one divided by the chance). Then 6/4, 6/3, 6/2. And for the last one, six boxes on average, because there’s only one figure left that isn’t a duplicate. Together 14.7.</p>
<p>Now make it a hundred servers, with requests sent to them at random. How many requests until each has had at least one? About 519. The first fifty are done after 69. The very last one alone takes a hundred. Whenever you have to wait for <i>all</i> of something, all copies, all tests, all parts of a page, you spend most of the time waiting for the last one. Keep that in mind. It’s going to come up in an interview question at the end of this module.</p>
${box('And the other way round: your page asks 100 services, and each of them is slow in 1 percent of all cases. How often is your page slow?', '0.99 to the power of 100 is 37 percent, and that’s how often all of them are quick. So your page is slow 63 percent of the time. (If they have nothing to do with each other.)')}

<h3>10. Four fifths for free</h3>
<p>During the Second World War, the American army wanted to test all its recruits for a disease that few of them had. That’s a lot of blood tests. An economist, Robert Dorfman, had an idea. Pour the blood of several men together and test the mixture. If it’s clean, you’ve tested all of them at once. If it isn’t, test each one.</p>
<p>How large should the groups be? With k men in a group, everyone has a share of 1/k in the first test, and with some probability he needs one of his own as well:</p>
${run('Which group size is the best if 1 percent are sick?', `
def tests(k, sick):
    clean = (1 - sick) ** k
    return 1 / k + 1 - clean

for k in (2, 5, 8, 11, 15, 30, 100):
    print(k, round(tests(k, 0.01), 3))
`)}
<p>Eleven, and then you need one test for every five men. Four fifths of the work has gone. It only pays when the thing is rare, and if about a third are sick you’re better off testing everybody.</p>
<p>You can use it on commits. If you have fifty changes to test and each run takes an hour, put them together and run once. If it passes, you’re finished. If it doesn’t, you know what to do with a pile that has a bad one in it. Large companies do exactly this.</p>

<h3>11. What the average hides</h3>
<p>Averages always add. They don’t do much else, and people keep asking them for things that they can’t do.</p>
<p>They don’t tell you what usually happens. Bet a dollar on red. If you lose, bet two, then four, and stop when you win. You come out one dollar ahead. It works almost every evening. With money for ten bets, on an American wheel, it works 99.84 percent of the time. And the rest of the time you lose 1,023 dollars. On average it’s 67 cents lost for each evening. Lots of small wins, and once in a long while a disaster. If a system or an investment looks like that, look for the disaster before it finds you.</p>
<p>They don’t survive a division. Drive to work at 30 miles an hour and back at 60. Your average speed isn’t 45. You spent twice as long on the slow half, so it’s 40. If you average speeds where you ought to average times, you’ll always look better than you are.</p>
<p>And in our post office? “The average wait is four minutes” can mean that everyone waits about four. It can also mean that most wait none, and that one person stood there for an hour, and he’s the one who writes the review.</p>

<h3>12. Ninety-nine out of a hundred</h3>
<p>So for waiting times you don’t only give the average. Sort them all, from the shortest to the longest, and look at the one in the middle. Half of the people waited less. Then look at the one with 99 percent of them below it. That’s called the <b>99th percentile</b>, or p99, and you’ll see it on every dashboard you’ll ever work with.</p>
<p>Now we have everything to go back to the post office, with chance in it. People come at random, and each needs a random time. The load is how much of the clerk’s time is taken up, on average.</p>
${run('The clerk is idle half of the time, then a fifth, then a tenth. How long are you there?', `
import random

def simulate(load, jobs, seed=1):
    r = random.Random(seed)
    clock = free = 0.0
    times = []
    for i in range(jobs):
        clock += r.expovariate(load)
        start = max(clock, free)
        free = start + r.expovariate(1)
        times.append(free - clock)
    return sorted(times)

for load in (0.5, 0.8, 0.9):
    t = simulate(load, 100000)
    n = len(t)
    print(load,
          'average', round(sum(t) / n, 1),
          'p99', round(t[n * 99 // 100], 1))
`)}
<p>One unit is the time that an average customer needs. With the clerk half busy, you’re there for about two of them. At 80 percent it’s about five. At 90 it’s ten, and one in a hundred is there for forty or more. The clerk still has time to look out of the window, and there’s a queue out the door.</p>

<h3>13. Where the curve bends</h3>
<p>There’s a formula for this simple case. If the load is r, the average time is 1/(1 − r). At 50 percent it’s 2, at 80 it’s 5, at 90 it’s 10, at 95 it’s 20, at 99 it’s 100. Going from half full to 80 percent costs you three units. The next ten percent cost five more. Then it goes straight up.</p>
<p>Why isn’t it fine until 100? Because an idle minute can’t be saved up. When nobody’s there the clerk sits around, and that time is gone. When three come at once they line up, and the line has to be worked off with whatever is to spare. At 90 percent there’s a tenth to spare, so every little pile takes forever to go away, and before it has, there’s the next one.</p>
<p>That’s your Friday in December. The load went from 80 to 95 percent, which looks like a bit more. The time went from 5 to 20. And then the clients got impatient and sent everything again.</p>
<p>So when somebody says “we’re only at 90 percent, we’ve got room”, you’ll have a curve to show him. And it’s why people who run big services plan for 60 or 70.</p>
${more(`${a('https://en.wikipedia.org/wiki/M/M/1_queue', 'The queue with one server')} has the proof of the formula. ${a('https://sre.google/sre-book/handling-overload/', 'Google’s chapter on overload')} is about what to do when it happens.`)}

<h3>14. How much it wobbles</h3>
<p>When you run the simulation with a different seed you get a slightly different number. How different, and how many customers do you need until it’s good enough? For that we need a way to say how much something scatters.</p>
<p>In F2 you met the <b>variance</b>, the average of the squared distance from the average. Its root is the <b>standard deviation</b>, and that has the same unit as the thing itself, minutes or dollars. For something that’s 1 with probability p and 0 otherwise, the variance is p(1 − p).</p>
<p>If things have nothing to do with each other, their variances add up. So take a hundred throws of a coin. The variance is a hundred times that of one, and the standard deviation, being a root, is only <i>ten</i> times as large. The sum grows with n and the wobble with √n. That’s why an average gets better the more you put into it, and also why it gets better so slowly. For one more digit you need a hundred times as many.</p>
${run('100 times as many throws. How much closer is it?', `
import random
r = random.Random(3)

for n in (100, 10000, 1000000):
    heads = sum(r.random() < 0.5
                for _ in range(n))
    print(n, 'share', heads / n,
          'typical error', 0.5 / n ** 0.5)
`)}

<h3>15. A thousand coins</h3>
<p>How likely is it to get 600 heads or more in a thousand throws? You expect 500, give or take. The standard deviation is about 16, so 600 is six of those away. You’ve got several ways to put a limit on it:</p>
${o.tab[1]}
<p>Markov only knows the average, and says that it’s at most 83 percent. True, and useless. Chebyshev knows the variance too. The third one, named after Herman <b>Chernoff</b>, uses the fact that there are a thousand separate throws that don’t know about each other. For something to go wrong, a lot of them would have to go wrong in the same direction, and that gets hopeless very quickly. Every ten more of them makes it hopeless times hopeless.</p>
<p>(It’s Pr[T ≥ c·μ] ≤ e<sup>−(c ln c − c + 1)μ</sup>, where μ is the average and c is how many times the average you’re asking about. You’ll write it as a function once and then forget it.)</p>
<p>It’s an enormous help, and it hangs on that word “separate”. We’ll come back to that, after it’s made us some money.</p>

<h3>16. How many servers?</h3>
<p>A forum gets 24,000 posts in ten minutes. Each needs up to a second of work, and a quarter of a second on average. That’s 6,000 seconds of work, and ten minutes have 600. So ten servers would be full to the brim. How many do you need so that none of them gets overloaded, if each post simply goes to one at random?</p>
<p>It sounds careless, not even looking which one is free. Take the chance that one particular server gets too much, from Chernoff, and multiply by the number of servers:</p>
${o.tab[2]}
<p>With eleven it’s a gamble. With twelve, one in a thousand. With thirteen, you won’t live to see it. Two more machines, and no clever plan at all.</p>
<p>The step from one server to “any of them” is worth having for itself. The chance that at least one of several bad things happens is never more than all their chances added up. It’s called the <b>union bound</b>, and it needs no independence and no luck.</p>
<p>Now look at what we took for granted. The posts have nothing to do with each other. If something happens in the world and a million people answer the same post in one minute, then the table is worth nothing. And the quarter of a second was an average. If all posts get slow at the same moment because the database is slow, they do it together.</p>

<h3>17. It happens every day</h3>
<p>A bug shows up once in a million requests. That’s so rare that you may be tempted to close the ticket. Your service gets a million requests a day.</p>
<p>It’ll happen about once a day. On some days it won’t, and on some twice. If you expect one, the chance of seeing at least one is 63 percent. If you expect three, 95. (The chance of none is e<sup>−μ</sup>, with μ for how many you expect.) The textbook calls it Murphy’s law, and gives it a proof.</p>
<p>It works on you as well. If enough things can happen, something astonishing will, every day, and it’ll be told at dinner. The dream that came true. The number plate with your birthday on it. A coincidence only means something if you said beforehand which one you were waiting for.</p>

<h3>18. The ones you don’t get to see</h3>
<p>A company tries out 400 drugs that do nothing at all. The rule is that a study counts if a result like it would come up by accident in only 5 percent of cases. So about 20 of the 400 look like a success, by accident. Those 20 get written up and printed. The other 380 go into a drawer. The journal is full of careful studies, with 95 percent confidence in each, and all of them are wrong.</p>
<p>Now say that ten of the 400 really work, and that a study finds 80 percent of those. Then there are 8 right ones in the journal, and beside them about 20 that aren’t. It’s the stadium again. The things that work are rare, and so most of the alarms are false.</p>
<p>This is what happens when a team tries twelve colors for a button and shows you the best one. It isn’t cheating, and nobody lied. But before you believe a result, ask how many others there were, and where they are now. At the end of this module you’ll have to write to a team like that, and you’ll have to be nice about it.</p>
${more(`${a('https://www.evanmiller.org/how-not-to-run-an-ab-test.html', 'How not to run an A/B test')} is a short piece about the most popular mistake, stopping as soon as it looks good.`)}

<h3>19. How many, exactly</h3>
<p>In F2 we worked out that a poll needs 3,125 people to be within 4 percent, 19 times out of 20. I said that Chebyshev is rough. How rough? If you work it out exactly, for a vote that’s near half and half, 589 people are enough. Five times fewer.</p>
<p>Neither number is wrong. The big one holds for anything at all, however strangely it’s distributed, and you pay for not knowing. The small one uses the fact that we’re counting yes and no. The more you know, the less you have to pay.</p>
<p>In the lab you’ll put the four side by side for a question of your own: Markov, Chebyshev, Chernoff, and the exact number. You’ll need the factorial of 20,000, which is a number with 77,338 digits and doesn’t fit into a float. Its logarithm does. If you have to multiply a great many numbers, add up their logarithms. You’ll do that again in the modules about AI, where it’s everywhere.</p>

<h3>20. Saying it out loud</h3>
${ask('Your service asks 100 others for every page. Each one is slow in 1 percent of all cases. How often is the page slow?', 'If they’re independent, all hundred are quick in 0.99 to the power of 100, which is 37 percent. So 63 percent of the pages have at least one slow answer. The p99 of the small service has become the ordinary case for the big one. What helps is to ask fewer of them, to give up after a while and show the page without that part, or to ask a second copy when the first takes too long.', 'And if they’re not independent? (Then they’re slow together. The page is slow less often, and when it is, everything’s slow.)')}
${ask('The new version has 5 percent more sales after two days. Do we ship it?', 'I’d want to know how large the numbers are and what difference we’d expect from chance alone. Then whether the end of the test was fixed beforehand, because if you look every day and stop when it’s good, you’ll nearly always find a day. How many other versions were tried? Two days may be a weekend. And did both versions get the same kind of people? I’d say beforehand how many visitors we need, let it run for whole weeks, and look once.', 'What would you do if you can’t wait? (Decide what a mistake costs in each direction, and make sure that you can go back.)')}
${ask('Why does a server get slow at 90 percent load, and not only at 100?', 'Because the requests don’t come evenly. When several come at once, a line forms, and it can only be worked off with the time that’s to spare. At 90 percent, that’s a tenth. For the simplest model the average time is 1/(1 − load) times the work, so it’s 2 at 50 percent, 10 at 90, and 20 at 95. The slowest one percent have it much worse than that.', 'What’s better, two servers or one that’s twice as fast? (With the same line in front, one fast one. But if it breaks, there’s none.)')}
${ask('How should a client try again after an error?', 'Not at once, and not forever. Wait a little, then twice as long, and so on, with a limit. Add some chance to each waiting time, or all the clients that failed together come back together. Only repeat what may safely be done twice. And limit how large a share of all requests may be retries, because when a server is overloaded, they’re what keeps it down.', 'What does a request need so that it can be repeated safely? (Something by which the server recognizes that it’s the same one.)')}`,

project: { name: 'whatif', goal: 'A simulator that shows when a busy service becomes slow.', stages: [
 ['l1', 'your own post office', '<p>Take the four customers and change when they come until every one of them has to wait. Then make it a file, <code>whatif.py</code>, with a function that gets a list of arrivals and the time that each one needs, and returns how long each had to wait.</p><p>Write a test for the four customers that you drew. Later on there’ll be a hundred thousand of them and no way to check it by hand, so you’ll be glad of this one.</p>', ['I drew the four customers on a line before I ran it.', 'I found arrivals for which everybody after the first has to wait.', 'The four customers are a test now.']],
 ['F2b-1', 'now with chance', '<p>Real customers don’t come at fixed times. <code>random.expovariate(rate)</code> gives you a random time until the next one, and on average it’s 1 / rate. Give the random numbers a fixed seed, so that you can have the same day twice. You’ll want that as soon as there’s a bug.</p><p>Send 10,000 customers through, first with a clerk who’s busy half of the time, then at 80 percent and at 95. Don’t look for a formula. Write down what you expect, and then look at what you get.</p>', ['Two runs with the same seed give exactly the same.', 'The average time between two arrivals is what I asked for.', 'I wrote my guess for 95 percent down first.']],
 ['l13', 'draw the curve', '<p>Print the average and the p99 for loads from 10 to 95 percent, one line for each, with a row of signs as in <code>tally</code>. Where would you say that it bends?</p><p>Then put the formula beside it. At 50 percent the two should be very close. At 95 they may not be, and it’s worth finding out why. Try another seed, and then ten times as many customers.</p>', ['At a load of 50 percent, the simulation and the formula differ by less than 5 percent.', 'I can say in one sentence what happens above 80 percent.', 'I know why the numbers for 95 percent jump around so much.']]] },

tasks: {
'F2b-1': { title: 'Lab, part 1: a machine for chance', task: 'You build something that knows every way that a story can go, with its exact chance, and that you can ask questions. How likely is A if I already know B? Then you let it play the three doors, with both hosts, and count the alarms.</p><p>Draw the tree for two throws of a coin first: HH, HT, TH, TT, a quarter each. What your program keeps is just this list.</p><p>Use <code>Fraction</code>, not floats. Then two ways to the same answer give exactly the same number, and when they don’t, you know that one of them’s wrong.',
  hints: ['space: a list of paths that are still open, each with its chance, is enough.', 'If the host is guessing, which paths disappear once you’ve seen that the door was empty?', 'independence: how small can a group be that breaks the rule?'],
  done: ['5 of 5 for part 1.', 'I have both trees on paper, for the host who knows and the one who doesn’t.', 'I can explain in one sentence why the answers are different although you see the same thing.'] },
'F2b-2': { title: 'Lab, part 2: averages', task: 'Five averages that you can work out without going through all the cases, among them the figures in the cereal boxes, the group tests, and the gambler who doubles.</p><p>Start with the boxes. The first figure is always new. For the second one, five in six boxes are good, so it takes 6/5. Go on like this and add up, and you should get 14.7.</p><p>For the others, look for questions that can only be answered with 0 or 1.',
  hints: ['A run ends wherever two neighbors are different. How many pairs of neighbors are there, and how likely is a difference?', 'backoff: each waiting time counts with the chance that it’s needed at all. When is it needed?', 'collect: cut the time at each new kind.'],
  done: ['5 of 5 for part 2.', 'I wrote down the 0-or-1 questions that I used for <code>expected_runs</code>.', 'I made the table for the gambler by hand, for 3 rounds, with the big loss in it.'] },
'F2b-3': { title: 'Lab, part 3: the bad days', task: 'How likely is a really bad day, and how many servers do you need so that you hardly ever have one? You work out the limits and the exact numbers, and then the forum from the page.</p><p>Ten coins to begin with. What’s the chance of 9 heads or more? There are ten ways to have nine and one way to have ten, so 11 out of 1,024. The first function does this for any number of coins.',
  hints: ['20,000 factorial is too large for a float. Its logarithm isn’t.', 'servers: the room in each server stays the same, and the average gets smaller with each one that you add. So what’s c?', 'poll: “off by more than that” goes in two directions, and at p = 1/2 they’re equal.'],
  done: ['5 of 5 for part 3, and <code>python3 check_oddslab.py all</code> passes ten times in a row.', 'I made a table with Markov, Chebyshev, Chernoff and the exact value for a question of my own.', 'I guessed how many servers the forum needs if a post takes 0.3 seconds on average, and then worked it out.'] },
'F2b-4': { title: 'With a pencil', task: 'Twenty-one questions with conditions, averages and limits.</p><p>Here’s one to warm up. A family has two children, and at least one is a girl. How likely are two girls? Write down the cases: girl-girl, girl-boy, boy-girl. One of three. If you said a half, write the cases down each time. I do.',
  hints: ['When there’s a condition, imagine 10,000 people and count them.', 'For the average of a count, look for questions with the answer 0 or 1.'],
  done: ['I got all 21 in the end, and wrote a line about each one that I had wrong.'] },
'F2b-6': { title: 'For your GitHub: finish whatif', task: 'You have the curve. Now give your simulator a question that nobody can answer from the formula.', teach: `
<p>Take one that a team really argues about. Are two servers better, or one that’s twice as fast? What does a line do that turns people away when it’s too long? What happens at 95 percent if every client that waits too long tries again?</p>
<p>For several servers, you need to know which one is free first. For the clients that try again, one loop over the arrivals isn’t enough any more, because new arrivals come out of old ones. Keep a list of things that are going to happen, sorted by time, take the first one, let it happen, and put in whatever follows from it. Python’s <code>heapq</code> keeps such a list for you. Nearly every simulator in the world is built like that.</p>
<p>Before you believe your simulator, run it on a case where you know the answer. That’s what the formula is good for. If it can’t get the simple post office right, don’t ask it anything else.</p>
<p>In the README, put the chart, your question, and the answer in numbers. And say what your model leaves out, and whether the real thing will be better or worse because of that. The last part is what an experienced engineer will read first.</p>`,
  hints: ['With several servers: which one is free first?', 'At a high load, two runs differ a lot. How many customers do you need?'],
  done: ['The simple case agrees with the formula, and a test checks it, with a margin that I can defend.', 'The README has a chart of load against time, with the average and the p99.', 'It answers one question of my own, with numbers.', 'I say what the model leaves out, and in which direction the real system will be different.'] },
'F2b-5': { title: 'A party for a button', task: 'Your team changed the color of a button. After two days, 23 of 400 visitors bought something with the new color, and 14 of 400 with the old one. A colleague writes: “64% more sales, and we’ve tried 12 colors, so we know what we’re doing. Let’s ship it.” They’ve asked you to have a quick look. Write your answer. Be kind, be short, and have numbers.</p><p>First work out how often a coin would give you at least such a difference. Then ask what happens if you do that twelve times and show only the best one.',
  hints: ['What would the numbers look like if all twelve colors were equally good?', 'What would you decide if it had come out the other way round?'],
  done: ['I wrote it first and marked it afterwards.'] }
}
});
}
