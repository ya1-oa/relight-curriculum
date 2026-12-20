// txlab: atomicity and isolation in three parts, following MIT 6.033 (Spring 2018), lectures 16 to 18:
// a write-ahead log and its recovery, conflict serializability and two-phase locking, and two-phase commit
// across machines that lose messages and crash.
//
// Provided code is marked PROVIDED. Everything marked TODO is yours. Keep the exported names and signatures.
// Run `node check_txlab.mjs 1` (or 2, 3, all).

// ============================================================================ PROVIDED
export function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
export class Sim {
  constructor() { this.now = 0; this.q = []; this.seq = 0; }
  schedule(delay, fn) { const e = { t: this.now + delay, s: this.seq++, fn }; let lo = 0, hi = this.q.length; while (lo < hi) { const m = (lo + hi) >> 1; const x = this.q[m]; if (x.t < e.t || (x.t === e.t && x.s < e.s)) lo = m + 1; else hi = m; } this.q.splice(lo, 0, e); return e; }
  cancel(e) { if (e) e.fn = null; }
  run(until = Infinity, stop = () => false) { while (this.q.length && this.q[0].t <= until && !stop()) { const e = this.q.shift(); this.now = e.t; if (e.fn) e.fn(); } }
}

// ============================================================================ PART 1: a write-ahead log (lecture 16)
// The log is an array of records, oldest first:
//   {type: 'update', tid, v, old, new}   (variable v changed from old to new)
//   {type: 'commit', tid}                 {type: 'abort', tid}   (an abort's updates were already undone)
// Variables never written have the value 0.

/**
 * Lecture 16's first design: the log is the only storage. Return the value of variable v that transaction `tid`
 * should read: the newest value written to v by a committed transaction, or by `tid` itself, or 0 if none.
 * Scan backwards, as the lecture does.
 */
export function readFromLog(log, v, tid = null) {
  return 0; // TODO (part 1)
}

/**
 * Lecture 16's final design: cell storage on disk, a cache in memory that is flushed "occasionally", and the log,
 * where every update is appended before the cell is written (write-ahead). After a crash, `cells` ({v: value})
 * holds whatever happened to be flushed: any mix of old and new values, from committed and uncommitted
 * transactions alike. Return new cells in which exactly the committed transactions' updates are present:
 * undo the others (newest first), then redo the committed ones (oldest first). Don't change the input.
 */
export function recover(log, cells) {
  return { ...cells }; // TODO (part 1)
}

/**
 * Checkpointing (lecture 16: "write checkpoints and truncate the log"). Given the log and the cells as they are
 * after every dirty cache entry has been flushed, return the shortest suffix of the log that recover() still needs:
 * it must start at or before the first record of any transaction that has not yet committed or aborted.
 * If every transaction has finished, return [].
 */
export function truncate(log) {
  return log.slice(); // TODO (part 1)
}

// ============================================================================ PART 2: isolation (lecture 17)
// A schedule is a list of steps {t: 'T1', op: 'r' | 'w', x: 'x'} in the order they ran.

/** The conflict graph: an edge Ti -> Tj (i ≠ j) when a step of Ti conflicts with a later step of Tj: same object, at least one write. Return a Set of strings 'Ti->Tj'. */
export function conflictGraph(schedule) {
  return new Set(); // TODO (part 2)
}
/** A serial order of the transactions that has the same conflict order as the schedule (a topological order of the conflict graph), or null if none exists. Include every transaction in the schedule. */
export function serialOrder(schedule) {
  return null; // TODO (part 2)
}
/**
 * Does this history follow two-phase locking? Steps are {t, op: 'lock' | 'unlock' | 'r' | 'w', x}. Rules
 * (lecture 17): a transaction reads or writes x only while it holds x's lock; after a transaction releases any lock
 * it acquires none; and no two transactions hold the same lock at once (these are exclusive locks).
 */
export function follows2PL(history) {
  return true; // TODO (part 2)
}

// ============================================================================ PART 3: two-phase commit (lecture 18)
/**
 * PROVIDED. The base for every node. Each node has a durable log (`this.log`, an array that survives crashes) and
 * volatile state (everything else, lost in a crash). Use this.send(to, msg) to send and this.after(ms, fn) for
 * timers; a crash cancels all of a node's timers. After a crash the harness builds a new object with the same
 * log and calls recover(). Messages can be lost or duplicated, and arrive late or out of order.
 */
export class Node {
  constructor(id, net, log) { this.id = id; this.net = net; this.log = log; this.alive = true; }
  send(to, msg) { if (this.alive) this.net.send(this.id, to, msg); }
  after(ms, fn) { const e = this.net.sim.schedule(ms, () => { if (this.alive) fn(); }); return e; }
  write(rec) { this.log.push(structuredClone(rec)); } // a forced, durable log write
}

/**
 * The coordinator. Messages (all carry tx):
 *   coordinator → worker: {type: 'PREPARE'}, {type: 'COMMIT'}, {type: 'ABORT'}, and replies to STATUS with COMMIT or ABORT
 *   worker → coordinator: {type: 'VOTE', yes: true | false}, {type: 'ACK'}, {type: 'STATUS'} (a prepared worker asking)
 * begin(tx): send PREPARE to every worker, and resend to those that haven't voted every RESEND ms. If every worker
 *   votes yes, decide commit. If any votes no, or not all have voted within VOTE_TIMEOUT ms, decide abort.
 * Deciding: write {type: 'decision', tx, commit} to the log BEFORE telling anyone (that write is the commit point),
 *   then send the decision to every worker, resending every RESEND ms to those that haven't ACKed. When all have
 *   ACKed, write {type: 'end', tx}.
 * recover(): for each tx with a decision but no end, resume sending the decision. A tx with no decision in the log
 *   is aborted (presumed abort). Answer STATUS from the log: the decision if there is one, else ABORT.
 * decision(tx): true (commit), false (abort) or undefined (not yet decided).
 */
export const RESEND = 100, VOTE_TIMEOUT = 2000, STATUS_EVERY = 300;
export class Coordinator extends Node {
  constructor(id, net, log, workers) {
    super(id, net, log); this.workers = workers;
    // TODO (part 3): volatile state for transactions in progress
  }
  begin(tx) {
    // TODO (part 3)
  }
  onMessage(from, m) {
    // TODO (part 3)
  }
  recover() {
    // TODO (part 3)
  }
  decision(tx) {
    return undefined; // TODO (part 3)
  }
}

/**
 * A worker. vote(tx) says whether this worker can commit tx (call it once per tx, when the first PREPARE arrives;
 * the harness records the answer).
 * On PREPARE: if you haven't voted on tx, call vote(tx). Yes: write {type: 'prepared', tx}, then vote yes. No: write
 *   {type: 'aborted', tx}, then vote no. If you already voted, send the same vote again (it may have been lost).
 * On COMMIT or ABORT: write {type: 'committed', tx} or {type: 'aborted', tx} if not already written, then ACK
 *   (ACK duplicates too).
 * A prepared worker must never decide on its own: it waits for the coordinator. While prepared and undecided, send
 *   STATUS every STATUS_EVERY ms (start this after recover() too).
 * state(tx): 'prepared', 'committed', 'aborted' or undefined, from the log.
 */
export class Worker extends Node {
  constructor(id, net, log, coord, vote) {
    super(id, net, log); this.coord = coord; this.vote = vote;
    // TODO (part 3)
  }
  onMessage(from, m) {
    // TODO (part 3)
  }
  recover() {
    // TODO (part 3)
  }
  state(tx) {
    return undefined; // TODO (part 3)
  }
}
