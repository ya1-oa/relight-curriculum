// Checker for SimpleDB in JavaScript. Put it next to simpledb.mjs and run:
//   node check_simpledb.mjs 1          (or 2, 3, 4, 5, or all)
//   node check_simpledb.mjs all --seed 12345   (repeat a run exactly)
// Needs Node 18 or later. Read it after you pass, not before.
//
// Like 6.830's graders, which replaced the student's test directory with a larger hidden one, the randomised
// checks here draw fresh data and fresh interleavings on every run, from a seed printed at the top. Passing
// once with one seed is not the bar: the gate is ten runs in a row, each with a new seed.
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

const S = await import(pathToFileURL(resolve(process.env.SDB_PATH || './simpledb.mjs')).href);
const args = process.argv.slice(2), part = args.find(a => /^(\d|all)$/.test(a)) || 'all';
const si = args.indexOf('--seed'), SEED = si >= 0 ? +args[si + 1] : (Date.now() % 2147483647);
console.log(`seed ${SEED}`);
function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
let R = rng(SEED); const ri = (a, b) => a + Math.floor(R() * (b - a + 1));
const results = [];
function check(p, name, fn) {
  let ok = false, why = '';
  try { const r = fn(); ok = r === true; if (typeof r === 'string') why = r; } catch (e) { why = (e && e.message) || String(e); }
  results.push({ p, name, ok }); console.log(`${ok ? 'pass' : 'FAIL'}  [${p}] ${name}${!ok && why ? '  -- ' + why.slice(0, 160) : ''}`);
}
const ms = rows => rows.map(r => r.join(',')).sort().join('|');           // multiset fingerprint
const same = (a, b) => ms(a) === ms(b);
const mkdb = (o = {}) => new S.Database(o);
const randRows = (n, k, lo = -1000, hi = 1000) => Array.from({ length: n }, () => Array.from({ length: k }, () => ri(lo, hi)));
const scanAll = (db, tableId, tid = S.newTid()) => { const r = S.collect(new S.SeqScan(db, tid, tableId)); db.bufferPool.transactionComplete?.(tid, true); return r; };
const reopen = db => { const d = new S.Database({ disk: db.disk, poolPages: db.poolPages }); for (const [id, f] of db.tables) d.tables.set(id, new S.HeapFile(d, id, f.td)); return d; };
const expectThrow = (fn, cls) => { try { fn(); } catch (e) { return !cls || e instanceof cls; } return false; };
// A page with gaps, encoded independently of your code: slots[i] = row or null.
function encodeWithGaps(td, slots, pageSize) {
  const n = Math.floor(pageSize * 8 / (td.size() * 8 + 1)), hb = Math.ceil(n / 8), out = new Uint8Array(pageSize), dv = new DataView(out.buffer);
  slots.forEach((r, i) => { if (!r) return; out[i >> 3] |= 1 << (i & 7); r.forEach((v, f) => dv.setInt32(hb + i * td.size() + 4 * f, v, false)); });
  return out;
}
const nslots = (td, ps) => Math.floor(ps * 8 / (td.size() * 8 + 1));
const want = p => part === 'all' || part === String(p);

// ---------------------------------------------------------------- part 1: storage
if (want(1)) {
  check(1, 'tuples per page and header bytes follow the 6.830 formula', () => {
    for (const [k, ps] of [[1, 4096], [3, 4096], [7, 1024], [20, 4096], [2, 64]]) {
      const td = new S.TupleDesc(Array.from({ length: k }, (_, i) => 'f' + i)), n = Math.floor(ps * 8 / (k * 32 + 1));
      if (S.tuplesPerPage(td, ps) !== n || S.headerBytes(td, ps) !== Math.ceil(n / 8)) return `k=${k}, page ${ps}: expected ${n} and ${Math.ceil(n / 8)}`;
    }
    return true;
  });
  check(1, 'a page with gaps is read slot by slot, with rids', () => {
    const td = new S.TupleDesc(['a', 'b', 'c']), ps = 512, n = nslots(td, ps);
    const slots = Array.from({ length: n }, () => R() < 0.6 ? [ri(-2e9, 2e9), ri(-5, 5), ri(0, 1e6)] : null);
    const pid = { tableId: 'x', pgNo: 3 }, page = new S.HeapPage(pid, td, encodeWithGaps(td, slots, ps), ps);
    const got = [...page.iterator()], exp = slots.map((r, i) => r && [i, r]).filter(Boolean);
    if (got.length !== exp.length) return `expected ${exp.length} tuples, got ${got.length}`;
    for (let k = 0; k < exp.length; k++) { const [i, r] = exp[k], t = got[k]; if (t.values.join() !== r.join() || !t.rid || t.rid.slot !== i || !S.samePid(t.rid.pid, pid)) return `slot ${i} wrong`; }
    return slots.every((r, i) => page.isSlotUsed(i) === !!r) && page.getNumEmptySlots() === slots.filter(r => !r).length;
  });
  check(1, 'the lowest bit of header byte 0 is slot 0 (slot 9 is bit 1 of byte 1)', () => {
    const td = new S.TupleDesc(['a']), ps = 256, slots = []; slots[9] = [42];
    const page = new S.HeapPage({ tableId: 1, pgNo: 0 }, td, encodeWithGaps(td, slots, ps), ps), b = page.getPageData();
    return page.isSlotUsed(9) && !page.isSlotUsed(8) && !page.isSlotUsed(10) && b[0] === 0 && b[1] === 2 && [...page.iterator()][0].get(0) === 42;
  });
  check(1, 'getPageData writes exactly the bytes it read, negatives big-endian', () => {
    const td = new S.TupleDesc(['a', 'b']), ps = 1024, n = nslots(td, ps);
    const slots = Array.from({ length: n }, (_, i) => i % 3 === 1 ? null : [ri(-2147483648, 2147483647), -1]);
    const bytes = encodeWithGaps(td, slots, ps), back = new S.HeapPage({ tableId: 1, pgNo: 0 }, td, bytes, ps).getPageData();
    return back.length === ps && back.every((x, i) => x === bytes[i]);
  });
  check(1, 'HeapFile.readPage reads one page from disk without the buffer pool', () => {
    const db = mkdb({ pageSize: 256 }), rows = randRows(300, 2); S.loadTable(db, 't', ['a', 'b'], rows);
    const r0 = db.disk.reads, page = db.table('t').readPage({ tableId: 't', pgNo: 1 }), per = nslots(new S.TupleDesc(['a', 'b']), 256);
    return db.disk.reads === r0 + 1 && db.bufferPool.size() === 0 && same([...page.iterator()].map(t => t.values), rows.slice(per, 2 * per));
  });
  check(1, 'SeqScan returns every row of a many-page table, in file order', () => {
    const db = mkdb({ pageSize: 512 }), rows = randRows(ri(900, 1500), 3); S.loadTable(db, 't', ['a', 'b', 'c'], rows);
    const got = scanAll(db, 't'); return got.length === rows.length && got.every((r, i) => r.join() === rows[i].join());
  });
  check(1, 'pages are fetched lazily, one at a time, through the buffer pool', () => {
    const db = mkdb({ pageSize: 512, poolPages: 100 }); S.loadTable(db, 't', ['a'], randRows(2000, 1)); const np = db.table('t').numPages();
    const s = new S.SeqScan(db, S.newTid(), 't'), r0 = db.disk.reads; s.open();
    if (db.disk.reads !== r0) return 'open() read pages';
    s.next(); if (db.disk.reads !== r0 + 1) return 'first next() should read exactly one page';
    while (s.next() !== null); s.close(); if (db.disk.reads !== r0 + np) return `a full scan should read ${np} pages`;
    const r1 = db.disk.reads; scanAll(db, 't'); return db.disk.reads === r1 ? true : 'a second scan with a big pool should hit the cache';
  });
  check(1, 'an empty table scans to nothing; a one-row table to one row', () => { const db = mkdb(); S.loadTable(db, 'e', ['a'], []); S.loadTable(db, 'o', ['a'], [[5]]); const o = scanAll(db, 'o'); return scanAll(db, 'e').length === 0 && o.length === 1 && o[0][0] === 5; });
}

// ---------------------------------------------------------------- part 2: operators, writes, eviction
if (want(2)) {
  const two = () => { const db = mkdb({ pageSize: 512, poolPages: 200 }); const A = randRows(ri(150, 300), 2, 0, 40), B = randRows(ri(100, 200), 2, 0, 40); S.loadTable(db, 'A', ['x', 'y'], A); S.loadTable(db, 'B', ['x', 'z'], B); return { db, A, B }; };
  check(2, 'Filter, every operator', () => {
    const { db, A } = two(), tid = S.newTid();
    for (const op of ['=', '!=', '>', '>=', '<', '<=']) {
      const v = ri(0, 40), got = S.collect(new S.Filter(new S.Predicate(0, op, v), new S.SeqScan(db, tid, 'A')));
      const f = { '=': (a, b) => a === b, '!=': (a, b) => a !== b, '>': (a, b) => a > b, '>=': (a, b) => a >= b, '<': (a, b) => a < b, '<=': (a, b) => a <= b }[op];
      if (!same(got, A.filter(r => f(r[0], v)))) return `op ${op} ${v}`;
    }
    return true;
  });
  check(2, 'Join on = and on <, as multisets, left values then right', () => {
    const { db, A, B } = two(), tid = S.newTid();
    const eq = S.collect(new S.Join(new S.JoinPredicate(0, '=', 0), new S.SeqScan(db, tid, 'A'), new S.SeqScan(db, tid, 'B')));
    const e1 = []; for (const a of A) for (const b of B) if (a[0] === b[0]) e1.push([...a, ...b]);
    if (!same(eq, e1)) return `equi-join: expected ${e1.length} rows, got ${eq.length}`;
    const lt = S.collect(new S.Join(new S.JoinPredicate(1, '<', 1), new S.Filter(new S.Predicate(0, '<', 8), new S.SeqScan(db, tid, 'A')), new S.SeqScan(db, tid, 'B')));
    const e2 = []; for (const a of A) if (a[0] < 8) for (const b of B) if (a[1] < b[1]) e2.push([...a, ...b]);
    return same(lt, e2) ? true : `theta-join: expected ${e2.length}, got ${lt.length}`;
  });
  check(2, 'Aggregate: count, sum, avg, min, max, grouped and not', () => {
    const db = mkdb(), rows = randRows(400, 2, -50, 50).map(r => [r[0] % 7, r[1]]); S.loadTable(db, 'g', ['g', 'v'], rows); const tid = S.newTid();
    const groups = new Map(); for (const [g, v] of rows) { if (!groups.has(g)) groups.set(g, []); groups.get(g).push(v); }
    const f = { count: a => a.length, sum: a => a.reduce((x, y) => x + y, 0), avg: a => Math.trunc(a.reduce((x, y) => x + y, 0) / a.length), min: a => Math.min(...a), max: a => Math.max(...a) };
    for (const op of Object.keys(f)) {
      if (!same(S.collect(new S.Aggregate(new S.SeqScan(db, tid, 'g'), 1, 0, op)), [...groups].map(([g, a]) => [g, f[op](a)]))) return `grouped ${op}`;
      if (!same(S.collect(new S.Aggregate(new S.SeqScan(db, tid, 'g'), 1, null, op)), [[f[op](rows.map(r => r[1]))]])) return `ungrouped ${op}`;
    }
    const d2 = mkdb(); S.loadTable(d2, 'n', ['v'], [[-4], [-3]]); const avg = S.collect(new S.Aggregate(new S.SeqScan(d2, tid, 'n'), 0, null, 'avg'));
    return avg[0][0] === -3 ? true : 'avg of -4 and -3 truncates toward zero: -3';
  });
  check(2, 'HeapPage insert and delete keep the format and the rules', () => {
    const td = new S.TupleDesc(['a', 'b']), ps = 256, n = nslots(td, ps), pid = { tableId: 1, pgNo: 0 };
    const p = new S.HeapPage(pid, td, S.HeapPage.emptyPageData(td, ps), ps), ts = [];
    for (let i = 0; i < n; i++) { const t = new S.Tuple(td, [i, -i]); p.insertTuple(t); ts.push(t); if (!t.rid || t.rid.slot !== i) return 'insert should use the lowest free slot and set rid'; }
    if (!expectThrow(() => p.insertTuple(new S.Tuple(td, [9, 9])))) return 'a full page must refuse an insert';
    p.deleteTuple(ts[3]); p.deleteTuple(ts[0]);
    if (!expectThrow(() => p.deleteTuple(ts[3]))) return 'deleting twice must throw';
    const other = new S.Tuple(td, [1, 1]); other.rid = { pid: { tableId: 1, pgNo: 7 }, slot: 2 };
    if (!expectThrow(() => p.deleteTuple(other))) return 'deleting a tuple from another page must throw';
    const t = new S.Tuple(td, [77, 77]); p.insertTuple(t); if (t.rid.slot !== 0) return 'reuse slot 0 first';
    const back = new S.HeapPage(pid, td, p.getPageData(), ps);
    return back.getNumEmptySlots() === 1 && !back.isSlotUsed(3) && [...back.iterator()][0].get(0) === 77;
  });
  check(2, 'Insert adds rows, appends pages, and reports the count once', () => {
    const db = mkdb({ pageSize: 256, poolPages: 100 }), src = randRows(ri(60, 120), 2); S.loadTable(db, 'src', ['a', 'b'], src); S.loadTable(db, 'dst', ['a', 'b'], [[1, 1]]);
    const tid = S.newTid(), ins = new S.Insert(db, tid, new S.SeqScan(db, tid, 'src'), 'dst'); ins.open();
    const c = ins.next(); if (!c || c.get(0) !== src.length || ins.next() !== null) return 'Insert should return [count] once, then null';
    ins.close(); db.bufferPool.flushAllPages(); db.bufferPool.transactionComplete?.(tid, true);
    const d2 = reopen(db); return same(scanAll(d2, 'dst'), [[1, 1], ...src]) && d2.table('dst').numPages() > 1;
  });
  check(2, 'Delete removes exactly the filtered rows', () => {
    const db = mkdb({ pageSize: 256, poolPages: 100 }), rows = randRows(200, 2, 0, 9); S.loadTable(db, 't', ['a', 'b'], rows); const tid = S.newTid();
    const del = new S.Delete(db, tid, new S.Filter(new S.Predicate(0, '<', 4), new S.SeqScan(db, tid, 't'))); del.open(); const c = del.next(); del.close();
    db.bufferPool.flushAllPages(); db.bufferPool.transactionComplete?.(tid, true);
    return c.get(0) === rows.filter(r => r[0] < 4).length && same(scanAll(reopen(db), 't'), rows.filter(r => r[0] >= 4));
  });
  check(2, 'a 16-page pool scans a 64-page table without ever holding more than 16', () => {
    const db = mkdb({ pageSize: 256, poolPages: 16 }), rows = randRows(64 * 31, 2); S.loadTable(db, 't', ['a', 'b'], rows);
    if (db.table('t').numPages() !== 64) return 'setup: expected 64 pages'; const s = new S.SeqScan(db, S.newTid(), 't'); s.open(); let n = 0, max = 0;
    for (let t; (t = s.next()) !== null;) { n++; max = Math.max(max, db.bufferPool.size()); } s.close();
    return n === rows.length && max <= 16 ? true : `held up to ${max} pages`;
  });
  check(2, 'flushPage writes a dirty page once, keeps it cached, and skips clean pages', () => {
    const db = mkdb({ pageSize: 256 }); S.loadTable(db, 't', ['a'], [[1], [2]]); const tid = S.newTid();
    db.bufferPool.insertTuple(tid, 't', new S.Tuple(new S.TupleDesc(['a']), [3])); const pid = { tableId: 't', pgNo: 0 }, w0 = db.disk.writes;
    db.bufferPool.flushPage(pid); const w1 = db.disk.writes; db.bufferPool.flushPage(pid); const r0 = db.disk.reads; db.bufferPool.getPage(tid, pid, S.Perm.READ);
    return w1 === w0 + 1 && db.disk.writes === w1 && db.disk.reads === r0;
  });
}

// ---------------------------------------------------------------- part 3: transactions and locking
if (want(3)) {
  const setup = (pool = 50) => { const db = mkdb({ pageSize: 256, poolPages: pool }); S.loadTable(db, 't', ['k', 'v'], Array.from({ length: 31 * 6 }, (_, i) => [i, 100])); return db; };
  const P = g => ({ tableId: 't', pgNo: g }), BP = db => db.bufferPool;
  const wait = fn => { try { fn(); return false; } catch (e) { return e instanceof S.LockWait; } };
  check(3, 'readers share a page; a writer waits for them', () => {
    const db = setup(), a = S.newTid(), b = S.newTid(), c = S.newTid();
    BP(db).getPage(a, P(0), S.Perm.READ); BP(db).getPage(b, P(0), S.Perm.READ);
    if (!BP(db).holdsLock(a, P(0)) || !BP(db).holdsLock(b, P(0))) return 'both readers should hold the lock';
    if (!wait(() => BP(db).getPage(c, P(0), S.Perm.WRITE))) return 'a writer must wait for readers';
    BP(db).transactionComplete(a); BP(db).transactionComplete(b); BP(db).getPage(c, P(0), S.Perm.WRITE); return BP(db).holdsLock(c, P(0));
  });
  check(3, 'a writer blocks readers until it commits', () => {
    const db = setup(), a = S.newTid(), b = S.newTid(); BP(db).getPage(a, P(1), S.Perm.WRITE);
    if (!wait(() => BP(db).getPage(b, P(1), S.Perm.READ))) return 'reader must wait'; BP(db).transactionComplete(a, true);
    BP(db).getPage(b, P(1), S.Perm.READ); return true;
  });
  check(3, 'a sole reader upgrades; a shared reader must wait to upgrade', () => {
    const db = setup(), a = S.newTid(), b = S.newTid();
    BP(db).getPage(a, P(2), S.Perm.READ); BP(db).getPage(a, P(2), S.Perm.WRITE);
    if (!wait(() => BP(db).getPage(b, P(2), S.Perm.READ))) return 'after upgrading, a holds an exclusive lock';
    BP(db).transactionComplete(a); BP(db).transactionComplete(b);
    const c = S.newTid(), d = S.newTid(); BP(db).getPage(c, P(3), S.Perm.READ); BP(db).getPage(d, P(3), S.Perm.READ);
    return wait(() => BP(db).getPage(c, P(3), S.Perm.WRITE));
  });
  check(3, 'locks are held to the end (strict two-phase locking), and releasePage releases one', () => {
    const db = setup(), a = S.newTid(); S.collect(new S.SeqScan(db, a, 't'));
    for (let g = 0; g < 6; g++) if (!BP(db).holdsLock(a, P(g))) return `scan finished but lock on page ${g} was dropped`;
    BP(db).releasePage(a, P(0)); if (BP(db).holdsLock(a, P(0))) return 'releasePage';
    BP(db).transactionComplete(a); for (let g = 0; g < 6; g++) if (BP(db).holdsLock(a, P(g))) return 'transactionComplete must release everything'; return true;
  });
  check(3, 'abort discards the changes; commit forces them to disk', () => {
    const db = setup(), td = new S.TupleDesc(['k', 'v']), a = S.newTid(), pid = P(2);
    const p = BP(db).getPage(a, pid, S.Perm.WRITE), t = [...p.iterator()][0]; p.deleteTuple(t); p.insertTuple(new S.Tuple(td, [999, 1])); p.markDirty(true, a);
    const w0 = db.disk.writes; BP(db).transactionComplete(a, false);
    if (db.disk.writes !== w0) return 'abort must not write'; const now = scanAll(db, 't');
    if (now.some(r => r[0] === 999) || !now.some(r => r[0] === t.get(0))) return 'after abort, readers must see the page as it is on disk';
    const b = S.newTid(); BP(db).insertTuple(b, 't', new S.Tuple(td, [555, 1])); BP(db).transactionComplete(b, true);
    return scanAll(reopen(db), 't').some(r => r[0] === 555) ? true : 'a committed insert must be on disk';
  });
  check(3, 'NO STEAL: never evict a dirty page; throw when every page is dirty', () => {
    const db = setup(3), a = S.newTid(), td = new S.TupleDesc(['k', 'v']);
    for (let g = 0; g < 3; g++) { const p = BP(db).getPage(a, P(g), S.Perm.WRITE); const t = [...p.iterator()][0]; p.deleteTuple(t); p.markDirty(true, a); }
    const w0 = db.disk.writes; if (!expectThrow(() => BP(db).getPage(a, P(4), S.Perm.READ), S.DbError)) return 'expected DbError with a pool full of dirty pages';
    if (db.disk.writes !== w0) return 'a dirty page was written (stolen)';
    BP(db).transactionComplete(a, false); const b = S.newTid(); BP(db).getPage(b, P(0), S.Perm.WRITE).markDirty(true, b);
    for (let g = 1; g < 6; g++) BP(db).getPage(b, P(g), S.Perm.READ);
    if (BP(db).size() > 3) return 'the pool grew past 3 pages';
    const r0 = db.disk.reads, again = BP(db).getPage(b, P(0), S.Perm.WRITE);
    return again.isDirty() === b && db.disk.reads === r0 ? true : 'clean pages should have been evicted, not the dirty one';
  });
  check(3, 'a two-way deadlock aborts the transaction whose wait closes the cycle', () => {
    const db = setup(), a = S.newTid(), b = S.newTid();
    BP(db).getPage(a, P(0), S.Perm.WRITE); BP(db).getPage(b, P(1), S.Perm.WRITE);
    if (!wait(() => BP(db).getPage(a, P(1), S.Perm.WRITE))) return 'a should wait for b';
    if (!expectThrow(() => BP(db).getPage(b, P(0), S.Perm.WRITE), S.TransactionAborted)) return 'b closes the cycle and must be aborted';
    BP(db).transactionComplete(b, false); BP(db).getPage(a, P(1), S.Perm.WRITE); return true;
  });
  check(3, 'a three-way cycle is found; plain waiting is not a deadlock', () => {
    const db = setup(), [a, b, c] = [S.newTid(), S.newTid(), S.newTid()];
    BP(db).getPage(a, P(0), S.Perm.WRITE); BP(db).getPage(b, P(1), S.Perm.WRITE); BP(db).getPage(c, P(2), S.Perm.WRITE);
    if (!wait(() => BP(db).getPage(a, P(1), S.Perm.READ)) || !wait(() => BP(db).getPage(b, P(2), S.Perm.READ))) return 'a and b should just wait';
    if (!expectThrow(() => BP(db).getPage(c, P(0), S.Perm.READ), S.TransactionAborted)) return 'c closes a→b→c→a';
    BP(db).transactionComplete(c, false); const d = S.newTid(), e = S.newTid();
    return wait(() => BP(db).getPage(d, P(0), S.Perm.READ)) && wait(() => BP(db).getPage(e, P(0), S.Perm.READ));
  });
  check(3, 'two readers who both try to upgrade: the second is the victim', () => {
    const db = setup(), a = S.newTid(), b = S.newTid();
    BP(db).getPage(a, P(5), S.Perm.READ); BP(db).getPage(b, P(5), S.Perm.READ);
    if (!wait(() => BP(db).getPage(a, P(5), S.Perm.WRITE))) return 'a waits for b';
    if (!expectThrow(() => BP(db).getPage(b, P(5), S.Perm.WRITE), S.TransactionAborted)) return 'b must be aborted';
    BP(db).transactionComplete(b, false); BP(db).getPage(a, P(5), S.Perm.WRITE); return true;
  });
  check(3, 'randomised: interleaved transfers keep every balance serializable', () => {
    const db = setup(200), td = new S.TupleDesc(['k', 'v']), N = 31 * 6, pg = k => Math.floor(k / 31);
    const jobs = Array.from({ length: 40 }, () => { let a = ri(0, N - 1), b = ri(0, N - 1); while (b === a) b = ri(0, N - 1); return { a, b, amt: ri(1, 30) }; });
    const committed = [];
    function* txn(job, tid) {
      const vals = {};
      for (const k of [job.a, job.b]) { const p = yield [k, S.Perm.WRITE]; const t = [...p.iterator()].find(x => x.get(0) === k); vals[k] = [p, t]; }
      for (const [k, d] of [[job.a, -job.amt], [job.b, job.amt]]) { const [p, t] = vals[k]; p.deleteTuple(t); p.insertTuple(new S.Tuple(td, [k, t.get(1) + d])); p.markDirty(true, tid); }
    }
    let live = jobs.map(job => { const tid = S.newTid(); return { job, tid, g: txn(job, tid), pending: null, started: false }; }), steps = 0, aborts = 0;
    while (live.length && steps++ < 200000) {
      const x = live[ri(0, live.length - 1)];
      try {
        let r;
        if (!x.started) { x.started = true; r = x.g.next(); } else if (x.pending) { const [k, perm] = x.pending; const page = BP(db).getPage(x.tid, P(pg(k)), perm); x.pending = null; r = x.g.next(page); } else continue;
        if (r.done) { BP(db).transactionComplete(x.tid, true); committed.push(x.job); live = live.filter(y => y !== x); } else x.pending = r.value;
      } catch (e) {
        if (e instanceof S.LockWait) continue;
        if (e instanceof S.TransactionAborted) { aborts++; BP(db).transactionComplete(x.tid, false); const tid = S.newTid(); Object.assign(x, { tid, g: txn(x.job, tid), pending: null, started: false }); continue; }
        throw e;
      }
    }
    if (live.length) return 'transactions never finished: a lock was never granted';
    const bal = new Array(N).fill(100); for (const j of committed) { bal[j.a] -= j.amt; bal[j.b] += j.amt; }
    const got = scanAll(reopen(db), 't'); return same(got, bal.map((v, k) => [k, v])) ? true : `balances differ from the serial order of commits (${aborts} aborts)`;
  });
}

// ---------------------------------------------------------------- part 4: statistics and join order
if (want(4)) {
  const truth = (vals, op, v) => vals.filter(x => ({ '=': x === v, '!=': x !== v, '>': x > v, '>=': x >= v, '<': x < v, '<=': x <= v })[op]).length / vals.length;
  check(4, 'histogram on uniform data is within 0.01 of the truth', () => {
    const h = new S.IntHistogram(10, 1, 1000), vals = []; for (let v = 1; v <= 1000; v++) { h.addValue(v); vals.push(v); }
    for (const op of ['=', '!=', '>', '>=', '<', '<=']) for (const v of [1, 7, 250, 500, 999, 1000, ri(1, 1000)]) { const e = h.estimateSelectivity(op, v); if (Math.abs(e - truth(vals, op, v)) > 0.01) return `${op} ${v}: estimated ${e.toFixed(4)}, true ${truth(vals, op, v)}`; }
    return true;
  });
  check(4, 'values outside the range, and every estimate between 0 and 1', () => {
    const h = new S.IntHistogram(10, -50, 50); for (let i = 0; i < 500; i++) h.addValue(ri(-50, 50));
    if (h.estimateSelectivity('>', -100) !== 1 || h.estimateSelectivity('>', 100) !== 0 || h.estimateSelectivity('=', 51) !== 0 || h.estimateSelectivity('<', -51) !== 0 || h.estimateSelectivity('<=', 60) !== 1) return 'out-of-range';
    for (const op of ['=', '!=', '>', '>=', '<', '<=']) for (let v = -60; v <= 60; v += 3) { const e = h.estimateSelectivity(op, v); if (!(e >= 0 && e <= 1)) return `${op} ${v} gave ${e}`; }
    let prev = 2; for (let v = -60; v <= 60; v++) { const e = h.estimateSelectivity('>', v); if (e > prev + 1e-12) return '> must not increase with v'; prev = e; } return true;
  });
  check(4, 'one bucket per value on skewed data is nearly exact; more buckets than values works', () => {
    const h = new S.IntHistogram(100, 1, 100), vals = []; for (let v = 1; v <= 100; v++) for (let k = 0; k < v; k++) { h.addValue(v); vals.push(v); }
    for (const [op, v] of [['=', 10], ['=', 90], ['>', 50], ['<=', 20], ['!=', 100]]) if (Math.abs(h.estimateSelectivity(op, v) - truth(vals, op, v)) > 1e-6) return `${op} ${v}`;
    const g = new S.IntHistogram(50, 5, 5); for (let i = 0; i < 9; i++) g.addValue(5); return Math.abs(g.estimateSelectivity('=', 5) - 1) < 1e-9 && g.estimateSelectivity('>', 5) === 0;
  });
  check(4, 'TableStats: scan cost, cardinality and selectivity', () => {
    const db = mkdb({ pageSize: 512 }), rows = randRows(3000, 3, 0, 999); S.loadTable(db, 'T', ['a', 'b', 'c'], rows); const st = new S.TableStats(db, 'T', 7, 100);
    if (st.estimateScanCost() !== db.table('T').numPages() * 7) return 'scan cost = pages × io cost';
    if (st.totalTuples() !== 3000 || st.estimateTableCardinality(0.25) !== 750) return 'cardinality';
    for (const f of [0, 2]) for (const op of ['<', '>=', '=']) { const v = ri(100, 900), e = st.estimateSelectivity(f, op, v), t = truth(rows.map(r => r[f]), op, v); if (Math.abs(e - t) > (op === '=' ? 0.004 : 0.03)) return `field ${f} ${op} ${v}: ${e.toFixed(4)} vs ${t.toFixed(4)}`; }
    return true;
  });
  check(4, 'join cost and cardinality formulas', () => {
    return S.estimateJoinCost(100, 50, 10, 4) === 10 + 100 * 4 + 100 * 50 && S.estimateJoinCost(0, 9, 3, 3) === 3
      && S.estimateJoinCardinality('=', 1000, 200, 1000, 50) === 200 && S.estimateJoinCardinality('=', 30, 40, 5, 8) === 150
      && Math.abs(S.estimateJoinCardinality('<', 10, 20, 3, 3) - 60) < 1e-9 && S.estimateJoinCardinality('=', 0, 5, 1, 1) === 0;
  });
  // The oracle: every left-deep order, costed with the right formulas.
  const cost = (c1, c2, k1, k2) => k1 + c1 * k2 + c1 * c2, card = (op, a, b, d1, d2) => (a === 0 || b === 0) ? 0 : op === '=' ? a * b / Math.max(d1, d2, 1) : 0.3 * a * b;
  function step(plan, j, st, sel) {
    const base = t => ({ card: Math.max(1, Math.round(st[t].card * (sel[t] ?? 1))), cost: st[t].scanCost }), d = (t, f) => st[t].distinct[f];
    if (!plan) { const a = base(j.t1), b = base(j.t2); return { tables: new Set([j.t1, j.t2]), card: card(j.op, a.card, b.card, d(j.t1, j.f1), d(j.t2, j.f2)), cost: Math.min(cost(a.card, b.card, a.cost, b.cost), cost(b.card, a.card, b.cost, a.cost)) }; }
    const h1 = plan.tables.has(j.t1), h2 = plan.tables.has(j.t2); if (h1 === h2) return null;
    const nt = h1 ? j.t2 : j.t1, nb = base(nt), dO = h1 ? d(j.t1, j.f1) : d(j.t2, j.f2), dN = d(nt, h1 ? j.f2 : j.f1);
    return { tables: new Set([...plan.tables, nt]), card: card(j.op, plan.card, nb.card, dO, dN), cost: Math.min(cost(plan.card, nb.card, plan.cost, nb.cost), cost(nb.card, plan.card, nb.cost, plan.cost)) };
  }
  const planCost = (order, st, sel) => { let p = null; for (const j of order) { p = step(p, j, st, sel); if (!p) return Infinity; } return p.cost; };
  function bruteMin(joins, st, sel) { let best = Infinity; const go = (p, used) => { if (used.length === joins.length) { best = Math.min(best, p.cost); return; } for (let i = 0; i < joins.length; i++) if (!used.includes(i)) { const q = step(p, joins[i], st, sel); if (q) go(q, [...used, i]); } }; go(null, []); return best; }
  function problem(n) { // a random tree over n+1 tables
    const st = {}, sel = {}, joins = [];
    for (let t = 0; t <= n; t++) { const c = ri(10, 200000); st['t' + t] = { card: c, scanCost: Math.ceil(c / ri(20, 100)) * ri(1, 5), distinct: { k: ri(1, c), f: ri(1, Math.max(1, Math.floor(c / 3))) } }; sel['t' + t] = R() < 0.5 ? 1 : +(R() * 0.9 + 0.01).toFixed(3); }
    for (let t = 1; t <= n; t++) { const u = ri(0, t - 1); joins.push(R() < 0.5 ? { t1: 't' + u, f1: R() < 0.5 ? 'k' : 'f', t2: 't' + t, f2: 'k', op: R() < 0.85 ? '=' : '<' } : { t1: 't' + t, f1: 'f', t2: 't' + u, f2: 'k', op: '=' }); }
    for (let i = joins.length - 1; i > 0; i--) { const k = ri(0, i); [joins[i], joins[k]] = [joins[k], joins[i]]; }
    return { joins, st, sel };
  }
  check(4, 'orderJoins finds the cheapest left-deep order (against exhaustive search, 2 to 7 joins)', () => {
    for (let trial = 0; trial < 24; trial++) {
      const n = 2 + (trial % 6), { joins, st, sel } = problem(n), got = S.orderJoins(joins, st, sel);
      if (!Array.isArray(got) || got.length !== n || new Set(got).size !== n || !got.every(j => joins.includes(j))) return 'return each join exactly once';
      const c = planCost(got, st, sel), m = bruteMin(joins, st, sel);
      if (!isFinite(c)) return 'returned order is not left-deep (a join did not attach)';
      if (c > m * (1 + 1e-9)) return `${n} joins: your plan costs ${c.toExponential(4)}, the best costs ${m.toExponential(4)}`;
    }
    return true;
  });
  check(4, 'orderJoins handles 12 joins in under a second', () => {
    const { joins, st, sel } = problem(12), t0 = Date.now(), got = S.orderJoins(joins, st, sel), dt = Date.now() - t0;
    return got.length === 12 && isFinite(planCost(got, st, sel)) && dt < 1000 ? true : `${dt} ms`;
  });
}

// ---------------------------------------------------------------- part 5: rollback and recovery
if (want(5)) {
  const TD = new S.TupleDesc(['k', 'v']);
  const fresh = () => { const db = mkdb({ pageSize: 256, poolPages: 60 }); S.loadTable(db, 'a', ['k', 'v'], Array.from({ length: 40 }, (_, i) => [i, 0])); S.loadTable(db, 'b', ['k', 'v'], Array.from({ length: 40 }, (_, i) => [i, 0])); return db; };
  const ins = (db, tx, tab, k) => db.bufferPool.insertTuple(tx.tid, tab, new S.Tuple(TD, [k, tx.tid]));
  const has = (db, tab, k) => scanAll(db, tab).some(r => r[0] === k);
  const restart = db => { const d = db.crash(); d.log.recover(); return d; };
  check(5, 'abort after a steal: the stolen page is rolled back on disk', () => {
    const db = fresh(), t = new S.Transaction(db).start(); ins(db, t, 'a', 1001); db.bufferPool.flushAllPages(); t.abort();
    return !has(db, 'a', 1001) && !has(reopen(db), 'a', 1001);
  });
  check(5, 'abort and commit interleaved on different tables', () => {
    const db = fresh(), t1 = new S.Transaction(db).start(), t2 = new S.Transaction(db).start();
    ins(db, t1, 'a', 2001); db.bufferPool.flushAllPages(); ins(db, t2, 'b', 2002); t2.commit(); ins(db, t1, 'a', 2003); db.bufferPool.flushAllPages(); t1.abort();
    return !has(db, 'a', 2001) && !has(db, 'a', 2003) && has(db, 'b', 2002);
  });
  check(5, 'a committed transaction survives a crash', () => {
    const db = fresh(), t = new S.Transaction(db).start(); ins(db, t, 'a', 3001); t.commit(); const d = restart(db); return has(d, 'a', 3001);
  });
  check(5, 'a loser whose page was stolen is undone', () => {
    const db = fresh(), t0 = new S.Transaction(db).start(); ins(db, t0, 'b', 4000); t0.commit();
    const t = new S.Transaction(db).start(); ins(db, t, 'a', 4001); db.bufferPool.flushAllPages(); const d = restart(db);
    return !has(d, 'a', 4001) && has(d, 'b', 4000);
  });
  check(5, 'a loser that began before the checkpoint is undone; a winner after it is redone', () => {
    const db = fresh(), t1 = new S.Transaction(db).start(); ins(db, t1, 'a', 5001); db.log.logCheckpoint();
    const t2 = new S.Transaction(db).start(); ins(db, t2, 'b', 5002); t2.commit(); const d = restart(db);
    return !has(d, 'a', 5001) && has(d, 'b', 5002);
  });
  check(5, 'an aborted change stays undone after redo, and undoing it again would not clobber a later commit', () => {
    const db = fresh(), t1 = new S.Transaction(db).start(); ins(db, t1, 'a', 6001); db.bufferPool.flushAllPages(); t1.abort();
    const t2 = new S.Transaction(db).start(); ins(db, t2, 'b', 6002); t2.commit(); const d = restart(db);
    if (has(d, 'a', 6001) || !has(d, 'b', 6002)) return 'redo brought back an aborted insert';
    const e = fresh(), u1 = new S.Transaction(e).start(); ins(e, u1, 'a', 6101); e.bufferPool.flushAllPages(); u1.abort();
    const u2 = new S.Transaction(e).start(); ins(e, u2, 'a', 6102); u2.commit(); const f = restart(e);
    return !has(f, 'a', 6101) && has(f, 'a', 6102) ? true : 'a later committed change to the same page was lost';
  });
  check(5, 'recovery can itself crash and run again', () => {
    const db = fresh(), t1 = new S.Transaction(db).start(); ins(db, t1, 'a', 7001); t1.commit();
    const t2 = new S.Transaction(db).start(); ins(db, t2, 'a', 7002); db.bufferPool.flushAllPages();
    const d1 = db.crash(); d1.log.recover(); const d2 = restart(d1); return has(d2, 'a', 7001) && !has(d2, 'a', 7002);
  });
  check(5, 'randomised: crash anywhere, and exactly the committed work remains', () => {
    for (let round = 0; round < 8; round++) {
      const db = fresh(), truth = { a: new Map(), b: new Map() }; for (const tab of ['a', 'b']) for (let i = 0; i < 40; i++) truth[tab].set(`${i},0`, (truth[tab].get(`${i},0`) || 0) + 1);
      let key = 10000 + round * 1000; const crashAt = ri(5, 40); let doneTx = 0;
      const running = {};
      for (let step = 0; step < 60 && doneTx < crashAt; step++) {
        const tab = R() < 0.5 ? 'a' : 'b';
        if (!running[tab]) { running[tab] = { tx: new S.Transaction(db).start(), ops: [] }; continue; }
        const r = running[tab], x = R();
        if (x < 0.45) { const k = key++; ins(db, r.tx, tab, k); r.ops.push(['+', `${k},${r.tx.tid}`]); }
        else if (x < 0.6) { const rows = []; const s = new S.SeqScan(db, r.tx.tid, tab); s.open(); for (let t; (t = s.next()) !== null;) rows.push(t); s.close(); if (rows.length) { const t = rows[ri(0, rows.length - 1)]; const fp = t.values.join(','); db.bufferPool.deleteTuple(r.tx.tid, t); r.ops.push(['-', fp]); } }
        else if (x < 0.7) db.bufferPool.flushAllPages();
        else if (x < 0.75) { if (!running.a && !running.b) {} db.log.logCheckpoint(); }
        else if (x < 0.9) { r.tx.commit(); for (const [o, fp] of r.ops) truth[tab].set(fp, (truth[tab].get(fp) || 0) + (o === '+' ? 1 : -1)); running[tab] = null; doneTx++; }
        else { r.tx.abort(); running[tab] = null; doneTx++; }
      }
      const d = restart(db);
      for (const tab of ['a', 'b']) { const exp = []; for (const [fp, c] of truth[tab]) for (let i = 0; i < c; i++) exp.push(fp.split(',').map(Number)); if (!same(scanAll(d, tab), exp)) return `round ${round}, table ${tab}: contents differ from the committed transactions`; }
    }
    return true;
  });
}

// ---------------------------------------------------------------- summary
const by = {}; for (const r of results) (by[r.p] ||= []).push(r.ok);
for (const p of Object.keys(by)) console.log(`part ${p}: ${by[p].filter(Boolean).length} of ${by[p].length}`);
const ok = results.every(r => r.ok); console.log(ok ? 'all checks pass' : 'some checks fail'); process.exitCode = ok ? 0 : 1;
