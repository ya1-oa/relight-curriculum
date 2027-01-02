// On the job, O7: what do they really need? (CP-0068). Written from sources read to the last line: GOV.UK Service Manual, Learning about users and their needs, Using in-depth interviews, Writing user stories;
// Singer, Shape Up, chapters 3 and 6; Ubl, Design docs at Google; Nygard, Documenting architecture decisions; Microsoft, Maintain an architecture decision record; Google SRE Book, Postmortem culture;
// Google, Technical writing one, Audience; Orosz, What are Forward Deployed Engineers; Cagan, Forward Deployed Engineers; Graham, Do things that don't scale.
{
const { run, runjs, more, a, ask, box, c, tab } = window.BOOKKIT, ref = window.NEWREF;
ref('govneeds', 'GOV.UK Service Manual, Learning about users and their needs', 'https://www.gov.uk/service-manual/user-research/start-by-learning-user-needs', 'Guide', 'In full, and then the page on in-depth interviews. Together ten minutes.');
ref('shapeup', 'Singer, Shape Up, chapters 3 and 6', 'https://basecamp.com/shapeup/1.2-chapter-03', 'Book', 'Chapter 3, Set Boundaries, and chapter 6, Write the Pitch.');
ref('designdocs', 'Ubl, Design docs at Google', 'https://www.industrialempathy.com/posts/design-docs-at-google/', 'Article', 'In full, without the comments.');
ref('adrs', 'Nygard, Documenting architecture decisions', 'https://cognitect.com/blog/2011/11/15/documenting-architecture-decisions', 'Article', 'In full. It’s written in the form that it describes.');
ref('fde', 'Orosz, What are Forward Deployed Engineers, and why are they so in demand?', 'https://newsletter.pragmaticengineer.com/p/forward-deployed-engineers', 'Article', 'In full, if you’re thinking about such a position.');
ref('postmortems', 'Google SRE Book, Postmortem culture', 'https://sre.google/sre-book/postmortem-culture/', 'Book', 'In full.');

AW('O7', {
words: [
 ['Discovery, user research', 2, 'Finding out what’s going on before you build something.'],
 ['User need, user story, acceptance criteria', 4, 'Who needs what and why, and how one sees that it’s done.'],
 ['Scope, out of scope, appetite', 6, 'What belongs to it, what doesn’t, and how much time it’s worth.'],
 ['Design doc, RFC', 8, 'A few pages about how you’d build it, before you do.'],
 ['ADR, architecture decision record', 9, 'One page for one decision, with its reasons.'],
 ['Estimate, P80', 10, 'A number of hours that’s enough in eight cases out of ten.'],
 ['Statement of work, milestone, fixed price, time and materials', 11, 'What’s been agreed on, in which pieces, and how it’s paid.'],
 ['Change request, scope creep', 12, 'One more little thing, in writing. And what happens without that.'],
 ['Stakeholder, status update, escalation', 13, 'Everybody who’s affected, what you tell them, and when you go one floor up.'],
 ['Pilot, proof of concept, validation', 15, 'Small and real, before it gets large.'],
 ['Blameless postmortem, action item', 16, 'What happened, why, and what will be different.'],
 ['Forward deployed engineer, solutions engineer, solutions architect', 18, 'Programmers who work at the customer’s, in three flavors.']],
real: `<p>This is an offer, one page. The customer reads it standing up, in the hallway.</p>
${c(`Online booking for Reyes Auto Repair
Offer of January 9, valid until January 30

What's going wrong
  Two people write appointments into the same
  paper book. In December, 11 customers came
  for a slot that was taken. Maria spends
  about 90 minutes a day on the phone.
What we want to reach
  By March 31: no double bookings, and at
  least half of the appointments are made
  without a phone call.
What you get
  1  A calendar that both counters see.
  2  A page where customers book a free slot.
  3  A reminder by text, the day before.
What's not in it
  Payments. Parts inventory. A phone app.
  The old book isn't typed in.
What I need from you
  Maria, two hours a week. The price list by
  January 20. One person who decides.
Price and dates
  $7,800, fixed, in three parts:
  $2,600  calendar in use          Feb 6
  $2,600  booking page in use      Feb 27
  $2,600  reminders, two weeks ok  Mar 20
  A part is done when its list is checked off
  together with Maria (page 2).
  Anything else: I write down what it costs,
  you say yes or no, then I do it.
  After that: $95 a month for hosting, and a
  reply within one working day.`)}
<p>And this is how a decision’s written down, in the repository, as <code>doc/adr/0007-no-own-login.md</code>:</p>
${c(`# 7. Customers book without an account

Status: accepted, January 16, 2027

Context. People book two times a year. Maria
says that they forget passwords and then call.
A wrong booking costs us a phone call.

Decision. We will let people book with a phone
number and a code by text. No password.

Consequences. Texts cost about $9 a month.
Somebody who changes his number can't see his
old bookings. If we ever store invoices here,
this has to be decided again.`)}
<p>And an update on Friday, three lines. “<b>Green.</b> The calendar’s been in use at both counters since Wednesday, no double bookings so far. <b>At risk:</b> I still don’t have the price list; if it comes after Tuesday, the booking page moves by a week. <b>I need from you:</b> the list, and a yes or no to the note about Saturdays.”</p>`,
ticket: { title: '“That’s not what I ordered”', from: 'From the owner of a moving company, Thursday', text: '“You’ve shown us the app for the drivers today. It looks nice, but that’s not what we need at all. Our drivers don’t want to type. We’ve paid 9,000 dollars by now. I don’t know if we should go on.” You’ve built exactly what’s in the contract. He’s signed it.',
 done: ['You know what happens in the truck, and haven’t just been told about it.', 'He’s got a proposal from you with two ways, each with a price, a date and what’s left out.', 'You’ve agreed on who’ll look at it from now on, and how often.'],
 answer: `<p><b>Don’t pull out the contract.</b> You’re right, and that won’t help you. He’s paid 9,000 dollars and has nothing that his people use. If you win this argument, you’ll lose the customer and get a bad reputation along with it.</p><p><b>Today, by phone.</b> “That’s not good, and I’m glad you’re telling me now. I’d like to ride along with one of your drivers for a day, tomorrow or Monday. After that I’ll tell you what it takes, and until then I won’t build anything.”</p><p><b>And then you ride along.</b> You see that he’s got gloves on and a sofa in his hands. That the form wants eleven fields, and nine of them are already known in the office. And that what he really needs is to take a picture of the scratch <i>before</i> he loads it, since that’s what they argue about with customers every week.</p><p><b>So two ways.</b> “A: The driver only takes pictures and taps on ‘loaded’ and ‘delivered’. The office fills in the rest beforehand. Two weeks, and I’ll use what’s there. B: We leave it as it is, and the office uses it. Three days.” Say with each of them what it costs, and who pays for it. If you never talked to a driver, part of it is on you, so take on a part. And say that openly.</p><p><b>And what was the real mistake?</b> He told you what he wanted, and you wrote it down. Nobody asked those who’d have to use it. And he saw it for the first time after six weeks. So from now on a driver looks at it every Friday, for ten minutes, on his own phone. Write that into every contract from now on, as something that you need from them.</p>` }
});

window.NEWMOD('O7', {
 level: 'L16', title: 'What do they really need?', track: 'On the job', reads: ['govneeds', 'shapeup', 'designdocs', 'adrs', 'fde', 'postmortems'],
 gate: ['All checks in the page pass.', 'I’ve listened to three people about something that bothers them at work, and didn’t offer any of them a solution.'],
 viva: { q: '', points: ['The last time it happened, and not what they’d like in general', 'Go there and watch', 'What it costs today gives the price, the size and the goal', 'Fixed time, and the contents are cut to fit', 'What’s not in it is written down', 'The design in a few pages, with what you decided against', 'Hours as a range, with the chance', 'A change costs something, and it’s said before the work', 'Bad news early, with a proposal', 'In use, small and early; then the next piece', 'After a failure: how could it happen, and what will be different'] },
 ex: {
  'O7-1': { code: { contract: `<code>fit(items, hours)</code> → what goes in, if you’ve only got so many hours. Each item is <code>{name, hours, value, must, needs}</code>; <code>needs</code> is a list of names of other items without which this one is no use, or is missing. There are at most 16. Choose so that all those with <code>must</code> are in it, and everything that a chosen one needs (also what those need in turn), and the hours don’t go over the limit. Of all such choices, take the one with the largest sum of <code>value</code>; if there are several, the one with fewer hours. Return <code>{chosen, hours, value, cut}</code>, with the names in <code>chosen</code> and <code>cut</code> in the original order. If even the musts with what they need don’t fit: <code>{chosen: null, needed}</code>, where <code>needed</code> is how many hours those would take.`,
   stub: `function fit(items, hours) {\n  const chosen = []; let used = 0, value = 0;\n  const sorted = [...items].sort((a, b) => b.value - a.value);\n  for (const i of sorted)\n    if (used + i.hours <= hours) {\n      chosen.push(i.name); used += i.hours; value += i.value;\n    }\n  return { chosen, hours: used, value, cut: [] };\n}\n`,
   tests: [
    ['The best isn’t the largest', () => { const r = fit([{ name: 'big', hours: 10, value: 10 }, { name: 'a', hours: 6, value: 7 }, { name: 'b', hours: 5, value: 6 }], 11); return r.chosen.join() === 'a,b' && r.value === 13 && r.hours === 11 && r.cut.join() === 'big' }],
    ['What has to be, and what it needs', () => { const I = [{ name: 'report', hours: 3, value: 9, needs: ['data'] }, { name: 'login', hours: 4, value: 0, must: true, needs: ['users'] }, { name: 'users', hours: 2, value: 1 }, { name: 'data', hours: 5, value: 1 }, { name: 'logo', hours: 1, value: 2 }]; const r = fit(I, 14), s = fit(I, 10); return r.chosen.join() === 'report,login,users,data' && r.value === 11 && r.hours === 14 && s.chosen.join() === 'login,users,logo' && s.value === 3 && s.cut.join() === 'report,data' }],
    ['It can’t be done', () => { const r = fit([{ name: 'a', hours: 5, value: 1, must: true, needs: ['b'] }, { name: 'b', hours: 5, value: 1, needs: ['c'] }, { name: 'c', hours: 5, value: 1 }, { name: 'd', hours: 1, value: 50 }], 14); return r.chosen === null && r.needed === 15 }],
    ['The same value with less work, and two that need each other', () => { const r = fit([{ name: 'x', hours: 8, value: 5 }, { name: 'y', hours: 3, value: 5 }], 8), s = fit([{ name: 'p', hours: 2, value: 3, needs: ['q'] }, { name: 'q', hours: 2, value: 3, needs: ['p'] }], 3), t = fit([], 5); return r.chosen.join() === 'y' && s.chosen.length === 0 && s.cut.join() === 'p,q' && t.value === 0 && Array.isArray(t.chosen) }]] } },
  'O7-2': { code: { contract: `<code>forecast(tasks, {runs, random})</code> → <code>{sum, p50, p80, p95, late}</code>. Each task is <code>{low, likely, high}</code> in hours. Play the project <code>runs</code> times: for each task, in order, draw a duration, and add them up. Draw with <code>u = random()</code> from a triangle: with <code>w = high − low</code> and <code>f = (likely − low) / w</code>, it’s <code>low + √(u · w · (likely − low))</code> if <code>u &lt; f</code>, and otherwise <code>high − √((1 − u) · w · (high − likely))</code>. If <code>low</code> and <code>high</code> are the same, the duration’s certain, and <code>random</code> isn’t called. Sort the results. <code>p80</code> is the smallest one of them that at least 80 percent are not above; the same for the others. <code>sum</code> is the sum of all <code>likely</code>, and <code>late</code> the share of the runs that took longer than that. <code>finish(start, hours, {perDay, off})</code> → the date, as <code>'2027-03-05'</code>, on which it’s done: you work <code>perDay</code> hours from Monday to Friday, except on the dates in <code>off</code>. <code>start</code> is the first day on which you may work. There’s at least one hour.`,
   stub: `function forecast(tasks, { runs, random }) {\n  const sum = tasks.reduce((a, t) => a + t.likely, 0);\n  return { sum, p50: sum, p80: sum * 1.2, p95: sum * 1.5, late: 0 };\n}\nfunction finish(start, hours, { perDay, off }) {\n  const d = new Date(start);\n  d.setDate(d.getDate() + hours / perDay);\n  return d.toISOString().slice(0, 10);\n}\n`,
   tests: [
    ['One after the other, by hand', () => { const us = [0, .25, .5, 1]; let i = 0; const r = forecast([{ low: 0, likely: 5, high: 10 }], { runs: 4, random: () => us[i++] }); return i === 4 && Math.abs(r.p50 - Math.sqrt(12.5)) < 1e-9 && r.p80 === 10 && r.p95 === 10 && r.sum === 5 && r.late === .25 }],
    ['Two tasks, and one that’s certain', () => { const us = [.5, 0, 0, 1]; let i = 0; const r = forecast([{ low: 2, likely: 2, high: 2 }, { low: 0, likely: 4, high: 8 }, { low: 1, likely: 1, high: 5 }], { runs: 2, random: () => us[i++] }); return i === 4 && Math.abs(r.p50 - 7) < 1e-9 && Math.abs(r.p95 - 7) < 1e-9 && r.late === 0 }],
    ['Eight times “probably four hours”', () => { let s = 7; const rnd = () => (s = (s * 48271) % 2147483647) / 2147483647; const r = forecast(Array.from({ length: 8 }, () => ({ low: 2, likely: 4, high: 14 })), { runs: 20000, random: rnd }); return r.sum === 32 && r.late > .99 && Math.abs(r.p50 - 53) < 1 && Math.abs(r.p80 - 59.7) < 1 && r.p95 > r.p80 }],
    ['When’s it done?', () => { const o = { perDay: 4, off: ['2027-01-18', '2027-01-20'] }; return finish('2027-01-15', 4, o) === '2027-01-15' && finish('2027-01-15', 5, o) === '2027-01-19' && finish('2027-01-16', 9, o) === '2027-01-22' && finish('2027-02-26', 8, { perDay: 8, off: [] }) === '2027-02-26' && finish('2027-02-26', 8.5, { perDay: 8, off: [] }) === '2027-03-01' && finish('2027-12-31', 16, { perDay: 8, off: [] }) === '2028-01-03' }]] } },
  'O7-3': { code: { contract: `<code>makeDeal(parts)</code> → <code>{ask, answer, deliver, check, pay, state}</code>, the account of a project with a fixed price. <code>parts</code> is a list of <code>{name, cents, list}</code>, and <code>list</code> holds the points that are checked together with the customer. <code>ask(id, what, cents)</code>: he’d like something else, and you’ve told him what it costs. <code>answer(id, yes)</code>: he says yes or no, once. With a yes it becomes a part of its own, with the name <code>id</code>, and with <code>what</code> as the only point on its list. <code>deliver(name)</code>: this part can be looked at. <code>check(name, point, ok)</code>: you’ve looked at this point together; with <code>false</code> it’s open (again). A part is accepted as soon as it’s been delivered and all of its points are all right, and then it stays accepted. <code>pay(cents)</code>: money’s come in. Throw an error with a sentence in it if somebody does something that isn’t possible: an unknown name, point or <code>id</code>, an <code>id</code> or name that already exists, a second answer, delivering something that he hasn’t said yes to, checking something that hasn’t been delivered or has already been accepted, an amount that isn’t a whole number of at least 0. And then nothing’s changed. <code>state()</code> → <code>{worth, earned, paid, due, open, waiting}</code>: the sum of all parts; of the accepted ones; what’s been paid; what he still owes you now (earned minus paid; if he’s paid in advance, that’s negative); the names of the parts that aren’t accepted; the <code>id</code>s without an answer. Both in the order in which they came.`,
   stub: `function makeDeal(parts) {\n  let worth = parts.reduce((a, p) => a + p.cents, 0), paid = 0;\n  return {\n    ask(id, what, cents) { worth += cents; },\n    answer(id, yes) {},\n    deliver(name) {},\n    check(name, point, ok) {},\n    pay(cents) { paid += cents; },\n    state() {\n      return { worth, earned: worth, paid, due: worth - paid, open: [], waiting: [] };\n    }\n  };\n}\n`,
   tests: [
    ['Delivered, looked at, paid', () => { const d = makeDeal([{ name: 'cal', cents: 1000, list: ['both see it', 'no doubles'] }, { name: 'page', cents: 500, list: ['works'] }]); const s0 = d.state(); d.deliver('cal'); d.check('cal', 'both see it', true); const s1 = d.state(); d.check('cal', 'no doubles', false); d.check('cal', 'no doubles', true); const s2 = d.state(); d.pay(1200); const s3 = d.state(); return s0.worth === 1500 && s0.earned === 0 && s0.open.join() === 'cal,page' && s1.earned === 0 && s2.earned === 1000 && s2.due === 1000 && s2.open.join() === 'page' && s3.due === -200 && s3.paid === 1200 }],
    ['One more little thing', () => { const d = makeDeal([{ name: 'a', cents: 100, list: ['x'] }]); d.ask('sat', 'also on Saturdays', 40); d.ask('app', 'an app', 9000); const s1 = d.state(); d.answer('app', false); d.answer('sat', true); const s2 = d.state(); d.deliver('sat'); d.check('sat', 'also on Saturdays', true); const s3 = d.state(); return s1.worth === 100 && s1.waiting.join() === 'sat,app' && s2.worth === 140 && s2.waiting.length === 0 && s2.open.join() === 'a,sat' && s3.earned === 40 && s3.open.join() === 'a' }],
    ['No', () => { const d = makeDeal([{ name: 'a', cents: 100, list: ['x', 'y'] }]); const no = f => { try { f(); return false } catch (e) { return e instanceof Error && e.message.length > 5 } }; d.ask('c', 'z', 10); const r = [no(() => d.deliver('c')), no(() => d.deliver('b')), no(() => d.check('a', 'x', true)), no(() => d.ask('a', 'q', 1)), no(() => d.ask('c', 'q', 1)), no(() => d.answer('zz', true)), no(() => d.pay(1.5)), no(() => d.pay(-5)), no(() => d.ask('n', 'n', NaN))]; d.answer('c', false); r.push(no(() => d.answer('c', true)), no(() => d.deliver('c')), no(() => d.ask('c', 'again', 1))); d.deliver('a'); r.push(no(() => d.check('a', 'w', true))); d.check('a', 'x', true); d.check('a', 'y', true); r.push(no(() => d.check('a', 'x', false))); const s = d.state(); return r.every(Boolean) && s.worth === 100 && s.earned === 100 && s.paid === 0 && s.waiting.length === 0 }],
    ['It isn’t yours to change', () => { const P = [{ name: 'a', cents: 100, list: ['x'] }], d = makeDeal(P); P[0].cents = 5; P[0].list.push('y'); d.deliver('a'); const b = d.state().earned; d.check('a', 'x', true); const s = d.state(); s.open.push('q'); return b === 0 && d.state().earned === 100 && d.state().open.length === 0 }]] } },
  'O7-4': { pset: { items: [
    { q: 'Six people each lose 40 minutes a day looking for papers, on 220 days a year. An hour costs the company 38 dollars. How many dollars is that a year?', ans: 33440, tol: 1, sol: '6 × 2/3 × 220 × 38. Now you know what you’re talking about when you talk about the price.' },
    { q: 'Your program saves all of it and costs 18,000 dollars once and 3,000 a year to run. After how many months has it paid for itself?', ans: 7.1, tol: 0.1, sol: '18,000 / ((33,440 − 3,000) / 12). And if it saves only half? Then it’s about 16 months. Work that out as well.' },
    { q: 'Three pieces of work, each of them on time with 80 percent, and all three are needed. How likely is it that the whole is on time, in percent?', ans: 51.2, tol: 0.1, sol: '0.8³.' },
    { q: 'You work by yourself. You’d like to have 90,000 dollars a year before taxes, and have 12,000 of expenses. 46 weeks, and of each week 22 hours that you can bill. What does an hour have to cost?', ans: 100.8, tol: 0.2, sol: '102,000 / (46 × 22). The other 18 hours are offers, mails, accounting and learning.' },
    { q: 'You offer a fixed price, 40 hours at 110 dollars. Then you give him two “little things” for free, 6 and 9 hours. What did you really earn per hour?', ans: 80, tol: 0, sol: '4,400 / 55.' },
    { q: 'One in three customers has a certain problem. You talk to five. How likely is it, in percent, that none of them mentions it?', ans: 13.2, tol: 0.1, sol: '(2/3)⁵. So five conversations show you most of what’s common, and you still won’t know what’s rare.' }] } },
  'O7-5': { rubric: { given: `<p>A conversation, from the notes. She runs a small catering kitchen with nine employees.</p><p class="quote">“I need an app for orders, for iPhone and Android. Like the big ones have.” · <i>When did you last lose an order?</i> · “Last Friday. Forty lunches for a law firm. She’d changed it to fifty-five by text, to my private number, and I was driving.” · <i>And then?</i> · “We made fifteen more in a hurry and lost money on it. About three hundred dollars.” · <i>How often does something like that happen?</i> · “Every week, something. Changes come by text, by mail, by phone. The order’s on a board in the kitchen. If I’m not there, nobody wipes anything off.” · <i>Who orders?</i> · “Maybe thirty offices. The same ones each week.” · <i>How do the others find out?</i> · “They call me.” · <i>What have you tried?</i> · “A shared calendar. Nobody looks at it, they’ve got wet hands.” · <i>What can you spend?</i> · “My cousin says an app costs fifty thousand. I’ve got maybe six.”</p>`, prompt: 'Write her an offer on one page. Afterwards, write three lines underneath, only for yourself: what you still don’t know, and how you’ll find it out before you begin.', points: [
    'Her last Friday is in there, in her words, with the 300 dollars', 'The problem is that changes don’t reach the kitchen, and not that there’s no app', 'A goal that one can count, for instance no change gets lost in four weeks', 'No app for two phones, and a sentence on why not', 'Something that works with wet hands: a large screen on the wall, or a printer', 'One place where changes arrive, whether by text, mail or phone, and the customer gets an answer that it’s arrived', 'It fits into about 6,000 dollars, in two or three parts, and the first is in use after two or three weeks', 'What isn’t in it: payments, menus, new customers', 'What’s needed from her: two or three of the thirty offices who’ll try it, and somebody from the kitchen', 'How it’s accepted, in points that she can check herself', 'What changes cost, and what it costs each month afterwards', 'Until which date the offer’s valid', 'Open: have you seen the kitchen on a morning? What happens to changes that come too late? How many orders a day?'] } },
  'O7-6': { rubric: { given: `<p>The log of an evening. An online shop, 40 employees.</p>${c(`17:02  T. deploys version 88 (new discounts)
17:10  Orders per minute: 31 -> 29
17:40  Support: 3 customers say "price 0.00"
17:41  Support writes to #shop. No answer.
18:20  Support calls T. at home.
18:25  T. finds: two discounts together can
       go below zero; then it's set to 0.
18:31  T. starts a rollback.
18:33  Rollback fails: 88 had changed a table.
18:55  T. turns discounts off in the config.
18:56  Prices right again.
next day: 212 orders at 0.00, goods worth
       $14,300. 61 already shipped.
known: a tester had seen it on Tuesday, and
       wrote it in the ticket. Ticket was
       closed with the release.`)}`, prompt: 'Write the postmortem, one to two pages: a summary that the boss understands, the effect in numbers, what happened when, how it could happen, what went well, and what will be different, with names and dates. Nobody’s to blame, and nothing’s glossed over.', points: [
    'The first three sentences are enough to understand it', 'Numbers: 17:02 to 18:56, 212 orders, 14,300 dollars, 61 shipped', 'Times are separate: until the first sign (38 minutes), until somebody was working on it (78), until it was over (114)', 'Several causes, and not one: no lower limit for the price, a note that nobody had to read, a change that couldn’t be taken back, a channel in which nobody was on duty, no alarm on the price', 'Names appear only where something has to be done, and nowhere as the cause; “T. wasn’t careful” isn’t in there', 'It asks why the note in the ticket got lost, and doesn’t say that somebody should have read it', 'What went well: support asked twice and called; the switch in the config existed', 'What was luck', 'What will be different is checkable, with one name and one date each, at most five or so', 'At least one of them prevents it, one shortens the time until somebody notices, one the time until it’s over', 'What happens with the 212 customers, and who decides that', 'No “we’ll be more careful”'] } }
 } }, {
why: `In the postings it’s called “customer-facing”, “stakeholder management”, “turns ambiguous requirements into working software”. And for the position of a forward deployed engineer, it’s half the job. What’s meant is this: somebody tells you what he wants, and what he needs is something else, and he doesn’t know that. If you build what he’s said, you’ve worked for two months, and he’s not happy. Everything that you’ve learned so far can be used to build the wrong thing very well. Here you’ll learn to find out what’s really going on, to write on one page what you’ll do and what you won’t, to say how long it takes without lying, and to still be friends at the end. It’s useful if you’re employed, and it’s even more useful if you work for yourself. Nothing here is legal advice, by the way. For contracts with large sums, ask somebody who’s studied it.`,
order: '1 2 3 4 5 6 O7-1 7 8 9 10 O7-2 11 12 O7-3 13 14 15 O7-5 16 O7-6 17 O7-4 18 19 v',
lesson: `
<h3>1. “I need an app”</h3>
<p>Somebody calls. He’s got a shop with four repair bays, and he needs an app. “For the customers. Like the big ones have.” You’ve got twenty ideas at once. You could build that! So you ask, “For iPhone or Android?”</p>
<p>And with that, you’ve lost. You’re talking about the solution now, and you don’t even know yet what hurts. In ten minutes you’ll be at the colors.</p>
<p>He’s already done the work for you, he thinks. He had some trouble, thought about what would help, and has come up with “app”. He’s only telling you the last step. But he knows about brakes. You’re the one who knows about programs. So what you need from him is the trouble, and not the app. Perhaps it’ll turn out to be one in the end. Mostly it’s something smaller, and quite often it’s a thing that he’s already paying for and has never switched on.</p>
<p>So answer, “I’ll gladly help you with that. Tell me first, what happened?” It’s a little disappointing for both of you. And it’s the most expensive sentence you’ll say all week, in a good way.</p>

<h3>2. “When was the last time?”</h3>
<p>“Would you use something like that?” “Oh yes, sure!” And now you know nothing. People are kind. If you ask them about the future, they’ll tell you what you’d like to hear, or what kind of person they’d like to be.</p>
<p>So ask about what’s already happened. “When was the last time that an appointment went wrong? What happened then? Who noticed it? What did you do?” About last Tuesday, nobody can imagine anything. It was last Tuesday. He had two customers standing at the counter for one lift, and one of them was angry, and he gave him twenty dollars off.</p>
<p>And from then on, you only need very small questions. “And then?” “Who was that?” “What do you mean by ‘it doesn’t work’?” “Can you show it to me?” And then be quiet. It’s unpleasant for three seconds, and then comes the thing that he’d have kept to himself.</p>
<p>And what don’t you do? You don’t say, “I could build you something for that.” Not yet. As soon as you do, he’ll stop telling you things and start to judge your idea. And don’t ask, “Don’t you think it’d be better if…” That’s not a question. And write down his words, just as he says them. You’ll need them later. If in your offer it says “when two are standing at one lift”, he’ll know that you’ve understood.</p>

<h3>3. Go and have a look</h3>
<p>He says that they write every appointment into the computer. And that’s what he believes. So go there one morning and sit down in the corner.</p>
<p>At nine, somebody calls. Maria writes it on a yellow note, because the computer’s just showing the invoice. At half past nine, somebody comes in, and the man at the other counter looks in the computer, and there it’s free. The note’s still lying there.</p>
<p>Nobody would have told you that. Not because they’re hiding something. They don’t notice it any more! For them it’s normal. Everything that people have put together for themselves is worth gold to you: the yellow notes, the list beside the monitor, the Excel file that only one person understands. Each of those is a place where the real program’s missing something.</p>
<p>And don’t only talk to the one who’s paying. He isn’t the one who’ll be using it. Talk to Maria. And to the one for whom everything goes wrong, since you’ll learn more from him than from five for whom it works. And how many do you have to ask? After five or so, you’ll hear the same things again. Then stop, and begin.</p>

<h3>4. In one sentence</h3>
<p>You’ve got six pages of notes now. And now write down what’s needed, in one sentence, in such a way that Maria would nod.</p>
<p class="quote">When somebody calls while I’m doing something else, I need to see at once what’s free at both counters, so that I don’t promise a slot twice.</p>
<p>Who, what, and above all <i>why</i>. In many companies it’s written as “As a … I want … so that …”, and called a <b>user story</b>. The form doesn’t matter much. What matters is the last part. If you can’t write the “so that”, then you don’t know why it’s needed, and maybe it isn’t.</p>
<p>And look at what’s <i>not</i> in there. No app, no calendar, no database. “I need an e-mail” is already a solution. “I need to be reminded” is what’s behind it, and for that there are ten ways.</p>
<p>And then there’s the question of when it’s done. Write it underneath, as a little list that somebody else can go through: “It’s done when both counters see a new appointment within five seconds. When you can’t give out a slot twice. When it also works if the internet’s down for ten minutes.” Those are the <b>acceptance criteria</b>. With them you’ll never have to argue about “finished”. And you know what your tests are going to be.</p>

<h3>5. What does it cost him today?</h3>
<p>Eleven double appointments in December. Each of them twenty dollars off, and half an hour of talking, and one of the eleven won’t come back. And Maria’s on the phone for an hour and a half every day, just for appointments.</p>
<p>So work it out, together with him, on a piece of paper. An hour and a half times 250 days, that’s 375 hours. At 30 dollars, that’s 11,250. Then the eleven, and the customers who stay away. Say, 14,000 dollars a year. He’ll be quiet for a moment. He’s never added that up.</p>
<p>That number does three things for you. It tells you <b>whether</b> it’s worth it at all. If 400 dollars had come out, you’d say, “Don’t do it. Take a big calendar for the wall.” He’ll tell that story to other people for years. It tells you what it may <b>cost</b>, and then you no longer have to talk about hours. And it tells you <b>what success is</b>. “No double appointments by the end of March.” One can count that.</p>
<p>And if he doesn’t want to tell you any numbers? Then at least ask, “What happens if we do nothing?” If he says, “Well, it’d go on,” then it isn’t urgent. And then he probably won’t pay for it, either, and it’s good to know that before you’ve written an offer.</p>

<h3>6. What’s it worth to you?</h3>
<p>“How long will it take?” That’s what everybody asks. You think about it, and come up with eleven weeks. And then he’s shocked, and you begin to haggle.</p>
<p>Turn it around once. Ask, “How much time is that worth to you?” Three weeks, he says. So now the question’s a different one: what’s the best thing that we can do in <i>three weeks</i>? And that’s a wonderful question, because it has an answer. In the book “Shape Up” from Basecamp, it’s called <b>appetite</b>. With an estimate, you begin with the design and end up with a number. Here you begin with the number and end up with a design.</p>
<p>They tell a story there. A customer wanted complicated rights, so that not everybody could archive a file. Six weeks. They asked what had happened. Somebody had archived something, without knowing that it’d be gone for all the others as well. So they put a sentence beside the button. One day.</p>
<p>And for that, of course, the contents have to be able to give way. The time’s fixed, the quality’s fixed, and what’s in it isn’t. So sort. Without what is it no use at all? What’s nice? What needs what? And then it goes in until it’s full. If even the things that have to be don’t fit, say so on the first day. Then you’ve only lost one afternoon.</p>

<h3>7. What’s not in it</h3>
<p>You write down what he’ll get. Calendar, booking page, reminders. He reads it, he’s happy, he signs. And in March he says, “And where do they pay?” It never was in there! But he was thinking of it the whole time. And you weren’t.</p>
<p>Nobody was lying. In his head there was a picture, in yours there was a different one, and the paper fit both. So you need a second list, and it’s the more important one: what’s <i>not</i> in it. “No payments. No inventory. No app for the phone. The old book isn’t typed in.”</p>
<p>And what belongs on it? Not “it won’t crash.” Only things that somebody could reasonably have expected. Go through your notes and look for everything that he mentioned in passing. Each of them’s either on the first list or on the second. He’ll read the second one and say, “Wait. But we need payments.” Perfect! Now it’s January, and it costs you a conversation.</p>
<p>And there’s a third list, which nearly everybody forgets. What do you need from <i>him</i>? The price list by the twentieth. Maria, two hours a week. One person who decides. Because if the price list comes in March, it’ll be late, and then you’ll be glad to have written it down.</p>

<h3>8. Paper first</h3>
<p>For Reyes and his four bays, one page is enough. But imagine you’re in a company, there are five of you, and it’ll take three months. Then you write a few pages before you begin, and let others read them. It’s called a <b>design doc</b>, and sometimes RFC.</p>
<p>Why? Because a mistake on paper costs an afternoon. In code it costs a week, and after that it’s in production, and it stays there. And because then the one who knows everything about the old system can say, “You know that the numbers there begin again in January?” She’d never have seen that in your pull request.</p>
<p>What’s in it?</p>
${tab(['Part', 'What it’s about'], [
 ['How it is now', 'just enough so that somebody from another team can follow'],
 ['Goals, and what isn’t one', 'three of each, with numbers'],
 ['How you’d do it', 'a picture of what talks to what, where the data lies, and what one sees from outside'],
 ['What you decided against', 'the two or three other ways, and why not'],
 ['What could go wrong', 'security, private data, load, how you notice it, how you get back'],
 ['What’s still open', 'the questions you’d like to have answered']])}
<p>The fourth part’s the most valuable one. Anybody can write down a solution. That you’ve thought about the others, and what they’d have cost, shows that it’s a decision. If there’s nothing to write there, if it’s clear how it’s done, then you don’t need the paper. Just build it.</p>
<p>And think of who’s reading. He’s got twenty minutes and forty tabs open. The first paragraph has to be enough to know what it’s about. And an abbreviation that only your team uses costs you each reader who’s too polite to ask.</p>

<h3>9. “Why on earth did they do that?”</h3>
<p>You’re new somewhere, and you see that people can book without a password. That’s strange. Is it a mistake? Did somebody forget it? If you don’t know, you’ve only got two possibilities. You leave it, and nobody ever dares to touch it. Or you change it, and then find out why it was like that.</p>
<p>So write it down at the moment when you decide it. One page, one decision. What was the situation, and what was pulling in which direction? What have we decided? And what follows from it, the unpleasant things as well? Put it into the repository beside the code, with a number. It’s called an <b>ADR</b>, and the idea comes from Michael Nygard, in 2011.</p>
<p>And if you see it differently two years later? Then you don’t change the old one. You write a new one, and put a note on the old one that it’s been replaced by number 31. Otherwise somebody will wonder again why it was ever like that.</p>
<p>It takes you twenty minutes. Only do it for things that would be hard to take back, or that everybody asks about, or else you’ll have two hundred of them and nobody reads any. And do it for your own projects. In an interview, somebody asks, “Why did you use SQLite there?” And you’ve got the answer, with the date.</p>

<h3>10. “When will it be done?”</h3>
<p>Eight things have to be done, and for each of them you think, “Probably four hours.” So 32. And you’re honest! If you’d been asked for each one of them, four really was the most likely number.</p>
<p>And it’ll take longer. Almost for certain. Look at a single one. If everything goes smoothly, it takes two. If it’s stubborn, fourteen. It can’t get faster than two, but there’s plenty of room upward. And now there are eight of them, and one or two will be stubborn. You just don’t know which.</p>
${run('Each of the eight takes at least 2, most likely 4, and at most 14 hours. We play it 20,000 times. How often are 32 hours enough?', `
import random
random.seed(1)
runs = sorted(
  sum(random.triangular(2, 14, 4) for _ in range(8))
  for _ in range(20000))
ok = sum(r <= 32 for r in runs)
print('32 hours were enough in', ok, 'of 20000')
for p in [50, 80, 95]:
    at = runs[int(20000 * p / 100) - 1]
    print(f'{p}% of them: within {at:.0f} hours')
`)}
<p>So don’t say one number. Say, “In half of the cases it’ll be done after 53 hours, and in eight out of ten after 60. I’d plan with 60.” That’s an honest sentence, and it’s one that he can plan with. And it’s called <b>P80</b>.</p>
<p>And then there’s what isn’t on your list at all: meetings, a day with the flu, the access that you’re waiting for. You have perhaps four or five good hours a day. And if you’ve done something similar before, look up how long it <i>really</i> took. That’s worth more than any calculation. So write down the times from now on, for everything, for yourself.</p>

<h3>11. What should it cost?</h3>
<p>There are two simple ways. He pays you by the hour. Then he carries the risk: if it takes longer, he pays more. So he’ll look at every hour. Or you agree on a fixed price. Then <i>you</i> carry it, and you have to know very exactly what’s in it. That’s why you’ve written the three lists.</p>
<p>If you don’t know enough yet, don’t give a fixed price for the whole thing. Sell him the first step: “One week, 2,000 dollars. I’ll watch, talk to your people, and at the end you’ll have a plan that you could also give to somebody else.” That’s fair to both of you. And you’ll notice if he pays his bills.</p>
<p>And how high? Look at what it’s worth to him. If it saves him 14,000 dollars a year, then 7,800 is a good deal for him. And what does an hour have to bring you? Not what you’d like to have as a wage, divided by 2,000 hours. You can only bill about half of them, if that. And out of it come taxes, the computer and your vacation.</p>
<p>And then divide it into pieces. Three parts, each of them something that he can <i>use</i>, each with its price, and each is paid when its list has been checked off. So he never owes you more than a third, and you never owe him more than that. And it’s in writing: what, what not, how much, when it’s accepted, what a change costs, and who owns the code in the end. Even with friends. Above all with friends.</p>

<h3>12. “Just one little thing”</h3>
<p>“Could it also do Saturdays? It’s just one little thing.” It’s true, that’s an hour. You’re nice, so you do it. Then it’s a second logo. Then a list for the accountant. It’s always only a little thing! And in March you’ve worked three weeks for nothing, you’re annoyed, and he has no idea. He thinks it was all included. You never said anything.</p>
<p>It’s called scope creep, and it’s not his fault. If you don’t tell him that it costs something, how’s he supposed to know?</p>
<p>So say a sentence, always the same one, and say it in a friendly way, and on the first time. “Sure, we can do that. That’s about three hours, 330 dollars, and the booking page would be two days later. Should I?” And then you wait for a yes, in writing. A text’s enough.</p>
<p>And something strange happens. Half of the little things are suddenly no longer that important. And with the other half, he says yes at once. And you can also say, “That costs nothing, but then the reminder has to go out of it.” That’s often the best answer. Or you give it to him for free, if you like to. But then tell him! “That would’ve been 330 dollars, I’m giving it to you.” Otherwise it isn’t a present. He won’t even notice that he got one.</p>

<h3>13. Friday</h3>
<p>Every Friday, you write him three lines. What can be used now that couldn’t be last week. What’s worrying you. What you need from him. Also if nothing’s happened. <i>Especially</i> then, since otherwise he’ll be thinking about it on the weekend.</p>
<p>And when something goes wrong? Everybody would like to wait. Perhaps you’ll still make it! You work nights, and on Monday at nine, when it should’ve been finished, you call. That’s the worst possible moment. He’s told his people. He’s canceled the old system.</p>
<p>So tell him on the day that you notice. And not only, “It’ll be late.” That’s only half. Say what’s happened, what it means for him, and what you suggest.</p>
<p class="quote">“The texts are blocked until the carrier has checked us, and that takes up to three weeks. So the reminders won’t be ready on the 20th. I’d suggest that we send them by e-mail for now, then you’d have them on time. Or we wait. I’d do the first. What do you think?”</p>
<p>Nobody’s thrilled about that. But he can still do something, and he’ll trust you from now on, because he knows that he’ll hear about it if there’s something. People can live with bad news. What they can’t forgive is that you already knew.</p>

<h3>14. In his house</h3>
<p>Sometimes you don’t work at home but at the customer’s, for days or weeks, in his network, with his data. In some positions that’s what the job is.</p>
<p>It begins with waiting. For an account, for a card for the door, for somebody from security. So ask for all of it before the first day, in one list, with a name next to each item. And look at what’s there. Their rules, their versions, their strange old server. You don’t get to choose. If they have to go through a proxy, then your program has to go through it as well.</p>
<p>And then, you’re a guest. You don’t know why something’s the way it is, and somebody in the room built it. So ask, “How did that come about?” and not, “Who did that?” And find the person who’s had to live with it for years and whom nobody ever asks. She’ll help you more than the whole management, if you take her seriously.</p>
<p>Their data stays there. Don’t take a copy home because it’s easier. Ask for invented data or for some without names, and if you need the real ones, get it in writing that you may. And don’t tell customer B what you saw at customer A’s. He’ll think about what you’re telling others about him.</p>
<p>And don’t only build for him. If you notice that the third customer needs the same thing, tell those who build the product at home. That’s the other half of this job, and it’s the one that gets forgotten in everyday life.</p>

<h3>15. Show it while it’s still ugly</h3>
<p>You’ve got a calendar now, gray boxes, no logo, and it only knows two names. You’d like to polish it for another two weeks. Don’t. Take it along tomorrow, put it in front of Maria, and say, “Somebody’s calling now. Write him in.”</p>
<p>And then you sit on your hands. Don’t explain anything! She looks for the button at the top left. It’s at the bottom right. And you’ve learned something for which you’d otherwise have needed a month. And because it’s ugly, she’ll also tell you. If something looks finished, people are polite and only talk about the color.</p>
<p>And then make it small and <i>real</i>. Not half of everything, but everything for one counter, for one week, with real customers. That’s called a <b>pilot</b>. The paper book stays beside it. And beforehand you write down together what has to happen for you to go on. “One week without a double appointment, and Maria doesn’t want the book back.” If you only think about that afterwards, then everything was somehow a success.</p>
<p>And you can do some things by hand in the beginning. The reminders? Then you send the texts yourself for the first week, from your own phone, twelve a day. You’ll know then what people write back, before you’ve programmed anything.</p>

<h3>16. How could that happen?</h3>
<p>And one day it goes wrong. Everybody’s prices were zero for two hours. It’s fixed, everybody’s tired, and the boss asks, “Who did that?”</p>
<p>It’s the wrong question, and not because it’d be unkind. It’s useless! T. pressed the button, sure. And if you send T. home, the next one will press it. And the one after that won’t tell you that he noticed something, because he’s seen what you get for it. So you’ve lost twice.</p>
<p>Ask instead, “How could it be that somebody who’s good and careful does that, and nothing stops him?” Then things come to light. That a price could go below zero at all. That it had been written in the ticket, and nobody has to read that before a release. That one couldn’t go back. That for forty minutes nobody was responsible for the channel. There’s hardly ever <i>one</i> cause. There are four small ones that happened to line up on that evening.</p>
<p>Write it down, within a few days. What happened, with times. Whom it affected, with numbers. How it could happen. What went well. And what’ll be different from now on: each with a name and a date, and such that one can see whether it’s been done. “Be more careful” isn’t one. “Before each release, the open notes in the ticket are shown, and somebody has to check them off; Ana, by the 12th,” is one. And then others have to read it, or you’ve written it for nothing.</p>

<h3>17. And then you leave</h3>
<p>It’s running. The last invoice has been paid. And in June he calls: the server’s full, and he doesn’t even know where it is.</p>
<p>So the end’s a part of the work, and it’s in the offer. He gets a page on which everything’s written down that somebody would have to know who isn’t you. Where’s it running, and on whose account? (His. From the first day!) Who’s paying for what, and which domain expires when? How do you make a backup, and how do you put it back? You do that once, together, while you’re still there. What do you do if it stops? Whom do you call?</p>
<p>And he gets the code, the accounts and the passwords, in a proper way and not by mail. And then you take yourself out. If you can still get in half a year later, then that’s a hole, and you’re it.</p>
<p>And ask him, three months after that, “So, how many double appointments?” Hardly anybody does this. If it’s zero, you’ve got a sentence for your website that’s true, with a number in it, and he’ll gladly say it. And if it isn’t zero, you’ll learn something. And you’ve got a reason to come back.</p>

<h3>18. The people who get sent</h3>
<p>You’ve seen the title in postings: <b>forward deployed engineer</b>. It comes from Palantir, and by now a lot of companies want them, above all those that sell something with language models. Why? A large company buys such a thing, and then it’s lying there. Somebody has to come, look at what the people are doing all day, connect it to five old systems, and stay until it’s being used.</p>
${tab(['Title', 'What it’s mostly about'], [
 ['Software engineer, product', 'one thing for many customers'],
 ['Forward deployed engineer', 'one customer, and everything that he needs; writes code in his systems'],
 ['Solutions engineer, sales engineer', 'helps before the sale: shows it, answers, builds a trial'],
 ['Solutions architect', 'plans and advises, and writes less of what’s used in the end']])}
<p>The borders are blurred, and each company does it a little differently. So ask in the interview: “How much of the week do I write code? Whose systems is it in? How often do I travel? And does what I build for a customer ever go into the product?” After that you’ll know which of the four it is, no matter what it says above.</p>
<p>What they look for is somebody who can program properly, can talk to people who aren’t programmers, and doesn’t wait until somebody tells him what to do. People who’ve worked for themselves, or have taught, or have run something, often have it easier there. And what can you show? One story from beginning to end: whom did you ask, what was it really about, what did you leave out, what was in use and when, and what did it change for them, in a number. That’s worth more than five repositories.</p>

<h3>19. Saying it out loud</h3>
<p>These questions sound soft, and they’re the ones at which good programmers fail most often. Don’t answer with principles. Answer with a case.</p>
${ask('A customer asks for a feature. What do you do first?', 'I ask what happened the last time he needed it, who was involved and what it cost. If I can, I watch the people who’d use it, because they’ve got workarounds that nobody mentions. Then I write the need in one sentence without a solution in it, and a number that should change. Often a smaller thing is enough, or something they’ve already got. And then I agree with him on how much time it’s worth, and propose the best thing that fits, including what it won’t do.', 'He insists on his feature anyway. And now?')}
${ask('Tell me about a time when a project was going to be late.', 'Here they want a real one. Say what you’d promised and to whom, on which day you noticed, what you said and when, which choices you offered, what was cut, and how it ended. Then what you do differently since. The core is that you told them while they could still do something, and that you came with a proposal. If you only worked nights, that’s not what they’re after.', 'How did you notice? And could you have noticed a week earlier?')}
${ask('How do you estimate?', 'I split it until the pieces are at most a day or two, and for each I give a best, a likely and a bad case. The bad ones have a long tail, so the sum of the likely numbers is almost always too low. I give a range with a probability, and plan with the eighty percent value. What I don’t know, I try out first, for a day. And I compare with how long similar things really took. Then I correct it each week and say so.', 'Your boss says that he needs one number. What do you say?')}
${ask('Walk me through a design decision that you’d make differently today.', 'Situation, the two or three options, what spoke for each, what we chose, and what came of it. Then what I didn’t know or overlooked at the time, and by what I’d notice it earlier today. It’s a good sign if I can also say why it was reasonable then. And it’s written down, so I don’t have to make the past look better than it was.', 'Who was against it at the time, and how did you deal with that?')}`,
project: { name: 'groundwork', goal: 'One real person, one real problem, and something that’s in use after four weeks.', stages: [
 ['l3', 'listening', '<p>Find three people who do work that you don’t know much about: somebody in a shop, in an office, on a site. Thirty minutes each, and look over the shoulder of one of them for a morning.</p>', ['I have pages of notes in their words, and not one idea of mine in them.', 'I know for one of the problems what it costs in a year.']],
 ['O7-1', 'one page', '<p>Write an offer for one of the three. With what’s not in it. Also if you do it for free.</p>', ['He’s read it and crossed something out.', 'It says what he has to do.']],
 ['O7-2', 'in use', '<p>Build the smallest piece that’s really used, within two weeks. Write down your hours from the first minute, and compare them with your forecast.</p>', ['It was used on five days in a row, without me being there.', 'I know by which factor I was wrong.']],
 ['l17', 'the page about it', '<p>Hand it over properly. And then write a page for your portfolio: what was wrong, what you left out, what’s changed. Ask him if you may mention him.</p>', ['There’s a number in it, and he’s confirmed it.', 'Somebody who isn’t a programmer read it and could tell me what it was about.']]] },
tasks: {
'O7-1': { title: 'Three weeks, and not one day more', task: 'The time’s fixed. So what goes in? A program can help you with that, if you tell it what each thing’s worth, how long it takes, and what it needs.</p><p>The report’s worth a lot, but it’s no use without the data. So together they cost eight hours and not three.',
  hints: ['With 16 things there are 65,536 possible choices. You can simply try all of them.', 'Each choice is a number from 0 to 65,535, and each thing is one bit in it. You know that from B1.', 'A choice is allowed if all the musts are in it, and each one’s needs are in it as well.', 'For <code>needed</code>, begin with the musts, and add what they need, until nothing new comes along.'],
  done: ['All checks pass.', 'I’ve put in a project of my own, and what was thrown out surprised me.'] },
'O7-2': { title: 'Eight out of ten', task: 'Turn three numbers for each task into a sentence that you can say to somebody: “In eight out of ten cases, by March 5.”</p><p>Five hours on a Friday, four hours a day, and Monday’s a holiday. Then it’ll be Tuesday.',
  hints: ['For the percent, after sorting, it’s the one at position <code>Math.ceil(p × runs) − 1</code>.', 'For the date, go day by day, and count down the hours only on working days.', 'Calculate with <code>Date.UTC</code> and <code>getUTCDay</code>. Otherwise it’ll be off by a day in some time zones.'],
  done: ['All checks pass.', 'I write down how long things really take, since today.'] },
'O7-3': { title: 'Who owes whom?', task: 'A small account for a project with a fixed price. It knows what’s been agreed on, what’s been looked at together, and what’s only a wish so far.</p><p>He asks for Saturdays. That’s in the list “waiting”, and it isn’t worth a cent as long as he hasn’t said yes.',
  hints: ['Check everything first, and only then change something. Then nothing’s ever half done.', 'Keep the parts in a <code>Map</code> by name, and for each of them a <code>Set</code> with the points that are all right.', 'Copy what’s passed in to you, and what you give out.'],
  done: ['All checks pass.', 'I’d show it to a customer.'] },
'O7-4': { title: 'On the back of an envelope', task: 'The sums that you need in such a conversation, while the other person’s looking at you.', done: ['All are right, or I know why not.', 'I’ve done the one about the hourly rate with my own numbers.'] },
'O7-5': { title: 'An offer for a kitchen', task: 'You’ve listened. Now write her a page that she reads standing up, and then says yes to.',
  hints: ['What was it really about last Friday?', 'What’s the smallest thing with which last Friday wouldn’t have happened?'],
  done: ['I wrote it before I looked at the list.', 'I read it aloud to somebody, and he understood what she gets.'] },
'O7-6': { title: 'The evening on which everything was free', task: 'Turn the log into something from which the next evening turns out differently.',
  hints: ['Work out three times: until it was noticed, until somebody was on it, until it was over.', 'At each point ask, “And why was that possible?” at least twice.'],
  done: ['I searched my text for “should have”, and there’s none left.'] } },
viva: 'Somebody who runs a business wants “something with AI” from you. Tell me how it goes from the first phone call to the day you hand it over: what you ask, what you look at, what’s on the page that he signs, how you deal with changes and with bad news, and how you’ll both know that it was worth it.' });
}
