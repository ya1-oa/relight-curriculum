// The demo (view #lamp): small scenes drawn in characters, with controls. It is an instrument to look at and to compare
// with. The learner writes an engine of their own; the text under each scene says which cases lead to it.
{
const $ = id => document.getElementById(id), el = (t, p = {}, ...k) => { const e = Object.assign(document.createElement(t), p); e.append(...k); return e };
const still = matchMedia('(prefers-reduced-motion:reduce)').matches, len = Math.hypot, cl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
const cv = $('stage'), cx = cv.getContext('2d');

/* ---------- shapes: distance functions, as in case 4 ---------- */
const box = (x, y, z, a, b, c) => { const p = Math.abs(x) - a, q = Math.abs(y) - b, r = Math.abs(z) - c; return len(Math.max(p, 0), Math.max(q, 0), Math.max(r, 0)) + Math.min(Math.max(p, q, r), 0) };
const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k / 4 };
const rep = (v, s) => v - s * Math.round(v / s);
const limb = (x, y, z, ax, ay, bx, by, r) => { const dx = bx - ax, dy = by - ay, t = cl(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)); return len(x - ax - dx * t, y - ay - dy * t, z) - r };
const tiles = (u, y, a, b) => { const r = Math.floor(y / .3), q = u / .6 + (r & 1) * .5; return y / .3 - r < .09 || q - Math.floor(q) < .045 ? b : a };
const slabs = (x, z) => { const a = x / .8, b = z / .8; return Math.abs(a - Math.round(a)) < .035 || Math.abs(b - Math.round(b)) < .035 ? [.08, .09, .09] : (Math.floor(a) + Math.floor(b)) & 1 ? [.2, .25, .25] : [.34, .38, .36] };
const wall = (u, y) => tiles(u, y, y > 1.15 && y < 1.5 ? [.12, .5, .36] : [.36, .5, .44], [.07, .12, .1]);

// obj: what casts shadows. shell: floor and walls, which don't. m is the scene's own slider, from 0 to 1.
// paint gives the colour at a point; floor(x) says where the wet floor is.
const S = {
 'Ball and ring': { lamp: [-1.5, 2.1, -1.3], at: [0, .9, .2], far: 4.8, high: .6, m: .5, move: 'Ball', sway: 1.5,
  obj(x, y, z, m) { const bx = -1.7 + m * 1.8; return Math.min(len(x - bx, y - .8, z - .1) - .8, Math.max(len(x - 1.55, z - .9) - .38, y - 3.4), len(len(x - .55, z + .75) - .42, y - .15) - .15) },
  shell: (x, y, z) => Math.min(y, 2.4 - z),
  paint(x, y, z, o, m) { if (o > .01) return y < .01 ? slabs(x, z) : wall(x, y); return len(x + 1.7 - m * 1.8, y - .8, z - .1) < .82 ? [.85, .2, .13] : len(len(x - .55, z + .75) - .42, y - .15) < .17 ? [.95, .62, .12] : Math.abs(y / .34 - Math.round(y / .34)) < .06 ? [.2, .2, .18] : [.78, .74, .62] },
  build: ['A ball, a cylinder and a ring (case 4), joined with min. A floor and a wall.', 'Steps 1 to 9 of the build sheet lead exactly here.'], cases: [1, 2, 3, 4, 5, 6, 7, 9, 11] },
 'Platform': { lamp: [-.3, 2.3, 1.2], at: [.1, 1.1, 1.2], far: 5.4, high: .45, m: 0, move: 'Train', sway: .9, fog: .16, pow: 2.4, room: [-2, 1.5, 2.7],
  obj(x, y, z, m) { return Math.min(box(x - .95, y - 1.5, rep(z - .6, 2.4), .16, 1.6, .16), box(x + 1.5, y - .42, z - 1.4, .28, .06, .8), box(x + 1.5, y - .2, rep(z - 1.4, 1.2), .2, .2, .05) + (Math.abs(z - 1.4) > .9 ? .3 : 0), box(x - 2.75, y - .75, z - 14.5 + m * 9, .75, 1.15, 5) - .05) },
  shell: (x, y, z) => Math.min(Math.max(y, x - 1.65), y + .6, x + 2.3, 3 - y, 3.8 - x),
  paint(x, y, z, o) { if (o > .01) return y > 2.95 ? [.12, .13, .13] : x < -2.25 || x > 3.75 ? wall(z, y) : y < -.05 ? [.09, .08, .07] : x > 1.4 ? [.85, .65, .1] : slabs(x, z); return x > 1.9 ? (y > .8 && y < 1.35 && Math.abs(rep(z, 1.1)) < .38 ? [.9, .85, .5] : [.55, .57, .6]) : x > .7 ? wall(z + x, y) : [.45, .25, .12] },
  floor: x => x < 1.63, build: ['Everything is a box: pillars, bench, train, platform (case 18 reads such boxes from a map).', 'One pillar, repeated: before measuring the distance, bring z into the range from −1.2 to 1.2 with a rounded division.', 'The far end is hidden by fog (case 17), so nothing has to be built there.'], cases: [4, 15, 17, 18, 13] },
 'Shadow person': { lamp: [-1.3, 1.5, -1.5], at: [0, 1, .5], far: 4.4, high: .35, m: .5, move: 'Step', sway: 1.3,
  obj(x, y, z, m) { const s = (m - .5) * .9; const coat = Math.max(len(x, z * 1.35) - (.5 - y * .19), y - 1.5, .55 - y) * .75;
   return Math.min(len(x, y - 1.72, z) - .16, len(x, (y - 1.78) * 1.1, z + .02) - .19, smin(coat, len(x, y - 1.42, z) - .2, .15), limb(x - .02, y, z - .06, 0, .7, s, .06, .085), limb(x + .02, y, z + .06, 0, .7, -s, .06, .085), limb(x, y, z - .3, .05, 1.38, -s * .8 + .05, .8, .07), limb(x, y, z + .3, -.05, 1.38, s * .8 - .05, .8, .07)) },
  shell: (x, y, z) => Math.min(y, 1.8 - z), paint: (x, y, z, o) => o < .01 ? [.05, .045, .05] : y < .01 ? slabs(x, z) : tiles(x, y, y > 1.75 && y < 2 ? [.7, .15, .12] : [.72, .74, .66], [.2, .21, .19]),
  build: ['A figure from simple parts: two balls for head and hair, a cone for the coat, four capsules for arms and legs. A capsule is the distance to a line, minus a radius.', 'The coat reflects almost nothing. The figure can be read only because the wall behind it is bright (case 30).', 'Move the lamp close to the figure, and its shadow grows: similar triangles, as in case 7.'], cases: [4, 7, 27, 30] },
 'Melting': { lamp: [-1.6, 2.3, -1.4], at: [0, 1, .3], far: 4.6, high: .4, m: .55, move: 'Distance', sway: 1.6,
  obj(x, y, z, m) { const d = .35 + m * 1.1; return smin(smin(len(x + d, y - .95, z - .2) - .62, len(x - d, y - .95, z - .2) - .62, .7), box(x, y - .12, z - .2, .9, .12, .5) - .05, .45) * .9 },
  shell: (x, y, z) => Math.min(y, 2.6 - z), paint(x, y, z, o) { if (o < .02) { const t = cl(x * .8 + .5); return [.2 + .65 * t, .55 - .3 * t, .75 - .55 * t] } return y < .01 ? slabs(x, z) : wall(x, y) },
  build: ['Two balls and a flat box, joined with a smooth minimum in place of min. The homework of case 4 links to the formula.', 'Bring the balls together slowly, and watch where they first touch. With plain min there would be a sharp crease.', 'The result is only a bound for the distance, so the steps are made a little smaller.'], cases: [4, 9, 6] },
 'Stairs': { lamp: [-1.2, 3, -.4], at: [.1, 1.1, .8], far: 5.2, high: .7, m: .3, move: 'Ball', sway: 1.4,
  obj(x, y, z, m) { let d = 1e9; for (let i = 0; i < 6; i++) d = Math.min(d, box(x - .3, y - .14 * (i + 1), z - .2 - i * .42 - 1.2, 1.5, .14 * (i + 1), 1.4)); const q = m * 5.99, i = Math.floor(q), f = q - i, by = .28 * (i + 1) + .3 + (i < 5 ? .28 * f + Math.sin(f * Math.PI) * .35 : 0); return Math.min(d, len(x - .3, y - by, z + .98 - q * .42) - .3, box(x - 1.95, y - 1.2, z - 1.2, .08, 1.7, 2.2)) },
  shell: (x, y, z) => Math.min(y, 3.6 - z), paint(x, y, z, o, m) { if (o > .01) return y < .01 ? slabs(x, z) : wall(x, y); if (x > 1.85) return wall(z, y); const q = m * 5.99, i = Math.floor(q), f = q - i, by = .28 * (i + 1) + .3 + (i < 5 ? .28 * f + Math.sin(f * Math.PI) * .35 : 0); return len(x - .3, y - by, z + .98 - q * .42) < .33 ? [.95, .62, .12] : Math.abs(rep(y, .28)) < .025 ? [.85, .65, .1] : [.5, .52, .5] },
  build: ['Six boxes in a loop, each higher and farther back than the one before.', 'The ball hops: between two steps its height is a straight line plus a half sine. That is animation as a function of one number (case 33).', 'Good practice for shadows, since every step throws one onto the next.'], cases: [4, 7, 13, 33] },
 'Many': { lamp: [-1.2, 2, -.6], at: [0, .7, 1], far: 4.8, high: 1, m: .35, slim: .16, move: 'Size', sway: 1.5, fog: .2,
  obj(x, y, z, m) { const r = .12 + m * .3, a = Math.round(x), b = Math.max(Math.round(z), -1); return len(x - a, y - r, z - b) - r },
  shell: (x, y) => y, paint(x, y, z, o) { if (o > .01) return slabs(x, z); const k = ((Math.round(x) * 7 + Math.max(Math.round(z), -1) * 3) % 4 + 4) % 4; return [[.85, .2, .13], [.95, .62, .12], [.2, .6, .5], [.75, .72, .65]][k] },
  build: ['One ball, drawn hundreds of times: round x and z to the nearest whole number, and measure the distance to that ball only.', 'More balls cost nothing. The cost comes from the rays that pass close to many of them (section 4.8 of case 4).', 'Set the floor to Mirror and the size to large, and find a ball inside the reflection.'], cases: [4, 10, 21, 20] }
};
/* ---------- a room with things to push, a plate, a door and a switch ---------- */
const HALF = .35, room = { crates: [], ball: null, open: 0, want: 0, on: true, note: '', noteT: 0, reset() { this.crates = [[-.9, -.6], [.9, .3], [1.7, -1.7]]; this.ball = { x: -.2, z: .9, vx: 0, vz: 0 }; this.open = this.want = 0; this.on = true; this.note = '' } };
room.reset();
const PLATE = [-1.75, 1.2], powered = () => room.crates.some(c => len(c[0] - PLATE[0], c[1] - PLATE[1]) < .55);
const sq = (x, z, a, b = a) => [x - a, z - b, x + a, z + b], over = (a, b) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3]; // two hit boxes overlap if they do on every axis
const solids = () => [[-2.7, 2.4, -.6, 2.6], [.6, 2.4, 2.7, 2.6], ...(room.open < .85 ? [[-.6 + 1.2 * room.open, 2.42, .6, 2.58]] : []), [-3, -5, -2.6, 7], [2.6, -5, 3, 7], [-3, -5, 3, -4.6], [-3, 6.5, 3, 7]];
function push(i, dx, dz) { // move a crate, unless something is in its way
  const c = room.crates[i], b = sq(c[0] + dx, c[1] + dz, HALF); if (solids().some(o => over(b, o)) || room.crates.some((o, j) => j !== i && over(b, sq(o[0], o[1], HALF)))) return false;
  c[0] += dx; c[1] += dz; return true;
}
function roomWalk(dx, dz) { // one axis at a time, so that you slide along what stops you
  for (const [ax, az] of [[dx, 0], [0, dz]]) {
    if (!ax && !az) continue; const me2 = sq(me.x + ax, me.z + az, RAD); if (solids().some(o => over(me2, o))) continue;
    const hit = room.crates.findIndex(c => over(me2, sq(c[0], c[1], HALF))); if (hit >= 0 && (!push(hit, ax, az) || room.crates.some(c => over(me2, sq(c[0], c[1], HALF))))) continue;
    me.x += ax; me.z += az;
  }
}
S['Push and open'] = { lamp: [.9, 2.6, -1], at: [0, 1.1, .6], far: 4.6, high: .8, m: 0, move: 'Door', sway: 1.2, walk: 1, room: [-2.3, 2.3, 2.7, -4.3], hand: 2.2, start: [.1, -3.4],
  obj(x, y, z) { let d = Math.max(Math.abs(z - 2.5) - .1, -Math.max(Math.abs(x) - .6, y - 2.1)); d = Math.min(d, box(x - 1.2 * room.open, y - 1.05, z - 2.5, .6, 1.05, .05)); for (const c of room.crates) d = Math.min(d, box(x - c[0], y - HALF, z - c[1], HALF - .03, HALF - .03, HALF - .03) - .03); return Math.min(d, len(x - room.ball.x, y - .22, z - room.ball.z) - .22, box(x - .95, y - 1.3, z - 2.37, .07, .1, .04)) },
  shell: (x, y, z) => Math.min(y, 3 - y, 2.6 - Math.abs(x), z + 4.6, 6.5 - z),
  paint(x, y, z, o) {
    if (o > .01) { if (y < .01) { const d = len(x - PLATE[0], z - PLATE[1]); return d < .5 ? (powered() ? [.2, 1, .55, 1] : d > .4 ? [.9, .3, .1, .5] : [.3, .12, .08]) : slabs(x, z) } return y > 2.98 ? [.2, .21, .2] : wall(Math.abs(x) > 2.55 ? z : x, y) }
    if (len(x - room.ball.x, y - .22, z - room.ball.z) < .24) return [.85, .2, .13];
    for (const c of room.crates) if (Math.abs(x - c[0]) < .37 && Math.abs(z - c[1]) < .37 && y < .72) { const e = v => Math.abs(v) > .26, u = [x - c[0], y - HALF, z - c[1]].filter(e).length; return u > 1 ? [.75, .5, .22] : [.5, .33, .16] }
    if (Math.abs(x - .95) < .08 && Math.abs(y - 1.3) < .11 && z < 2.38) return room.on ? [1, .75, .3, .9] : [.35, .3, .25];
    return Math.abs(z - 2.5) < .06 && Math.abs(x - 1.2 * room.open) < .61 && y < 2.12 ? (Math.floor((x - 1.2 * room.open + y) / .22) & 1 && y > .3 && y < .75 ? [.12, .12, .1] : [.75, .55, .1]) : wall(x, y);
  },
  lights: () => [...(room.on ? [{ p: [1.4, 2.7, -.6], c: [1, .8, .5], w: 1.5, sh: 1 }] : []), { p: [.4, 2, 5], c: [1.3, .25, .2], w: 1.1, sh: 1 }],
  walkBy: roomWalk,
  things: () => [{ p: [1.2 * room.open, 1.15, 2.45], say: room.want ? 'Close the door' : powered() ? 'Open the door' : 'Door: no power', act() { if (!powered() && !room.want) { room.note = 'The door has no power. Push a crate onto the plate on the floor.'; room.noteT = 4 } else { room.want = room.want ? 0 : 1; room.note = '' } } }, { p: [.95, 1.3, 2.35], say: room.on ? 'Switch the lamp off' : 'Switch the lamp on', act() { room.on = !room.on } }],
  boxes: () => [...room.crates.map(c => [c[0] - HALF, 0, c[1] - HALF, c[0] + HALF, 2 * HALF, c[1] + HALF, '#ffb224']), [room.ball.x - .22, 0, room.ball.z - .22, room.ball.x + .22, .44, room.ball.z + .22, '#ff5a46'], ...(room.open < .85 ? [[-.6 + 1.2 * room.open, 0, 2.42, .6, 2.1, 2.58, '#39ffa0']] : []), [-2.7, 0, 2.4, -.6, 3, 2.6, '#4cc3ff'], [.6, 0, 2.4, 2.7, 3, 2.6, '#4cc3ff']],
  tick(dt) {
    let live = false; const was = room.open; room.open = cl(room.open + Math.sign(room.want - room.open) * dt / .9);
    if (Math.abs(room.want - room.open) < .001) room.open = room.want; if (room.open < was && over(sq(me.x, me.z, RAD), [-.6, 2.3, .6, 2.7])) { room.open = was; room.want = 1 } if (room.open !== was) live = true;
    const b = room.ball, d = len(b.x - me.x, b.z - me.z); if (me.on && d < RAD + .24) { const q = Math.max(d, .01); b.vx = (b.x - me.x) / q * 3; b.vz = (b.z - me.z) / q * 3 }
    if (len(b.vx, b.vz) > .05) { for (const ax of [0, 1]) { const nx = b.x + (ax ? 0 : b.vx * dt), nz = b.z + (ax ? b.vz * dt : 0), bb = sq(nx, nz, .22); if ([...solids(), ...room.crates.map(c => sq(c[0], c[1], HALF))].some(o => over(bb, o))) { if (ax) b.vz *= -.7; else b.vx *= -.7 } else { b.x = nx; b.z = nz } } const f = Math.exp(-1.1 * dt); b.vx *= f; b.vz *= f; live = true } else b.vx = b.vz = 0;
    if (room.noteT > 0) { room.noteT -= dt; if (room.noteT <= 0) room.note = '' } return live;
  },
  build: ['Push a crate onto the round plate, then open the door. Kick the ball. Switch the lamp off and use the one in your hand.', 'Turn on “Show hit boxes” to see what the program really compares.'], cases: [3, 5, 7, 13, 18, 19, 31],
  guide: [
   ['A hit box', 'The drawn shape can be complicated. For touching, use a simple box around it: smallest and largest x, y and z. Two boxes overlap if they overlap on every axis: a.min < b.max and b.min < a.max, for x and for z. Start with that function, and test it on paper with two boxes that only touch.'],
   ['Walk one axis at a time', 'Move in x. If your box now overlaps a wall, undo it. Then do the same in z. That is why you slide: only the blocked part of the step is lost. Compare with case 13, which pushes you out along the normal.'],
   ['Push', 'If your box overlaps a crate, try to move the crate by the same step. Ask the same question for the crate: does it now overlap a wall or another crate? If yes, nobody moves. So two crates in a row don’t move, which is a rule that you can change.'],
   ['A door is a small state machine', 'Two numbers: what it wants (0 or 1) and how far open it is. In each step the second goes towards the first. The wall and the hit box read the same number, so what you see and what stops you always agree. A door must not close on somebody: if your box is in the way, it opens again.'],
   ['Use what you look at', 'For each usable thing: the direction to it, made unit length, and the dot product with your view. Take the best above 0.9 and within reach (case 13). Show its name before the key is pressed (case 31).'],
   ['Light that moves', 'If only a lamp moves, light the stored surfaces again (cases 5 and 6). If a crate or the door moves, the surfaces are old too, so cast again. Several lamps: add them. Each needs its own shadow ray, so measure what a third lamp costs.'],
   ['Prove it', 'Write checks: a crate never overlaps a wall after 1,000 random pushes. The plate has power exactly if a crate lies on it. Walking for ten seconds into a corner leaves you inside the room.']] };

/* ---------- light bikes ---------- */
const AR = 12, DIR = [[0, 1], [1, 0], [0, -1], [-1, 0]], arena = { bikes: [], play: false, view: 'Behind', acc: 0, yaw: 0, cx: 0, cz: 0, won: 0, lost: 0, say: '', wait: 0 };
function newRound(play) {
  arena.play = play; arena.acc = 0; arena.wait = 0; arena.say = play ? 'Turn left and right. Don’t touch any trail.' : 'They ride by themselves. Press Start to take the green one.';
  arena.bikes = [[0, -9, 0, [.15, 1, .6]], [-8, 8, 1, [1, .55, .1]], [8, 6, 2, [.95, .2, .55]]].map(([x, z, d, c], i) => ({ x, z, d, c, me: play && !i, alive: true, trail: [[x, z, x, z]] })); arena.yaw = 0;
}
// How far can one go from (x, z) in direction d? Both for deciding and for crashing.
function ahead(x, z, d) {
  const [dx, dz] = DIR[d]; let best = AR - (dx ? x * dx : z * dz);
  for (const b of arena.bikes) for (const [a, c, e, f] of b.trail) {
    const along = dx ? [a, e] : [c, f], side = dx ? [c, f] : [a, e], p = dx ? x : z, q = dx ? z : x, g = dx || dz;
    if (Math.min(...side) - .05 > q || Math.max(...side) + .05 < q) continue;
    for (const v of along) { const t = (v - p) * g; if (t > 1e-6 && t < best) best = t }
  }
  return best;
}
function turnBike(b, s) { const t = b.trail[b.trail.length - 1]; if (!b.alive || len(t[2] - t[0], t[3] - t[1]) < .3) return; b.d = (b.d + s + 4) % 4; b.trail.push([b.x, b.z, b.x, b.z]) }
function ride(dt) {
  arena.acc += Math.min(dt, .1); const H = 1 / 60;
  while (arena.acc >= H) {
    arena.acc -= H;
    for (const b of arena.bikes) {
      if (!b.alive) continue;
      if (!b.me) { const f = ahead(b.x, b.z, b.d); if (f < .9 + Math.random() * 1.2 || Math.random() < .004) { const l = ahead(b.x, b.z, (b.d + 3) % 4), r = ahead(b.x, b.z, (b.d + 1) % 4); if (Math.max(l, r) > Math.min(f, 6)) turnBike(b, l > r ? -1 : 1) } }
      const v = (b.me && me.keys.up ? 7.5 : 5) * H; if (ahead(b.x, b.z, b.d) <= v + .06) { // half the trail's thickness: never stand exactly on it
        b.alive = false; continue }
      b.x += DIR[b.d][0] * v; b.z += DIR[b.d][1] * v; const t = b.trail[b.trail.length - 1]; t[2] = b.x; t[3] = b.z;
    }
    const alive = arena.bikes.filter(b => b.alive), mine = arena.bikes[0];
    if (arena.play && !arena.wait) { if (!mine.alive) { arena.lost++; arena.wait = 1; arena.say = 'You touched a trail.' } else if (alive.length === 1) { arena.won++; arena.wait = 1; arena.say = 'You are the last one.' } }
    if (!arena.play && alive.length < 2) arena.wait += H; if (!arena.play && arena.wait > 1.5) newRound(false);
  }
  const b = arena.bikes[0], want = b.d * Math.PI / 2, T = 2 * Math.PI, df = want - arena.yaw; arena.yaw += (df - T * Math.round(df / T)) * (1 - Math.exp(-7 * dt)); arena.cx = b.x; arena.cz = b.z;
  return !(arena.play && arena.wait);
}
const HX = [0, 0, 0, 0]; // the nearest hit so far: distance, normal axis, sign
function slab(ox, oy, oz, ix, iy, iz, x0, y0, z0, x1, y1, z1) { // case 18's box test
  let a = (x0 - ox) * ix, b = (x1 - ox) * ix, n = Math.min(a, b), f = Math.max(a, b), ax = 0; a = (y0 - oy) * iy; b = (y1 - oy) * iy; let lo = Math.min(a, b); if (lo > n) { n = lo; ax = 1 } f = Math.min(f, Math.max(a, b));
  a = (z0 - oz) * iz; b = (z1 - oz) * iz; lo = Math.min(a, b); if (lo > n) { n = lo; ax = 2 } f = Math.min(f, Math.max(a, b)); if (n > f || n < .001 || n >= HX[0]) return false; HX[0] = n; HX[1] = ax; return true;
}
S['Light bikes'] = { lamp: [0, 6, 0], at: [0, .6, 0], far: 6, high: 3, m: 0, move: '', own: 1, sway: 0, fog: .06, pow: 0,
  obj: (x, y, z) => 9, shell: (x, y) => y, paint: () => [0, 0, 0],
  trace(ox, oy, oz, dx, dy, dz) {
    const ix = 1 / (dx || 1e-9), iy = 1 / (dy || 1e-9), iz = 1 / (dz || 1e-9); let c = null; HX[0] = 60;
    if (dy < 0) { const t = -oy * iy; if (t > .001) { const x = ox + dx * t, z = oz + dz * t; if (Math.abs(x) < AR + .1 && Math.abs(z) < AR + .1) { HX[0] = t; HX[1] = 1; const l = Math.min(Math.abs(rep(x, 1.5)), Math.abs(rep(z, 1.5))) < .035 + t * .003; c = l ? [.1, .4, .45, .3] : [.05, .07, .08, 0] } } }
    for (const [a, b, d, e] of [[-AR - .2, -AR - .2, AR + .2, -AR], [-AR - .2, AR, AR + .2, AR + .2], [-AR - .2, -AR, -AR, AR], [AR, -AR, AR + .2, AR]]) if (slab(ox, oy, oz, ix, iy, iz, a, 0, b, d, 1, e)) { const y = oy + dy * HX[0]; c = y > .86 ? [.3, .8, .9, .9] : [.06, .1, .12, .05] }
    for (const b of arena.bikes) {
      const k = b.alive ? 1 : .3; for (const t of b.trail) if (slab(ox, oy, oz, ix, iy, iz, Math.min(t[0], t[2]) - .03, .04, Math.min(t[1], t[3]) - .03, Math.max(t[0], t[2]) + .03, .75, Math.max(t[1], t[3]) + .03)) { const y = oy + dy * HX[0]; c = [b.c[0], b.c[1], b.c[2], (y > .66 ? 1.5 : .55) * k] }
      const s = b.d & 1, [fx, fz] = DIR[b.d], w = .13, bx = (q, r, y0, y1, h) => slab(ox, oy, oz, ix, iy, iz, b.x + fx * q - (s ? r : h), y0, b.z + fz * q - (s ? h : r), b.x + fx * q + (s ? r : h), y1, b.z + fz * q + (s ? h : r));
      if (bx(.05, .42, .3, .52, w)) c = [.5, .52, .55, .05]; if (bx(-.1, .16, .52, .95, w * .8)) c = [.1, .1, .12, .02]; if (bx(.42, .2, .02, .42, .06) || bx(-.38, .2, .02, .42, .06)) c = [b.c[0], b.c[1], b.c[2], .9 * k];
    }
    return c;
  },
  glow: () => arena.bikes.flatMap(b => b.trail.map(t => [t, b.c, b.alive ? 1 : .3])),
  lights: () => arena.bikes.filter(b => b.alive).map(b => ({ p: [b.x + DIR[b.d][0] * 1.4, .5, b.z + DIR[b.d][1] * 1.4], c: b.c, w: .35 })),
  tick: ride,
  boxes: () => arena.bikes.flatMap(b => { const s = b.d & 1, h = '#' + b.c.map(v => Math.round(v * 255).toString(16).padStart(2, '0')).join(''); return [[b.x - (s ? .6 : .13), 0, b.z - (s ? .13 : .6), b.x + (s ? .6 : .13), .95, b.z + (s ? .13 : .6), h], ...b.trail.slice(-3).map(t => [Math.min(t[0], t[2]) - .05, 0, Math.min(t[1], t[3]) - .05, Math.max(t[0], t[2]) + .05, .75, Math.max(t[1], t[3]) + .05, h])] }),
  cam() {
    if (arena.view === 'Above') { FW[0] = 0; FW[1] = -1; FW[2] = 0; RI[0] = 1; RI[1] = RI[2] = 0; UP[0] = UP[1] = 0; UP[2] = 1; const a = cv.width / cv.height; E[0] = 0; E[1] = 12.6 / Math.min(TF(a) * a, TF(a)); E[2] = 0; return }
    const own = arena.view === 'From the bike', y = arena.yaw + (arena.play ? 0 : Math.sin(performance.now() / 4000) * .8), sa = Math.sin(y), ca = Math.cos(y), p = own ? -.12 : -.27, sb = Math.sin(p), cb = Math.cos(p), b = own ? -.25 : 3.4;
    FW[0] = sa * cb; FW[1] = sb; FW[2] = ca * cb; RI[0] = ca; RI[1] = 0; RI[2] = -sa; UP[0] = -sa * sb; UP[1] = cb; UP[2] = -ca * sb; E[0] = cl(arena.cx - sa * b, -AR + .2, AR - .2); E[1] = own ? 1.05 : 1.9; E[2] = cl(arena.cz - ca * b, -AR + .2, AR - .2);
  },
  build: ['Turn with the arrow keys or A and D, or with the two large buttons. Up is faster. Whoever touches a trail or the wall is out.', 'Change the floor to Mirror, and look at it from above.'], cases: [3, 9, 13, 17, 18, 19, 27, 31],
  guide: [
   ['The state fits on one card', 'A bike: place, direction (one of four), colour, alive or not. A trail: a list of straight pieces, each with a beginning and an end. The last piece grows with the bike. Write the rules as functions of this state, without any drawing. You can test them, and even play with printed numbers.'],
   ['Fixed steps', 'Move in steps of 1/60 second, however long a frame takes. Then the same key presses always give the same game (module G5). At 5 metres a second one step is 8 cm.'],
   ['A turn is a press', 'Turning happens once for each press and not while the key is down (case 19). A turn ends the piece and begins a new one. Two turns in one step would put the bike into its own trail, so allow the next turn only after 30 cm.'],
   ['One question for everything', 'How far can I go in this direction until something is in the way? Every trail runs along x or z, so each piece needs only comparisons, no square root. If the answer is smaller than the next step plus a small margin, you crash. The margin matters. The first version of this demo had none. All bikes move in equal steps, so now and then one landed exactly on a trail, at distance 0. The next question then ignored that trail, and the bike rode through. It looked right for minutes. A check over 150 games found it. Because you compare the whole way and not only the end, no speed can jump over a trail. Case 13 calls that mistake tunnelling.'],
   ['Opponents', 'Ask the same question for left, straight and right. If straight is short, take the longer side. Sometimes turn at random, or they are easy to predict. A better one also counts how much room is left behind a turn, by a search over the free fields (F4, breadth-first search).'],
   ['Draw boxes, don’t march', 'Trails are thin boxes. The exact test of case 18 costs a few operations for each box, and marching along a thin wall costs many steps. Here that is the difference between a game and a slide show.'],
   ['Make it glow', 'A trail gives light itself: add its colour without asking any lamp. The light on the floor: find the nearest point of each piece, and let the light fall with the square of the distance to it. That makes a long lamp out of a line. Then add the glow of case 17, and the floor reflects it all (case 9).'],
   ['The camera follows late', 'The bike turns at once and the camera needs a moment. In each frame go a share of the way, 1 − e^(−7 × time), and go the short way round (cases 27 and 31).'],
   ['Prove it', 'Checks to write: a bike that drives straight at a trail stops before it at any speed from 1 to 1,000. Two parallel trails 20 cm apart don’t touch. In a thousand games between opponents every game ends, and no two trails cross.']] };
newRound(false);

let sc = S['Ball and ring'], name = 'Ball and ring', m = sc.m, cols = 80, quick = 0, view = 'Lit', shape = true, only = true, floor = 'Wet', auto = still ? 'Nothing' : 'Lamp', turn = 0, high = sc.high, far = sc.far, fogK = 0, power = 1, tint = 'Warm';
let G = null, M = null, lamp = [...sc.lamp], geoN = 0, lightN = 0, geoMs = 0;
const TINT = { Warm: [1, .84, .6], White: [.95, .95, 1], Cold: [.5, .8, 1.15], Red: [1.25, .22, .16], Green: [.35, 1.15, .6] };
const CH = Array.from({ length: 95 }, (_, i) => String.fromCharCode(32 + i)), RAMP = ' .:-=+*#%@', ALL95 = CH.map((_, i) => i);

/* ---------- camera ---------- */
const E = [0, 0, 0], FW = [0, 0, 1], RI = [1, 0, 0], UP = [0, 1, 0];
const me = { on: false, x: 0, z: 0, yaw: 0, pitch: 0, hand: true, keys: {}, moved: 0 }, EYE = 1.55;
function camera() {
  if (sc.cam) return sc.cam();
  if (me.on) { // first person: position and two angles, as in case 3
    const sa = Math.sin(me.yaw), ca = Math.cos(me.yaw), sb = Math.sin(me.pitch), cb = Math.cos(me.pitch);
    FW[0] = sa * cb; FW[1] = sb; FW[2] = ca * cb; RI[0] = ca; RI[1] = 0; RI[2] = -sa; UP[0] = -sa * sb; UP[1] = cb; UP[2] = -ca * sb; E[0] = me.x; E[1] = EYE; E[2] = me.z;
    if (me.hand) for (let i = 0; i < 3; i++) lamp[i] = E[i] + RI[i] * .5 + FW[i] * .25 + (i === 1 ? .1 : 0);
    return;
  }
  const a = turn, l = len(far, high), sb = -high / l, cb = far / l;
  FW[0] = Math.sin(a) * cb; FW[1] = sb; FW[2] = Math.cos(a) * cb; RI[0] = Math.cos(a); RI[1] = 0; RI[2] = -Math.sin(a);
  UP[0] = -Math.sin(a) * sb; UP[1] = cb; UP[2] = -Math.cos(a) * sb; for (let i = 0; i < 3; i++) E[i] = sc.at[i] - FW[i] * l;
  if (sc.room) { E[0] = cl(E[0], sc.room[0], sc.room[1]); E[1] = Math.min(E[1], sc.room[2]); if (sc.room[3]) E[2] = Math.max(E[2], sc.room[3]) }
}

/* ---------- surfaces: march each ray, and store what it finds ---------- */
const scene = (x, y, z) => Math.min(sc.obj(x, y, z, m), sc.shell(x, y, z));
function hit(ox, oy, oz, dx, dy, dz, k, A) {
  if (sc.trace) {
    const c = sc.trace(ox, oy, oz, dx, dy, dz), j = k * 3; A.N[j] = A.N[j + 1] = A.N[j + 2] = 0; if (!c) { A.T[k] = 99; A.L[k] = A.C[j] = A.C[j + 1] = A.C[j + 2] = 0; return 0 }
    const t = HX[0], d = [dx, dy, dz]; A.T[k] = t; A.P[j] = ox + dx * t; A.P[j + 1] = oy + dy * t; A.P[j + 2] = oz + dz * t; A.N[j + HX[1]] = d[HX[1]] > 0 ? -1 : 1; A.C[j] = c[0]; A.C[j + 1] = c[1]; A.C[j + 2] = c[2]; A.L[k] = c[3] || 0; return HX[1] === 1 && A.P[j + 1] < .01 ? 1 : 0;
  }
  let t = .02, h = 1, i = 0;
  for (; i < 110; i++) { h = scene(ox + dx * t, oy + dy * t, oz + dz * t); if (h < .0012 * t + .0004) break; t += h; if (t > 24) break }
  const j = k * 3;
  if (t > 24) { A.T[k] = 99; A.L[k] = 0; A.C[j] = A.C[j + 1] = A.C[j + 2] = A.N[j] = A.N[j + 1] = A.N[j + 2] = 0; return 0 }
  const x = ox + dx * t, y = oy + dy * t, z = oz + dz * t, e = .0015;
  const nx = scene(x + e, y, z) - scene(x - e, y, z), ny = scene(x, y + e, z) - scene(x, y - e, z), nz = scene(x, y, z + e) - scene(x, y, z - e), l = len(nx, ny, nz) || 1, c = sc.paint(x, y, z, sc.obj(x, y, z, m), m);
  A.P[j] = x; A.P[j + 1] = y; A.P[j + 2] = z; A.N[j] = nx / l; A.N[j + 1] = ny / l; A.N[j + 2] = nz / l; A.C[j] = c[0]; A.C[j + 1] = c[1]; A.C[j + 2] = c[2]; A.T[k] = t; A.L[k] = c[3] || 0;
  return Math.abs(y) < .012 && ny / l > .9 && (!sc.floor || sc.floor(x)) && sc.obj(x, y, z, m) > .01 ? 1 : 0;
}
const buf = n => ({ P: new Float32Array(n * 3), N: new Float32Array(n * 3), C: new Float32Array(n * 3), T: new Float32Array(n), L: new Float32Array(n) });
let lastSize = '';
// The arena is drawn anew all the time, so it takes as many columns as this device can manage (case 20).
let fitN = 64, fitT = 0; const fit = () => { const ms = geoMs + (light.ms || 0), now = performance.now(); if (now - fitT > 700) { fitT = now; if (ms > 42 && fitN > (cv.clientWidth < 600 ? 40 : 64)) fitN -= 8; else if (ms < 20 && fitN < Math.max(cols, 80)) fitN += 8 } return fitN };
function size() {
  if (!cv.clientWidth) return; const w = cv.clientWidth, c = sc.own ? fit() : quick ? Math.min(cols, w < 600 ? 48 : 72) : cols, d = Math.min(devicePixelRatio || 1, 2.5), h = w * (w < 600 ? .86 : .5);
  const cw = Math.max(4, Math.round(w * d / c)), ch = Math.round(cw * 1.8), rows = Math.max(8, Math.round(h * d / ch)), key = [c, cw, ch, rows].join();
  if (key !== lastSize) { lastSize = key; cv.width = cw * c; cv.height = ch * rows; cv.style.height = 'auto'; masks(cw, ch) }
  geometry(c, rows, cw, ch); light();
}
const old = new Map();
function masks(w, h) { // the ink of every character, and its six numbers (case 2)
  const kk = w + 'x' + h; if (old.has(kk)) { M = old.get(kk); M.memo.fill(-1); return }
  const c = el('canvas', { width: w, height: h }), x = c.getContext('2d', { willReadFrequently: true });
  x.font = `600 ${Math.round(h * .86)}px "JetBrains Mono",monospace`; const s = Math.min(1.15, w / x.measureText('M').width), a = [], v = [], mx = new Array(6).fill(1e-6);
  for (const t of CH) {
    x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, w, h); x.setTransform(s, 0, 0, 1, w / 2, h * .76); x.textAlign = 'center'; x.fillStyle = '#fff'; x.fillText(t, 0, 0);
    const d = x.getImageData(0, 0, w, h).data, k = new Uint8Array(w * h), q = new Float32Array(6), n = new Float32Array(6);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const b = d[(j * w + i) * 4 + 3], z = Math.min(2, j * 3 / h | 0) * 2 + (i * 2 / w | 0); k[j * w + i] = b; q[z] += b / 255; n[z]++ }
    for (let z = 0; z < 6; z++) { q[z] /= n[z]; mx[z] = Math.max(mx[z], q[z]) } a.push(k); v.push(q);
  }
  v.forEach(q => q.forEach((_, z) => q[z] /= mx[z])); M = { a, v, w, h, memo: new Int16Array(262144).fill(-1) }; old.set(kk, M);
}
const TF = asp => asp < 1.4 ? .5 : .42;
function geometry(c, rows, cw, ch) {
  camera(); const t0 = performance.now(), W = c * 2, H = rows * 3, n = W * H, asp = c * cw / (rows * ch), tf = TF(asp), keep = G && G.n === n, A = keep ? G.A : buf(n), B = keep ? G.B : buf(n), R = keep ? G.R.fill(0) : new Float32Array(n);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const k = j * W + i, sx = ((i + .5) / W * 2 - 1) * asp * tf, sy = (1 - (j + .5) / H * 2) * tf, l = len(sx, sy, 1), dx = (RI[0] * sx + UP[0] * sy + FW[0]) / l, dy = (UP[1] * sy + FW[1]) / l, dz = (RI[2] * sx + UP[2] * sy + FW[2]) / l;
    if (hit(E[0], E[1], E[2], dx, dy, dz, k, A)) { R[k] = .16 + .84 * (1 + dy) ** 5; hit(A.P[k * 3], .004, A.P[k * 3 + 2], dx, -dy, dz, k, B) }
  }
  geoN++; geoMs = performance.now() - t0; G = { A, B, R, W, H, rows, n, c };
}

/* ---------- light, reflections, characters ---------- */
const sh = [0, 0, 0];
function shade(A, k, ex, ey, ez, shadow) {
  const i = k * 3; if (A.T[k] > 24) { sh[0] = sh[1] = sh[2] = 0; return }
  const x = A.P[i], y = A.P[i + 1], z = A.P[i + 2], nx = A.N[i], ny = A.N[i + 1], nz = A.N[i + 2];
  const vx = ex - x, vy = ey - y, vz = ez - z, v = len(vx, vy, vz) || 1, am = .05 + .035 * ny, fd = Math.exp(-fogK * A.T[k]), em = A.L[k] * 1.6;
  let r = am * .8 + em, g = am + em, b = am * 1.15 + em, r2 = 0, g2 = 0, b2 = 0;
  for (const q of LIGHTS) {
    let lx = q.p[0] - x, ly = q.p[1] - y, lz = q.p[2] - z; const D = len(lx, ly, lz) || 1; lx /= D; ly /= D; lz /= D;
    const nl = nx * lx + ny * ly + nz * lz; if (nl <= 0) continue; let s = 1; const f0 = 12 * q.w / (1 + .75 * D * D); if (f0 * nl < .004) continue;
    if (shadow && q.sh) { let t = .04; for (let i = 0; i < 34 && t < D - .05; i++) { const h = sc.obj(x + lx * t + nx * .01, y + ly * t + ny * .01, z + lz * t + nz * .01, m); if (h < .002) { s = 0; break } s = Math.min(s, 14 * h / t); t += Math.max(h, .03) } if (!s) continue }
    const hx = lx + vx / v, hy = ly + vy / v, hz = lz + vz / v, hl = len(hx, hy, hz) || 1, f = f0 * s, sp = Math.max(0, (nx * hx + ny * hy + nz * hz) / hl) ** 48 * .7 * f;
    r += nl * f * q.c[0]; g += nl * f * q.c[1]; b += nl * f * q.c[2]; r2 += sp * q.c[0]; g2 += sp * q.c[1]; b2 += sp * q.c[2];
  }
  for (const [t, c, w] of LINES) { // a line that glows: the nearest point of it is the lamp
    const ax = t[2] - t[0], az = t[3] - t[1], u = cl(((x - t[0]) * ax + (z - t[1]) * az) / (ax * ax + az * az || 1)), dx = x - t[0] - ax * u, dz = z - t[1] - az * u, d2 = dx * dx + dz * dz; if (d2 > 16) continue;
    const f = w * 1.5 / (.12 + d2) * (ny > .5 ? 1 : .35); r2 += f * c[0] * .055; g2 += f * c[1] * .055; b2 += f * c[2] * .055;
  }
  sh[0] = (A.C[i] * r + r2) * fd + .035 * (1 - fd); sh[1] = (A.C[i + 1] * g + g2) * fd + .05 * (1 - fd); sh[2] = (A.C[i + 2] * b + b2) * fd + .055 * (1 - fd);
}
let LIGHTS = [], LINES = [];
const tone = v => (v / (1 + v * .8)) ** (1 / 2.2);
let F = null, img = null, pool = null, showBoxes = false;
function light() {
  if (!G) return; const t0 = performance.now(), { A, B, R, W, rows, n, c } = G; if (!F || F.length !== n * 3) F = new Float32Array(n * 3);
  LIGHTS = [{ p: lamp, c: TINT[tint], w: power * (me.on && me.hand ? (sc.hand || 8) / 12 : 1), sh: 1 }, ...(sc.lights?.() || [])].filter(q => q.w > 0); LINES = sc.glow?.() || [];
  for (let k = 0; k < n; k++) {
    const i = k * 3;
    if (view === 'Colour') for (let q = 0; q < 3; q++) F[i + q] = A.C[i + q] ** .6;
    else if (view === 'Normal') for (let q = 0; q < 3; q++) F[i + q] = A.T[k] > 24 ? 0 : A.N[i + q] * .5 + .5;
    else if (view === 'Depth') F[i] = F[i + 1] = F[i + 2] = cl(1.3 - A.T[k] / (far * 1.75));
    else {
      shade(A, k, E[0], E[1], E[2], true); let r = sh[0], g = sh[1], b = sh[2];
      if (R[k] && floor !== 'Dry') { const mi = floor === 'Mirror'; shade(B, k, A.P[i], A.P[i + 1], A.P[i + 2], mi); const f = mi ? .97 : Math.min(.85, R[k] * 2.6); if (mi) r = g = b = 0; else { r *= .4; g *= .4; b *= .4 } r += sh[0] * f; g += sh[1] * f; b += sh[2] * f }
      F[i] = tone(r); F[i + 1] = tone(g); F[i + 2] = tone(b);
    }
  }
  const { w, h, a, v, memo } = M, ink = i => v[i].reduce((s, x) => s + x, 0), ramp = pool && [...pool].sort((x, y) => ink(x) - ink(y));
  if (!img || img.width !== cv.width || img.height !== cv.height) img = cx.createImageData(cv.width, cv.height);
  const px = img.data, Z = new Float32Array(6);
  for (let j = 0; j < rows; j++) for (let i = 0; i < c; i++) {
    let r = 0, g = 0, b = 0, mx = 0, sum = 0, best = 0;
    for (let z = 0; z < 6; z++) { const q = ((j * 3 + (z >> 1)) * W + i * 2 + (z & 1)) * 3, L = .3 * F[q] + .59 * F[q + 1] + .11 * F[q + 2]; r += F[q]; g += F[q + 1]; b += F[q + 2]; Z[z] = L; sum += L; if (L > mx) mx = L }
    r /= 6; g /= 6; b /= 6;
    if (shape) {
      let key = 0; for (let z = 0; z < 6; z++) { Z[z] = mx ? cl((Z[z] / mx) ** 2 * mx) : 0; key = key * 8 + Math.min(7, Z[z] * 8 | 0) }
      best = memo[key]; if (best < 0) { let bd = 1e9; for (const s of pool || ALL95) { let d = 0; for (let z = 0; z < 6; z++) { const e = v[s][z] - Z[z]; d += e * e } if (d < bd) { bd = d; best = s } } memo[key] = best }
    } else if (pool) best = ramp[Math.min(ramp.length - 1, sum / 6 * ramp.length | 0)]; else best = RAMP[Math.min(9, sum / 6 * 10 | 0)].charCodeAt(0) - 32;
    if (only) { const q = Math.max(r, g, b, .001), k = (.3 + .7 * q) / q; r *= k; g *= k; b *= k }
    const mk = a[best]; for (let y = 0; y < h; y++) { let o = ((j * h + y) * cv.width + i * w) * 4; for (let x = 0; x < w; x++, o += 4) { const u = only ? mk[y * w + x] / 255 : .42 + mk[y * w + x] / 255 * .95; px[o] = r * u * 255; px[o + 1] = g * u * 255; px[o + 2] = b * u * 255; px[o + 3] = 255 } }
  }
  cx.putImageData(img, 0, 0);
  if (showBoxes && sc.boxes) { // hit boxes, drawn over the picture
    cx.lineWidth = Math.max(1, cv.width * .003); for (const [x0, y0, z0, x1, y1, z1, col] of sc.boxes()) { const P = []; for (let i = 0; i < 8; i++) P.push(onScreen([i & 1 ? x1 : x0, i & 2 ? y1 : y0, i & 4 ? z1 : z0])); cx.strokeStyle = col; cx.beginPath(); for (let i = 0; i < 8; i++) for (const b of [1, 2, 4]) if (!(i & b) && P[i] && P[i | b]) { cx.moveTo(...P[i]); cx.lineTo(...P[i | b]) } cx.stroke() }
  }
  if (view === 'Lit' && power > 0) {
    const dot = (p, r, fill, line) => { if (!p) return; cx.beginPath(); cx.arc(p[0], p[1], cv.width * r, 0, 7); cx.fillStyle = fill; cx.fill(); if (line) { cx.lineWidth = cv.width * .004; cx.strokeStyle = '#ffb224'; cx.stroke() } };
    if (floor === 'Mirror') { // the lamp in the mirror, where the straight line to its image is clear (case 21)
      const t = E[1] / (E[1] + lamp[1]), q = [E[0] + (lamp[0] - E[0]) * t, .01, E[2] + (lamp[2] - E[2]) * t], free = (p, b) => { const w = b.map((x, i) => x - p[i]), D = len(...w); let s = .02; for (let i = 0; i < 80 && s < D - .05; i++) { const h = sc.obj(p[0] + w[0] / D * s, p[1] + w[1] / D * s, p[2] + w[2] / D * s, m); if (h < .004) return false; s += Math.max(h, .01) } return true };
      if ((!sc.floor || sc.floor(q[0])) && free(E, q) && free(q, lamp)) dot(onScreen([lamp[0], -lamp[1], lamp[2]]), .012, '#ffe9b0');
    }
    dot(onScreen(lamp), .014, '#fff3cf', 1);
  }
  lightN++; light.ms = performance.now() - t0;
  $('meter').textContent = `Shapes computed ${geoN} time${geoN > 1 ? 's' : ''}, ${geoMs.toFixed(0)} ms\nLight computed ${lightN} times, ${light.ms.toFixed(0)} ms each`; $('meter').style.whiteSpace = 'pre-line';
}
const dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], view3 = p => { const q = [p[0] - E[0], p[1] - E[1], p[2] - E[2]]; return [dot3(q, RI), dot3(q, UP), dot3(q, FW)] };
function onScreen(p) { const a = cv.width / cv.height, tf = TF(a), [x, y, z] = view3(p); return z < .1 ? null : [(x / z / (a * tf) + 1) / 2 * cv.width, (1 - y / z / tf) / 2 * cv.height] }

/* ---------- walking (case 13): move, then push out of what is too close ---------- */
const near = (x, z) => Math.min(sc.obj(x, .5, z, m), sc.obj(x, 1.2, z, m), sc.shell(x, 1.2, z));
let RAD = .32;
function step(dt) {
  const k = me.keys, f = (k.up ? 1 : 0) - (k.down ? 1 : 0), s = (k.right ? 1 : 0) - (k.left ? 1 : 0), turnBy = (k.tr ? 1 : 0) - (k.tl ? 1 : 0); if (!f && !s && !turnBy) return false;
  dt = Math.min(dt, .1); me.yaw += turnBy * 1.8 * dt; const l = Math.max(1, len(f, s)), v = 2.2 * dt / l;
  if (sc.walkBy) { sc.walkBy((f * Math.sin(me.yaw) + s * Math.cos(me.yaw)) * v, (f * Math.cos(me.yaw) - s * Math.sin(me.yaw)) * v); return true }
  let x = me.x + (f * Math.sin(me.yaw) + s * Math.cos(me.yaw)) * v, z = me.z + (f * Math.cos(me.yaw) - s * Math.sin(me.yaw)) * v;
  for (let i = 0; i < 6; i++) { const d = near(x, z); if (d >= RAD) break; const gx = near(x + .002, z) - near(x - .002, z), gz = near(x, z + .002) - near(x, z - .002), g = len(gx, gz) || 1; x += gx / g * (RAD - d + .001); z += gz / g * (RAD - d + .001) }
  if (near(x, z) >= RAD - .01 && (!sc.floor || sc.floor(x + .2)) && len(x, z) < 11) { me.x = x; me.z = z }
  return true;
}
function walkMode(on) {
  me.on = on; pad.hidden = !on; camRow.forEach(e => e.hidden = on); hands.hidden = !on; me.keys = {};
  if (on) { setAuto('Nothing'); me.x = sc.start ? sc.start[0] : sc.at[0]; me.z = sc.start ? sc.start[1] : sc.at[2] - sc.far * .95; me.yaw = 0; me.pitch = -.08; cv.setAttribute('tabindex', '0') } else lamp = [...sc.lamp];
  autos.hidden = on; askAll();
}

/* ---------- controls ---------- */
let q1 = 0, q2 = 0, down = false, seen = true;
const ask = () => { if (!q1) q1 = requestAnimationFrame(() => { q1 = 0; light() }) }, askAll = () => { if (!q2) q2 = requestAnimationFrame(() => { q2 = 0; size() }) };
function drag(e) { // keep the lamp's distance from the camera, and move it across the view
  const b = cv.getBoundingClientRect(), a = cv.width / cv.height, tf = TF(a), z = Math.max(1, view3(lamp)[2]), x = ((e.clientX - b.left) / b.width * 2 - 1) * a * tf * z, y = (1 - (e.clientY - b.top) / b.height * 2) * tf * z;
  for (let i = 0; i < 3; i++) lamp[i] = E[i] + RI[i] * x + UP[i] * y + FW[i] * z; lamp[1] = Math.max(.12, lamp[1]); ask();
}
let from = null;
cv.onpointerdown = e => { if (me.on) { from = [e.clientX, e.clientY, me.yaw, me.pitch]; cv.setPointerCapture(e.pointerId); cv.focus({ preventScroll: true }); return } if (auto === 'Lamp') setAuto('Nothing'); down = true; cv.setPointerCapture(e.pointerId); drag(e) };
cv.onpointermove = e => { if (from) { const w = cv.clientWidth; me.yaw = from[2] - (e.clientX - from[0]) / w * 1.8; me.pitch = cl(from[3] + (e.clientY - from[1]) / w * 1.4, -.9, .9); quick = 1; me.moved = performance.now(); askAll() } else if (down) drag(e) };
cv.onpointerup = cv.onpointercancel = () => { down = false; from = null };
cv.addEventListener('touchmove', e => { if (down || from) e.preventDefault() }, { passive: false });
const row = (label, ...k) => { const r = el('div', { className: 'row' }, ...(label ? [el('span', { textContent: label })] : []), ...k); r.style.margin = '0'; return r };
const group = (label, items, cur, fn) => { const bs = items.map(t => el('button', { textContent: t, ariaPressed: t === cur, onclick() { bs.forEach(b => b.ariaPressed = b === this); fn(t) } })), r = row(label, ...bs); r.pick = t => bs.forEach(b => b.ariaPressed = b.textContent === t); return r };
const slide = (label, min, max, get, set, all) => {
  const i = el('input', { type: 'range', min, max, step: (max - min) / 100, value: get(), ariaLabel: label }), t = el('span', { textContent: label }), l = el('label', { className: 'dsl' }, t, i);
  i.oninput = () => { set(+i.value); if (all) { quick = 1; askAll() } else ask() }; i.onchange = () => { if (all) { quick = auto === 'Camera' ? 1 : 0; askAll() } };
  l.sync = () => i.value = get(); l.name = x => { t.textContent = x; i.ariaLabel = x }; return l;
};
const sl = { move: slide(sc.move, 0, 1, () => m, v => m = v, 1), turn: slide('Turn', -.8, .8, () => turn, v => turn = v, 1), high: slide('Height', .1, 2.6, () => high, v => high = v, 1), far: slide('Distance', 3, 8, () => far, v => far = v, 1), pow: slide('Lamp', .2, 3, () => power, v => power = v), fog: slide('Fog', 0, .5, () => fogK, v => fogK = v) };
const about = el('div', { className: 'dabout' });
const KEY = { w: 'up', ArrowUp: 'up', s: 'down', ArrowDown: 'down', a: 'left', d: 'right', ArrowLeft: 'tl', ArrowRight: 'tr', q: 'tl' };
const typing = e => /INPUT|TEXTAREA|SELECT/.test(e.target.tagName) && e.target.type !== 'range';
// What are you looking at? The best dot product above 0.85, within reach (case 13).
function target() { if (!me.on || !sc.things) return null; camera(); let best = null, bc = .85; for (const t of sc.things()) { const v = t.p.map((q, i) => q - E[i]), l = len(...v), c = dot3(v, FW) / l; if (l < 2.6 && c > bc) { bc = c; best = t } } return best }
const useIt = () => { const t = target(); if (t) { t.act(); quick = 1; me.moved = performance.now(); size() } };
const steer = s => { if (sc.own && arena.play) turnBike(arena.bikes[0], s) };
addEventListener('keydown', e => { if (!cv.clientWidth || typing(e) || e.ctrlKey || e.metaKey || e.altKey) return; const l = e.key.toLowerCase(); if (sc.own && arena.play) { if (!e.repeat && (l === 'a' || e.key === 'ArrowLeft')) steer(-1); if (!e.repeat && (l === 'd' || e.key === 'ArrowRight')) steer(1); if (/^Arrow/.test(e.key)) e.preventDefault(); if (l === 'w' || e.key === 'ArrowUp') me.keys.up = 1 } else if (l === 'e' && !e.repeat) useIt() });
addEventListener('keydown', e => { const k = KEY[e.key] || KEY[e.key.toLowerCase()]; if (me.on && k && cv.clientWidth && !typing(e) && !e.ctrlKey && !e.metaKey && !e.altKey) { me.keys[k] = 1; e.preventDefault() } });
addEventListener('keyup', e => { const k = KEY[e.key] || KEY[e.key.toLowerCase()]; if (k) me.keys[k] = 0 }); addEventListener('blur', () => me.keys = {});
const pad = el('div', { className: 'dpad', hidden: true }, ...[['Turn left', 'tl', '↺'], ['Forward', 'up', '↑'], ['Turn right', 'tr', '↻'], ['Left', 'left', '←'], ['Back', 'down', '↓'], ['Right', 'right', '→']].map(([n, k, t]) => { const b = el('button', { textContent: t, ariaLabel: n }); b.onpointerdown = e => { e.preventDefault(); b.setPointerCapture(e.pointerId); me.keys[k] = 1 }; b.onpointerup = b.onpointercancel = b.onlostpointercapture = () => me.keys[k] = 0; b.oncontextmenu = e => e.preventDefault(); return b }));
const padNote = el('p', { className: 'src', textContent: 'Hold a button, or use W A S D and the arrow keys. Drag the picture to look around. The picture gets sharp when you stop.' }); pad.append(padNote);
const camRow = [sl.turn, sl.high, sl.far], useB = el('button', { className: 'duse', textContent: 'Use (E)', onclick: useIt }), info = el('p', { className: 'dinfo', role: 'status' });
const startB = el('button', { className: 'go', textContent: 'Start', onclick() { me.keys = {}; newRound(true); startB.textContent = 'New round'; cv.scrollIntoView({ block: 'start' }) } }), big = (t, s, n) => { const b = el('button', { textContent: t, ariaLabel: n }); b.onpointerdown = e => { e.preventDefault(); steer(s) }; b.onclick = e => { if (!e.detail) steer(s) }; return b };
const bikePad = el('div', { className: 'dbike', hidden: true }, big('↰', -1, 'Turn left'), startB, big('↱', 1, 'Turn right')), bikeView = group('View', ['Behind', 'From the bike', 'Above'], 'Behind', t => arena.view = t); bikeView.hidden = true;
const boxB = el('button', { textContent: 'Show hit boxes', ariaPressed: false, onclick() { showBoxes = !showBoxes; boxB.ariaPressed = showBoxes; ask() } }), againB = el('button', { textContent: 'Put everything back', onclick() { room.reset(); walkMode(true) } }), extra = row('', boxB, againB); extra.hidden = true;
function pick(t) {
  const was = me.on; name = t; sc = S[t]; RAD = sc.slim || .32; m = sc.m; lamp = [...sc.lamp]; turn = 0; high = sc.high; far = sc.far; fogK = (sc.fog || 0) * .5; power = sc.pow ?? 1; tint = 'Warm'; geoN = lightN = 0;
  sl.move.name(sc.move); Object.values(sl).forEach(s => s.sync()); tints.pick('Warm'); sl.move.hidden = !sc.move; sl.pow.hidden = !!sc.own; tints.hidden = !!sc.own; modes.hidden = bikePad.hidden = bikeView.hidden = false; bikePad.hidden = bikeView.hidden = !sc.own; modes.hidden = !!sc.own; extra.hidden = !sc.boxes; againB.hidden = !sc.walk; useB.hidden = !sc.things; info.textContent = '';
  if (sc.own) { me.on = false; walkMode(false); camRow.forEach(e => e.hidden = true); autos.hidden = true; newRound(false); startB.textContent = 'Start' } else if (sc.walk || was) { modes.pick('Walk in'); walkMode(true) } else camRow.forEach(e => e.hidden = false), autos.hidden = false; quick = auto === 'Camera' ? 1 : 0; size();
  about.replaceChildren(el('h3', { textContent: `Build it yourself: ${t}` }), el('ul', {}, ...sc.build.map(b => el('li', { textContent: b }))), el('p', {}, 'The cases for it: ', ...sc.cases.flatMap((n, i) => [i ? ', ' : '', el('a', { href: '#case-' + n, textContent: String(n) })]), '. Write it in the ', el('a', { href: '#workshop', textContent: 'workshop' }), ' as a scene of your own. To walk in it: ', el('a', { href: '#case-3', textContent: 'case 3' }), ' for the eye, ', el('a', { href: '#case-13', textContent: 'case 13' }), ' for the steps and the walls.'), ...(sc.guide ? [el('h3', { textContent: 'How to make it, step by step' }), el('p', { textContent: 'This is a project of its own. Write each step in your own files, and run it before you go on.' }), el('ol', { className: 'dguide' }, ...sc.guide.map(([h, t]) => el('li', {}, el('b', { textContent: h + '. ' }), t)))] : []));
}
const setAuto = t => { auto = t; autos.pick(t); const was = quick; quick = t === 'Camera' ? 1 : 0; if (was !== quick) askAll() };
const SETS = { 'All 95': '', 'Dots': ' .,:;\'`"o*', 'Lines': ' /\\|-_=+<>^', 'Letters': ' ABCDEFGHIJKLMNOPQRSTUVWXYZ', '0 and 1': ' 01' };
function use(t) { const k = [...new Set(' ' + t)].map(c => c.charCodeAt(0) - 32).filter(i => i >= 0 && i < 95); pool = k.length > 1 && t ? k : null; if (M) M.memo.fill(-1); light() }
const own = el('input', { type: 'text', id: 'ownset', maxLength: 60, autocapitalize: 'off', autocomplete: 'off', placeholder: 'your own, such as #*+.', ariaLabel: 'Your own characters' });
own.style.cssText = 'width:15em;max-width:100%'; own.oninput = () => { sets.pick(own.value ? '' : 'All 95'); use(own.value) };
const sets = group('Characters', Object.keys(SETS), 'All 95', t => { own.value = ''; use(SETS[t]) }); sets.append(own);
const tints = group('Light', Object.keys(TINT), 'Warm', t => { tint = t; ask() }), autos = group('Moves by itself', ['Lamp', 'Camera', 'Nothing'], auto, t => setAuto(t)), hands = group('Lamp', ['In my hand', 'Stays there'], 'In my hand', t => { me.hand = t === 'In my hand'; if (me.hand) askAll(); else ask() }); hands.hidden = true;
const modes = group('Look', ['From outside', 'Walk in'], 'From outside', t => { walkMode(t === 'Walk in'); if (me.on) cv.scrollIntoView({ block: 'start' }) }); modes.style.margin = '10px 0';
$('views').replaceWith(Object.assign(group('Scene', Object.keys(S), name, pick), { id: 'views' }));
pad.insertBefore(useB, padNote); cv.after(info, bikePad, bikeView, modes, pad, extra); $('opts').append(div2('dsls', ...Object.values(sl)), group('Floor', ['Dry', 'Wet', 'Mirror'], 'Wet', t => { floor = t; ask() }), tints, autos, hands, sets,
  el('details', {}, el('summary', { textContent: 'More: what is stored, and how it is drawn' }), group('Show', ['Lit', 'Colour', 'Normal', 'Depth'], 'Lit', t => { view = t; ask() }), group('', ['Match by shape', 'Match by brightness'], 'Match by shape', t => { shape = t === 'Match by shape'; ask() }), group('', ['48 columns', '80 columns', '120 columns'], '80 columns', t => { cols = parseInt(t); askAll() }), group('', ['Letters only', 'Colour behind'], 'Letters only', t => { only = t === 'Letters only'; ask() })), about);
function div2(c, ...k) { return el('div', { className: c }, ...k) }
pick(name);

/* ---------- time ---------- */
let lw = 0; new ResizeObserver(() => { if (cv.clientWidth && Math.abs(cv.clientWidth - lw) > 2) { lw = cv.clientWidth; size() } }).observe(cv);
new IntersectionObserver(e => seen = e[0].isIntersecting).observe(cv);
document.fonts?.ready.then(() => { if (G) { old.clear(); lastSize = ''; geoN = 0; size() } });
let last = 0, walked = 0;
const tick = t => {
  const dt = (t - walked) / 1000; walked = t;
  if (me.on && cv.clientWidth) {
    if (step(dt)) { quick = 1; me.moved = t; size() }
    else if (quick && !from && t - me.moved > 220) { quick = 0; size() }
  }
  if (sc.tick && cv.clientWidth && seen && (me.on || sc.own)) {
    const live = sc.tick(Math.min(dt, .1)); if (sc.own) { if (live && !quick) quick = 1; if (live) size(); info.textContent = arena.say + (arena.won + arena.lost ? `  Won ${arena.won}, lost ${arena.lost}.` : '') } else { if (live) { quick = 1; me.moved = t; size() } const g = target(); info.textContent = room.note || (g ? 'E: ' + g.say : '') }
  }
  if (seen && cv.clientWidth && !me.on && !sc.own && !down && auto !== 'Nothing') {
    if (auto === 'Lamp' && view === 'Lit' && t - last > Math.max(50, (light.ms || 0) * 3)) { last = t; const s = Math.sin(t / 2100) * sc.sway; lamp = [s, sc.lamp[1] + Math.cos(t / 1050) * .16, sc.lamp[2]]; light() }
    if (auto === 'Camera' && t - last > Math.max(50, (geoMs + (light.ms || 0)) * 1.5)) { last = t; turn = Math.sin(t / 3500) * .75; sl.turn.sync(); size() }
  }
  requestAnimationFrame(tick);
};
requestAnimationFrame(tick);
window.RBDEMO = { scenes: Object.keys(S), me, near, room, arena, push, ride, ahead, newRound, powered, solids, over, sq, roomWalk, useIt, target, S };
}
