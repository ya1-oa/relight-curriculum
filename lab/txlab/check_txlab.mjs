// Checker for txlab. Put it next to txlab.mjs and run:
//   node check_txlab.mjs 1          (or 2, 3, or all)
//   node check_txlab.mjs all --seed 12345   (repeat a run exactly)
// Needs Node 18 or later. Read it after you pass, not before. The randomised checks draw new histories, new
// schedules, and new patterns of loss and crashes every run; the gate is ten passing runs in a row with new seeds.
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

const X = await import(pathToFileURL(resolve(process.env.TX_PATH || './txlab.mjs')).href);
const args = process.argv.slice(2), part = args.find(a => /^(\d|all)$/.test(a)) || 'all';
const si = args.indexOf('--seed'), SEED = si >= 0 ? +args[si + 1] : (Date.now() % 2147483647);
console.log(`seed ${SEED}`);
const R = X.rng(SEED), ri = (a, b) => a + Math.floor(R() * (b - a + 1)), pick = a => a[ri(0, a.length - 1)];
const results = [];
function check(p, name, fn) {
  let ok = false, why = '';
  try { const r = fn(); ok = r === true; if (typeof r === 'string') why = r; } catch (e) { why = (e && e.message) || String(e); }
  results.push({ p, ok }); console.log(`${ok ? 'pass' : 'FAIL'}  [${p}] ${name}${!ok && why ? '  -- ' + why.slice(0, 180) : ''}`);
}
const want = p => part === 'all' || part === String(p);

// ---------------------------------------------------------------- part 1: write-ahead log
// A random history of transactions on variables a..e, with the cache flushed at random moments; then a crash.
function history() {
  const vars = ['a', 'b', 'c', 'd', 'e'], log = [], mem = {}, disk = {}, committed = {}, live = new Map(); let next = 1;
  const val = v => (v in mem ? mem[v] : 0);
  for (let step = 0; step < ri(5, 60); step++) {
    const x = R();
    if (x < 0.2 || live.size === 0) { live.set('T' + next, []); next++; continue; }
    const t = pick([...live.keys()]);
    if (x < 0.65) { const v = pick(vars), nv = ri(1, 999); if ([...live].some(([u, ws]) => u !== t && ws.includes(v))) continue; log.push({ type: 'update', tid: t, v, old: val(v), new: nv }); mem[v] = nv; live.get(t).push(v); }
    else if (x < 0.8) { log.push({ type: 'commit', tid: t }); for (const r of log) if (r.tid === t && r.type === 'update') committed[r.v] = r.new; live.delete(t); }
    else if (x < 0.88) { for (let i = log.length - 1; i >= 0; i--) { const r = log[i]; if (r.tid === t && r.type === 'update') mem[r.v] = r.old; } log.push({ type: 'abort', tid: t }); for (const v of vars) if (v in mem) disk[v] = mem[v]; live.delete(t); }
    else { for (const v of vars) if (v in mem && R() < 0.7) disk[v] = mem[v]; } // some cache entries flushed
  }
  const truth = {}; for (const v of vars) truth[v] = committed[v] ?? 0;
  return { log, disk, truth, vars, live, mem: { ...mem } };
}
if (want(1)) {
  check(1, 'reading from the log: committed values, your own writes, nothing uncommitted (lecture 16)', () => {
    const log = [{ type: 'update', tid: 'T1', v: 'A', old: 0, new: 100 }, { type: 'update', tid: 'T1', v: 'B', old: 0, new: 50 }, { type: 'commit', tid: 'T1' }, { type: 'update', tid: 'T2', v: 'A', old: 100, new: 80 }, { type: 'update', tid: 'T2', v: 'B', old: 50, new: 70 }, { type: 'commit', tid: 'T2' }, { type: 'update', tid: 'T3', v: 'A', old: 80, new: 110 }];
    const r = [X.readFromLog(log, 'A'), X.readFromLog(log, 'B'), X.readFromLog(log, 'A', 'T3'), X.readFromLog(log, 'C')];
    return r.join() === '80,70,110,0' ? true : `got ${r}`;
  });
  check(1, 'reading from the log: random histories', () => {
    for (let t = 0; t < 40; t++) { const h = history(); for (const v of h.vars) { const g = X.readFromLog(h.log, v); if (g !== h.truth[v]) return `variable ${v}: read ${g}, last committed value ${h.truth[v]}`; } }
    return true;
  });
  check(1, 'recovery: undo the uncommitted, redo the committed, whatever was flushed', () => {
    for (let t = 0; t < 60; t++) {
      const h = history(), before = JSON.stringify(h.disk), out = X.recover(h.log, h.disk);
      if (JSON.stringify(h.disk) !== before) return 'recover changed its input';
      for (const v of h.vars) if ((out[v] ?? 0) !== h.truth[v]) return `variable ${v}: recovered ${out[v]}, committed value ${h.truth[v]}`;
    }
    return true;
  });
  check(1, 'recovery: the lecture 16 case of a flushed uncommitted write', () => {
    const log = [{ type: 'update', tid: 'T1', v: 'A', old: 0, new: 100 }, { type: 'commit', tid: 'T1' }, { type: 'update', tid: 'T3', v: 'A', old: 100, new: 110 }];
    const out = X.recover(log, { A: 110 }); return out.A === 100 ? true : `A = ${out.A}; T3 never committed`;
  });
  check(1, 'truncation keeps exactly what recovery still needs', () => {
    for (let t = 0; t < 60; t++) {
      const h = history(), tr = X.truncate(h.log);
      const firstLive = h.log.findIndex(r => h.live.has(r.tid));
      const exp = firstLive < 0 ? [] : h.log.slice(firstLive);
      if (JSON.stringify(tr) !== JSON.stringify(exp)) return `kept ${tr.length} records, expected ${exp.length}`;
      // after a full flush, recovering from the truncated log gives the right answer
      const out = X.recover(tr, { ...h.mem }); // every dirty cache entry flushed for (const v of h.vars) if ((out[v] ?? 0) !== h.truth[v]) return `after truncating, ${v} recovers to ${out[v]}, should be ${h.truth[v]}`;
    }
    return true;
  });
}

// ---------------------------------------------------------------- part 2: isolation
function randSchedule(nt, steps) { const s = []; for (let i = 0; i < steps; i++) s.push({ t: 'T' + ri(1, nt), op: R() < 0.5 ? 'r' : 'w', x: pick(['x', 'y', 'z']) }); return s; }
const conflictsOk = (sched, order) => { const pos = Object.fromEntries(order.map((t, i) => [t, i])); for (let i = 0; i < sched.length; i++) for (let j = i + 1; j < sched.length; j++) { const a = sched[i], b = sched[j]; if (a.t !== b.t && a.x === b.x && (a.op === 'w' || b.op === 'w') && pos[a.t] > pos[b.t]) return false; } return true; };
const perms = a => a.length <= 1 ? [a] : a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map(p => [x, ...p]));
if (want(2)) {
  check(2, 'the lecture 17 schedule: edges and the cycle', () => {
    const s = [{ t: 'T2', op: 'w', x: 'x' }, { t: 'T1', op: 'r', x: 'x' }, { t: 'T2', op: 'w', x: 'y' }, { t: 'T1', op: 'r', x: 'y' }, { t: 'T1', op: 'w', x: 'y' }];
    const g = X.conflictGraph(s); if (!(g instanceof Set) || g.size !== 1 || !g.has('T2->T1')) return `edges ${[...(g || [])]}`;
    const o = X.serialOrder(s); if (!o || o.join() !== 'T2,T1') return `order ${o}`;
    const c = [{ t: 'T1', op: 'r', x: 'x' }, { t: 'T2', op: 'w', x: 'x' }, { t: 'T2', op: 'w', x: 'y' }, { t: 'T1', op: 'r', x: 'y' }];
    return X.serialOrder(c) === null && X.conflictGraph(c).size === 2 ? true : 'T1→T2 on x and T2→T1 on y is a cycle';
  });
  check(2, 'randomised: conflict serializable exactly when some serial order matches', () => {
    for (let t = 0; t < 200; t++) {
      const s = randSchedule(ri(2, 4), ri(2, 12)), ts = [...new Set(s.map(x => x.t))], any = perms(ts).some(p => conflictsOk(s, p)), o = X.serialOrder(s);
      if (any && (!o || o.length !== ts.length || !conflictsOk(s, o))) return `serializable schedule, but serialOrder gave ${o}`;
      if (!any && o !== null) return `no serial order matches, but serialOrder gave ${o}`;
    }
    return true;
  });
  check(2, 'two-phase locking: the rules, and every 2PL history is conflict serializable', () => {
    const bad = [
      [{ t: 'T1', op: 'r', x: 'x' }],
      [{ t: 'T1', op: 'lock', x: 'x' }, { t: 'T1', op: 'unlock', x: 'x' }, { t: 'T1', op: 'lock', x: 'y' }],
      [{ t: 'T1', op: 'lock', x: 'x' }, { t: 'T2', op: 'lock', x: 'x' }],
      [{ t: 'T1', op: 'lock', x: 'x' }, { t: 'T2', op: 'unlock', x: 'x' }],
    ];
    for (const h of bad) if (X.follows2PL(h) !== false) return `should break 2PL: ${JSON.stringify(h)}`;
    const good = [{ t: 'T1', op: 'lock', x: 'x' }, { t: 'T1', op: 'lock', x: 'y' }, { t: 'T1', op: 'r', x: 'x' }, { t: 'T1', op: 'unlock', x: 'x' }, { t: 'T2', op: 'lock', x: 'x' }, { t: 'T2', op: 'w', x: 'x' }, { t: 'T1', op: 'w', x: 'y' }, { t: 'T1', op: 'unlock', x: 'y' }, { t: 'T2', op: 'unlock', x: 'x' }];
    if (X.follows2PL(good) !== true) return 'a valid 2PL history was rejected';
    let n2pl = 0;
    for (let t = 0; t < 3000 && n2pl < 60; t++) { // random histories; keep those your checker accepts
      const h = []; const nt = ri(2, 3); const plan = Array.from({ length: nt }, (_, i) => ({ t: 'T' + (i + 1), ops: Array.from({ length: ri(1, 3) }, () => ({ op: R() < 0.5 ? 'r' : 'w', x: pick(['x', 'y']) })) }));
      for (const p of plan) p.stage = 0;
      for (let k = 0; k < 40; k++) { const p = pick(plan); const xs = [...new Set(p.ops.map(o => o.x))]; if (p.stage < xs.length) { h.push({ t: p.t, op: 'lock', x: xs[p.stage] }); p.stage++; } else if (p.ops.length) { const o = p.ops.shift(); h.push({ t: p.t, ...o }); } else if (p.stage < xs.length + 2 && R() < 0.5) { const held = h.filter(s => s.t === p.t && s.op === 'lock').map(s => s.x).filter(x => !h.some(s => s.t === p.t && s.op === 'unlock' && s.x === x)); if (held.length) h.push({ t: p.t, op: 'unlock', x: held[0] }); } }
      if (!X.follows2PL(h)) continue; n2pl++;
      const rw = h.filter(s => s.op === 'r' || s.op === 'w'); if (rw.length && X.serialOrder(rw) === null) return `accepted a history that isn't conflict serializable: ${JSON.stringify(h)}`;
    }
    return n2pl > 0 ? true : 'no random history was accepted';
  });
}

// ---------------------------------------------------------------- part 3: two-phase commit
function cluster({ nw, loss = 0, dup = 0, jitter = 20, votes = () => true }) {
  const sim = new X.Sim(), logs = {}, nodes = {}, voted = {}, sent = [], ids = ['C', ...Array.from({ length: nw }, (_, i) => 'W' + (i + 1))], problems = [];
  const net = {
    sim, send(from, to, msg) {
      const m = structuredClone(msg); sent.push([sim.now, from, to, m.type, m.tx]);
      if (from === 'C' && (m.type === 'COMMIT' || m.type === 'ABORT')) { const d = logs.C.filter(r => r.type === 'decision' && r.tx === m.tx); if (!d.length) { if (m.type === 'COMMIT') problems.push(`coordinator sent COMMIT for ${m.tx} before logging a decision`); } else if (d[d.length - 1].commit !== (m.type === 'COMMIT')) problems.push(`coordinator sent ${m.type} for ${m.tx} against its logged decision`); }
      if (from !== 'C' && m.type === 'VOTE' && m.yes && !logs[from].some(r => r.type === 'prepared' && r.tx === m.tx)) problems.push(`${from} voted yes on ${m.tx} before logging prepared`);
      if (R() < loss) return; const go = () => sim.schedule(10 + R() * jitter, () => { const n = nodes[to]; if (n && n.alive) n.onMessage(from, structuredClone(m)); }); go(); if (R() < dup) go();
    },
  };
  const make = (id, recovering) => {
    logs[id] ||= [];
    const n = id === 'C' ? new X.Coordinator('C', net, logs.C, ids.slice(1)) : new X.Worker(id, net, logs[id], 'C', tx => { const k = id + ':' + tx; if (!(k in voted)) voted[k] = votes(id, tx); return voted[k]; });
    nodes[id] = n; if (recovering) n.recover(); return n;
  };
  ids.forEach(id => make(id, false));
  const crash = (id, down) => { nodes[id].alive = false; sim.schedule(down, () => make(id, true)); };
  const verdict = txs => {
    if (problems.length) return problems[0];
    for (const tx of txs) {
      const d = nodes.C.decision(tx), dec = d === undefined ? false : d, st = ids.slice(1).map(w => nodes[w].state(tx));
      if (st.some(s => s === 'prepared')) return `${tx} is still prepared at a worker (states ${st}): a prepared worker must learn the outcome`;
      // A worker that never voted (state undefined) may stay that way only if the transaction aborted.
      const fin = st.filter(s => s !== undefined);
      if (fin.some(s => s !== fin[0])) return `${tx} committed at some workers and aborted at others: ${st}`;
      if (dec && st.some(s => s !== 'committed')) return `${tx}: coordinator decided commit, workers ${st}`;
      if (!dec && fin.includes('committed')) return `${tx}: workers committed, coordinator decided ${d}`;
      if (dec && ids.slice(1).some(w => voted[w + ':' + tx] !== true)) return `${tx} committed though not every worker voted yes`;
      if (d !== undefined && !logs.C.some(r => r.type === 'end' && r.tx === tx)) return `${tx} was decided but the coordinator never logged an end (did every worker's ACK reach a coordinator that remembered the transaction?)`;
    }
    return true;
  };
  return { sim, nodes, crash, verdict, logs, voted, sent };
}
if (want(3)) {
  check(3, 'all yes: everyone commits, and the coordinator logs an end', () => {
    const c = cluster({ nw: 3 }); c.nodes.C.begin('t1'); c.sim.run(20000);
    const v = c.verdict(['t1']); if (v !== true) return v;
    return c.nodes.C.decision('t1') === true && c.logs.C.some(r => r.type === 'end' && r.tx === 't1') ? true : 'expected a commit decision and an end record';
  });
  check(3, 'one no: everyone aborts', () => {
    for (const no of ['W1', 'W3']) {
      const c = cluster({ nw: 3, jitter: 0, votes: w => w !== no }); c.nodes.C.begin('t1'); c.sim.run(20000); const v = c.verdict(['t1']); if (v !== true) return v;
      if (c.nodes.C.decision('t1') !== false) return `should abort when ${no} votes no`;
    }
    return true;
  });
  check(3, 'a worker that never answers: the coordinator times out and aborts', () => {
    const c = cluster({ nw: 2 }); c.nodes.W2.alive = false; c.nodes.C.begin('t1'); c.sim.run(X.VOTE_TIMEOUT + 500);
    if (c.nodes.C.decision('t1') !== false) return 'expected an abort after the vote timeout';
    c.nodes.W2.alive = true; c.sim.run(30000); return c.verdict(['t1']);
  });
  check(3, 'a prepared worker crashes, recovers still prepared, and learns the outcome', () => {
    const c = cluster({ nw: 2 }); c.nodes.C.begin('t1');
    c.sim.schedule(15, () => {}); let crashed = false;
    const tick = () => { if (!crashed && c.nodes.W1.state('t1') === 'prepared') { crashed = true; c.crash('W1', 3000); } else if (!crashed) c.sim.schedule(1, tick); }; tick();
    c.sim.run(40000); if (!crashed) return 'W1 never prepared'; return c.verdict(['t1']);
  });
  check(3, 'the coordinator crashes right after its commit point; on recovery it finishes the job', () => {
    const c = cluster({ nw: 3 }); c.nodes.C.begin('t1'); let crashed = false;
    const tick = () => { if (!crashed && c.nodes.C.decision('t1') !== undefined) { crashed = true; c.crash('C', 5000); } else if (!crashed) c.sim.schedule(1, tick); }; tick();
    c.sim.run(60000); if (!crashed) return 'never decided'; const v = c.verdict(['t1']); if (v !== true) return v;
    return c.nodes.C.decision('t1') === true ? true : 'the logged decision was lost';
  });
  check(3, 'a prepared worker that recovers while the coordinator is down keeps asking for the outcome', () => {
    const c = cluster({ nw: 2, jitter: 0 }); c.nodes.C.begin('t1'); let at = null;
    const tick = () => { if (at === null && c.nodes.C.decision('t1') !== undefined && c.nodes.W1.state('t1') === 'prepared') { at = c.sim.now; c.crash('C', 4000); c.crash('W1', 300); } else if (at === null) c.sim.schedule(1, tick); }; tick();
    c.sim.run(60000); if (at === null) return 'could not catch W1 prepared after the decision; try another seed';
    const asks = c.sent.filter(([t, f, , type]) => f === 'W1' && type === 'STATUS' && t > at + 300 && t < at + 4000).length;
    if (asks < 3) return `W1 sent ${asks} STATUS messages while the coordinator was down (expected one every ${X.STATUS_EVERY} ms)`;
    return c.verdict(['t1']);
  });
  check(3, 'the coordinator crashes before deciding: the transaction aborts everywhere', () => {
    const c = cluster({ nw: 3, jitter: 0 }); c.nodes.C.begin('t1'); c.sim.schedule(12, () => c.crash('C', 4000)); c.sim.run(60000);
    const v = c.verdict(['t1']); if (v !== true) return v;
    if (!Object.keys(c.voted).length) return 'no worker ever received PREPARE';
    return c.nodes.C.decision('t1') !== true ? true : 'committed without a logged decision';
  });
  check(3, 'randomised: lossy network, duplicates, crashes of any node, many transactions', () => {
    let commits = 0;
    for (let round = 0; round < 10; round++) {
      const nw = ri(2, 4), c = cluster({ nw, loss: R() * 0.3, dup: R() * 0.1, jitter: ri(0, 200), votes: () => R() < 0.85 }), txs = [];
      for (let k = 0; k < ri(3, 8); k++) { const tx = `r${round}t${k}`; txs.push(tx); c.sim.schedule(ri(0, 3000), () => { if (c.nodes.C.alive) c.nodes.C.begin(tx); else txs.splice(txs.indexOf(tx), 1); }); }
      for (let k = 0; k < ri(0, 4); k++) c.sim.schedule(ri(0, 6000), () => { const id = pick(['C', ...Array.from({ length: nw }, (_, i) => 'W' + (i + 1))]); if (c.nodes[id].alive) c.crash(id, ri(100, 5000)); });
      c.sim.run(200000); const v = c.verdict(txs); if (v !== true) return `round ${round}: ${v}`;
      commits += txs.filter(tx => c.nodes.C.decision(tx) === true).length;
    }
    return commits > 0 ? true : 'nothing committed in ten rounds';
  });
}

const by = {}; for (const r of results) (by[r.p] ||= []).push(r.ok);
for (const p of Object.keys(by)) console.log(`part ${p}: ${by[p].filter(Boolean).length} of ${by[p].length}`);
const ok = results.every(r => r.ok); console.log(ok ? 'all checks pass' : 'some checks fail'); process.exitCode = ok ? 0 : 1;
