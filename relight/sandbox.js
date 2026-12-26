// The sandbox: write a lab's code here and run the same checker you would run on your machine.
//
// Python runs in Pyodide (CPython 3.12 compiled to WebAssembly), loaded from jsDelivr the first time
// you press Run. JavaScript labs run as ES modules in a Web Worker, with the few Node built-ins the
// checkers use replaced: node:url and node:path are not needed, and node:crypto is not available
// (pbkv part 3 says so and points you to your own machine). Every run happens in a worker that is
// stopped after a time limit, so an endless loop cannot freeze the page.
//
// Your files are kept by name (the same beta.py serves F1-5 and F1-6), in localStorage under
// relight-code and, inside claude.ai, in your account's database as notes/code-<file>, one document
// per file, so a phone and a computer see the same code. The checkers and starters come from
// window.RESCHECK (rescheck.js and sdbkit.js), so a new lab added there works here unchanged.
{
const PYODIDE = 'https://cdn.jsdelivr.net/pyodide/v0.27.5/full/';
// Parts of the standard library that Pyodide ships as separate packages, and how a checker shows it needs them.
const PKGS = [[/\bsqlite3\b/, 'sqlite3'], [/\b(pbkdf2_hmac|scrypt)\b/, 'hashlib']];
const LIMIT_MS = 120000, KEY = 'relight-code';

// Runs a checker the way `python3 check_x.py ARGS` would. asyncio.run cannot nest inside Pyodide's
// own running loop, and Pyodide has no socketpair, so checkers get a small loop of their own whose
// selector only sleeps until the next timer.
const HARNESS = `
import sys, os, runpy, time, selectors
import asyncio, asyncio.events, asyncio.selector_events
class _RSel(selectors.BaseSelector):
    def __init__(self): self._m = {}
    def register(self, fileobj, events, data=None):
        k = selectors.SelectorKey(fileobj, 0, events, data); self._m[fileobj] = k; return k
    def unregister(self, fileobj): return self._m.pop(fileobj)
    def select(self, timeout=None):
        if timeout and timeout > 0: time.sleep(min(timeout, 5))
        return []
    def close(self): self._m.clear()
    def get_map(self): return self._m
class _RLoop(asyncio.selector_events.BaseSelectorEventLoop):
    def _make_self_pipe(self): pass
    def _close_self_pipe(self): pass
    def _write_to_self(self): pass
def _relight_asyncio_run(main, *, debug=None):
    prev = asyncio.events._get_running_loop()
    asyncio.events._set_running_loop(None)
    loop = _RLoop(_RSel())
    try:
        return loop.run_until_complete(main)
    finally:
        try:
            loop.run_until_complete(loop.shutdown_asyncgens())
        finally:
            loop.close(); asyncio.events._set_running_loop(prev)
asyncio.run = _relight_asyncio_run
# Pyodide has signal.SIGALRM but no alarm(). The checkers use it for a per-check time limit; here the
# page's own limit on the whole run takes its place.
import signal
if not hasattr(signal, 'alarm'): signal.alarm = lambda seconds: 0
def _relight_run(workdir, checker, args):
    os.chdir(workdir)
    sys.argv = [checker] + list(args)
    if workdir not in sys.path: sys.path.insert(0, workdir)
    # hashlib picks up OpenSSL's functions (pbkdf2_hmac, scrypt) only when it is first imported, so if the
    # hashlib package arrived after that, import it again.
    if 'hashlib' in sys.modules and not hasattr(sys.modules['hashlib'], 'pbkdf2_hmac'):
        for m in ('hashlib', 'hmac'): sys.modules.pop(m, None)
    for f in os.listdir(workdir):
        if f.endswith('.py'): sys.modules.pop(f[:-3], None)
    try:
        runpy.run_path(checker, run_name='__main__')
    except SystemExit as e:
        return e.code if isinstance(e.code, int) else (0 if e.code is None else 1)
    return 0
`;

const PY_WORKER = `
let py = null, ready = null;
self.onmessage = async e => {
  const m = e.data, post = (t, s) => postMessage({ t, s });
  try {
    if (!ready) ready = (async () => {
      post('note', 'Loading Python. The first run downloads about 10 MB; after that your browser keeps it.');
      importScripts(${JSON.stringify(PYODIDE)} + 'pyodide.js');
      py = await loadPyodide({ indexURL: ${JSON.stringify(PYODIDE)} });
      py.runPython(${JSON.stringify(HARNESS)});
    })();
    try { await ready } catch (err) {
      ready = null;
      throw new Error('Python didn’t load in this browser (' + String(err && err.message || err).slice(0, 160) + '). Your code is saved. Try again, or use the steps for your own machine below.');
    }
    if (m.pkgs && m.pkgs.length) { post('note', 'Loading ' + m.pkgs.join(', ') + '…'); await py.loadPackage(m.pkgs); }
    py.setStdout({ batched: s => post('out', s) }); py.setStderr({ batched: s => post('out', s) });
    py.FS.mkdirTree('/work');
    for (const n in m.files) py.FS.writeFile('/work/' + n, m.files[n]);
    post('note', 'Running ' + m.cmd + ' …');
    const code = py.globals.get('_relight_run')('/work', m.checker, py.toPy(m.args));
    postMessage({ t: 'done', code });
  } catch (err) { post('error', String(err && err.message || err)); }
};`;

const JS_WORKER = `
self.onmessage = async e => {
  const m = e.data, post = (t, s) => postMessage({ t, s });
  const show = v => typeof v === 'string' ? v : (v instanceof Error ? v.stack || String(v) : (() => { try { return JSON.stringify(v) } catch { return String(v) } })());
  console.log = console.info = console.warn = console.error = (...a) => post('out', a.map(show).join(' '));
  class Exit { constructor(c) { this.code = c } }
  globalThis.process = { argv: ['node', m.checker, ...m.args], env: {}, exitCode: 0, platform: 'browser',
    exit(c) { throw new Exit(c ?? 0) }, stdout: { write: s => post('out', String(s).replace(/\\n$/, '')) },
    hrtime: { bigint: () => BigInt(Math.round(performance.now() * 1e6)) } };
  globalThis.__nodeCrypto = new Proxy({}, { get: (_, k) => () => { throw new Error("crypto." + String(k) + " is Node's crypto module, which the browser sandbox doesn't have. Run this part on your own machine (Node 18 or later).") } });
  try {
    globalThis.__yoursURL = URL.createObjectURL(new Blob([m.yours], { type: 'text/javascript' }));
    post('note', 'Running ' + m.cmd + ' …');
    await import(URL.createObjectURL(new Blob([m.check], { type: 'text/javascript' })));
    postMessage({ t: 'done', code: process.exitCode || 0 });
  } catch (err) {
    if (err instanceof Exit) postMessage({ t: 'done', code: err.code });
    else post('error', show(err));
  }
};`;

// Rewrites a Node ES module so it loads in a browser worker.
function nodeless(src) {
  return String(src)
    .replace(/^import\s*\{[^}]*\}\s*from\s*['"]node:(?:url|path)['"];?[ \t]*$/gm, '')
    .replace(/^import\s*\{([^}]*)\}\s*from\s*['"]node:crypto['"];?/gm, (_, n) => 'const {' + n.replace(/\bas\b/g, ':') + '} = globalThis.__nodeCrypto;')
    .replace(/await import\(\s*pathToFileURL\(\s*resolve\([^)]*\)\s*\)\.href\s*\)/g, 'await import(globalThis.__yoursURL)');
}

// What the sandbox can do for one exercise's script, or why it can't.
function plan(x) {
  const s = x.script; if (!s) return null;
  const chk = window.RESCHECK && window.RESCHECK[s.key] || '', needs = String(s.needs || '').replace(/<[^>]+>/g, '');
  const cmds = [...String(s.run || '').matchAll(/check_\w+\.(?:py|mjs)((?:[ \t]+[\w-]+)*)/g)].map(m => m[1].trim().split(/\s+/).filter(Boolean));
  const base = { file: s.file, yours: s.yours, starter: s.starter && window.RESCHECK[s.starter] || '', check: chk, cmds: cmds.length ? cmds : [[]] };
  if (!chk) return { no: 'its checker isn’t in this version of the app' };
  if (s.local) return { no: s.local };
  if (/\.mjs$/.test(s.file)) return { ...base, lang: 'js', label: 'JavaScript, in a worker' };
  if (/\.py$/.test(s.file)) {
    if (/pip install/.test(needs)) return { no: 'it needs packages from pip (' + needs.replace(/.*pip install/, '').trim() + ')' };
    if (!s.web && /^\s*(import threading|from threading)|threading\.Thread|Thread\(/m.test(chk)) return { no: 'its checker starts threads, and Python in the browser can’t' };
    if (!s.web && /start_server|open_connection|import socket|subprocess/.test(chk)) return { no: 'its checker opens network sockets, which the browser doesn’t allow' };
    return { ...base, lang: 'py', label: 'Python 3.12, in your browser (Pyodide)', pkgs: PKGS.filter(([re]) => re.test(chk)).map(([, n]) => n) };
  }
  return { no: 'it needs ' + needs + ', which can’t run in a browser' };
}

/* ---------- your files ---------- */
let C = { files: {}, runs: {} };
try { const s = JSON.parse(localStorage.getItem(KEY) || '{}'); C = { files: s.files || {}, runs: s.runs || {} } } catch {}
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(C)) } catch {} };
const docOf = n => 'notes/code-' + n.replace(/[^a-z0-9]/gi, '_');
const editors = {}, timers = {}, fetched = {};
let db = null;
const saidSync = {};
const dbReady = (async () => { try { db = await window.claude?.use?.('db') } catch { db = null } return db })();
function where(n, t) { for (const f of saidSync[n] || []) f(t) }
async function upload(n) {
  if (!db) return where(n, 'Saved on this device. Open Relight in Claude to keep it on every device.');
  const f = C.files[n]; if (!f) return;
  try { await db.doc(docOf(n)).set({ name: n, src: f.src, updated: f.updated }); where(n, 'Saved to your account') }
  catch { where(n, 'Saved on this device; the account copy failed and will retry on the next edit.') }
}
function write(n, src, from) {
  C.files[n] = { src, updated: Date.now() }; keep();
  for (const ta of editors[n] || []) if (ta !== from && ta.value !== src) ta.value = src;
  clearTimeout(timers[n]); timers[n] = setTimeout(() => upload(n), 1200);
}
// Pull the account copy once per file per page load; the newer copy wins.
async function pull(n) {
  if (fetched[n]) return fetched[n]; return fetched[n] = (async () => {
    await dbReady; if (!db) return;
    try {
      const s = await db.doc(docOf(n)).get(), d = s.exists && s.data(), mine = C.files[n];
      if (d && typeof d.src === 'string' && (!mine || (d.updated || 0) > (mine.updated || 0))) {
        C.files[n] = { src: d.src, updated: d.updated }; keep();
        for (const ta of editors[n] || []) if (document.activeElement !== ta) ta.value = d.src;
      } else if (mine && (!d || (d.updated || 0) < mine.updated)) upload(n);
    } catch {}
  })();
}

/* ---------- running ---------- */
const workers = {};
function worker(lang) {
  if (workers[lang]) return workers[lang];
  const url = URL.createObjectURL(new Blob([lang === 'py' ? PY_WORKER : JS_WORKER], { type: 'text/javascript' }));
  return workers[lang] = new Worker(url, lang === 'js' ? { type: 'module' } : undefined);
}
let busy = null;
function run(p, args, src, onLine) {
  return new Promise(resolve => {
    const lang = p.lang, w = worker(lang), cmd = (lang === 'py' ? 'python3 ' : 'node ') + [p.file, ...args].join(' ');
    let timer = 0;
    const finish = r => { clearTimeout(timer); w.onmessage = w.onerror = null; busy = null; resolve(r) };
    const kill = why => { w.terminate(); delete workers[lang]; finish({ code: -1, stopped: why }) };
    busy = { stop: () => kill('Stopped.') };
    timer = setTimeout(() => kill(`Stopped after ${LIMIT_MS / 1000} seconds. An endless loop, or a wait that never ends, is the usual cause.`), LIMIT_MS);
    w.onmessage = e => { const m = e.data; if (m.t === 'out' || m.t === 'note') onLine(m.s, m.t); else if (m.t === 'error') { onLine(m.s, 'error'); finish({ code: 1, error: true }) } else if (m.t === 'done') finish({ code: m.code }) };
    w.onerror = e => { onLine(String(e.message || 'The worker failed to start.'), 'error'); e.preventDefault?.(); kill('') };
    if (lang === 'py') w.postMessage({ cmd, checker: p.file, args, pkgs: p.pkgs, files: { [p.yours]: src, [p.file]: p.check } });
    else w.postMessage({ cmd, checker: p.file, args, yours: nodeless(src), check: nodeless(p.check) });
  });
}
const tally = lines => {
  let pass = 0, fail = 0; for (const l of lines) { if (/^pass\b/.test(l)) pass++; else if (/^FAIL\b/.test(l)) fail++ }
  return { pass, fail };
};

/* ---------- the box ---------- */
const el = (t, p = {}, ...k) => { const e = Object.assign(document.createElement(t), p); e.append(...k.filter(v => v != null && v !== false)); return e };
function box(x, opts = {}) {
  const p = plan(x);
  if (!p || p.no) return null;
  const n = p.yours, have = C.files[n];
  const ta = el('textarea', { className: 'sbx-code', rows: 18, spellcheck: false, autocapitalize: 'off', autocomplete: 'off', wrap: 'off', value: have ? have.src : (p.starter || (p.lang === 'py' ? '# ' : '// ') + 'Your ' + n + ' for ' + x.id + '.\n'), ariaLabel: 'Your ' + n });
  ta.setAttribute('autocorrect', 'off');
  (editors[n] = editors[n] || new Set()).add(ta);
  let esc = false;
  ta.addEventListener('keydown', e => {
    if (e.key === 'Escape') { esc = true; return }
    if (e.key === 'Tab' && !esc && !e.shiftKey && !e.metaKey && !e.ctrlKey && !e.altKey) { e.preventDefault(); const s = ta.selectionStart; ta.setRangeText(p.lang === 'py' ? '    ' : '  ', s, ta.selectionEnd, 'end'); write(n, ta.value, ta) }
    else esc = false;
  });
  ta.oninput = () => write(n, ta.value, ta);
  const con = el('pre', { className: 'sbx-out', hidden: true, ariaLive: 'polite' }), sum = el('p', { className: 'sbx-sum', role: 'status' });
  const saved = el('span', { className: 'src', textContent: have ? '' : 'Not edited yet' });
  (saidSync[n] = saidSync[n] || new Set()).add(t => saved.textContent = t);
  const R = C.runs[x.id] || (C.runs[x.id] = {});
  const showSum = () => {
    const done = p.cmds.map((a, i) => R[i]), all = done.every(r => r && r.pass && !r.fail);
    sum.replaceChildren(...p.cmds.map((a, i) => { const r = R[i]; return el('span', { className: r ? (r.fail || !r.pass ? 'no' : 'ok') : 'src', textContent: (a.length ? 'part ' + a.join(' ') : 'checks') + ': ' + (r ? `${r.pass} pass, ${r.fail} fail` : 'not run') }) }));
    if (all) sum.append(el('b', { className: 'ok', textContent: ' All checks pass.' }));
    return all;
  };
  const runBtns = p.cmds.map((a, i) => el('button', { className: i ? '' : 'go', textContent: a.length ? (a[0] === 'all' ? 'Run all parts' : 'Run part ' + a.join(' ')) : 'Run the checks', async onclick() {
    if (busy) return;
    runBtns.forEach(b => b.disabled = true); stop.hidden = false; con.hidden = false; con.textContent = '';
    const lines = [];
    const r = await run(p, a, ta.value, (s, t) => { for (const l of String(s).split('\n')) { if (t === 'out') lines.push(l); const row = el('span', { className: t === 'out' ? (/^FAIL\b/.test(l) ? 'no' : /^pass\b/.test(l) ? 'ok' : '') : 'src', textContent: l + '\n' }); con.append(row) } con.scrollTop = con.scrollHeight });
    runBtns.forEach(b => b.disabled = false); stop.hidden = true;
    if (r.stopped) con.append(el('span', { className: 'no', textContent: r.stopped + '\n' }));
    const t = tally(lines); R[i] = { ...t, at: Date.now() }; if (r.error || r.stopped) R[i].fail = Math.max(1, t.fail); keep();
    if (showSum() && opts.onAllPass) opts.onAllPass();
  } }));
  const stop = el('button', { textContent: 'Stop', hidden: true, onclick: () => busy && busy.stop() });
  const reset = el('button', { textContent: p.starter ? 'Back to the starter' : 'Clear', onclick() {
    if (reset.dataset.armed) { delete reset.dataset.armed; reset.textContent = p.starter ? 'Back to the starter' : 'Clear'; ta.value = p.starter || ''; write(n, ta.value, ta) }
    else { reset.dataset.armed = 1; reset.textContent = 'Tap again to replace your ' + n; setTimeout(() => { if (reset.dataset.armed) { delete reset.dataset.armed; reset.textContent = p.starter ? 'Back to the starter' : 'Clear' } }, 4000) }
  } });
  const copy = el('button', { textContent: 'Copy ' + n, async onclick() { try { await navigator.clipboard.writeText(ta.value); copy.textContent = 'Copied' } catch { ta.select(); copy.textContent = 'Select-all done; copy by hand' } setTimeout(() => copy.textContent = 'Copy ' + n, 2500) } });
  pull(n).then(() => { if (!saved.textContent || saved.textContent === 'Not edited yet') saved.textContent = db ? (C.files[n] ? 'Saved to your account' : 'Not edited yet') : (C.files[n] ? 'Saved on this device. Open Relight in Claude to keep it on every device.' : 'Not edited yet') });
  showSum();
  return el('div', { className: 'sbx' },
    el('div', { className: 'sbx-head' }, el('b', { textContent: n }), el('span', { className: 'src', textContent: ' · runs ' + p.label + (p.cmds.length > 1 ? ' · same file for every part' : '') })),
    ta,
    el('div', { className: 'row' }, ...runBtns, stop, copy, reset, saved),
    sum, con);
}

/* ---------- small programs inside a lesson ---------- */
// Turns <pre class="run" data-ask="question">…</pre> into an editor with a Run button. The driver prints an error the way
// python3 would, with only the lines of the program itself. With data-lang="js" the program is JavaScript. Edits last until the page is opened again.
const DRIVER = `import sys, traceback, types
_src = open('try.py', encoding='utf-8').read()
_old, _mod = sys.modules.get('__main__'), types.ModuleType('__main__')
sys.modules['__main__'] = _mod   # unittest and cProfile look for the program there
try:
    exec(compile(_src, 'try.py', 'exec'), _mod.__dict__)
except SystemExit as e:
    print('exit status', e.code if isinstance(e.code, int) else 0 if e.code is None else 1)
except BaseException as e:
    if isinstance(e, SyntaxError): traceback.print_exception(type(e), e, None, file=sys.stdout)
    else: traceback.print_exception(type(e), e, e.__traceback__.tb_next, file=sys.stdout)
finally:
    if _old: sys.modules['__main__'] = _old
`;
function snippet(pre) {
  const src = pre.textContent.replace(/^\n+|\s+$/g, ''), ask = pre.dataset.ask, js = pre.dataset.lang === 'js';
  const ta = el('textarea', { className: 'snip-code', rows: src.split('\n').length + 1, spellcheck: false, autocapitalize: 'off', autocomplete: 'off', wrap: 'off', value: src, ariaLabel: 'A program you can change and run' });
  ta.setAttribute('autocorrect', 'off');
  const con = el('pre', { className: 'sbx-out', hidden: true, ariaLive: 'polite' });
  const go = el('button', { className: 'go', textContent: 'Run', async onclick() {
    con.hidden = false;
    if (busy) { con.textContent = 'Another program is still running. Stop it first.'; return }
    go.disabled = true; stop.hidden = false; con.textContent = '';
    let said = false;
    const r = await run(js ? { lang: 'js', file: 'try.mjs', yours: 'try.js', check: 'await import(globalThis.__yoursURL); await new Promise(r => setTimeout(r, 700));' } : { lang: 'py', file: 'run_try.py', yours: 'try.py', check: DRIVER, pkgs: [] }, [], ta.value, (s, t) => {
      if (t === 'note') { if (/^Running/.test(s)) return; con.append(el('span', { className: 'src', textContent: s + '\n' })); return }
      said = true; con.append(el('span', { className: t === 'error' ? 'no' : '', textContent: s + '\n' })); con.scrollTop = con.scrollHeight;
    });
    go.disabled = false; stop.hidden = true;
    if (r.stopped) con.append(el('span', { className: 'no', textContent: r.stopped + '\n' }));
    else if (!said) con.append(el('span', { className: 'src', textContent: 'It ran and printed nothing.' }));
  } });
  const stop = el('button', { textContent: 'Stop', hidden: true, onclick: () => busy && busy.stop() });
  const back = el('button', { textContent: 'Reset', onclick() { ta.value = src; con.hidden = true } });
  pre.replaceWith(el('div', { className: 'snip' }, ask ? el('p', { className: 'snip-ask' }, el('b', { textContent: 'Before you run it: ' }), ask) : null, ta, el('div', { className: 'row' }, go, stop, back), con));
}

window.RSANDBOX = { plan, box, snippet, nodeless, HARNESS, PKGS, passed(x) { const p = plan(x), r = C.runs[x.id] || {}; return !!p && !p.no && p.cmds.every((a, i) => r[i] && r[i].pass && !r[i].fail) } };
}
