// SimpleDB in JavaScript: a database you build in five parts, following the plan of MIT 6.830's
// SimpleDB labs (Fall 2010, labs 1–5). Integer columns only, an in-memory "disk" that counts
// every page it reads and writes, and a log you can crash.
//
// Provided code is marked PROVIDED. Everything marked TODO is yours. Keep the exported names and
// signatures: the checker imports them. Run `node check_simpledb.mjs 1` (or 2, 3, 4, 5, all).
//
// Conventions used throughout
//   - A page id is {tableId, pgNo}; pidKey(pid) turns it into a string for Map keys.
//   - A record id (rid) is {pid, slot}.
//   - Integers are stored as signed 32-bit, big-endian (as SimpleDB's Java pages are).

// ============================================================================ PROVIDED
export const DEFAULT_PAGE_SIZE = 4096;
export const Perm = Object.freeze({ READ: 'read', WRITE: 'write' });
export class DbError extends Error {}
export class TransactionAborted extends Error {}
/** Thrown by getPage when the lock can't be granted yet. The caller retries the same request later. */
export class LockWait extends Error { constructor(tid, pid, holders) { super(`T${tid} waits for ${pidKey(pid)}`); this.tid = tid; this.pid = pid; this.holders = holders; } }
export const pidKey = pid => `${pid.tableId}:${pid.pgNo}`;
export const samePid = (a, b) => a.tableId === b.tableId && a.pgNo === b.pgNo;
let nextTid = 1;
export const newTid = () => nextTid++;

export class TupleDesc {
  constructor(names) { this.names = [...names]; }
  get numFields() { return this.names.length; }
  size() { return 4 * this.names.length; }
  fieldIndex(name) { const i = this.names.indexOf(name); if (i < 0) throw new DbError('no field ' + name); return i; }
  static merge(a, b) { return new TupleDesc([...a.names, ...b.names]); }
}
export class Tuple {
  constructor(td, values) { if (values.length !== td.numFields) throw new DbError('wrong arity'); this.td = td; this.values = values.map(v => v | 0); this.rid = null; }
  get(i) { return this.values[i]; }
}
const OPS = {
  '=': (a, b) => a === b, '!=': (a, b) => a !== b, '>': (a, b) => a > b,
  '>=': (a, b) => a >= b, '<': (a, b) => a < b, '<=': (a, b) => a <= b,
};
export class Predicate {
  constructor(field, op, value) { if (!OPS[op]) throw new DbError('op ' + op); this.field = field; this.op = op; this.value = value; }
  filter(t) { return OPS[this.op](t.get(this.field), this.value); }
}
export class JoinPredicate {
  constructor(f1, op, f2) { if (!OPS[op]) throw new DbError('op ' + op); this.f1 = f1; this.op = op; this.f2 = f2; }
  filter(a, b) { return OPS[this.op](a.get(this.f1), b.get(this.f2)); }
}

/** The disk. Files are arrays of pages; every read and write is counted. The log lives here too. */
export class Disk {
  constructor(pageSize = DEFAULT_PAGE_SIZE) { this.pageSize = pageSize; this.files = new Map(); this.reads = 0; this.writes = 0; this.log = []; this.forcedLsn = -1; }
  createFile(tableId) { if (!this.files.has(tableId)) this.files.set(tableId, []); }
  numPages(tableId) { return (this.files.get(tableId) || []).length; }
  readPage(tableId, pgNo) {
    const f = this.files.get(tableId);
    if (!f || pgNo < 0 || pgNo >= f.length) throw new DbError(`read past end: ${tableId}:${pgNo}`);
    this.reads++; return f[pgNo].slice();
  }
  writePage(tableId, pgNo, bytes) {
    const f = this.files.get(tableId); if (!f) throw new DbError('no file ' + tableId);
    if (bytes.length !== this.pageSize) throw new DbError('page has wrong size');
    if (pgNo < 0 || pgNo > f.length) throw new DbError('write leaves a hole');
    this.writes++; f[pgNo] = bytes.slice();
  }
}

/** The database: one disk, one catalog, one buffer pool, one log. */
export class Database {
  constructor({ pageSize = DEFAULT_PAGE_SIZE, poolPages = 50, disk = null } = {}) {
    this.disk = disk || new Disk(pageSize); this.pageSize = this.disk.pageSize;
    this.tables = new Map(); this.poolPages = poolPages;
    this.log = new LogFile(this);
    this.bufferPool = new BufferPool(this, poolPages);
  }
  addTable(tableId, td) { this.disk.createFile(tableId); const f = new HeapFile(this, tableId, td); this.tables.set(tableId, f); return f; }
  table(tableId) { const f = this.tables.get(tableId); if (!f) throw new DbError('no table ' + tableId); return f; }
  /** Simulate a crash: memory is lost (buffer pool, unforced log tail); the disk survives. Returns the restarted database. */
  crash() {
    const d = this.disk; d.log = d.log.slice(0, d.forcedLsn + 1);
    const db = new Database({ disk: d, poolPages: this.poolPages });
    for (const [id, f] of this.tables) db.tables.set(id, new HeapFile(db, id, f.td));
    return db;
  }
}

/** Encode rows as one page in SimpleDB's heap page format (PROVIDED; like 6.830's HeapFileEncoder). */
export function encodePage(td, rows, pageSize = DEFAULT_PAGE_SIZE) {
  const n = Math.floor(pageSize * 8 / (td.size() * 8 + 1)), hb = Math.ceil(n / 8);
  if (rows.length > n) throw new DbError('too many rows for one page');
  const out = new Uint8Array(pageSize), dv = new DataView(out.buffer);
  rows.forEach((r, i) => { out[i >> 3] |= 1 << (i & 7); r.forEach((v, f) => dv.setInt32(hb + i * td.size() + 4 * f, v, false)); });
  return out;
}
/** Load rows straight onto disk as full pages, bypassing the buffer pool. Returns the HeapFile. */
export function loadTable(db, tableId, names, rows) {
  const td = new TupleDesc(names), file = db.addTable(tableId, td);
  const per = Math.floor(db.pageSize * 8 / (td.size() * 8 + 1));
  for (let p = 0; p * per < rows.length; p++) db.disk.writePage(tableId, p, encodePage(td, rows.slice(p * per, (p + 1) * per), db.pageSize));
  return file;
}
/** Run an operator to the end and return its tuples' values. */
export function collect(op) { const out = []; op.open(); for (let t; (t = op.next()) !== null;) out.push([...t.values]); op.close(); return out; }

// ============================================================================ PART 1: storage
// 6.830 lab 1, section 2.5: each tuple needs one header bit, so
//   tuplesPerPage = floor(pageSize * 8 / (tupleSize * 8 + 1)),  headerBytes = ceil(tuplesPerPage / 8).
export function tuplesPerPage(td, pageSize) {
  return 0; // TODO (part 1)
}
export function headerBytes(td, pageSize) {
  return 0; // TODO (part 1)
}

/**
 * A heap page: a header bitmap (bit i of the header is slot i; the lowest bit of byte 0 is slot 0),
 * then numSlots fixed-size tuple slots, then zero padding to pageSize. Each int is 4 bytes, big-endian.
 * An unused slot's bytes are all zero.
 */
export class HeapPage {
  constructor(pid, td, bytes, pageSize = DEFAULT_PAGE_SIZE) {
    this.pid = pid; this.td = td; this.pageSize = pageSize;
    this.numSlots = tuplesPerPage(td, pageSize);
    this.dirtier = null;          // transaction id that dirtied this page, or null
    this.slots = new Array(this.numSlots).fill(null); // Tuple or null
    // TODO (part 1): parse the header bitmap and the used slots from bytes.
    this.oldData = this.getPageData(); // PROVIDED (part 5): the before-image
  }
  static emptyPageData(td, pageSize = DEFAULT_PAGE_SIZE) { return new Uint8Array(pageSize); } // PROVIDED
  isSlotUsed(i) {
    return false; // TODO (part 1)
  }
  getNumEmptySlots() {
    return 0; // TODO (part 1)
  }
  /** Yields the tuples in used slots, in slot order, each with its rid set. */
  *iterator() {
    // TODO (part 1)
  }
  /** Serialises the page in exactly the format the constructor reads. */
  getPageData() {
    return new Uint8Array(this.pageSize); // TODO (part 1)
  }
  // --- part 2
  /** Puts t in the lowest free slot and sets t.rid. Throws DbError if the page is full or t has the wrong schema. */
  insertTuple(t) {
    throw new DbError('TODO (part 2)');
  }
  /** Frees t's slot. Throws DbError if t.rid isn't on this page or the slot is already empty. */
  deleteTuple(t) {
    throw new DbError('TODO (part 2)');
  }
  markDirty(dirty, tid) { this.dirtier = dirty ? tid : null; } // PROVIDED
  isDirty() { return this.dirtier; }                           // PROVIDED
  // --- part 5, PROVIDED (6.830 lab 5's patch to HeapPage)
  getBeforeImage() { return new HeapPage(this.pid, this.td, this.oldData, this.pageSize); }
  setBeforeImage() { this.oldData = this.getPageData(); }
}

/** One table, stored as consecutive pages in one disk file. */
export class HeapFile {
  constructor(db, tableId, td) { this.db = db; this.tableId = tableId; this.td = td; }
  numPages() { return this.db.disk.numPages(this.tableId); }
  /** Reads a page straight from disk. Never goes through the buffer pool. */
  readPage(pid) {
    throw new DbError('TODO (part 1)');
  }
  writePage(page) { this.db.disk.writePage(this.tableId, page.pid.pgNo, page.getPageData()); } // PROVIDED
  /**
   * Yields every tuple, page by page, fetching each page through the buffer pool with Perm.READ.
   * Must not fetch a page before it's needed.
   */
  *iterator(tid) {
    // TODO (part 1)
  }
  // --- part 2
  /**
   * Adds t to the first page with a free slot (pages fetched through the buffer pool), or appends a
   * new empty page to the file (write it to disk empty first, then fetch it). Returns the pages modified.
   */
  insertTuple(tid, t) {
    throw new DbError('TODO (part 2)');
  }
  /** Deletes t (found by t.rid) through the buffer pool. Returns the pages modified. */
  deleteTuple(tid, t) {
    throw new DbError('TODO (part 2)');
  }
}

/**
 * The buffer pool: at most numPages pages in memory. Every page an operator touches comes through getPage.
 * Part 1: getPage, and throw DbError when a new page is needed and the pool is full.
 * Part 2: insertTuple, deleteTuple (mark the pages dirty), flushPage, flushAllPages, evictPage, discardPage.
 * Part 3: page-level shared/exclusive locks, strict two-phase locking, NO STEAL, transactionComplete,
 *         deadlock detection on a waits-for graph.
 */
export class BufferPool {
  constructor(db, numPages) {
    this.db = db; this.numPages = numPages;
    this.pages = new Map(); // pidKey -> HeapPage
    // TODO: add whatever state you need (lock table, waits-for edges, recency for eviction).
  }
  /** How many pages are in memory now. The checker calls this. */
  size() { return this.pages.size; }
  /**
   * Returns the page, from memory if it's there, else read with HeapFile.readPage (evicting first if full).
   * Part 3: first acquire a shared lock (READ) or exclusive lock (WRITE) for tid. If it can't be granted,
   * record that tid waits for the holders and throw LockWait; if that wait closes a cycle in the waits-for
   * graph, throw TransactionAborted instead (tid is the victim).
   */
  getPage(tid, pid, perm) {
    throw new DbError('TODO (part 1)');
  }
  // --- part 2
  /** Adds t to table tableId through HeapFile.insertTuple, and marks every page it returns dirty by tid. */
  insertTuple(tid, tableId, t) {
    throw new DbError('TODO (part 2)');
  }
  /** Deletes t through its table's HeapFile.deleteTuple, and marks the pages dirty by tid. */
  deleteTuple(tid, t) {
    throw new DbError('TODO (part 2)');
  }
  /** Writes the page to disk if it's dirty and marks it clean. Leaves it in the pool. */
  flushPage(pid) {
    throw new DbError('TODO (part 2)');
  }
  /** Flushes every page. For tests only; never call it from your own code. */
  flushAllPages() {
    throw new DbError('TODO (part 2)');
  }
  /** Removes a page from the pool without writing it (used by abort and by rollback). */
  discardPage(pid) {
    throw new DbError('TODO (part 2)');
  }
  /**
   * Makes room for one page. Part 2: any policy; flush the victim first if it's dirty.
   * Part 3 (NO STEAL): never evict a dirty page; if every page is dirty, throw DbError.
   */
  evictPage() {
    throw new DbError('TODO (part 2)');
  }
  // --- part 3
  holdsLock(tid, pid) {
    return false; // TODO (part 3)
  }
  /** Releases tid's lock on pid. Used by tests and by transactionComplete. */
  releasePage(tid, pid) {
    // TODO (part 3)
  }
  /**
   * Ends tid. Commit: for every page in the pool that tid holds a lock on, flush it if tid dirtied it (FORCE),
   * then call its setBeforeImage() (the committed version becomes the before-image for the next writer).
   * Abort: discard tid's dirty pages so the next read sees the disk version.
   * Either way, release all of tid's locks and forget its waits-for edges.
   */
  transactionComplete(tid, commit = true) {
    // TODO (part 3)
  }
  /** Flushes the pages dirtied by tid (used by Transaction.commit in part 5). */
  flushPages(tid) { for (const p of [...this.pages.values()]) if (p.isDirty() === tid) { this.flushPage(p.pid); } } // PROVIDED
}

// ============================================================================ operators (iterator model)
/** Sequential scan of one table, through HeapFile.iterator. */
export class SeqScan {
  constructor(db, tid, tableId) { this.db = db; this.tid = tid; this.tableId = tableId; this.it = null; }
  getTupleDesc() { return this.db.table(this.tableId).td; }
  open() {
    // TODO (part 1)
  }
  /** The next tuple, or null at the end. */
  next() {
    return null; // TODO (part 1)
  }
  rewind() { this.close(); this.open(); }
  close() { this.it = null; }
}
// --- part 2
export class Filter {
  constructor(pred, child) { this.pred = pred; this.child = child; }
  getTupleDesc() { return this.child.getTupleDesc(); }
  open() { this.child.open(); }
  next() {
    return null; // TODO (part 2)
  }
  rewind() { this.child.rewind(); }
  close() { this.child.close(); }
}
/** Joins left and right on jp. Each output tuple is the left values followed by the right values. Any algorithm. */
export class Join {
  constructor(jp, left, right) { this.jp = jp; this.left = left; this.right = right; this.td = TupleDesc.merge(left.getTupleDesc(), right.getTupleDesc()); }
  getTupleDesc() { return this.td; }
  open() {
    this.left.open(); this.right.open(); // TODO (part 2)
  }
  next() {
    return null; // TODO (part 2)
  }
  rewind() { this.close(); this.open(); }
  close() { this.left.close(); this.right.close(); }
}
/**
 * GROUP BY gField (or null for no grouping) with one aggregate over aField. op is 'count', 'sum', 'avg',
 * 'min' or 'max'. avg uses integer division truncated toward zero (Math.trunc), as SimpleDB's Java does.
 * Output tuples: [group, value], or [value] with no grouping. Groups may come out in any order.
 */
export class Aggregate {
  constructor(child, aField, gField, op) { this.child = child; this.aField = aField; this.gField = gField; this.op = op; this.td = new TupleDesc(gField === null ? ['agg'] : ['group', 'agg']); }
  getTupleDesc() { return this.td; }
  open() {
    this.child.open(); // TODO (part 2)
  }
  next() {
    return null; // TODO (part 2)
  }
  rewind() { this.close(); this.open(); }
  close() { this.child.close(); }
}
/** Inserts every tuple from child into tableId via the buffer pool. next() returns one tuple [count], then null. */
export class Insert {
  constructor(db, tid, child, tableId) { this.db = db; this.tid = tid; this.child = child; this.tableId = tableId; this.td = new TupleDesc(['count']); }
  getTupleDesc() { return this.td; }
  open() { this.child.open(); this.done = false; }
  next() {
    return null; // TODO (part 2)
  }
  rewind() { this.close(); this.open(); }
  close() { this.child.close(); }
}
/** Deletes every tuple child yields (they carry rids) via the buffer pool. next() returns [count], then null. */
export class Delete {
  constructor(db, tid, child) { this.db = db; this.tid = tid; this.child = child; this.td = new TupleDesc(['count']); }
  getTupleDesc() { return this.td; }
  open() { this.child.open(); this.done = false; }
  next() {
    return null; // TODO (part 2)
  }
  rewind() { this.close(); this.open(); }
  close() { this.child.close(); }
}

// ============================================================================ PART 4: statistics and join order
/**
 * An equi-width histogram over integers in [min, max] with `buckets` buckets (6.830 lab 4, section 2.1.3).
 * Bucket b covers a contiguous range of integers; widths differ by at most one; if there are more buckets
 * than integers, use one bucket per integer. estimateSelectivity(op, v) returns the estimated fraction of
 * the added values for which `value op v` holds, assuming values are spread uniformly inside each bucket:
 * for '=' a bucket of width w and height h contributes (h / w) / total; for '>' the bucket holding v
 * contributes (h / total) × (right − v) / w where right is the bucket's last integer, and the buckets after it
 * contribute fully. Values outside [min, max] give 0 or 1 as appropriate. Never return less than 0 or more than 1.
 */
export class IntHistogram {
  constructor(buckets, min, max) {
    // TODO (part 4)
  }
  addValue(v) {
    // TODO (part 4)
  }
  estimateSelectivity(op, v) {
    return 0.5; // TODO (part 4)
  }
}

/**
 * Statistics for one table: scan it (through a SeqScan in its own transaction) to find each field's min and
 * max, then again to fill one IntHistogram per field with `buckets` buckets.
 * estimateScanCost() = numPages × ioCostPerPage. estimateTableCardinality(sel) = Math.round(totalTuples × sel).
 * estimateSelectivity(field, op, v) uses the field's histogram.
 */
export class TableStats {
  constructor(db, tableId, ioCostPerPage, buckets = 100) {
    this.db = db; this.tableId = tableId; this.ioCostPerPage = ioCostPerPage; this.buckets = buckets;
    // TODO (part 4)
  }
  estimateScanCost() {
    return 0; // TODO (part 4)
  }
  estimateTableCardinality(sel) {
    return 0; // TODO (part 4)
  }
  totalTuples() {
    return 0; // TODO (part 4)
  }
  estimateSelectivity(field, op, v) {
    return 1; // TODO (part 4)
  }
}

/** Nested-loops join cost (6.830 lab 4, 2.1.2): cost1 + card1 × cost2 + card1 × card2. The left input is the outer. */
export function estimateJoinCost(card1, card2, cost1, cost2) {
  return 0; // TODO (part 4)
}
/**
 * Join cardinality. For '=' use Selinger's selectivity 1 / max(distinct1, distinct2) relative to the cross
 * product (6.830 lecture 9): card1 × card2 / max(distinct1, distinct2). For any other operator use 30% of the
 * cross product (6.830 lab 4, 2.1.4). Return 0 if either input is empty. Don't round: the estimate is a real number.
 */
export function estimateJoinCardinality(op, card1, card2, distinct1, distinct2) {
  return 0; // TODO (part 4)
}

/**
 * PROVIDED. Adds one join to a left-deep plan and returns the new plan, using YOUR estimateJoinCost and
 * estimateJoinCardinality. A plan is {tables:Set, card, cost, order:[joins]}; pass null for the empty plan.
 * stats[t] = {card, scanCost, distinct:{field:n}}; sel[t] = filter selectivity of table t (the base
 * cardinality used is round(card × sel)). The join graph must be a tree, so exactly one of a join's tables
 * is new unless the plan is empty. Both orientations are tried (plan as outer or as inner) and the cheaper kept.
 * Returns null if the join doesn't attach to the plan.
 */
export function joinStep(plan, j, stats, sel) {
  const base = t => ({ card: Math.max(1, Math.round(stats[t].card * (sel[t] ?? 1))), cost: stats[t].scanCost });
  const d = (t, f) => stats[t].distinct[f];
  if (!plan) {
    const a = base(j.t1), b = base(j.t2), card = estimateJoinCardinality(j.op, a.card, b.card, d(j.t1, j.f1), d(j.t2, j.f2));
    const cost = Math.min(estimateJoinCost(a.card, b.card, a.cost, b.cost), estimateJoinCost(b.card, a.card, b.cost, a.cost));
    return { tables: new Set([j.t1, j.t2]), card, cost, order: [j] };
  }
  const has1 = plan.tables.has(j.t1), has2 = plan.tables.has(j.t2);
  if (has1 === has2) return null;
  const nt = has1 ? j.t2 : j.t1, nb = base(nt), dOld = has1 ? d(j.t1, j.f1) : d(j.t2, j.f2), dNew = d(nt, has1 ? j.f2 : j.f1);
  const card = estimateJoinCardinality(j.op, plan.card, nb.card, dOld, dNew);
  const cost = Math.min(estimateJoinCost(plan.card, nb.card, plan.cost, nb.cost), estimateJoinCost(nb.card, plan.card, nb.cost, plan.cost));
  return { tables: new Set([...plan.tables, nt]), card, cost, order: [...plan.order, j] };
}
/**
 * Returns the joins in the order of the cheapest left-deep plan, built with joinStep. Use Selinger's dynamic
 * programming over subsets of joins (6.830 lecture 9; lab 4, 2.2): for every subset size, for every subset,
 * keep only the cheapest plan that computes it. It must handle 12 joins in well under a second.
 * joins: [{t1, f1, t2, f2, op}] forming a tree over the tables.
 */
export function orderJoins(joins, stats, sel) {
  return joins.slice(); // TODO (part 4)
}

// ============================================================================ PART 5: rollback and recovery
/**
 * The log (6.830 lab 5): whole-page physical before- and after-images, page-level locking, no CLRs.
 * Records live in db.disk.log, one object per record, with lsn = index:
 *   {type:'BEGIN', tid} · {type:'UPDATE', tid, pid, before:Uint8Array, after:Uint8Array} · {type:'COMMIT', tid}
 *   {type:'ABORT', tid} · {type:'CHECKPOINT', active: {tid: firstLsn, ...}}
 * force() makes everything appended so far survive a crash; db.crash() drops the unforced tail.
 * A checkpoint flushes every dirty page first, so redo can start at the last checkpoint.
 */
export class LogFile {
  constructor(db) { this.db = db; }
  get records() { return this.db.disk.log; }
  append(r) { const lsn = this.records.length; this.records.push({ lsn, ...r }); return lsn; }    // PROVIDED
  force() { this.db.disk.forcedLsn = this.records.length - 1; }                                   // PROVIDED
  logBegin(tid) { this.append({ type: 'BEGIN', tid }); }                                          // PROVIDED
  logWrite(tid, beforePage, afterPage) { this.append({ type: 'UPDATE', tid, pid: { ...afterPage.pid }, before: beforePage.getPageData(), after: afterPage.getPageData() }); } // PROVIDED
  logCommit(tid) { this.append({ type: 'COMMIT', tid }); this.force(); }                          // PROVIDED
  logAbort(tid) { this.rollback(tid); this.append({ type: 'ABORT', tid }); this.force(); }        // PROVIDED: rollback, then the record
  logCheckpoint() {                                                                               // PROVIDED
    this.db.bufferPool.flushAllPages();
    const active = {}, done = new Set();
    for (const r of this.records) { if (r.type === 'BEGIN') active[r.tid] = r.lsn; if (r.type === 'COMMIT' || r.type === 'ABORT') done.add(r.tid); }
    for (const t of done) delete active[t];
    this.append({ type: 'CHECKPOINT', active }); this.force();
  }
  /**
   * Undo every change tid made, newest first: write each UPDATE's before-image straight to the table file on
   * disk, and discard that page from the buffer pool. Called on abort, before tid's locks are released.
   */
  rollback(tid) {
    // TODO (part 5)
  }
  /**
   * Called on a freshly crashed database before any transaction runs. Bring the table files to the state in
   * which exactly the committed transactions' changes are present:
   *   1. Find the last checkpoint, if any.
   *   2. Scan forward from it (or from the start), redoing every UPDATE's after-image. When you reach an
   *      ABORT record, redo that transaction's rollback at that point (its before-images, newest first).
   *   3. Undo the losers (transactions with neither COMMIT nor ABORT), newest record first, including any of
   *      their updates from before the checkpoint.
   * Write pages straight to disk; the buffer pool is empty.
   */
  recover() {
    // TODO (part 5)
  }
}

/** PROVIDED (6.830 lab 5's Transaction): begin writes BEGIN; commit flushes, logs COMMIT, releases locks; abort rolls back. */
export class Transaction {
  constructor(db) { this.db = db; this.tid = newTid(); this.started = false; }
  start() { this.started = true; this.db.log.logBegin(this.tid); return this; }
  commit() { if (!this.started) return; this.db.bufferPool.flushPages(this.tid); this.db.log.logCommit(this.tid); this.db.bufferPool.transactionComplete(this.tid, true); this.started = false; }
  abort() { if (!this.started) return; this.db.log.logAbort(this.tid); this.db.bufferPool.transactionComplete(this.tid, false); this.started = false; }
}
