// Checks the stage map: every module and case not yet rebuilt appears in exactly one stage. Run from anywhere: node tools/stages.mjs
import fs from 'node:fs'; import vm from 'node:vm'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), '../relight/'), c = { console }; c.window = c; vm.createContext(c);
for (const f of ['resplan', 'residency', 'hardware']) vm.runInContext(fs.readFileSync(dir + f + '.js', 'utf8'), c);
// Rebuilt on sources that were read (PROGRESS.md keeps this list too).
const DONE = 'F1 F2 F3 F4 P2 B2 B3 B6 C1 C3 C4 R4 R5 R9 X2 Z1 Z1b'.split(' '), CASES = Array.from({ length: 16 }, (_, i) => 'case-' + (20 + i));
const want = [...c.RESPLAN.modules.map(m => m.id).filter(id => !DONE.includes(id)), ...CASES], got = c.RESPLAN.stages.flatMap(s => s.items), bad = [];
for (const w of want) { const n = got.filter(g => g === w).length; if (n !== 1) bad.push(`${w} appears ${n} times`); }
for (const g of got) if (!want.includes(g)) bad.push(`${g} is not waiting to be written`);
for (const m of c.RESPLAN.modules) if (!m.staged && !c.RES[m.id]) bad.push(m.id + ' has neither a lesson nor a plan');
console.log(bad.length ? bad.join('\n') : `${c.RESPLAN.stages.length} stages cover ${want.length} items once each`); process.exit(bad.length ? 1 : 0);
