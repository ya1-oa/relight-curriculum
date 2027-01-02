// C5, Z1 and Z1b as books (CP-0056). See book1.js.
{
const { run, runjs, more, a, ask, OLD, box, c, tab } = window.BOOKKIT;
{
const o = OLD('C5');
BOOK('C5', {
why: `It’s running, and people rely on it. And now you want to change it. Every week, without anybody noticing. And when something breaks, you want to know it before they call you. In this module you’re going to break your own service on purpose, like a fire drill. You’ll sit there with a watch, and find out from the numbers what it is, and get it back, and then write it all down as if it had been a real one. Hardly anybody who applies for a job has one of those to show. The words for what goes wrong come from MIT’s 6.033, and the measuring comes from Google’s books about keeping things running.`,
order: '1 2 C5-1 3 4 5 6 C5-2 7 8 C5-3 9 10 C5-4 11 v',
lesson: `
<h3>1. “With the same code”</h3>
<p>You change a line. It’s tested, and it’s packed into an image, and somebody tries it out, and it’s good. And then, for the customers, it’s built once more. “With the same code.”</p>
<p>It <i>is</i> the same code. But last night one of your libraries brought out a new version. So what the customers are getting now is something that nobody’s ever tested.</p>
${o.pre[0]}
<p>So build it once. Give it a name that’s computed from what’s in it, a digest, and hand on that name, from one station to the next. If somebody says “the tests are green”, ask: for which digest?</p>
<p>And don’t call it <code>latest</code>. When it’s all on fire and you want to go back to the one from before, <code>latest</code> is the one that’s on fire.</p>

<h3>2. Somebody has to say no</h3>
<p>At the end of that road there’s a gate. May this one go out to the customers? You could ask the person who built it. He’ll say yes. He’s tired, he’s tested it, more or less, and it’s Friday.</p>
<p>So let a program decide, and let it look at the evidence and at nothing else. And if it says no, it should say <i>everything</i> that’s missing, and not only the first thing. You’ve done that with the settings and with the forms. People would rather hear three bad things once than one bad thing three times.</p>
<p>The most interesting case is this one: all the tests have passed, and they’re for another image. That’s what the gate’s there for.</p>

<h3>3. Four ways to let it out</h3>
<p>Ten servers have the old version. How does the new one get there?</p>
${o.tab[0]}
<p>A canary’s a small yellow bird. Miners used to take one down with them, because it noticed bad air before they did. So one customer in a hundred gets the new version, and the rest of them don’t. But for how long? The old one fails once in a thousand times, and the new one ten times as often. Would you notice?</p>
${o.pre[1]}
<p>After a hundred requests you know nothing at all. After a thousand you do. Decide on the number <i>before</i> you look. Otherwise you’ll stop at the moment when it looks nice.</p>
${box('The new version removes a column that the old one still needs. Which of the four can you still go back from?', 'None. You can do what you like with the servers, the old one doesn’t run any more. Never stop using something and take it away in the same step.')}

<h3>4. Is it running?</h3>
<p>“Is the service running?” It’s a bad question. Yes, it’s running! Each request takes twenty seconds, but it’s running.</p>
<p>Ask it from the other side. How many of the people who wanted something <i>got</i> it, and quickly enough? Good ones, divided by all of them. That’s called an <b>SLI</b>. And what you’d like it to be is called an <b>SLO</b>: 99.9 percent in thirty days, for example. What’s left over, that one in a thousand, is your <b>error budget</b>.</p>
<p>That’s a clever word. Think about it: you’re <i>allowed</i> to fail, ten thousand times in ten million. It ends an old quarrel. The ones who build want to bring out something new every day, and the ones who get up at night want it to stay as it is. Now they’re both looking at the same number. There’s something left? Then go ahead. It’s gone? Then repair first.</p>

<h3>5. One more nine</h3>
<p>Somebody in a meeting says: “Let’s promise five nines.” It sounds good. What did he just say?</p>
${o.pre[2]}
<p>Twenty-six seconds a month. You can’t even find your glasses in that time. So no person can have anything to do with it any more, and it all has to repair itself, and that costs a fortune.</p>
<p>And would anybody notice? Their own phone has no signal more often than that. Find out what people need, and then promise a little less than you can do.</p>
${box('You depend on another service, and it promises 99.9. Can you promise 99.95?', 'Not if you need it for each request. But if you have an answer ready for when it’s down, yesterday’s numbers, say, then you can.')}

<h3>6. Shall I wake you?</h3>
<p>When should a phone ring at three in the morning? If it rings for each single error, people turn it off. If it rings when the month’s budget is gone, it’s a bit late.</p>
<p>So look at how <i>fast</i> it’s going. If one in a thousand may fail, and right now it’s one in a hundred, you’re burning it ten times too fast. That’s the <b>burn rate</b>, 10. The budget for thirty days is gone in three.</p>
${o.pre[3]}
<p>The first three are what Google recommends:</p>
${o.tab[1]}
<p>There’s one more thing to it. You’ve repaired it, it’s four in the morning, and the last hour’s still full of errors. So it goes on ringing. That’s why you look at a short window as well, five minutes, and it only rings if <i>both</i> are bad.</p>
<p>And each time that you set up an alarm, ask yourself: does a person have to do something, right now, and can he? If not, write a note for tomorrow. An alarm that people have learned to ignore is worse than none.</p>

<h3>7. Three in the morning</h3>
<p>It’s ringing, and nothing works. You’re in your pajamas, and everything in you wants to know <i>why</i>.</p>
<p>Not now. First help the people out there. Go back to the old version. Switch it off. Put in more machines. You don’t have to understand it for that. You can find out why tomorrow, with coffee.</p>
<p>And if there’s more than one of you, divide it up. One decides, and writes down what happened when. Others look. And one of you talks to the people outside, because if nobody does, they’ll all call the one who’s trying to repair it.</p>
<p>Write down the times. You’ll think that you’ll remember them. You won’t.</p>

<h3>8. It wasn’t the database</h3>
<p>“The database went down.” That’s what it says in a lot of reports, and it’s hardly ever the cause. There are three words that help:</p>
${o.tab[2]}
<p>The fault had been there for years. Somebody hadn’t set a time limit. Then one slow report came along and took all the connections, and nobody could log in.</p>
<p>So ask why, and then ask again. The page was down because the disk was full. Why? Logs. Why so many? Somebody had left a line in that wrote a megabyte each time. Why did nobody notice? The warning came at 95 percent. Why 95? Nobody had ever thought about it. Now you’ve got three things to repair, and the disk’s only one of them.</p>
<p>And there’s no culprit in a good report. Don’t write “Ben put a mistake into production”. Write “the pipeline let a change through that had never been tested with real data”. I’m not saying that to be polite. If Ben gets in trouble for it, then next time he won’t write it down, and you’ll learn nothing.</p>

<h3>9. Half as often, or twice as fast?</h3>
<p>How do you get more reliable? Fail less often, everybody says. Look at this:</p>
${o.pre[4]}
<p>It’s the same number! Failing half as often and repairing in half the time come out exactly equal. And the second one’s usually a lot cheaper. Small changes, a way back that you’ve practiced, an alarm that comes in time.</p>
<p>So somebody who brings out something small every day can well be more reliable than somebody who does it twice a year, with fear and trembling. When the small one breaks, everybody knows what it was. It was the thing from this morning.</p>

<h3>10. Nobody wants a backup</h3>
<p>Everybody’s got backups. Have you ever gotten one <i>back</i>?</p>
<p>There are so many ways to find out too late. The file’s been empty since March. The password for it was on the machine that burned down. It takes three days. So decide two things beforehand. How much may be lost? And how long may it take? And then do it, into an empty database, with a watch.</p>
<p>And how do you know that it’s all there? You could count the rows:</p>
${o.pre[5]}
<p>Two rows, and two rows. And Ana’s got 50 instead of 500. So take a fingerprint of what’s in it. They’re sorted first, because they may come back in a different order, and that’s all right.</p>
${box('There’s a second database that gets every change at once. Is that a backup?', 'No. It helps when a machine breaks. But if somebody deletes a table by mistake, a moment later it’s gone from there as well.')}
${more(`Google’s books are free: ${a('https://sre.google/sre-book/table-of-contents/', 'Site Reliability Engineering')}, and ${a('https://sre.google/workbook/alerting-on-slos/', 'the chapter about alarms')} with the numbers from a few pages back.`)}

<h3>11. Saying it out loud</h3>
${ask('How do you release a change safely?', 'It’s built once, tested, and exactly that image goes out. First to a few people, and I’ve decided beforehand what I’ll look at, and for how long. Going back is one command, and I’ve tried it. Changes to the database go in small steps, so that the old version can still live with them. And it’s a small change. That’s half of the safety.', 'The canary looks fine, and then at 50 percent it breaks. What could that be?')}
${ask('What is an error budget?', 'It’s what’s left over from the goal. If 99.9 percent of the requests should be good in a month, then one in a thousand may fail, and that’s mine to spend: on releases, on experiments, on bad luck. When it’s used up, we stop releasing and repair. And the alarm looks at how fast it’s being used, so it only wakes somebody if it’d be gone in a few days.', 'Who decides what the goal is? What if it’s never used up?')}
${ask('Tell me about a failure and what you learned.', 'Take a real one, and your fire drill is a real one. What did people see, and for how long? How did you notice, and what did you do first, so that they could go on? What was the cause, and what had been lying there for months so that it could happen? And what did you change, so that you’d notice it sooner? Don’t blame anybody, and that goes for yourself too.', 'What would have happened if you’d been asleep?')}`,
project: { name: 'fire drill', goal: 'A service that you break on purpose, with a report that shows how you found the cause.', stages: [
 ['l5', 'what would they notice?', '<p>Take your chronoscope. Choose two numbers that somebody who uses it would <i>notice</i>. How many requests are answered without an error, for example, and how many within 300 milliseconds. Write what you need for that into a log, with each request, and then a small program works out both for the last hour.</p><p>Set a goal for each of them. How many bad ones a month does that allow?</p>', ['Both numbers come out of the log.', 'I know my error budget, as a number of requests.']],
 ['C5-2', 'is it worth getting up for?', '<p>Take your alarm from the exercise and throw some weather at it. Twenty requests a second, for ten minutes. Once with one in a thousand failing, once with two percent, and once with half of them. When does it ring? And when would you have <i>liked</i> it to ring?</p>', ['A little hiccup doesn’t wake anybody.', 'I know how many minutes it takes when everything’s down.']],
 ['C5-4', 'lose everything', '<p>Make a backup. Then write a few more things into the database. And now delete it. I mean it, the one from this exercise, all of it.</p><p>Put a watch beside you, and get it back. Compare the fingerprints. How long did it take? And how much is missing?</p>', ['I have both, measured: the time, and what was lost.', 'It’s a script, and I ran it twice.']],
 ['l13', 'the report', '<p>Write the report about the failure that you made, as a company would show it to its customers. What they saw. A list of times. The cause. What helped. What you’re going to change. Put it into the repository, under <code>reports/</code>.</p><p>Go through it once more at the end and look for a sentence that blames somebody.</p>', ['The times in it are from my own log.', 'I told the story out loud in three minutes, and began with what people saw.']]] },
tasks: {
'C5-1': { title: 'The gate', task: 'May this one go to the customers? Your function doesn’t take anybody’s word for it. It looks at the evidence, and lists everything that’s missing.</p><p>The tests have passed, and they’re for another image. What do you say? Write that case first.',
  hints: ['Which results belong to this commit? And if there are several for one stage, which of them counts?', 'Why isn’t the commit enough? Why do you need the digest as well?'],
  done: ['All checks pass.', 'I put the same rule into my real build, broke the health page on purpose, and it stopped it.'] },
'C5-2': { title: 'How much is left?', task: '“99.9 percent of all requests have to work.” Then one in a thousand may fail. Work out how much of that is used up, and how fast it’s going, and when somebody has to be woken.</p><p>10,000 requests, and the goal’s 99.9. So ten of them may fail. Four have. That leaves 60 percent, and that’s your second function.',
  hints: ['What’s been used is the bad ones, divided by how many bad ones there may be.', 'Why does each alarm look at a long time <i>and</i> a short one?'],
  done: ['All checks pass.', 'I know how many minutes of being completely down 99.9 percent allows in 30 days.', 'I wrote down the goal for my own service: what counts, what’s good, over what time, and which alarms.'] },
'C5-3': { title: 'Fire!', task: 'Break your own service, find out from its numbers what’s wrong, repair it, and write a report in which nobody’s blamed.</p><p>Choose one of these. The database stops. A change to a table holds a lock. A new version answers 500 on one address. The worker can’t keep up. And before you do it, write down which number you’ll see it in first, and after how many seconds. Then do it, and look at your watch.', teach: `
<p>Write down real times: when it began, when you first saw something in a number, when you understood it, when it was repaired, and when you could show that it was. The report has a short summary, what it did to people, in numbers, the list of times, the causes, how you noticed, what went well and what didn’t, and what you’re going to do.</p>`,
  hints: ['If you only knew where to look because it was you who’d broken it, which number’s missing?'],
  done: ['I have the list of times.', 'One of the things that I wanted to do is done, and it would have shown me the fault earlier.'] },
'C5-4': { title: 'Is it all there?', task: 'A backup that nobody’s ever gotten back isn’t one. Take a fingerprint of all the data, and compare the copy with the original.</p><p>Only count the rows at first. Then change one single value in the copy, and run it. It’ll tell you that everything’s fine.', teach: `
<p>Write <code>restore.py</code> with <code>fingerprint(conn)</code>. For each table it gives back how many rows there are, and a SHA-256 of all of them, in the order of the primary key. And <code>compare(fa, fb)</code> gives back the names of the tables that are different, or that are only on one side, in alphabetical order.</p>
<p><code>NULL</code> and an empty text aren’t the same thing, and your fingerprint has to notice. The checker copies a SQLite database and then changes single values in it.</p>`,
  hints: ['<code>json.dumps(row)</code> writes <code>null</code> and <code>""</code> differently. What does it do with bytes?'],
  done: ['5 of 5 from the checker.', 'I got a real PostgreSQL back into an empty database, with the same fingerprints, and I know how long it took.'] }
}
});
}

{
const o = OLD('Z1');
BOOK('Z1', {
why: `“Design a service that makes links shorter.” You’ve got 45 minutes, a whiteboard, and somebody who’s watching you think. That’s the interview that people are most afraid of. And it’s also just what you’ll do at work, with more time and worse coffee. There’s no right answer. What they want to see is how you go about it: whether you ask, whether you calculate, whether you start with something small, and whether you can say why. You’ve built most of the parts by now. In this module you learn to put them together on paper, and in the end you have a little book with three designs in it that you can defend. We’ll practice with a real task from MIT’s 6.033, with hard numbers.`,
order: '1 2 3 4 Z1-2 5 6 7 8 Z1-3 9 Z1-1 10 11 Z1-5 12 Z1-6 13 Z1-7 Z1-4 14 v',
lesson: `
<h3>1. Put down the pen</h3>
<p>“Design a service that makes links shorter.” And you go to the board and draw a box, and write “cache” in it. And somebody asks: “Why?”</p>
<p>That’s how most of them go wrong. So put the pen down and ask first. What should it be able to do? Make a short one, and take people to the long one. Anything else? How many people? How fast? May something get lost? If nobody knows, assume something, and <i>say</i> that you’re assuming it. And then calculate:</p>
${run('10 million new ones a month, and each is opened 100 times. How many is that in a second?', `
new = 10_000_000          # each month
seconds = 30 * 86400
print('new / s  ',
      round(new / seconds, 1))
print('opened / s',
      round(100 * new / seconds))
five_years = new * 60
print('links', five_years)
print('GB', five_years * 500 / 1e9)
n = 1
while 62 ** n < five_years:
    n += 1
print('letters in a code:', n)
`)}
<p>Four new ones a second. Four hundred are opened. In five years that’s 300 gigabytes, if one of them takes 500 bytes, and that was an assumption.</p>
<p>Look at those numbers for a moment. Do you need twenty servers? You need one, and a disk from the store around the corner. You’ve just saved yourself half an hour of drawing.</p>

<h3>2. Six steps on one board</h3>
<p>So here’s an order that you can hold on to when you’re nervous. What should it do, and how well? What follows from the numbers? What are the calls, and the data, and above all, by <i>what</i> is each thing looked up? Then the simplest thing that could do it, and that’s often one server and one database. Take one write and one read, and walk them through from beginning to end with your finger.</p>
<p>And then the fifth: what breaks first? Go through your boxes with the numbers. One of them will be the first to go. Improve that one and leave the others alone. And then what happens if a part dies. What do people see, how do you notice, how does it come back?</p>
<p>The fifth is what makes the difference. Anyone can draw a cache. A cache that no number’s asked for is just one more thing that can break.</p>
${box('“Design a chat.” What would you ask?', 'How many people, and how many at once? Only two at a time, or groups, and how large? Do old messages stay for ever? What if somebody’s offline? Does everybody have to see the same order? Each answer gives you a different drawing.')}

<h3>3. A million a day</h3>
<p>“We have a million requests a day!” It sounds enormous. How much is that?</p>
<p>A day has 86,400 seconds. So it’s twelve a second. Your laptop can do that while you’re watching a film.</p>
<p>You only need it roughly. You don’t want to know if it’s 17 or 18. You want to know if it’s one machine or a hundred. Requests in a day, divided by 86,400. Things in a day, times bytes, times days, times copies. And then ask how much worse it is at the busiest time, because nobody spreads himself evenly over the day.</p>

<h3>4. Chairs</h3>
<p>There’s a third sum, and it’s the nicest. A café has 30 chairs, and people stay for 45 minutes. How many can come in an hour?</p>
<p>40. If people stay for three quarters of an hour, each chair’s used one and a third times. How many are inside is how many come in, times how long they stay. It’s called <b>Little’s law</b>, and it’s true for cafés, highways and servers:</p>
${o.pre[0]}
<p>With 8 workers it can’t work, no matter how patient people are. With 10 it only works if everybody’s busy every moment, and then the first little wave has nowhere to go. You’ve seen what happens near 100 percent.</p>
<p>Why’s it true? Let everybody pay one cent for each second that he’s inside. You can count that in two ways. Per second you earn as many cents as there are people. Or you stand at the door, and each one who comes pays for his whole stay at once. It’s the same money.</p>

<h3>5. What does it bring, and what does it take?</h3>
<p>Each box that you draw solves something and brings its own trouble along. Learn both halves of this together, because the second half is what they’ll ask you about:</p>
${o.tab[0]}
<p>You’ve built all five of them, or used them. So you don’t have to recite that. You can say, “and then my cart had two lamps in it”.</p>

<h3>6. From 90 to 99</h3>
<p>A cache is fast. But that isn’t the interesting number. How often is something <i>in</i> there?</p>
${o.pre[1]}
<p>From 90 percent to 99. It sounds like a little polishing. But look at the database. It gets a tenth as much as before.</p>
<p>And now turn it around. What happens when the cache dies? All of a sudden the database gets a <i>hundred</i> times as much as it’s used to. It falls over. Somebody restarts it, and it falls over again, because the cache is still empty. A lot of the big failures that you’ve read about began like that. So if you draw a cache, be ready for the question: “And if it’s empty?”</p>

<h3>7. May it be old?</h3>
<p>Your data’s in two places, and the line’s been cut. You know this one. Answer with what you’ve got, or say no. There isn’t a third way. It’s known as the <b>CAP</b> theorem, and people love to mention it.</p>
<p>Don’t mention it. Decide it. And not for the whole system, but for each kind of thing that’s in there:</p>
${o.tab[1]}
<p>Even when nothing’s been cut it costs something. If you want to be sure that it’s the newest, you have to go and ask somebody else, and that’s a trip.</p>
${box('Tickets for a concert. What has to be fresh, and what doesn’t?', 'The map with the free seats may be a few seconds old. The booking’s decided in one single place, and checked again there. So now and then somebody hears “sorry, just sold”. But nobody sits on anybody’s lap.')}

<h3>8. Which drawer?</h3>
<p>One database isn’t enough any more, and you divide it among four. Where does something go? You know how: the hash, and the rest when you divide by four. And when you add a fifth?</p>
${o.pre[2]}
<p>Nearly everything moves. With the clock face, only as much as has to. You’ve done that with the carts.</p>
<p>The harder question is <i>by what</i> you divide. A chat: by person, or by conversation? By person, and then a conversation’s in pieces all over the place. By conversation, and reading’s easy, but then there’s a group with a million people in it, and it’s all in one drawer. An online shop that divides by date has one very busy drawer in December, and the others are on vacation.</p>
<p>So take the question that’s asked most often, and divide in such a way that it only needs one drawer. The rare questions may be slow.</p>

<h3>9. In two years somebody will ask</h3>
<p>“Why didn’t you take Kafka?” By then you’ll have forgotten, or you’ll be gone. So write it down, for each decision that matters, half a page: what the situation was, what you decided, what else there was, and what follows from it. That’s called an <b>ADR</b>.</p>
<p>“We have five jobs a second, and one team, and a PostgreSQL that’s there already. We’re putting the jobs into a table. We could have taken Kafka, and then we’d have had a second system that somebody has to look after. If it’s ever more than a few thousand a second, we’ll have to think again, and we’re measuring that.” That’s a whole one. It took a minute.</p>
<p>And for something larger, write it before anybody builds it, so that somebody can find the mistake while it only costs an hour. Two parts are nearly always missing in those. What we’re <i>not</i> going to do. And how we’ll get back if it’s no good.</p>

<h3>10. One scale at a time</h3>
<p>You’ve seen those drawings. There’s a user, and beside him a database, and next to that a class, and there are arrows between all of them. What does the arrow mean? Nobody knows.</p>
<p>Draw it from far away first. Your whole system is one box, and around it there are the people and the other systems that it talks to. Then a second page. Open the box. What’s running in there, each by itself? The web service, the worker, the database. And if you need it, a third, and there you open one of those.</p>
<p>And at each arrow write what goes along it, and if the one who’s sending waits for an answer. “An order, once for each click, and it doesn’t wait.”</p>

<h3>11. A thousand cameras</h3>
<p>Now a real one. In the spring of 2018 the students in MIT’s 6.033 had to connect a whole campus to one server. 15,000 thermostats. 15,000 motion detectors. And 1,000 cameras. And nothing about it was vague.</p>
<p>A camera takes 5 pictures a second, and each has 28 KB. One a second has to get to the server, normally within five hours, and if there’s an emergency within five seconds. All of it’s kept for a week. A camera can keep 4 GB itself. The server has a disk with 100 TB. And it all goes over radio, and there are three kinds of stations for that: for 10 dollars, for 50 and for 500. They take 8, 16 or 64 connections, and each one on the way costs 100 milliseconds.</p>
<p>Don’t draw anything. Calculate:</p>
${o.pre[3]}
<p>And now look at how much you know. One picture a second fits on the disk, and five hardly do. If the radio’s down, a camera can hold on for almost eight hours. And all of the cameras together send 224 million bits a second, and the best station can take 16. So fourteen of them have nothing else to do. You haven’t drawn a single line yet, and most of the bad designs are already gone.</p>
${box('Connect 30,000 small devices to the 500-dollar stations directly, 64 on each. What does it cost?', '469 stations, and that’s 234,500 dollars. So somebody will have a look at the cheaper ones in between. But each of those costs 100 ms, and needs a place on the next one up.')}

<h3>12. A third of the points</h3>
<p>And this is how it was graded:</p>
${o.tab[2]}
<p>A third of it’s for <i>reasons</i>. “We use a queue.” That’s worth nothing. “Up to 300 arrive at once, and we do 100 a second, so the last one waits for three seconds, and five are allowed.” That’s worth all of it. It’s the same in an interview, only nobody shows you the sheet.</p>
<p>And it was in the task what you should leave out. Somebody’s always going to suggest a net in which every device passes things on for all the others. It’ll be hard to justify, it says there. Start with something simple, and only make it more complicated where a number forces you to.</p>
<p>And take a cache, and try to say it well: “Nine out of ten ask for the same thousand articles. Fifty megabytes hold those, and the database sees 200 a second and not 2,000. What it costs is that a change takes up to a minute to show, and for articles that’s fine.”</p>

<h3>13. What did they give up?</h3>
<p>The best way to learn this is to read how other people did it. Every big company writes about its systems. But read it with a pencil, and with a few questions. What is it, and what was wrong with the old one? What are the parts? What did they care about? Did they get it, and where’s the <i>proof</i>?</p>
<p>And then the best one: what did they give up for it? Every design gives something up. If you can’t find it, you haven’t understood it yet. Try it on the store for the shopping carts. What came first was that you can always put something in. And for that they gave up that everybody sees the same.</p>
<p>And be careful with adjectives. “It is highly scalable”, that’s what they say. “We measured it with up to 1,800 machines”, that’s something you can use.</p>
${more(`${a('https://github.com/donnemartin/system-design-primer', 'The System Design Primer')} is a large free collection with tasks and solutions. Try the task yourself before you look.`)}

<h3>14. Saying it out loud</h3>
${ask('Design a service that shortens links.', 'I’d ask how many, how long they live, and whether anybody needs statistics. Say 10 million a month and 100 reads each: 4 writes and 400 reads a second, 300 GB in five years. So one server and one database with the code as its key. Codes of six letters are enough. Most reads go to a few links, so a small cache helps, and links don’t change, so it can’t be wrong. Redirect with 302 if I want to count, and 301 if I want the browser to remember. Then a second copy, because of failures and not because of load.', 'Somebody guesses the codes one after the other. Two people shorten the same link. It’s ten times as much. And now?')}
${ask('How do you decide between two designs?', 'I write down what matters here, with numbers: load, how fast, what may be lost, how many people will look after it. Then I look at what each of them makes easy and how each of them fails. If the numbers don’t separate them, I take the one that’s simpler to run and easier to change later. And I write down what would make me change my mind.', 'Your colleague wants the other one. What do you do?')}
${ask('Your system has ten times the users next year. What do you do?', 'First I measure what’s at the limit today, since only one thing breaks first. Usually that’s the database, and usually a few queries. So first indexes and fewer queries, then a cache for what’s read a lot, then copies for reading, and dividing the data last, because that makes everything harder. After each step I measure again. And it has to be possible without standing still.', 'What in your last project would break first?')}`,
project: { name: 'design book', goal: 'Three designs of systems, with numbers and drawings, that you can defend in an interview.', stages: [
 ['l2', 'as few boxes as you can', '<p>Finish the one with the links. Write down everything that you’ve assumed, like those 500 bytes. And then draw the smallest thing that could do it.</p><p>Write a number beside each box: that’s why it’s there. If you can’t think of one, cross out the box.</p>', ['My first design has as few boxes as possible.', 'Every box has a reason, and there’s a number in it.']],
 ['Z1-3', 'times ten, and times ten', '<p>Take a second one, something that you use. A chat, or packages being delivered. Do the numbers, and the drawing.</p><p>Then ten times as much. What breaks first? Change only that. Then ten times as much again. You’ll have three drawings in the end, and one sentence between each of them that says what broke.</p>', ['I have three drawings of one system, for three loads.', 'For each step, I can say what broke.']],
 ['Z1-5', 'build one box', '<p>A drawing doesn’t convince anybody. So build the middle of your link service. It stores a link, and it sends people on. Before you start it, write down how many a second you think it’ll do. Then measure, with a cache and without.</p>', ['There’s a measured number beside my guess.', 'I know which part was the limit.']],
 ['Z1-4', 'with somebody who interrupts', '<p>Three designs in one repository, two pages each. What’s wanted, the numbers, the drawing, the data, what happens when each part dies, and what you <i>didn’t</i> do.</p><p>Then explain one to a friend, and ask him to interrupt you. He doesn’t have to know anything about it. “Why?” is enough.</p>', ['There are three designs, each with numbers and a drawing.', 'I explained one of them for twenty minutes, with interruptions.']]] },
tasks: {
'Z1-2': { title: 'How many workers?', task: 'How many workers do you need, and how long does the line get? You work it out with three short formulas. And then a simulation shows you how far off you can be when you only think in averages.</p><p>Twenty jobs a second, and each takes half a second. So ten are being worked on at any time. Nobody should be busy for more than 80 percent of the time. That makes 13. Check it by hand.',
  hints: ['How many are inside is how many come, times how long they stay.', 'For the simulation, remember for each worker when he’ll be free. The next job goes to the one who’s free first.'],
  done: ['All checks pass.', 'I worked out the numbers for a system of my own, and wrote each assumption beside its number.', 'I know the waiting time at 50, 80, 90 and 95 percent, and why it goes up long before 100.'] },
'Z1-3': { title: 'Three decisions', task: 'Here are three that young companies like to get wrong. One program, or several. Kafka, or the queue that you’ve got. AWS, or one rented server for the tests. Decide all three, for a system of yours, and write one of them out in full.</p><p>For each one, start with what would make you change your mind. A number’s best: “from 500 orders a minute on”.', teach: `
<p>List what’s pushing on each decision. How much load there is, how many people work on it, how often something new comes out, what it costs when it’s down, money, and what you already know how to run. Look at the simplest one first.</p>
<p>And then ask each of them: what <i>new</i> way to fail does it bring? A second program brings calls that never come back. Kafka brings bookmarks, and being dealt out again. AWS brings permissions.</p>`,
  hints: ['If you can’t name anything that needs the larger one, take the smaller one.'],
  done: ['I have three records of at most a page each: the situation, the decision, what else there was, and what follows.'] },
'Z1-1': { title: 'Three pages', task: 'Draw a real system of yours, one that does something in the background: somebody presses a button, and a file’s made for him, and he gets it later. Your service with its queue will do. Three pages, from far away, from closer, and one part of it in detail. And beside each piece of data write who it belongs to.</p><p>The first page takes ten minutes. One box, and around it everybody who talks to it. Stop after ten minutes, even if you’re enjoying yourself.', teach: `
<p>On the second page the box is open, with the web service, the worker, the database, the queue and the place for files. On the third page it’s the worker that’s open, with what such a job goes through in there.</p>
<p>Then go through each table and each folder. Which of them <i>writes</i> it? If there are two, they have to agree on the rules, and nobody’s checking whether they do. In the end, describe the three drawings in words: what’s on each, who owns what, and which border you’d move first.</p>`,
  hints: ['Start with one press of the button and follow it. It’s the same thing from farther away.'],
  done: ['Somebody who’s never seen the code can read them.', 'Each arrow says what’s sent, and if the sender waits.'] },
'Z1-5': { title: 'With a pencil: the campus', task: 'Before anybody designs anything, he calculates. How much do a thousand cameras make, and does it fit through?</p><p>To warm up: one camera, one picture of 100 KB each second. A day has 86,400 seconds, so that’s 8.64 GB. From one camera.',
  hints: ['Do the cameras first. Everything else is small beside them.'],
  done: ['I checked every answer, and for each miss I found the step where it went wrong.', 'I wrote one paragraph: which two numbers decide the design, and what they rule out.'] },
'Z1-6': { title: 'The big one', task: 'A whole design, on about eight pages, 2,500 words, as they ask for it at MIT. Connect the cameras and the thermostats of a campus. Leave out the motion detectors. And then you grade it yourself, with their sheet: 40 points for the design, 35 for the reasons and the numbers, 25 for how well one can read it.</p><p>Take your numbers from the last exercise, and make a list of everything that’s <i>impossible</i> because of them. After that there are only a few designs left. This takes a weekend. It’s worth it.', teach: `
<p>In this order: an introduction, an overview with a drawing, the design, what it’s worth, and an ending.</p>
<p>The design says how it’s all connected, and how a new device is found. What the messages look like, and when they’re sent. How nothing gets lost over the radio. What the server does with its threads and its disk. What changes in an emergency. And what happens when one of the stations dies.</p>
<p>“What it’s worth” answers these, with numbers, and with what they mean for the people who run the buildings. How much of the traffic is only wrapping? How long does a picture take, normally and in an emergency? When’s the disk full? What’s the limit if there are 500 more cameras? How long until it works again when a station’s died? How long does it take to bring a new version to every camera? And what does it all cost?</p>`,
  hints: ['Decide this first: all five pictures a second, where do they live? In the cameras, on the server, or nowhere?'],
  done: ['I graded it with the sheet, and so did somebody else, and we talked about where we didn’t agree.'] },
'Z1-7': { title: 'Read a famous one', task: 'Read how somebody else designed a famous system, and judge it. What did they care about, and what did they give up for it? About 1,000 words.</p><p>Read only the introduction at first, and write down what they’re promising. Then go on, page by page, and see if they keep it.', teach: `
<p>In 2018 they took the document about DNS, RFC 1034, and Google’s paper about MapReduce, from 2004. Both are free. Or take the design document of something that you work with.</p>
<p>Before you write, answer these on a sheet. What is it, and what’s it an answer to? What are the parts, and how do they work together? For each of simple, large, safe from failures and secure: does it matter here, did they get it, and where’s the proof in the text? Where does it stop working? And what mattered most?</p>`,
  hints: ['If a sentence would be true of any system at all, throw it out.'],
  done: ['I wrote it before I looked at the list, and marked it afterwards.'] },
'Z1-4': { title: 'Three minutes on video', task: 'Explain something technical on video, in three to five minutes, with one drawing, and one thing that proves it. I’d guess that more people will watch that than will read your résumé.</p><p>Say in one sentence who has what problem. If that sentence isn’t any good, no camera’s going to help. Then record it once, without stopping, however bad it is.', teach: `
<p>Say who it’s for. Then one decision that you made, what else you could have done, and why you didn’t. Then what could go wrong, and how you tested that. And then what you still don’t know. Say “I” for what you did and “we” for what others did. And show something real: a test that’s running, a curve, a line from a log.</p>`,
  hints: ['Write down the first sentence and the last one. In between, just talk.'],
  done: ['It’s recorded, and it’s between three and five minutes long.', 'One can read the drawing and the proof.', 'I said one thing plainly that it can’t do.', 'I watched it once, all of it, and wrote down three things for next time.'] }
}
});
}

{
const o = OLD('Z1b');
BOOK('Z1b', {
why: `A million people are playing your game. One of them wants to know which place he’s in. Two others want somebody to play against, somebody who’s about as good as they are. And one is sending a thousand requests a second because he thinks it’s funny. Those are three small machines, and each of them comes up in interviews again and again, and you’re going to build all three and measure them. And then you’ll do two designs under a clock, out loud. That part isn’t comfortable. But you’ve been doing things out loud for a while now.`,
order: '1 2 Z1b-1 3 4 Z1b-2 5 Z1b-3 6 7 8 Z1b-4 9 Z1b-6 10 Z1b-5 11 v',
lesson: `
<h3>1. A thousand a second</h3>
<p>One player has found out that your service answers him. So he asks it a thousand times a second, and everybody else is waiting. You want to say: one a second is fine, and a little burst of five now and then is fine too. But that’s it.</p>
<p>How do you write that down? You could count how many he’s sent in this minute. Then he sends sixty at 11:59:59 and another sixty at 12:00:00. Try it, and you’ll see that every way of counting in boxes has a hole at the edge of the box.</p>
<p>So think of a bucket. Each second a token falls in, until there are five in it, and more don’t fit. Each request takes one out. If it’s empty, sorry.</p>

<h3>2. Nobody’s filling it</h3>
<p>And now you have a million buckets, and someone has to go around every second and put a token into each? No. Look at this, there’s no clock in it:</p>
${o.pre[0]}
<p>When he comes, you look at when he was here last, and work out what’s fallen in since. That’s all. Two numbers for each player. If he never comes back, nobody has to do anything.</p>
<p>It’s the trick with the notes again. Don’t do the work when it’s due. Do it when somebody looks.</p>
${box('Ten servers share one limit. What has to happen in one single step?', 'Reading the two numbers, working it out, and writing them back. Otherwise two of them take the same token. Or give each server a tenth of the limit. That’s less exact, and a lot simpler, and often it’s good enough.')}

<h3>3. What place am I in?</h3>
<p>You’ve got 4,200 points. What place is that? It’s one more than the number of people who have more than you.</p>
<p>So count them. With a million players, for each one who asks. Or keep everybody sorted? Then every game that’s finished pushes half of them along. Neither’s any good, and the boss wants the number on everybody’s screen, all the time.</p>
<p>The points are whole numbers, and there’s a highest one. So you could keep a list: how many people have 4,200 points, how many have 4,201, and so on. Changing that is quick. But to get the place you have to add up everything above you.</p>
<p>Here’s what you want to ask yourself now. Which sums would I have liked to have <i>lying around already</i>?</p>

<h3>4. Blocks</h3>
<p>Somebody called Fenwick had a beautiful idea about that. Don’t keep the single counts, keep sums of blocks. And how long’s the block that ends at 6? Write 6 in binary, 110. The lowest 1 in it is a 2. So it’s two long.</p>
${o.pre[1]}
<p>For the first six you take the block from 5 to 6 and the one from 1 to 4. Each step takes one 1 out of the number. So for a million it’s twenty at the very most, and it’s the same when somebody’s points change.</p>
<p>It looks like magic the first time. Do it on paper, with eight places. After the third one you’ll see that it’s just a tree that’s been folded up very small.</p>
<p>In real life you’d probably take a sorted set in Redis, and it does this in about as many steps. But now you can say what’s going on in there.</p>

<h3>5. Nine out of twelve</h3>
<p>One machine isn’t enough for all the players, so there are three. Who’s on which one? <code>n % 3</code>. Then you buy a fourth. Do it by hand, with the numbers 0 to 11. Nine of the twelve have to move.</p>
<p>You know the way out, and you’ve even used it: the clock face, with the servers on it. When you built the cart, that part was given to you. Now write it yourself. It’s short. All you need is a sorted list, and a search by halves for the next one.</p>
<p>And then play with one number. How many places does each server get on the clock? With one, some of them have three times as much as others. With a hundred it’s nearly even.</p>

<h3>6. A fair game, and soon</h3>
<p>Two people want to play. It should be fair, so they should be about equally good. And nobody wants to wait for ten minutes. You can’t have both, so start strict and get softer. At first they may be 50 points apart, and each second that somebody’s waiting, it’s ten more.</p>
${o.pre[2]}
<p>If there are plenty of players, nobody waits. If there are few, it gets long quickly. And so the next time that somebody in a meeting says, “let’s have a separate queue for each region, and one for each kind of game”, you can tell him what that costs. Every time that you divide the players, everybody waits longer.</p>
<p>And how many are waiting at any moment? It’s the café again. How many come, times how long they stay.</p>

<h3>7. “I’m here, and I have 100 points”</h3>
<p>Sixty people are running around in one world. Who says where everybody is? If each phone just says where it is, then somebody will write a program that says he’s somewhere better. So a phone only ever says what’s been <i>pressed</i>. “Left.” “Jump.” And the server decides what comes of it.</p>
<p>How much is that? Each of them has to know about all sixty, at 30 bytes, twenty times a second. That’s 36,000 bytes a second for one, and for all of them 2.2 megabytes. And with twice as many? It’s four times as much, because there are twice as many to tell, and twice as much to tell them. That’s the kind of number that kills a game at its own launch party.</p>
<p>So only send what’s changed. And only what he can see.</p>
<p>And there’s something else. It takes 40 milliseconds to get to the server and 40 to get back, so you’d press “left” and nothing would happen for 80. It feels like walking through honey. So the phone just goes left right away, and puts itself right later, if the server sees it differently. You’ll build that.</p>

<h3>8. “It scales well”</h3>
<p>You’ve got a drawing. Is it any good? “It scales well.” That isn’t an answer. Here are six questions, and each of them wants a number:</p>
<p>How much is going back and forth, and between what? How long does one thing take, normally and when it’s bad? How much is stored, and when’s it full? What’s the limit when it grows, and how large is it then? What if <i>this</i> dies, and you ask that of every single part, and how long until it works again? And what does it cost a month?</p>
<p>After each number, say what it means for somebody. “It takes four seconds.” So what? “It takes four seconds, and after three, people start pressing the button again.”</p>

<h3>9. Ninety-one terabytes</h3>
<p>One for practice, in your head, or nearly. Links again, but this time it’s 100 million new ones a <i>day</i>. 500 bytes each, and they stay for five years.</p>
<p>Five years is about 1,800 days. 100 million times 1,800 is 180 billion. Times 500 bytes is 90 terabytes, and if you do it exactly it’s 91. That’s not going to fit into the database that you have in mind. But look at what people <i>ask</i> for. It’s always one link, by its code. So divide it by the code, and no question ever needs two of them.</p>
<p>And that’s the whole thing, really. A number tells you that the simple way doesn’t work. And how it’s asked tells you where to cut.</p>

<h3>10. Record it</h3>
<p>Take a sheet, and set a clock to 45 minutes. In the first five you only ask and calculate. Talk the whole time. And record it.</p>
<p>It’s horrible to listen to. Everyone hates it. But it’s the only way to hear what the other person hears. Count how often you said a number, and how often you said “scalable”.</p>
<p>And after a week, do the same one again with one number changed, ten times as many writes, say. If nothing in your drawing changes, then either it was much too big the first time, or you hadn’t calculated.</p>

<h3>11. Saying it out loud</h3>
${ask('Design a rate limiter.', 'I’d ask per what: a user, a key, an address. Then a token bucket, since it allows a short burst and limits the long run, and it only needs two numbers per user and no timer. What’s refused gets a 429 and is told when to come back. With several servers the two numbers live in a shared store, and reading, computing and writing has to be one step there. And I’d decide what happens if that store is down. Mostly I’d let people through.', 'It adds a millisecond to each request. Can you do without that?')}
${ask('Design a leaderboard for ten million players.', 'The place is one more than the number of people above. If the scores are whole numbers with a maximum, a Fenwick tree over the counts gives me that in about twenty steps, and a change as well. It fits into memory on one machine, and I’d rebuild it from the log of results after a crash. Or a sorted set in Redis does it for me. The top 100 are asked for constantly, so they’re cached for a second. People with the same score share a place.', 'And what place are you in among your friends?')}
${ask('Your design works for 10,000 users. What breaks first at a million?', 'I’d go through the parts with the numbers times a hundred. Web servers I can just add. Usually it’s the database, and there it’s the writes, because reads can be cached and copied. In a game it’s whatever grows with the square, everybody hearing about everybody. So I’d name that one thing, say at what number it goes, and change only that.', 'And at ten million?')}`,
project: { name: 'arcade backend', goal: 'The three small machines behind an online game: a limiter, a leaderboard and a matchmaker, with measurements.', stages: [
 ['Z1b-1', 'put it in front', '<p>Put your bucket in front of your chronoscope. If somebody’s had enough, he gets a 429, and a header <code>Retry-After</code> that says when he may come back. Then attack it with a thousand requests.</p><p>Before you do, work out how many of those will get through. Exactly.</p>', ['As many got through as I’d worked out.', 'Somebody else didn’t notice the attack.']],
 ['Z1b-2', 'a million players', '<p>Two addresses. One gives the first hundred, and the other one somebody’s place. Fill it with a million made-up players. How long does a question take? How much memory does it need? And when you’ve turned it off and on again, is everybody still there?</p>', ['Both questions take less than a millisecond inside the program.', 'After a restart, everything’s there again.']],
 ['Z1b-4', 'two curves', '<p>Make a service out of the little simulation, and let made-up players arrive. Draw two curves: how long they wait, and how unfair it gets. Then try three different rules for getting softer.</p><p>And then the hard case. There are only three people online, and one’s very, very good.</p>', ['I can show what each rule gains, and what it costs.', 'With very few players, nobody waits for ever.']],
 ['l11', 'six numbers', '<p>Put it up with its measurements in a table, and one page that judges it by the six questions. Each of them gets a number. And if there’s one that you can’t answer, then that’s in there too.</p>', ['Each of the six answers has a number, or says honestly that it’s missing.', 'I gave the talk in ten minutes, and recorded it.']]] },
tasks: {
'Z1b-1': { title: 'The bucket', task: 'One user sends a thousand a second and nobody else gets anything. So everybody gets tokens, and if he’s out of them he has to wait.</p><p>Room for two, and one new one a second. The requests come at 0, 0, 0, 1 and 1. Write down the answers. Yes, yes, no, yes, no. Then write it, without any clock that ticks.',
  hints: ['How many have fallen in since the last time? You can work that out when the next one comes.', 'Store two numbers for each user.'],
  done: ['All checks pass.', 'I can say how many somebody can send in the first second and in the first minute, for any size and rate.', 'I know what goes wrong when 20 servers use the same stored bucket.'] },
'Z1b-2': { title: 'Number 48,213', task: '“You’re number 48,213.” With a hundred thousand players you can’t count each time. Build something that knows after about 17 steps.</p><p>Do it the stupid way first, and count. Get everything green with that. And then ask yourself which sums you’d have liked to have already.',
  hints: ['The place is one more than how many have a higher score. That’s everybody, minus a sum from the beginning.', 'Somebody who gets new points leaves the old ones behind.'],
  done: ['All checks pass.', 'With eight possible scores, I did one change and one question by hand.', 'I know what I’d do if the scores had no maximum.'] },
'Z1b-3': { title: 'The clock face', task: 'The data’s on five servers, and a sixth one comes. With the simple rule nearly everything would have to move. With the clock it’s about a sixth.</p><p>Count it first, so that you’ve seen it: 0 to 11, with <code>n % 3</code> and then with <code>n % 4</code>. Put a mark beside each one that has to move.',
  hints: ['All the places in one sorted list, and then a search by halves for the first one at or after the key.', 'And what comes after the last one?'],
  done: ['All checks pass.', 'I measured how even it is with 1, 10 and 100 places for each server.', 'I measured how many move from 10 servers to 11, both ways, and compared it with what I’d worked out.'] },
'Z1b-4': { title: 'Somebody to play with', task: 'There are 500,000 players online, in four regions. Each of them wants an opponent, and most should have one within 30 seconds. Design that. You have 45 minutes and a sheet of paper, and you talk.</p><p>Set the clock. In the first five minutes, only ask and calculate. How many of them are looking for somebody in the same moment? Then the calls, the data, the drawing, and what happens when something dies.',
  hints: ['One region and one kind of game first. How many come along in a second, if a game lasts five minutes?', 'What are you giving up while somebody’s waiting?'],
  done: ['I recorded myself for 45 minutes and then wrote it down.', 'I marked it against the list, and for each thing that I’d missed I know why.', 'A week later I did it again, for teams of three.'] },
'Z1b-6': { title: 'With a pencil', task: 'The sums that you need for those interviews, all of them once, without anybody watching.</p><p>To warm up: a million requests a day. A day has 86,400 seconds, so say 100,000. That’s ten a second, and at the busiest time maybe fifty.',
  hints: ['For the one with the players, first work out how many come into the line in a second.'],
  done: ['I checked every answer, and for each miss I found the step where it went wrong.', 'For one of my two designs, I answered the six questions with a number each.'] },
'Z1b-5': { title: 'Nothing gets lost', task: 'And the second one against the clock. A thousand cameras send a picture every second to one server, and everything’s kept for a week. In an emergency, somebody needs the pictures of a few rooms within five seconds. Nothing may get lost. How do you connect it all, and what breaks first when it grows?</p><p>Begin with one sentence: “This must never happen: …”. Then take one single picture, and follow it all the way through. At each station, let something die.',
  hints: ['Make a table first with everything that can fail. The design has to have an answer for each line.', 'For one hour, more comes in than you can handle. Where does it wait?'],
  done: ['I recorded it, and marked it against the list.', 'I wrote down the one thing that I’ll study next.'] }
}
});
}
}
