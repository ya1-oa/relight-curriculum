// netlab: a network you program in four parts, following MIT 6.033 (Spring 2018), lectures 9 to 12:
// routing, reliable transport, congestion control, and scheduling inside switches.
//
// Everything runs in a deterministic discrete-event simulator, so a failing run can be repeated exactly
// from the seed the checker prints. Provided code is marked PROVIDED. Everything marked TODO is yours.
// Keep the exported names and signatures: the checker imports them. Run `node check_netlab.mjs 1` (2, 3, 4, all).

// ============================================================================ PROVIDED
/** A seeded random number generator (mulberry32): returns a function giving floats in [0, 1). */
export function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

/** A discrete-event simulator. Time is in milliseconds. Events at the same time run in the order scheduled. */
export class Sim {
  constructor() { this.now = 0; this.q = []; this.seq = 0; }
  schedule(delay, fn) { if (!(delay >= 0)) throw new Error('bad delay'); const e = { t: this.now + delay, s: this.seq++, fn }; let lo = 0, hi = this.q.length; while (lo < hi) { const m = (lo + hi) >> 1; const x = this.q[m]; if (x.t < e.t || (x.t === e.t && x.s < e.s)) lo = m + 1; else hi = m; } this.q.splice(lo, 0, e); return e; }
  cancel(e) { if (e) e.fn = null; }
  run(until = Infinity, stop = () => false) { while (this.q.length && this.q[0].t <= until && !stop()) { const e = this.q.shift(); this.now = e.t; if (e.fn) e.fn(); } if (!this.q.length || this.q[0].t > until) this.now = Math.max(this.now, Math.min(until, this.now)); }
}

/**
 * An unreliable link. Each packet is copied, then dropped with probability `loss`, otherwise delivered after
 * `delay` plus a uniform random extra in [0, jitter) milliseconds, so packets can be reordered. With probability
 * `dup` a second copy is delivered too. `deliver` is called with the copy.
 */
export class Channel {
  constructor(sim, { delay = 50, jitter = 0, loss = 0, dup = 0, random = Math.random } = {}) { Object.assign(this, { sim, delay, jitter, loss, dup, random }); this.sent = 0; }
  send(pkt, deliver) {
    this.sent++;
    if (this.random() < this.loss) return;
    const go = () => { const c = structuredClone(pkt); this.sim.schedule(this.delay + this.random() * this.jitter, () => deliver(c)); };
    go(); if (this.random() < this.dup) go();
  }
}

/**
 * A bottleneck link with a drop-tail queue (6.033 lecture 12): it transmits `rate` packets per millisecond,
 * holds at most `queue` packets waiting, drops arrivals when the queue is full, and delivers each packet
 * `delay` ms after it finishes transmitting.
 */
export class Bottleneck {
  constructor(sim, { rate = 1, queue = 20, delay = 20 } = {}) { Object.assign(this, { sim, rate, queue, delay }); this.waiting = []; this.busy = false; this.dropped = 0; this.carried = 0; }
  send(pkt, deliver) {
    if (this.waiting.length >= this.queue) { this.dropped++; return; }
    this.waiting.push([structuredClone(pkt), deliver]); if (!this.busy) this.next();
  }
  next() {
    if (!this.waiting.length) { this.busy = false; return; }
    this.busy = true; const [p, d] = this.waiting.shift();
    this.sim.schedule(1 / this.rate, () => { this.carried++; this.sim.schedule(this.delay, () => d(p)); this.next(); });
  }
}
export const INF = 64; // distance-vector "infinity": any cost of INF or more means unreachable

// ============================================================================ PART 1: routing (lecture 9)
/**
 * Link-state routing. `adverts` holds every node's advertisement, as flooded: {A: [['B', 19], ['C', 7]], ...},
 * each a list of [neighbour, link cost]. A link appears in both ends' advertisements with the same cost; use a link
 * only if both ends list it (a node that has lost a link stops advertising it). Return src's routing table:
 * {dst: [firstHop, cost]} for every node reachable from src, with {src: ['self', 0]}. Any minimum-cost route is accepted.
 */
export function linkStateTable(src, adverts) {
  return { [src]: ['self', 0] }; // TODO (part 1): Dijkstra's algorithm, remembering each node's first hop
}

/**
 * One node running distance-vector routing (lecture 9). `links` maps each neighbour to the cost of the link.
 * - advertisement(to): the advertisement this node sends to neighbour `to`: {dst: cost} for every destination it
 *   has a route to, including itself at cost 0. With splitHorizon, leave out every route whose first hop is `to`.
 * - receive(from, adv): for each dst in adv, the route via `from` costs links[from] + adv[dst], capped at INF.
 *   Take it if dst is unknown, if it is cheaper than the current route, or if the current route already goes via
 *   `from` (then take the new cost even if it is worse: `from` is the route, and it has changed). And if the
 *   current route to some dst goes via `from` but `adv` doesn't mention dst, `from` no longer offers a route
 *   there (with split horizon, that means `from` now routes to dst through you): set that route's cost to INF.
 * - linkDown(n): the link to n has failed. Remove n from links and set every route via n to cost INF.
 * - table(): {dst: [firstHop, cost]} for every dst with cost < INF, and {self: ['self', 0]}.
 * Routes at INF are still advertised (as INF), so that neighbours learn the route is gone.
 */
export class DVNode {
  constructor(id, links, { splitHorizon = false } = {}) {
    this.id = id; this.links = { ...links }; this.splitHorizon = splitHorizon;
    // TODO (part 1): set up the routing state, knowing only yourself at first
  }
  advertisement(to) {
    return { [this.id]: 0 }; // TODO (part 1)
  }
  receive(from, adv) {
    // TODO (part 1)
  }
  linkDown(n) {
    // TODO (part 1)
  }
  table() {
    return { [this.id]: ['self', 0] }; // TODO (part 1)
  }
}

// ============================================================================ PART 2: reliable transport (lecture 11)
/**
 * The receiving end. Packets arrive as {seq, data}, seq counting from 0, possibly lost, duplicated or reordered.
 * Call deliver(data) exactly once per seq, in seq order. After every arriving packet (new, duplicate or out of
 * order) call sendAck({ack: n}) where n is the next seq it is still waiting for: a cumulative ACK, meaning
 * "I have everything below n".
 */
export class Receiver {
  constructor(deliver, sendAck) {
    this.deliver = deliver; this.sendAck = sendAck;
    // TODO (part 2)
  }
  onPacket(p) {
    // TODO (part 2)
  }
}

/**
 * The sending end of a sliding-window protocol (lecture 11). items[i] is sent as {seq: i, data: items[i]}.
 * - At most window() packets may be outstanding: every seq you send must be below base + window(), where base is
 *   the highest cumulative ACK received so far (0 at the start).
 * - Each sent packet has a retransmission timer of opts.rto ms (use this.sim.schedule). If it expires before the
 *   packet is cumulatively acknowledged, send it again and restart its timer.
 * - Three duplicate ACKs in a row for the same base (the 3rd repeat of an ACK that didn't advance base) mean the
 *   packet at base was probably lost: retransmit it at once (fast retransmit) and restart its timer.
 * - window() is opts.window, unless opts.cc is given (part 3): then it is max(1, floor(cc.cwnd)). With a cc, call
 *   cc.onNewAck() once for each ACK that advances base, cc.onDupAck(k) for the k-th duplicate in a row (retransmit
 *   if it returns true), and cc.onTimeout() once for each timer expiry that causes a retransmission.
 * - done() is true once every item is acknowledged. Count every packet you send in this.transmissions.
 */
export class Sender {
  constructor(sim, items, opts, sendPkt) {
    this.sim = sim; this.items = items; this.opts = opts; this.sendPkt = sendPkt; this.transmissions = 0;
    // TODO (part 2)
  }
  window() { return this.opts.cc ? Math.max(1, Math.floor(this.opts.cc.cwnd)) : this.opts.window; } // PROVIDED
  start() {
    // TODO (part 2)
  }
  onAck(a) {
    // TODO (part 2)
  }
  done() {
    return false; // TODO (part 2)
  }
}

// ============================================================================ PART 3: congestion control (lecture 11)
/**
 * AIMD with slow start and fast retransmit, as TCP does it (lecture 11), with this simplified fast recovery:
 * - cwnd starts at 1; ssthresh starts at opts.ssthresh (default 64).
 * - onNewAck(): below ssthresh, slow start: cwnd += 1. At or above it, additive increase: cwnd += 1 / cwnd.
 * - onDupAck(k): on the 3rd duplicate (k === 3) halve: ssthresh = max(cwnd / 2, 2), cwnd = ssthresh, and return
 *   true (retransmit). Otherwise return false.
 * - onTimeout(): ssthresh = max(cwnd / 2, 2), cwnd = 1.
 */
export class AIMD {
  constructor({ ssthresh = 64 } = {}) {
    this.cwnd = 1; this.ssthresh = ssthresh; // TODO (part 3): the rules below
  }
  onNewAck() {
    // TODO (part 3)
  }
  onDupAck(k) {
    return false; // TODO (part 3)
  }
  onTimeout() {
    // TODO (part 3)
  }
}

// ============================================================================ PART 4: inside the switch (lecture 12)
/**
 * RED's drop (or ECN mark) probability for an average queue length `avg`: 0 below qmin; rising linearly from 0 at
 * qmin to pmax at qmax; 1 at qmax and above.
 */
export function redProbability(avg, { qmin, qmax, pmax }) {
  return 0; // TODO (part 4)
}
/**
 * Weighted round robin's packets per round (lecture 12): for each queue {weight, meanSize}, norm = weight / meanSize;
 * n = norm / (smallest norm). Return the array of n, unrounded.
 */
export function wrrPackets(queues) {
  return queues.map(() => 1); // TODO (part 4)
}
/**
 * Deficit round robin (lecture 12). queues[i] is a FIFO list of packet sizes in bytes; quanta[i] is queue i's
 * quantum. Rounds visit queues 0, 1, 2, ... in order. On its visit, a non-empty queue adds its quantum to its
 * credit, then sends packets from its head while credit >= the head's size, subtracting each size. A queue that
 * becomes empty loses its remaining credit (set it to 0); an empty queue is skipped and gains nothing.
 * Return the send order as [[queueIndex, size], ...] until every queue is empty. Don't change the input arrays.
 */
export function drr(queues, quanta) {
  return []; // TODO (part 4)
}
