// Checker for questlab. Put it next to questlab.mjs and run:
//   node check_questlab.mjs 1          (or 2, 3, or all)
//   node check_questlab.mjs all --seed 12345   (repeat a run exactly)
// Needs Node 18 or later. Random worlds, quests and crashes are new every run.
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

const X = await import(pathToFileURL(resolve(process.env.QL_PATH || './questlab.mjs')).href);
const args = process.argv.slice(2), part = args.find(a => /^(\d|all)$/.test(a)) || 'all';
const si = args.indexOf('--seed'), SEED = si >= 0 ? +args[si + 1] : (Date.now() % 2147483647);
console.log(`seed ${SEED}`);
let sd = SEED >>> 0; const R = () => { sd = sd + 0x6D2B79F5 | 0; let t = Math.imul(sd ^ sd >>> 15, 1 | sd); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const ri = (a, b) => a + Math.floor(R() * (b - a + 1)), pick = a => a[ri(0, a.length - 1)], J = JSON.stringify, copy = x => JSON.parse(J(x));
const results = [];
function check(p, name, fn) {
  let ok = false, why = '';
  try { const r = fn(); ok = r === true; if (typeof r === 'string') why = r; } catch (e) { why = (e && e.message) || String(e); }
  results.push({ p, ok }); console.log(`${ok ? 'pass' : 'FAIL'}  [${p}] ${name}${!ok && why ? '  -- ' + why.slice(0, 260) : ''}`);
}
const want = p => part === 'all' || part === String(p);

const BRAMBLE = { id: 'bramble', start: 'find', states: {
  find: { on: [{ event: 'talk', npc: 'bramble', near: 4, to: 'herbs' }] },
  herbs: { on: [{ event: 'talk', npc: 'bramble', near: 4, has: { sage: 3 }, take: { sage: 3 }, to: 'wolves', reward: { coin: 10 } }] },
  wolves: { on: [{ event: 'kill', mob: 'wolf', count: 3, to: 'den' }, { event: 'enter', place: 'grove', to: 'done' }] },
  den: { on: [{ event: 'enter', place: 'grove', to: 'done', reward: { ring: 1 } }] }, done: { end: true } } };
function makeWorld() {
  const w = { players: { ana: { x: 0, y: 64, z: 0 }, ben: { x: 0, y: 64, z: 0 } }, npcs: { bramble: { x: 2, y: 64, z: 1, alive: true } }, loaded: true, places: { grove: { x: 100, y: 64, z: 0, r: 5 } }, bags: { ana: {}, ben: {} } };
  return Object.assign(w, { player: n => w.players[n] ? { ...w.players[n] } : null, npc: n => w.loaded && w.npcs[n] ? { ...w.npcs[n] } : null, place: n => w.places[n] ? { ...w.places[n] } : null, items: n => ({ ...w.bags[n] }) });
}
const talk = (id = 1, npc = 'bramble', player = 'ana') => ({ id, type: 'talk', player, npc }), kill = (mob, id = 1) => ({ id, type: 'kill', player: 'ana', mob }), enter = (place, id = 1) => ({ id, type: 'enter', player: 'ana', place });
const stay = (r, p) => r && r.next === p && J(r.take) === '{}' && J(r.reward) === '{}';

// The rules again, written separately: used to compare with yours on random quests.
function oracle(def, pr, ev, w) {
  const st = def.states[pr.state], none = { next: pr, take: {}, reward: {} }; if (st.end) return none;
  const me = w.player(ev.player); if (!me) return none; const bag = w.items(ev.player); let kills = pr.kills;
  if (ev.type === 'kill' && st.on.some(t => t.event === 'kill' && t.mob === ev.mob)) kills = { ...kills, [ev.mob]: (kills[ev.mob] || 0) + 1 };
  for (const t of st.on) {
    if (t.event !== ev.type) continue; let ok = false;
    if (ev.type === 'talk') { const n = ev.npc === t.npc ? w.npc(t.npc) : null; ok = !!n && n.alive && X.dist(n, me) <= t.near; }
    if (ev.type === 'enter') { const q = ev.place === t.place ? w.place(t.place) : null; ok = !!q && X.dist(q, me) <= q.r; }
    if (ev.type === 'kill') ok = ev.mob === t.mob && kills[t.mob] >= (t.count || 1);
    if (ok && Object.entries(t.has || {}).every(([k, n]) => (bag[k] || 0) >= n)) return { next: { state: t.to, kills: {} }, take: t.take || {}, reward: t.reward || {} };
  }
  return kills === pr.kills ? none : { next: { state: pr.state, kills }, take: {}, reward: {} };
}
function randomQuest(id) {
  const n = ri(2, 6), names = Array.from({ length: n }, (_, i) => 's' + i), states = {};
  names.forEach((s, i) => { if (i === n - 1) { states[s] = { end: true }; return; }
    states[s] = { on: Array.from({ length: ri(1, 3) }, () => { const e = pick(['talk', 'enter', 'kill']), t = { event: e, to: pick(names) };
      if (e === 'talk') { t.npc = pick(['bramble', 'rook']); t.near = ri(1, 6); } if (e === 'enter') t.place = pick(['grove', 'dock']); if (e === 'kill') { t.mob = pick(['wolf', 'rat']); if (R() < .7) t.count = ri(1, 3); }
      if (R() < .3) { t.has = { sage: ri(1, 3) }; if (R() < .7) t.take = { ...t.has }; } if (R() < .4) t.reward = { [pick(['coin', 'sage'])]: ri(1, 5) }; return t; }) }; });
  return { id, start: 's0', states };
}
function shake(w) {
  for (const p of ['ana', 'ben']) w.players[p] = R() < .5 ? { x: ri(-3, 3), y: 64, z: ri(-3, 3) } : { x: ri(94, 106), y: 64, z: ri(-4, 4) };
  w.npcs = { bramble: { x: ri(-3, 3), y: 64, z: 0, alive: R() < .8 } }; if (R() < .7) w.npcs.rook = { x: ri(-6, 6), y: 64, z: 2, alive: R() < .8 }; w.loaded = R() < .85; w.places = { grove: { x: 100, y: 64, z: 0, r: 5 }, dock: { x: 0, y: 64, z: 0, r: 2 } };
}
const randomEvent = id => { const type = pick(['talk', 'enter', 'kill']), player = pick(['ana', 'ben']); return type === 'talk' ? { id, type, player, npc: pick(['bramble', 'rook', 'nobody']) } : type === 'enter' ? { id, type, player, place: pick(['grove', 'dock', 'moon']) } : { id, type, player, mob: pick(['wolf', 'rat', 'bat']) }; };

if (want(1)) {
  check(1, 'talking: only to someone who is there, alive and near', () => {
    const w = makeWorld(), p = X.begin(BRAMBLE), go = () => X.step(BRAMBLE, p, talk(), w);
    if (go().next.state !== 'herbs') return 'she is 2.2 away, alive, and was spoken to, but the quest did not move';
    w.npcs.bramble.alive = false; if (!stay(go(), p)) return 'the quest advanced by talking to someone dead';
    w.npcs.bramble.alive = true; w.loaded = false; if (!stay(go(), p)) return 'the quest advanced though her area is not loaded';
    w.loaded = true; delete w.npcs.bramble; if (!stay(go(), p)) return 'the quest advanced though there is no such person: this is the ghost conversation';
    w.npcs.bramble = { x: 4, y: 64, z: 0, alive: true }; if (go().next.state !== 'herbs') return 'exactly 4 away is still near enough';
    w.npcs.bramble.y = 65; if (!stay(go(), p)) return 'she is more than 4 away when height counts';
    w.npcs.bramble = { x: 1, y: 64, z: 0, alive: true }; w.npcs.rook = { x: 1, y: 64, z: 0, alive: true };
    return stay(X.step(BRAMBLE, p, talk(1, 'rook'), w), p) && stay(X.step(BRAMBLE, p, enter('grove'), w), p) || 'the quest advanced on an event about someone or something else';
  });
  check(1, 'items: what the player holds now, taken and rewarded', () => {
    const w = makeWorld(), p = { state: 'herbs', kills: {} }; w.bags.ana = { sage: 2 };
    if (!stay(X.step(BRAMBLE, p, talk(), w), p)) return '2 sage were accepted where 3 are needed'; w.bags.ana.sage = 3;
    const r = X.step(BRAMBLE, p, talk(), w); return r.next.state === 'wolves' && J(r.take) === '{"sage":3}' && J(r.reward) === '{"coin":10}' || 'got ' + J(r);
  });
  check(1, 'places and kills: position now, and counting', () => {
    const w = makeWorld(); let p = { state: 'wolves', kills: {} }; if (!stay(X.step(BRAMBLE, p, enter('grove'), w), p)) return 'the event says "enter", but the player is 100 away';
    if (!stay(X.step(BRAMBLE, p, kill('rat'), w), p)) return 'a rat was counted, and nothing here asks for rats'; const first = p;
    for (let i = 1; i < 3; i++) { p = X.step(BRAMBLE, p, kill('wolf'), w).next; if (p.state !== 'wolves' || p.kills.wolf !== i) return `after ${i} kills: ${J(p)}`; }
    if (J(first) !== '{"state":"wolves","kills":{}}') return 'step changed the progress it was given'; p = X.step(BRAMBLE, p, kill('wolf'), w).next;
    return p.state === 'den' && J(p.kills) === '{}' || `after 3 kills: ${J(p)}`;
  });
  check(1, 'random quests and worlds, 20,000 events', () => {
    for (let q = 0; q < 200; q++) { const d = randomQuest('q'), was = J(d), w = makeWorld(); let p = X.begin(d);
      for (let i = 0; i < 100; i++) { shake(w); w.bags.ana = { sage: ri(0, 4) }; const e = randomEvent(i), a = oracle(d, p, e, w), before = J(p), b = X.step(d, p, e, w); if (J(p) !== before || J(d) !== was) return 'step changed its arguments';
        const same = a.next === p; if (same ? !stay(b, p) : J([a.next.state, a.take, a.reward]) !== J([b.next.state, b.take, b.reward]) || Object.entries(a.next.kills).some(([k, n]) => b.next.kills[k] !== n) || Object.keys(b.next.kills).length !== Object.keys(a.next.kills).length) return `state ${J(d.states[p.state])}, event ${J(e)}: expected ${same ? 'no change' : J(a)}, got ${J(b)}`; p = a.next; } }
    return true;
  });
}
if (want(2)) {
  check(2, 'a sound quest has none, and each kind of problem is named', () => {
    if (J(X.problems(BRAMBLE)) !== '[]') return 'found problems in a sound quest: ' + J(X.problems(BRAMBLE));
    const d = copy(BRAMBLE); d.states.lost = { on: [{ event: 'enter', place: 'grove', to: 'done' }] }; d.states.herbs.on.push({ event: 'talk', npc: 'rook', near: 3, to: 'trap' }); d.states.trap = { on: [{ event: 'kill', mob: 'rat', to: 'trap' }] }; d.states.den.on.push({ event: 'kill', mob: 'rat', to: 'nowhere' });
    const got = X.problems(d); return J(got) === J(['missing nowhere', 'stuck trap', 'unreachable lost']) || 'got ' + J(got);
  });
  check(2, 'a missing start, and a loop with no way out', () => {
    const a = X.problems({ id: 'a', start: 'x', states: { y: { end: true } } }), b = X.problems({ id: 'b', start: 'p', states: { p: { on: [{ event: 'kill', mob: 'rat', to: 'q' }] }, q: { on: [{ event: 'kill', mob: 'rat', to: 'p' }] }, e: { end: true } } });
    return J(a) === '["missing x","unreachable y"]' && J(b) === '["stuck p","stuck q","unreachable e"]' || `got ${J(a)} and ${J(b)}`;
  });
  check(2, '2,000 random definitions against a slow count', () => {
    for (let k = 0; k < 2000; k++) { const d = randomQuest('r'), S = Object.keys(d.states); if (R() < .3) pick(Object.values(d.states).filter(s => s.on)).on[0].to = 'gone'; if (R() < .3) delete d.states[S[S.length - 1]].end, d.states[S[S.length - 1]].on = [];
      const N = Object.keys(d.states), adj = {}; for (const s of N) adj[s] = new Set((d.states[s].on || []).map(t => t.to)); const reach = {}; for (const s of N) { reach[s] = new Set([s]); for (let i = 0; i < N.length; i++) for (const x of [...reach[s]]) for (const y of adj[x] || []) if (d.states[y]) reach[s].add(y); }
      const exp = new Set(); for (const s of N) for (const t of adj[s]) if (!d.states[t]) exp.add('missing ' + t); for (const s of N) if (!reach[d.start].has(s)) exp.add('unreachable ' + s); else if (![...reach[s]].some(x => d.states[x].end)) exp.add('stuck ' + s);
      const g = X.problems(d); if (J(g) !== J([...exp].sort())) return `${J(d.states)}: expected ${J([...exp].sort())}, got ${J(g)}`; }
    return true;
  });
}
if (want(3)) {
  class Crash extends Error {}
  // A server whose storage survives, and which stops at the `fuse`-th call, either before or after the call takes effect.
  function server(w) {
    const disk = {}, tokens = new Set(), S = { fuse: Infinity, after: false, applied: 0, disk };
    const guard = f => { const dies = --S.fuse === 0; if (dies && !S.after) throw new Crash('stop'); const r = f(); if (dies) throw new Crash('stop'); return r; };
    S.store = { get: k => guard(() => k in disk ? disk[k] : null), put: (k, v) => guard(() => { if (typeof v !== 'string') throw new TypeError('store.put takes a string'); disk[k] = v; }) };
    S.bag = { apply: (p, tok, take, rew) => guard(() => { if (typeof tok !== 'string' || !tok) throw new TypeError('a token must be a non-empty string'); const id = p + '|' + tok; if (tokens.has(id)) return; tokens.add(id); S.applied++; const b = w.bags[p]; for (const [k, n] of Object.entries(take || {})) { b[k] = (b[k] || 0) - n; if (b[k] < 0) S.debt = `${p} was charged ${n} ${k} without holding them`; } for (const [k, n] of Object.entries(rew || {})) b[k] = (b[k] || 0) + n; }) };
    return S;
  }
  // What should happen: every event applied once, to each quest in the order of `defs`.
  function play(defs, seedQuests, opts) {
    const w = makeWorld(), m = makeWorld(), S = server(w); w.bags = { ana: { sage: 5 }, ben: { sage: 5 } }; m.bags = copy(w.bags);
    const prog = {}; for (const p of ['ana', 'ben']) for (const d of defs) prog[p + d.id] = X.begin(d); let E = new X.Engine(defs, w, S.store, S.bag), crashes = 0; const past = [];
    for (let i = 0; i < opts.events; i++) {
      shake(w); for (const k of ['players', 'npcs', 'loaded', 'places']) m[k] = w[k]; const e = randomEvent('e' + i);
      for (const d of defs) { const r = oracle(d, prog[e.player + d.id], e, m), b = m.bags[e.player]; prog[e.player + d.id] = r.next; for (const [k, n] of Object.entries(r.take)) b[k] -= n; for (const [k, n] of Object.entries(r.reward)) b[k] = (b[k] || 0) + n; }
      if (opts.crash && R() < .5) { S.fuse = ri(1, 12); S.after = R() < .5; }
      for (let tries = 0; ; tries++) { try { E.handle(e); break; } catch (x) { if (!(x instanceof Crash)) throw x; crashes++; if (tries > 5) S.fuse = Infinity; else S.fuse = R() < .3 ? ri(1, 12) : Infinity; let made = false; while (!made) try { E = new X.Engine(defs, w, S.store, S.bag); made = true; } catch (y) { if (!(y instanceof Crash)) throw y; S.fuse = Infinity; } } }
      S.fuse = Infinity; past.push(e); if (opts.repeat && R() < .4) E.handle(R() < .6 ? e : pick(past.filter(x => x.player === e.player).slice(-3)));
      if (opts.restart && R() < .3) E = new X.Engine(defs, w, S.store, S.bag);
      if (S.debt) return S.debt;
      for (const p of ['ana', 'ben']) { for (const d of defs) { const got = E.state(p, d.id), exp = prog[p + d.id].state; if (got !== exp) return `after event ${i + 1} (${J(e)}), ${p}'s quest ${d.id} is in ${got} and should be in ${exp}`; }
        const clean = b => J(Object.entries(b).filter(([, n]) => n).sort()); if (clean(w.bags[p]) !== clean(m.bags[p])) return `after event ${i + 1}, ${p} holds ${clean(w.bags[p])} and should hold ${clean(m.bags[p])}${crashes ? ` (${crashes} crashes so far)` : ''}`; }
    }
    return true;
  }
  const many = (n, o) => { for (let k = 0; k < n; k++) { const defs = Array.from({ length: ri(1, 3) }, (_, i) => randomQuest('q' + i)), r = play(defs, 0, o); if (r !== true) return r; } return true; };
  check(3, 'two players, several quests, no trouble', () => many(60, { events: 40 }));
  check(3, 'progress survives a restart', () => many(60, { events: 40, restart: true }));
  check(3, 'an event delivered twice counts once', () => many(60, { events: 40, repeat: true }));
  check(3, 'a crash at any call: nothing lost, nothing given twice', () => many(150, { events: 40, crash: true }));
  check(3, 'all of it together', () => many(100, { events: 60, crash: true, repeat: true, restart: true }));
}

const by = {}; for (const r of results) (by[r.p] ||= []).push(r.ok);
for (const p of Object.keys(by)) console.log(`part ${p}: ${by[p].filter(Boolean).length} of ${by[p].length}`);
const ok = results.every(r => r.ok); console.log(ok ? 'all checks pass' : 'some checks fail'); process.exitCode = ok ? 0 : 1;
