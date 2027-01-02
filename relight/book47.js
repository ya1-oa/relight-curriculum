// On the job, O1: somebody else's code (CP-0063). Written from sources read to the last line: Google's Engineering Practices (the code review guide, all eleven pages);
// Feathers, Characterization Testing; Fowler, Legacy Seam, Strangler Fig and Branch by Abstraction; Nygard, Documenting Architecture Decisions; the manual page of git bisect.
{
const P = window.RESPLAN, { run, runjs, more, a, ask, box, c, tab } = window.BOOKKIT, ref = window.NEWREF;
P.levels.push(['L16', 'On the job', 'What a position asks for beyond the programs: old code, releases, rights, business numbers, language models in production, customers and the interview.', 'B5 and C2.']);
ref('engprac', 'Google, Engineering Practices: how to do a code review, and the author’s guide', 'https://google.github.io/eng-practices/', 'Guide', 'All of it. It takes about an hour, and you’ll use it every week.');
ref('chartest', 'Feathers, Characterization Testing', 'https://michaelfeathers.silvrback.com/characterization-testing', 'Article', 'In full. It’s four pages by the man who wrote the book about old code.');
ref('seamart', 'Fowler, Legacy Seam', 'https://martinfowler.com/bliki/LegacySeam.html', 'Article', 'In full, with the three ways to do it.');
ref('strangler', 'Fowler, Strangler Fig', 'https://martinfowler.com/bliki/StranglerFigApplication.html', 'Article', 'In full.');
ref('branchabs', 'Fowler, Branch by Abstraction', 'https://martinfowler.com/bliki/BranchByAbstraction.html', 'Article', 'In full, it’s one page.');
ref('nygardadr', 'Nygard, Documenting Architecture Decisions', 'https://cognitect.com/blog/2011/11/15/documenting-architecture-decisions', 'Article', 'In full. The article is itself written in the form that it suggests.');
ref('bisectman', 'Git, the manual page of git bisect', 'https://git-scm.com/docs/git-bisect', 'Documentation', 'The parts on skip and on run.');

// The old function that the whole module is about, as text and as a program.
const OLDBILL = `function bill(o) {
  var t = 0, n = 0, i;
  for (i in o.items) {
    var x = o.items[i];
    if (x.qty == 0) continue;
    var p = x.price * x.qty;
    if (x.qty >= 10) p = p * 0.9;
    if (x.sku.charAt(0) == 'G')
      n = n + p;
    else t = t + p;
  }
  // do not remove!!  R.
  if (o.country == 'US' && t > 200)
    t = t - 15;
  var s = 8;
  if (t + n > 50) s = 0;
  if (o.country != 'US') s = s + 12;
  var tax = 0;
  if (o.state == 'CA') tax = t * 0.095;
  return Math.round((t + n + s + tax)
    * 100) / 100;
}`;
const esc = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
// Changes that somebody could make by mistake: [what is replaced, by what].
const SLIPS = { qty: [['>= 10', '> 10'], ['p * 0.9', 'p'], ['n = n + p', 'n = n + x.price * x.qty'], ['x.qty == 0', 'x.qty <= 0']],
  fifteen: [['t > 200', 't >= 200'], ['&& t > 200', '&& t + n > 200'], ["o.country == 'US' && ", '']],
  ship: [['t + n > 50', 't + n >= 50'], ['t + n > 50', 't > 50'], ['s = s + 12', 's = 12'], ['var s = 8;', 'var s = o.items.length ? 8 : 0;']],
  tax: [['tax = t * 0.095', 'tax = (t + n) * 0.095'], ['tax = t * 0.095', 'tax = (t + s) * 0.095'], ["o.country == 'US' && t > 200)\n    t = t - 15;\n  var s = 8;", "o.country == 'US' && t > 200)\n    t = t - 15;\n  if (o.state == 'CA' && t > 185 && o.country == 'US') t = t + 15 * 0.095;\n  var s = 8;"], ['Math.round', 'Math.floor']] };
const kit = `const OLD_TEXT = ${JSON.stringify(OLDBILL)};\nconst make = t => eval('(' + t + ')');\nconst oldBill = make(OLD_TEXT);\nconst SLIPS = ${JSON.stringify(SLIPS)};
const found = name => { const list = inputs(); return SLIPS[name].every(([from, to]) => { if (!OLD_TEXT.includes(from)) throw new Error('kit'); const wrong = make(OLD_TEXT.replace(from, () => to)); return list.some(o => wrong(structuredClone(o)) !== oldBill(structuredClone(o))) }) };
const orders = (seed, count) => { let s = seed; const r = n => (s = s * 16807 % 2147483647) % n; return Array.from({ length: count }, () => ({ country: r(3) ? 'US' : 'DE', state: r(2) ? 'CA' : 'NV', items: Array.from({ length: r(5) }, () => ({ sku: (r(4) ? 'P' : 'G') + r(90), price: [5, 10, 12.5, 25, 49.99, 50, 100, r(9000) / 100][r(8)], qty: [1, 1, 2, 4, 9, 10, 12, 0, -1][r(9)] })) })) };`;

AW('O1', {
words: [
 ['Onboarding', 1, 'The first days: getting access, getting it to run, and the first small change.'],
 ['Legacy code', 3, 'Old code that makes money and that people are afraid of. Often simply: code without tests.'],
 ['Characterization test, golden master, snapshot test', 4, 'A test that records what comes out today.'],
 ['Test coverage', 5, 'The share of lines that were run by tests. It doesn’t say that anybody looked at the result.'],
 ['Mutation testing', 5, 'A tool breaks your code in many places and counts how often your tests notice.'],
 ['Refactoring', 7, 'A different shape, and the same behavior.'],
 ['Seam, dependency injection', 8, 'A place where something else can be put in, and the habit of handing things in from outside.'],
 ['Stub, fake, mock, spy', 9, 'A fixed answer, a simple working copy, and things that write down how they were called.'],
 ['Regression', 10, 'Something that used to work and doesn’t any more.'],
 ['Strangler fig, incremental migration', 11, 'Replacing a system piece by piece while it’s running.'],
 ['Shadow traffic, parallel run', 11, 'The new one works everything out as well, and only its differences are looked at.'],
 ['ADR', 12, 'One page about one decision, with its reasons and its price.'],
 ['Pull request, merge request, CL', 13, 'A change that’s handed in, at GitHub, at GitLab and at Google.'],
 ['LGTM, approve, request changes', 14, '“Looks good to me”, and the two buttons.'],
 ['Nit', 15, 'A small thing that needn’t be done.'],
 ['Technical debt', 16, 'What was left for later, and makes each further change a little slower.']],
real: `<p>These are the commands for the first week in an old project. The second one is worth a try in any project that you know.</p>
${c(`# who knows this part?
git shortlog -sn --since="1 year ago" \\
  -- src/billing

# which files change most?
git log --since="1 year ago" --format= \\
  --name-only | sort | uniq -c \\
  | sort -rn | head -20

# the history of one function
git log -L :bill:src/cart.js

# when did this text come or go?
git log --oneline -S "freeAbove"`)}
<p>And a script for the hunt. It lies outside the project, so that Git doesn’t exchange it on the way.</p>
${c(`#!/bin/sh
npm ci --silent || exit 125
node -e '
  const { bill } = require("./src/cart");
  const o = { country: "US", state: "NV",
    items: [{sku:"P1", price:50, qty:1}] };
  process.exit(bill(o) === 58 ? 0 : 1)'`)}
${c(`git bisect start HEAD v2.3
git bisect run sh /tmp/try.sh
git bisect reset`)}
<p>In many projects there’s a form for the description, in <code>.github/pull_request_template.md</code>. It asks for about the same everywhere: what, why, how it was tested, how to undo it. Fill it in properly, also the line about undoing it. And open it yourself first, and read it once as if it were from somebody else. You’ll find something nearly every time.</p>
${c(`gh pr create --fill --draft
gh pr diff
gh pr checks --watch
gh pr ready`)}`,
ticket: { title: 'The totals have changed, and nobody did anything', from: 'From accounting, Tuesday, 9:10', text: '“Since some time in December, the invoices to Germany are 8 dollars lower than what the shop shows. About thirty a day. We have to send corrected ones, and we need to know from which date on. The developers say nobody has touched the invoices.”',
 done: ['You can name the change, with its date, and say why nobody thought of it.', 'There’s a test that was red before and is green now.', 'Accounting has a list of the invoices concerned, and a date.'],
 answer: `<p><b>Make it happen first.</b> Take one real order from the list and work it out with both functions, the one in the shop and the one in the invoices. 30 dollars to Germany: 50 in the shop, 42 on the invoice. So now you’ve got an input and the right answer, and it takes a second to try.</p><p><b>Then the date.</b> In November it was right, so there’s a good version. Put your order into a script that ends with 0 or 1, and let <code>git bisect run</code> do it. With 300 changes that’s nine tries.</p><p><b>What it’ll be like.</b> “Nobody has touched the invoices” can be perfectly true. Somebody tidied up a helper that both use, or wrote <code>s = 12</code> where it said <code>s = s + 12</code>, in a change with the title “cleanup”. That’s why it’s worth looking at which files change together.</p><p><b>The fix.</b> First the test with your order, and it’s red. Then the fix, and only that. And then the real cause: there are two places that work out the same price. Suggest that there should be one. But that’s a change of its own, and it doesn’t have to be today.</p><p><b>And accounting.</b> They don’t need to know anything about Git. They need the day on which it was <i>released</i>, which may be later than the day of the change, and the list: all invoices abroad since then where the two sums are different. Work it out by comparing them, and not by date alone. And tell them when it’s fixed, so that they know where the list ends.</p>` }
});

window.NEWMOD('O1', {
 level: 'L16', title: 'Somebody else’s code', track: 'On the job', reads: ['chartest', 'seamart', 'engprac', 'strangler', 'branchabs', 'nygardadr', 'bisectman'],
 gate: ['All checks in the page pass.', 'One change of yours has gone into a project that you didn’t start.'],
 viva: { q: '', points: ['Run it first, then follow one action of a user from the outside in', 'Write down what it does, before you touch it, also where that looks wrong', 'A test that still passes when you break the line doesn’t watch the line', 'Seam: a place where you can put something else in without editing the code there', 'Halve the history to find the change that broke it, and let a script do it', 'Replace a large thing in pieces, with both of them running side by side', 'One change does one thing; cleaning up and changing behavior are two', 'A comment in a review is about the code, says why, and says whether it has to be done'] },
 ex: {
  'O1-1': { code: { setup: kit, contract: `<code>inputs()</code> returns a list of at most <b>12</b> orders. An order is <code>{country, state, items}</code>, and an item is <code>{sku, price, qty}</code>. The page runs the old function <code>bill</code> with each of them and remembers the results. Then it makes a small mistake in <code>bill</code>, and runs your orders again. At least one result has to be different. It does that with fifteen mistakes, one after the other. Countries are <code>'US'</code> and others, states are <code>'CA'</code> and others. An item whose <code>sku</code> begins with G is a gift card.`,
   stub: `function inputs() {\n  return [\n    { country: 'US', state: 'NV', items: [\n      { sku: 'P1', price: 20, qty: 1 }] }\n  ];\n}\n`,
   tests: [
    ['A list of 12 orders at the most', () => { const l = inputs(); return Array.isArray(l) && l.length > 1 && l.length <= 12 && l.every(o => Number.isFinite(oldBill(structuredClone(o)))) }],
    ['Four mistakes at the lines with the quantity', () => found('qty')],
    ['Three mistakes at the 15 dollars', () => found('fifteen')],
    ['Four mistakes at the shipping', () => found('ship')],
    ['Four mistakes at the tax and the rounding', () => found('tax')]] } },
  'O1-2': { code: { setup: kit, contract: `Write <code>bill(order, rules)</code> again, so that a person can read it. With the rules of today, <code>{freeAbove: 50, freeAt: null, giftDiscount: true}</code>, and also if <code>rules</code> is missing, it returns exactly what the old one returns, oddities included. Two new rules: if <code>freeAt</code> is a number, shipping’s free as soon as the sum <i>reaches</i> it (and <code>freeAbove</code> doesn’t count any more). If <code>giftDiscount</code> is <code>false</code>, gift cards get no discount for ten or more. The order that’s handed in mustn’t be changed.`,
   stub: `function bill(order, rules) {\n  return 0;\n}\n`,
   tests: [
    ['The same as before, for 5,000 orders', () => { const now = { freeAbove: 50, freeAt: null, giftDiscount: true }; return orders(7, 5000).every(o => bill(structuredClone(o), now) === oldBill(structuredClone(o))) }],
    ['And without any rules, too', () => orders(11, 1000).every(o => bill(structuredClone(o)) === oldBill(structuredClone(o)))],
    ['Free from 75 on', () => { const r = { freeAbove: 50, freeAt: 75, giftDiscount: true }, o = p => ({ country: 'US', state: 'NV', items: [{ sku: 'P1', price: p, qty: 1 }] }); return bill(o(74.99), r) === 82.99 && bill(o(75), r) === 75 && bill(o(60), r) === 68 && bill({ ...o(75), country: 'DE' }, r) === 87 }],
    ['No discount on gift cards', () => { const r = { freeAbove: 50, freeAt: null, giftDiscount: false }, o = sku => ({ country: 'US', state: 'CA', items: [{ sku, price: 50, qty: 10 }] }); return bill(o('G50'), r) === 500 && bill(o('P50'), r) === oldBill(o('P50')) }],
    ['The order stays as it was', () => orders(13, 300).every(o => { const t = JSON.stringify(o); bill(o, { freeAbove: 50, freeAt: 75, giftDiscount: false }); return JSON.stringify(o) === t })]] } },
  'O1-3': { code: { contract: `<code>remind({invoices, now, send})</code>. <code>invoices</code> is a list of <code>{id, email, amount, due, paid, reminded}</code>. <code>due</code> and <code>now</code> are times in milliseconds, and <code>reminded</code> is the time of the last reminder, or <code>null</code>. Everybody who hasn’t paid gets a reminder if it’s been due for <i>more</i> than 14 days, and if the last reminder is at least 7 days old or there wasn’t one. To send it: <code>send(email, text)</code>, where the text contains the amount. After that, set <code>reminded</code> to <code>now</code>. If <code>send</code> throws an error, <code>reminded</code> stays as it was, and the next one gets his turn all the same. Return <code>{sent, failed}</code>, two lists of ids.`,
   stub: `function remind({ invoices, now, send }) {\n  for (const i of invoices) {\n    const days = (Date.now() - i.due) / 86400000;\n    if (!i.paid && days > 14)\n      send(i.email, 'Please pay ' + i.amount);\n  }\n}\n`,
   tests: [
    ['More than 14 days, by the clock that was handed in', () => { const D = 864e5, i = (id, d, paid = false) => ({ id, email: id + '@x.test', amount: 40, due: 100 * D - d * D, paid, reminded: null }), got = []; const r = remind({ invoices: [i('a', 14), i('b', 15), i('c', 99, true), i('d', -3)], now: 100 * D, send: (e, t) => got.push([e, t]) }); return r.sent.join() === 'b' && r.failed.length === 0 && got.length === 1 && got[0][0] === 'b@x.test' && got[0][1].includes('40') }],
    ['Nobody gets one every day', () => { const D = 864e5, l = [{ id: 'a', email: 'a', amount: 1, due: 0, paid: false, reminded: null }]; const days = []; for (let d = 0; d < 40; d++) if (remind({ invoices: l, now: d * D, send: () => {} }).sent.length) days.push(d); return days.join() === '15,22,29,36' }],
    ['One bad address doesn’t stop the others', () => { const D = 864e5, l = ['a', 'b', 'c'].map(id => ({ id, email: id, amount: 1, due: 0, paid: false, reminded: null })); const send = e => { if (e === 'b') throw new Error('no such address') }; const r = remind({ invoices: l, now: 20 * D, send }); return r.sent.join() === 'a,c' && r.failed.join() === 'b' && l[1].reminded === null && l[0].reminded === 20 * D && remind({ invoices: l, now: 21 * D, send: () => {} }).sent.join() === 'b' }]] } },
  'O1-4': { code: { contract: `<code>firstBad(n, test)</code>: the history has <code>n</code> versions, 0 to <code>n − 1</code>. Version 0 is known to be good and the last one to be bad, and you don’t test those two. From some version on, all are bad. <code>test(i)</code> says <code>'good'</code>, <code>'bad'</code> or <code>'skip'</code>, if that version can’t be tried. Return the list of all versions that could be the first bad one, in order. Normally that’s one. If there are versions in front of it that can’t be tried, it’s more. Never test a version twice. Without any skips, you may test at most <code>Math.ceil(Math.log2(n))</code> times, and with them at most that many plus three for each version that can’t be tried.`,
   stub: `function firstBad(n, test) {\n  for (let i = 1; i < n - 1; i++)\n    if (test(i) === 'bad') return [i];\n  return [n - 1];\n}\n`,
   tests: [
    ['In few steps', () => { for (const n of [2, 3, 4, 9, 100, 1000, 1024]) for (let k = 1; k < n; k += Math.max(1, n >> 5)) { let t = 0; const seen = new Set(); const r = firstBad(n, i => { if (i < 1 || i > n - 2 || seen.has(i)) throw new Error('asked for ' + i); seen.add(i); t++; return i < k ? 'good' : 'bad' }); if (r.join() !== String(k) || t > Math.ceil(Math.log2(n))) return false } return true }],
    ['Some can’t be tried', () => { let s = 5; const rnd = n => (s = s * 16807 % 2147483647) % n; for (let round = 0; round < 400; round++) { const n = 3 + rnd(60), k = 1 + rnd(n - 1), no = new Set(); for (let j = rnd(8); j > 0; j--) no.add(1 + rnd(n - 1)); no.delete(n - 1); let t = 0; const seen = new Set(), r = firstBad(n, i => { if (i < 1 || i > n - 2 || seen.has(i)) throw new Error('asked for ' + i); seen.add(i); t++; return no.has(i) ? 'skip' : i < k ? 'good' : 'bad' }); let from = k, to = k; while (from > 1 && no.has(from - 1)) from--; while (no.has(to)) to++; const want = Array.from({ length: to - from + 1 }, (_, j) => from + j); if (r.join() !== want.join() || t > Math.ceil(Math.log2(n)) + 3 * no.size) return false } return true }]] } },
  'O1-5': { rubric: { given: `<p>Somebody from your team sends you this. The title is “updates”, and there’s no description.</p>${c(esc(`
-  if (t + n > 50) s = 0;
+  if (t + n >= 75) s = 0;
+  if (o.coupon) {
+    const r = db.query("SELECT amount " +
+      "FROM coupons WHERE code = '" +
+      o.coupon + "'");
+    t = t - r.amount;
+  }
   if (o.country != 'US') s = s + 12;
-  var tax = 0;
+  let tax = 0
+  console.log(o)
   if (o.state == 'CA') tax = t * 0.095;

 test('coupon works', () => {
+  expect(bill(order)).toBeTruthy()
 })`))}<p>In this project, <code>db.query</code> returns a promise.</p>`, prompt: 'Write your review, as you’d really send it: the first line that says what happens next, and then a comment for each place that needs one. Each comment says why, and whether it has to be done.', points: [
    'The first sentence says clearly that it can’t go in like this, and what has to happen, without blaming anybody', 'Two things in one: the free shipping from 75 and the coupons. Please send them separately; the first one could go in today', 'The title and the description say nothing; what changes, and why, and the ticket belong there', 'Must: the code of the coupon is pasted into the SQL, so a stranger can write SQL; use a parameter', 'Must: <code>db.query</code> returns a promise and nobody waits for it, so <code>r.amount</code> is undefined and the total is NaN', 'Must: what if there’s no such coupon, it’s expired, or it’s larger than the sum? The total can become negative', 'Must: the log line writes the customer’s whole order into the logs', 'Must: the test passes with any number but 0, or the promise of one, so it can’t fail for the right reason; suggest one with a number in it', 'A question: the coupon is taken off after the decision about the shipping and before the tax. Is that what was wanted?', 'The <code>let</code> is marked as a small thing that needn’t be done', 'Something that’s good is named, for instance that the shipping line is right and small', 'The comments are about the code and not about the person'] } },
  'O1-6': { pset: { items: [
    { q: 'There are 1,000 versions between the last good one and the one that’s broken. How many do you have to try at the most?', ans: 10, tol: 0, sol: '2 to the 10th is 1,024.' },
    { q: 'Each try takes 6 minutes, and a script does it. How many minutes at the most?', ans: 60, tol: 0, sol: '10 × 6. Go and eat something.' },
    { q: 'And one after the other from the newest one back, on average, in hours?', ans: 50, tol: 1, sol: 'About 500 tries of 6 minutes.' },
    { q: 'The old function: an order from Nevada with one plant for 50 dollars. What does it cost?', ans: 58, tol: 0.001, sol: 'The line says <i>more</i> than 50. So it’s 50 and 8 for shipping.' },
    { q: 'And ten gift cards of 50 dollars each, delivered in the US?', ans: 450, tol: 0.001, sol: 'The discount for ten pieces is taken off gift cards as well. So you can buy 500 dollars for 450.' },
    { q: 'A customer in Germany buys plants for 30 dollars. What does he pay?', ans: 50, tol: 0.001, sol: '30 + 8 + 12. Abroad the 12 come on top.' },
    { q: 'An old system has 40 pages. You move two a week to the new one. After how many weeks is the first user on new code, and after how many is the old one gone? Give the second number.', ans: 20, tol: 0, sol: 'The first one after a week. If you’d written it all anew, it would have been week 20 for both of them, if everything had gone well.' },
    { q: 'A change has 900 lines: 700 of them come from a tool that renamed something, and 200 you wrote yourself. In how many changes do you send that, at least?', ans: 2, tol: 0, sol: 'The renaming by itself, since it only has to be agreed to. And then yours, perhaps in several.' }] } } }
}, {
why: `Nearly everything you’ve written in this course so far was new. You opened an empty file, and it was yours. At work that hardly ever happens. On the first morning you get a project with four hundred files, the person who wrote most of it has left, and somebody wants to have shipping free from 75 dollars instead of 50, if possible by tomorrow. And it’s a job where people find out quite quickly whether you can do it. So here’s an old function that nobody likes to touch. You’ll find it, you’ll find out what it really does, you’ll tie a rope around yourself before you change anything, and then you’ll hand in your change in such a way that others can say yes to it. And you’ll look at somebody else’s and say no, so that he still likes you afterwards.`,
order: '1 2 3 4 5 O1-1 6 7 O1-2 8 9 O1-3 10 O1-4 11 12 13 14 15 16 17 O1-5 O1-6 18 v',
lesson: `
<h3>1. Four hundred files</h3>
<p>So you’ve got the project on your computer. Where do you begin to read? If you start with the first file and go on to the last one, you’ll be busy until March, and you won’t know anything then, either. Nobody reads a project like a book.</p>
<p>Begin by running it. That sounds too simple, and it’s often the hardest day of the whole week, because the instructions are two years old and there’s a password missing. Write down everything that wasn’t right in them, and fix the instructions. It’s a good first change. It’s small, it’s useful, it can’t break anything, and you’ve gone once through everything that a change goes through here.</p>
<p>And then do one thing that a user does. Put a plant in the basket and order it. And follow it, from the outside in. Which address does the browser call? Who answers that, in which file? What does he call, and what’s in the database afterwards? That’s one thin thread through the whole building, and perhaps nine of the four hundred files hang on it. Draw it on paper. Next week you do a second one, and half of it you’ll know already.</p>
<p>And ask! But ask in such a way that it can be answered in a minute. “I’m looking for the place where the shipping’s worked out. I’ve found <code>bill</code> in cart.js, and there’s another one in the invoices. Which of them counts?” Anybody will like to answer that. To “Can you explain the project to me?” nobody has the time.</p>

<h3>2. Where does it happen?</h3>
<p>You’re looking for one place among four hundred files. What do you know about it? You know what’s on the screen. “Free shipping from $50.” So search for the words that a user can see. They’re in some file, and next to them there’s a name, and then you search for that name.</p>
${c(`
git grep -n "Free shipping"
git grep -n "freeShipping"
git log --oneline -S "t + n &gt; 50"
git log -p -- src/cart.js
git blame -w src/cart.js`)}
<p>The first two search in the files of today. The third one searches in the past: it shows each change in which that piece of text came or went. So you find out when somebody wrote it, and if you’re lucky, also why. The last one shows for each line who changed it last, and <code>-w</code> leaves out those who only changed the spaces.</p>
<p>And there’s one more question that you can ask the history. Where’s most of the work going on here?</p>
${run('These are the files of the last eight changes of a small shop. Where would you look first, if you want to understand what people are struggling with?', `
from collections import Counter
changes = '''cart.js cart.test.js
cart.js mail.js
menu.css
cart.js invoice.js
cart.js invoice.js
login.js
invoice.js cart.js
menu.css'''.splitlines()
files = Counter()
pairs = Counter()
for line in changes:
    names = sorted(line.split())
    files.update(names)
    for i, x in enumerate(names):
        for y in names[i+1:]:
            pairs[x, y] += 1
print(files.most_common(3))
print(pairs.most_common(2))
`)}
<p>The file with the cart is in five of eight changes, so that’s where the trouble is. And three times somebody had to change the invoice together with it. Nobody’s written down that those two belong together, and in the code you don’t see it. But the history knows. So if you change one of them, you’d better have a look at the other one.</p>

<h3>3. There it is</h3>
<p>And this is what you find. All prices, all discounts, the shipping and the tax, in one function. It’s run for every order, for seven years now.</p>
${c(esc(OLDBILL))}
<p>Take your time. What’s <code>t</code>, and what’s <code>n</code>? Why does the sku begin with a G? Why are there 15 dollars taken off, and who’s R.?</p>
<p>And now you’d like to do what everybody would like to do. You’d like to delete it and write it again, nice and clean. You’d be done in an hour. But what would you write? You don’t know what it does. You only know what it <i>looks</i> like it does. And the seven years are in there: there was once somebody who rang up because of something, and somebody put in a line because of him, and neither of them works here any more. “Do not remove!!” is all that’s left of it.</p>

<h3>4. Don’t ask what it should do</h3>
<p>Normally you write a test like this. You know what should come out, you write it down, and then you look if it does. But here nobody knows what should come out. So you turn it round. You ask the function.</p>
<p>It’s almost cheating. You write a test with an answer that’s certainly wrong, and you let it fail. And the message tells you the right one.</p>
${runjs('An order from Nevada, one plant for 20 dollars. The test expects null. What will the message say?', `
${OLDBILL}
function check(name, got, want) {
  console.log(
    got === want ? 'ok  ' : 'FAIL', name,
    '| wanted', want, '| got', got);
}
const item =
  { sku: 'P1', price: 20, qty: 1 };
const plant = { country: 'US',
  state: 'NV', items: [item] };
check('x', bill(plant), null);
check('a small order pays 8 more',
  bill(plant), 28);
`.replace(/&/g, '&amp;').replace(/</g, '&lt;'))}
<p>28. So now you write 28 into the test, and it’s green. And only then do you think of a name for it, because only now do you know what it’s about.</p>
<p>Michael Feathers, who wrote the best-known book about old code, calls that a <b>characterization test</b>. It doesn’t say that the function’s right. It says what it’s like today. And that’s just what you need if you want to change something and be sure that everything else stays as it is.</p>

<h3>5. Who’d notice?</h3>
<p>One test is good. How many do you need? There’s a neat way to find out. Break the function on purpose, and see if anybody complains.</p>
${runjs('Three orders are your whole safety net. Somebody makes a mistake in one line, once here and once there. Which mistake does nobody notice?', `
${OLDBILL}
const text = bill.toString();
const make = t => eval('(' + t + ')');
const order = (price, qty, country) =>
  ({ country, state: 'CA',
     items: [{ sku: 'P1', price, qty }] });
const net = [order(20, 1, 'US'),
  order(30, 12, 'US'), order(60, 1, 'DE')];
const old = net.map(make(text));
console.log('today:', old.join('  '));
for (const [a, b] of [
  ['>= 10', '> 10'], ['> 200', '> 300'],
  ['> 50', '>= 50'], ['0.095', '0.1'],
  ["== 'G'", "== 'X'"]]) {
  const bad = make(text.replace(a, b));
  const now = net.map(bad);
  const seen = now.some(
    (x, i) => x !== old[i]);
  console.log(a, '→', b,
    seen ? 'noticed' : 'NOBODY NOTICED');
}
`.replace(/&/g, '&amp;').replace(/</g, '&lt;'))}
<p>Four of five get through! And look which ones. 10 pieces exactly, 50 dollars exactly. Your orders have 1 and 12 pieces, and both of those are on the same side as before. If you want to guard a limit, you need an order that’s exactly on it. And there isn’t any gift card in your net at all, so with those you could do anything you liked. The 200 you’d only have seen with an order between 200 and 300.</p>
<p>So a line can be run by a test and still not be watched by it. So “we’ve got 90 percent coverage” tells you less than it sounds like. It counts the lines that were run. Break one of them, and then you’ll see. There are tools that do it for you, all night long, and it’s called <b>mutation testing</b>.</p>
<p>In the exercise I’ll make fifteen mistakes. You’ve got twelve orders.</p>

<h3>6. That can’t be right</h3>
<p>While you’re doing that, you’ll find things. Ten gift cards of 50 dollars cost 450, since the discount for ten pieces goes for those as well. So anybody can buy 500 dollars for 450, and with these he can buy the next ones. And an order with nothing in it costs 8 dollars.</p>
<p>So do you fix it? It’s only half a line!</p>
<p>Not now. Put the 450 in your test, just as it is, with a name that says what you think of it: “gift cards get the ten-pieces discount (wanted?)”. And then ask somebody who’d know. Perhaps it’s a mistake, and it’s cost money for seven years. Perhaps the two large companies that buy cards for their employees every Christmas get them for exactly that reason, and it’s in their contract. Feathers tells how he was asked to fix a bug when he’d just begun to program. He fixed it, and the users complained, because they’d needed it just like that. What’s been running for years is a kind of promise, whether anybody meant it or not.</p>
<p>And if it turns out to be a mistake, it gets its own change, with its own sentence in the description. If you hide it in the one about the shipping, then one day somebody will look for the reason why the gift cards cost more, and he’ll find, “Free shipping from $75”.</p>

<h3>7. First tidy up, then change</h3>
<p>So now you’ve got your net, and you may touch it. And you’re going to do two completely different things, and you mustn’t do them at the same time.</p>
<p>First you tidy up. <code>t</code> gets a proper name, and so does <code>n</code>. What belongs together moves together. And during all that <i>nothing</i> changes in what comes out. Not a cent. After each small step you run the tests, and if one’s red, you know it’s the last thing you did, and you go back by one step. It’s called <b>refactoring</b>, and the word’s used for all kinds of things, but that’s what it means: a different shape, and the same behavior.</p>
<p>And then you change the behavior, in the tidy function, and that’s now often a single line. Two or three tests turn red, namely the ones about the 50 dollars, and that’s exactly right. You look at each of them, and you say, “Yes, that’s what was wanted,” and you write in the new number. If a fourth one turns red, one about the tax, then you’ve just learned something for free.</p>
<p>If you do both at once, a few tests are red and you don’t know why. Is it the new rule, or did you break something while tidying up? And the person who has to look at it knows even less.</p>

<h3>8. It sends a mail!</h3>
<p>The function with the prices was easy in one way. You put something in, and something comes out. Here’s another one from the same project, and every morning at six it’s run by a timer.</p>
${c(esc(`
function remind() {
  const all = Database.invoices();
  for (const i of all) {
    const days =
      (Date.now() - i.due) / 86400000;
    if (!i.paid && days > 14)
      Mailer.send(i.email,
        'Please pay ' + i.amount);
  }
}`))}
<p>And now write a test for it. You run it, and eleven hundred customers get a letter. And if you run it again tomorrow, something else comes out, because it looks at the clock.</p>
<p>So you need a place where you can slip something else in: another clock, and a mailer that only writes down what it would have sent. Feathers calls such a place a <b>seam</b>, like on a pair of pants, where two pieces of cloth are sewn together and you can take them apart without cutting. And the simplest one is this. What it used to fetch for itself, it now gets handed in.</p>
${c(esc(`
function remind({ invoices, now, send }) {
  for (const i of invoices) {
    const days = (now - i.due) / 86400000;
    if (!i.paid && days > 14)
      send(i.email, 'Please pay ' + i.amount);
  }
}
// and the timer calls this:
remind({ invoices: Database.invoices(),
  now: Date.now(), send: Mailer.send });`))}
<p>Three names and one line, and nothing else has changed. That’s important, since you’re still working without a net here. And now it’s the easiest thing in the world to test. It’s the 20th of January, there are two invoices, and <code>send</code> puts things in a list.</p>

<h3>9. What you put in there</h3>
<p>And because people use these words all day, and often mix them up: the thing that you slip in, instead of the real one, has got several names.</p>
<p>A <b>stub</b> gives an answer that you’ve decided on beforehand. “The shipping costs 113,” always, whatever you ask. You use it if the function needs something to go on with. A <b>fake</b> really works, only in a simple way, like a database that’s only an object in memory. And a <b>mock</b> or a <b>spy</b> writes down how it was called, so that you can ask afterwards, “Was a mail sent, and to whom?”</p>
${runjs('The mailer breaks at the second customer. Who gets a reminder today? And what happens tomorrow?', `
const day = 86400000;
function remind({ invoices, now, send }) {
  for (const i of invoices) {
    const late = now - i.due;
    if (!i.paid &amp;&amp; late > 14*day)
      send(i.email, 'Pay ' + i.amount);
  }
}
const got = [];
const invoices = ['ann','bo','cy']
  .map(n => ({ email: n, amount: 40,
               due: 0 }));
const send = who => {
  if (who === 'bo') throw Error('no address');
  got.push(who);
};
for (const t of [20, 21, 22]) {
  try { remind({ invoices, send,
                 now: t * day }) }
  catch (e) { console.log(t, e.message) }
}
console.log('sent to:', got.join(', '));
`)}
<p>Poor Ann. She gets one every day, and since this has been running for years, she probably has for a long time. And Cy has never heard from anybody, because Bo’s address is wrong and stands in front of him. In the old version nobody could see that. As soon as you could slip something in, it took five minutes.</p>
<p>And you can use the same place for more than tests. You can count there how often something’s called, or send every tenth customer to a new version. That’s coming in a moment.</p>

<h3>10. It worked in March</h3>
<p>Somebody rings up. The invoices show a wrong date. In March it was still right. Since then there’ve been a thousand changes, from six people. Which one was it?</p>
<p>You don’t need to understand any of them. You take the one in the middle and try it. Is it right there? Then it broke later, and you never have to look at the first five hundred again. It’s the same trick that you know from looking something up in a sorted list, and Git has it built in.</p>
${c(`
git bisect start
git bisect bad              # today
git bisect good v2.3        # March
# Git puts the middle one in front of you.
# Try it, and say what you saw:
git bisect good             # or: bad
git bisect skip             # can't be tried
git bisect reset            # back to today`)}
<p>With a thousand changes you’re done after ten tries. And it’s better still if a script can try it. Then you write <code>git bisect run ./try.sh</code> and go and have lunch. The script ends with 0 if it’s all right, and with something from 1 to 127 if it isn’t. Only 125 is special. It means, “I can’t tell with this one,” for instance because it doesn’t even build.</p>
<p>And what if the ones just before the guilty one can’t be tried? Then it can only tell you, “It’s one of these four.” That’s an honest answer, and yours should be just as honest in the exercise.</p>
<p>So now you’ve got the change. Look at how small it is! If people here put 2,000 lines into each change, then you’ve found 2,000 lines. We’ll come back to that.</p>

<h3>11. “Let’s write it all again”</h3>
<p>Sooner or later somebody says it, and everybody in the room nods, because everybody hates the old thing. One year, a new language, everything clean. And it sounds so simple. We know what the old one does, so we’ll build one that does the same.</p>
<p>But you’ve just seen it. Nobody knows what the old one does. In one year you’ll have found half of it. In the meantime the customers want something new, and it has to be built twice. And for a whole year nobody’s got anything from it, and then there’s one night on which everything’s switched over.</p>
<p>Martin Fowler once saw a fig tree in Australia that grows around another tree. It starts small, high up on a branch, and it grows down and around it, year after year, and at some point it stands by itself, and the old tree inside it has gone. So you put something in front of the old system that passes everything on to it, and at first that’s all it does. And then you take a single page, the simplest one, build it new, and send only those requests to the new one. It’s called a <b>strangler fig</b>, and it’s running for real from the first week.</p>
${runjs('The new price function is ready. But nobody trusts it. So for a while both of them work it out, and the customer still gets the old answer. What do you see?', `
const oldWay = o => {
  let s = o.sum > 50 ? 0 : 8;
  return o.sum + s;
};
const newWay = o => {
  let s = o.sum >= 50 ? 0 : 8;
  return o.sum + s;
};
const differ = [];
function price(o) {
  const a = oldWay(o);
  try {
    const b = newWay(o);
    if (a !== b) differ.push([o.sum, a, b]);
  } catch (e) {
    differ.push([o.sum, a, e.message]);
  }
  return a;
}
for (let k = 0; k < 2000; k++)
  price({ sum: k % 200 });
console.log('2000 orders,', differ.length,
  'different');
console.log('(sum, old, new):',
  JSON.stringify(differ[0]));
`.replace(/&/g, '&amp;').replace(/</g, '&lt;'))}
<p>Ten of two thousand, and they’re all at exactly 50. In a test you might have forgotten that one. But real orders forget nothing. So let it run for two weeks, look at the list each morning, and if it’s stayed empty for a while, switch over.</p>
<p>The same thing works for a library, deep inside. Put one thin layer of your own in front of it, and let everybody call that. And then you can exchange what’s behind it, one place after the other. This one’s called <b>branch by abstraction</b>. And both cost something, since you’re building a switch that you’ll throw away in the end. People don’t like to pay for that. But it’s what lets you stop on any evening and still have something that works.</p>

<h3>12. Why on earth did they do that?</h3>
<p>“Do not remove!! R.” R. knew why. He only had to write half a sentence more.</p>
<p>The code says what’s done, and you can read that off. It doesn’t say why, and it doesn’t say what else they’d thought of and why that was no good. And if you don’t know it, there are only two things you can do, and both are bad. You leave it as it is, for ever, out of fear. Or you throw it out and find out the reason on Friday night.</p>
<p>So for the large decisions, people write a page. Michael Nygard suggested what it should look like, and many do it just like that. It’s called an <b>ADR</b>, an architecture decision record. It’s got a number, it lies in the project beside the code, and there are five parts.</p>
${c(`
# 7. Keep invoices in PostgreSQL

Status: accepted, 2027-01-12

Context: We write 300 invoices a day. They
have to be right, and the tax office wants
ten years of them. Two of us know
PostgreSQL. Nobody knows anything else.

Decision: We will keep invoices in the same
PostgreSQL as the orders.

Consequences: An order and its invoice can
be written in one transaction. The reports
at the end of the month slow down the shop,
and we'll have to do something about that
when it gets worse than a few seconds.`)}
<p>The part with the consequences is the one that people like to cheat at, so look at it. The bad ones belong in there as well. And if you change your mind in two years, you don’t rewrite it. You write number 31, and on number 7 it says, “superseded by 31”. Then somebody can read afterwards what you thought back then, and why that was sensible at the time.</p>

<h3>13. Hand it in</h3>
<p>Your change is ready. Before it goes in, somebody else looks at it. That’s the custom nearly everywhere, and it’s called a <b>code review</b>, and the thing that you hand in is a <b>pull request</b>, or PR. And how long you wait for it depends mostly on you.</p>
<p>Make it small. Google has written down how they do it, and there they say: about 100 lines are usually fine, and 1,000 are usually too many. That isn’t a law. What matters is that it does <i>one</i> thing. Somebody will find five minutes three times a day. He won’t find an hour. And with 1,000 lines he’ll look at the first two hundred properly and then write “looks good”.</p>
<p>So your work on the shipping becomes three. First the tests for the old function. Then the tidying up, and the tests stay as they were. And then the new rule, and that’s five lines. Each one can go in by itself, and the shop works after each of them. And while the first one’s being looked at, you build the second one on top of it.</p>
<p>And then the description. The first line says what it does, like an order: “Make shipping free from $75.” It’ll stand in the history by itself, without the rest. And then a few sentences about why, and what somebody should know who looks at it in three years. “Fix bug” helps nobody, and neither does “Phase 1”.</p>
${c(`
Make shipping free from $75

Marketing raises the limit on February 1
(ticket SHOP-212). Until now it was "more
than $50". From now on it's "$75 or more",
since the banner says "from $75".

The limit is now one line in rules.js.
Gift cards still count toward the sum; I
asked Dana, and that's wanted.`)}

<h3>14. Now you look at somebody else’s</h3>
<p>And from the second week on, you’ll be asked to look at other people’s. Don’t think you’re too new for it. You’re the only one here who still sees what’s hard to understand.</p>
<p>What’s the question that you’re answering? It isn’t, “Would I have done it like that?” It’s, “Is the project better with it than without it?” If it is, say yes, even if it isn’t perfect. And then go through it in this order. First read the description, and ask yourself whether it should be done at all. If not, say that at once, before he builds two more days on top of it. Then go to the most important file and look at the main idea. If that’s wrong, write it right away. You don’t need to look at his names if the whole thing’s going to be different tomorrow. And only then the rest, and there really every line that a person has written.</p>
${tab(['Look for', 'For instance'], [
 ['Does it do what it says?', 'Zero, one, very many; twice at the same time; what if the other side doesn’t answer?'],
 ['Can it be simpler?', 'A switch that nobody’s asked for. Something for “later”.'],
 ['Would the test fail?', 'Imagine the line is wrong. Would this test turn red?'],
 ['Names and comments', 'A comment should say why. If it has to say what, then the code should be clearer.'],
 ['What’s around it', 'Four new lines look fine, until you see that they’re in a function of eighty.'],
 ['What’s missing', 'The instructions, the old text on the web page, the other place that does the same.']])}
<p>And be quick about it. At Google they say one working day at the most until the first answer. But not at once! If you’re in the middle of something, finish it, since it costs you much more to get back in than it costs him to wait for an hour. Before lunch and after lunch are good times.</p>

<h3>15. How you say it</h3>
<p>You’ve found something. Somebody has worked on it for two days, and you’ve never met him, and he’ll read it alone at his desk. How do you write it?</p>
${tab(['Like that', 'Better'], [
 ['“Why did you use a thread here??”', '“This thread makes it harder to follow, and I can’t see that it gets faster. Could it do without?”'],
 ['“This is wrong.”', '“If there’s no coupon with this code, <code>r</code> is undefined and the whole order fails. Must be fixed before it goes in.”'],
 ['“Use a Map.”', '“Small thing, your choice: with a Map you’d save the check in line 14.”']])}
<p>Talk about the code and not about him. Say why, because then he learns something, or he sees that you’ve misunderstood it. And say how serious it is. If you don’t, he’ll think that he has to do everything, and he’ll spend an afternoon on your matter of taste. Many write <code>nit:</code> in front of it, from “nitpicking”, and then everybody knows that he may leave it.</p>
<p>You don’t have to solve it for him. Show him the hole, and he’ll often find a better way to close it than you would, since he knows the place. And if something’s good, say that as well, and say what. It isn’t just politeness. He’ll do it again.</p>

<h3>16. And when it’s yours</h3>
<p>And now you’re the one who’s sitting there, and there are eleven comments under your work.</p>
<p>First: if he writes, “I don’t understand this,” don’t explain it to him. Your answer’s read once, by one person. Change the code so that he’d have understood it, or put a comment into the code. The next one who comes along in a year has the same question, and he won’t find your conversation.</p>
<p>If you see it differently, say so, with reasons. “I took the list because there are never more than five, and it stays in order. With a Map we’d have to sort. Do you see something that I don’t?” That’s a question to which there’s an answer. “No, it’s fine like that” is the beginning of a bad week. And if you’ve gone back and forth three times, get up and go over to him, or call him. And afterwards write down in one line what you agreed on, for everybody else.</p>
<p>And then there’s this sentence, and you’ll have it on the tip of your tongue: “I’ll clean that up later.” Google’s people wrote down quite soberly what becomes of it. If it isn’t done straight afterwards, it usually isn’t done at all. Nobody’s lazy, it’s just that there’s always something else. So do it now. And if it really doesn’t belong in here, make a ticket for it, in your own name.</p>
<p>And when is it different? When the shop’s down. Then it has to be quick and small, and somebody looks only at whether it helps. And the next day you look at it again properly. That it’s Friday, or that you’ve worked on it for so long, isn’t an emergency.</p>

<h3>17. Before the next exercise</h3>
<p>In a moment you’ll get somebody’s change, with about fifteen lines. It looks harmless. Before you write anything, go through it once with a pencil, and for each line ask: what has to be true so that this works? Is the thing that comes back already there? Could it be nothing? Who typed this text? Who can read this log?</p>
<p>And then sort what you’ve found. What has to be done before it may go in? What’s a question? What’s a matter of taste? If there are six things of the first kind, don’t begin with the semicolon.</p>
<p>And write the first sentence last. That’s the one he’ll read first, and it should tell him where he stands. “Thanks, the shipping part’s fine and could go in today if you send it by itself. The coupons need some more work, and I’ve written down what I found.” Now he can read the rest in peace.</p>

<h3>18. Saying it out loud</h3>
<p>In a conversation about a job, they won’t ask you for the definition of a seam. They’ll ask, “You’re new, and you’re supposed to change this. What do you do?” Tell them in the order in which you’d do it.</p>
${ask('You’ve been handed a large codebase that nobody can explain, and a change has to be out this week. How do you start?', 'I get it running and follow one action of a user from the request down to the database, and write down which files it touches. I find the place by searching for text that’s on the screen, and I use the history to see why the line is there and what usually changes together with it. Before I touch it, I write tests that record what it does today, with values exactly on each limit, and I check them by breaking the code on purpose. Then I tidy up in one change and alter the behavior in another. Anything odd that I find, I ask about and keep out of this change.', 'What if the function talks to a payment provider and you can’t run it in a test?')}
${ask('The team wants to rewrite the old system from scratch. What do you say?', 'I’d ask what they want to have at the end, because it’s often one particular thing that hurts. A full rewrite delivers nothing until the last day, the old system keeps changing in the meantime, and nobody knows everything it does. So I’d put a layer in front of it and move one piece at a time, starting with something small that matters. For each piece, both versions run for a while and I compare their answers on real traffic before I switch. It costs extra code that’s thrown away later, and in return we can stop or go back at any time.', 'When would you rewrite it after all?')}
${ask('Tell me about a code review in which you disagreed with somebody.', 'Take a real one of your own, and tell it in this order: what the change was, what each of you wanted and for what reason, what you did to find out who was right (a measurement, a test, a third person), and how it ended. It’s good if you were the one who was wrong. They want to hear that you argued about the code, that you gave reasons, and that the change didn’t lie around for two weeks. If you haven’t had one yet, take the one from the exercise and say so.', 'What would you have done if he’d simply refused?')}`,
project: { name: 'inherited', goal: 'A real change in a real project that isn’t yours. It’s the first thing on your list that somebody else has said yes to.', stages: [
 ['l2', 'pick one', '<p>Find an open project that you use yourself, with a few thousand lines. It should have had changes in the last month, and it should answer people. Get it to run. Then follow one action through it and draw the thread.</p>', ['It runs on my computer, and I wrote down what was missing in the instructions.', 'I’ve got a drawing with file names, and a list of the ten files that change most.']],
 ['O1-2', 'the net', '<p>Look for a function without tests, somewhere near your thread. Write down what it does, with values on each limit. Break it by hand in five places and see whether you notice.</p>', ['All five were noticed.', 'I found at least one thing that surprised me, and asked about it politely.']],
 ['O1-4', 'the hunt', '<p>Take a bug from their list that’s marked as new, or one that’s been closed already. Write a script that ends with 0 or 1, and let <code>git bisect run</code> find the change.</p>', ['The script found it, and it’s the one that they found, too.']],
 ['l18', 'hand it in', '<p>Send your change: the tests, or the better instructions, or a small bug. Read their rules for contributions first. One thing, a good first line, and why. And then answer what they write.</p>', ['It’s in, or there’s a reason in writing why not.', 'In my portfolio there’s the link, with two sentences about what I learned from their comments.']]] },
tasks: {
'O1-1': { title: 'Fifteen mistakes, twelve orders', task: 'Here’s the old function once more. You’re writing the net: a few orders whose results you’d like to keep. I’ll then make one small mistake at a time, and your net has to notice each of them.</p>' + c(esc(OLDBILL)) + '<p>An example. Somebody writes <code>&gt; 10</code> where it says <code>&gt;= 10</code>. With 9 pieces nothing changes, and with 11 nothing does, either. With exactly 10 it does.',
  hints: ['Go through the function line by line, and ask for each one: with which order would I see it if this were wrong?', 'You need something that’s exactly on 10 pieces, on 200 dollars and on 50 dollars.', 'Gift cards: once together with plants, so that it makes a difference whether they count for the 15 dollars, for the free shipping and for the tax.', 'The rounding only shows if there’s something left after the cents. California, and a crooked price.', 'And then the odd ones: nothing in the order at all, and a quantity of −1, when somebody sends something back.'],
  done: ['All checks pass.', 'I know for each of my orders which line it guards.'] },
'O1-2': { title: 'The same, only readable', task: 'Now tidy it up. And then put in the two new rules. Shipping’s free from 75 on, and gift cards no longer get the discount for ten.</p><p>Do it in that order. First only the tidying, until the first two checks are green. You can copy the old one as it is to begin with, and then change one thing at a time.',
  hints: ['Good names for the two sums would be <code>goods</code> and <code>gifts</code>.', 'Add up in the same order and round in the same place. With decimals, a different order can give a different last cent.', 'For the missing rules: <code>{ freeAbove = 50, freeAt = null, giftDiscount = true } = {}</code> in the list of parameters.', 'For an order of exactly 75, “reaches” is different from “above”.'],
  done: ['All checks pass.', 'Somebody who doesn’t program could read my function aloud and understand most of it.'] },
'O1-3': { title: 'Poor Ann', task: 'The function with the reminders has its seam already. But it still looks at the wrong clock, Ann gets a letter every day, and Cy never gets one. Repair all three.</p><p>Due on day 0. On day 14 nothing happens yet, and on day 15 she gets the first one. Then on day 22, on day 29, and so on.',
  hints: ['Seven days since the last one: <code>now - i.reminded &gt;= 7 * 86400000</code>, and careful if it’s <code>null</code>.', 'Each one gets his own <code>try</code>, inside the loop.', 'Write down <code>reminded</code> only after <code>send</code> has come back.'],
  done: ['All checks pass.', 'I can say what happens if the program dies between sending the mail and writing it down.'] },
'O1-4': { title: 'Who was it?', task: 'Build what <code>git bisect</code> does. Halve it, try it, halve it again. And if one can’t be tried, take one next to it.</p><p>Versions 0 to 9, and 0 is good, 9 is bad. You try 4: good. You try 6: can’t be tried. So you try 7: bad. And 5: good. Then it’s 6 or 7, and nobody can tell you more than that.',
  hints: ['Keep two numbers: the last one that was good, and the first one that was bad. Everything that matters is between them.', 'Take the one between them that’s closest to the middle and that you haven’t skipped yet. If there’s none left, you’re done.', 'The answer is everything after the last good one, up to and including the first bad one.'],
  done: ['All checks pass.', 'I’ve used the real one once, with <code>run</code>.'] },
'O1-5': { title: 'Your review', task: 'This is on your desk. Somebody would like to have it in before the weekend.',
  hints: ['Is it one thing, or several?', 'What does <code>db.query</code> give back, and when?', 'Imagine the customer types something into the field for the coupon that isn’t a coupon.', 'What would have to go wrong so that this test turns red?'],
  done: ['I wrote it before I looked at the list, and marked it afterwards.'] },
'O1-6': { title: 'Worked out', task: 'A few numbers. For those about the old function, do it on paper first, and then check it in the page.', done: ['All are right, or I know why not.'] } },
viva: 'You’re new in a team, and you’re supposed to change something in old code that nobody understands. Go through it from the first morning to the merged change, and say what could go wrong at each step.' });
}
