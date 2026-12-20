// Checker for netlab. Put it next to netlab.mjs and run:
//   node check_netlab.mjs 1          (or 2, 3, 4, or all)
//   node check_netlab.mjs all --seed 12345   (repeat a run exactly)
// Needs Node 18 or later. Read it after you pass, not before. The randomised checks draw new networks, new loss
// patterns and new packet sizes on every run; the gate is ten passing runs in a row, each with a new seed.
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

const N = await import(pathToFileURL(resolve(process.env.NET_PATH || './netlab.mjs')).href);
const args = process.argv.slice(2), part = args.find(a => /^(\d|all)$/.test(a)) || 'all';
const si = args.indexOf('--seed'), SEED = si >= 0 ? +args[si + 1] : (Date.now() % 2147483647);
console.log(`seed ${SEED}`);
const R = N.rng(SEED), ri = (a, b) => a + Math.floor(R() * (b - a + 1));
const results = [];
function check(p, name, fn) {
  let ok = false, why = '';
  try { const r = fn(); ok = r === true; if (typeof r === 'string') why = r; } catch (e) { why = (e && e.message) || String(e); }
  results.push({ p, ok }); console.log(`${ok ? 'pass' : 'FAIL'}  [${p}] ${name}${!ok && why ? '  -- ' + why.slice(0, 180) : ''}`);
}
const want = p => part === 'all' || part === String(p);

// ---------------------------------------------------------------- part 1: routing
// A random connected graph: {node: {nbr: cost}}.
function graph(n, extra, maxCost = 20) {
  const ids = Array.from({ length: n }, (_, i) => String.fromCharCode(65 + i)), g = Object.fromEntries(ids.map(i => [i, {}]));
  const link = (a, b, c) => { g[a][b] = c; g[b][a] = c; };
  for (let i = 1; i < n; i++) link(ids[i], ids[ri(0, i - 1)], ri(1, maxCost));
  for (let k = 0; k < extra; k++) { const a = ids[ri(0, n - 1)], b = ids[ri(0, n - 1)]; if (a !== b && !g[a][b]) link(a, b, ri(1, maxCost)); }
  return g;
}
function shortest(g, src) { // oracle: Bellman-Ford distances
  const d = Object.fromEntries(Object.keys(g).map(k => [k, Infinity])); d[src] = 0;
  for (let i = 0; i < Object.keys(g).length; i++) for (const u in g) for (const v in g[u]) if (d[u] + g[u][v] < d[v]) d[v] = d[u] + g[u][v];
  return d;
}
function tableOk(g, src, t) {
  const d = shortest(g, src);
  for (const v in g) {
    if (d[v] === Infinity) { if (t[v]) return `${src} has a route to unreachable ${v}`; continue; }
    const r = t[v]; if (!r) return `${src} has no route to ${v}`;
    if (v === src) { if (r[0] !== 'self' || r[1] !== 0) return `${src}'s own entry must be ['self', 0]`; continue; }
    if (r[1] !== d[v]) return `${src}→${v}: cost ${r[1]}, shortest is ${d[v]}`;
    const h = r[0]; if (!(h in g[src])) return `${src}→${v}: first hop ${h} is not a neighbour`;
    if (g[src][h] + shortest(g, h)[v] !== d[v]) return `${src}→${v}: first hop ${h} is not on a shortest path`;
  }
  return true;
}
const advertsOf = g => Object.fromEntries(Object.entries(g).map(([n, m]) => [n, Object.entries(m)]));
// Run distance vector: every round, every node advertises to each neighbour (random order); messages may be lost.
function runDV(nodes, rounds, loss = 0) {
  for (let r = 0; r < rounds; r++) {
    const msgs = []; for (const n of Object.values(nodes)) for (const m of Object.keys(n.links)) msgs.push([m, n.id, n.advertisement(m)]);
    for (let i = msgs.length - 1; i > 0; i--) { const k = ri(0, i); [msgs[i], msgs[k]] = [msgs[k], msgs[i]]; }
    for (const [to, from, adv] of msgs) if (R() >= loss && nodes[to]) nodes[to].receive(from, structuredClone(adv));
  }
}
if (want(1)) {
  check(1, 'link state: the lecture 9 example, from A', () => {
    const adv = { A: [['B', 19], ['C', 7]], B: [['A', 19], ['C', 11], ['D', 4]], C: [['A', 7], ['B', 11], ['D', 15], ['E', 5]], D: [['B', 4], ['C', 15], ['E', 13]], E: [['C', 5], ['D', 13]] };
    const t = N.linkStateTable('A', adv), exp = { A: ['self', 0], B: ['C', 18], C: ['C', 7], D: ['C', 22], E: ['C', 12] };
    for (const k in exp) if (!t[k] || t[k][0] !== exp[k][0] || t[k][1] !== exp[k][1]) return `${k}: expected ${exp[k]}, got ${t[k]}`;
    return Object.keys(t).length === 5;
  });
  check(1, 'link state: random networks, every source', () => {
    for (let trial = 0; trial < 12; trial++) { const g = graph(ri(4, 14), ri(0, 12)), a = advertsOf(g); for (const s in g) { const r = tableOk(g, s, N.linkStateTable(s, a)); if (r !== true) return r; } }
    return true;
  });
  check(1, 'link state: a link only one end still advertises is not used; an island is unreachable', () => {
    const adv = { A: [['B', 1], ['C', 5]], B: [['A', 1]], C: [['A', 5]], D: [['E', 1]], E: [['D', 1]] };
    adv.B.push(['C', 1]); // C doesn't list B
    const t = N.linkStateTable('A', adv);
    return t.C && t.C[0] === 'C' && t.C[1] === 5 && !t.D && !t.E ? true : `got ${JSON.stringify(t)}`;
  });
  check(1, 'distance vector: converges to shortest paths, with and without split horizon', () => {
    for (const sh of [false, true]) for (let trial = 0; trial < 8; trial++) {
      const g = graph(ri(4, 12), ri(0, 10), 5), nodes = Object.fromEntries(Object.keys(g).map(k => [k, new N.DVNode(k, g[k], { splitHorizon: sh })]));
      runDV(nodes, Object.keys(g).length + 2); for (const s in g) { const r = tableOk(g, s, nodes[s].table()); if (r !== true) return (sh ? 'split horizon: ' : '') + r; }
    }
    return true;
  });
  check(1, 'distance vector: still converges when a fifth of the advertisements are lost', () => {
    const g = graph(10, 8, 5), nodes = Object.fromEntries(Object.keys(g).map(k => [k, new N.DVNode(k, g[k])])); runDV(nodes, 60, 0.2);
    for (const s in g) { const r = tableOk(g, s, nodes[s].table()); if (r !== true) return r; } return true;
  });
  check(1, 'distance vector: after a link fails, routes move to the next-best path', () => {
    for (let trial = 0; trial < 8; trial++) {
      const g = graph(ri(5, 10), ri(3, 10), 5), sh = trial % 2 === 1, nodes = Object.fromEntries(Object.keys(g).map(k => [k, new N.DVNode(k, g[k], { splitHorizon: sh })]));
      runDV(nodes, 14);
      const cand = []; for (const a in g) for (const b in g[a]) if (a < b) { const h = structuredClone(g); delete h[a][b]; delete h[b][a]; if (Object.values(shortest(h, a)).every(x => x < Infinity)) cand.push([a, b]); }
      if (!cand.length) continue; const [a, b] = cand[ri(0, cand.length - 1)];
      delete g[a][b]; delete g[b][a]; nodes[a].linkDown(b); nodes[b].linkDown(a); runDV(nodes, 4 * N.INF);
      for (const s in g) { const r = tableOk(g, s, nodes[s].table()); if (r !== true) return `after ${a}–${b} failed: ${r}`; }
    }
    return true;
  });
  check(1, 'distance vector: a route the next hop stops advertising is dropped', () => {
    const d = new N.DVNode('D', { X: 1, Y: 4 }); d.receive('X', { X: 0, Z: 2 }); d.receive('Y', { Y: 0, Z: 9 });
    if (!d.table().Z || d.table().Z[0] !== 'X' || d.table().Z[1] !== 3) return 'D should route to Z via X at cost 3';
    d.receive('X', { X: 0 }); // X now routes to Z through D (split horizon leaves Z out)
    if (d.table().Z) return `D still routes to Z via ${d.table().Z[0]} after X stopped offering it`;
    d.receive('Y', { Y: 0, Z: 9 }); const z = d.table().Z; return z && z[0] === 'Y' && z[1] === 13 ? true : `next advertisement from Y should give Z via Y at 13, got ${JSON.stringify(z)}`;
  });
  check(1, 'count to infinity happens without split horizon, and split horizon stops it on a line', () => {
    // A–B–C, then B–C fails. Lecture 9: A and B bounce the route to C upward until it reaches infinity.
    const mk = sh => ({ A: new N.DVNode('A', { B: 1 }, { splitHorizon: sh }), B: new N.DVNode('B', { A: 1, C: 1 }, { splitHorizon: sh }), C: new N.DVNode('C', { B: 1 }, { splitHorizon: sh }) });
    const step = (ns, from, to) => ns[to].receive(from, ns[from].advertisement(to));
    for (const sh of [false, true]) {
      const ns = mk(sh); for (let i = 0; i < 3; i++) { step(ns, 'C', 'B'); step(ns, 'B', 'A'); step(ns, 'A', 'B'); step(ns, 'B', 'C'); }
      if (!ns.A.table().C || ns.A.table().C[1] !== 2) return 'A should first learn C at cost 2';
      ns.B.linkDown('C'); ns.C.linkDown('B');
      step(ns, 'A', 'B'); const bc = ns.B.table().C;
      if (!sh && (!bc || bc[0] !== 'A' || bc[1] !== 3)) return `without split horizon, B should now route to C via A at cost 3 (the lecture's t=10 step); got ${JSON.stringify(bc)}`;
      if (sh && bc) return `with split horizon, A never advertises C back to B, so B must have no route; got ${JSON.stringify(bc)}`;
      let rounds = 0; while ((ns.A.table().C || ns.B.table().C) && rounds < 200) { step(ns, 'B', 'A'); step(ns, 'A', 'B'); rounds++; }
      if (ns.A.table().C || ns.B.table().C) return 'the route to C never went away';
      if (!sh && rounds < 10) return `without split horizon the cost should climb slowly to INF (${rounds} rounds is too fast; are routes via the advertiser updated even when worse?)`;
      if (sh && rounds > 2) return `with split horizon it should take at most 2 rounds, took ${rounds}`;
    }
    return true;
  });
}

// ---------------------------------------------------------------- part 2: reliable transport
function transfer({ n, window, rto = 300, delay = 50, jitter = 0, loss = 0, dup = 0, ackLoss = loss, cc = null, until = 2e6 }) {
  const sim = new N.Sim(), rnd = N.rng(ri(1, 1e9)), fwd = new N.Channel(sim, { delay, jitter, loss, dup, random: rnd }), back = new N.Channel(sim, { delay, jitter, loss: ackLoss, dup, random: rnd });
  const items = Array.from({ length: n }, (_, i) => `m${i}-${ri(0, 999)}`), got = [];
  let s, base = 0, maxOver = 0, badSeq = null;
  const rcv = new N.Receiver(d => got.push(d), a => back.send(a, x => { if (x.ack > base) base = x.ack; s.onAck(x); }));
  s = new N.Sender(sim, items, { window, rto, cc }, p => { if (!(p.seq >= 0 && p.seq < n) || p.data !== items[p.seq]) badSeq = p; maxOver = Math.max(maxOver, p.seq - base + 1 - s.window()); fwd.send(p, x => rcv.onPacket(x)); });
  s.start(); sim.run(until, () => s.done() && got.length === n);
  return { items, got, sim, s, maxOver, badSeq, done: s.done() };
}
const inOrder = (r) => r.got.length === r.items.length && r.got.every((x, i) => x === r.items[i]);
if (want(2)) {
  check(2, 'receiver: delivers in order exactly once, and ACKs cumulatively', () => {
    const got = [], acks = [], r = new N.Receiver(d => got.push(d), a => acks.push(a.ack));
    for (const s of [0, 2, 2, 1, 4, 0, 3, 5]) r.onPacket({ seq: s, data: 'd' + s });
    return got.join() === 'd0,d1,d2,d3,d4,d5' && acks.join() === '1,1,1,3,3,3,5,6' ? true : `delivered ${got}, acks ${acks}`;
  });
  check(2, 'a clean link: every item once, no retransmissions, the window kept', () => {
    const r = transfer({ n: 300, window: 10 }); if (r.badSeq) return 'sent a packet with the wrong seq or data';
    return inOrder(r) && r.done && r.s.transmissions === 300 && r.maxOver <= 0 ? true : `transmissions ${r.s.transmissions}, over window by ${r.maxOver}`;
  });
  check(2, 'it slides: 400 packets with window 8 and a 100 ms round trip take about 50 round trips, not 400', () => {
    const r = transfer({ n: 400, window: 8 }); const ideal = 400 / 8 * 100;
    return inOrder(r) && r.sim.now <= ideal * 1.25 + 200 ? true : `finished at ${Math.round(r.sim.now)} ms; a full window per round trip would take about ${ideal} ms`;
  });
  check(2, 'randomised: loss, duplication and reordering in both directions', () => {
    for (let t = 0; t < 10; t++) {
      const loss = R() * 0.3, dup = R() * 0.1, jitter = ri(0, 80), w = ri(1, 16), n = ri(50, 250);
      const r = transfer({ n, window: w, loss, dup, jitter, rto: 400 });
      if (r.badSeq) return 'sent a packet with the wrong seq or data';
      if (!inOrder(r)) return `loss ${loss.toFixed(2)}, dup ${dup.toFixed(2)}, window ${w}: delivered ${r.got.length} of ${n}${r.got.length && !r.got.every((x, i) => x === r.items[i]) ? ', out of order or repeated' : ''}`;
      if (!r.done) return 'all delivered but the sender never finished';
      if (r.maxOver > 0) return `sent beyond base + window by ${r.maxOver}`;
      if (r.s.transmissions > 4 * n / (1 - loss) + 50) return `${r.s.transmissions} transmissions for ${n} packets at loss ${loss.toFixed(2)}: retransmitting too much`;
    }
    return true;
  });
  check(2, 'fast retransmit: one lost packet is resent on the third duplicate ACK, long before the timer', () => {
    const sim = new N.Sim(), items = Array.from({ length: 40 }, (_, i) => i), got = []; let first = true, resentAt = null;
    let s; const rcv = new N.Receiver(d => got.push(d), a => sim.schedule(50, () => s.onAck(a)));
    s = new N.Sender(sim, items, { window: 10, rto: 5000 }, p => { if (p.seq === 5) { if (first) { first = false; return; } if (resentAt === null) resentAt = sim.now; } sim.schedule(50, () => rcv.onPacket(structuredClone(p))); });
    s.start(); sim.run(1e6, () => s.done());
    return got.length === 40 && resentAt !== null && resentAt < 1000 ? true : `the lost packet was resent at ${resentAt} ms (timer is 5000 ms)`;
  });
  check(2, 'a stale timer does nothing: no retransmission of an acknowledged packet', () => {
    const r = transfer({ n: 100, window: 5, rto: 120, delay: 50 }); // the round trip (100) is just under the timer
    return inOrder(r) && r.s.transmissions === 100 ? true : `${r.s.transmissions} transmissions on a clean link`;
  });
}

// ---------------------------------------------------------------- part 3: congestion control
if (want(3)) {
  check(3, 'AIMD: slow start doubles per round trip, then grows by about one per round trip', () => {
    const c = new N.AIMD({ ssthresh: 16 }); if (c.cwnd !== 1 || c.ssthresh !== 16) return 'starts at cwnd 1';
    const rtt = () => { const k = Math.floor(c.cwnd); for (let i = 0; i < k; i++) c.onNewAck(); };
    const seen = []; for (let i = 0; i < 5; i++) { rtt(); seen.push(+c.cwnd.toFixed(3)); }
    if (seen.slice(0, 4).join() !== '2,4,8,16') return `slow start gave ${seen}`;
    const c0 = c.cwnd; for (let i = 0; i < 10; i++) rtt(); const per = (c.cwnd - c0) / 10;
    return per > 0.85 && per <= 1.0001 ? true : `additive increase grew ${per.toFixed(3)} per round trip`;
  });
  check(3, 'AIMD: three duplicates halve the window, a timeout resets it', () => {
    const c = new N.AIMD({ ssthresh: 8 }); for (let i = 0; i < 30; i++) c.onNewAck(); const w = c.cwnd;
    if (c.onDupAck(1) || c.onDupAck(2)) return 'only the third duplicate triggers'; if (c.cwnd !== w) return 'the first two duplicates change nothing';
    if (!c.onDupAck(3)) return 'the third duplicate must return true';
    if (Math.abs(c.cwnd - w / 2) > 1e-9 || Math.abs(c.ssthresh - w / 2) > 1e-9) return `expected cwnd and ssthresh ${w / 2}, got ${c.cwnd} and ${c.ssthresh}`;
    const w2 = c.cwnd; c.onTimeout(); if (c.cwnd !== 1 || Math.abs(c.ssthresh - Math.max(w2 / 2, 2)) > 1e-9) return 'timeout: cwnd 1, ssthresh half';
    const d = new N.AIMD(); d.onTimeout(); return d.ssthresh === 2 ? true : 'ssthresh never goes below 2';
  });
  // Two (or three) flows share one bottleneck with a drop-tail queue.
  function share(k, n, opts = {}) {
    const sim = new N.Sim(), bn = new N.Bottleneck(sim, { rate: 1, queue: 24, delay: 30, ...opts }), back = new N.Channel(sim, { delay: 30 });
    const flows = Array.from({ length: k }, (_, f) => {
      const items = Array.from({ length: n }, (_, i) => i), got = [], cc = new N.AIMD({ ssthresh: 64 }); let s;
      const rcv = new N.Receiver(d => got.push(d), a => back.send(a, x => s.onAck(x)));
      s = new N.Sender(sim, items, { rto: 1000, cc }, p => bn.send(p, x => rcv.onPacket(x))); return { s, got, cc, delivered: [] };
    });
    const marks = []; flows.forEach((fl, i) => sim.schedule(i * 5, () => fl.s.start()));
    for (let t = 0; t < 4e5; t += 500) sim.schedule(t, () => marks.push([sim.now, flows.map(f => f.got.length), bn.carried]));
    sim.run(4e5, () => flows.every(f => f.s.done()));
    return { flows, marks, bn, sim };
  }
  const jain = xs => { const s = xs.reduce((a, b) => a + b, 0), q = xs.reduce((a, b) => a + b * b, 0); return s * s / (xs.length * q); };
  check(3, 'two AIMD flows through one bottleneck: both finish, the link stays busy, and they share fairly', () => {
    const { flows, marks, bn } = share(2, 6000, { queue: 48, delay: 20 }); // buffer a little over the bandwidth-delay product
    if (!flows.every(f => f.s.done() && f.got.length === 6000 && f.got.every((x, i) => x === i))) return 'a flow did not deliver everything in order';
    const busy = marks.filter(m => m[1].every(g => g < 6000)); if (busy.length < 6) return 'too little time with both flows active to judge';
    const a = busy[2], b = busy[busy.length - 1], dt = b[0] - a[0], tput = a[1].map((x, i) => b[1][i] - x), util = (b[2] - a[2]) / dt;
    if (util < 0.85) return `bottleneck used ${(util * 100).toFixed(0)}% while both flows were sending`;
    const j = jain(tput); return j >= 0.95 ? true : `Jain fairness ${j.toFixed(3)} (throughputs ${tput})`;
  });
  check(3, 'a late starter catches up: the second flow, started after the first has grown, gets a fair share', () => {
    const sim = new N.Sim(), bn = new N.Bottleneck(sim, { rate: 1, queue: 24, delay: 30 }), back = new N.Channel(sim, { delay: 30 });
    const mk = (n) => { const items = Array.from({ length: n }, (_, i) => i), got = [], cc = new N.AIMD(); let s; const rcv = new N.Receiver(d => got.push(d), a => back.send(a, x => s.onAck(x))); s = new N.Sender(sim, items, { rto: 1000, cc }, p => bn.send(p, x => rcv.onPacket(x))); return { s, got }; };
    const f1 = mk(30000), f2 = mk(30000); f1.s.start(); sim.schedule(4000, () => f2.s.start());
    let g1, g2; sim.schedule(14000, () => { g1 = f1.got.length; g2 = f2.got.length; }); sim.run(34000);
    const t1 = f1.got.length - g1, t2 = f2.got.length - g2, j = jain([t1, t2]);
    return j >= 0.95 ? true : `from 14 s to 34 s the flows got ${t1} and ${t2} packets (Jain ${j.toFixed(3)})`;
  });
  check(3, 'randomised: three flows, a random bottleneck, fair and busy', () => {
    for (let t = 0; t < 3; t++) {
      const rate = [0.5, 1, 2][ri(0, 2)], delay = ri(10, 30), queue = Math.ceil(rate * 2 * delay) + ri(4, 12), { flows, marks } = share(3, Math.round(8000 * rate), { rate, queue, delay });
      if (!flows.every(f => f.s.done())) return `rate ${rate}, queue ${queue}: a flow did not finish`;
      const busy = marks.filter(m => m[1].every(g => g < flows[0].s.items.length)); if (busy.length < 6) continue;
      const a = busy[Math.floor(busy.length / 3)], b = busy[busy.length - 1], tput = a[1].map((x, i) => b[1][i] - x), util = (b[2] - a[2]) / ((b[0] - a[0]) * rate), j = jain(tput);
      if (util < 0.8 || j < 0.8) return `rate ${rate}, queue ${queue}: utilisation ${(util * 100).toFixed(0)}%, Jain ${j.toFixed(3)}`;
    }
    return true;
  });
}

// ---------------------------------------------------------------- part 4: scheduling
if (want(4)) {
  const drrOracle = (queues, quanta) => { const q = queues.map(x => x.slice()), c = quanta.map(() => 0), out = []; while (q.some(x => x.length)) for (let i = 0; i < q.length; i++) { if (!q[i].length) continue; c[i] += quanta[i]; while (q[i].length && c[i] >= q[i][0]) { const s = q[i].shift(); c[i] -= s; out.push([i, s]); } if (!q[i].length) c[i] = 0; } return out; };
  check(4, 'RED: the drop probability curve', () => {
    const p = { qmin: 5, qmax: 15, pmax: 0.1 }, cases = [[0, 0], [4.99, 0], [5, 0], [10, 0.05], [14, 0.09], [15, 1], [40, 1]];
    for (const [a, e] of cases) { const g = N.redProbability(a, p); if (Math.abs(g - e) > 1e-9) return `avg ${a}: expected ${e}, got ${g}`; } return true;
  });
  check(4, 'weighted round robin: packets per round from weights and mean sizes', () => {
    const g = N.wrrPackets([{ weight: 2, meanSize: 1000 }, { weight: 1, meanSize: 250 }, { weight: 1, meanSize: 1000 }]), e = [2, 4, 1];
    return g.every((x, i) => Math.abs(x - e[i]) < 1e-9) ? true : `got ${g}`;
  });
  check(4, 'deficit round robin: the lecture rule, exactly, on random queues', () => {
    for (let t = 0; t < 30; t++) {
      const k = ri(1, 5), queues = Array.from({ length: k }, () => Array.from({ length: ri(0, 30) }, () => ri(40, 1500))), quanta = Array.from({ length: k }, () => ri(100, 2000));
      const copy = structuredClone(queues), got = N.drr(queues, quanta), exp = drrOracle(copy, quanta);
      if (JSON.stringify(queues) !== JSON.stringify(copy)) return 'drr changed its input';
      if (JSON.stringify(got) !== JSON.stringify(exp)) { const i = got.findIndex((x, j) => JSON.stringify(x) !== JSON.stringify(exp[j])); return `differs at packet ${i}: got ${JSON.stringify(got[i])}, expected ${JSON.stringify(exp[i])}`; }
    }
    return true;
  });
  check(4, 'deficit round robin shares bytes in proportion to quanta, whatever the packet sizes', () => {
    const queues = [Array.from({ length: 4000 }, () => ri(40, 1500)), Array.from({ length: 4000 }, () => 1500), Array.from({ length: 4000 }, () => 64)], quanta = [1500, 3000, 1500];
    const out = N.drr(queues, quanta), bytes = [0, 0, 0]; let cut = null;
    for (const [i, s] of out) { bytes[i] += s; if (cut === null && bytes.some((b, j) => b >= queues[j].reduce((x, y) => x + y, 0) * 0.5)) cut = bytes.slice(); }
    const r1 = cut[1] / cut[0], r2 = cut[2] / cut[0];
    return Math.abs(r1 - 2) < 0.05 && Math.abs(r2 - 1) < 0.05 ? true : `byte ratios ${r1.toFixed(3)} and ${r2.toFixed(3)}; expected 2 and 1`;
  });
}

const by = {}; for (const r of results) (by[r.p] ||= []).push(r.ok);
for (const p of Object.keys(by)) console.log(`part ${p}: ${by[p].filter(Boolean).length} of ${by[p].length}`);
const ok = results.every(r => r.ok); console.log(ok ? 'all checks pass' : 'some checks fail'); process.exitCode = ok ? 0 : 1;
