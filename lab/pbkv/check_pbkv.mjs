// Checker for pbkv. Put it next to pbkv.mjs and run:
//   node check_pbkv.mjs 1          (or 2, 3, or all)
//   node check_pbkv.mjs all --seed 12345   (repeat a run exactly)
// Needs Node 18 or later. Read it after you pass, not before. The randomised checks draw new ping patterns, new
// failures and new partitions every run; the gate is ten passing runs in a row with new seeds.
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { createHmac, createCipheriv, generateKeyPairSync, randomBytes } from 'node:crypto';

const X = await import(pathToFileURL(resolve(process.env.PB_PATH || './pbkv.mjs')).href);
const args = process.argv.slice(2), part = args.find(a => /^(\d|all)$/.test(a)) || 'all';
const si = args.indexOf('--seed'), SEED = si >= 0 ? +args[si + 1] : (Date.now() % 2147483647);
console.log(`seed ${SEED}`);
const R = X.rng(SEED), ri = (a, b) => a + Math.floor(R() * (b - a + 1)), pick = a => a[ri(0, a.length - 1)];
const results = [];
function check(p, name, fn) {
  let ok = false, why = '';
  try { const r = fn(); ok = r === true; if (typeof r === 'string') why = r; } catch (e) { why = (e && e.stack) || String(e); }
  results.push({ p, ok }); console.log(`${ok ? 'pass' : 'FAIL'}  [${p}] ${name}${!ok && why ? '  -- ' + why.slice(0, 220) : ''}`);
}
const want = p => part === 'all' || part === String(p);
const D = X.DEAD_PINGS * X.PING_INTERVAL;
const fmt = v => `{${v.num}, ${v.primary || '-'}, ${v.backup || '-'}}`;

// ---------------------------------------------------------------- part 1: the view server, driven directly
function vsAlone() { const sim = new X.Sim(); const vs = new X.ViewServer('VS', { sim, send() {} }); return { sim, vs, ping: (s, n, t) => { sim.now = t; vs.onPing(s, n, t); return vs.view(); }, tick: t => { sim.now = t; vs.tick(t); return vs.view(); } }; }
if (want(1)) {
  check(1, 'the first server becomes primary; the backup waits for the primary’s acknowledgement', () => {
    const { ping, tick } = vsAlone();
    let v = ping('S1', 0, 0); if (v.num !== 1 || v.primary !== 'S1' || v.backup !== '') return `after S1's first ping expected {1, S1, -}, got ${fmt(v)}`;
    v = ping('S2', 0, 10); if (v.num !== 1) return `S2 joined before S1 acknowledged view 1, and the view moved to ${fmt(v)}`;
    v = ping('S1', 1, 100); if (v.num !== 2 || v.primary !== 'S1' || v.backup !== 'S2') return `after S1 acknowledged view 1, expected {2, S1, S2}, got ${fmt(v)}`;
    v = ping('S3', 0, 110); v = tick(120); if (v.num !== 2) return `a third server changed a full view: ${fmt(v)}`;
    return true;
  });
  check(1, 'a silent primary is replaced by the backup after DEAD_PINGS × PING_INTERVAL, not before', () => {
    const { ping, tick } = vsAlone(); ping('S1', 0, 0); ping('S2', 0, 0); ping('S1', 1, 50); ping('S3', 0, 60); ping('S1', 2, 100);
    let t = 100; for (; t <= 100 + D; t += 100) { ping('S2', 2, t); ping('S3', 2, t); const v = tick(t); if (v.num !== 2) return `the view moved at t=${t}, before S1 had been silent for ${D} ms: ${fmt(v)}`; }
    t += 100; ping('S2', 2, t); ping('S3', 2, t); const v = tick(t);
    return v.num === 3 && v.primary === 'S2' && v.backup === 'S3' ? true : `expected {3, S2, S3} once S1 was dead, got ${fmt(v)}`;
  });
  check(1, 'no new view until the current primary acknowledges', () => {
    const { ping, tick } = vsAlone(); ping('S1', 0, 0); ping('S2', 0, 0); ping('S1', 1, 50); // view 2 {S1, S2}, never acknowledged
    for (let t = 100; t <= 3000; t += 100) { ping('S2', 2, t); const v = tick(t); if (v.num !== 2) return `view moved to ${fmt(v)} although S1 never acknowledged view 2`; }
    return true;
  });
  check(1, 'a restarted primary (ping with viewnum 0) is replaced at once, and can return as backup', () => {
    const { ping, tick } = vsAlone(); ping('S1', 0, 0); ping('S2', 0, 0); ping('S1', 1, 50); ping('S1', 2, 100);
    let v = ping('S1', 0, 150); if (v.num !== 3 || v.primary !== 'S2') return `after S1 restarted expected S2 as primary in view 3, got ${fmt(v)}`;
    if (v.backup === 'S1') return 'the restarted S1 was made backup in the same move; it has lost its data and must be recruited afresh, as an idle server';
    v = ping('S2', 3, 200); v = ping('S1', 0, 210); v = tick(220);
    return v.num === 4 && v.primary === 'S2' && v.backup === 'S1' ? true : `expected S1 recruited as backup in view 4, got ${fmt(v)}`;
  });
  check(1, 'primary dead with no backup: the view stays, since nobody has the data', () => {
    const { ping, tick } = vsAlone(); ping('S1', 0, 0); ping('S1', 1, 100);
    for (let t = 200; t <= 100 + D; t += 100) tick(t);
    for (let t = 200 + D; t < 3000; t += 100) { ping('S2', 0, t); ping('S3', 0, t); tick(t); }
    const v = tick(3000); return v.num === 1 && v.primary === 'S1' ? true : `expected to stay in {1, S1, -}, got ${fmt(v)}`;
  });
  check(1, 'randomised: views follow the rules under random pings, silences and restarts', () => {
    let moves = 0;
    for (let trial = 0; trial < 300; trial++) {
      const { vs } = vsAlone(), S = ['S1', 'S2', 'S3', 'S4'].slice(0, ri(2, 4)), vn = {}, quiet = {};
      S.forEach(s => { vn[s] = 0; quiet[s] = 0; });
      let prev = vs.view(), acked = false, bad = null;
      const after = () => { const v = vs.view(); if (v.num === prev.num || bad) return;
        if (v.num !== prev.num + 1) bad = `view number jumped from ${prev.num} to ${v.num}`;
        else if (prev.num > 0 && !acked) bad = `moved from ${fmt(prev)} to ${fmt(v)} before ${prev.primary} acknowledged view ${prev.num}`;
        else if (prev.num > 0 && v.primary !== prev.primary && v.primary !== prev.backup) bad = `${v.primary} became primary in ${fmt(v)} but was neither primary nor backup in ${fmt(prev)}`;
        else if (v.primary !== '' && v.primary === v.backup) bad = `primary and backup are the same server: ${fmt(v)}`;
        prev = v; acked = false; moves++; };
      for (let t = 0; t < 6000 && !bad; t += 25) {
        for (const s of S) {
          if (R() < 0.004) vn[s] = 0; // restart: empty state
          if (quiet[s] > t) continue; if (R() < 0.004) { quiet[s] = t + ri(100, 1500); continue; }
          if (R() < 0.25) { const cur = vs.view(); if (s === cur.primary && vn[s] === cur.num && cur.num > 0) acked = true; vs.onPing(s, vn[s], t); after(); const v = vs.view(); if (v.primary === s || v.backup === s || vn[s] > 0 || R() < 0.5) vn[s] = v.num; }
        }
        if (t % 100 === 0) { vs.tick(t); after(); }
      }
      if (bad) return `trial ${trial}: ${bad}`;
    }
    return moves >= 600 ? true : `only ${moves} view changes in 300 trials; the view server should move whenever the rules allow`;
  });
}

// ---------------------------------------------------------------- part 2: the replicated service
function cluster({ n = 3, loss = 0, dup = 0, jitter = 5, start = n } = {}) {
  const sim = new X.Sim(), nodes = {}, cut = new Set(), hist = [], key = (a, b) => [a, b].sort().join('|');
  const ctl = { drop: () => false };
  const net = { sim, send(from, to, msg) {
    if (cut.has(key(from, to)) || ctl.drop(from, to, msg) || R() < loss) return;
    const go = () => sim.schedule(1 + R() * jitter, () => { const nd = nodes[to]; if (nd && nd.alive && !cut.has(key(from, to))) nd.onMessage(from, structuredClone(msg)); }); go(); if (R() < dup) go();
  } };
  nodes.VS = new X.ViewServer('VS', net); const tick = () => { nodes.VS.tick(sim.now); sim.schedule(X.PING_INTERVAL, tick); }; tick();
  const servers = Array.from({ length: n }, (_, i) => 'S' + (i + 1));
  servers.slice(0, start).forEach((s, i) => sim.schedule(i * 30, () => { nodes[s] = new X.PBServer(s, net); }));
  const crash = (s, downFor) => { if (!nodes[s]) return; nodes[s].alive = false; nodes[s] = null; sim.schedule(downFor, () => { nodes[s] = new X.PBServer(s, net); }); };
  const startServer = s => { nodes[s] = new X.PBServer(s, net); };
  const clients = [];
  const client = (id, ops) => { const c = new X.Client(id, net, (op, val, s, e) => hist.push({ client: id, op, val, start: s, end: e })); nodes[id] = c; clients.push({ id, c, total: ops.length }); c.run(ops); return c; };
  const isolate = (s, others) => others.forEach(o => cut.add(key(s, o)));
  const heal = () => cut.clear();
  const done = () => clients.every(({ id, total }) => hist.filter(h => h.client === id).length === total);
  return { sim, nodes, crash, startServer, client, isolate, heal, done, hist, servers, ctl };
}
// Appends carry unique tokens <client.i>. Single-copy consistency for an append-only value means: all replies for a
// key are prefixes of one sequence, each token appears once, an append's reply ends with its token, and real time
// is respected (an operation sees every append that finished before it started, and none that started after it ended).
function consistent(hist) {
  const byKey = {}; for (const h of hist) (byKey[h.op.key] ||= []).push(h);
  for (const [k, hs] of Object.entries(byKey)) {
    const vals = hs.map(h => h.val).sort((a, b) => a.length - b.length);
    for (let i = 1; i < vals.length; i++) if (!vals[i].startsWith(vals[i - 1])) return `key ${k}: replies ${JSON.stringify(vals[i - 1].slice(-40))} and ${JSON.stringify(vals[i].slice(-40))} are not one history (two copies diverged)`;
    const longest = vals[vals.length - 1] || '', toks = longest.match(/<[^>]+>/g) || [];
    if (new Set(toks).size !== toks.length) return `key ${k}: a token was applied twice (a retried request was not deduplicated)`;
    for (const h of hs) {
      if (h.op.type === 'APPEND' && !h.val.endsWith(h.op.val)) return `key ${k}: append ${h.op.val} replied ${JSON.stringify(h.val.slice(-40))}, which doesn't end with it`;
      for (const a of hs) if (a.op.type === 'APPEND') {
        if (a.end < h.start && !h.val.includes(a.op.val)) return `key ${k}: ${h.op.type} at t=${h.start} missed ${a.op.val}, which finished at t=${a.end} (an acknowledged write was lost)`;
        if (a.start > h.end && h.val.includes(a.op.val)) return `key ${k}: ${h.op.type} finished at t=${h.end} but saw ${a.op.val}, which started at t=${a.start}`;
      }
    }
  }
  return true;
}
const ops = (cid, n, keys = ['a', 'b']) => Array.from({ length: n }, (_, i) => R() < 0.7 ? { type: 'APPEND', key: pick(keys), val: `<${cid}.${i}>` } : { type: 'GET', key: pick(keys) });
if (want(2)) {
  check(2, 'one server: appends and reads behave like a single copy', () => {
    const c = cluster({ n: 1 }); c.client('C1', ops('C1', 30)); c.sim.run(20000, c.done);
    if (!c.done()) return 'the client did not finish 30 operations on a healthy one-server service'; return consistent(c.hist);
  });
  check(2, 'three servers: the backup holds everything the primary acknowledged', () => {
    const c = cluster({ n: 3 }); c.client('C1', ops('C1', 40)); c.client('C2', ops('C2', 40)); c.sim.run(40000, c.done);
    if (!c.done()) return 'the clients did not finish on a healthy service'; const v = c.nodes.VS.view();
    c.sim.run(c.sim.now + 500); const P = c.nodes[v.primary], B = c.nodes[v.backup];
    if (!B) return `no backup in the final view ${fmt(v)}`;
    if (JSON.stringify(P.data) !== JSON.stringify(B.data)) return `primary and backup data differ: ${JSON.stringify(P.data).slice(0, 80)} vs ${JSON.stringify(B.data).slice(0, 80)}`;
    return consistent(c.hist);
  });
  check(2, 'the primary crashes: the backup takes over and nothing acknowledged is lost', () => {
    const c = cluster({ n: 3 }); c.sim.run(1500); c.client('C1', ops('C1', 60)); c.client('C2', ops('C2', 60));
    c.sim.schedule(800, () => c.crash(c.nodes.VS.view().primary, 4000)); c.sim.run(60000, c.done);
    if (!c.done()) return 'the clients did not finish after the primary crashed (did the backup take over?)'; return consistent(c.hist);
  });
  check(2, 'a new backup gets the state: crash the backup, wait, then crash the primary', () => {
    const c = cluster({ n: 3 }); c.sim.run(1500); c.client('C1', ops('C1', 80));
    c.sim.schedule(300, () => c.crash(c.nodes.VS.view().backup, 600));
    c.sim.schedule(3000, () => c.crash(c.nodes.VS.view().primary, 600));
    c.sim.run(80000, c.done); if (!c.done()) return 'the client did not finish'; return consistent(c.hist);
  });
  check(2, 'lecture 19’s partition: a primary cut off from the view server must stop answering', () => {
    const c = cluster({ n: 3 }); c.sim.run(1500); const v0 = c.nodes.VS.view(); c.client('C1', ops('C1', 400)); c.client('C2', ops('C2', 400));
    c.sim.schedule(100, () => c.isolate(v0.primary, ['VS']));
    c.sim.schedule(3000, () => c.heal());
    c.sim.run(c.sim.now + 3500); c.sim.run(200000, c.done); if (!c.done()) return 'the clients did not finish once the partition healed';
    const r = consistent(c.hist); if (r !== true) return r;
    const v = c.nodes.VS.view(); return v.primary !== v0.primary ? true : `expected the view server to replace ${v0.primary}; final view ${fmt(v)}`;
  });
  check(2, 'a stale primary: cut off from everyone but its clients, it must not answer, and its forwards must be refused', () => {
    const c = cluster({ n: 3 }); c.sim.run(1500); const v0 = c.nodes.VS.view(), P = v0.primary, B = v0.backup;
    const c1 = c.client('C1', [{ type: 'APPEND', key: 'a', val: '<C1.0>' }]); c.sim.run(c.sim.now + 500);
    c.isolate(P, ['VS', B]); c.sim.run(c.sim.now + 1500); // the view server promotes B; C1 still believes P is primary
    const c2 = c.client('C2', [{ type: 'APPEND', key: 'a', val: '<C2.0>' }]); c.sim.run(c.sim.now + 3000, () => c.hist.length >= 2);
    if (c.hist.length < 2) return `the new primary did not serve C2 (view ${fmt(c.nodes.VS.view())})`;
    c1.total = 2; c.done = () => c.hist.filter(h => h.client === 'C1').length === 2; c1.run([{ type: 'GET', key: 'a' }]); c.sim.run(c.sim.now + 5000, () => c.hist.filter(h => h.client === 'C1').length === 2);
    let r = consistent(c.hist); if (r !== true) return r;
    // now let the old primary reach the backup again, but not the view server: its forwards must be refused
    c.heal(); c.isolate(P, ['VS']); const cc = c.client('C3', []); cc.view = { ...v0 }; c.sim.run(c.sim.now + 300);
    cc.total = 1; cc.run([{ type: 'APPEND', key: 'a', val: '<C3.0>' }]); c.sim.run(c.sim.now + 5000, () => c.hist.some(h => h.client === 'C3'));
    const v = c.nodes.VS.view(); c.crash(v.primary, 100000); c.sim.run(c.sim.now + 3000);
    const c4 = c.client('C4', [{ type: 'GET', key: 'a' }]); c.sim.run(c.sim.now + 5000, () => c.hist.some(h => h.client === 'C4'));
    return consistent(c.hist);
  });
  check(2, 'state transfer must finish before the primary acknowledges the view', () => {
    const c = cluster({ n: 3 }); c.sim.run(1500); const v0 = c.nodes.VS.view();
    c.client('C1', ops('C1', 30, ['a'])); c.sim.run(c.sim.now + 3000);
    if (c.hist.length < 30) return 'the healthy service did not finish 30 operations before the failures began';
    const third = c.servers.find(s => s !== v0.primary && s !== v0.backup);
    c.ctl.drop = (f, t, m) => m.type === 'XFER' && t === third;        // the new backup never gets the state
    c.crash(v0.backup, 100000); c.sim.run(c.sim.now + 1500);             // the view server recruits the third server
    c.crash(v0.primary, 100000); c.sim.run(c.sim.now + 1500);            // and now the primary dies too
    c.client('C2', [{ type: 'GET', key: 'a' }]); c.sim.run(c.sim.now + 5000);
    return consistent(c.hist);
  });
  check(2, 'a restarted server named primary by a view server that hasn’t heard it restart must refuse the role', () => {
    const c = cluster({ n: 3 }); c.sim.run(1500); const v0 = c.nodes.VS.view(), P = v0.primary, B = v0.backup;
    c.client('C1', ops('C1', 30, ['a'])); c.sim.run(c.sim.now + 3000);
    if (c.hist.length < 30) return 'the healthy service did not finish 30 operations before the failures began';
    let blockFrom = Infinity; c.ctl.drop = (f, t, m) => f === B && t === 'VS' && c.sim.now >= blockFrom && c.sim.now < blockFrom + 500;
    c.crash(P, 100000); blockFrom = c.sim.now + 300; c.sim.schedule(300, () => c.crash(B, 10));
    c.sim.run(c.sim.now + 2500);
    c.client('C2', [{ type: 'GET', key: 'a' }]); c.sim.run(c.sim.now + 5000);
    return consistent(c.hist);
  });
  check(2, 'retries across a failover: a reply lost, then two crashes, and the retry is still applied once', () => {
    const c = cluster({ n: 3 }); c.sim.run(1500); const v0 = c.nodes.VS.view();
    let hide = true; c.ctl.drop = (f, t, m) => hide && t === 'C1' && m.type === 'REPLY';
    c.client('C1', [{ type: 'APPEND', key: 'a', val: '<C1.0>' }, { type: 'GET', key: 'a' }]); c.sim.run(c.sim.now + 300);
    c.crash(v0.backup, 600); c.sim.run(c.sim.now + 2500);   // the third server becomes backup, by state transfer
    c.crash(v0.primary, 100000); c.sim.run(c.sim.now + 1500); hide = false;
    c.sim.run(c.sim.now + 10000, c.done); if (!c.done()) return 'the client did not finish';
    return consistent(c.hist);
  });
  check(2, 'a lossy network: the backup ends with exactly the primary’s data', () => {
    const c = cluster({ n: 3, loss: 0.2, dup: 0.1, jitter: 20 }); c.client('C1', ops('C1', 40, ['a', 'b'])); c.client('C2', ops('C2', 40, ['a', 'b']));
    c.sim.run(300000, c.done); if (!c.done()) return 'the clients did not finish';
    const settled = () => { const v = c.nodes.VS.view(), P = c.nodes[v.primary]; return v.backup !== '' && c.nodes[v.backup] && P && P.viewnum() === v.num; };
    c.sim.run(c.sim.now + 30000, settled); c.sim.run(c.sim.now + 500);
    const v = c.nodes.VS.view(), P = c.nodes[v.primary], B = c.nodes[v.backup]; if (!B || !P) return `no settled primary and backup at the end: ${fmt(v)}`;
    if (JSON.stringify(P.data) !== JSON.stringify(B.data)) return 'primary and backup data differ: a resent forward was applied twice, or one was lost';
    return consistent(c.hist);
  });
  check(2, 'loss and duplication: retries are applied once', () => {
    const c = cluster({ n: 3, loss: 0.15, dup: 0.15, jitter: 20 }); c.client('C1', ops('C1', 40, ['a'])); c.client('C2', ops('C2', 40, ['a']));
    c.sim.run(200000, c.done); if (!c.done()) return 'the clients did not finish on a lossy network'; return consistent(c.hist);
  });
  check(2, 'randomised: crashes, restarts and partitions of one server at a time, on a lossy network', () => {
    for (let trial = 0; trial < 6; trial++) {
      const c = cluster({ n: 3, loss: 0.05, dup: 0.05, jitter: 15 }); c.sim.run(1500);
      for (let k = 1; k <= 3; k++) c.client('C' + k, ops('C' + k, 40, ['a', 'b', 'c']));
      let t = 0; for (let f = 0; f < 8; f++) {
        t += ri(1500, 3500); const at = t;
        c.sim.schedule(at, () => { const s = pick(c.servers); if (R() < 0.6) c.crash(s, ri(300, 1500)); else { c.isolate(s, ['VS', ...c.servers.filter(x => x !== s)].filter(() => R() < 0.7)); c.sim.schedule(ri(300, 1500), () => c.heal()); } });
      }
      c.sim.run(400000, c.done);
      const r = consistent(c.hist); if (r !== true) return `trial ${trial}: ${r}`;
      if (!c.done()) return `trial ${trial}: the clients did not finish after the faults ended (final view ${fmt(c.nodes.VS.view())})`;
    }
    return true;
  });
}

// ---------------------------------------------------------------- part 3: secure channel and signed log
const kp = () => ({ enc: randomBytes(32), mac: randomBytes(32) });
function expected(keys, seq, msg) { const iv = Buffer.alloc(16); iv.writeBigUInt64BE(BigInt(seq), 8); const c = createCipheriv('aes-256-ctr', keys.enc, iv).update(msg, 'utf8', 'hex'); return { seq, c, h: createHmac('sha256', keys.mac).update(`${seq}|${c}`).digest('hex') }; }
const throwsLike = (fn, re) => { try { fn(); return false; } catch (e) { return re.test(e.message); } };
if (want(3)) {
  check(3, 'seal: exactly the specified bytes, and open gives the message back', () => {
    const k = kp(), s = X.makeSender(k), r = X.makeReceiver(k);
    for (let i = 0; i < 20; i++) { const m = 'move ' + i + ' ' + 'x'.repeat(ri(0, 40)), p = s.seal(m), e = expected(k, i, m);
      if (p.seq !== e.seq || p.c !== e.c || p.h !== e.h) return `packet ${i} differs from the specification`; if (r.open(p) !== m) return `open returned the wrong message for packet ${i}`; }
    return true;
  });
  check(3, 'open rejects tampering, replays, drops and reflections', () => {
    const ab = kp(), ba = kp(), A = X.makeSender(ab), Brecv = X.makeReceiver(ab), Arecv = X.makeReceiver(ba);
    const p0 = A.seal('pay 10'), p1 = A.seal('pay 20'), p2 = A.seal('pay 30');
    if (Brecv.open(p0) !== 'pay 10') return 'a good packet was refused';
    const bad = { ...p1, c: (p1.c[0] === '0' ? '1' : '0') + p1.c.slice(1) };
    if (!throwsLike(() => Brecv.open(bad), /^bad mac/)) return 'a packet with altered ciphertext was accepted (or not refused with "bad mac")';
    if (!throwsLike(() => Brecv.open({ ...p1, h: '0'.repeat(64) }), /^bad mac/)) return 'a packet with a forged MAC was accepted';
    if (!throwsLike(() => Brecv.open({ ...p1, seq: 7 }), /^bad mac/)) return 'changing seq should break the MAC';
    if (!throwsLike(() => Brecv.open(p0), /^bad seq/)) return 'a replayed packet was accepted (or not refused with "bad seq")';
    if (!throwsLike(() => Brecv.open(p2), /^bad seq/)) return 'packet 2 was accepted although packet 1 never arrived';
    if (Brecv.open(p1) !== 'pay 20' || Brecv.open(p2) !== 'pay 30') return 'the stream did not continue after refusing bad packets';
    if (!throwsLike(() => Arecv.open(p0), /^bad mac/)) return 'a packet reflected back to its sender was accepted: each direction needs its own keys';
    return true;
  });
  check(3, 'Diffie-Hellman: the lecture’s arithmetic, and both sides agree', () => {
    const p = 23n, g = 5n, A = X.dh(p, g, 6n, 19n), B = X.dh(p, g, 15n, 8n);
    if (A.pub !== 8n || B.pub !== 19n || A.key !== 2n || B.key !== 2n) return `with p=23, g=5, a=6, b=15 expected publics 8 and 19 and key 2; got ${A.pub}, ${B.pub}, ${A.key}, ${B.key}`;
    const P = 2n ** 127n - 1n; for (let i = 0; i < 20; i++) { const a = BigInt(ri(2, 1e9)) * 1000003n, b = BigInt(ri(2, 1e9)) * 999983n; const x = X.dh(P, 3n, a, 0n).pub, y = X.dh(P, 3n, b, 0n).pub; if (X.dh(P, 3n, a, y).key !== X.dh(P, 3n, b, x).key) return 'the two sides computed different keys'; }
    return true;
  });
  const people = ['karen', 'mark', 'pete', 'katrina'], ks = {}, sk = {}; for (const n of people) { const { publicKey, privateKey } = generateKeyPairSync('ed25519'); ks[n] = publicKey; sk[n] = privateKey; }
  check(3, 'the signed log: transfers chain, and forgeries and double spends are refused', () => {
    const G = { c1: 'karen', c2: 'katrina' }, log = [], h = () => log.length ? X.entryHash(log[log.length - 1]) : '';
    if (!X.appendIfValid(log, X.signTransfer(sk.karen, 'c1', 'karen', 'mark', h()), ks, G)) return 'a valid first transfer was refused';
    if (X.appendIfValid(log, X.signTransfer(sk.karen, 'c1', 'karen', 'pete', h()), ks, G)) return 'karen spent c1 twice';
    if (X.appendIfValid(log, X.signTransfer(sk.karen, 'c1', 'mark', 'karen', h()), ks, G)) return 'karen signed a transfer of mark’s coin and it was accepted';
    if (X.appendIfValid(log, X.signTransfer(sk.mark, 'c1', 'mark', 'pete', ''), ks, G)) return 'an entry with the wrong prev hash was accepted';
    if (X.appendIfValid(log, X.signTransfer(sk.mark, 'c1', 'mark', 'eve', h()), ks, G)) return 'a transfer to an unknown name was accepted';
    if (!X.appendIfValid(log, X.signTransfer(sk.mark, 'c1', 'mark', 'pete', h()), ks, G)) return 'mark could not pass c1 on';
    const e = X.signTransfer(sk.katrina, 'c2', 'katrina', 'pete', h()); e.to = 'katrina';
    if (X.appendIfValid(log, e, ks, G)) return 'an entry altered after signing was accepted';
    if (log.length !== 2) return `the log should hold 2 entries, holds ${log.length}`;
    if (!X.verifyChain(log, ks, G)) return 'verifyChain rejected a valid log';
    const t = structuredClone(log); t[0] = { ...t[0], to: 'pete' }; if (X.verifyChain(t, ks, G)) return 'verifyChain accepted a log whose first entry was rewritten';
    return true;
  });
  check(3, 'randomised: a log built from random honest and dishonest transfers verifies, and every tampering is caught', () => {
    for (let trial = 0; trial < 20; trial++) {
      const coins = ['c1', 'c2', 'c3'], G = Object.fromEntries(coins.map(c => [c, pick(people)])), own = { ...G }, log = [];
      for (let i = 0; i < 25; i++) {
        const c = pick(coins), honest = R() < 0.7, from = honest ? own[c] : pick(people), to = pick(people), signer = R() < 0.9 ? from : pick(people);
        const prev = log.length ? X.entryHash(log[log.length - 1]) : '', e = X.signTransfer(sk[signer], c, from, to, prev);
        const should = from === own[c] && signer === from, got = X.appendIfValid(log, e, ks, G);
        if (got !== should) return `trial ${trial}: ${from} giving ${c} to ${to} (signed by ${signer}, owner ${own[c]}) was ${got ? 'accepted' : 'refused'}`;
        if (got) own[c] = to;
      }
      if (!X.verifyChain(log, ks, G)) return `trial ${trial}: verifyChain refused the log you built`;
      if (log.length > 1) { const t = structuredClone(log), i = ri(0, t.length - 2); t.splice(i, 1); if (X.verifyChain(t, ks, G)) return `trial ${trial}: deleting entry ${i} went unnoticed`; }
    }
    return true;
  });
}

const parts = [...new Set(results.map(r => r.p))];
for (const p of parts) { const rs = results.filter(r => r.p === p); console.log(`part ${p}: ${rs.filter(r => r.ok).length} of ${rs.length}`); }
console.log(results.every(r => r.ok) ? 'all checks pass' : 'some checks fail');
