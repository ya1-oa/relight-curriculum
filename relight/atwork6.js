// At work: services, databases, pages, tests and security (B1 to B6). Written from the sources named in READING_AUDIT.md, section 9, each read to its last line, and from what was run on PostgreSQL 19.0 (CP-0069).
{
const c = t => `<pre>\n${t.trim().replace(/&(?!(amp|lt|gt);)/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')}\n</pre>`;
AW('B1', {
words: [
 ['REST, resource, endpoint', 2, 'Things with an address, and the verbs of HTTP to do something with them.'],
 ['Status code, 4xx, 5xx', 4, 'The number in front of an answer. 4 is the caller’s fault, 5 is yours.'],
 ['Idempotent, retry-safe', 5, 'Doing it twice is the same as doing it once.'],
 ['Idempotency key', 9, 'A long random text that the caller sends along, so that a second try is recognized.'],
 ['Input validation, schema', 6, 'Checking at the door, once, and after that everything has the right type.'],
 ['DTO, request and response model', 8, 'One form for what comes in, one for what goes out, one for what’s stored.'],
 ['Mass assignment', 8, 'Somebody sends a field that he wasn’t supposed to be able to set, and you store it.'],
 ['Outbox, atomic write', 10, 'The change and the note about it in one transaction, so that there’s no gap between two lines.'],
 ['OpenAPI, Swagger', 11, 'The description of an API that programs can read.'],
 ['Dependency injection', 11, 'A function is given what it needs and doesn’t fetch it.'],
 ['Async, event loop, blocking call', 12, 'One thread for everybody, so nobody may hold it up.'],
 ['API gateway, reverse proxy', 3, 'The program in front of yours that hands on the requests.']],
real: `<p>Before you look at any code, look at what really goes over the wire. That’s the first thing you do with nearly every ticket about an API.</p>
${c(`$ curl -i -X POST https://api.example.com/v1/orders \\
    -H 'Authorization: Bearer ...' \\
    -H 'Content-Type: application/json' \\
    -H 'Idempotency-Key: 5b2c...e1' \\
    -d '{"sku": "LAMP-1", "quantity": 2}'

HTTP/2 201
location: /v1/orders/8812
content-type: application/json
x-request-id: 01JGX...

{"id": 8812, "status": "open"}`)}
<p>The <code>x-request-id</code> is what you ask the customer for, and what you then look up in the logs. If your service doesn’t have one yet, put it in. It’s an afternoon.</p>
<p>And this is the list that you go through before an API goes out. It follows OWASP’s page on the security of REST.</p>
<table class="tb"><tr><th>Question</th><th>If not</th></tr>
<tr><td>Does each address check by itself who it is and whether he may?</td><td>401, 403</td></tr>
<tr><td>Are only the verbs allowed that you’ve planned?</td><td>405</td></tr>
<tr><td>Is there a limit on the size?</td><td>413</td></tr>
<tr><td>And on how often?</td><td>429</td></tr>
<tr><td>Is another content type refused?</td><td>415</td></tr>
<tr><td>Are steps in the wrong order refused, such as “confirm” before “pay”?</td><td>409</td></tr>
<tr><td>Is there nothing about your insides in an error?</td><td>500, with a request id</td></tr>
<tr><td>Are keys only in headers, and never in the address?</td><td>they end up in logs</td></tr></table>`,
ticket: { title: 'Every morning at nine, everything stands still', from: 'From the team for the app, Wednesday', text: '“Between 9:00 and 9:10 our app gets timeouts from your service, for <i>all</i> requests, even <code>/health</code>. CPU on your side is at four percent. The rest of the day it’s fine.”',
 done: ['<code>/health</code> answers within 50 milliseconds, also at nine.', 'You know which request it was, and can show it.', 'The same mistake is noticed next time before it goes out.'],
 answer: `<p><b>What do the numbers say?</b> Everything’s slow at the same time, and the processor has nothing to do. So it isn’t calculating, it’s waiting. And everybody waits together. That smells of one thread that somebody’s holding up.</p><p><b>What happens at nine?</b> Look in the log for requests that <i>begin</i> around nine and take long. There it is: <code>GET /reports/daily.csv</code>, somebody’s scheduled it. It’s an <code>async def</code>, and inside there’s an ordinary database driver or <code>requests.get</code>, and that one doesn’t give the thread back.</p><p><b>Prove it.</b> Start the service on your machine, call the report, and in a second window <code>/health</code>. If that one hangs as well, you’ve got it. It takes five minutes, and after that nobody has to believe you.</p><p><b>Today.</b> Turn <code>async def</code> into <code>def</code> for this one function. FastAPI then runs it in a pool of threads, and the others go on. That’s one word, and it can go out today. And have the scheduled job at 5 in the morning.</p><p><b>Properly.</b> A report that takes ten minutes doesn’t belong in a request at all. A job makes it, puts it into storage, and the address gives out the finished file.</p><p><b>And so that it doesn’t come back:</b> a check in the pipeline for blocking calls inside <code>async def</code> (ruff has rules for that), and an alarm on how long <code>/health</code> takes, not only on whether it answers.</p>` }
});

AW('B2', {
words: [
 ['Query plan, EXPLAIN ANALYZE', 2, 'How the database wants to do it, and how it really went.'],
 ['Full table scan, sequential scan', 1, 'Reading all of it, from the first page to the last.'],
 ['Index, composite index', 3, 'A sorted copy of a few columns, and the order of the columns matters.'],
 ['N + 1', 4, 'One query for the list, and then one more for each row in it.'],
 ['ORM', 4, 'A library that makes objects out of rows, and queries out of loops.'],
 ['Keyset pagination, cursor', 5, 'Go on after the last one that you’ve seen, instead of skipping.'],
 ['Race condition, upsert', 6, 'Two do it at the same moment; and one command that inserts or changes.'],
 ['Multi-tenancy, row-level security', 7, 'Many customers in one table, and a rule that keeps them apart.'],
 ['Page, buffer cache', 8, 'The 8 kilobytes in which everything’s read, and the ones that are in memory already.'],
 ['Hash join, nested loop, merge join', 12, 'Three ways to bring two tables together.'],
 ['Cardinality estimate, statistics', 14, 'How many rows it expects, and what it bases that on.'],
 ['Selectivity', 10, 'How small a part of the table is left over.']],
real: `<p>“The page is slow.” First you find out <i>which</i> query it is, and you don’t guess. PostgreSQL can keep count, if the extension <code>pg_stat_statements</code> is turned on (it has to be loaded when the server starts):</p>
${c(`SELECT calls, rows,
  round(total_exec_time) AS total,
  round(mean_exec_time) AS avg,
  left(query, 60) AS query
FROM pg_stat_statements
ORDER BY total_exec_time DESC
LIMIT 10;`)}
<p>Sort by the <i>total</i>. A query of 3 milliseconds that runs two million times a day is worse than one of four seconds at night.</p>
<p>And then you look at the plan. This one’s real: two million orders, and we’d like the last twenty of one customer.</p>
${c(`EXPLAIN ANALYZE
SELECT id, total_cents
FROM shop_orders
WHERE customer_id = 4711
ORDER BY created_at DESC LIMIT 20;

-- before (shortened)
Parallel Seq Scan on shop_orders
    (actual rows=12.33 loops=3)
  Filter: (customer_id = 4711)
  Rows Removed by Filter: 666654
  Buffers: hit=12244 read=4423
Execution Time: 64.060 ms

CREATE INDEX CONCURRENTLY
  shop_orders_cust ON shop_orders
  (customer_id, created_at DESC);

-- after (shortened)
Index Scan using shop_orders_cust
    (actual rows=20.00 loops=1)
  Buffers: hit=13 read=10
Execution Time: 0.215 ms`)}
<p>How do you read that? From the inside out. <b>Rows Removed by Filter</b> is the line that gives it away: each of the three workers looked at 666,654 rows in vain. (With <code>loops=3</code>, all numbers are per round.) <b>Buffers</b> says how many pages it touched, 16,667 before and 23 afterwards, and that’s a more honest number than the time, because it doesn’t depend on what’s in memory. And compare the rows that it <i>expected</i> with those that it got. If it’s off by a factor of a hundred, the plan was made for a different table.</p>
<p>And it isn’t for free. This index is 60 megabytes beside a table of 130, and each new order has to go in there, too. So before you make one, look whether there’s one that only needs a column more.</p>`,
ticket: { title: 'The orders page takes eleven seconds for our biggest customer', from: 'From customer success, Tuesday', text: '“For everybody else it opens at once. For Brightline it’s eleven seconds, and since last week it times out sometimes. They’ve got a review with us on Friday.”',
 done: ['The page opens in under half a second for Brightline, measured in production.', 'You can show the plan from before and after.', 'It’s noticed by you and not by a customer the next time.'],
 answer: `<p><b>Reproduce it with their number.</b> Not with your test customer, he’s got twelve orders. Count the queries first. If the page sends 201 of them, it isn’t a slow query, it’s N + 1, and no index will help.</p><p><b>Say it’s one, with 10.8 seconds.</b> Take it out of <code>pg_stat_statements</code> or the log, and run <code>EXPLAIN ANALYZE</code> with Brightline’s id, on a copy or on a read replica. Why there? Because it really runs the query. And with an <code>UPDATE</code> you’d put <code>BEGIN</code> and <code>ROLLBACK</code> around it.</p><p><b>What do you see?</b> Something like “expected 40 rows, got 900,000”. The database took the plan that’s good for a small customer: 900,000 times into the index, and then sort. So there are two things to look at. Are the statistics fresh (<code>ANALYZE</code>)? And is there an index that gives them out already sorted, <code>(customer_id, created_at DESC)</code>? Then it can stop after twenty.</p><p><b>Is it the page number?</b> If they’re jumping to page 400, no index will save you. Then it’s “after this one” instead of “skip 8,000”.</p><p><b>Put it in without stopping anybody:</b> <code>CREATE INDEX CONCURRENTLY</code>, with a <code>lock_timeout</code>, and not at noon. Look at the plan in production afterwards. Then call the colleague, before Friday: “It was eleven seconds, now it’s 0.2. It hit them first because they’re the largest.”</p><p><b>And from now on</b> there’s a chart with the slowest queries by customer, and a test with a customer who’s got a million orders. Small test data is why nobody noticed.</p>` }
});

AW('B3', {
words: [
 ['ACID, transaction', 1, 'All of it or nothing, and it stays.'],
 ['Constraint, foreign key, CHECK', 2, 'Rules that the database itself keeps, for everybody.'],
 ['Bitemporal, as-of query', 4, 'When it was true, and since when we’ve known it.'],
 ['Event sourcing, projection', 5, 'Store what happened, and work out the rest from it.'],
 ['GDPR, right to erasure, crypto-shredding', 6, 'Somebody wants to be forgotten, and you throw away the key.'],
 ['Zero-downtime migration, expand and contract', 7, 'Change a table while ten servers are using it.'],
 ['Backfill, resumable job', 8, 'Filling a new column in pieces, so that it can be interrupted.'],
 ['Normalization, third normal form', 9, 'Each fact’s written down in one place.'],
 ['ER diagram, one-to-many, join table', 10, 'The things and how they’re related, as a picture.'],
 ['Serializable, two-phase locking', 11, 'As if they’d gone one after the other.'],
 ['Deadlock, phantom', 12, 'Two who wait for each other, and a row that wasn’t there a moment ago.'],
 ['Isolation level, read committed', 13, 'How much you see of what others are doing.'],
 ['MVCC, snapshot, write skew', 14, 'Versions instead of waiting, and the mistake that’s still possible.'],
 ['Optimistic locking', 15, 'Hope, look at the end, and do it again if need be.']],
real: `<p>“Which isolation level are you on?” In PostgreSQL it’s <b>read committed</b>, unless somebody’s changed it. Each single command sees what had been committed when it began. So two <code>SELECT</code>s in the same transaction can give you different answers. That’s enough for most things, as long as the decision is made <i>in</i> the command:</p>
${c(`-- wrong: read, decide in the program, write
SELECT seats FROM shows WHERE id = 7;    -- 1
UPDATE shows SET seats = 0 WHERE id = 7;

-- right: decide while writing
UPDATE shows SET seats = seats - 1
WHERE id = 7 AND seats > 0
RETURNING seats;     -- no row: sold out

-- right, if it takes several steps
BEGIN;
SELECT * FROM shows WHERE id = 7 FOR UPDATE;
...
COMMIT;`)}
<p>And if the rule goes over several rows (“at least one doctor’s on duty”), you take <code>SERIALIZABLE</code>. Then the database refuses one of the two at the end, and your program has to be ready for that. The code is always <code>40001</code>:</p>
${c(`async function inTx(work, tries = 5) {
  for (let i = 1; ; i++) {
    const db = await pool.connect();
    try {
      await db.query(
        'BEGIN ISOLATION LEVEL SERIALIZABLE');
      const r = await work(db);
      await db.query('COMMIT');
      return r;
    } catch (e) {
      await db.query('ROLLBACK');
      const again = e.code === '40001'
                 || e.code === '40P01';
      if (!again || i === tries) throw e;
      await sleep(Math.random() * 50 * 2 ** i);
    } finally { db.release(); }
  }
}`)}
<p>(<code>40P01</code> is a deadlock.) And so <code>work</code> may only talk to the database. If it sends a mail, that one’s gone twice.</p>
<p>The transactions should be short. One that’s open and doing nothing holds its locks, and a migration behind it waits, and everybody behind the migration does, too. So set <code>idle_in_transaction_session_timeout</code>, to 30 seconds for instance.</p>`,
ticket: { title: 'Two invoices with the number 2026-01187', from: 'From accounting, Monday', text: '“Two different customers have an invoice with the same number. The tax advisor says that it can’t be, and that there mustn’t be any gaps, either. Please have a look how many there are.”',
 done: ['You know how many there are, and since when.', 'It can’t happen any more, no matter which program writes it.', 'It’s clear what happens with the ones that are out already, and accounting has decided it.'],
 answer: `<p><b>How many?</b> <code>SELECT number, count(*) FROM invoices GROUP BY number HAVING count(*) > 1</code>. Say there are 14, and all of them were made within a second of each other.</p><p><b>So you know what it is</b> before you’ve seen the code. It says <code>SELECT max(number) + 1</code>, and then <code>INSERT</code>. Two at the same moment both read 1186.</p><p><b>Why not simply a sequence?</b> It’d never give out the same one twice. But it can leave gaps: a number that’s been drawn isn’t given back if the transaction’s rolled back. And accounting wants none. So you take a small table with one row per year, and in the same transaction as the invoice: <code>UPDATE counters SET n = n + 1 WHERE year = 2027 RETURNING n</code>. The second one waits until the first is done. If the first one’s rolled back, so is its number. The price: invoices are written one after the other. With a few per second, nobody will notice. Keep that transaction short, and draw the number last.</p><p><b>And the rule goes into the database:</b> <code>UNIQUE (number)</code>. Only that protects you from the next program that somebody writes. It can’t be put in as long as the 14 are there. So clean up first, or make it for everything from today on, with a partial index.</p><p><b>And the 14?</b> Don’t change them quietly. They’re with customers, and in somebody’s tax return. Give accounting the list, with both customers, dates and sums, and let them decide. Mostly they’ll cancel one and write a new one. You build the button for it, if they need it.</p><p><b>And a test</b> that makes fifty at the same time, and looks at whether they’re 1 to 50.</p>` }
});

AW('B4', {
words: [
 ['Declarative UI, component', 1, 'Describe how it should look, and the library changes the page.'],
 ['Immutability, state', 2, 'Make a new object instead of changing the old one, or nothing happens.'],
 ['Derived state, single source of truth', 3, 'What you can work out isn’t stored.'],
 ['Key, reconciliation', 4, 'The name of a row, by which React recognizes it.'],
 ['useEffect, cleanup', 5, 'Reaching out into the world, and how to undo it.'],
 ['Server state, stale-while-revalidate', 6, 'The copy of what’s on the server, shown at once and renewed behind the scenes.'],
 ['Optimistic update, rollback', 6, 'Show it as if it had worked, and take it back if it didn’t.'],
 ['Polling, SSE, WebSocket', 7, 'Keep asking, let him tell you, or talk in both directions.'],
 ['Streaming, framing', 8, 'It comes in pieces, and the cut is never where you’d like it.'],
 ['Accessibility, a11y, WCAG', 9, 'Everybody can use it, also without a mouse or without seeing it.'],
 ['ARIA, live region, screen reader', 10, 'What a page sounds like, and how it says that something’s changed.'],
 ['Lighthouse, axe, audit', 11, 'Programs that find a part of the mistakes.']],
real: `<p>“The website feels slow” is a feeling, and there are three numbers for it. Google calls them the <b>Core Web Vitals</b>, and they’re measured for real visitors. Each one should be good for at least three quarters of them, on phones and on desktops separately.</p>
<table class="tb"><tr><th>Name</th><th>What</th><th>Good</th></tr>
<tr><td>LCP</td><td>until the largest thing on the page is there</td><td>2.5 s</td></tr>
<tr><td>INP</td><td>until something happens after a click</td><td>200 ms</td></tr>
<tr><td>CLS</td><td>how much everything jumps around</td><td>0.1</td></tr></table>
<p>You can measure them for your own visitors with a small library:</p>
${c(`import { onCLS, onINP, onLCP } from 'web-vitals';
const send = m => navigator.sendBeacon('/vitals',
  JSON.stringify({ name: m.name, value: m.value,
    page: location.pathname }));
onCLS(send); onINP(send); onLCP(send);`)}
<p>Lighthouse on your own computer is good for trying things out. But nobody’s clicking there, so it can’t measure INP at all. And your computer isn’t a three-year-old phone on a train.</p>
<p>And this is what fetching looks like in most newer projects. Nobody writes it by hand with <code>useEffect</code> any more, because of all the questions from page 6:</p>
${c(`const { data, isPending, error } = useQuery({
  queryKey: ['jobs', filter],
  queryFn: ({ signal }) =>
    api('/jobs?f=' + filter, { signal }),
  staleTime: 30_000,
});
if (isPending) return <JobsSkeleton rows={8} />;
if (error) return <Problem retry={refetch} />;`)}
<p>Three states, and each has its picture. In a review, somebody always asks about the third one.</p>`,
ticket: { title: 'It jumps exactly when I want to press', from: 'From a customer, through support', text: '“On my phone I wanted to press ‘Cancel’, and then something got inserted at the top, and I pressed ‘Order’. Now I’ve got two sofas. That’s happened to my wife as well.”',
 done: ['On this page, CLS is under 0.1 for three quarters of the visitors on phones, a week after the release.', 'The button that costs money can’t be hit by accident any more.', 'She’s got her money back.'],
 answer: `<p><b>First the sofa.</b> Support cancels it, today, without a discussion.</p><p><b>See it yourself.</b> In the browser’s developer tools, set the network to slow, and take the width of a phone. Record while it’s loading. And there it comes: a banner with the delivery time, after 1.8 seconds, above the buttons. And the product picture doesn’t have a height, so everything beneath it slides down when it’s there.</p><p><b>The fix for jumping</b> is nearly always the same one: reserve the space beforehand. <code>width</code> and <code>height</code> on pictures. A gray box of the right height for the banner. And what comes later isn’t put in above what somebody’s just looking at.</p><p><b>And the mistake beneath it.</b> Why does <i>one</i> press buy a sofa? “Order” and “Cancel” are next to each other and look the same. Move them apart. And with something that costs money, there’s a second step, or five minutes in which you can undo it. And an idempotency key, so that a nervous double press doesn’t make two.</p><p><b>How do you know that it helped?</b> Not on your phone. Look at CLS for this page, for real visitors on phones, for a week. And a test in the browser that loads the page slowly and measures how far the button moved.</p>` }
});

AW('B5', {
words: [
 ['Unit, integration, end-to-end test', 1, 'One function, a few parts together, or all of it through the browser.'],
 ['Equivalence class, boundary value', 3, 'Groups that behave alike, and the edges between them.'],
 ['Code coverage', 4, 'Which lines have run. Not which ones are right.'],
 ['Mutation testing', 5, 'Break the program on purpose, and see if a test notices.'],
 ['Property-based testing, fuzzing', 6, 'Chance makes up the cases, and you say what’s always true.'],
 ['Shrinking, minimal reproduction', 7, 'The smallest case in which it still goes wrong.'],
 ['Deterministic, seed', 8, 'The same again, every time.'],
 ['Stub, mock, fake, test double', 9, 'A stand-in for the clock, the mail or the payment company.'],
 ['Flaky test', 10, 'Sometimes green and sometimes red, and nobody’s changed anything.'],
 ['Bisect, root cause', 11, 'Halving until you’ve got it, instead of trying things.'],
 ['Build artifact, provenance', 12, 'The result belongs to exactly this version.'],
 ['TDD, regression test', 1, 'The test first, and one for each mistake that there’s ever been.']],
real: `<p>At work, many people think of the browser when they hear “test”. A widely used tool for that is Playwright. Here’s the same test twice. The first one breaks every other week, and nobody knows why.</p>
${c(`// breaks
await page.click('div.sc-1x > button:nth-child(2)');
await page.waitForTimeout(2000);
expect(await page.locator('.msg').isVisible())
  .toBe(true);

// holds
await page.getByRole('button',
  { name: 'Save' }).click();
await expect(page.getByText('Saved'))
  .toBeVisible();`)}
<p>What’s different? The second one looks for what a person sees, so a new color or an extra box doesn’t bother it. And it doesn’t wait for two seconds, but <i>until it’s there</i>. <code>expect(…).toBeVisible()</code> tries again and again until the time’s up. In the first one, it looks once, and if it was a moment too early, it’s red.</p>
<p>And what else belongs to it?</p>
<ul><li>Each test makes its own user and its own data. Then they can run in any order, and next to each other.</li>
<li>What doesn’t belong to you isn’t tested along with it. The payment company’s answer comes from you: <code>page.route('**/pay', r =&gt; r.fulfill({ json: ok }))</code>.</li>
<li>In the pipeline, on the first retry, it records everything that happened (<code>trace: 'on-first-retry'</code>). Then you can look at it, step by step, instead of guessing.</li>
<li>And there are few of them. Ten for the ways on which money’s earned. The rest is tested further down, where it takes milliseconds.</li></ul>
<p>And this is how a property looks with a library, here fast-check for TypeScript:</p>
${c(`test('what goes in comes out again', () => {
  fc.assert(fc.property(fc.array(fc.record({
    name: fc.string(), cents: fc.integer() })),
    rows => {
      expect(parseCsv(toCsv(rows))).toEqual(rows);
    }));
});
// Counterexample: [[{"name":"\\"","cents":0}]]
// { seed: 1837, path: "4:1:0" }`)}`,
ticket: { title: 'We just press “run again” now', from: 'From a colleague, in the retro', text: '“One in three builds is red, and after the second or third try it’s green. We’ve all got used to it. On Monday there was a real bug in there, and we pressed ‘run again’ until it was gone.”',
 done: ['Of a hundred builds on the same commit, at least ninety-nine have the same result.', 'A red build means something again, and everybody acts like it.', 'Tests that flicker are found by a program and not by annoyance.'],
 answer: `<p><b>Count first.</b> Which ones are they? Take the results of the last 500 builds and list for each test how often it was red and then green on the same commit. It’s hardly ever “all of them”. Mostly, six tests are behind nearly everything.</p><p><b>Today:</b> those six go into a list of their own. They still run, but don’t stop anybody. And each gets a name and a date, two weeks from now. If it isn’t repaired by then, it’s deleted. That’s hard, but a test that nobody believes is worse than none.</p><p><b>And then one after the other.</b> Let it run two hundred times by itself. Is it still green? Then it’s another test that’s leaving something behind: run them in random order, and note the seed. Is it red now and then? Then look at the recording. It’s nearly always one of these: it waits for a time instead of for something; it uses the real clock, and it’s midnight somewhere; two tests use the same user; the order of a list was never promised; the other side’s on the internet.</p><p><b>Monday’s bug.</b> Look at that one especially. “Green on the third try” can also mean that the <i>program</i> has a race, and the customers have it, too, one time in three. So never fix a flickering test until you know which of the two it is.</p><p><b>And so that it stays that way:</b> new tests run twenty times before they’re let in. “Run again” stays possible, but it asks for a reason. And the share of flickering builds is on the same page as the other numbers of the team.</p>` }
});

AW('B6', {
words: [
 ['Threat model', 1, 'What should be true, what can the other one do, and what are you relying on.'],
 ['Authentication, authorization', 2, 'Who are you, and may you do this.'],
 ['IDOR, broken access control', 2, 'Change the number in the address, and see somebody else’s invoice.'],
 ['JWT, claims, signature', 3, 'A letter with a seal that the browser carries around.'],
 ['Algorithm confusion, alg none', 4, 'The token says itself how it wants to be checked.'],
 ['Session, revocation, denylist', 5, 'How you take back what you’ve given out.'],
 ['OAuth 2, OpenID Connect, PKCE, SSO', 6, 'Logging in with somebody else, without giving away the password.'],
 ['Refresh token rotation', 7, 'Each one works once, and so a thief’s noticed.'],
 ['Webhook signature, HMAC', 8, 'How you know that the message is really from him.'],
 ['Password hashing, salt, Argon2, bcrypt', 10, 'Slow on purpose, and different for everybody.'],
 ['Replay attack, nonce', 12, 'A real message, sent a second time.'],
 ['CSRF, confused deputy, SSRF', 13, 'Somebody who’s allowed to does it for somebody who isn’t.'],
 ['Injection, XSS, SQL injection', 14, 'Data that suddenly is a program.'],
 ['PII, audit log, redaction', 15, 'What’s in the log, and what mustn’t be.'],
 ['OWASP Top 10', 1, 'The best-known list of what goes wrong on the web.']],
real: `<p>Here’s the cookie with which most sites should keep somebody logged in. In interviews, people like to ask about each single word.</p>
${c(`Set-Cookie: __Host-sid=u8Xb...; Secure; HttpOnly;
  SameSite=Lax; Path=/; Max-Age=28800`)}
<table class="tb"><tr><th>Word</th><th>What for</th></tr>
<tr><td><code>Secure</code></td><td>only over https</td></tr>
<tr><td><code>HttpOnly</code></td><td>no script on the page can read it</td></tr>
<tr><td><code>SameSite</code></td><td>other sites can’t simply send it along</td></tr>
<tr><td><code>__Host-</code></td><td>no subdomain can slip you a different one</td></tr></table>
<p>The value’s random, at least 128 bits, and means nothing. What it stands for is on the server. After logging in there’s a <i>new</i> one, or somebody could have given Ana one beforehand that he knows. And logging out deletes it on the server and not only in the browser. And it doesn’t belong in <code>localStorage</code>. Every script on the page can read that, including the one from the chat widget.</p>
<p>And it has to end at some point, both after a while without activity and altogether. For ordinary applications, the American guideline NIST SP 800-63B gives as upper limits: with two factors, at most 24 hours altogether, and one hour without doing anything.</p>
<p>And this is the line that matters most in any program with more than one customer. The check’s in the query, so there’s no way to forget it:</p>
${c(`-- instead of:  WHERE id = $1
SELECT * FROM invoices
WHERE id = $1 AND tenant_id = $2;   -- $2 from
                     -- the session, never from
                     -- the request`)}
<p>On OWASP’s list for 2025, that’s the very first point, broken access control. Then come wrong settings, and in third place what you get from others: your packages and how they’re built.</p>`,
ticket: { title: 'I can see somebody else’s invoice', from: 'From a customer, by mail to info@, Friday, 4:40 p.m.', text: '“Just so you know: if I change the number in the address of my invoice, I see the invoices of other people. With their addresses. I tried three. What are you going to do about it?”',
 done: ['It’s closed, tonight, for all addresses of this kind and not only for this one.', 'You know who’s seen what, as far as the logs go.', 'Those who have to decide whether the customers and the authorities have to be told know about it today.'],
 answer: `<p><b>Take it seriously, at once.</b> Try it with two accounts of your own. Two minutes. If it’s true, it’s no longer a ticket, it’s an incident. Tell your boss and whoever’s responsible for data protection, now and not on Monday. In many places, there’s a deadline for telling the authorities, and it begins to run when you find out. In the EU it’s 72 hours. Whether it applies to you isn’t yours to decide. That’s why they have to know.</p><p><b>Close it.</b> One line in the query, with the customer from the session. If that takes longer than an hour, switch the address off. A Friday evening without invoices is bearable. Somebody else answers <code>404</code>, as if it didn’t exist.</p><p><b>It’s never just one.</b> Whoever forgot it here forgot it somewhere else, too. Go through the list of all addresses with a number in them: PDF, attachments, the API for the app, the export. Write a test that goes through all of them: log in as A, ask for everything that belongs to B, expect 404 each time.</p><p><b>Who’s seen what?</b> The access logs: requests for invoices whose customer isn’t the one who was logged in. Save those logs somewhere before they’re deleted after 30 days. Perhaps it’s only the three. Perhaps there’s somebody in there with 40,000 in one night.</p><p><b>Answer him,</b> tonight, by a person. “You’re right. Thank you for telling us. It’s been closed since 7:20 p.m. Please delete what you’ve saved.” No threats! He’s done you a favor. And put up an address for such messages, a <code>security.txt</code>, so that the next one doesn’t land in info@.</p><p><b>And next week</b> a postmortem, and a rule in one place: nobody can query this table without a customer. Row-level security in the database does exactly that.</p>` }
});
}
