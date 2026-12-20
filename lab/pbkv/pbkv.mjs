// pbkv: a replicated key-value service in three parts, following MIT 6.033 (Spring 2018), lectures 19, 22 and 24:
// a view server that decides which replica is primary, primary-backup replication that stays correct through
// crashes and network partitions, and the pieces of a secure, signed record: a channel that rejects tampering,
// replays and reflections, and a hash-chained log of signed transfers that rejects double spending.
//
// Provided code is marked PROVIDED. Everything marked TODO is yours. Keep the exported names and signatures.
// Run `node check_pbkv.mjs 1` (or 2, 3, all).
import { createHmac, createHash, createCipheriv, createDecipheriv, sign as edSign, verify as edVerify } from 'node:crypto';

// ============================================================================ PROVIDED
export function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
export class Sim {
  constructor() { this.now = 0; this.q = []; this.seq = 0; }
  schedule(delay, fn) { if (!(delay >= 0)) throw new Error('bad delay'); const e = { t: this.now + delay, s: this.seq++, fn }; let lo = 0, hi = this.q.length; while (lo < hi) { const m = (lo + hi) >> 1; const x = this.q[m]; if (x.t < e.t || (x.t === e.t && x.s < e.s)) lo = m + 1; else hi = m; } this.q.splice(lo, 0, e); return e; }
  cancel(e) { if (e) e.fn = null; }
  run(until = Infinity, stop = () => false) { while (this.q.length && this.q[0].t <= until && !stop()) { const e = this.q.shift(); this.now = e.t; if (e.fn) e.fn(); } if (until !== Infinity) this.now = Math.max(this.now, until); }
}

export const PING_INTERVAL = 100;   // servers ping the view server this often (ms)
export const DEAD_PINGS = 5;        // a server not heard from for DEAD_PINGS × PING_INTERVAL ms is dead
export const RESEND = 50;           // resend an unanswered forward or state transfer after this long (ms)

/**
 * PROVIDED. Every node sends through `net.send(from, to, msg)`; the network may lose, duplicate, delay, reorder
 * and partition. `this.after(ms, fn)` sets a timer that dies with the node. A crash discards the whole object;
 * a restarted server is a new object with empty state.
 */
export class Node {
  constructor(id, net) { this.id = id; this.net = net; this.alive = true; }
  send(to, msg) { if (this.alive) this.net.send(this.id, to, msg); }
  after(ms, fn) { return this.net.sim.schedule(ms, () => { if (this.alive) fn(); }); }
}

// ============================================================================ PART 1: the view server (lecture 19)
/**
 * The view server alone decides who is primary. A view is {num, primary, backup}; '' means none. It starts at
 * {num: 0, primary: '', backup: ''}. Servers send {type: 'PING', viewnum} every PING_INTERVAL ms, where viewnum is
 * the newest view the server has taken on; the view server answers each ping with {type: 'VIEW', view}.
 * Rules:
 * - A server is dead if its last ping was more than DEAD_PINGS × PING_INTERVAL ms ago. A ping with viewnum 0 from
 *   the current primary or backup, when that server has already pinged with a nonzero viewnum, means it crashed and
 *   restarted with empty state: treat it as dead at once (it is still alive as an idle server, so it may be
 *   recruited again later). (A ping with viewnum 0 from a server that never got further is just a late or
 *   duplicated first ping.)
 * - Idle servers are live servers that are neither primary nor backup, taken in the order they first pinged.
 * - The view server may move from view n to view n + 1 only after the primary of view n has acknowledged view n,
 *   by pinging with viewnum n. (View 0 has no primary, so 0 → 1 needs no acknowledgement.) This guarantees that
 *   a primary has finished copying its state to a new backup before that backup can be promoted.
 * - When a move is allowed, at most one per call of tick() or onPing(), make one new view if any of these holds:
 *   no primary yet (view 0) and some server is idle: it becomes primary, and the next idle server (if any) backup;
 *   the primary is dead and the backup alive: the backup becomes primary and the first idle server (or '') backup;
 *   the backup is dead: the first idle server (or '') becomes backup;
 *   there is no backup and some server is idle: it becomes backup.
 *   If the primary is dead and there is no live backup, no server has the data: stay in the current view.
 * - tick(now) is called every PING_INTERVAL ms; onPing(from, viewnum, now) for each ping. Both may change the view.
 */
export class ViewServer extends Node {
  constructor(id, net) {
    super(id, net);
    this.v = { num: 0, primary: '', backup: '' }; // TODO (part 1): what else must you remember?
  }
  view() { return { ...this.v }; }
  onMessage(from, m) { if (m.type === 'PING') { this.onPing(from, m.viewnum, this.net.sim.now); this.send(from, { type: 'VIEW', view: this.view() }); } else if (m.type === 'GET_VIEW') this.send(from, { type: 'VIEW', view: this.view() }); }
  onPing(from, viewnum, now) {
    // TODO (part 1)
  }
  tick(now) {
    // TODO (part 1)
  }
}

// ============================================================================ PART 2: primary-backup replication (lecture 19)
/**
 * One replica. It keeps `data` (key → string) and the replies it has sent, so that a retried request isn't applied
 * twice. Clients send {type: 'GET', id, key} and {type: 'APPEND', id, key, val} to the server they think is
 * primary, and retry (same id) until they get {type: 'REPLY', id, val} (the value after the operation; '' for a
 * missing key) or {type: 'ERR', id} (try another server).
 * - Ping the view server ('VS') every PING_INTERVAL ms with the newest view you have taken on, starting at 0.
 * - On a VIEW message for a newer view: if you are its primary and it has a backup that wasn't the backup of your
 *   current view, copy your whole state (data and remembered replies) to it with {type: 'XFER', view, data, seen},
 *   resending every RESEND ms until {type: 'XFER_OK', viewnum} comes back; take on the view (and so acknowledge it in
 *   your pings) only then. One exception: if the view names you primary but you were neither primary nor backup in
 *   your current view (and it isn't view 1), ignore it: you don't have the data (a server that restarted can be
 *   named primary by a view server that hasn't yet heard it restart). Otherwise take the view on at once.
 * - Only the primary of your current view answers clients; anyone else replies ERR. The primary handles one
 *   request at a time, in arrival order. It forwards each request, reads included, to the backup as
 *   {type: 'FWD', viewnum, op} and waits for {type: 'FWD_OK', viewnum, id}, resending every RESEND ms; only then
 *   does it apply the operation and reply. With no backup it applies and replies at once. If it gets FWD_ERR, or
 *   takes on a newer view, it drops the request without replying; the client will retry.
 * - A backup accepts FWD only from the primary of its current view, with that view's number; it applies the
 *   operation (once per id) and answers FWD_OK. Otherwise it answers {type: 'FWD_ERR', id}. It accepts XFER only
 *   if the transfer's view names it as backup and is at least as new as its own view: it replaces its state, takes
 *   on that view, and answers XFER_OK.
 * - A request whose id you have already applied gets the remembered reply, not a second application.
 * Why reads go through the backup: lecture 19's partition case. A primary cut off from the view server may not
 * know it has been replaced; because the backup (now the new primary) refuses its forwards, it can't answer.
 */
export class PBServer extends Node {
  constructor(id, net) {
    super(id, net);
    this.data = {}; this.seen = {}; // TODO (part 2): the rest of your state, and start pinging
  }
  viewnum() {
    return 0; // TODO (part 2): the newest view you have taken on
  }
  onMessage(from, m) {
    // TODO (part 2)
  }
}

/**
 * PROVIDED. A client: run(ops) performs the operations one after another. For each it asks the view server for the
 * view if it has none, sends the request to that view's primary, and on ERR or after CLIENT_RETRY ms with no reply
 * asks the view server again and retries with the same id. `onDone(op, val, start, end)` reports each completion.
 */
export const CLIENT_RETRY = 150;
export class Client extends Node {
  constructor(id, net, onDone) { super(id, net); this.onDone = onDone; this.view = null; this.cur = null; this.n = 0; }
  run(ops) { this.ops = ops.slice(); this.next(); }
  next() { if (!this.ops.length) { this.cur = null; return; } const o = this.ops.shift(); this.cur = { ...o, id: `${this.id}:${this.n++}`, start: this.net.sim.now }; this.try(); }
  try() {
    const c = this.cur; if (!c) return;
    if (this.view && this.view.primary) this.send(this.view.primary, { type: c.type, id: c.id, key: c.key, val: c.val });
    else this.send('VS', { type: 'GET_VIEW' });
    if (this.timer) this.net.sim.cancel(this.timer);
    this.timer = this.after(CLIENT_RETRY, () => { this.view = null; this.send('VS', { type: 'GET_VIEW' }); this.try(); });
  }
  onMessage(from, m) {
    if (m.type === 'VIEW') { const had = this.view && this.view.primary; this.view = m.view; if (!had && this.cur) this.try(); return; }
    if (!this.cur || m.id !== this.cur.id) return;
    if (m.type === 'ERR') { this.view = null; this.send('VS', { type: 'GET_VIEW' }); return; }
    if (m.type === 'REPLY') { const c = this.cur; this.net.sim.cancel(this.timer); this.onDone(c, m.val, c.start, this.net.sim.now); this.next(); }
  }
}

// ============================================================================ PART 3: a secure channel and a signed log (lectures 22 and 24)
/**
 * Lecture 22's secure channel, one direction of it. `keys` is {enc, mac}, two 32-byte Buffers used only for this
 * direction (the other direction has its own pair, which is what stops reflection). seal(msg) takes a string and
 * returns {seq, c, h}: seq counts 0, 1, 2, ... per channel; c is the hex AES-256-CTR encryption of msg under
 * keys.enc with a 16-byte IV made of 8 zero bytes then seq as a big-endian 64-bit integer; h is the hex
 * HMAC-SHA256 under keys.mac of `${seq}|${c}`. open(packet) checks the MAC (reject: throw Error starting 'bad mac'),
 * then that seq is exactly one more than the last accepted (reject: throw Error starting 'bad seq'), then decrypts.
 * Over reliable transport packets arrive in order, so any other seq is a replay, a drop or a reorder.
 */
export function makeSender(keys) {
  return { seal: msg => ({ seq: 0, c: msg, h: '' }) }; // TODO (part 3)
}
export function makeReceiver(keys) {
  return { open: p => p.c }; // TODO (part 3)
}

/** Lecture 22's Diffie-Hellman with small numbers: given p, g, your secret a and the other side's public value B = g^b mod p, return the shared key B^a mod p. Use BigInt; inputs are BigInts. Also return your public value. */
export function dh(p, g, a, B) {
  return { pub: 0n, key: 0n }; // TODO (part 3)
}

/**
 * Lecture 24's public log of signed transfers, without proof of work. An entry is
 * {coin, from, to, prev, sig}: `from` gives `coin` to `to` (both are names in `keys`, which maps a name to its
 * Ed25519 public KeyObject); `prev` is the hex SHA-256 hash of the previous entry (entryHash, provided) or '' for the
 * first; `sig` is from's Ed25519 signature (a hex string) over the UTF-8 bytes of `${coin}|${from}|${to}|${prev}`.
 * `genesis` maps each coin to its first owner. appendIfValid(log, entry, keys, genesis) returns true and pushes the
 * entry if it is valid, else returns false and leaves the log alone. Valid means: from and to are known names;
 * prev is the hash of the log's last entry ('' if empty); the signature verifies; and from owns the coin now (its
 * last transfer in the log went to from, or it has none and genesis gives it to from). verifyChain(log, keys,
 * genesis) returns true only if replaying the whole log from empty accepts every entry.
 */
export function entryHash(e) { return createHash('sha256').update(`${e.coin}|${e.from}|${e.to}|${e.prev}|${e.sig}`).digest('hex'); }
export function signTransfer(secretKey, coin, from, to, prev) { return { coin, from, to, prev, sig: edSign(null, Buffer.from(`${coin}|${from}|${to}|${prev}`), secretKey).toString('hex') }; }
export function appendIfValid(log, entry, keys, genesis) {
  log.push(entry); return true; // TODO (part 3)
}
export function verifyChain(log, keys, genesis) {
  return true; // TODO (part 3)
}
