// Checker for buildlab. Put it next to buildlab.mjs and run:
//   node check_buildlab.mjs 1          (or 2, 3, or all)
//   node check_buildlab.mjs all --seed 12345   (repeat a run exactly)
// Needs Node 18 or later. Buildings, loading and crashes are new every run.
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

const X = await import(pathToFileURL(resolve(process.env.BL_PATH || './buildlab.mjs')).href);
const args = process.argv.slice(2), part = args.find(a => /^(\d|all)$/.test(a)) || 'all';
const si = args.indexOf('--seed'), SEED = si >= 0 ? +args[si + 1] : (Date.now() % 2147483647);
console.log(`seed ${SEED}`);
let sd = SEED >>> 0; const R = () => { sd = sd + 0x6D2B79F5 | 0; let t = Math.imul(sd ^ sd >>> 15, 1 | sd); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const ri = (a, b) => a + Math.floor(R() * (b - a + 1)), pick = a => a[ri(0, a.length - 1)], J = JSON.stringify;
const results = [];
function check(p, name, fn) {
  let ok = false, why = '';
  try { const r = fn(); ok = r === true; if (typeof r === 'string') why = r; } catch (e) { why = (e && e.message) || String(e); }
  results.push({ p, ok }); console.log(`${ok ? 'pass' : 'FAIL'}  [${p}] ${name}${!ok && why ? '  -- ' + why.slice(0, 240) : ''}`);
}
const want = p => part === 'all' || part === String(p);
class Crash extends Error {}

const k3 = (x, y, z) => `${x},${y},${z}`, area = (x, z) => Math.floor(x / 16) + ',' + Math.floor(z / 16);
// A server: the world and the log survive, and it stops at the `fuse`-th set or append, before or after it happens.
function server() {
  const ground = (x, y, z) => y < 0 ? 'stone' : y === 0 ? 'grass' : (x * 7 + z * 13 + y) % 11 === 0 ? 'fern' : 'air';
  const S = { blocks: new Map(), off: new Set(), recs: [], fuse: Infinity, after: false, sets: 0, wasted: 0, ground };
  const at = (x, y, z) => S.blocks.get(k3(x, y, z)) ?? ground(x, y, z); S.at = at;
  const guard = f => { const dies = --S.fuse === 0; if (dies && !S.after) throw new Crash('stop'); const r = f(); if (dies) throw new Crash('stop'); return r; };
  S.world = { loaded: (x, z) => !S.off.has(area(x, z)), get: (x, y, z) => S.off.has(area(x, z)) ? null : at(x, y, z),
    set: (x, y, z, b) => guard(() => { S.sets++; if (typeof b !== 'string') throw new TypeError('world.set needs a block name, got ' + b); if (S.off.has(area(x, z))) { S.wasted++; return; } S.blocks.set(k3(x, y, z), b); }) };
  S.log = { append: r => guard(() => { S.recs.push(J(r)); }), read: () => S.recs.map(r => JSON.parse(r)) };
  return S;
}
function house(ox, oz, w = ri(2, 6), h = ri(1, 4), d = ri(2, 6)) { const b = []; for (let x = 0; x < w; x++) for (let y = 0; y < h; y++) for (let z = 0; z < d; z++) if (y === 0 || x === 0 || z === 0 || x === w - 1 || z === d - 1) b.push({ x: ox + x, y, z: oz + z, block: y === 0 ? 'planks' : R() < .2 ? 'glass' : R() < .1 ? 'air' : 'logs' }); return b; }
const isBuilt = (S, b) => { const m = b.find(q => S.at(q.x, q.y, q.z) !== q.block); return m ? `(${k3(m.x, m.y, m.z)}) is ${S.at(m.x, m.y, m.z)} and should be ${m.block}` : true; };
const isGround = (S, b) => { const m = b.find(q => S.at(q.x, q.y, q.z) !== S.ground(q.x, q.y, q.z)); return m ? `(${k3(m.x, m.y, m.z)}) is ${S.at(m.x, m.y, m.z)} and was ${S.ground(m.x, m.y, m.z)} before` : true; };
const ticks = (B, n, budget = 16) => { for (let i = 0; i < n; i++) B.tick(budget); };

if (want(1)) {
  check(1, 'a house gets built, within the budget', () => {
    const S = server(), B = new X.Builder(S.world, S.log), h = house(0, 0, 5, 3, 5); if (B.request('a', h) !== true) return 'the request was refused'; if (S.sets) return 'asking changed the world'; if (B.status('a') !== 'building' || B.status('zzz') !== null) return `status: ${B.status('a')}, and ${B.status('zzz')} for an unknown id`;
    let n = 0; while (B.status('a') !== 'done') { const s = S.sets; B.tick(10); if (S.sets - s > 10) return `a tick with a budget of 10 made ${S.sets - s} calls to set`; if (++n > 60) return 'not finished after 60 ticks of 10'; } const r = isBuilt(S, h); if (r !== true) return 'status says done, but ' + r;
    if (n > Math.ceil(h.length / 10)) return `${h.length} blocks took ${n} ticks of 10`; const s = S.sets; ticks(B, 5); return S.sets === s || 'it goes on placing blocks after the house is done'; });
  check(1, 'an area that is not loaded: wait for it, and do the rest', () => {
    const S = server(), B = new X.Builder(S.world, S.log), h = house(13, 0, 6, 2, 5); S.off.add('1,0'); B.request('a', h); ticks(B, 40); if (B.status('a') === 'done') return 'status says done while half the house is missing';
    const near = isBuilt(S, h.filter(q => q.x < 16)); if (near !== true) return 'the loaded half was not built: ' + near; if (S.wasted) return `${S.wasted} calls to set went to an area that isn't loaded`; S.off.clear(); ticks(B, 40); const r = isBuilt(S, h); return r !== true ? r : B.status('a') === 'done' || 'the house is complete, but status is ' + B.status('a'); });
  check(1, 'one stuck building does not hold up the next', () => {
    const S = server(), B = new X.Builder(S.world, S.log), a = house(64, 0), b = house(0, 0); S.off.add('4,0'); B.request('a', a); B.request('b', b); ticks(B, 40); return B.status('b') === 'done' && B.status('a') === 'building' || `b is ${B.status('b')}, a is ${B.status('a')}`; });
  check(1, 'areas that come and go: 60 random sites', () => {
    for (let t = 0; t < 60; t++) { const S = server(), B = new X.Builder(S.world, S.log), hs = [0, 1, 2].map(i => house(ri(-8, 8) + i * 24, ri(-10, 10))); hs.forEach((h, i) => B.request('h' + i, h));
      for (let i = 0; i < 60; i++) { S.off.clear(); for (let x = -1; x < 5; x++) for (let z = -1; z < 2; z++) if (R() < .4) S.off.add(x + ',' + z); { const n = ri(1, 12), was = S.sets; B.tick(n); if (S.sets - was > n) return `a tick with a budget of ${n} made ${S.sets - was} calls to set, over all buildings`; } hs.forEach((h, j) => { if (B.status('h' + j) === 'done' && isBuilt(S, h) !== true) throw new Error('status says done, but ' + isBuilt(S, h)); }); }
      S.off.clear(); ticks(B, 60); for (let j = 0; j < 3; j++) { const r = isBuilt(S, hs[j]); if (r !== true) return r; if (B.status('h' + j) !== 'done') return 'everything is loaded, but a house is not done'; } if (S.wasted) return `${S.wasted} calls to set went to an area that isn't loaded`; } return true; });
}
// Runs `act(builder)`; after a crash makes a new Builder and tries again.
function sturdy(S, st, act) { for (let t = 0; ; t++) { try { if (!st.B) st.B = new X.Builder(S.world, S.log); return act(st.B); } catch (e) { if (!(e instanceof Crash)) throw e; st.B = null; st.crashes++; S.fuse = t < 4 && R() < .3 ? ri(1, 10) : Infinity; S.after = R() < .5; } } }
if (want(2)) {
  check(2, 'a new Builder carries on where the old one stopped', () => {
    const S = server(), h = house(0, 0, 6, 4, 6); let B = new X.Builder(S.world, S.log); B.request('a', h); B.tick(20); const s = S.sets; if (!s) return 'the first tick placed nothing'; B = new X.Builder(S.world, S.log); if (B.status('a') !== 'building') return 'after a restart, status is ' + B.status('a');
    ticks(B, 40); const r = isBuilt(S, h); if (r !== true) return r; if (S.sets > h.length) return `${h.length} blocks took ${S.sets} calls to set: the finished ones were placed again`; B = new X.Builder(S.world, S.log); return B.status('a') === 'done' || 'after another restart, status is ' + B.status('a'); });
  check(2, 'the server stops at every single step in turn', () => {
    const h = house(14, 0, 4, 2, 4); for (const after of [false, true]) for (let f = 1; f < 200; f++) { const S = server(), st = { B: null, crashes: 0 }; S.fuse = f; S.after = after;
      let ok; try { st.B = new X.Builder(S.world, S.log); ok = st.B.request('a', h); if (ok !== true) return 'the request was refused'; } catch (e) { if (!(e instanceof Crash)) throw e; S.fuse = Infinity; st.B = new X.Builder(S.world, S.log); st.crashes++; if (st.B.status('a') === null) st.B.request('a', h); }
      for (let i = 0; i < 40; i++) try { st.B.tick(3); } catch (e) { if (!(e instanceof Crash)) throw e; st.crashes++; S.fuse = Infinity; st.B = new X.Builder(S.world, S.log); }
      const r = isBuilt(S, h); if (r !== true || st.B.status('a') !== 'done') return `stopped ${after ? 'just after' : 'just before'} step ${f}: ${r !== true ? r : 'status is ' + st.B.status('a')}`; if (!st.crashes) break; } return true; });
}
if (want(3)) {
  check(3, 'overlap and reused ids are refused', () => {
    const S = server(), B = new X.Builder(S.world, S.log), a = house(0, 0, 4, 2, 4); if (B.request('a', a) !== true) return 'the request was refused'; if (B.request('b', house(3, 3, 4, 2, 4)) !== false) return 'two buildings share a block'; if (B.request('a', house(40, 0)) !== false) return 'an id was used twice'; if (B.request('c', house(4, 0, 4, 2, 4)) !== true) return 'a building that only touches its neighbour was refused';
    ticks(B, 40); if (B.request('d', house(1, 1, 2, 1, 2)) !== false) return 'a building was put on top of a finished one'; const B2 = new X.Builder(S.world, S.log); return B2.request('e', house(1, 1, 2, 1, 2)) === false && B2.request('a', house(90, 0)) === false || 'after a restart, overlap or a reused id was accepted'; });
  check(3, 'cancel puts the ground back, at any stage', () => {
    for (let n = 0; n < 12; n++) { const S = server(), B = new X.Builder(S.world, S.log), h = house(14, -3, 5, 3, 5); if (B.cancel('a') !== false) return 'cancelling something unknown should give false'; B.request('a', h); ticks(B, n, 6); if (B.cancel('a') !== true) return 'the cancel was refused'; if (B.cancel('a') !== false) return 'cancelling twice should give false'; if (n % 3 === 0) { S.off.add('1,0'); ticks(B, 20); if (n && B.status('a') === 'undone' && isGround(S, h) !== true) return 'status says undone, but ' + isGround(S, h); S.off.clear(); }
      ticks(B, 40); const r = isGround(S, h); if (r !== true) return `cancelled after ${n} ticks: ${r}`; if (B.status('a') !== 'undone') return 'status is ' + B.status('a'); if (S.wasted) return `${S.wasted} calls to set went to an area that isn't loaded`; if (B.request('b', h) !== true) return 'the ground is free again, but a new building was refused'; ticks(B, 40); if (B.status('b') !== 'done' || isBuilt(S, h) !== true) return 'the second building did not finish'; if (B.cancel('b') !== true) return 'a finished building could not be cancelled'; ticks(B, 40); if (isGround(S, h) !== true) return 'after the second cancel, ' + isGround(S, h); } return true; });
  check(3, 'the server stops at every step of an undo', () => {
    const h = house(14, 0, 3, 2, 4); for (const after of [false, true]) for (let f = 1; f < 200; f++) { const S = server(), st = { B: new X.Builder(S.world, S.log), crashes: 0 }; st.B.request('a', h); ticks(st.B, 3, 5); S.fuse = f; S.after = after;
      const safe = g => { try { return g(); } catch (e) { if (!(e instanceof Crash)) throw e; st.crashes++; S.fuse = Infinity; st.B = new X.Builder(S.world, S.log); } }; safe(() => st.B.cancel('a')); if (st.B.status('a') === 'building') st.B.cancel('a'); for (let i = 0; i < 40; i++) safe(() => st.B.tick(3));
      const r = isGround(S, h); if (r !== true || st.B.status('a') !== 'undone') return `stopped ${after ? 'just after' : 'just before'} step ${f}: ${r !== true ? r : 'status is ' + st.B.status('a')}`; if (!st.crashes) break; } return true; });
  check(3, 'a town: requests, cancels, crashes and unloaded areas together', () => {
    for (let t = 0; t < 60; t++) { const S = server(), st = { B: null, crashes: 0 }, want = new Map(), plans = new Map(), owner = new Map(); let n = 0;
      for (let i = 0; i < 80; i++) { S.off.clear(); for (let x = -1; x < 4; x++) for (let z = -1; z < 3; z++) if (R() < .25) S.off.add(x + ',' + z); if (R() < .3) { S.fuse = ri(1, 25); S.after = R() < .5; }
        const u = R();
        if (u < .25) { const id = 'h' + n++, h = house(ri(-6, 40), ri(-6, 30)), hit = h.some(q => owner.has(X.key(q))); let ok = null; sturdy(S, st, B => { if (ok === null && B.status(id) !== null) { ok = true; return; } ok = B.request(id, h); }); if (ok !== !hit) return hit ? 'an overlapping building was accepted' : 'a building on free ground was refused'; if (ok) { plans.set(id, h); want.set(id, 'done'); h.forEach(q => owner.set(X.key(q), id)); } }
        else if (u < .4 && want.size) { const id = pick([...want.keys()]); if (want.get(id) === 'done') { sturdy(S, st, B => { const s = B.status(id); if (s === 'building' || s === 'done') B.cancel(id); }); want.set(id, 'undone'); } }
        else sturdy(S, st, B => B.tick(ri(1, 20)));
        S.fuse = Infinity; if (!st.B) st.B = new X.Builder(S.world, S.log);
        for (const [id, w] of want) { const s = st.B.status(id); if (s === 'done' && isBuilt(S, plans.get(id)) !== true) return `${id} is called done, but ${isBuilt(S, plans.get(id))}`; if (s === 'undone') { if (w !== 'undone') return `${id} was undone without being cancelled`; for (const q of plans.get(id)) if (owner.get(X.key(q)) === id) { if (S.at(q.x, q.y, q.z) !== S.ground(q.x, q.y, q.z)) return `${id} is called undone, but ${isGround(S, [q])}`; owner.delete(X.key(q)); } } } }
      S.off.clear(); for (let i = 0; i < 200; i++) st.B.tick(40);
      for (const [id, w] of want) if (st.B.status(id) !== w) return `at the end ${id} is ${st.B.status(id)} and should be ${w}`;
      const last = new Map(); for (const [id, w] of want) if (w === 'done') plans.get(id).forEach(q => last.set(X.key(q), q)); for (const q of last.values()) if (S.at(q.x, q.y, q.z) !== q.block) return isBuilt(S, [q]); for (const k of S.blocks.keys()) if (!last.has(k)) { const [x, y, z] = k.split(',').map(Number); if (S.at(x, y, z) !== S.ground(x, y, z)) return `at the end, ${isGround(S, [{ x, y, z }])}, and no building stands there`; } if (S.wasted) return `${S.wasted} calls to set went to an area that isn't loaded`; } return true; });
}

const by = {}; for (const r of results) (by[r.p] ||= []).push(r.ok);
for (const p of Object.keys(by)) console.log(`part ${p}: ${by[p].filter(Boolean).length} of ${by[p].length}`);
const ok = results.every(r => r.ok); console.log(ok ? 'all checks pass' : 'some checks fail'); process.exitCode = ok ? 0 : 1;
