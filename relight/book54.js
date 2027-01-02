// On the job, O8: the interview, and the pay (CP-0069). Written from sources read to the last line: Tay, Tech Interview Handbook, Coding interview prep, Coding interview rubrics, Behavioral interviews;
// MIT Career Advising, Using the STAR method; Amazon, Leadership principles; McKenzie, Salary negotiation; Qureshi, Ten rules for negotiating a job offer, and How not to bomb your offer negotiation;
// California Labor Commissioner, Equal Pay Act and Pay Transparency Law, FAQ (August 24, 2026); IRS, Self-employment tax, Independent contractor or employee, Estimated taxes.
{
const { run, runjs, more, a, ask, box, c, tab } = window.BOOKKIT, ref = window.NEWREF;
ref('tihrubric', 'Tay, Tech Interview Handbook, Coding interview rubrics', 'https://www.techinterviewhandbook.org/coding-interview-rubrics/', 'Guide', 'In full. This is the form that’s being filled in while you’re talking.');
ref('tihbehave', 'Tay and McDonald, Tech Interview Handbook, Behavioral interviews', 'https://www.techinterviewhandbook.org/behavioral-interview/', 'Guide', 'In full.');
ref('mitstar', 'MIT Career Advising, Using the STAR method', 'https://capd.mit.edu/resources/the-star-method-for-behavioral-interviews/', 'Guide', 'In full, with the worksheet.');
ref('patiopay', 'McKenzie, Salary negotiation', 'https://www.kalzumeus.com/2012/01/23/salary-negotiation/', 'Article', 'In full. From 2012, and written for a market in which everybody was looking for programmers. Keep that in mind.');
ref('haseebpay', 'Qureshi, Ten rules for negotiating a job offer', 'https://haseebq.com/my-ten-rules-for-negotiating-a-job-offer/', 'Article', 'In full, and then the second part. From 2016.');
ref('calpay', 'California Labor Commissioner, Equal Pay Act and Pay Transparency Law', 'https://www.dir.ca.gov/dlse/california_equal_pay_act.htm', 'Law', 'The questions about job postings and about what you used to earn.');

AW('O8', {
words: [
 ['Recruiter screen, phone screen, loop, on-site', 2, 'The stations, from the first call to the long day.'],
 ['Hiring manager, debrief, leveling', 2, 'The one who needs you, the meeting about you, and the rung you’re put on.'],
 ['ATS, applicant tracking system', 3, 'The program that applications land in.'],
 ['Behavioral interview, STAR', 6, 'Questions about what you’ve really done, and a form for the answer.'],
 ['Leadership principles, values', 7, 'The list by which some companies judge the answers.'],
 ['Live coding, technical screen, rubric', 10, 'Programming while somebody’s watching, and the form that he fills in.'],
 ['System design interview', 12, 'A large thing on a whiteboard, in 45 minutes.'],
 ['Take-home, pair programming', 13, 'A task for at home, or one together.'],
 ['Total compensation, base, bonus, sign-on', 16, 'Everything together, and its parts.'],
 ['RSU, options, vesting, cliff', 16, 'Shares, the right to buy some, and when they become yours.'],
 ['W-2, 1099, self-employment tax', 17, 'Employed or on your own account, and what that means for taxes in the US.'],
 ['BATNA, exploding offer, counteroffer', 18, 'What you’ll do otherwise, an offer with a fuse, and an answer to an offer.']],
real: `<p>Two lines in a résumé, before and after. Nothing’s been invented for it. It’s been asked about.</p>
${c(`before
- Responsible for backend development
- Worked with PostgreSQL and AWS

after
- Cut the monthly report from 4 h to 6 min
  by replacing 212 queries with 3 (Node,
  PostgreSQL 16); in use by 14 people daily
- Moved 3 services to ECS with Terraform;
  releases went from monthly to weekly, and
  one click takes them back`)}
<p>A story for the interview, as notes. It isn’t learned by heart. It’s six lines on a card.</p>
${c(`CARD 3   the night of the zeros
fits: mistake / pressure / ownership /
      working with support
S  shop, 40 people, my discount code live
T  prices at 0.00, I was the only one who
   knew the code
A  1 tried rollback, failed (table changed)
   2 looked for the SMALLEST way: switched
     discounts off in config, 2 min
   3 called support back, told them what to
     tell customers
   4 wrote the postmortem, asked the tester
     what she'd seen on Tuesday
R  over after 24 min of work; 212 orders,
   $14,300; since then: price floor, and no
   release with open notes. None in 9 months
today: I'd never ship a change and a table
   change in one release`)}
<p>And a reply to an offer, by mail:</p>
${c(`Hi Dana,

thank you, I was really glad to get your
call. I liked the afternoon with Priya and
Tom, and the move away from the old billing
system is exactly the kind of work I'd like
to do.

The base is $142,000. Your posting gives a
range of $135,000 to $175,000. From what we
talked about, I'd be running that migration
from the first month, and I've done one of
the same size. For that I'd expect $160,000.
Is there room for that?

I can give you my answer by Friday the 22nd.

Best,
Sam`)}`,
ticket: { title: 'Four interviews, four times no', from: 'From a friend, by text, Sunday night', text: '“That was the fourth one. I solved both problems! And then it says again that they’ve ‘decided to move forward with other candidates’. I think I’m just not good enough. Tomorrow I’ll do another 100 problems on LeetCode. Or what would you do?”',
 done: ['You know at which station it ends, and have found out what it’s because of, as far as one can.', 'There’s one thing to practice, and not a hundred.', 'He’s slept, and the next date isn’t tomorrow.'],
 answer: `<p><b>First of all, not tonight.</b> Four times no hurts. It’s no verdict about him. With four, it can also simply be bad luck. So: go to bed, and call me tomorrow.</p><p><b>Then ask where it ends.</b> Did he get past the recruiter each time? Yes, four times. So the résumé’s fine, leave that alone. All four ended after the programming. And he solved everything. So it isn’t the solving! Another hundred problems would practice the one thing that he can already do.</p><p><b>So, have a look.</b> “Tell me the last problem, and solve it once more, here with me. I’ll record it.” And then you see it after three minutes. He’s silent. For eleven minutes. Then he says, “Done.” He didn’t ask whether the list can be empty. He didn’t run an example. On the form there are four boxes, and he’s filled one and a half of them.</p><p><b>So two weeks, and not a hundred problems.</b> Six problems that he already knows, out loud, with a person opposite him, twenty-five minutes each. And each time the same five sentences: this is how I understand it, this is an example, this is the simple way and what it costs, this is the better one, and now I’ll go through it with the empty list. You write down when he was silent for more than thirty seconds.</p><p><b>And ask the recruiter.</b> “Is there one thing that I could do better next time?” Most of them won’t say anything, and often aren’t allowed to. Now and then one does, and it costs one line.</p><p><b>And how many more?</b> Say that one out of six works out for somebody who’s good. Then the chance that six in a row all say no is still a third. So he needs more irons in the fire, and not more proof that he’s good enough.</p>` }
});

window.NEWMOD('O8', {
 level: 'L16', title: 'The interview, and the pay', track: 'On the job', reads: ['tihrubric', 'tihbehave', 'mitstar', 'patiopay', 'haseebpay', 'calpay'],
 gate: ['All checks in the page pass.', 'I’ve done four practice interviews with a real person opposite me, two with code, one with stories and one with a design, and have a recording of each.'],
 viva: { q: '', points: ['What’s on the form that’s being filled in', 'A story that’s true, with what I did', 'A mistake, without excuses, and what’s different since', 'First understand, then an example, then the simple way, then the code, then check it', 'Thinking aloud, also when stuck', 'Good questions of my own', 'The range is public; I give a number only when I have a reason for it', 'Everything in writing, and friendly throughout', 'What I’ll do if it’s a no'] },
 ex: {
  'O8-1': { code: { contract: `<code>freeSlots(people, {from, to, length})</code> → all the times at which everybody’s free for at least <code>length</code> minutes. <code>people</code> is a list, and each person is a list of appointments <code>[begin, end]</code> in minutes since midnight, in no particular order, and they may overlap. The day goes from <code>from</code> to <code>to</code>. Return a sorted list of <code>[begin, end]</code>, each as long as possible. An appointment that ends at 600 and a meeting that begins at 600 don’t get in each other’s way. Appointments may reach beyond the day, or lie outside of it altogether. Don’t change what’s passed in. It should also be fast for 100,000 appointments.`,
   stub: `function freeSlots(people, { from, to, length }) {\n  return [];\n}\n`,
   tests: [
    ['Two people', () => JSON.stringify(freeSlots([[[540, 600], [720, 780]], [[570, 660]]], { from: 540, to: 1020, length: 60 })) === '[[660,720],[780,1020]]'],
    ['The edges', () => { const d = { from: 540, to: 1020, length: 30 }; const s = x => JSON.stringify(x); return s(freeSlots([], d)) === '[[540,1020]]' && s(freeSlots([[], []], d)) === '[[540,1020]]' && s(freeSlots([[[0, 1440]]], d)) === '[]' && s(freeSlots([[[500, 550], [1000, 1100]]], d)) === '[[550,1000]]' && s(freeSlots([[[100, 200], [1100, 1200]]], d)) === '[[540,1020]]' && s(freeSlots([[[540, 990]]], d)) === '[[990,1020]]' && s(freeSlots([[[540, 991]]], d)) === '[]' }],
    ['One inside the other, and out of order', () => { const p = [[[800, 810], [600, 900]], [[650, 700]]], before = JSON.stringify(p); const r = JSON.stringify(freeSlots(p, { from: 540, to: 1000, length: 10 })); return r === '[[540,600],[900,1000]]' && JSON.stringify(p) === before }],
    ['A large company', () => { const p = Array.from({ length: 1000 }, (_, i) => Array.from({ length: 100 }, (_, k) => [(i * 7 + k * 13) % 1300, (i * 7 + k * 13) % 1300 + 1])); const t = Date.now(); const r = freeSlots(p, { from: 0, to: 1440, length: 100 }); return r.length === 1 && r[0][1] === 1440 && r[0][0] >= 1299 && Date.now() - t < 1500 }]] } },
  'O8-2': { code: { contract: `<code>pickStories(wanted, stories, most)</code> → which stories you’ll prepare. <code>wanted</code> is a list of what the company pays attention to. <code>stories</code> is a list of <code>{name, shows}</code>, with at most 14. Choose at most <code>most</code> of them so that as many of the <code>wanted</code> as possible are shown by at least one. If there are several ways, then the one with fewer stories, and then the one that comes first if you look at the positions of the chosen ones one after the other (so 0 and 3 before 1 and 2). Return <code>{names, missing, twice}</code>: the names in the original order; what’s <code>wanted</code> and isn’t shown by any; and what’s shown by at least two, so that you’ve got a second one if they ask again. Both in the order of <code>wanted</code>.`,
   stub: `function pickStories(wanted, stories, most) {\n  const names = stories.slice(0, most).map(s => s.name);\n  return { names, missing: [], twice: wanted };\n}\n`,
   tests: [
    ['Two are enough', () => { const r = pickStories(['mistake', 'conflict', 'speed', 'customer'], [{ name: 'a', shows: ['mistake', 'speed', 'customer'] }, { name: 'b', shows: ['mistake', 'conflict'] }, { name: 'c', shows: ['speed', 'customer'] }], 3); return r.names.join() === 'a,b' && r.missing.length === 0 && r.twice.join() === 'mistake' }],
    ['Taking the best one first doesn’t work here', () => { const r = pickStories(['1', '2', '3', '4', '5', '6'], [{ name: 'big', shows: ['1', '2', '3', '4'] }, { name: 'odd', shows: ['1', '3', '5'] }, { name: 'even', shows: ['2', '4', '6'] }], 2); return r.names.join() === 'odd,even' && r.missing.length === 0 }],
    ['There’s a gap', () => { const r = pickStories(['x', 'y', 'z'], [{ name: 'a', shows: ['x', 'other'] }, { name: 'b', shows: ['x'] }, { name: 'c', shows: [] }], 2); return r.names.join() === 'a' && r.missing.join() === 'y,z' && r.twice.length === 0 }],
    ['If it’s a tie', () => { const S = ['p', 'q', 'q', 'p'].map((x, i) => ({ name: 's' + i, shows: [x] })); const r = pickStories(['p', 'q'], S, 2), e = pickStories(['p'], [], 2); return r.names.join() === 's0,s1' && e.names.length === 0 && e.missing.join() === 'p' && pickStories(['p', 'q'], S, 1).names.join() === 's0' }]] } },
  'O8-3': { code: { contract: `<code>worth(offer, years)</code> → what an offer pays, year by year, in whole dollars: a list with <code>years</code> numbers. <code>offer</code> is <code>{base, raise, bonus, signOn, grants, match}</code>. <code>base</code> is the salary in the first year; each year after that it’s higher by the share <code>raise</code> (0.03). <code>bonus</code> is a share of that year’s salary. <code>signOn</code> comes once in the first year. <code>match</code> is what the company adds to your retirement: a share of that year’s salary. <code>grants</code> is a list of <code>{total, months, cliff, start}</code>: <code>total</code> dollars in shares, spread evenly over <code>months</code> months, beginning in month <code>start</code> (0 is the first one). Up to <code>cliff</code> months after its beginning, nothing’s yours yet, and then everything that’s gathered up comes at once; after that, it comes every month. An offer without one of these simply doesn’t have it. Round only at the end, once per year. <code>leave(offer, month)</code> → how many dollars in shares are yours if you go after <code>month</code> full months. <code>perHour(offer, {hours, weeks})</code> → what the first year’s worth per hour that you really work, to the cent.`,
   stub: `function worth(offer, years) {\n  return Array(years).fill(offer.base + offer.grants[0].total);\n}\nfunction leave(offer, month) {\n  return offer.grants[0].total;\n}\nfunction perHour(offer, { hours, weeks }) {\n  return offer.base / 2080;\n}\n`,
   tests: [
    ['Salary, bonus, and something to begin with', () => { const r = worth({ base: 100000, raise: .03, bonus: .1, signOn: 15000, match: .04 }, 3); return r.join() === '129000,117420,120943' && worth({ base: 80000 }, 2).join() === '80000,80000' }],
    ['Four years, and one on which you wait', () => { const o = { base: 0, grants: [{ total: 48000, months: 48, cliff: 12 }] }; return worth(o, 5).join() === '12000,12000,12000,12000,0' && leave(o, 11) === 0 && leave(o, 12) === 12000 && leave(o, 13) === 13000 && leave(o, 48) === 48000 && leave(o, 90) === 48000 && leave(o, 0) === 0 }],
    ['A cliff that isn’t at the end of a year, and a second packet', () => { const o = { base: 10, grants: [{ total: 3600, months: 36, cliff: 18 }, { total: 1200, months: 12, cliff: 0, start: 12 }] }; return worth(o, 3).join() === '10,3610,1210' && leave(o, 17) === 500 && leave(o, 18) === 2400 && leave(o, 36) === 4800 && leave({ base: 1 }, 20) === 0 }],
    ['The hours count as well', () => { const a = { base: 150000 }, b = { base: 130000, signOn: 5000 }; return perHour(a, { hours: 55, weeks: 49 }) === 55.66 && perHour(b, { hours: 40, weeks: 46 }) === 73.37 }]] } },
  'O8-4': { pset: { items: [
    { q: 'One in six interviews turns into an offer. You do six of them. In how many percent of cases do you get none at all?', ans: 33.5, tol: 0.2, sol: '(5/6)⁶. So that says hardly anything about you. With twelve it’s 11 percent.' },
    { q: 'You ask once, and they give you 8,000 dollars more a year. Each year there’s 3 percent on top, and you stay for five years. How many dollars did that one sentence bring you?', ans: 42473, tol: 5, sol: '8,000 × (1 + 1.03 + 1.03² + 1.03³ + 1.03⁴).' },
    { q: 'Shares for 200,000 dollars over four years with a cliff of one year, evenly by month. You leave after 30 months. How many dollars are yours?', ans: 125000, tol: 0, sol: '200,000 × 30 / 48.' },
    { q: 'The same, but you leave after 11 months.', ans: 0, tol: 0, sol: 'Nothing. That’s what the cliff is. So look at the calendar before you hand in your notice.' },
    { q: 'You have options for 10,000 shares at 2 dollars each. The company’s sold, and you get 9 dollars for each share. What’s left before taxes, in dollars?', ans: 70000, tol: 0, sol: '10,000 × (9 − 2). And if it isn’t sold, it’s worth nothing, and you’ve paid 20,000 if you exercised them.' },
    { q: 'You’re on your own, and have a profit of 80,000 dollars in a year. In the US there’s self-employment tax of 15.3 percent on 92.35 percent of it. How many dollars is that, before income tax?', ans: 11304, tol: 2, sol: '80,000 × 0.9235 × 0.153. That’s for 2026, and for somebody who doesn’t have a salary besides. For your own case, ask somebody who does taxes.' },
    { q: 'Employed, you’d get 120,000 dollars, 12,000 for health insurance and 5,000 into your retirement. As a contractor, you can bill 1,200 hours a year. What does the hour have to cost so that, before taxes, the same comes in?', ans: 114.2, tol: 0.1, sol: '137,000 / 1,200. And half of the 15.3 percent, which an employer would otherwise pay, isn’t even in there yet.' }] } },
  'O8-5': { rubric: { given: `<p>Somebody’s being interviewed. The task: “Here’s a list of numbers. Find two of them that add up to a target.”</p>${c(`00:00  reads. Silence.
01:10  "Okay. Two loops."
01:20  types
04:00  "Done." Two nested loops, correct.
04:10  Interviewer: "How does it do with a
       million numbers?"
04:20  "Um. Slow."
04:40  Silence.
07:30  Interviewer: "What would you like to
       know about a number, while you're
       looking at it?"
07:50  "If its partner was there already...
       oh! A Set."
08:10  types, and explains each line now
11:00  "Now it's O(n). And more memory."
11:20  Interviewer: "Are you happy with it?"
11:25  "I think so."
       The code finds 5 and 5 for the target
       10 although 5 is in the list once: he
       puts a number into the Set BEFORE he
       asks for its partner.
13:00  Interviewer: "Try [5, 1], target 10."
13:30  Goes through it line by line, finds it,
       swaps two lines. "I should have tried
       that myself."`)}`, prompt: 'You’re the interviewer. Fill in the form: for communication, problem solving, code and testing, one mark each (strong yes, yes, no, strong no), each with what you saw, with the time. Then your overall mark. And then write him the three sentences that would help him most.', points: [
    'Each mark stands on something that was observed, and not on a feeling', 'Communication: silence at 0:00 and 4:40, no questions at the beginning; clearly better from 8:10 on; rather a no, or a weak yes', 'Nobody asked if a number may be used twice, if there can be several solutions, or what comes back if there isn’t one', 'Problem solving: the simple way was right and quick; the better one only with a hint; then he understood it at once', 'He named the cost in time and memory, and correctly', 'Code: works, short, and one mistake in the order', 'Testing: none by himself; “I think so” at 11:25 is the weakest moment', 'When he’s given an example, he goes through it systematically and finds the mistake himself; that counts', 'Overall it’s on the edge, and it says why, and what would’ve turned it into a yes', 'The advice is something that one can do: ask two questions first, say an example out loud, try your own code with a small nasty case before you say “done”', 'It’s friendly, and it isn’t glossed over'] } },
  'O8-6': { rubric: { prompt: 'Write down three stories of your own, each on one card with at most twelve lines: a mistake that was yours, a time when you disagreed with somebody, and something that you’re proud of. All of it has to be true. Then tell each of them out loud in two to three minutes, record it, and mark it by this list.', points: [
    'It’s true, and somebody who was there would tell it the same way', 'The situation’s clear after twenty seconds, also for somebody who doesn’t know the field', 'It’s clear what my part was; I say “I” for what I did, and name the others for what they did', 'More than half of the time is about what I did, step by step, and why', 'At one point there were two ways, and I say why I took this one', 'There’s a number in the ending, and I can say where it’s from', 'The mistake is a real one, and not “I work too much”', 'In the mistake, nobody else is to blame, and it says what’s been different since', 'In the disagreement, the other one isn’t a fool, and his reasons are in it', 'It also ends well if he was right', 'It’s under three minutes', 'I can answer “And what would you do differently today?”', 'No names and no secrets of former customers or companies'] } }
 } }, {
why: `You can do a lot by now. And in front of you there’s somebody who’s got 45 minutes and a form, who’s tired because you’re the third one today, and who’s supposed to write down at the end whether you should work here. He can’t see what you can do. He only sees what you show him. So that’s a skill of its own, and it’s got little to do with how good you are. It’s unfair. And it’s good news, because one can practice it, and most people don’t. Here it’s about what’s on the form, what you tell about yourself without exaggerating, how you program while somebody’s watching, what to do if nothing occurs to you, and then about money, which nobody likes to talk about, and where five friendly sentences are often worth more than a month of work. The advice about pay comes from people who’ve done it well, and mostly in good years. And what’s said about laws and taxes is about the US and California at the end of 2026, and it doesn’t replace advice.`,
order: '1 2 3 4 5 6 7 O8-2 8 9 O8-6 10 11 O8-1 O8-5 12 13 14 15 16 O8-3 17 18 19 O8-4 20 21 v',
lesson: `
<h3>1. A tired person with a form</h3>
<p>Imagine you’re sitting on the other side. It’s ten past three. You’ve got a program that doesn’t work and has to go out tomorrow, and now there’s an interview. You’ve glanced at the résumé in the elevator. In 45 minutes, somebody else will sit down in the chair, and by this evening you have to have written something about both of them.</p>
<p>What would you be glad about? If you didn’t have to drag every sentence out of him. If you could follow what he’s thinking, so that you have something to write down. If he’d say by himself, “I’m not sure about that.” If you thought at the end, “I’d like to have him here when it’s burning.”</p>
<p>That’s all. He isn’t your enemy! He <i>wants</i> it to be you, since then he’ll finally have somebody, and these conversations will stop. And he isn’t allowed to help you by writing down what he only suspects. “He probably would’ve thought of it” doesn’t count. What you didn’t say didn’t happen.</p>
<p>So from now on, with everything that you do in there, ask yourself: could he write that down now? You thought of the empty list. Great. Did you <i>say</i> it?</p>

<h3>2. The stations</h3>
<p>It’s a little different everywhere, but mostly it goes like this.</p>
${tab(['Station', 'Who', 'What it’s about'], [
 ['First call, 20 to 30 min', 'recruiter', 'do you fit roughly, when could you begin, what would you like to earn'],
 ['First technical one, 45 to 60 min', 'programmer', 'one or two problems, in a shared editor'],
 ['The long day, 3 to 6 talks', 'the team, and your later boss', 'code, a design, what you’ve done so far'],
 ['The meeting about you', 'all of them, without you', 'each has written his form beforehand'],
 ['The offer', 'recruiter', 'the rung, the money, the date']])}
<p>In small companies it’s two talks and a day of trying it out. Ask in the first call, right out: “Could you tell me what the steps are, who’ll be there, and what each one’s about?” They’ll tell you! It’s a completely normal question, and hardly anybody asks it. And then ask what you’ll be programming in, and if you may look things up or use an assistant.</p>
<p>The recruiter isn’t a programmer, mostly. He’s checking a list. So answer him in words that are on his list: if it says “distributed systems” in the posting, then say “distributed systems”, and not just “a store made of three servers”. And he’s on your side, since he gets measured by whether somebody starts.</p>
<p>And take it one station at a time. If you never hear anything after applying, it’s the résumé. If it ends after the first technical one, practice that. Only he who knows <i>where</i> he falls out can fix it.</p>

<h3>3. One page</h3>
<p>Your application lands in a program, and then somebody looks at it, for a short while. So the page has one purpose: that he says, “I’d like to talk to him.” It isn’t the story of your life.</p>
<p>Take the posting and underline what comes up twice. That’s what it’s about. Then look for the place in your own work where you’ve done that. And if there is one, it belongs at the top, in the same words. And if there isn’t? Then you don’t write it in there. They’ll ask you about exactly that, and it’ll be a very long minute.</p>
<p>And each line begins with what’s come of it. “Responsible for the backend” says nothing at all. Everybody’s responsible for something. “The monthly report now takes 6 minutes instead of 4 hours.” That he remembers. And how did you do it, and with what? That comes after it. And where did you get the number? You measured it. That’s why you’ve been writing everything down in every project of this course.</p>
<p>And if you haven’t had a position yet in which you did that? Then it’s projects. Three, and not eleven. One of them was used by a real person. With each there’s a link, and when he clicks on it, something’s running, and the README says in the first three lines what it is and why. Nobody will read your code for longer than five minutes. So think about which file he’ll open first.</p>

<h3>4. “Tell me about yourself”</h3>
<p>It nearly always begins with that. And most people begin with where they were born, and after four minutes they’ve arrived at their second internship, and he’s looking at the clock.</p>
<p>He’d like to know three things. What do you do? What’s the best thing that you’ve done? Why are you sitting here? That’s ninety seconds.</p>
<p class="quote">“I build backends, mostly in TypeScript and Python. For four years now, and mostly things that people then really used. The last one was a booking system for a garage with two counters; since then, they haven’t given out a slot twice. What I liked best about it was what was under the hood, when two people click at the same time. And in your posting it says that you’ve got the same thing with warehouses, only a lot bigger. That’s why I’m here.”</p>
<p>Did you notice what’s happened? He’s going to ask now what happens if two people click at the same time. And that’s the question that <i>you</i> wanted. You’ve put three hooks out, and he’ll take one of them. So only put out those where you know your way around.</p>
<p>And if your path isn’t straight? You don’t have to apologize for it. One sentence, in a calm voice, and then on to what you can do. If you make it sound like a flaw, he’ll write down that it’s one.</p>

<h3>5. One project, three floors</h3>
<p>“Tell me about a project.” Take one where you made the decisions yourself. And prepare it on three floors.</p>
<p><b>Ground floor, one minute.</b> What was the problem, whose was it, what did you build, and what’s different now. Without a single technical word. That’s also for the recruiter, and for your aunt.</p>
<p><b>Second floor, five minutes.</b> You draw four boxes, and go through it along with one request. And at two places you say, “Here there were two possibilities.” What they were, what spoke for each, which one you took. If you don’t say that by yourself, he’ll think that you didn’t know there was another one.</p>
<p><b>The basement, as long as he wants.</b> He picks one of the boxes and goes down. “Why Postgres? What happens if that one dies? How did you test it? How many requests were there?” And he goes on until you say, “I don’t know.” He’s looking for that place! It’s no failure, it’s the purpose of the whole thing. Then say, “I don’t know. I’d guess this, because of that, and I’d find out like this.” That’s one of the best answers there is. And the worst one is a confident one that’s wrong.</p>
<p>So go down there yourself beforehand. For each box, ask “why?” five times. And if you come to a place where the answer is “it was like that in the tutorial,” you’ve found out what you’ll be doing this weekend.</p>

<h3>6. “Tell me about a time when…”</h3>
<p>“…you disagreed with somebody.” “…you made a mistake.” “…you had far too little time.” That’s what’s called a <b>behavioral interview</b>. The idea behind it: what you’ve done once, you’ll probably do again. So they don’t want to know what you <i>would</i> do. “I’d always talk to the person first.” Sure. Everybody would.</p>
<p>So tell one single case. And so that you don’t lose your way, it’s got four parts. They’re called <b>STAR</b>.</p>
${tab(['', 'What', 'How long'], [
 ['Situation', 'where you were and what was going on', 'about 20 %'],
 ['Task', 'what you were responsible for', '10 %'],
 ['Action', 'what you did, step by step, and why', '60 %'],
 ['Result', 'what came of it, and what you’ve done differently since', '10 %']])}
<p>That’s how MIT’s career office divides it up. And look at the third row. That’s where nearly everybody does it wrong. They talk about the company and the old system for two minutes, and then, “So we fixed it.” And he’s sitting there with an empty form. <i>How</i>? What did you do first? Whom did you call? What did you decide against?</p>
<p>And the last part’s often forgotten as well. How did it end? If you can, with a number. And then one sentence on what you learned. Not a wise one. A practical one. “Since then I never ship a change to a table along with the code.”</p>

<h3>7. Eight cards</h3>
<p>There are hundreds of these questions, and you can’t prepare for all of them. You don’t have to. Take eight things that you’ve really experienced and write each of them on a card. Then write at the top what it’s good for. The night with the zeros: a mistake, pressure, responsibility, working with others. One card, four questions.</p>
<p>And some companies tell you openly what they’re looking for. Amazon has a list of leadership principles on its website, with names such as “Customer Obsession” and “Dive Deep”, and it says there that they’re used every day. Other companies call it their values. So read through the list and lay your cards next to it. Where’s there nothing? That’s where you think once more.</p>
<p>What should be on them in any case? Something that went wrong, and it was you. Somebody with whom you disagreed. Something where nobody knew what was wanted. Something that you finished although it got difficult. Something that you explained to somebody or taught him. Somebody whom you helped, and who wasn’t a programmer. And one of which you’re proud.</p>
<p>It doesn’t have to be from a job as a programmer! If you’ve worked for customers, if you’ve taught, if you’ve run something, then you’ve had more people who were angry and more mornings when nothing worked than somebody who’s been sitting in a large company for three years. Only say clearly what it was. And don’t learn the cards by heart. Just six key words each. If it sounds recited, he’ll stop believing you, even if every word’s true.</p>

<h3>8. “We”</h3>
<p>“We built that, we moved it, we solved it.” It sounds nice and modest. And he’s thinking, “And what did <i>he</i> do?” So he asks. “What was your part?” And then you say, “Well, we…” And now he thinks that you made the coffee.</p>
<p>So say “I” for what you did. “Two of us worked on it. Ana did the interface. I did everything from the database to the API, and the part with the payments was mine alone.” That isn’t showing off. It’s precise. And you’ve mentioned Ana, which is decent, and he’s noticed it.</p>
<p>And then, never invent anything. Not a position, not a number, not a “led a team of five” if you were three, and none of you led. Not for reasons of morality alone. You’ll be sitting there, and he’ll ask the third question about it, and there’s nothing beneath it. He’s done this many times. He’ll notice. And then he no longer believes the other seven things, either, and those were true.</p>
<p>And it’s the same with an assistant that programs. If it wrote half of it, then say so, when he asks. “I let it write the tests and the boilerplate, and I wrote the part with the locks by hand, because I wanted to understand it.” That’s a good answer these days. And “I did that by myself” is a bad one, if you then can’t explain line 40.</p>

<h3>9. The mistake</h3>
<p>“Tell me about a mistake.” And then comes, “I’m sometimes too much of a perfectionist.” He’s heard that twice today already. What he writes down: doesn’t want to say, or doesn’t notice.</p>
<p>So take a real one. Something broke, and it was you, and it cost somebody something. It’s uncomfortable. But he’s made some of these himself, and if you tell it well, he’ll lean forward for the first time.</p>
<p>How do you tell it well? You say in the second sentence that it was you. Then what you did in the first ten minutes, and whom you told, and when. That’s the most important thing for him, since he wants to know whether you’ll call him at night or keep quiet until the morning. Then how it ended. And then what’s been different since, so that one could check it: a test, a limit, a habit.</p>
<p>And nothing about the others. “The requirements weren’t clear.” “Nobody told me.” Perhaps that’s true! But he can’t check it, and all he hears is, “It wasn’t me.”</p>
<p>It’s the same with the one you disagreed with. Tell his reasons in such a way that one could understand him. “He was afraid that we wouldn’t make it by Christmas, and he’d seen that before.” And it’s quite all right if he was right in the end. Those are the best ones.</p>

<h3>10. Forty-five minutes at the keyboard</h3>
<p>He gives you a problem. What’s he writing down? In most large companies it’s much the same four boxes: could I follow him, did he find a good way, does the code work, did he check it. So solving it fills in half of them. And then there’s this order, which fills in all four.</p>
<p><b>1. Ask, two minutes.</b> Say it in your own words, and then ask about the edges. “Can the list be empty? Are the numbers sorted? May I use one twice? What comes back if there isn’t one?”</p>
<p><b>2. An example, two minutes.</b> Write one down that’s small and a bit nasty, with the right answer next to it. Half of the misunderstandings show up here. And you’ll need it later.</p>
<p><b>3. The simple way, out loud.</b> “I could compare each with each. With a million that’s five hundred billion, so too slow. But it’d be right.” Now you’ve already got something. And then, “What am I doing twice there?”</p>
<p><b>4. Say the better way, and ask.</b> “I’d go through once and remember what I’ve seen. That’s one pass, and it needs memory for it. Shall I write that?” If he’s got a worry, he’ll say so now, and not in twenty minutes.</p>
<p><b>5. Write, and say what you’re doing.</b> Not every bracket. “This is the loop for the end of the day. I’ll take care of the edge afterwards.”</p>
<p><b>6. Check it before he asks.</b> Take your example, and go through it with your finger, line by line, with the values. Then the empty list. Then just one. And <i>then</i> you say, “I’m done.” Very few people do that, and it’s a whole box.</p>

<h3>11. Nothing</h3>
<p>And then you’re sitting there, and nothing comes. Your ears are buzzing. He’s looking at you. It happens to everybody, even to those who’ve done it a hundred times.</p>
<p>It’s only bad if you go quiet. Because then he can’t write anything down, and he can’t help you, either. So talk about what you see. “I’m stuck. I know how to do it slowly. What bothers me is that I keep looking for the same number again. So I’d need something where I can find it at once.” And do you notice? That’s nearly the answer.</p>
<p>And if it really doesn’t come, go through these. Make the example smaller: what if there are only two? Do it by hand, and watch what your eyes are doing. Would it be easier if it were sorted? What would I like to have looked up? Can I get rid of half of it in each step? Have I seen something like this with money, with trees, with a queue? You’ve practiced all of these.</p>
<p>And when he gives you a hint, take it! He’s not testing you with that, he’s holding out his hand. “What would you like to know about a number?” Don’t say, “Yes, yes, I know.” Say, “Ah. Whether I’ve already seen its partner.” That you can do something with a hint is worth a lot to him. You’ll be working together, after all.</p>
<p>And if it stays half finished in the end, say how it would have gone on. “What’s missing is the case with two of the same. I’d count them here instead of only remembering them.” That isn’t the same as done. But it’s much more than nothing.</p>

<h3>12. “Design Twitter”</h3>
<p>You know those, from the casebook. So here only what’s different when somebody’s sitting next to you.</p>
<p>It’s far too big on purpose. Nobody can design that in 45 minutes, and he knows it. He wants to see what you make of it. So don’t start drawing. For the first five to eight minutes, you ask, and then you decide, out loud: “I’ll take posting and the home feed. Not search, not ads. Two hundred million people a day, and mostly they read. Is that all right with you?” Then a few numbers on the side. And then the simplest thing that could work, all the way through, from the phone to the disk, in ten minutes.</p>
<p>And only then do you go to the place where it hurts. You should name it yourself! “What’s difficult here is somebody with fifty million followers.” Two ways, what each costs, which one you’d take and what you’d have to know in order to take the other one. That’s the sentence for which you’re invited.</p>
<p>Watch him while you’re doing it. If he’s writing, go on. If he leans forward, go deeper there. If he says, “And what about the database?” then he’d like to talk about the database, and your nice plan for the cache can wait. It’s a conversation, and not a lecture.</p>
<p>And take your watch off and put it on the table. Most people are left with the first half of a wonderful answer.</p>

<h3>13. At home, or together</h3>
<p>Some give you a task to take home. “Should take about four hours.” It never does. So ask beforehand: “What are you going to look at? Should it be finished, or would you rather see three things done well?” And then you really do stop after roughly that time, and write it in the README: what works, what’s missing, what you’d do next, and how long you took. That’s honest, and it shows that you can stop. And it has to start with <i>one</i> command on a strange machine. Try that out in an empty folder. If it doesn’t start, nobody will read on.</p>
<p>And if it’s about to become two days, or if it looks suspiciously like real work that they need, you can ask politely if there’s another way, or if it’s paid. You’re allowed to say no.</p>
<p>Others sit down with you, and you work on something together, often in code that’s already there. Then it isn’t about tricks. Read first. Run the tests. Say what you believe this thing does. Make a small change, and run it again. You’ve practiced precisely that with the old code.</p>
<p>And in some of them by now you’re allowed to use an assistant, or you’re even supposed to. Then they’re watching something different: what you tell it, whether you read what comes back, and whether you notice that it’s built in something wrong. So read it out loud. “That looks good, but it catches the error here and does nothing with it. I don’t want that.” And if it’s forbidden, then it’s forbidden. Ask if you don’t know. Secretly is the only truly stupid way.</p>

<h3>14. “Do you have any questions?”</h3>
<p>“No, I think you’ve covered everything.” What a pity! That was your turn. You’re going to be sitting there for forty hours a week. And they also notice what you ask about.</p>
<p>Ask things to which he can only give a real answer.</p>
<p>“What happened the last time that something went down at night?” You’ll hear whether they look for causes or for somebody to blame. “How does a change of mine get to customers, and how long does that take?” If it’s three weeks and four signatures, you know what you’re getting into. “What would I have to have done after six months for you to say that it was a good decision?” If he’s got no answer to that, nobody knows what they need you for. “What annoys you most here?” If he laughs and then tells you something, it’s a good sign. “Who was here before me, and where’s he now?”</p>
<p>And ask the boss something different from the programmer, and the recruiter something different again. And write down what they say. You’ll need it when you get two offers, and even more if you get only one and would like to take it out of sheer relief.</p>
<p>And afterwards, a short mail, on the same day, to each one whose address you have. Three sentences, and one of them about something that only you two talked about.</p>

<h3>15. “What would you like to earn?”</h3>
<p>That’s the first question about money, and it often comes in the very first call, when you’re not expecting it. And whatever you say now, it’ll hardly ever go above that. If you say 95, and they’d have had 130, nobody’s going to tell you.</p>
<p>So ask back, in a friendly way. “I’d like to find out first if it’s a fit. What range is planned for the position?” In California, they have to tell you if you ask. And every company with 15 or more employees has to put the range into the posting. Quite a few other states have something like it. So look first if it’s already there.</p>
<p>And what you used to earn? In California, they aren’t allowed to ask you that. What you’d <i>like</i> to earn, they are. If you tell them the old number of your own accord, they may use it. So don’t. Above all if it was low, since it has nothing to do with what this work’s worth.</p>
<p>And if he insists, and you need to say something? Then give a number that isn’t yours but has a source. “Your posting says 135 to 175. From what you’ve told me, I see myself in the upper half of it.” Prepare that before the call. Look up what’s being paid in this city for this rung, in at least two places, and write down three numbers: what you’d be really happy with, what’s normal, and below what you’ll say no. The third one you don’t tell anybody. But you need to know it before you’re tired and somebody’s being nice to you.</p>

<h3>16. What’s in it?</h3>
<p>“The package is worth 210,000!” Great. What’s in it?</p>
<p>The <b>base</b> is what comes each month, for certain. All the rest is often calculated from it. The <b>bonus</b> is mostly a target, and not a promise. So ask, “What was really paid in the last two years?” The <b>sign-on</b> comes once, and sometimes you have to give it back if you leave within a year. And then there are shares.</p>
<p>If the company’s on the stock market, they’re mostly <b>RSUs</b>. They’re given to you bit by bit, often over four years, and with a <b>cliff</b>: nothing at all in the first year, and then a quarter at once. Once they’re yours, you can sell them. They’re nearly money. Only, does “200,000 in shares” mean each year, or for all four together? Always ask.</p>
<p>If it isn’t on the stock market, they’re mostly <b>options</b>: the right to buy shares later at today’s price. If it’s sold for a lot one day, that can be worth a great deal. Most of the time it’s worth nothing, and if you leave, you may have to spend real money in a short time in order to keep them. So ask: how many are there altogether, what does one cost, what did the last investors pay, and how long do I have after I leave? And then look at the offer as if they were worth zero. Is it still good? Then take it, and be glad if something comes of it.</p>
<p>And then there’s everything that isn’t called money. Health insurance, with what you have to pay yourself. What they add to your retirement. Vacation. Whether you have to drive for two hours each day. And 55 hours or 40, that’s a quarter more or less for every hour of your life. Work it out per hour, just once. Sometimes the smaller number’s the larger one.</p>

<h3>17. Employed, or on your own account?</h3>
<p>In the US there are two words for it, after the tax forms: <b>W-2</b> is employed, and <b>1099</b> is on your own account. “65 dollars an hour, 1099!” That sounds like 135,000 a year. Is it?</p>
<p>An employee has taxes taken out of his wage before it gets to him, and the company pays a share for Social Security and Medicare on top. On your own account, nobody does either of these. You pay both halves yourself, at 15.3 percent, and income tax comes on top of that. And you mostly have to pay it in advance, four times a year, or there’ll be a penalty. So each time that money comes in, put a part of it into a second account at once, and act as if it weren’t there.</p>
<p>And then there’s nobody who pays for your vacation, your flu, your health insurance and the week between two jobs. So the rate for the hour has to be a lot higher than what an employee gets for one. Not because you’re greedy. Because there’s more in it.</p>
<p>And one doesn’t simply get to choose what it’s called. The tax office looks at how it really is: who decides how and when you work, who carries the cost, and how long it goes on. If somebody tells you when to come, what to do and how, and puts you on his team for two years, and it says 1099, then something’s not right, and mostly at your expense. Ask somebody who knows about it. And this here is only what you need in order to ask the right questions.</p>

<h3>18. Five friendly sentences</h3>
<p>They’ve called. They want you! And they’ve said a number. Your heart’s racing, and you’d like to say, “Yes! When?” Don’t say that. Say, “Thank you, I’m really glad. Could you send me that in writing? I’ll look at it, and get back to you by Thursday.” That’s all for today.</p>
<p>Because now, for the first time, things have turned around. They’ve spent weeks on you. They’ve turned others down. They don’t want to start all over. And it’s the only moment in the whole year in which five sentences are worth several thousand dollars, year after year.</p>
<p>And what do you write? That you’re glad, and about what in particular. What you’d like to have, as <i>one</i> number. <i>Why</i>: something that they’ve said themselves, and that you bring along. A question, “Is there room for that?” And by when you’ll decide. And then you wait. And don’t add anything if it’s quiet for two days!</p>
<p>Can it go wrong? People who’ve accompanied many such talks say that an offer is hardly ever withdrawn because somebody asked politely. They’ve mostly seen good years, and large companies. So there’s a small remaining risk, and it’s smaller if you stay friendly and have a reason. If somebody does withdraw it because of a friendly question, you’ve learned something about him in time.</p>
<p>And if he says, “There’s nothing more I can do on the base”? That’s often even true. Then ask about something that comes out of a different pocket: something at the beginning, more shares, a week more of vacation, two days at home, a talk about it in six months, with a date, in writing. And if it says “by tomorrow noon”? Say that you need until Friday for a decision like that. Most of them can do it.</p>
<p>And your strongest card isn’t a clever sentence. It’s having somewhere else to go. So never stop looking before you’ve signed. And only say what’s true. An invented offer is a lie that can come out with a single phone call, and then you’ve lost both. And when you say, “If you can do 160, I’ll sign today,” then you sign today.</p>

<h3>19. No</h3>
<p>“We’ve decided to move forward with other candidates.” It comes, and mostly more often than the other thing. Most applications never get an answer at all, a few turn into a talk, and with luck one of those turns into an offer. It’s like that for nearly everybody. It only doesn’t feel like it, because nobody tells about it.</p>
<p>And what does a no say about you? Less than you’d think. Perhaps they’d already had somebody. Perhaps the position was cut. Perhaps he was tired. With one single no you can’t learn anything, and with two you can’t, either. You’ve calculated that.</p>
<p>So keep a list. Company, date, which station, what was asked, what went well, what didn’t. Write it down in the first hour afterwards, in the car if you have to, because tomorrow you’ll only remember what you’re ashamed of. And after six of them you’ll look at it. Is there a pattern? <i>Then</i> you change something, and only that.</p>
<p>And answer them, even if it hurts. “Thank you for your time. I learned something. If something else comes up, I’d be glad to hear from you.” It happens that the first one on the list cancels after three days. And then they look at who was nice.</p>
<p>And don’t do it all alone. Tell somebody. Go for a walk. One day a week without it. You’re not a list, and you’re not a no, either.</p>

<h3>20. Four weeks</h3>
<p>There’s a talk in four weeks. What do you do? Not everything. And not five hundred problems.</p>
${tab(['Week', 'Code, an hour a day', 'And besides'], [
 ['1', 'one problem from each kind that you’ve had here, without looking', 'write the eight cards; the 90 seconds about yourself'],
 ['2', 'only the two kinds at which you failed', 'the project on three floors; somebody asks you “why?” five times'],
 ['3', 'three problems out loud, with somebody, 25 minutes each', 'two designs from the casebook, with a clock; read about the company, and use what they make'],
 ['4', 'only what you can already do, to be calm', 'one complete run, with everything; your questions; the three numbers; sleep']])}
<p>The most important thing in there is “with somebody”. Alone in your room you can do it. Then somebody’s watching, and you can’t find the semicolon. That goes away, but only if you do it. So look for somebody: a friend, somebody from a course, a site where strangers practice with each other. And record yourself. Listening to it is awful. Do it anyway, just once. You’ll hear within two minutes what nobody would have told you.</p>
<p>And on the day before, you don’t study. You lay out what you need, try the camera and the microphone, and look up where it is. And eat something. That’s not a joke.</p>
<p>And then you go in there, and there’s a tired person with a form. Be kind to him. And show him how you think.</p>

<h3>21. Saying it out loud</h3>
<p>Here are four that come up nearly everywhere. This time it’s not about the technical part at all. Say your own answer first, out loud, and only then look.</p>
${ask('Why do you want to work here?', 'One thing that I can only know if I’ve looked: what they build, a text by one of their engineers, something I noticed while using it. Then what I bring for that, with an example. Then what I’d like to learn there. Three sentences. It doesn’t have to be the greatest company in the world, and I don’t claim that it is.', 'And why are you leaving your current one? (Nothing bad about anybody. What you’re going toward, and not what you’re running from.)')}
${ask('You don’t have a degree, or you have a gap. Why should we take you?', 'Short and calm. What I did instead, in one sentence. Then what I can show that’s proof of the same thing: something that’s running, with users and a number, and that I can explain down to the basement. And if there’s something that I’m still missing, I name it, and how I’m working on it. And then I stop talking. It isn’t a defense.', 'What’s missing for you to be a senior?')}
${ask('Where do you still have weaknesses?', 'A real one that has to do with the work and isn’t exactly the core of this position. How I noticed it, for instance because somebody told me. What I do about it that one can see. And how it is today. For example, that I used to start building too early, and that I now write a page first and have somebody read it.', 'When did that last go wrong?')}
${ask('What are your salary expectations?', 'I ask for the range first, if it isn’t in the posting. If I have to name something, I refer to a source, the range or what’s paid for it in this city, and say where in it I see myself and why. I don’t tell what I used to earn. And I add that I look at the whole package, and that I’m sure we’ll find something if it’s a fit otherwise.', 'That’s above our budget. And now?')}`,
project: { name: 'thirdchair', goal: 'Everything that you need for an interview, done once properly, and tried out on real people.', stages: [
 ['l3', 'one page', '<p>Take a real posting that you’d like to have. Write the page for it, and a second one for a different kind of position, from the same truth.</p>', ['There’s something behind each line that I could talk about for five minutes.', 'Somebody looked at it for ten seconds and could say afterwards what I can do.']],
 ['O8-6', 'eight cards', '<p>Make eight of the three. And lay the values of a company next to them that you like.</p>', ['There’s one card for each value, or I know that there isn’t one.', 'Two of them are about a mistake or a disagreement.']],
 ['O8-5', 'four times for real', '<p>Four practice interviews with people, and record them: twice code, once stories, once a design. And you sit on the other side for somebody else at least once.</p>', ['I’ve filled in the form for myself each time, and compared it with his.', 'In the fourth one, I was never silent for more than thirty seconds.']],
 ['l20', 'and out with it', '<p>Apply for ten positions, and keep the list. After every conversation, write in it within an hour.</p>', ['I know at which station it ends for me, and what I’m practicing because of it.', 'I’ve asked back about money once, and survived it.']]] },
tasks: {
'O8-1': { title: 'With the clock running', task: 'This is an interview. Set a timer to 25 minutes, and talk out loud the whole time, even if nobody’s there. Record it.</p><p>“Here are the calendars of several people. When could they all meet?” Two people, one’s busy from 9 to 10 and from 12 to 1, and the other one from 9:30 to 11. Then from 11 to 12 would work, and from 1 on.',
  hints: ['Ask first. What about the edges, and can they overlap? Then look at whether it’s in the description.', 'Does it matter whose appointment it is?', 'If they’re all sorted by when they begin, you can go through once, and only need to remember one single thing.', 'What’s “busy until”? And what about the time after the last one?'],
  done: ['All checks pass.', 'I’ve listened to my recording, and written down where I was silent.', 'I checked it with an example before I pressed the button.'] },
'O8-2': { title: 'Which stories?', task: 'You have a dozen stories, and the company has a list. Which ones do you prepare so that you’ve got something for everything, and as little as possible to remember?</p><p>The largest story isn’t always part of it. If “big” shows four things, and two smaller ones together show all six, then it’s the two smaller ones.',
  hints: ['With 14 stories there are 16,384 choices. Try all of them.', 'If you go through all the choices of one size in the order of their positions, the first good one is the right one.', 'Or compare two choices as lists of positions, place by place.'],
  done: ['All checks pass.', 'I’ve run it with my own cards and the list of a real company.'] },
'O8-3': { title: 'Two offers', task: 'Two letters are lying on the table, with lots of numbers in them. Turn them into something that one can compare.</p><p>48,000 in shares, over 48 months, with a cliff of twelve. After eleven months there’s nothing, after twelve 12,000, and after thirteen 13,000.',
  hints: ['Write <code>leave</code> first. Then what comes in the shares of one year is simply what’s yours at its end minus what was yours at its beginning.', 'A packet that begins in month 12 has only been running for five months after month 17.', 'Use <code>?? 0</code> for what’s not in the offer.'],
  done: ['All checks pass.', 'I’ve put in two real postings, and found out which one is better per hour.'] },
'O8-4': { title: 'Counted up', task: 'Chances, shares and taxes. The numbers for taxes are from the US, for the year 2026, and simplified.', done: ['All are right, or I know why not.'] },
'O8-5': { title: 'The other side', task: 'Once you’ve filled in such a form yourself, you’ll never again sit in front of one in the same way.',
  hints: ['Write down only what you could’ve seen on a video.', 'What would you have needed from him in order to write “yes” without hesitating?'],
  done: ['I wrote it before I looked at the list.', 'I’ve picked one of the three sentences for myself.'] },
'O8-6': { title: 'Three true stories', task: 'Write them down, tell them, listen to yourself. It’ll take an evening, and it’s the best evening of this whole book.',
  hints: ['Look through old mails, messages and commits. You’ve forgotten more than you think.', 'If nothing occurs to you for the action, tell it to somebody and let him keep asking, “And what did you do then?”'],
  done: ['I’ve told all three to a person, and he’s asked something about each of them.'] } },
viva: 'Do the whole thing once, with somebody opposite you, for forty-five minutes: ninety seconds about yourself, your best project down to the basement, a mistake, a small problem with code, your questions, and then he makes you an offer that’s too low. And afterwards you both fill in the form.' });
}
