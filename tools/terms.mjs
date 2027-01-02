// Which technical words does a lesson use before it explains them? node tools/terms.mjs [MODULES in reading order]
// A word counts as explained where it first stands in <b>…</b>. This lists earlier uses, for a person to judge.
import fs from 'fs'; import vm from 'vm';
const c = {}; c.window = c; vm.createContext(c);
for (const f of ['resplan', 'residency', 'hardware', 'projects', 'build', 'data', 'algo3', 'machine', 'chance', 'proof', 'start', 'first', 'hood', 'struct', 'graphs', 'deeper', 'grow', 'tools1', 'tools2', 'tools3', 'db1', 'db2', 'db3', 'svc1', 'svc2', 'svc3', 'ai1', 'code1', 'code2', 'rust1', 'rust2', 'native1', 'gfx1', 'game1', 'examples1', 'examples2', 'tasks1', 'tasks2', 'lastq', 'psq', 'atwork', 'atwork1', 'atwork2', 'atwork3', 'atwork4', 'atwork5', 'atwork6', 'atwork7', 'atwork8', 'atwork9', 'atwork10', 'atwork11', 'book1', 'book2', 'book3', 'book4', 'book5', 'book6', 'book7', 'book8', 'book9', 'book10', 'book11', 'book12', 'book13', 'book14', 'book15', 'book16', 'book17', 'book18', 'book19', 'book20', 'book21', 'book22', 'book23', 'book24', 'book25', 'book26', 'book27', 'book28', 'book29', 'book30', 'book31', 'book32', 'book33', 'book34', 'book35', 'book36', 'book37', 'book38', 'book39', 'book40', 'book41', 'book42', 'book43', 'book44', 'book45', 'book46', 'book47', 'book48', 'book49', 'book50', 'book51', 'book52', 'book53', 'book54', 'book55', 'project']) vm.runInContext(fs.readFileSync(`relight/${f}.js`, 'utf8'), c);
const mods = process.argv.length > 2 ? process.argv.slice(2) : ['S1', 'S2', 'S3', 'F1', 'F1b', 'F2a', 'F2', 'F2b'];
const all = mods.map(m => [m, String(c.RES[m].lesson).replace(/<h3>\d+\. In an employer’s words[\s\S]*?(?=<h3>\d+\. Saying it out loud)/, ' ').replace(/<pre[^>]*>[\s\S]*?<\/pre>/g, ' ')]);
const seen = new Set(); let before = '', n = 0;
for (const [m, t] of all) {
  for (const x of t.matchAll(/<b>([^<]{3,40})<\/b>/g)) {
    const w = x[1].replace(/[.:,?]+$/, '').toLowerCase(); if (seen.has(w) || /[.?!]| (is|are|do|does|the|a) /.test(w)) continue; seen.add(w);
    const text = (before + ' ' + t.slice(0, x.index)).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
    const i = text.search(new RegExp('(^|[^\\p{L}])' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + 's?([^\\p{L}]|$)', 'iu'));
    if (i >= 0) { n++; console.log(`${m}  ${w}: …${text.slice(Math.max(0, i - 50), i + w.length + 30)}…`); }
  }
  before += ' ' + t;
}
console.log(`${seen.size} terms, ${n} used before they are explained`);
