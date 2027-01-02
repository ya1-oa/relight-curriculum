// On the job, O4: APIs that others build on (CP-0065). Written from sources read to the last line: graphql.org, Learn (queries, schema, execution, response, mutations, pagination,
// schema design, performance, security, authorization, serving over HTTP); the README of DataLoader; RFC 9457, Problem Details; Google's AIP-158 (pagination) and AIP-180 (compatibility);
// Stripe, APIs as infrastructure: future-proofing Stripe with versioning; OpenAPI, Introduction.
{
const { run, runjs, more, a, ask, box, c, tab } = window.BOOKKIT, ref = window.NEWREF;
ref('gqllearn', 'GraphQL, Learn', 'https://graphql.org/learn/', 'Documentation', 'From Schemas and Types to Security. Every example can be run in the page.');
ref('dataloader', 'DataLoader, README', 'https://github.com/graphql/dataloader', 'Documentation', 'In full. And then the source, it’s one file.');
ref('rfc9457', 'RFC 9457, Problem Details for HTTP APIs', 'https://www.rfc-editor.org/rfc/rfc9457.html', 'Standard', 'Sections 1, 3 and 5.');
ref('aip158', 'Google, AIP-158 Pagination, and AIP-180 Backwards compatibility', 'https://google.aip.dev/158', 'Guide', 'Both in full. They’re short, and each rule has a reason next to it.');
ref('stripever', 'Stripe, APIs as infrastructure: future-proofing Stripe with versioning', 'https://stripe.com/blog/api-versioning', 'Article', 'In full.');

const esc = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

AW('O4', {
words: [
 ['Round trip, over-fetching, under-fetching', 1, 'There and back once; getting too much; and getting too little, so that you have to ask again.'],
 ['GraphQL, query, mutation, subscription', 2, 'The language, and the three kinds: reading, changing, and being kept up to date.'],
 ['Schema, SDL, type, non-null', 3, 'What there is, written down so that machines can read it.'],
 ['Resolver, context', 4, 'The function behind a field, and what all of them get for a request, for instance who’s asking.'],
 ['Partial response', 5, 'Some data and some errors at the same time.'],
 ['N+1 problem', 6, 'One query for the list, and then one for each thing in it.'],
 ['DataLoader, batching', 7, 'Collecting for a moment and asking once.'],
 ['Query complexity, depth limit, trusted documents', 8, 'Counting before you work, and only taking questions that you know.'],
 ['Introspection', 9, 'Asking a server for its own schema.'],
 ['REST, gRPC', 10, 'Things with addresses; and functions on other machines, with a compact format.'],
 ['Idempotent, idempotency key', 11, 'Twice has the same effect as once, and the number that makes it so.'],
 ['Offset, cursor, keyset pagination', 13, 'Counting from the front, and going on from a bookmark.'],
 ['Problem details', 14, 'The standard form for errors: type, title, status, detail.'],
 ['Breaking change, backward compatible', 15, 'After this, somebody else’s program doesn’t work any more; or it does.'],
 ['OpenAPI, Swagger, contract', 16, 'The description of an API as a file, from which the documentation, the client and the tests can be made.'],
 ['Deprecation, sunset', 16, 'Announcing that something will go, and the day on which it does.']],
real: `<p>This is the same list of orders, twice. First with plain addresses, the way that most APIs are built:</p>
${c(`curl -s "https://api.acme.test/v1/orders\\
?size=2&status=open" \\
  -H "Authorization: Bearer $TOKEN"

{ "orders": [
    { "id": "ord_81", "total_cents": 4200,
      "customer_id": "cus_7" },
    { "id": "ord_80", "total_cents": 1250,
      "customer_id": "cus_3" } ],
  "next": "b64:eyJ0IjoxNzM2..." }`)}
<p>And with GraphQL. Everything goes to one address, and the question’s in the body:</p>
${c(`curl -s https://api.acme.test/graphql \\
  -H "Content-Type: application/json" \\
  -H "Authorization: Bearer $TOKEN" \\
  -d '{"operationName": "OpenOrders",
       "variables": {"n": 2},
       "query": "query OpenOrders($n: Int!) {
          orders(first: $n, status: OPEN) {
            nodes { id totalCents
                    customer { name } }
            pageInfo { endCursor
                       hasNextPage } } }"}'`)}
<p>Give each query a name. It’s in all the logs and measurements afterwards, and “OpenOrders takes 900 ms” is something that you can work with. “POST /graphql takes 900 ms” isn’t.</p>
<p>The description of an API belongs in the repository. For plain addresses, it’s a file in the OpenAPI format, and for GraphQL it’s the schema. And in the pipeline, a tool compares it with the one from yesterday and turns red if somebody’s program would break. You’ll have built that by then.</p>
${c(`# openapi.yaml, a piece of it
paths:
  /v1/orders/{id}:
    get:
      operationId: getOrder
      parameters:
        - { name: id, in: path,
            required: true,
            schema: { type: string } }
      responses:
        "200":
          content:
            application/json:
              schema:
                $ref: "#/components/schemas/Order"
        "404":
          content:
            application/problem+json:
              schema: { $ref:
                "#/components/schemas/Problem" }`)}`,
ticket: { title: 'The start page takes six seconds', from: 'From the app team, Monday', text: '“Since we’ve been showing the last 30 orders on the start page, with the name of the customer and the driver, it takes six seconds. On our computers it’s fast. We only ask one GraphQL query, so it can’t be us.”',
 done: ['You can say how many database queries one call of the page makes, before and after.', 'The page is under half a second with real data.', 'Next time, somebody finds out before it goes live.'],
 answer: `<p><b>Count.</b> Turn on the log of the database for one single request. You’ll find one query for the 30 orders, 30 for the customers, and 30 for the drivers. That’s 61. And each of them has to go to the database and back. At 1 millisecond on your own computer nobody notices. Between two data centers it’s 90, and there you have your six seconds. So they were right, they only ask once. It’s what happens behind that.</p><p><b>Collect.</b> A loader for customers and one for drivers, created anew for <i>each</i> request and put into the context. So there are three queries: the orders, all customers at once, all drivers at once. And take out the ones that appear twice.</p><p><b>But also ask why 90 milliseconds.</b> The API’s running in one region and the database in another. Was that on purpose? Three times 90 is still a quarter of a second.</p><p><b>And so that it doesn’t come back.</b> A test that fetches the page with 30 orders and counts the queries, and turns red if there are more than, let’s say, five. Measuring the time in a test doesn’t help, since there it’s always fast. And in the dashboard, next to the time of each query, how many queries to the database it made.</p>` }
});

window.NEWMOD('O4', {
 level: 'L16', title: 'APIs that others build on', track: 'On the job', reads: ['gqllearn', 'dataloader', 'aip158', 'rfc9457', 'stripever'],
 gate: ['All checks in the page pass.', 'An API of yours has a description in a file, and the pipeline says no to a breaking change.'],
 viva: { q: '', points: ['The client says what it wants, and the answer has the same shape', 'Each field has a function behind it, and that’s where the many small queries come from', 'Collect for a moment, ask once, and a new loader for each request', 'One field can fail and the rest is still there; an exclamation mark passes the trouble upward', 'Count what a question costs before you answer it', 'A bookmark instead of a page number', 'An error says what it is in a way that a program can read', 'Adding is allowed, taking away isn’t; and what’s optional may not become required'] },
 ex: {
  'O4-1': { code: { contract: `<code>async execute(types, query, ctx)</code> → <code>{data, errors}</code>. <code>types</code> describes what there is: <code>{Query: {user: {type: 'User', resolve}}, User: {name: {type: 'String!'}, friends: {type: '[User!]!', resolve}}}</code>. <code>query</code> is a list of fields: <code>{name, args, as, fields}</code>, where only <code>name</code> has to be there. It starts with the type <code>Query</code> and an empty object. For each field, <code>resolve(parent, args, ctx)</code> gives the value, or a promise of it; if there’s no <code>resolve</code>, it’s <code>parent[name]</code>. In the answer it’s called <code>as</code>, or otherwise <code>name</code>. If the type’s an object from <code>types</code>, go on with its <code>fields</code>, and for a list with each one in it, in the same order. Everything else is handed on as it is. The fields of one object have to be worked out side by side and not one after the other. If a <code>resolve</code> throws, or if there’s no such field, or if something with <code>!</code> is empty (<code>null</code> or <code>undefined</code>), that’s an error: <code>{message, path}</code>, for instance with <code>path: ['user', 'friends', 1, 'name']</code> (with the names as in the answer). The value is then <code>null</code>. But if it’s got a <code>!</code>, the one around it becomes <code>null</code> instead, and if that has one as well, the next one, right up to <code>data: null</code>. Each fault is in <code>errors</code> only once. Without errors, <code>errors</code> is an empty list. What’s empty without a <code>!</code> is <code>null</code>, and that’s not an error.`,
   stub: `async function execute(types, query, ctx) {\n  const data = {};\n  for (const f of query) {\n    const field = types.Query[f.name];\n    data[f.name] = await field.resolve({}, f.args, ctx);\n  }\n  return { data, errors: [] };\n}\n`,
   tests: [
    ['The same shape as the question', async () => { const T = { Query: { user: { type: 'User', resolve: (_, a, c) => c.db[a.id] }, now: { type: 'Int', resolve: async () => 7 } }, User: { id: { type: 'ID!' }, name: { type: 'String!' }, friends: { type: '[User!]!', resolve: (u, a, c) => u.fr.slice(0, a?.first ?? 9).map(i => c.db[i]) } } }, db = { 1: { id: 1, name: 'ann', fr: [2, 3] }, 2: { id: 2, name: 'bo', fr: [1] }, 3: { id: 3, name: 'cy', fr: [] } }; const r = await execute(T, [{ name: 'user', args: { id: 1 }, fields: [{ name: 'name' }, { name: 'friends', as: 'best', args: { first: 1 }, fields: [{ name: 'name' }, { name: 'friends', fields: [{ name: 'id' }] }] }, { name: 'friends', fields: [{ name: 'name' }] }] }, { name: 'user', as: 'none', args: { id: 9 }, fields: [{ name: 'name' }] }, { name: 'now' }], { db }); return JSON.stringify(r) === JSON.stringify({ data: { user: { name: 'ann', best: [{ name: 'bo', friends: [{ id: 1 }] }], friends: [{ name: 'bo' }, { name: 'cy' }] }, none: null, now: 7 }, errors: [] }) }],
    ['Side by side', async () => { let open = 0, most = 0; const slow = v => async () => { open++; most = Math.max(most, open); await new Promise(r => setTimeout(r, 5)); open--; return v }; const T = { Query: { a: { type: 'Int', resolve: slow(1) }, b: { type: 'Int', resolve: slow(2) }, c: { type: 'Int', resolve: slow(3) } } }; const r = await execute(T, [{ name: 'a' }, { name: 'b' }, { name: 'c' }], {}); return most === 3 && Object.keys(r.data).join() === 'a,b,c' && r.data.c === 3 }],
    ['One part fails, and the rest is there', async () => { const T = { Query: { ok: { type: 'Int', resolve: () => 1 }, bad: { type: 'Int', resolve: () => { throw new Error('boom') } }, late: { type: 'Int', resolve: async () => { throw new Error('later') } } } }; const r = await execute(T, [{ name: 'bad' }, { name: 'ok' }, { name: 'late', as: 'x' }, { name: 'what' }], {}); return r.data.ok === 1 && r.data.bad === null && r.data.x === null && r.data.what === null && r.errors.length === 3 && r.errors.some(e => e.message === 'boom' && e.path.join() === 'bad') && r.errors.some(e => e.path.join() === 'x') && r.errors.some(e => e.path.join() === 'what') }],
    ['The exclamation mark passes it upward', async () => { const P = { name: { type: 'String!' }, age: { type: 'Int' } }, Q = type => ({ Query: { list: { type, resolve: () => [{ name: 'a', age: null }, { name: null }, { name: 'c', age: 3 }] } }, P }), q = [{ name: 'list', as: 'l', fields: [{ name: 'name' }, { name: 'age' }] }]; const r = await execute(Q('[P]'), q, {}), s = await execute(Q('[P!]'), q, {}), t = await execute(Q('[P!]!'), q, {}), u = await execute({ Query: { n: { type: 'Int!', resolve: () => undefined } } }, [{ name: 'n' }], {}); const p = r.errors[0]?.path; return JSON.stringify(r.data) === '{"l":[{"name":"a","age":null},null,{"name":"c","age":3}]}' && r.errors.length === 1 && JSON.stringify(p) === '["l",1,"name"]' && JSON.stringify(s.data) === '{"l":null}' && s.errors.length === 1 && t.data === null && t.errors.length === 1 && u.data === null && u.errors.length === 1 }]] } },
  'O4-2': { code: { contract: `<code>makeLoader(batch)</code> → <code>{load(key), clear(key)}</code>. <code>load</code> returns a promise of the value. It doesn’t ask at once. It collects all keys that are asked for in the same moment, and then calls <code>batch(keys)</code> <i>once</i> for all of them: a list in the order in which they were asked for, each one only once. “In the same moment” means: as long as no timer runs in between, so wait with <code>queueMicrotask</code> or <code>Promise.resolve().then(…)</code>, and not with <code>setTimeout</code>. <code>batch</code> returns a promise of a <code>Map</code>: key → value. If a key isn’t in it, its promise fails with an <code>Error</code> whose message contains the key. If the value is itself an <code>Error</code>, only this one fails. If <code>batch</code> as a whole fails, all of its promises fail with this error, and next time it’s asked again. Otherwise, the same key is never asked for a second time, until <code>clear(key)</code>. At most 100 keys go into one call; if there are more, there are several calls.`,
   stub: `function makeLoader(batch) {\n  return {\n    async load(key) {\n      const found = await batch([key]);\n      return found.get(key);\n    },\n    clear(key) {}\n  };\n}\n`,
   tests: [
    ['Once for all of them', async () => { const calls = [], l = makeLoader(async k => { calls.push([...k]); return new Map(k.map(x => [x, x * 10])) }); const r = await Promise.all([l.load(3), l.load(1), l.load(3), l.load(2)]); return r.join() === '30,10,30,20' && calls.length === 1 && calls[0].join() === '3,1,2' }],
    ['The next moment is a new one', async () => { const calls = [], l = makeLoader(async k => { calls.push([...k]); return new Map(k.map(x => [x, x + 1])) }); const two = async x => l.load(await l.load(x)); const r = await Promise.all([two(1), two(5), two(9)]); return r.join() === '3,7,11' && calls.length === 2 && calls[1].join() === '2,6,10' }],
    ['It remembers, and it forgets', async () => { let v = 1, n = 0; const l = makeLoader(async k => { n++; return new Map(k.map(x => [x, v])) }); const a = await l.load('a'); v = 2; const b = await l.load('a'); l.clear('a'); const c = await l.load('a'); return a === 1 && b === 1 && c === 2 && n === 2 }],
    ['One’s missing, one’s broken', async () => { const l = makeLoader(async k => new Map([['a', 1], ['b', new Error('locked')]])); const r = await Promise.allSettled([l.load('a'), l.load('b'), l.load('zoe')]); return r[0].value === 1 && r[1].reason?.message === 'locked' && r[2].status === 'rejected' && r[2].reason.message.includes('zoe') }],
    ['Everything fails, and then it’s fine again', async () => { let bad = true, n = 0; const l = makeLoader(async k => { n++; if (bad) throw new Error('down'); return new Map(k.map(x => [x, 'ok'])) }); const r = await Promise.allSettled([l.load(1), l.load(2)]); bad = false; return r.every(x => x.reason?.message === 'down') && await l.load(1) === 'ok' && n === 2 }],
    ['250 at once', async () => { const sizes = [], l = makeLoader(async k => { sizes.push(k.length); return new Map(k.map(x => [x, x])) }); const r = await Promise.all(Array.from({ length: 250 }, (_, i) => l.load(i))); return r[249] === 249 && sizes.join() === '100,100,50' }]] } },
  'O4-3': { code: { contract: `<code>listOrders(orders, {size, cursor})</code> → <code>{items, next}</code>. <code>orders</code> is a list of <code>{id, at}</code>, in no particular order; <code>at</code> is a time and may be there twice, <code>id</code> is a text and unique. The newest first; with the same time, the larger <code>id</code> first (compared as text). <code>size</code>: 20 if it’s missing or 0, at most 100, also if somebody asks for more; if it’s negative or not a whole number, throw an <code>Error</code>. <code>next</code> is a text with which you get the following page, or <code>null</code> if there’s nothing more. In <code>next</code> there are only letters, digits, <code>-</code> and <code>_</code>, and the numbers in it can’t be read straight away. A <code>cursor</code> that this function didn’t make: throw an <code>Error</code>. And what matters most: if orders are added or deleted between two pages, none of the others may be missing or come twice, also if the one at the end of the last page has been deleted. The list itself isn’t changed.`,
   stub: `function listOrders(orders, { size = 20, cursor } = {}) {\n  const from = Number(cursor || 0);\n  const sorted = orders.sort((a, b) => b.at - a.at);\n  return { items: sorted.slice(from, from + size),\n           next: String(from + size) };\n}\n`,
   tests: [
    ['All of them, each once', () => { let s = 9; const r = n => (s = s * 16807 % 2147483647) % n; for (let k = 0; k < 60; k++) { const l = Array.from({ length: r(70) }, (_, i) => ({ id: 'o' + i, at: r(9) })), t = JSON.stringify(l), size = 1 + r(12); const got = []; let cursor; for (let g = 0; g < 90; g++) { const p = listOrders(l, { size, cursor }); got.push(...p.items); if (p.items.length > size) return false; if (p.next === null) break; if (typeof p.next !== 'string' || !/^[\w-]+$/.test(p.next)) return false; cursor = p.next } const want = [...l].sort((a, b) => b.at - a.at || (b.id > a.id ? 1 : -1)); if (got.map(o => o.id).join() !== want.map(o => o.id).join() || JSON.stringify(l) !== t) return false } return true }],
    ['How many?', () => { const l = Array.from({ length: 150 }, (_, i) => ({ id: 'o' + i, at: i })), n = size => listOrders(l, { size }).items.length, bad = size => { try { n(size); return false } catch (e) { return e instanceof Error } }; return n() === 20 && n(0) === 20 && n(7) === 7 && n(100) === 100 && n(5000) === 100 && bad(-1) && bad(2.5) && bad('x') && listOrders([], {}).next === null && listOrders(l.slice(0, 20), {}).next === null && listOrders(l).items[0].id === 'o149' }],
    ['New ones come in, old ones go', () => { let l = Array.from({ length: 30 }, (_, i) => ({ id: 'o' + (100 + i), at: i })); const p = listOrders(l, { size: 10 }); l = l.filter(o => o.id !== p.items[9].id && o.id !== 'o115'); l.push({ id: 'new1', at: 99 }, { id: 'new2', at: 99 }); const q = listOrders(l, { size: 10, cursor: p.next }), z = listOrders(l, { size: 50, cursor: q.next }); return q.items[0].at === 19 && q.items.length === 10 && q.items.map(o => o.at).join() === '19,18,17,16,14,13,12,11,10,9' && z.items.length === 9 && z.next === null }],
    ['A bookmark that isn’t ours', () => { const l = Array.from({ length: 9 }, (_, i) => ({ id: 'o' + i, at: 1700000000 + i })), bad = cursor => { try { listOrders(l, { cursor, size: 2 }); return false } catch (e) { return e instanceof Error } }, n = listOrders(l, { size: 2 }).next; return bad('hello') && bad('5') && bad('_-_') && !n.includes('1700000007') && !n.includes('o7') }]] } },
  'O4-4': { code: { contract: `<code>breaking(before, after)</code> → a sorted list of texts: everything that could break somebody’s program. Both are <code>{out, in, enums}</code>. <code>out</code> is what the server sends, and <code>in</code> is what it’s sent: type → field → kind, for instance <code>{Order: {id: 'ID!', note: 'String'}}</code>. <code>enums</code>: name → list of values. A kind with <code>!</code> at the end can’t be empty, or has to be sent; the <code>!</code> is the only thing that you need to understand about a kind. A whole type is gone: <code>'Order is gone'</code>; a field: <code>'Order.note is gone'</code>; the kind itself is different, not counting the <code>!</code> at the end: <code>'Order.note changed'</code>; in <code>out</code>, something that was never empty may now be empty: <code>'Order.id may be empty'</code>; in <code>in</code>, something has to be sent that didn’t have to be before, or that’s new: <code>'NewOrder.city is required'</code>; a value of an enum is gone: <code>'Status.OPEN is gone'</code>. Everything else is all right: new types, new fields in <code>out</code>, new ones in <code>in</code> that don’t have to be sent, new values. New types in <code>in</code> are all right as well, whatever’s in them. Each of the three parts may be missing.`,
   stub: `function breaking(before, after) {\n  const found = [];\n  for (const type in before.out)\n    if (!after.out[type]) found.push(type + ' is gone');\n  return found;\n}\n`,
   tests: [
    ['What the server sends', () => { const b = (x, y) => breaking({ out: x }, { out: y }).join(); return b({ A: { x: 'Int!', y: 'Int' } }, { A: { y: 'Int!', x: 'Int!', z: 'Int!' }, B: {} }) === '' && b({ A: { x: 'Int!' } }, { A: { x: 'Int' } }) === 'A.x may be empty' && b({ A: { x: 'Int' } }, { A: { x: 'String' } }) === 'A.x changed' && b({ A: { x: 'Int', w: 'Int' }, B: {} }, { A: { x: 'Int' } }) === 'A.w is gone,B is gone' && b({ A: { x: '[Int!]!' } }, { A: { x: '[Int]!' } }) === 'A.x changed' && b({ A: { x: 'Int!' } }, { A: { x: 'String' } }) === 'A.x changed,A.x may be empty' }],
    ['What it’s sent', () => { const b = (x, y) => breaking({ in: x }, { in: y }).join(); return b({ N: { x: 'Int!' } }, { N: { x: 'Int', y: 'Int' }, M: { q: 'Int!' } }) === '' && b({ N: { x: 'Int' } }, { N: { x: 'Int!' } }) === 'N.x is required' && b({ N: {} }, { N: { city: 'String!' } }) === 'N.city is required' && b({ N: { x: 'Int' } }, { N: {} }) === 'N.x is gone' && b({ N: { x: 'Int' } }, { N: { x: 'String!' } }) === 'N.x changed,N.x is required' }],
    ['Values, and everything together', () => breaking({ enums: { S: ['A', 'B'] } }, { enums: { S: ['B', 'C'] } }).join() === 'S.A is gone' && breaking({ enums: { S: ['A'] } }, {}).join() === 'S is gone' && breaking({}, {}).length === 0 && breaking({ out: { Z: { a: 'Int' } }, in: { B: { a: 'Int' } }, enums: { M: ['x'] } }, { out: {}, in: { B: { a: 'Int!' } }, enums: { M: [] } }).join() === 'B.a is required,M.x is gone,Z is gone']] } },
  'O4-5': { pset: { items: [
    { q: 'A page shows 25 orders, each with the customer and with 3 items, and for each item the product. Every field asks the database by itself, and nothing’s collected (the 3 items of an order come with one query). How many queries?', ans: 126, tol: 0, sol: '1 for the list, 25 customers, 25 times the items, 75 products.' },
    { q: 'And if each step is collected into one?', ans: 4, tol: 0, sol: 'Orders, customers, items, products. Four, whether it’s 25 orders or 250.' },
    { q: 'One trip to the database takes 2 ms. How many ms does the collecting save, if the 126 were made one after the other?', ans: 244, tol: 0, sol: '(126 − 4) × 2.' },
    { q: '<code>friends(first: 50) { friends(first: 50) { friends(first: 50) { name } } }</code>, starting from one person. For how many names is somebody asking?', ans: 125000, tol: 0, sol: '50³. And the question is shorter than this sentence.' },
    { q: 'With page numbers: somebody is looking at page 1, with 10 on each page. Then 3 new ones come in at the top. How many of those that he’s seen already are on page 2?', ans: 3, tol: 0, sol: 'Everything’s slid down by 3.' },
    { q: 'And to get page 5,000 with <code>OFFSET</code>, at 20 for each page, how many rows does the database walk past, before the first one that it gives you?', ans: 99980, tol: 0, sol: '4,999 × 20.' },
    { q: 'You’ve got 40 versions with a date, and a customer is on the oldest one. Each change is a small function that turns an answer back by one step. How many of those does his answer go through?', ans: 39, tol: 0, sol: 'From the newest one back to his. So they should be cheap.' }] } },
  'O4-6': { rubric: { given: `<p>This is the API of a small gym chain. Now a large company would like to build on it, for its 9,000 employees.</p>${c(`GET  /getClasses            → all, always
POST /class?action=delete&amp;id=7
GET  /book?user=12&amp;class=7   → "ok" or "full"
POST /pay  {card, amount}   → 200 {"error":
                 "pq: duplicate key value …"}
GET  /users/12/bookings     → [[7,"2027-02-03
                  18:00",1],[9,"2027-02-04
                  7:00",0]]`)}`, prompt: 'Design it again, on one page. Addresses, methods, what’s sent and what comes back, for finding a class, booking it, canceling and paying. Say what happens in each of these cases: the class is full; the same booking is sent twice because the network broke; there are 4,000 classes. And how you’ll change it later without anybody’s program breaking.', points: [
    'Addresses are things and not actions: <code>/classes</code>, <code>/bookings</code>', 'Reading with GET changes nothing; today a search engine could book classes', 'Booking is a POST to <code>/bookings</code> and returns the booking, with its number and status 201', 'Canceling is a DELETE, or a change of its state, and twice has the same effect as once', 'The user comes from the login and not from the address', 'A key for booking and paying, so that the second one gets the answer of the first', 'Full: a 409 (or 422) with a type that a program can recognize, and perhaps the waiting list', 'Errors have one form everywhere, with the right status, and nothing from inside the database', 'Fields with names instead of places in a list; times with a time zone; money in cents with the currency', 'Lists in pages from the first day on, with a bookmark, a limit and filters', 'The card never goes to this server, but to the payment provider, and here only its number', 'Adding is allowed; removing and renaming only with a new version, a date and a look at who’s still using it', 'A description in a file, checked in the pipeline, and a test account for the customer'] } }
 } }, {
why: `“REST and GraphQL” is in nearly every posting, and many people can say what the letters stand for. But as soon as somebody else builds on what you’ve made, it’s about something else. He’s written a program that asks you. You don’t know him, you can’t see his program, and it’s running at night while you’re asleep. And if you rename a field, it falls over. So it’s a promise. Here you’ll build the heart of a GraphQL server and find out why it’s so easy to make one slow. You’ll hand out a long list in pages without anything getting lost. And you’ll write the watchman who says, “If you do that, you’ll break somebody’s program.”`,
order: '1 2 3 4 5 O4-1 6 7 O4-2 8 9 10 11 12 13 O4-3 14 15 O4-4 16 O4-5 O4-6 17 v',
lesson: `
<h3>1. Forty-one times to the kitchen</h3>
<p>Imagine a restaurant where you’re only allowed to order one thing at a time. “What’s on the menu?” The waiter goes, comes back, and gives you twenty names. “What’s in the first one?” He goes, and comes back. “And how much is it?” He goes.</p>
<p>That’s what many an app does when it starts. It’d like to show the last twenty orders, with the name of the customer and the picture of the driver. So it asks <code>/orders</code>. In each of them it says <code>customer: 7</code> and <code>driver: 3</code>. And then it asks for 7, and for 3, and so on. That’s 41 times. And your phone’s on a train, and each time takes 200 milliseconds.</p>
<p>And it’s also the other way round. <code>/customers/7</code> gives you the name, and the address, the birthday, the newsletter, and the last forty invoices. You wanted the name.</p>
<p>Too little at once, and too much of it. Of course the one who builds the server could make an address just for this page, <code>/start-page</code>. That works, and many do it. And then the app for the tablet comes, and it needs something slightly different, and next week the start page changes. And each time somebody has to go to the server people and ask politely.</p>

<h3>2. Writing down what you’d like</h3>
<p>In 2012 they had this trouble at Facebook, with the app for the phone. And their idea was that the app should simply write down on a note what it’d like to have.</p>
${c(`
query StartPage {
  orders(first: 2) {
    id
    customer { name }
    driver { name photo }
  }
}`)}
<p>And then exactly that comes back. Not more, and not less, and it’s got the same shape as the note.</p>
${c(`
{ "data": { "orders": [
  { "id": "81",
    "customer": { "name": "Ann" },
    "driver": { "name": "Bo",
                "photo": "/p/3.jpg" } },
  { "id": "80",
    "customer": { "name": "Cy" },
    "driver": null } ] } }`)}
<p>That’s <b>GraphQL</b>. It isn’t a database, and it doesn’t come with one, either. It’s only a language for such notes, and a rule for how they’re answered. Everything goes to one single address, usually <code>/graphql</code>, and once there and back is enough.</p>
<p>There are three kinds of notes. A <b>query</b> reads. A <b>mutation</b> changes something, and if there are several in one note, they’re done one after the other. And a <b>subscription</b> stays open, and you’re told when something happens. And if you need the same thing twice with different values, you give them new names, <code>big: photo(size: 800)</code> and <code>small: photo(size: 80)</code>.</p>

<h3>3. What’s there at all?</h3>
<p>And how does he know what he may write on the note? It’s hanging on the wall. Each GraphQL server has a list of everything that there is, and it’s called a <b>schema</b>.</p>
${c(`
type Query {
  order(id: ID!): Order
  orders(first: Int = 20, after: ID): OrderPage!
}
type Order {
  id: ID!
  totalCents: Int!
  note: String
  status: Status!
  customer: Customer!
  driver: Driver
}
enum Status { OPEN PAID CANCELED }
type Mutation {
  cancelOrder(id: ID!, reason: String): Order
}`)}
<p>You can read it nearly without any explanation. An order has an id and a sum and so on. The exclamation mark means, “there’s always something here.” <code>driver</code> has none, since in the beginning nobody’s driving yet. <code>[Item!]!</code> would be a list that’s always there, perhaps empty, and with no holes in it.</p>
<p>And because it’s written down so exactly, a machine can do a lot with it. Your editor knows while you’re typing that <code>custmer</code> doesn’t exist. A note with something wrong in it is turned away before anything’s been done. And for TypeScript, the types for all the answers are generated from it. People say that this is the best part of the whole thing, and that the saved trips only come second.</p>

<h3>4. Who fetches it?</h3>
<p>And now the other side. Somebody’s sent a note. What does the server do with it?</p>
<p>Behind each field there’s a small function. It’s called a <b>resolver</b>. It’s given the thing that it belongs to, and the things in the brackets, and something that all of them get, for instance who’s asking.</p>
${c(esc(`
const types = {
  Query: {
    order: (_, { id }, ctx) =>
      ctx.db.order(id),
  },
  Order: {
    customer: (order, _, ctx) =>
      ctx.db.customer(order.customerId),
    // id, note and so on: simply order.id
  },
};`))}
<p>So it begins at the top and asks for <code>order</code>. It gets one. Now it looks at what’s on the note below that: <code>id</code>, that’s simply in there. <code>customer</code>, there’s a function for that, so it calls it with the order in its hand. It gets a customer. What’s below that? <code>name</code>. And so it goes on, until there’s nothing left below. And what’s next to each other can be done at the same time.</p>
<p>That’s all. Really! The part that reads the note and checks it is longer, but this is the heart, and it’s about thirty lines. Each function knows only about its own small thing. And nobody had to think about the start page.</p>

<h3>5. Half an answer</h3>
<p>The pictures of the drivers are on another server, and that one’s down. What should the app get? With an address of its own, you’d get a 500, and a white page. Here it’s different.</p>
${c(`
{ "data": { "order": { "id": "81",
            "driver": { "name": "Bo",
                        "photo": null } } },
  "errors": [ { "message": "photo server down",
    "path": ["order","driver","photo"] } ] }`)}
<p>You get everything that worked, and where something’s missing it says <code>null</code>, and below that there’s a list of what went wrong, and exactly where. So the app shows the order, with a gray circle instead of a face. That’s sensible. But whoever builds the app has to know about it. The HTTP status is 200! If he only looks at that, he thinks everything’s fine.</p>
<p>And what if there’s an exclamation mark? <code>photo: String!</code>, “there’s always something here.” And now there isn’t. The server mustn’t break its word. So it can’t send a driver without a photo, and the whole driver becomes <code>null</code>. And if the driver had one as well, then it’d be the order. It climbs up until it gets to somebody who’s allowed to be empty. And if nobody is, the whole answer’s gone, because of a picture.</p>
<p>So be careful with it. Write an exclamation mark where it’s in the same row of the same table. And where something comes from somewhere else, leave it out.</p>

<h3>6. Forty-one times to the cellar</h3>
<p>So now the app only asks once. Everybody’s happy. And it’s still slow.</p>
${runjs('Three orders, with the names of their customers. How many times does the server go to the database?', `
let trips = 0;
const db = {
  orders: async () => { trips++;
    return [{ id: 1, who: 7 },
      { id: 2, who: 8 }, { id: 3, who: 7 }] },
  customer: async id => { trips++;
    console.log('  SELECT … WHERE id =', id);
    return { name: 'customer ' + id } },
};
const orders = await db.orders();
const names = await Promise.all(orders.map(
  o => db.customer(o.who)));
console.log(names.map(n => n.name).join(', '));
console.log('trips:', trips);
`.replace(/=>/g, '=&gt;').replace(/</g, '&lt;'))}
<p>Four. One for the list, and then one for each order in it. And for customer 7 even twice. With thirty orders it’s 31, and if each one has a driver, too, it’s 61.</p>
<p>It’s the same waiter as before! He’s only moved. Now he’s running between the server and the database. And nobody’s done anything wrong, since each of those small functions does exactly what it should. It doesn’t know that there are twenty-nine others just like it, and that they’re all asking for the same thing at the same moment.</p>
<p>It’s called the <b>N+1 problem</b>, and it’s probably the most frequent reason for slow programs altogether. It isn’t only in GraphQL. In every loop that has a query in it, there it is. And on your own computer you never notice, because the database’s right next to it and has got five rows.</p>

<h3>7. Wait a second</h3>
<p>What would a clever waiter do? At table four somebody calls, “A water, please!” He doesn’t start running. He looks around. “Anybody else?” And then he goes once, with a tray.</p>
<p>So you put somebody in between. The functions don’t ask the database. They ask him. And he says, “You’ll get it,” and hands out a promise, and doesn’t do anything yet. And when everybody who’s just running has had his say, he goes once: <code>SELECT … WHERE id IN (7, 8)</code>. And then he hands it out.</p>
<p>And how long does he wait? Not five milliseconds or something like that. In JavaScript there’s a very exact “when everybody’s had his say”. First all the code that’s just running is finished, and then the small jobs that were put off, and only after that the next thing. So he puts off his own job by one step, and by then everybody has asked. It costs no time at all.</p>
<p>It’s called a <b>loader</b>, and the best-known one is DataLoader, from Facebook. It’s one file. You’re going to write it now.</p>
<p>And two things are important. He remembers what he’s already fetched, so that customer 7 is only carried up once. And because of that, there has to be a <i>new</i> one for each request. Otherwise he’ll remember it for the next person as well, and that one may not be allowed to see it at all. You know that one. It’s the coat that’s still warm.</p>

<h3>8. The note that’s too long</h3>
<p>And now somebody hands in this note.</p>
${c(`
{ user(id: 1) { friends { friends { friends {
    friends { friends { name } } } } } } }`)}
<p>It’s one line. And if everybody’s got a hundred friends, then that’s ten billion names. Nobody has to be malicious. Perhaps somebody was just trying something out.</p>
<p>With fixed addresses that couldn’t happen, because you knew each question beforehand. That’s the price for letting them write their own notes. So before you start working, you count.</p>
${runjs('Each list says how long it may be, and you multiply on the way down. Which of these would you refuse?', `
function cost(fields, times = 1) {
  let sum = 0;
  for (const f of fields) {
    const n = times * (f.first ?? 1);
    sum += n;
    if (f.fields) sum += cost(f.fields, n);
  }
  return sum;
}
const name = { name: 'name' };
const friends = (first, ...fields) =>
  ({ name: 'friends', first, fields });
const notes = {
  'my friends': [friends(50, name)],
  'their friends': [friends(50,
    friends(50, name))],
  'once more': [friends(50, friends(50,
    friends(50, name)))] };
for (const [k, n] of Object.entries(notes))
  console.log(k.padEnd(14), cost(n));
`.replace(/=>/g, '=&gt;'))}
<p>So you say, “at most 10,000,” and the third one’s refused, in a tenth of a millisecond, and without a single trip to the cellar. That only works if every list has a limit, and so each of them gets one. In addition there’s a limit for how deep it may go, a time after which it’s stopped, and how much somebody may ask for in an hour altogether.</p>
<p>But if it’s only your own app that asks, there’s something much simpler. You know all the notes! They’re in your own code. So when the app’s built, you collect them and give each of them a number. And from then on, the app sends only the number, and the server doesn’t accept anything else. They call that <b>trusted documents</b>. And then it’s as safe as with fixed addresses, and still nobody has to go and ask politely.</p>

<h3>9. And may he?</h3>
<p>You know from the last project that the question has to be asked at each single thing. Here it’s easy to forget, since there are so many ways to get to something. To the invoice by <code>invoice(id: 7)</code>. But also by <code>order { invoice }</code>, and by <code>customer { orders { invoice } }</code>. If you only check at the first one, the other two are open.</p>
<p>So don’t check in the resolvers at all. Check one floor lower, in the function that fetches the invoice, and that every way goes through. It’s given who’s asking, and hands out the invoice or nothing. And then it’s also right for the export, and for the program at night, and for whatever you’ll build next year.</p>
<p>And anybody can ask a GraphQL server for its whole schema. That’s called <b>introspection</b>, and it’s wonderful while you’re developing. In production, people often switch it off. You can do that. But don’t think that anything’s protected by it. He only needs to make a typing mistake, and a helpful server answers, “Did you mean <code>salary</code>?”</p>

<h3>10. So, GraphQL?</h3>
<p>If somebody asks you that in an interview, he doesn’t want to hear that it’s great. He’d like to know when <i>not</i>.</p>
${tab(['', 'Good if', 'Bad if'], [
 ['<b>Plain addresses</b> (REST)', 'many strangers will use it; it’s mostly simple things; you’d like to keep answers in caches', 'each page needs something else from five places'],
 ['<b>GraphQL</b>', 'you’ve got several apps with many different pages, and a team of your own for them', 'there’s one small app; or strangers who may ask whatever they like'],
 ['<b>gRPC</b>', 'your own servers talk to each other, very often and very fast', 'a browser’s supposed to talk to it directly']])}
<p>With plain addresses, a lot comes for free. Each answer has an address, so every cache between here and there can keep it. In the log it says <code>GET /orders/81</code>, and you know what was going on. With GraphQL it says <code>POST /graphql</code>, each time, and you have to build all of that yourself.</p>
<p>And most companies have more than one of them. gRPC inside, GraphQL for their own apps, and plain addresses for the customers. So the next pages are about those, because that’s what you’ll write most often. And much of it’s true for all of them.</p>

<h3>11. Plain addresses, done well</h3>
<p>There are four things that somebody who’ll use your API would like to be able to guess. And if he can guess them, he’ll like you.</p>
<p><b>The address is a thing.</b> <code>/orders</code>, <code>/orders/81</code>, <code>/orders/81/items</code>. Not <code>/getOrder</code>, and not <code>/order_new2</code>. Always plural, always the same way.</p>
<p><b>The verb says what happens to it.</b> GET reads, and never changes anything. That isn’t a matter of taste, since browsers and search engines call GET addresses just like that, and several times. POST makes a new one. PUT replaces it, PATCH changes some of it, DELETE removes it. And all of them except POST and PATCH are meant to have the same effect twice as once. For POST you need the trick with the key that the client sends along, and you’ve built that one already, for the money.</p>
<p><b>The number says how it went.</b> 200 fine, 201 made, 204 fine and nothing to say. 400 I don’t understand you. 401 I don’t know who you are. 403 I know, and no. 404 isn’t there. 409 doesn’t go with what’s there at the moment. 422 I understand you, but it’s nonsense. 429 too often. 500 my fault. And the most important thing is the first digit. At 4 he has to change something. At 5 he can try again. If you send 200 and write “error” inside, every machine in between will believe that everything’s fine.</p>
<p><b>And the same things are called the same.</b> Times always in the same form, with a time zone. Money always in cents, and with the currency. If it’s <code>customer_id</code> here and <code>clientId</code> there, somebody will sit there for an hour because of it.</p>

<h3>12. Page two</h3>
<p>There are four thousand orders. Nobody wants them all at once. So, twenty at a time. And the first idea everybody has is, “Give me page 2,” or a bit more technically, “skip 20 and give me the next 20.”</p>
${runjs('Somebody’s looking at page 1. Then a new order comes in, and then he turns to page 2. What does he see there?', `
let orders = ['o9', 'o8', 'o7', 'o6', 'o5',
  'o4', 'o3', 'o2', 'o1'];
const page = n =>
  orders.slice((n - 1) * 3, n * 3);
const seen = [];
seen.push(...page(1));
console.log('page 1:', page(1).join(' '));
orders = ['o10', ...orders];     // a new one
seen.push(...page(2));
console.log('page 2:', page(2).join(' '));
orders = orders.filter(o => o !== 'o9'
  &amp;&amp; o !== 'o8');            // two are deleted
seen.push(...page(3));
console.log('page 3:', page(3).join(' '));
console.log('seen:', seen.join(' '));
`.replace(/=>/g, '=&gt;'))}
<p>He’s seen number 7 twice. And number 4 and number 3 he’s never seen at all, and he doesn’t know it. On a web page that’s annoying. But if it’s a program that fetches all orders each night to write invoices, somebody’s just ordered for free.</p>
<p>And it’s slow as well. For page 5,000, the database goes through a hundred thousand rows, counts them, and throws them away. Each time.</p>

<h3>13. A bookmark</h3>
<p>What do you do with a book? You don’t count, “I’ve read 340 pages, so I’ll skip 340.” You put something in it.</p>
<p>So don’t say how many you’ve seen. Say <i>which one was the last</i>. “Give me the next twenty after order 4711, from 3:12 p.m.” Now as much can be added at the front as you like, it doesn’t bother you. And with an index, the database jumps straight to the right place. Page 5,000 is as fast as page 1.</p>
${c(`
SELECT * FROM orders
WHERE (at, id) &lt; ('2027-01-12 15:12', 4711)
ORDER BY at DESC, id DESC
LIMIT 21;`)}
<p>Two small things are in there. Why <code>id</code> as well? Because two orders can have the same time, and if the page ends exactly between those two, one of them gets lost. And why 21? So that you know if there’s anything left. The last one isn’t shown.</p>
<p>And then you don’t give him the time and the number, but a text that he can’t make sense of, a <b>cursor</b>. Why so mysterious? Because people are clever. If it says <code>after=4711</code>, somebody will write <code>after=9000</code> by himself, and his program relies on that, and then you can never change it again. At Google they’ve even written down that turning it into Base64 isn’t enough by itself. People decode that.</p>
<p>And build it in from the first day on, also if there are only thirty for now. If you introduce it later, everybody who got all of them until yesterday gets twenty from tomorrow on, and thinks that’s all. So that breaks something, too.</p>

<h3>14. What exactly went wrong?</h3>
<p>“Something went wrong.” Thanks! For a person that’s annoying. For a program it’s useless. Should it try again? Should it show something to the customer? It doesn’t know. So whoever’s writing it looks at the text, and writes <code>if (message.includes('not enough'))</code>. And then you correct a typing mistake in your message, and his program breaks.</p>
<p>There’s a standard for that, with a form that you can just use.</p>
${c(`
HTTP/1.1 403 Forbidden
Content-Type: application/problem+json

{ "type": "https://acme.test/problems/no-credit",
  "title": "Not enough credit",
  "status": 403,
  "detail": "You have $30, and this costs $50.",
  "instance": "/errors/8f2c",
  "balance_cents": 3000 }`)}
<p><code>type</code> is for the program. It never changes, and it’s the only thing that it should look at. And it’s an address at which one can read what that is and what to do. <code>title</code> is for people, and it’s always the same. <code>detail</code> is about this particular case. <code>instance</code> is the number of this one event. He writes it in a mail to you, and you find it in the log in ten seconds. And you can add what the program needs to go on, such as the balance.</p>
<p>And if there are five mistakes in a form, send all five at once, each with its place. Otherwise he’ll fix one and get the next.</p>
<p>And what doesn’t belong in there is whatever your database said. <code>pq: duplicate key value violates unique constraint "users_email_key"</code>. He can’t do anything with it. But somebody else can.</p>

<h3>15. What you’ve promised</h3>
<p>You’d like to call <code>name</code> <code>fullName</code> from now on. It’s nicer. In your own code you do that in ten seconds. Here there are two hundred programs out there, and you don’t know them.</p>
<p>So what can you do without breaking anything? It helps to ask which way something’s going. <b>What you send:</b> you may send more. You may never send less. A new field doesn’t bother anybody, he just doesn’t look at it. But if one’s gone, or suddenly empty, or a number’s become a text, something falls over on his side. <b>What he sends you:</b> here it’s the other way round. You may be satisfied with less. But you can’t demand more. If there’s a new field that <i>has</i> to be there, all two hundred are wrong, overnight.</p>
${tab(['', 'You send it', 'He sends it'], [
 ['a new field', 'fine', 'fine, if it can be left out'],
 ['a field is gone', 'breaks', 'breaks'],
 ['from “maybe empty” to “never empty”', 'fine', 'breaks'],
 ['from “never empty” to “maybe empty”', 'breaks', 'fine']])}
<p>And then there are those that no list will find. You’ve always sorted them by date, and nobody’s ever promised that, and now they’re sorted by name. The number used to have ten characters, and now it’s got twelve, and his column has room for ten. A default that was 50 is now 20. Or there’s a new status, <code>PAUSED</code>, and his program has an <code>if</code> for each of the other three and none for this one. What can be seen, somebody’s relying on. So before such a change, ask, “What would a sensible person have assumed?”</p>

<h3>16. And if it has to be after all?</h3>
<p>Sometimes the old thing was simply wrong. What then?</p>
<p>The usual way is a 2 in the address. <code>/v2/orders</code>. So that’s where everything new is, and the old one goes on running. And who moves? Hardly anybody. It’s a lot of work, and the old one’s still fine. And then you’ve got two of them, for years.</p>
<p>Stripe does it differently, and it’s worth knowing about, since people like to ask about it. A customer’s program is nailed to the day on which it made its first request. And from then on it always gets answers that look like they did on that day. Inside, there’s only one version, the newest. And for each change that would break something, there’s a small function that turns an answer back by one step. If somebody’s on the version from 2017, his answer goes through all of these functions, one after the other, back to his day. When they wrote about it, they’d done that for nearly a hundred changes, and every version since 2011 still worked.</p>
<p>And in GraphQL there’s normally no version at all. Since everybody writes down what he wants, you see exactly who’s still asking for <code>name</code>. So you put <code>fullName</code> next to it, mark the old one with <code>@deprecated</code>, and watch the number go down. You write to the last three personally. And when it’s been zero for a month, you take it out.</p>
<p>That’s the real trick behind all of them. Don’t guess if somebody’s still using it. Count. And put the description of your API in a file in the repository, as a schema or in the format that’s called <b>OpenAPI</b>. Then a machine can compare it with yesterday’s, on each change, and say, “That breaks something.” You’ve just built that machine.</p>

<h3>17. Saying it out loud</h3>
<p>“Design the API for that.” It’s part of nearly every conversation about systems, and it takes five minutes. Write down three addresses with what goes in and what comes out, and then talk about the second page, about what happens if it’s sent twice, and about the errors. Hardly anybody does that without being asked.</p>
${ask('When would you choose GraphQL over REST?', 'When several clients of our own need different slices of connected data and change often, because each can ask for exactly what it shows, in one round trip, against a typed schema. I’d not choose it for a small app, or for a public API with simple resources, because then HTTP caching, per-endpoint limits and readable logs come for free with REST. With GraphQL I have to add batching against N+1, limits on depth and cost, and authorization below the resolvers. For our own clients I’d only accept trusted documents.', 'A query got slow in production. How do you find out which field it is?')}
${ask('What’s the N+1 problem, and how do you solve it?', 'A list is loaded with one query, and then each of its N elements triggers another one, for instance for its customer. It’s invisible locally and slow over a network. I collect the keys that are requested within the same tick and load them with one query, using a loader that’s created per request so that its cache can’t leak between users. With an ORM, I’d load the relation eagerly. And I’d add a test that counts the queries for a list of thirty, because a time limit wouldn’t catch it.', 'The loader makes one query with 5,000 ids. Is that fine?')}
${ask('How do you change an API that customers depend on?', 'First I check whether it’s breaking: removing or renaming, changing a type, an output that may now be empty, an input that’s now required, but also order, defaults and formats that people rely on. If I can, I add the new thing next to the old one, mark the old one as deprecated, measure who still uses it and contact them, and remove it after an announced date. If not, I version, either in the path or by date with transformations like Stripe. And the pipeline compares the schema with the last release, so that nobody breaks it by mistake.', 'Is adding a new value to an enum a breaking change?')}`,
project: { name: 'counter', goal: 'An API for one of your projects that a stranger can use without asking you anything.', stages: [
 ['O4-2', 'ask once', '<p>Put GraphQL in front of one of your databases, with a finished library for the reading of the notes. Write the loader yourself. And then count the queries.</p>', ['A list of thirty with two connections makes three queries.', 'There’s a test that counts them.', 'A note that’s too expensive is refused before anything happens.']],
 ['O4-3', 'page two', '<p>And the same thing with plain addresses: the lists with bookmarks, the errors in the standard form. Write a small program that fetches everything in pages while another one adds and deletes.</p>', ['A hundred thousand rows, and the last page is as fast as the first. I’ve got the numbers.', 'Nothing was missing, and nothing came twice.']],
 ['O4-4', 'the watchman', '<p>The description of your API in a file, and your comparison in the pipeline. Then try to rename a field.</p>', ['The pipeline said no, and why.', 'I renamed it properly all the same, and I’ve got the dates on which each step was done.']],
 ['l17', 'the stranger', '<p>Give the description to somebody who programs, and nothing else. He should write something small with it, in half an hour. Sit next to him and don’t say anything.</p>', ['I’ve written down every place where he got stuck, and changed it.', 'The link to it is in my portfolio.']]] },
tasks: {
'O4-1': { title: 'The heart of it', task: 'Somebody’s already read the note and made it into a list. You answer it.</p><p>The question: <code>user(id: 1) { name friends { name } }</code>. The answer: <code>{user: {name: "ann", friends: [{name: "bo"}, {name: "cy"}]}}</code>. And then the exclamation marks: three people in a list, and the second one has no name, although it says <code>String!</code>. So he himself becomes <code>null</code>. And if the list says that there are no holes in it, then the list does.',
  hints: ['Two functions: one for an object with its fields, and one for a single value with its type. They call each other.', 'The one for a value looks at the type from the outside in. Is there a <code>!</code> at the end? Then work out what’s without it, and if that’s <code>null</code>, throw. Does it begin with <code>[</code>? Then go through the list. Is it one of yours? Then the object. Otherwise it’s done.', 'For climbing up: throw a special thing that means “this has been reported already”. Whoever’s allowed to be empty catches it and becomes <code>null</code>.', 'Side by side: <code>Promise.all</code> over the fields. But wait until all of them are done, even if one throws, or else an error comes in after you’ve already answered.'],
  done: ['All checks pass.', 'I can draw for a small note in which order the functions are called.'] },
'O4-2': { title: 'Anybody else?', task: 'The waiter with the tray. Four people call at the same moment, and he goes once.</p><p>Asked for: 3, 1, 3, 2. So he goes with <code>[3, 1, 2]</code>. And each of the four gets his.',
  hints: ['A <code>Map</code> from key to promise. If it’s in there, hand out the same promise.', 'A list for the next trip. If it was empty, put off the trip with <code>queueMicrotask</code>.', 'When he leaves, he first takes the list and puts an empty one in its place.', 'For each key, keep <code>resolve</code> and <code>reject</code> of its promise together with it.', 'If the whole trip failed, the promises have to go out of the <code>Map</code> again. If a single one’s an <code>Error</code>, it stays in.'],
  done: ['All checks pass.', 'I know why there has to be a new one for each request.'] },
'O4-3': { title: 'The bookmark', task: 'Hand out a long list in pages, while others are adding and taking away. Nobody gets lost, and nobody comes twice.</p><p>Ten for each page. The last one on page 1 is from 8:20, and then it’s deleted. Page 2 still begins with the one after 8:20.',
  hints: ['Sort a copy, and not the list itself.', 'In the bookmark there are two things, the time and the id of the last one. The next page is everything that comes <i>after</i> that in the order, whether it still exists or not.', '<code>btoa(JSON.stringify([at, id]))</code>, and then exchange <code>+</code>, <code>/</code> and <code>=</code> for something that’s allowed.', 'When reading, check what comes out of it: a list, with two things in it, a number and a text.'],
  done: ['All checks pass.', 'I’ve written the SQL for it, with the index that it needs.'] },
'O4-4': { title: 'The watchman', task: 'Yesterday’s description and today’s. What could break somebody’s program?</p><p><code>Order.id</code> was <code>ID!</code> and is now <code>ID</code>. If you send it, that breaks something, since he’s never checked if it’s empty. If he sends it, it’s fine.',
  hints: ['For both kinds of types it’s the same walk through, and only the rule about the <code>!</code> is the other way round.', 'Take the <code>!</code> off the end first, and then compare the rest.', 'For <code>in</code>, look at the new ones as well: a new field with <code>!</code> in a type that existed before.'],
  done: ['All checks pass.', 'I can name three breaking changes that it can’t find.'] },
'O4-5': { title: 'Worked out', task: 'How often somebody runs, and how far a page slides.', done: ['All are right, or I know why not.'] },
'O4-6': { title: 'The gym', task: 'It’s been working like that for six years. And now it’s supposed to become something that others can build on.',
  hints: ['Which things are there? A class, a booking, a payment. Begin with those, and the addresses come by themselves.', 'What happens if a search engine follows all the links?', 'Somebody presses “book”, and then he’s in a tunnel. What does his phone do, and what do you do?'],
  done: ['I wrote it before I looked at the list, and marked it afterwards.'] } },
viva: 'A customer would like to fetch all orders from your system every night, and your own app would like to show them on its start page. Design the API for both: what they ask, what they get, how it’s limited, what happens with errors and repeats, and how you’ll change it in two years.' });
}
