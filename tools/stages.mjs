// Checks the stage map: every module that isn't written yet appears in exactly one stage. Run from anywhere: node tools/stages.mjs
import fs from 'node:fs'; import vm from 'node:vm'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), '../relight/'), c = { console }; c.window = c; vm.createContext(c);
for (const f of ['resplan', 'residency', 'hardware', 'projects', 'build', 'data', 'algo3', 'machine', 'chance', 'proof', 'start', 'first', 'hood', 'struct', 'graphs', 'deeper', 'grow', 'tools1', 'tools2', 'tools3', 'db1', 'db2', 'db3', 'svc1', 'svc2', 'svc3', 'ai1', 'code1', 'code2', 'rust1', 'rust2', 'native1', 'gfx1', 'game1', 'examples1', 'examples2', 'tasks1', 'tasks2', 'lastq', 'psq', 'book1', 'book2', 'book3', 'book4', 'book5', 'book6', 'book7', 'book8', 'book9', 'book10', 'book11', 'book12', 'book13', 'book14', 'book15', 'book16', 'book17', 'book18', 'book19', 'book20', 'book21', 'book22', 'book23', 'book24', 'book25', 'book26', 'book27', 'book28', 'book29', 'book30', 'book31', 'book32', 'book33', 'book34', 'book35', 'book36', 'book37', 'book38', 'book39', 'book40', 'project']) vm.runInContext(fs.readFileSync(dir + f + '.js', 'utf8'), c);
const DONE = [...c.RESPLAN.rebuilt, ...c.RESPLAN.modules.filter(m => m.own && !m.staged).map(m => m.id)];
const want = [...c.RESPLAN.modules.map(m => m.id).filter(id => !DONE.includes(id))], got = c.RESPLAN.stages.flatMap(s => s.items), bad = [];
for (const w of want) { const n = got.filter(g => g === w).length; if (n !== 1) bad.push(`${w} appears ${n} times`); }
for (const g of got) if (!want.includes(g)) bad.push(`${g} is not waiting to be written`);
for (const m of c.RESPLAN.modules) if (!m.staged && !c.RES[m.id]) bad.push(m.id + ' has neither a lesson nor a plan');
console.log(bad.length ? bad.join('\n') : `${c.RESPLAN.stages.length} stages cover ${want.length} items once each`); process.exit(bad.length ? 1 : 0);
