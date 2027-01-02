// The cloud, W3: DynamoDB (CP-0059). Written from: Elhemali and others, Amazon DynamoDB (USENIX ATC 2022), and the developer guide's pages on core components, read and write units, partition keys, adjacency lists, optimistic locking and global secondary indexes.
{
const { run, runjs, more, a, ask, box, c, tab } = window.BOOKKIT;
NEWREF('ddb22', 'Elhemali and others, Amazon DynamoDB (USENIX ATC 2022)', 'https://www.usenix.org/system/files/atc22-elhemali.pdf', 'Paper', 'Sections 3 and 4 first: what a partition is, and ten years of trouble with sharing out the work. Then 6.');
NEWREF('ddbguide', 'Amazon DynamoDB, Developer Guide', 'https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/HowItWorks.CoreComponents.html', 'Documentation', 'Core components, then the pages on read and write operations, and on partition key design.');
window.NEWMOD('W3', {
 level: 'L15', title: 'DynamoDB, and tables designed from questions', track: 'Cloud', reads: ['ddb22', 'ddbguide', 'dynamo07'],
 gate: ['All checks in the page pass.', 'You have designed one table for a service of your own, and each question on your list is answered by a single request.'],
 viva: { q: '', points: ['The partition key is hashed and decides where; the sort key orders what’s in there', 'The questions come first; each becomes a get or a query on the table or on an index', 'Limits per partition: 3,000 read and 1,000 write units a second; one key can’t be split, so hot keys need suffixes', 'Three copies in three zones, a leader, two of three to write; eventual reads from any copy cost half', 'Conditions instead of read-then-write; versions; transactions for two items, at twice the price', 'When not: questions that nobody knows yet, many joins, reports'] },
 ex: {
  'W3-1': { code: { contract: `<code>makeTable()</code> → <code>{put(item, cond), get(pk, sk), query(pk, options)}</code>. An item is an object with the texts <code>pk</code> and <code>sk</code>; together they name it. <code>put</code> stores a <i>copy</i> and replaces an older item with the same name; it returns <code>true</code>, or, if <code>cond</code> isn’t met, changes nothing and returns <code>false</code>: <code>{absent: true}</code> wants no such item to exist, <code>{version: n}</code> wants one whose <code>version</code> is n. <code>get</code> returns a copy or <code>null</code>. <code>query</code> returns <code>{items, next}</code>, all with this <code>pk</code>, ordered by <code>sk</code> (compared with <code>&lt;</code>). Options, all of them optional: <code>begins</code>, the start of <code>sk</code>; <code>from</code> and <code>to</code>, both included; <code>desc</code>, the other way round; <code>after</code>, go on behind this <code>sk</code> in the direction of the walk; <code>limit</code>, at most so many. <code>next</code> is the <code>sk</code> of the last one given if there are more, and otherwise <code>null</code>.`,
   stub: `function makeTable() {\n  const rows = [];\n  return {\n    put(item, cond = {}) { rows.push(item); return true; },\n    get(pk, sk) { return null; },\n    query(pk, { begins, from, to, desc, after, limit } = {}) { return { items: [], next: null }; }\n  };\n}\n`,
   tests: [
    ['Put, get, replace', () => { const t = makeTable(), x = { pk: 'a', sk: '1', n: 1 }; t.put(x); x.n = 9; const y = t.get('a', '1'); y.n = 8; const z = t.get('a', '1').n; t.put({ pk: 'a', sk: '1', n: 2 }); return z === 1 && t.get('a', '1').n === 2 && t.query('a').items.length === 1 && t.get('a', '2') === null && t.get('b', '1') === null }],
    ['In order, and only from this drawer', () => { const t = makeTable(); for (const [p, s] of [['a', 'c'], ['b', 'a'], ['a', 'a'], ['a', 'b'], ['a#', 'z']]) t.put({ pk: p, sk: s }); const q = t.query('a'); return q.items.map(x => x.sk).join() === 'a,b,c' && q.next === null && t.query('a', { desc: true }).items.map(x => x.sk).join() === 'c,b,a' && t.query('zz').items.length === 0 }],
    ['How it begins, and from where to where', () => { const t = makeTable(); for (const s of ['INFO', 'ORDER#2026-12-30', 'ORDER#2027-01-02', 'ORDER#2027-01-05', 'REVIEW#1']) t.put({ pk: 'u', sk: s }); return t.query('u', { begins: 'ORDER#' }).items.length === 3 && t.query('u', { from: 'ORDER#2027-01-02', to: 'ORDER#2027-01-05' }).items.length === 2 && t.query('u', { begins: 'ORDER#', desc: true, limit: 1 }).items[0].sk === 'ORDER#2027-01-05' }],
    ['Page by page', () => { const t = makeTable(); for (let i = 0; i < 7; i++) t.put({ pk: 'u', sk: String(i) }); const walk = desc => { let after, out = [], n = 0; do { const q = t.query('u', { limit: 3, after, desc }); out.push(...q.items.map(x => x.sk)); after = q.next; n++ } while (after !== null && n < 9); return out.join('') + n }; return walk(false) === '01234563' && walk(true) === '65432103' && t.query('u', { limit: 7 }).next === null }],
    ['Only if', () => { const t = makeTable(), a = t.put({ pk: 'a', sk: '1', version: 1 }, { absent: true }), b = t.put({ pk: 'a', sk: '1', version: 7 }, { absent: true }), c = t.put({ pk: 'a', sk: '1', version: 2, by: 'ana' }, { version: 1 }), d = t.put({ pk: 'a', sk: '1', version: 2, by: 'ben' }, { version: 1 }), e = t.put({ pk: 'x', sk: 'x', version: 1 }, { version: 0 }); return a && !b && c && !d && !e && t.get('a', '1').by === 'ana' && t.get('x', 'x') === null }]] } },
  'W3-2': { code: { contract: `<code>readUnits(sizes, {kind, mode})</code>: <code>sizes</code> are the bytes of the items that are read. With <code>kind: 'get'</code> each is rounded up to 4,096 bytes by itself, and an item that doesn’t exist has size 0 and still counts as one step. With <code>kind: 'query'</code> they’re added up first, and the sum is rounded up once (nothing found: one step). Each step costs 1 with <code>mode: 'strong'</code>, 0.5 with <code>'eventual'</code> and 2 with <code>'transaction'</code>. <code>writeUnits(before, after, {transaction})</code>: the larger of the two sizes (0 stands for “doesn’t exist”), rounded up to 1,024 bytes, at least one step, and twice that in a transaction. <code>partitionsFor({bytes, readsPerSecond, writesPerSecond})</code>: how many partitions at least, if each holds 10 GB (10 · 2<sup>30</sup> bytes) and takes 3,000 read units and 1,000 write units a second, both at the same time as shares of one whole. The work needs <code>reads / 3000 + writes / 1000</code> of a partition. Return the larger of the two needs, rounded up, and at least 1.`,
   stub: `function readUnits(sizes, { kind, mode }) {\n  return sizes.length;\n}\nfunction writeUnits(before, after, { transaction = false } = {}) {\n  return 1;\n}\nfunction partitionsFor({ bytes, readsPerSecond, writesPerSecond }) {\n  return 1;\n}\n`,
   tests: [
    ['One item', () => { const g = (n, mode) => readUnits([n], { kind: 'get', mode }); return g(3500, 'strong') === 1 && g(10000, 'strong') === 3 && g(4096, 'strong') === 1 && g(4097, 'eventual') === 1 && g(100, 'eventual') === .5 && g(100, 'transaction') === 2 && g(0, 'strong') === 1 }],
    ['Two by themselves, or together', () => { const s = [1500, 6500]; return readUnits(s, { kind: 'get', mode: 'strong' }) === 3 && readUnits(s, { kind: 'query', mode: 'strong' }) === 2 }],
    ['1,500 tiny ones', () => readUnits(Array(1500).fill(64), { kind: 'query', mode: 'eventual' }) === 12 && readUnits([], { kind: 'query', mode: 'strong' }) === 1],
    ['Writing', () => writeUnits(0, 500) === 1 && writeUnits(0, 1600) === 2 && writeUnits(300 * 1024, 300 * 1024 + 1) === 301 && writeUnits(5000, 0) === 5 && writeUnits(0, 500, { transaction: true }) === 2 && writeUnits(2048, 10) === 2],
    ['How many drawers', () => partitionsFor({ bytes: 1, readsPerSecond: 0, writesPerSecond: 0 }) === 1 && partitionsFor({ bytes: 25 * 2 ** 30, readsPerSecond: 10, writesPerSecond: 10 }) === 3 && partitionsFor({ bytes: 1, readsPerSecond: 7500, writesPerSecond: 2000 }) === 5]] } },
  'W3-3': { code: { contract: `<code>transact(store, ops)</code>. <code>store</code> is a <code>Map</code> from names to items. Each of the <code>ops</code> is <code>{type, key, item, cond}</code>, with the type <code>'put'</code>, <code>'delete'</code> or <code>'check'</code> (which changes nothing). <code>cond</code> may be missing, or <code>'absent'</code>, <code>'exists'</code>, or a function that gets the item (or <code>undefined</code>) and says yes or no. All conditions are judged on the store as it was <i>before</i>. If all are met, do all the ops and return <code>{ok: true}</code>. Otherwise change nothing and return <code>{ok: false, failed}</code> with the places of all conditions that weren’t met, in order. If two ops name the same key, throw an <code>Error</code>, before anything else. <code>signUp(store, {id, email, name})</code> uses it: a user is stored under <code>USER#</code>id and the address under <code>EMAIL#</code> and the address in small letters, with <code>{userId: id}</code>, so that nobody can take either a second time. It returns <code>'ok'</code>, <code>'id taken'</code> or <code>'email taken'</code> (if both: <code>'id taken'</code>).`,
   stub: `function transact(store, ops) {\n  for (const o of ops) if (o.type === 'put') store.set(o.key, o.item);\n  return { ok: true };\n}\nfunction signUp(store, { id, email, name }) {\n  return 'ok';\n}\n`,
   tests: [
    ['All of them', () => { const s = new Map([['a', { n: 1 }], ['c', { n: 3 }]]); const r = transact(s, [{ type: 'put', key: 'b', item: { n: 2 }, cond: 'absent' }, { type: 'delete', key: 'a', cond: 'exists' }, { type: 'check', key: 'c', cond: x => x.n === 3 }]); return r.ok && !s.has('a') && s.get('b').n === 2 && s.size === 2 }],
    ['Or none', () => { const s = new Map([['a', { n: 1 }]]); const r = transact(s, [{ type: 'put', key: 'b', item: {} }, { type: 'put', key: 'a', item: { n: 9 }, cond: 'absent' }, { type: 'check', key: 'z', cond: 'exists' }, { type: 'delete', key: 'q', cond: x => x === undefined }]); return !r.ok && r.failed.join() === '1,2' && s.size === 1 && s.get('a').n === 1 }],
    ['The same one twice', () => { const s = new Map(); try { transact(s, [{ type: 'put', key: 'a', item: 1 }, { type: 'check', key: 'a', cond: 'absent' }]); return false } catch (e) { return e instanceof Error && s.size === 0 } }],
    ['Nobody gets the same address twice', () => { const s = new Map(); const a = signUp(s, { id: '1', email: 'Ana@x.org', name: 'Ana' }), b = signUp(s, { id: '2', email: 'ana@X.org', name: 'Eve' }), d = signUp(s, { id: '1', email: 'new@x.org', name: 'Ben' }), e = signUp(s, { id: '1', email: 'ana@x.org', name: 'Ben' }); return a === 'ok' && b === 'email taken' && d === 'id taken' && e === 'id taken' && s.size === 2 && s.get('USER#1').name === 'Ana' && s.get('EMAIL#ana@x.org').userId === '1' }]] } },
  'W3-4': { pset: { items: [
    { q: 'An item has 20 KB. How many strongly consistent reads of this one item a second does a partition stand?', ans: 600, tol: 0, sol: '5 units each, and 3,000 / 5. It’s the example from the guide.' },
    { q: 'An order with 2.5 KB is written, and at the same time, in one transaction, a counter with 100 bytes. How many write units?', ans: 8, tol: 0, sol: '3 and 1, and twice that.' },
    { q: 'You need 40 orders of a customer, 300 bytes each, with one query and eventual consistency. How many read units?', ans: 1.5, tol: 0, sol: '12,000 bytes is 3 steps of 4 KB, and half of that.' },
    { q: 'And if you’d fetched them one by one, with 40 gets?', ans: 20, tol: 0, sol: '40 × 0.5.' },
    { q: 'A table has 12 GB, and it’s scanned once, eventually consistent, in order to find 3 items. How many read units are that? (1 GB = 1,048,576 KB)', ans: 1572864, tol: 0, sol: '12 × 1,048,576 / 4, and half of it. You pay for what’s looked at, and not for what’s found.' },
    { q: 'A concert goes on sale. 9,000 tickets a second are sold, and each sale changes the same counter of 200 bytes. Into how many items do you have to split the counter at least?', ans: 9, tol: 0, sol: '1,000 write units for a key, and each change is one. In real life, take more, because chance doesn’t share it out evenly.' },
    { q: 'And how many read units does it cost to read all 9 parts, with eventual consistency, by 9 gets?', ans: 4.5, tol: 0, sol: '9 × 0.5. Writing got cheaper to spread, and reading got dearer.' },
    { q: 'There are three copies, and two have to confirm a write. How many of the three may be gone, so that one can still write?', ans: 1, tol: 0, sol: 'Two are needed.' }] } },
  'W3-5': { rubric: { prompt: 'Write down the questions first, each with how often it’s asked. Then design the table: what goes into <code>pk</code> and <code>sk</code> for each kind of item, which index you need, and for each question the one request that answers it. Say how you make sure that a chair’s never sold twice, where it could get hot, and what this table can’t answer.', points: [
    'The questions are there first, with numbers', 'Each question is answered by one get or one query; no scan, and no loop of gets', 'A seat is an item of its own, or a show is one with conditions; selling it is a conditional write, or a transaction together with the order', 'A hold with an end: a time in the item that the condition looks at, since deletion by TTL comes later, at some point', 'A person’s bookings come from an index or from a copy, and it’s said that the index lags a little', 'The start of the sale is the hot moment: the show’s key gets all of it, the limit of 1,000 writes is named, and there’s an answer, such as a queue in front or spreading by block', 'What it can’t do is named, for example “which seats sell best on Fridays”, and where that’s answered'] } } }
}, {
why: `On one day in 2021 somebody at Amazon looked at a graph, and there were 89 million questions in a single second. They all went to one database. And each was answered in a few thousandths of a second, as if nothing was going on. It’s called DynamoDB, and you can have it, too, and if you hardly use it, it costs hardly anything. But it’s got a price of another kind. It can’t do most of what you’ve learned about databases. There are no joins. You can’t ask it just anything. You have to know your questions before you build the table, and if you get that wrong, it’s miserable. So that’s what you’ll practice here. It’s from the paper in which its makers look back at ten years of trouble, and from the developer guide.`,
order: '1 2 3 4 W3-1 5 6 7 W3-2 8 9 10 11 W3-3 12 13 W3-4 W3-5 14 v',
lesson: `
<h3>1. What it won’t do</h3>
<p>You know how it goes with PostgreSQL. You make some nice tables, and afterward you can ask anything that comes into your head. And when there’s ten times as much in it, some of the questions get slow. And nobody can tell you beforehand which ones.</p>
<p>DynamoDB has turned that around. It says: “I’ll only do a few things. But those always take the same few milliseconds, with a thousand rows and with a thousand million.” You can put something in under a name. You can get it by its name. And you can get a few that lie next to each other. That’s nearly all.</p>
<p>So there isn’t any <code>JOIN</code>. And if you ask, “which orders are over a hundred euros?”, it’ll have to read the <i>entire</i> table, each time, and you’ll pay for all of it. Why would anybody want that?</p>
<p>Because of the word “always”. If you’ve ever been woken up because a query that had been fine for two years suddenly wasn’t, you’ll know what that’s worth.</p>

<h3>2. Drawers</h3>
<p>Every item has a name, and the name has two parts. Think of a wall with thousands of drawers. The first part says which drawer, and the second part says where in the drawer. In there, they’re sorted.</p>
${c(`pk            sk
CUSTOMER#7    INFO                  name, email
CUSTOMER#7    ORDER#2026-12-30#88   42.00
CUSTOMER#7    ORDER#2027-01-02#91   17.50
CUSTOMER#9    INFO                  name, email`)}
<p>The first part’s called the <b>partition key</b>, and the second one the <b>sort key</b>. And the first one’s put through a hash, and that decides which computer has the drawer. So you have to know it exactly. “All the customers that begin with 7”, that doesn’t work, because they’re all over the place.</p>
<p>But in the drawer you can say, “everything that begins with ORDER#2027”. They’re lying next to each other. He puts his finger on the first one, and then he just goes on reading.</p>

<h3>3. First the questions</h3>
<p>So here’s the most important thing, and everybody who comes from SQL does it the other way around. Don’t think about what things <i>are</i>. Write down what you’re going to <i>ask</i>.</p>
${tab(['Question', 'How often'], [['Show me customer 7', '200 a second'], ['The ten newest orders of customer 7', '150 a second'], ['Order 91, with what’s in it', '60 a second'], ['All orders that haven’t been sent yet', 'once a minute']])}
<p>And then you build the table so that each of those is <i>one</i> request. Not two, and not a loop.</p>
<p>And if the boss comes in half a year with a fifth question? Then you’ll have to build something for it. That’s the price. And so you have to be honest. If nobody knows the questions yet, because you’re still finding out what you’re making at all, take PostgreSQL. You’ll be happier.</p>

<h3>4. All in one table</h3>
<p>There are customers, and orders, and the things in an order. So that’s three tables, isn’t it? Look at this:</p>
${run('How many requests are needed for the page “my account”, with the name on top and the two newest orders?', `
table = {}
def put(pk, sk, **rest):
    table.setdefault(pk, {})[sk] = rest
def query(pk, begins='', newest=False,
          limit=99):
    ks = sorted(k for k in table[pk]
                if k.startswith(begins))
    if newest: ks.reverse()
    return [(k, table[pk][k])
            for k in ks[:limit]]
put('CUSTOMER#7', 'INFO', name='Ana')
put('CUSTOMER#7', 'ORDER#2026-11-02#70',
    euro=9)
put('CUSTOMER#7', 'ORDER#2026-12-30#88',
    euro=42)
put('CUSTOMER#7', 'ORDER#2027-01-02#91',
    euro=17.5)
put('ORDER#91', 'INFO', to='Lisbon')
put('ORDER#91', 'ITEM#1', what='lamp')
put('ORDER#91', 'ITEM#2', what='oil')
for x in query('CUSTOMER#7', 'ORDER#',
               newest=True, limit=2):
    print(x)
print()
for x in query('ORDER#91'): print(x)
`)}
<p>“Order 91 with everything in it” is one request, because it’s all in one drawer. In SQL it would’ve been a join. Here somebody did the joining <i>beforehand</i>, when he put it away.</p>
<p>And see how the sort key’s made. The date’s first, and written from the year down to the day, so that sorting it as text puts it in the right order. And then the number, so that two orders on the same day don’t have the same name. People call this single-table design. It looks dreadful at first. You get used to it.</p>

<h3>5. From the other side</h3>
<p>“All orders that haven’t been sent yet.” Which drawer’s that in? In none. They’re spread over all the customers.</p>
<p>So you have a second wall, with the same things in it, only sorted in another way. It’s called a <b>global secondary index</b>. You say, “take what’s in the field <code>open</code> as the drawer and the date as the order”, and from then on, each time that you put something into the first wall, somebody puts a copy into the second.</p>
<p>And there’s a lovely trick. If an item doesn’t have that field, it isn’t copied. So you write <code>open: 'yes'</code> on an order that hasn’t been sent, and when it’s sent you take the field <i>off</i>. And now the second wall only has the open ones in it. Forty of them, and not four million.</p>
<p>Two things you have to know. The copy comes a moment later. So if you put something in and look at the second wall at once, it may not be there. And every copy’s a write, and you pay for it.</p>

<h3>6. Three of each</h3>
<p>What’s behind the wall? The drawers are divided into <b>partitions</b>, and a big table has thousands of them. And of each partition there are three copies, in three different buildings. One of them’s the leader. If you write something, he writes it into his diary and sends it to the other two, and when one of them has said “got it”, you get your answer. Two out of three. You know all of that. You’ve built a diary, and you’ve been through two out of three with the pen, the book and the lamp.</p>
<p>And when you read, you can choose. Ask the leader, and you’ll get what’s true. Or ask any of the three, and it costs half, and it may be a moment old. If you don’t say anything, you get the cheap one.</p>
<p>So you write, and you read right after that, and it’s not there! There are a lot of people on the internet who think that’s a bug. It’s the default.</p>

<h3>7. What does it cost?</h3>
<p>Everything’s counted in units, and you ought to be able to do that in your head. To read up to 4 KB from the leader is one unit. From anybody, it’s half a unit. To write up to 1 KB is one unit. And it’s always rounded up.</p>
<p>So four small things, one after the other, are four times rounded up. And all of them together in one request are rounded up <i>once</i>. Fifteen hundred little ones with 64 bytes each: that’s 1,500 if you get them one by one, and 24 if they’re in the same drawer.</p>
<p>And if you change one byte in something that’s 300 KB, you pay for 300. So don’t keep the counter and the long text in the same item. Somebody reads the text once, and somebody else counts up a thousand times.</p>

<h3>8. Everybody at one drawer</h3>
<p>A partition can do 1,000 writes a second, and 3,000 reads. And if there’s more, it’s split into two, and each gets half of the drawers. That works by itself. You won’t notice anything.</p>
<p>Even a single drawer can be cut in two, if it’s big and busy, somewhere between two of its sort keys. But one <i>thing</i> in a drawer can’t be. And now a concert goes on sale, and there’s one item, “tickets sold”, and nine thousand people a second want to add one to it.</p>
${run('9,000 a second, and each part can take 1,000. How many get through with 1, 9, 20 or 40 parts, if each picks one at random?', `
import random
rng = random.Random(3)
def through(parts, n=9000, most=1000):
    got = [0] * parts
    for _ in range(n):
        got[rng.randrange(parts)] += 1
    return (sum(min(g, most) for g in got),
            max(got))
print('parts  got in  most in one')
for parts in (1, 9, 20, 40):
    ok, m = through(parts)
    print(f'{parts:5}{ok:8}{m:11}')
`)}
<p>So make it into twenty: <code>SOLD#1</code>, <code>SOLD#2</code>, up to <code>SOLD#20</code>. Each one picks any of them and adds one. And whoever would like to know how many there are has to read all twenty and add them up. He’s got a little more work, so that nine thousand people have none.</p>
<p>And there’s one that you’ll walk into without noticing. “I’ll take today’s date for the drawer.” All year long it’s beautifully spread out. And at every single moment, everybody’s writing into the same one. And cutting that one in two wouldn’t help either, because the new things always go in at the end.</p>

<h3>9. Ten years of trouble</h3>
<p>In the paper they tell you how they got this wrong themselves, and I like them for that.</p>
<p>At first you ordered a number of units, and it was shared out evenly among the partitions. Then the table grew, and a partition was split because it was full. And its units were split as well, so now each half had half. And the popular things were all in one half. So people were told “too much”, although they’d paid for a lot more than they were using. And what did they do? They ordered even more.</p>
<p>So they let a partition borrow for five minutes what it hadn’t used before. And then they moved units around behind the scenes. And then, years later, they threw it all out. Now there’s <i>one</i> place that counts for the whole table, and hands out little tokens to those at the front door. You’ve built a bucket with tokens, twice by now.</p>
<p>And in the end they say what they’ve learned, and it’s this. People don’t want it to be fast. They want it to be <i>the same</i>. Always.</p>

<h3>10. Only if</h3>
<p>Read it, change it, write it back. You know what’s wrong with that by now. Somebody else has changed it in between, and his change is gone.</p>
<p>Here you say it while you’re writing. “Put this in, <i>but only if</i> there’s nothing under that name yet.” Or: “Only if the version’s still 4.” And if it isn’t, nothing happens, and you’re told. It’s called a <b>conditional write</b>, and it’s the most useful thing in the whole database.</p>
${c(`read:   seat 14C, free, version 4
write:  seat 14C, sold to Ana, version 5
        only if version = 4`)}
<p>Ben had read version 4 as well. He’s a little late, and he’s told no. So he reads it again, and sees that it’s gone, and then he’s sad, but the seat’s only been sold once.</p>
<p>And if you get no answer to your write? Just do it again. If it had worked the first time, then the version’s 5 now, and you’ll be told no, and nothing bad can happen. Only don’t tell Ana that it’s gone! Look at who has it. It may be her.</p>

<h3>11. Two at once</h3>
<p>No two people may have the same email address. In SQL you write <code>UNIQUE</code> behind it. Here only the name of an item is unique. So how would you do it?</p>
<p>Make an item whose <i>name</i> is the address. <code>EMAIL#ana@x.org</code>, and in it there’s only the number of the user. And then you put in both, the user and the address, and for both of them you say, “only if it isn’t there yet”. And they have to go in <i>together</i>. If one of them doesn’t work, neither may be there.</p>
<p>That’s a transaction, and it can do that now, for up to a hundred items. It costs twice as much, because it’s done in two rounds, and you pay for it even if the answer’s no. “Could you all do this?” “Yes.” “Then do it!” You’ve been to a wedding like that.</p>
<p>So take it when you need it, and not because it feels safer.</p>

<h3>12. Tell somebody</h3>
<p>And now there’s a new order, and somebody would like an email, and the number on the dashboard should go up, and the search ought to find it. Are you going to do all of that in the same request? And if the third one fails?</p>
<p>You write the order, and nothing else. And DynamoDB keeps a list of everything that’s been changed, in order, for 24 hours. It’s called a <b>stream</b>. And behind it there’s a little program that reads that list, and sends the email and counts up. If it falls over, it goes on where it was. And it may see something twice, so you know what you have to do there.</p>
<p>It’s the same idea as the outbox from the module about queues. Only that somebody’s built the box for you already. The next module’s about those little programs.</p>

<h3>13. And when not?</h3>
<p>Somebody at an interview asks you, “Why not DynamoDB?”, and if you can’t think of anything, he won’t believe the rest either.</p>
<p>If the questions change every week. If people want to look at things from all sides, with filters and sums and “by region and by month”. If it’s ten thousand rows, and they’ll always be ten thousand rows. If everything hangs together with everything else. Then PostgreSQL will do all of it, and on one computer, and you’ll understand it in two years as well.</p>
<p>And if you know your questions, and there are a great many of them, and it has to be the same on the day when it’s all over the news. Then this.</p>
<p>And lots of people have both. The orders are in here, and every night they’re copied somewhere where one can ask them anything.</p>
${more(`${a('https://www.usenix.org/system/files/atc22-elhemali.pdf', 'The paper')}, and you can read all of it now, and ${a('https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/bp-partition-key-design.html', 'the guide about good partition keys')}. And there’s a version of DynamoDB that runs on your own computer for nothing. Look for “DynamoDB local”.`)}

<h3>14. Saying it out loud</h3>
${ask('How do you design a DynamoDB table?', 'From the access patterns. I list the questions with their rates, and choose a partition key that’s known in each of them and spreads the load, and a sort key that puts together what’s read together, often with a prefix for the type and then a date. What doesn’t fit gets a global secondary index, sparse if it can be. Then I check each question: one get or one query. And I look for hot keys and for items that are too big.', 'A new question comes up in half a year. What do you do?')}
${ask('What happens when one key gets too much traffic?', 'The table splits partitions, and even the items under one partition key can be separated, but a single item can’t be split, and a partition takes 1,000 write units and 3,000 read units a second. So I get throttled, although the table as a whole has room. For writes I spread the key with a suffix and add up when reading. For reads I put a cache in front. And keys like today’s date are avoided from the start.', 'How do you choose the suffix so that you can still find a single item?')}
${ask('How do you prevent two people from booking the same seat?', 'The seat is an item, and selling is a conditional write: only if it’s free, or only if the version’s the one I’ve read. The second one fails and is told. If the order has to be created too, it’s a transaction with both conditions. A hold carries the time at which it ends, and the condition accepts a seat whose hold is over. I don’t rely on automatic deletion for that, since it may come much later.', 'The client gets a timeout on that write. What does it do?')}`,
project: { name: 'onetable', goal: 'One table for a booking service, in which every question is a single request and no seat is sold twice.', stages: [
 ['l3', 'the list', '<p>Take something where people book something. A cinema, a doctor, a court for tennis. Write down ten questions that your service will ask, and how often. And only then draw the wall, with real items in it, at least three of each kind.</p>', ['Beside each question is the request that answers it.', 'None of them reads the whole table.']],
 ['W3-1', 'in memory', '<p>Build it on your own little table from the exercise. Each question becomes a function with two or three lines. And then let a hundred pretend people book at the same time, and see if anybody’s sitting on somebody’s lap.</p>', ['No seat was ever sold twice, in 10,000 tries.', 'The tests don’t need AWS.']],
 ['W3-3', 'the real thing, at home', '<p>And now the same with DynamoDB local, which runs in a container. Your functions stay, and only what’s below them changes. If it’s a lot of work, you’ve put something in the wrong place.</p>', ['The same tests pass with both.', 'I printed how many units each question costs.']],
 ['l13', 'a page with a wall on it', '<p>The README has the questions, the wall, and what it costs in units for a day with a hundred thousand visits. And one paragraph: why not PostgreSQL? If you come to the conclusion that PostgreSQL would’ve been better, write that.</p>', ['My paragraph could convince somebody who disagrees.', 'I explained the table out loud, beginning with the questions.']]] },
tasks: {
'W3-1': { title: 'A wall of drawers', task: 'Build the thing itself, small. Put something in, get it out, and read what lies next to each other, also page by page. And only put it in <i>if</i>.</p><p>Five items in a drawer: a, b, c, d, e. Three at a time. The first page is a, b, c, and “next” says c. And the second page, going backward from the end?',
  hints: ['Filter first, and then sort, and then turn it around if you have to, and then skip, and then cut. In this order nothing gets in the way.', 'How do you find out whether there’s more? Take one more than you need, and don’t give it away.'],
  done: ['All checks pass.', 'I put my own ten questions to it.'] },
'W3-2': { title: 'How many units?', task: 'Somebody asks you in a meeting what it’ll cost, and you can answer. Reading, writing, and how many partitions it’ll be.</p><p>Two items, 1.5 KB and 6.5 KB. One by one: 4 and 8, so 12 KB, and that’s 3. In one go: 8 KB, and that’s 2. And then one that’s exactly 4,096 bytes, and one that’s 4,097.',
  hints: ['Write one little function that rounds up, with at least one step, and use it everywhere.'],
  done: ['All checks pass.', 'I worked out what my own table would cost in units on a busy day.'] },
'W3-3': { title: 'Both or neither', task: 'Several things at once, each with its own condition. Either all of it happens, or none of it. And with that, nobody can sign up twice with the same address.</p><p>Ana@x.org and ana@X.org. Is that the same person? For your program it ought to be. So which item has which name? And which of the two conditions tells you what went wrong?',
  hints: ['First look at all the conditions, and write down which aren’t met. Only then change anything.', 'Which place in the list fails tells <code>signUp</code> what to say.'],
  done: ['All checks pass.', 'I know what has to happen if somebody changes his address. It’s three ops.'] },
'W3-4': { title: 'With a pencil', task: 'Eight sums about units and limits.</p><p>To warm up: an item of 9 KB, from the leader. That’s 12 after rounding, so 3 units. And from anybody, it’s one and a half.',
  hints: ['Reading goes in steps of 4, and writing in steps of 1.'],
  done: ['I did all of them on paper first, and can explain the ones that I’d got wrong.'] },
'W3-5': { title: 'Row 14, seat C', task: 'A cinema chain. There are 80 cinemas, and each has 10 halls with 200 seats. People look at what’s on in their town. They look at the seats for one show. They hold some of them for ten minutes while they’re paying, and then they buy them. And they look at their own bookings. Somebody at the door scans a ticket. And once a year there’s a film for which all of it goes on sale at ten o’clock sharp.',
  hints: ['Is a show one item with 200 seats in it, or are there 200 items? Work out both. How large is it, how often is it written, and what does the condition look at?'],
  done: ['I wrote it before I looked at the list, and marked it afterwards.'] } }
});
}
