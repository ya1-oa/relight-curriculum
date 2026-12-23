// How much of the original generated text is left: node tools/original.mjs
// Compares every lesson and worked example, sentence by sentence, with the first snapshot (commit 48d97ab).
// In a shallow clone, run `git fetch --depth=2000 origin main` first. A sentence that was reworded counts as new.
import fs from 'node:fs'; import vm from 'node:vm'; import path from 'node:path'; import { execFileSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), BASE = '48d97ab', CASES = ['cases', 'cases2', 'cases3', 'cases4', 'cases5'];
const old = f => execFileSync('git', ['show', `${BASE}:relight/${f}.js`], { cwd: root, encoding: 'utf8', maxBuffer: 1e8 }), now = f => fs.readFileSync(path.join(root, 'relight', f + '.js'), 'utf8');
const load = (files, get) => { const c = { console }; c.window = c; vm.createContext(c); for (const f of files) vm.runInContext(get(f), c); return c; };
const sentences = h => (h || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().split(/(?<=[.!?:])\s+/).filter(x => x.split(' ').length > 3), words = a => a.reduce((n, s) => n + s.split(' ').length, 0);
const kept = (a, b) => { const S = new Set(sentences(a)), B = sentences(b); return [words(B.filter(s => S.has(s))), words(B)]; };
const A = load(['residency'], old).RES, B = load(['residency'], now).RES, sum = { modules: [0, 0], cases: [0, 0] };
for (const id in A) { const [k, n] = kept(A[id].lesson + ' ' + A[id].example, B[id].lesson + ' ' + B[id].example); sum.modules[0] += k; sum.modules[1] += n; console.log(`${id}\t${Math.round(100 * k / n)}%\t${k} of ${n} words`); }
const C = load(CASES, old).CASES, D = load(CASES, now).CASES;
for (const c of D) { const [k, n] = kept(C.find(x => x.id === c.id).body, c.body); sum.cases[0] += k; sum.cases[1] += n; if (k < n) console.log(`case ${c.id}\t${Math.round(100 * k / n)}%\t${k} of ${n} words`); }
for (const [k, [a, b]] of Object.entries(sum)) console.log(`${k}: ${a} of ${b} words are original (${Math.round(100 * a / b)}%)`);
const t = Object.values(sum).reduce((x, y) => [x[0] + y[0], x[1] + y[1]]); console.log(`together: ${Math.round(100 * t[0] / t[1])}%`);
