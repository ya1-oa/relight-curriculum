// Keeps progress the same on every device you open Relight on.
//
// Inside claude.ai the page gets a per-account database (the artifact's `db` capability, rule
// `notes`: owner reads and writes). Several views already save their own documents there
// (notes/res, notes/c001…, notes/cpp, notes/defence, the lab code in notes/code-*). This file
// mirrors the remaining localStorage keys, which had no account copy: drills and cards, solved
// cases, the steps of the renderer cases, and the terminal game's save. Each is one document, notes/ls-<key>, with the value and the
// time it was written. On load the newer copy wins; if a newer copy arrives before you have
// touched anything, the page reloads once so every view reads it.
//
// Outside claude.ai (a file opened locally, GitHub Pages) there is no database, so progress
// stays in this browser; Progress › backup still exports and imports everything.
{
const MIRROR = ['relight-train', 'relight-solved', 'relight-game-save', 'relight-steps'];
const META = 'relight-sync-meta', MAX = 600000;
const meta = (() => { try { return JSON.parse(localStorage.getItem(META) || '{}') } catch { return {} } })();
const raw = Storage.prototype.setItem;
const setMeta = () => { try { raw.call(localStorage, META, JSON.stringify(meta)) } catch {} };
let db = null, touched = false, state = 'local';
const timers = {}, listeners = new Set();
const docOf = k => 'notes/ls-' + k.replace(/[^a-z0-9-]/gi, '_');

function status(s) { state = s; listeners.forEach(f => { try { f(s) } catch {} }) }
async function push(k) {
  if (!db) return;
  let v = null; try { v = localStorage.getItem(k) } catch {}
  if (v == null || v.length > MAX) return;
  try { await db.doc(docOf(k)).set({ v, updated: meta[k] || Date.now() }); status('account') }
  catch { status('local') }
}
// Record when a mirrored key changes, and copy it up a moment later.
Storage.prototype.setItem = function (k, v) {
  raw.call(this, k, v);
  if (this === localStorage && MIRROR.includes(k)) {
    touched = true; meta[k] = Date.now(); setMeta();
    clearTimeout(timers[k]); timers[k] = setTimeout(() => push(k), 1500);
  }
};
addEventListener('input', () => touched = true, true);

window.RSYNC = {
  // 'account' once the database answers, 'local' otherwise.
  get state() { return state },
  on(f) { listeners.add(f); f(state); return () => listeners.delete(f) },
  db: () => db,
};

(async () => {
  try { db = await window.claude?.use?.('db') } catch { db = null }
  if (!db) return;
  status('account');
  let pulled = false;
  for (const k of MIRROR) {
    try {
      const s = await db.doc(docOf(k)).get(), d = s.exists && s.data();
      if (d && typeof d.v === 'string' && (d.updated || 0) > (meta[k] || 0)) {
        raw.call(localStorage, k, d.v); meta[k] = d.updated; pulled = true;
      } else if (meta[k] && (!d || (d.updated || 0) < meta[k])) push(k);
      else if (!meta[k] && !d) { let v = null; try { v = localStorage.getItem(k) } catch {} if (v) { meta[k] = Date.now(); push(k) } }
    } catch { status('local') }
  }
  setMeta();
  if (pulled && !touched) {
    let once = false; try { once = sessionStorage.getItem('relight-sync-reload') } catch {}
    if (!once) { try { sessionStorage.setItem('relight-sync-reload', '1') } catch {} location.reload() }
  }
})();
}
