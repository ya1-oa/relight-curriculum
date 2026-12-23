// Runs a lab checker the way the app's in-browser sandbox does, to confirm a lab works there.
// JavaScript labs: the same import rewrite as relight/sandbox.js (no Node url/path, no crypto).
// Python labs: Pyodide with the sandbox's harness; run from a folder where `npm install pyodide@0.27.5`
// has been done.
//
//   node tools/sandbox_test.mjs lab/simpledb/check_simpledb.mjs path/to/simpledb.mjs all
//   node tools/sandbox_test.mjs lab/beta/check_beta.py path/to/beta.py 2
//
// The solution file is copied in under the name the checker expects (the starter's name).
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const [checkPath, yoursPath, ...args] = process.argv.slice(2);
if (!checkPath || !yoursPath) { console.log('usage: node tools/sandbox_test.mjs CHECKER YOUR_FILE [ARGS]'); process.exit(2) }
globalThis.window = { RESCHECK: {} }; globalThis.localStorage = { getItem: () => null, setItem() {} };
new Function(fs.readFileSync(new URL('../relight/sandbox.js', import.meta.url), 'utf8'))();
const { nodeless, HARNESS, PKGS } = window.RSANDBOX, out = [], log = console.log;
const yoursName = path.basename(checkPath).replace(/^check_/, '');
if (checkPath.endsWith('.mjs')) {
  const url = s => 'data:text/javascript;base64,' + Buffer.from(s).toString('base64');
  globalThis.__nodeCrypto = new Proxy({}, { get: (_, k) => () => { throw new Error('crypto.' + String(k) + ' is not available in the sandbox') } });
  globalThis.__yoursURL = url(nodeless(fs.readFileSync(yoursPath, 'utf8')));
  process.argv = ['node', path.basename(checkPath), ...args];
  console.log = console.error = (...a) => out.push(a.join(' '));
  try { await import(url(nodeless(fs.readFileSync(checkPath, 'utf8')))) } catch (e) { out.push('ERROR ' + (e.stack || e)) }
  console.log = log;
} else {
  const { loadPyodide } = createRequire(path.join(process.cwd(), 'noop.js'))('pyodide');
  const py = await loadPyodide();
  const src = fs.readFileSync(checkPath, 'utf8'), pkgs = PKGS.filter(([re]) => re.test(src)).map(([, n]) => n);
  if (pkgs.length) await py.loadPackage(pkgs);
  py.setStdout({ batched: s => out.push(s) }); py.setStderr({ batched: s => out.push(s) });
  py.FS.mkdirTree('/work');
  py.FS.writeFile('/work/' + yoursName, fs.readFileSync(yoursPath, 'utf8'));
  py.FS.writeFile('/work/' + path.basename(checkPath), fs.readFileSync(checkPath, 'utf8'));
  py.runPython(HARNESS);
  try { py.globals.get('_relight_run')('/work', path.basename(checkPath), py.toPy(args)) } catch (e) { out.push('ERROR ' + e.message) }
}
log(out.join('\n'));
const pass = out.filter(l => /^pass\b/.test(l)).length, fail = out.filter(l => /^FAIL\b/.test(l)).length;
log(`\nsandbox: ${pass} pass, ${fail} fail`);
process.exit(fail || !pass ? 1 : 0);
