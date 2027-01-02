// On the job, O5: numbers that a company decides by (CP-0066). Written from sources read to the last line: the Kimball Group's pages on dimensional modeling (overview, grain, additive facts) and
// Kimball, Slowly Changing Dimensions, parts 1 and 2; the dbt documentation (structure, incremental models, data tests, snapshots, metrics, MetricFlow); PostgreSQL 19, 3.5 Window Functions.
// The results of the three SQL queries were made here, on PostgreSQL 19.0.
{
const { run, runjs, more, a, ask, box, c, tab } = window.BOOKKIT, ref = window.NEWREF;
ref('kimball', 'Kimball Group, Dimensional Modeling Techniques', 'https://www.kimballgroup.com/data-warehouse-business-intelligence-resources/kimball-techniques/dimensional-modeling-techniques/', 'Guide', 'Grain, star schema, additive facts. Each of them is half a page.');
ref('kimballscd', 'Kimball, Slowly Changing Dimensions, part 2', 'https://www.kimballgroup.com/2008/09/slowly-changing-dimensions-part-2/', 'Article', 'Both parts.');
ref('dbtdocs', 'dbt, How we structure our projects; Data tests; Snapshots', 'https://docs.getdbt.com/best-practices/how-we-structure/1-guide-overview', 'Documentation', 'The three of them. This is what most companies use at the moment.');
ref('metricflow', 'dbt, About MetricFlow', 'https://docs.getdbt.com/docs/build/about-metricflow', 'Documentation', 'In full, with the three examples.');
ref('pgwindow', 'PostgreSQL, Window Functions', 'https://www.postgresql.org/docs/current/tutorial-window.html', 'Documentation', 'In full. They ask about it in nearly every interview with SQL.');

const esc = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

AW('O5', {
words: [
 ['OLTP, OLAP, data warehouse', 2, 'The database of the shop with its many small changes, the other kind with few large questions, and the place for it.'],
 ['Grain', 3, 'What exactly one row stands for.'],
 ['Fan-out', 3, 'A join makes more rows than there were, and the sum’s too large.'],
 ['Star schema, fact, dimension', 4, 'What happened in the middle, and around it who, what, where and when.'],
 ['Surrogate key', 5, 'A number that only the warehouse knows.'],
 ['Slowly changing dimension, type 1, type 2', 5, 'Write over it, or begin a new row and keep the old one.'],
 ['ETL, ELT', 6, 'Fetch, tidy up, load; or load first and tidy up there.'],
 ['Staging, marts', 6, 'The cleaned copy of a source, and the tables for the people.'],
 ['Incremental load, backfill', 7, 'Only what’s new, and doing old days again.'],
 ['Idempotent', 7, 'Run twice, and it’s the same as once.'],
 ['Data test, data quality', 8, 'A query that looks for rows that mustn’t exist.'],
 ['Reconciliation', 9, 'Comparing two systems until you know why they’re different.'],
 ['Additive, semi-additive, ratio', 10, 'What you may add up, what you may only add up in some directions, and what never.'],
 ['Metric, KPI, semantic layer', 11, 'A number with one definition, and the place where that’s kept.'],
 ['Window function, cohort, retention', 13, 'Calculating beside the rows; people who began in the same month; and how many are still there.'],
 ['DAG, orchestration, freshness, SLA', 14, 'What has to run before what, who starts it, how old the numbers are, and what was promised about that.']],
real: `<p>In many companies these tables are made with a tool that’s called dbt. Each table is a file with a <code>SELECT</code>, and the tool finds out by itself which one has to come first.</p>
${c(`-- models/marts/fct_order_items.sql
-- one row = one item of one order
{{ config(materialized = 'incremental',
          unique_key = 'order_item_id') }}

select
  i.order_item_id,
  o.ordered_at::date as day,
  c.customer_key,
  i.product_id,
  i.quantity,
  i.amount_cents
from {{ ref('stg_order_items') }} i
join {{ ref('stg_orders') }} o
  using (order_id)
join {{ ref('dim_customers') }} c
  on  c.customer_id = o.customer_id
  and o.ordered_at >= c.valid_from
  and o.ordered_at <  c.valid_to
{% if is_incremental() %}
where i.updated_at > (
  select max(day) - 3
  from {{ this }})
{% endif %}`.replace(/</g, '&lt;').replace(/>/g, '&gt;'))}
<p>The last lines say that only the new ones are taken, and three days more, because some come late. And since there’s a <code>unique_key</code>, whatever’s there already is replaced and not added a second time.</p>
<p>Beside it there’s a file with the checks and the definition of the number:</p>
${c(`models:
  - name: fct_order_items
    columns:
      - name: order_item_id
        data_tests: [unique, not_null]
      - name: customer_key
        data_tests:
          - relationships:
              arguments:
                to: ref('dim_customers')
                field: customer_key

metrics:
  - name: net_revenue
    description: >
      Items paid, minus returns, without tax
      and shipping. By day of the order.
      Owner: finance.`)}
${c(`dbt build --select fct_order_items+
dbt test --select fct_order_items
dbt snapshot`)}
<p>The plus sign means, “and everything that’s built on it.” And <code>snapshot</code> is the trick with the customer who’s moved. It has to run every day, since what’s been written over in between is lost for ever.</p>`,
ticket: { title: 'The board has got two numbers', from: 'From the head of finance, Thursday, 6 p.m.', text: '“On your dashboard it says 1,284,300 dollars for December. In my accounting it says 1,241,950. The board meets on Monday. Which one’s right? And please don’t tell me that they’re both right.”',
 done: ['The difference of 42,350 dollars is explained down to the last dollar, in a list with four or five lines.', 'It’s been agreed which of the two is called “revenue” from now on, and who decides about that.', 'Each morning, something compares the two and reports if there’s a new difference.'],
 answer: `<p><b>Don’t argue about it. Take it apart.</b> Lay both of them side by side, as small as possible: for each order, one row, one amount from here, one from there. Then there are three heaps. Only here. Only there. In both, but different. Begin with the largest.</p><p><b>What you’ll probably find.</b> The evenings at both ends: here it’s the time in Los Angeles, there it’s UTC. So the last hours of November 30 are December for them, and those of December 31 are January. Returns: they subtract them in the month of the return, you in the month of the order. Test orders by your own people. Gift cards: for you that’s a sale, for accounting only when somebody uses it. And one that’s a real mistake, for instance an order with two payments that the join has doubled.</p><p><b>Then make a bridge.</b> 1,284,300. Minus returns, 31,200. Minus gift cards, 9,800. Plus the two evenings, one in and one out, 2,150. Minus doubled ones, 3,500. Makes 1,241,950. That’s what he can take to the board.</p><p><b>And what’s right?</b> For everything that goes outside, accounting decides. Yours isn’t wrong, it answers a different question, namely how much was ordered. So it gets a different name, “orders, gross”, and never again “revenue”. Write both definitions down, with the name of the one who’s responsible.</p><p><b>The doubled one is repaired today.</b> With a check that would have found it. And the comparison runs each morning from now on, for the day before, and if there are more than 50 dollars between them that don’t belong to one of the known reasons, somebody gets a message. Then you know it three weeks before he does.</p>` }
});

window.NEWMOD('O5', {
 level: 'L16', title: 'Numbers that a company decides by', track: 'On the job', reads: ['kimball', 'kimballscd', 'dbtdocs', 'metricflow', 'pgwindow'],
 gate: ['All checks in the page pass.', 'A number of yours agrees with a second source, and you can explain every difference.'],
 viva: { q: '', points: ['First say what one row is', 'What happened is in the middle, and who, what and when are around it', 'A join can double rows, and then the sum’s wrong without any error', 'If something about a customer changes, decide whether the past changes with it', 'Loading the same day twice may not change anything', 'Don’t add up averages, balances over time, or the number of different people', 'A number has one definition, one place and one owner', 'Two systems never agree by themselves; compare them and explain the rest'] },
 ex: {
  'O5-1': { code: { contract: `<code>remember(history, today, rows)</code> → a new history. Every day you get <code>rows</code>, all customers as they are at the moment: <code>{id, ...}</code> with any other fields. <code>history</code> is a list of <code>{id, data, from, to}</code>: this is what was true about <code>id</code>, from the day <code>from</code> on and until <i>before</i> the day <code>to</code>. What’s true now has <code>to: null</code>. <code>data</code> is an object with all fields except <code>id</code>. Days are texts such as <code>'2027-01-31'</code>. Somebody’s new: a row from today. Something’s different: the old one ends today, and a new one begins. Somebody’s gone: his last one ends today. If nothing’s different, nothing’s added, and it doesn’t matter in which order the fields are. If it’s run twice on the same day, and something’s changed in between, the new values replace what began today; there are never any rows with <code>from</code> equal to <code>to</code>. What’s handed in isn’t changed. <code>asOf(history, id, day)</code> → <code>data</code>, as it was on that day, or <code>null</code>.`,
   stub: `function remember(history, today, rows) {\n  return rows.map(({ id, ...data }) =>\n    ({ id, data, from: today, to: null }));\n}\nfunction asOf(history, id, day) {\n  return history.find(h => h.id === id)?.data ?? null;\n}\n`,
   tests: [
    ['She’s moved', () => { let h = remember([], '2026-10-01', [{ id: 1, city: 'LA' }, { id: 2, city: 'SF' }]); h = remember(h, '2026-11-15', [{ id: 2, city: 'SF' }, { id: 1, city: 'NY' }]); h = remember(h, '2026-12-01', [{ id: 1, city: 'NY' }, { id: 2, city: 'SF' }]); const a = (i, d) => asOf(h, i, d)?.city ?? null; return h.length === 3 && a(1, '2026-10-01') === 'LA' && a(1, '2026-11-14') === 'LA' && a(1, '2026-11-15') === 'NY' && a(1, '2027-05-05') === 'NY' && a(1, '2026-09-30') === null && a(2, '2026-12-24') === 'SF' && a(3, '2026-12-24') === null }],
    ['Gone, and back again', () => { let h = remember([], '2026-01-01', [{ id: 1, n: 'a' }]); h = remember(h, '2026-02-01', []); h = remember(h, '2026-03-01', [{ id: 1, n: 'a' }]); return h.length === 2 && asOf(h, 1, '2026-01-31').n === 'a' && asOf(h, 1, '2026-02-10') === null && asOf(h, 1, '2026-03-01').n === 'a' && h.filter(x => x.to === null).length === 1 }],
    ['The same, in a different order', () => { const a = remember([], '2026-01-01', [{ id: 1, x: 1, y: { z: [1, 2] } }]), b = remember(a, '2026-01-02', [{ y: { z: [1, 2] }, x: 1, id: 1 }]); return b.length === 1 && b[0].from === '2026-01-01' && b[0].to === null && !('id' in b[0].data) && remember(a, '2026-01-02', [{ id: 1, x: 1, y: { z: [2, 1] } }]).length === 2 }],
    ['Twice on the same day', () => { const a = remember([], '2026-01-01', [{ id: 1, c: 'A' }]), t = JSON.stringify(a), b = remember(a, '2026-01-05', [{ id: 1, c: 'B' }, { id: 2, c: 'Q' }]), d = remember(b, '2026-01-05', [{ id: 1, c: 'C' }]), e = remember(b, '2026-01-05', [{ id: 1, c: 'A' }, { id: 2, c: 'Q' }]); return JSON.stringify(a) === t && d.every(x => x.from !== x.to) && d.length === 2 && asOf(d, 1, '2026-01-04').c === 'A' && asOf(d, 1, '2026-01-05').c === 'C' && asOf(d, 2, '2026-01-05') === null && asOf(e, 1, '2026-01-05').c === 'A' && asOf(e, 1, '2026-01-04').c === 'A' && e.filter(x => x.id === 1 && x.to === null).length === 1 && JSON.stringify(remember(b, '2026-01-05', [{ id: 1, c: 'B' }, { id: 2, c: 'Q' }])) === JSON.stringify(b) }]] } },
  'O5-2': { code: { contract: `<code>load(table, batch, {bookmark, late})</code> → <code>{table, bookmark, changed}</code>. <code>table</code> is a list of rows <code>{id, day, cents, updated}</code>, each <code>id</code> only once. <code>batch</code> is everything that the source has delivered, in any order; the same <code>id</code> can be in it several times, and old things as well. <code>bookmark</code> is the largest <code>updated</code> that’s been loaded so far (a number, or <code>null</code> the first time). Only take rows whose <code>updated</code> is greater than <code>bookmark − late</code>. If an <code>id</code> is there several times, the one with the largest <code>updated</code> counts. It replaces the one in the table only if its <code>updated</code> is larger. A row with <code>deleted: true</code> removes it from the table; but if the same <code>id</code> comes again later with a smaller <code>updated</code>, it must stay gone. For that, keep it in the table with <code>deleted: true</code>. The new <code>bookmark</code> is the largest <code>updated</code> of all that have ever been taken (and never smaller than before). <code>changed</code> is a sorted list of all days on which the sum could be different now: the day of the new row and that of the old one, if the day or the cents are different, or if one of the two is deleted. <code>sums(table)</code> → an object: day → sum of the cents, without the deleted ones; days without anything aren’t in it.`,
   stub: `function load(table, batch, { bookmark, late }) {\n  return { table: [...table, ...batch],\n           bookmark, changed: [] };\n}\nfunction sums(table) {\n  const s = {};\n  for (const r of table)\n    s[r.day] = (s[r.day] || 0) + r.cents;\n  return s;\n}\n`,
   tests: [
    ['Twice is the same as once', () => { const b = [{ id: 1, day: '01', cents: 5, updated: 10 }, { id: 2, day: '01', cents: 7, updated: 11 }, { id: 1, day: '01', cents: 6, updated: 12 }]; const x = load([], b, { bookmark: null, late: 3 }), y = load(x.table, b, { bookmark: x.bookmark, late: 3 }); return x.table.length === 2 && sums(x.table)['01'] === 13 && x.bookmark === 12 && x.changed.join() === '01' && sums(y.table)['01'] === 13 && y.table.length === 2 && y.changed.length === 0 && y.bookmark === 12 }],
    ['It comes late, but not too late', () => { const t = [{ id: 1, day: '05', cents: 5, updated: 100 }], L = u => load(t, [{ id: 9, day: '04', cents: 1, updated: u }], { bookmark: 100, late: 20 }); const a = L(81), b = L(80); return a.table.length === 2 && a.changed.join() === '04' && a.bookmark === 100 && b.table.length === 1 && b.changed.length === 0 && t.length === 1 }],
    ['It moves to a different day', () => { const t = [{ id: 1, day: '05', cents: 5, updated: 100 }, { id: 2, day: '05', cents: 1, updated: 100 }], r = load(t, [{ id: 1, day: '06', cents: 5, updated: 101 }, { id: 2, day: '05', cents: 1, updated: 102 }, { id: 2, day: '07', cents: 9, updated: 99 }], { bookmark: 100, late: 50 }); return r.changed.join() === '05,06' && sums(r.table)['05'] === 1 && sums(r.table)['06'] === 5 && Object.keys(sums(r.table)).length === 2 && r.bookmark === 102 }],
    ['Gone stays gone', () => { const a = load([{ id: 1, day: '05', cents: 5, updated: 10 }], [{ id: 1, day: '05', cents: 5, updated: 20, deleted: true }], { bookmark: 10, late: 100 }), b = load(a.table, [{ id: 1, day: '05', cents: 5, updated: 15 }], { bookmark: a.bookmark, late: 100 }), d = load(b.table, [{ id: 1, day: '05', cents: 8, updated: 30 }], { bookmark: 20, late: 100 }); return a.changed.join() === '05' && Object.keys(sums(a.table)).length === 0 && Object.keys(sums(b.table)).length === 0 && b.changed.length === 0 && sums(d.table)['05'] === 8 && d.changed.join() === '05' }],
    ['In any order, in any pieces', () => { let s = 4; const r = n => (s = s * 16807 % 2147483647) % n; for (let k = 0; k < 60; k++) { const all = Array.from({ length: 40 }, (_, i) => ({ id: r(9), day: 'd' + r(4), cents: r(50), updated: i + 1, ...(r(6) ? {} : { deleted: true }) })); const one = load([], all, { bookmark: null, late: 1e9 }); let t = [], bm = null; const mixed = [...all].sort(() => r(3) - 1); while (mixed.length) { const x = load(t, mixed.splice(0, 1 + r(9)), { bookmark: bm, late: 1e9 }); t = x.table; bm = x.bookmark } const o = z => JSON.stringify(Object.entries(sums(z)).sort()); if (o(one.table) !== o(t) || bm !== 40) return false } return true }]] } },
  'O5-3': { code: { contract: `<code>reconcile(a, b, {known})</code> compares two systems. <code>a</code> and <code>b</code> are lists of <code>{key, cents}</code>. The same <code>key</code> may be in a list several times, and then it’s added up (and that’s written down, see below). → <code>{total, groups, rest, doubles}</code>. <code>total</code> is the sum of <code>a</code> minus the sum of <code>b</code>. <code>known</code> is a list of reasons <code>{name, test(key, inA, inB)}</code>, where <code>inA</code> and <code>inB</code> are the cents, or <code>null</code> if it’s not in there. For each key with a difference, the first reason whose <code>test</code> says yes gets it. <code>groups</code> → <code>{name, cents, count}</code> for each reason that got anything, where <code>cents</code> is its part of <code>total</code>, sorted by size without regard to the sign, the largest first (if they’re the same, by name). <code>rest</code> → everything that nobody can explain: <code>{key, cents}</code>, sorted in the same way, by <code>key</code> if they’re the same. Together, <code>groups</code> and <code>rest</code> have to make exactly <code>total</code>. <code>doubles</code> → a sorted list of all keys that are in one of the lists more than once.`,
   stub: `function reconcile(a, b, { known }) {\n  const sum = l => l.reduce((s, x) => s + x.cents, 0);\n  return { total: sum(a) - sum(b),\n           groups: [], rest: [], doubles: [] };\n}\n`,
   tests: [
    ['Down to the last cent', () => { const A = [{ key: 'o1', cents: 100 }, { key: 'o2', cents: 250 }, { key: 'o3', cents: 70 }, { key: 'o3', cents: 70 }], B = [{ key: 'o1', cents: 100 }, { key: 'o2', cents: 200 }, { key: 'o3', cents: 70 }, { key: 'o4', cents: 30 }]; const r = reconcile(A, B, { known: [] }); return r.total === 90 && r.groups.length === 0 && JSON.stringify(r.rest) === '[{"key":"o3","cents":70},{"key":"o2","cents":50},{"key":"o4","cents":-30}]' && r.doubles.join() === 'o3' }],
    ['What’s known already', () => { const A = [{ key: 'g1', cents: 500 }, { key: 'g2', cents: 300 }, { key: 'x', cents: 90 }], B = [{ key: 'late', cents: 1000 }, { key: 'x', cents: 90 }, { key: 'y', cents: 5 }]; const r = reconcile(A, B, { known: [{ name: 'gift cards', test: k => k[0] === 'g' }, { name: 'only there', test: (k, x, y) => x === null && y > 100 }, { name: 'never', test: () => false }, { name: 'all', test: k => k === 'g1' || k === 'x' }] }); return r.total === -205 && JSON.stringify(r.groups) === '[{"name":"only there","cents":-1000,"count":1},{"name":"gift cards","cents":800,"count":2}]' && JSON.stringify(r.rest) === '[{"key":"y","cents":-5}]' }],
    ['Zero isn’t the same as nothing', () => { const seen = []; const r = reconcile([{ key: 'a', cents: 0 }, { key: 'b', cents: 5 }], [{ key: 'b', cents: 0 }, { key: 'c', cents: 0 }], { known: [{ name: 'n', test: (k, x, y) => { seen.push([k, x, y].join()); return false } }] }); return r.total === 5 && r.rest.length === 1 && seen.join(';') === 'b,5,0' }],
    ['It always adds up', () => { let s = 8; const r = n => (s = s * 16807 % 2147483647) % n; for (let k = 0; k < 200; k++) { const L = () => Array.from({ length: r(30) }, () => ({ key: 'k' + r(20), cents: r(500) - 100 })), A = L(), B = L(), x = reconcile(A, B, { known: [{ name: 'even', test: q => +q.slice(1) % 2 === 0 }, { name: 'big', test: (q, i, j) => Math.abs((i ?? 0) - (j ?? 0)) > 200 }] }); const S = l => l.reduce((t, y) => t + y.cents, 0); if (x.total !== S(A) - S(B) || S(x.groups) + S(x.rest) !== x.total || x.rest.some(y => y.cents === 0)) return false } return true }]] } },
  'O5-4': { code: { contract: `<code>ask(model, {metric, by, where})</code> → a list of rows, sorted by the values of <code>by</code> in this order. <code>model</code> is <code>{facts, dims, metrics}</code>. <code>facts</code> is a list of what happened, for instance <code>{day: '2026-12-01', customer: 7, order: 'o1', cents: 500}</code>. <code>dims</code>: name of a field in the facts → list of rows with an <code>id</code>, e.g. <code>{customer: [{id: 7, city: 'LA'}]}</code>. <code>by</code> is a list of names: <code>'day'</code> is a field of the facts, <code>'customer.city'</code> a field of the row that belongs to it, and <code>'month'</code> is always the first seven characters of <code>day</code>. If there’s no such row, the value is <code>null</code>, and it comes last in the order. <code>where</code> is an object: such a name → the value that it has to have. Both may be missing. <code>metrics</code>: name → <code>{kind: 'sum', of}</code>, <code>{kind: 'count'}</code>, <code>{kind: 'unique', of}</code> (how many different ones), or <code>{kind: 'ratio', top, bottom}</code> with the names of two other metrics; each of them may also have a <code>where</code> of its own, which applies in addition. A ratio is worked out from the two sums of the group, and it’s <code>null</code> if the lower one is 0. Each row has the names from <code>by</code> and the name of the metric. If <code>by</code> is empty, it’s exactly one row. Otherwise, a group is there if at least one fact belongs to it after the <code>where</code> of the question. A metric or a field that doesn’t exist (neither in any fact nor in the rows of the dimension): throw an <code>Error</code> whose message contains its name.`,
   stub: `function ask(model, { metric, by = [], where = {} }) {\n  const m = model.metrics[metric];\n  let sum = 0;\n  for (const f of model.facts) sum += f[m.of];\n  return [{ [metric]: sum }];\n}\n`,
   tests: [
    ['One number, cut in every way', () => { const M = { facts: [{ day: '2026-11-03', customer: 1, order: 'a', cents: 400 }, { day: '2026-11-03', customer: 1, order: 'a', cents: 100 }, { day: '2026-12-01', customer: 2, order: 'b', cents: 300 }, { day: '2026-12-09', customer: 9, order: 'c', cents: 50 }], dims: { customer: [{ id: 1, city: 'LA' }, { id: 2, city: 'NY' }] }, metrics: { revenue: { kind: 'sum', of: 'cents' }, orders: { kind: 'unique', of: 'order' }, lines: { kind: 'count' } } }, j = q => JSON.stringify(ask(M, q)); return j({ metric: 'revenue' }) === '[{"revenue":850}]' && j({ metric: 'revenue', by: ['month'] }) === '[{"month":"2026-11","revenue":500},{"month":"2026-12","revenue":350}]' && j({ metric: 'orders', by: ['customer.city'] }) === '[{"customer.city":"LA","orders":1},{"customer.city":"NY","orders":1},{"customer.city":null,"orders":1}]' && j({ metric: 'lines', by: ['month', 'customer.city'], where: { 'customer.city': 'LA' } }) === '[{"month":"2026-11","customer.city":"LA","lines":2}]' && j({ metric: 'revenue', where: { month: '2025-01' } }) === '[{"revenue":0}]' && j({ metric: 'revenue', by: ['day'], where: { month: '2025-01' } }) === '[]' }],
    ['Not the average of the averages', () => { const M = { facts: [{ day: '2026-12-01', order: 'a', cents: 1000 }, { day: '2026-12-02', order: 'b', cents: 100 }, { day: '2026-12-02', order: 'c', cents: 100 }, { day: '2026-12-02', order: 'd', cents: 100 }], dims: {}, metrics: { revenue: { kind: 'sum', of: 'cents' }, orders: { kind: 'unique', of: 'order' }, basket: { kind: 'ratio', top: 'revenue', bottom: 'orders' } } }; const d = ask(M, { metric: 'basket', by: ['day'] }); return ask(M, { metric: 'basket' })[0].basket === 325 && d[0].basket === 1000 && d[1].basket === 100 && ask(M, { metric: 'basket', where: { day: 'x' } })[0].basket === null }],
    ['A metric with a condition of its own', () => { const M = { facts: [{ day: '2026-12-01', order: 'a', type: 'sale', cents: 100 }, { day: '2026-12-01', order: 'a', type: 'return', cents: 30 }, { day: '2026-12-05', order: 'b', type: 'sale', cents: 100 }], dims: {}, metrics: { sold: { kind: 'sum', of: 'cents', where: { type: 'sale' } }, back: { kind: 'sum', of: 'cents', where: { type: 'return' } }, share: { kind: 'ratio', top: 'back', bottom: 'sold' } } }; return ask(M, { metric: 'share' })[0].share === .15 && ask(M, { metric: 'back', by: ['day'] }).map(r => r.back).join() === '30,0' && ask(M, { metric: 'share', by: ['day'] }).map(r => r.share).join() === '0.3,0' && ask(M, { metric: 'sold', where: { type: 'return' } })[0].sold === 0 }],
    ['A name that nobody knows', () => { const M = { facts: [{ day: '2026-12-01', customer: 1, cents: 1 }], dims: { customer: [{ id: 1, city: 'LA' }] }, metrics: { revenue: { kind: 'sum', of: 'cents' }, odd: { kind: 'ratio', top: 'revenue', bottom: 'nope' } } }, bad = (q, n) => { try { ask(M, q); return false } catch (e) { return e instanceof Error && e.message.includes(n) } }; return bad({ metric: 'profit' }, 'profit') && bad({ metric: 'odd' }, 'nope') && bad({ metric: 'revenue', by: ['colour'] }, 'colour') && bad({ metric: 'revenue', by: ['customer.zip'] }, 'zip') && bad({ metric: 'revenue', where: { 'driver.name': 'x' } }, 'driver') }]] } },
  'O5-5': { pset: { items: [
    { q: 'Order 7 costs 90 dollars and has 3 items and 2 payments. Somebody joins the orders with the items and with the payments, and adds up the price of the order. How many dollars does he get for this order?', ans: 540, tol: 0, sol: '3 × 2 rows, and each of them says 90.' },
    { q: 'Store A: 1,000 visitors, 10 percent buy something. Store B: 100 visitors, 30 percent buy. How many percent is that for both together?', ans: 11.8, tol: 0.05, sol: '(100 + 30) / 1,100. The average of 10 and 30 would be 20, and that’s quite wrong.' },
    { q: 'Each day, 1,000 different people open the app, for 30 days. Of these, 800 are the same ones every day, and the other 200 are always new ones. How many different people were there in the month?', ans: 6800, tol: 0, sol: '800 + 30 × 200. You can’t get that from the thirty daily numbers.' },
    { q: 'The stock on Monday is 50, on Tuesday 40, on Wednesday 60. What’s the average stock?', ans: 50, tol: 0, sol: '150 isn’t a stock. Over time you take the average, or the last one.' },
    { q: 'A table with 400 million rows, 30 columns of 8 bytes each. Somebody asks for the sum of one column. The warehouse only reads that one, and presses it to a quarter. How many GB does it read (1 GB = 1,000 million bytes)?', ans: 0.8, tol: 0.01, sol: '400 million × 8 bytes = 3.2 GB, and a quarter of it. Row by row it would’ve been 96.' },
    { q: 'And what does it cost at 6 dollars for each TB that’s read, if a dashboard asks that every minute, for 30 days?', ans: 207, tol: 1, sol: '43,200 questions × 0.0008 TB × 6. So look at who’s watching it at night.' },
    { q: 'In November, 200 new customers came. 70 of them bought something in December as well. Retention after one month, in percent?', ans: 35, tol: 0, sol: '70 / 200.' }] } },
  'O5-6': { rubric: { given: `<p>A gym chain with 12 studios. In the meeting, the boss asks, “How many active members do we have?” Three people answer. Sales says 18,400: everybody with a contract. The studios say 9,100: everybody who was there in December. The app team says 13,000: everybody who’s opened the app in the last 90 days. The boss would like to have one number on Monday mornings, and to see if it gets better.</p>`, prompt: 'Write one page for him. What should the number be called, and how exactly is it defined? Where does it come from? What’s one row in your table, and what’s around it? What could go wrong when it’s worked out? And how will people find out that it isn’t right any more?', points: [
    'First the question back: what does he want to decide with it? That decides which of them it is', 'Nobody’s wrong; they’re three different numbers, and each gets a name of its own', 'One definition that leaves nothing open: who, in which period, on which day, in which time zone', 'The odd cases are decided: frozen contracts, trial members, two contracts for one person, employees', 'One row is one visit (or one contract per day), and that’s written down', 'Around it: member, studio, day, kind of contract', 'If somebody changes studios, old visits stay with the old studio', 'People who go to two studios are counted once for the chain, so the studios don’t add up to the whole', 'Comparing weeks with weeks, and not a half month with a full one; and last year, because of January', 'Checks: no visit without a member, no day without visits in a studio that was open, compared with the turnstiles', 'The time of the last update is on the page, and if it’s old, somebody’s told', 'The definition has an owner and a place, and a change is announced with the old numbers worked out again'] } }
 } }, {
why: `“How much did we sell in December?” It’s one of the simplest questions that there is. And if you ask three people in a company, you’ll get three numbers, and each of them can show you his. That isn’t because they’re careless. They’ve counted different things, and nobody’s noticed for years. In the postings, this is called data modeling, ETL, semantic layer and business metrics, and it’s the part of the work where you talk most to people who can’t program. You’ll build tables in which one can’t add up wrongly so easily, you’ll load them so that it may break down at any time, you’ll make two systems agree to the last cent, and at the end you’ll have a small language in which each number exists only once.`,
order: '1 2 3 4 5 O5-1 6 7 O5-2 8 9 O5-3 10 O5-5 11 12 O5-4 13 14 15 O5-6 16 v',
lesson: `
<h3>1. Three numbers</h3>
<p>Monday, nine o’clock. “How much did we sell in December?” Sales says 1.28 million. Accounting says 1.24. And on the dashboard in the hallway it says 1.31.</p>
<p>For twenty minutes, nobody talks about December. They talk about whose number’s right. And then somebody says, “Could the developers look into that?”, and everybody looks at you.</p>
<p>So you look. And what do you find? One of them counts an order when it’s placed, and the other one when it’s been paid. One of them has taken off what was sent back. One of them includes the shipping. And one of them thinks that December ends at midnight in London. Nobody’s made a mistake in his arithmetic! They’ve just answered three different questions, and given the same name to all of them.</p>
<p>So there are two things to do, and they’re quite different. The one is technical: bring the data into a shape in which it’s hard to add up wrongly. And the other one’s about people: agree on what the word means. The second one’s harder. But if you’ve done the first one badly, you’ll never even get to it.</p>

<h3>2. Not in the shop</h3>
<p>The first idea is to ask the database of the shop. That’s where the orders are. You write a query that adds up three years, and it takes four minutes. And in those four minutes, nobody can pay.</p>
<p>The shop has thousands of tiny questions. “What’s in the basket of customer 7?” It needs one row, all of it, at once. And you’ve got one huge question. “Add up one column, over forty million rows.” These two want opposite things. For the shop you store whole rows next to each other, and for adding up you’d store whole <i>columns</i> next to each other, so that it only has to read the one that it needs. You’ve built both of them already, in the part about data.</p>
<p>So you copy everything into a second database which is only there for such questions. It’s called a <b>data warehouse</b>. BigQuery, Snowflake and Redshift are such databases, and for a small company an extra PostgreSQL does it for quite a while. And there’s a second reason for it, which is just as good. The shop’s only one of several sources. The ads are somewhere else, the payments are at Stripe, the customers who call are in Salesforce. Somewhere they have to meet.</p>

<h3>3. What is one row?</h3>
<p>And now you’ve got tables in front of you, and you’d like to start. Stop for a moment. There’s one question that comes before all others, and if you skip it, everything after it goes wrong. What does <i>one row</i> stand for?</p>
${runjs('Order 1 costs 90 dollars, and has two items in it. How much was sold altogether?', `
const orders = [{ order: 1, total: 90 },
  { order: 2, total: 40 }];
const items = [
  { order: 1, product: 'fern', price: 50 },
  { order: 1, product: 'pot', price: 40 },
  { order: 2, product: 'cactus', price: 40 }];
// join: for each item, its order next to it
const joined = items.map(i => ({ ...i,
  ...orders.find(o => o.order === i.order) }));
for (const r of joined)
  console.log(r.order, r.product.padEnd(6),
    r.price, r.total);
const sum = (l, f) =>
  l.reduce((s, r) => s + r[f], 0);
console.log('sum of total:', sum(joined, 'total'));
console.log('sum of price:', sum(joined, 'price'));
`.replace(/=>/g, '=&gt;'))}
<p>220 dollars, and it was only 130. No error, no warning. The 90 are simply in there twice, because after the join a row isn’t an order any more. It’s an item. And the 90 belong to the order.</p>
<p>It’s called a <b>fan-out</b>, and it’s in more reports than anybody would like to know. So say it out loud, and write it at the top of each table: “One row is one item of one order.” That’s called the <b>grain</b>. And then only put things in there that belong to this one row. The price of the item does. The total of the order doesn’t. And take the smallest one that there is. You can always add up. But you can’t take apart what somebody’s already added up, and next week they’ll ask about exactly that.</p>

<h3>4. A star</h3>
<p>So each row is something that happened. Somebody bought a cactus on December 1. That’s called a <b>fact</b>. It’s long and thin: a few numbers, and many, many rows. And what would people like to know about it? By month. By city. By kind of plant. Only new customers. So <i>who</i>, <i>what</i>, <i>where</i> and <i>when</i>. Those are the <b>dimensions</b>, and they’re short and wide: a few thousand rows, and everything that somebody could ever want to sort by.</p>
${c(`
            dim_date
               |
dim_customer - FACT - dim_product
               |
            dim_store

FACT: one row = one item of one order
  day | customer | product | store
      | quantity | cents`)}
<p>If you draw it, it looks like a star, and so it’s called a <b>star schema</b>. Ralph Kimball wrote a book about it in 1996, and it’s still done like that nearly everywhere.</p>
<p>And why is that good? Because every question looks the same. Take the fact table, attach one or two dimensions, filter, group, add up. Nobody has to know which of the 300 tables of the shop has the city in it. And there’s one more rule in it that protects you from the 220. A dimension has exactly <i>one</i> row for each customer. So attaching it never makes more rows. The facts in the middle stay as many as they were.</p>
<p>It even has a table for the days. That looks silly at first. But whether December 24 is a holiday, in which week of <i>your</i> business year it is, and if it was a Tuesday, somebody has to write down once.</p>

<h3>5. She’s moved</h3>
<p>Ann has bought a lot in Los Angeles. In November she moves to New York. So you write New York into her row. And now somebody looks at the sales in Los Angeles for October. And they’ve gone down. In October! It’s long past.</p>
<p>The past changes, because you only know what’s true <i>now</i>. Is that bad? It depends. If you’d only misspelled her name, it’s right that it’s corrected everywhere. But if the manager in Los Angeles gets a bonus for his October, you’ll hear from him.</p>
<p>So there are two ways, and they’ve got dull names. <b>Type 1</b>: write over it, and the past goes along. <b>Type 2</b>: the old row’s closed, and a new one begins.</p>
${c(`
key | customer | city | from       | to
101 | ann      | LA   | 2024-03-01 | 2026-11-15
207 | ann      | NY   | 2026-11-15 | (open)`)}
<p>And for that the warehouse needs a number of its own for each <i>version</i> of her, since “ann” is now there twice. An order from October points to 101, and one from December to 207. So October stays in Los Angeles, for ever.</p>
<p>And be careful with the dates. The one ends on exactly the day on which the next one begins, and it counts from the beginning on, and up to <i>before</i> the end. Then there’s never a gap, and never a day with two Anns.</p>
<p>But the shop writes over it. It doesn’t keep any history. So you have to look every day, compare it with yesterday, and write down what’s different. And what you didn’t write down in time, nobody can tell you any more. That’s why it’s one of the first things that you switch on.</p>

<h3>6. Three rooms</h3>
<p>And how does it all get over there? People used to fetch it, tidy it up on the way, and then load what was left. Fetch, transform, load: <b>ETL</b>. And then there was a mistake in the tidying up, and the original was gone.</p>
<p>So today it’s mostly the other way round. First you load it exactly as it is, with all its dirt. And then you tidy up over there, with SQL, in several steps, and keep each of them. <b>ELT</b>. If something was wrong, you do it again from the original, as often as you like.</p>
<p>And most people make three rooms for it. In the first one it’s <b>raw</b>, and nobody changes anything. In the second one each source is cleaned, just by itself: names that one can understand, cents to dollars, times in one time zone, duplicates out. They call that <b>staging</b>. It still looks like the shop, only washed. And in the third one there are the stars, in the words of the company and no longer in those of the shop. “Customer”, “order”, “store”. People only ever get to see this last one, and it’s often called <b>marts</b>.</p>
<p>So each thing’s only put right once. If in the shop a status is called <code>P3</code> and means “paid”, it says so in <i>one</i> place. And whoever comes later doesn’t need to know that there was ever such a thing as P3.</p>

<h3>7. Only what’s new</h3>
<p>In the beginning you do everything again each night, from the first order to the last. That’s the best way, and stay with it as long as it’s fast enough! Nothing can get out of step. But someday it’ll take six hours, and then you only want to take what’s new.</p>
<p>So you keep a bookmark: “I’ve got everything up to 3:12 a.m.” And tomorrow you take what was changed after that. It sounds easy, and there are three traps in it.</p>
<p><b>It breaks off in the middle.</b> And then somebody starts it again. If you just add the rows, they’re in there twice. So don’t add. Replace: if this number’s there already, write over it. Then you can run it as often as you like, and it’s always the same afterwards. It’s the word that you’ve met so often now, <b>idempotent</b>.</p>
<p><b>Something comes late.</b> A phone was in a tunnel and sends its order an hour later. Its time is from before your bookmark. So go back a bit further each time, for instance three days. Most of that you’ve got already, and since you’re replacing, it doesn’t matter.</p>
<p><b>Something changes later.</b> An order from November is returned in January. So November’s different now. If you’ve got a small table with the sums for each day, this one day has to be worked out again. You need to know which days were touched. And what was deleted over there needs a note here, “deleted,” or else it comes back with the next late delivery.</p>
<p>And when you’ve found a mistake in the calculation, you do the old days again, with the new one. They call that a <b>backfill</b>. If the first trap’s been solved, it’s only a loop over the days.</p>

<h3>8. It ran, and it’s wrong</h3>
<p>With a normal program, you notice when it’s broken. It falls over. Here it runs through, everything’s green, and the number’s wrong. And it’s on the wall, and somebody’s ordering four hundred cacti because of it.</p>
<p>So you need checks that look at the <i>data</i> and not at the code. And there’s a nice trick for that: each check is a query that looks for what mustn’t exist. If it finds nothing, all’s well. And if it finds something, you’ve got the bad rows right there.</p>
${c(`
-- the same item twice?
SELECT item_id FROM fct_items
GROUP BY item_id HAVING count(*) &gt; 1;

-- an item for a customer we don't know?
SELECT f.* FROM fct_items f
LEFT JOIN dim_customers d
  ON d.key = f.customer_key
WHERE d.key IS NULL;

-- a status that nobody's heard of?
SELECT DISTINCT status FROM stg_orders
WHERE status NOT IN ('open','paid','sent');`)}
<p>Is it unique? Is it never empty? Is it one of these? Does the other one exist? With these four you’ll find most of it. The first one goes on every table, for the number of the row, because then you’d have found the 220 dollars as well. And the third one’s the alarm for the day on which somebody in the shop invents a fourth status and doesn’t tell you.</p>
<p>And then a few about amounts. Did as many orders come yesterday as on any other Tuesday? Zero orders aren’t a mistake for SQL. For a shop they are.</p>

<h3>9. Does it agree?</h3>
<p>All checks are green. And it still could be wrong, since perhaps a whole store’s missing, and nobody notices when something isn’t there. So you compare it with somebody who’s counted in a completely different way. With accounting. With Stripe. With the cash register.</p>
<p>And it won’t agree. It never does, the first time. You’ve got 42,350 dollars more. What now? Don’t stare at the two totals. Go down to the smallest thing that’s in both, each single order, and lay them side by side. Then there are only three kinds: only here, only there, and in both but different. And those you look through, beginning with the largest. After ten of them you see a pattern. “Oh, those are all gift cards.” Give it a name, take out everything that belongs to it, and look at what’s left.</p>
${tab(['', 'dollars'], [
 ['Ours', '1,284,300'], ['returns, in the month of the order', '− 31,200'], ['gift cards', '− 9,800'],
 ['the last evenings of November and December, because of the time zone', '+ 2,150'], ['paid twice, and counted twice', '− 3,500'], ['<b>Accounting</b>', '<b>1,241,950</b>']])}
<p>That’s called <b>reconciling</b>, and the list’s called a bridge. And it isn’t finished when it’s nearly right. “The rest’s just rounding,” people like to say. In the rest there may be 5,000 too much and 5,000 too little. So down to the cent. And from then on a program does it, every morning, and only tells you about what’s <i>not</i> on the list of known reasons.</p>
<p>It’s the least popular work there is. And it’s the reason why somebody will believe your numbers.</p>

<h3>10. What you may add up</h3>
<p>You’ve got a row for each item, with the cents. You can add those up over anything, over days, stores and customers. It always makes sense. Those are the nice numbers.</p>
<p>And then there are the others.</p>
<p><b>Balances.</b> How much is in the warehouse? 50 on Monday, 40 on Tuesday. Over all <i>stores</i> you can add that up. Over the <i>days</i> you can’t, or else you’d have 90 cacti. Over time you take the last one, or the average.</p>
<p><b>Shares and averages.</b></p>
${runjs('Two days. On the first, one person buys something for 1,000. On the second, three people buy something for 100 each. How much does somebody spend on average?', `
const days = [
  { day: 'Mon', revenue: 1000, orders: 1 },
  { day: 'Tue', revenue: 300, orders: 3 }];
const avg = days.map(d => d.revenue / d.orders);
console.log('each day:', avg.join(', '));
console.log('average of averages:',
  (avg[0] + avg[1]) / 2);
const r = days.reduce((s, d) => s + d.revenue, 0);
const o = days.reduce((s, d) => s + d.orders, 0);
console.log('properly:', r / o);
`.replace(/=>/g, '=&gt;'))}
<p>550 or 325. Tuesday has three people in it, and should count three times as much. So never store the average. Store what it’s made of, the sum and the number, and divide at the very end, for whatever somebody’s looking at just then.</p>
<p><b>Different people.</b> A thousand visitors on Monday, a thousand on Tuesday. How many were there in the two days? You can’t know! Perhaps they were the same ones. So if you’ve only kept the daily numbers, the one for the month is gone for good. You need the single visits. Or a small sketch for each day that can be put together, and that’s a nice subject of its own.</p>

<h3>11. What does it mean?</h3>
<p>So the tables are good now. And somebody in marketing writes a query for revenue. And somebody in finance does. And it’s in the dashboard, and in an Excel file. Four times, a little different each time. And so we’re back on Monday at nine.</p>
<p>So the formula itself has to be somewhere, and only once. Not the number. The <i>definition</i>. What’s added up, what’s left out, by which date. With a name, a sentence that anybody can understand, and the name of somebody who decides if there’s an argument about it.</p>
${c(`
net_revenue
  is:    sum of cents
  from:  order items
  where: paid, and not a gift card
  minus: returns, on the day of the return
  by:    day of the order, Los Angeles time
  owner: finance (Dana)`)}
<p>And then nobody writes that SQL himself any more. He says, “<code>net_revenue</code>, by month, for New York,” and a machine makes the query out of it. Each time with the same formula, whoever’s asking. That’s called a <b>semantic layer</b>, or a metrics layer, and it’s a word that’s turned up in very many postings lately.</p>
<p>And why just now? Because people are asking language models. “How was December?” The model writes you some SQL in two seconds, and it looks wonderful, and it joins the orders with the items and adds up the total. You know what comes of it. But if all it can do is choose from a list of numbers that somebody’s thought about, it can’t go wrong like that.</p>

<h3>12. Asking by name</h3>
<p>How would such a machine work? There are three kinds of things in it, and you know all of them by now. There are the facts, with what happened. There are the dimensions, with everything that one can group by. And there are the numbers, and each of them is one of very few kinds.</p>
<p>The simple ones count or add up: a <b>sum</b>, a <b>count</b>, or how many <b>different</b> ones there are. And then there are those that are made from others, and the most important one is the <b>ratio</b>: revenue for each order, returns as a share of sales. And for that you can now see why it has to be a kind of its own, and why it mustn’t be just a column. First it has to work out the upper one for the group, and then the lower one, and only then divide. Otherwise it’s 550.</p>
<p>And each number can bring a condition along. “Only if it’s paid.” That one’s always there, and whoever’s asking doesn’t even need to know about it. And what he asks for in addition, “only New York,” comes on top.</p>
<p>And what does it do if somebody asks for something that doesn’t exist? For <code>profit</code>, or for the color of the customer? It says so. Loudly. It doesn’t give back 0, and it doesn’t guess. A wrong number’s worse than none. You’ll see in the exercise that it’s about fifty lines.</p>

<h3>13. The three that they always ask</h3>
<p>If there’s SQL in an interview, it’s nearly always about one of these three. With <code>GROUP BY</code>, many rows become one. A <b>window function</b> leaves them all there, and writes something next to each one. It’s the <code>OVER</code> that tells you.</p>
<p><b>The latest order of each customer.</b> Number them, for each customer starting from 1, the newest first, and then take the ones.</p>
${c(`
SELECT customer, day, cents FROM (
  SELECT *, row_number() OVER (
    PARTITION BY customer
    ORDER BY day DESC) AS n
  FROM orders) x
WHERE n = 1;
-- ann 2027-01-02 1000 | bo 2026-12-28 3000 …`)}
<p>Why the second <code>SELECT</code> around it? Because <code>WHERE</code> comes before the numbering. You can’t filter by something that’s not there yet.</p>
<p><b>A running total, and the difference from the day before.</b></p>
${c(`
SELECT day, cents,
  sum(cents) OVER (ORDER BY day) AS total,
  cents - lag(cents) OVER (ORDER BY day)
    AS diff
FROM orders;
--  11-03  4000   4000
--  11-20  1500   5500  -2500
--  12-01  2500   8000   1000`)}
<p>And if two have the same day, they both get the same total, with both of them already in it. People like to ask about that one.</p>
<p><b>Who comes back?</b> Put everybody in the group of the month in which he first bought something. That’s his <b>cohort</b>. And then count, for each group, how many are there again one month later, and two.</p>
${tab(['First bought in', 'same month', '1 later', '2 later'], [['2026-11', '2', '2', '1'], ['2026-12', '1', '0', '–'], ['2027-01', '1', '–', '–']])}
<p>And look at the dashes. December hasn’t got a “2 later” yet! It isn’t zero, it just hasn’t happened. If you write a 0 there, everybody thinks that the customers are running away. The query by itself does write a 0 there, so you have to take it out.</p>

<h3>14. Every night</h3>
<p>There are forty tables now, and some are made from others. First the cleaned orders, then the customers with their history, then the facts, and then the sums. So it’s a graph, with no circles in it, and it’s the same thing as the jobs in the pipeline. What doesn’t need the others runs beside them, and if one’s broken, everything behind it stops. They call it a <b>DAG</b> here as well, and the program that starts it at four in the morning and tries again is an <b>orchestrator</b>, such as Airflow.</p>
<p>And what happens if it’s broken? At nine o’clock, people look at the dashboard. There’s a number there. It’s the one from yesterday. Nobody notices! So write on each page, “As of today, 4:40 a.m.” And if it’s older than it should be, it’s written there in red, and somebody’s told before nine o’clock. An old number that says it’s old does no harm.</p>
<p>And if a check’s failed? You’ve got to decide that beforehand, for each of them. If the number of the row isn’t unique, then stop, and rather show yesterday’s. If there are three orders without a city, go on, and write somebody a message.</p>
<p>And last of all, think about what you throw away. There’s a cost for each question to a large warehouse, and it goes by how much has to be read. A dashboard that refreshes itself every minute, on a screen in the hallway, also at night, and at weekends. You know already where such bills come from.</p>

<h3>15. “What would you do if it went up?”</h3>
<p>And now somebody comes to you. “Can you build me a dashboard with the active users?” You can say yes, and in two weeks you’ve built it, and he looks at it twice.</p>
<p>Or you ask one question. “If this number goes up next week, what will you do? And if it goes down?” Sometimes he thinks for a while, and then says, “Nothing, actually.” Then you’ve saved two weeks. And sometimes he says, “Then I’d call everybody who hasn’t been there for a month.” So he doesn’t need a number at all. He needs a list with phone numbers, every Monday. And that’s done in an afternoon.</p>
<p>And then ask until nothing’s left open. Active, what’s that? Somebody who’s opened the app? Who’s done something in it? In which period? What about our own people? What about somebody who canceled yesterday? He’ll be surprised himself at how many questions there are. And write down his answers, in his words, and send it to him. That’s the definition. It’s worth more than the SQL.</p>
<p>And then show him a first version with real numbers, as early as possible, even if it’s ugly. “18,400? That can’t be right.” That sentence is exactly what you need. He knows his business, and sees in two seconds what you’d never find.</p>

<h3>16. Saying it out loud</h3>
<p>Questions about data are partly SQL, and partly the story about Monday at nine. If you can tell that one, with a bridge at the end that comes out even, you’re better than most.</p>
${ask('Two reports show different revenue for the same month. How do you find out why?', 'I don’t compare the totals. I go down to the lowest grain that both have, usually the order, and do a full outer join: only in A, only in B, in both but different. I sort by amount, find patterns such as time zones, returns, gift cards, tests, and duplicates from a join, and give each one a name until the difference is explained to the cent. Then I agree with the owner on one definition, give the other number a different name, and run the comparison automatically every day, with an alert for anything that isn’t a known reason.', 'What would you do if 300 dollars stay unexplained?')}
${ask('What’s a star schema, and why not just query the production tables?', 'Facts in the middle, one row per event at a declared grain, with keys to dimensions around it that describe who, what, where and when. Queries all have the same form, a dimension has one row per member so that joins don’t multiply the facts, and columnar warehouses are fast at it. On production, a big scan disturbs the customers, the tables are made for single changes, history gets overwritten, and the other sources aren’t there.', 'A customer moves to a different region. How do you keep last year’s numbers right?')}
${ask('How do you make a daily load safe to run again?', 'It replaces instead of adding: either I delete and insert a whole day in one transaction, or I merge by a unique key and keep the newer version. I read from the last watermark minus a few days, so that late rows are caught. Deletions are kept as markers. I work out again only the days that were touched. Then a retry, a crash in the middle and a backfill are all the same operation. And afterwards I run checks for uniqueness, missing keys and the number of rows.', 'The source doesn’t have a column that says when a row was changed. What now?')}`,
project: { name: 'onenumber', goal: 'From a real source to one number on a page that you’d stake your name on.', stages: [
 ['O5-1', 'the star', '<p>Take something that produces data and that you care about: your delivery offers, your bank statement, a public data set of your city. Put it into a PostgreSQL of its own, in three rooms. Write at the top of each table what one row is.</p>', ['One fact table and three dimensions, one of them with a history.', 'I can answer five questions with queries that all look the same.']],
 ['O5-2', 'every night', '<p>A program that loads what’s new, each night. Kill it in the middle. Run it three times. Send it something from last week.</p>', ['Afterwards, the sums were always the same.', 'The page says how old the numbers are, and turns red if it’s too old.']],
 ['O5-3', 'the bridge', '<p>Find a second source for the same thing: the app’s own statement, the bank, the receipt. Compare them for a whole month.</p>', ['The difference is explained to the cent, with a table.', 'I found at least one mistake. It was mine, or theirs.']],
 ['l16', 'by name', '<p>Your numbers in one file, with definition and owner, and your <code>ask</code> in front of the database, so that it makes SQL out of it. And then let a language model use it: it may only choose a name, a grouping and a filter.</p>', ['Ten questions in plain English, and I’ve checked each answer by hand.', 'In the README there’s the story of a number that was wrong, and how I noticed.']]] },
tasks: {
'O5-1': { title: 'The day she moved', task: 'Every evening you get a list of all customers as they are. You keep a diary, so that in two years you can still say where Ann lived on November 14.</p><p>On October 1 she’s in Los Angeles. On November 15 the list says New York. So the old row ends on the 15th, and a new one begins. On the 14th she was in LA, and on the 15th in New York.',
  hints: ['First take out what began today, and open again what was closed today. Then it’s as it was yesterday evening, and running it twice isn’t a special case any more.', 'To compare two objects regardless of the order of their fields, sort the names, also inside. Write a small function that makes a text out of it.', 'Texts such as <code>\'2026-11-15\'</code> can be compared with <code>&lt;</code> directly.'],
  done: ['All checks pass.', 'I can say which fields of a customer I’d rather write over, and why.'] },
'O5-2': { title: 'The night shift', task: 'New rows come in, and old ones, some twice and some late. Afterwards the table has to be right, and you have to know which days need to be worked out again.</p><p>Item 1 was on day 05. Now it says day 06. So both days are different: 05 has less, and 06 has more.',
  hints: ['First go through the delivery, and keep only the newest for each <code>id</code>. Then put it into the table.', 'Put the table into a <code>Map</code> by <code>id</code>, and copy the rows that you change.', 'For <code>changed</code>, think of a deleted row as “0 cents, no day”. And if neither day, cents nor deleted are different, nothing’s changed, even if <code>updated</code> has.'],
  done: ['All checks pass.', 'I can say what happens if it dies just before the bookmark’s written.'] },
'O5-3': { title: 'The bridge', task: 'Two lists that should be the same, and aren’t. Explain the difference, and what you can’t explain, show.</p><p>Order 2 is 250 here and 200 there. So 50. Order 4 is only there, with 30, so −30. And the sum of all of it has to be exactly the difference between the totals.',
  hints: ['First add up each list by key, and while you’re at it, note which ones came twice.', 'Then go through all keys from both. If there’s no difference, go on, without asking the reasons.', '“Isn’t there” and “is 0” look alike when you subtract. For the reasons, they’re different.'],
  done: ['All checks pass.', 'I’ve done it once with two real lists.'] },
'O5-5': { title: 'What you may add up', task: 'In each of these there’s a trap that’s been in a real report.', done: ['All are right, or I know why not.'] },
'O5-4': { title: 'Asking by name', task: 'The machine in front of the tables. Somebody says the name of a number and how he’d like to have it cut, and he gets it. Always with the same formula.</p><p>“<code>basket</code>, by <code>day</code>.” 1,000 on Monday and 100 on Tuesday. “<code>basket</code>.” 325, and not 550.',
  hints: ['A function <code>value(fact, name)</code> that understands all three kinds of names: a field, <code>month</code>, and the ones with a dot. Everything else goes through it.', 'Another one, <code>measure(facts, metric)</code>, which gives one number for a heap of facts. For a ratio, it calls itself twice, with the <i>same</i> heap.', 'The <code>where</code> of the question makes the heap smaller, before it’s divided into groups. The <code>where</code> of the metric does it only inside <code>measure</code>.', 'Check the names first, before you work anything out. Otherwise nobody notices with an empty list.'],
  done: ['All checks pass.', 'I can explain to somebody in marketing why there’s no column for the average.'] },
'O5-6': { title: 'How many active members?', task: 'Three numbers, and one boss. Write him the page.',
  hints: ['What will he do on Monday if it’s gone down?', 'Play through a few people: somebody who’s paying but hasn’t come since March; somebody who came once with a voucher.', 'If you add up the twelve studios, do you get the whole chain?'],
  done: ['I wrote it before I looked at the list, and marked it afterwards.'] } },
viva: 'A company with three systems wants to see its revenue every morning, by region and by kind of product. Go the whole way: what you ask first, which tables you build, how they’re filled every night, how you find out if something’s wrong, and how you make sure that everybody means the same number.' });
}
