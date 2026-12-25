# The Relight app

One page, `index.html`, with every part of the curriculum: the Residency modules (lessons, worked examples, exercises, problem sets, written defences, viva and gate), the labs, the field book cases, the C++ kit, drills, cards, mock interviews and progress. It is plain HTML and JavaScript with no build step.

## Where it runs

It is published as a claude.ai artifact owned by the user (slug `d024d0a5-433b-4494-919a-4fed9f00b64c`). Open it in the Claude app on a phone or on claude.ai on a computer. Locally: `python3 -m http.server 8123 -d relight`, then open `http://localhost:8123/`. The layout is the same file at every width: one column on a phone, lesson and exercises side by side from 1100 px.

## Labs in the browser

`sandbox.js` gives each lab exercise an editor and Run buttons, and runs the lab's own checker, unchanged, in a Web Worker:

- **Python** (toollab, shlab parts 1 and 2, vcslab parts 1 to 3, relab, httplab parts 1 to 3, dnslab parts 1 to 3, lsmlab, fmtlab, mergelab, timelab, beta, xvkernel, xvthreads, mathlab, dslab, graphlab, treelab, seclab, perflab and the smaller Python exercises in P1, P2, B2, B3, C5): Pyodide 0.27.5 (CPython 3.12) from jsDelivr, loaded on the first Run. `asyncio.run` is replaced with a small event loop, because Pyodide's own loop is always running; `sqlite3` and `hashlib` (for `pbkdf2_hmac`) are loaded when a checker uses them; `signal.alarm`, which Pyodide lacks, does nothing, so a checker's per-check time limits don't apply and the page's own limit on the whole run does.
- **JavaScript** (simpledb, netlab, txlab, pbkv, questlab, buildlab, wasmlab, loxlab): ES modules. The `node:url` and `node:path` imports are removed and the checker's import of your file is pointed at your code.

What can't run in a browser, and keeps the copy-and-run-locally steps: C, Rust and C++ exercises, checkers that start threads (B2-4, P2-3) or open sockets (C4-5), exercises that need pip packages (B1-5, B5-2), shlab parts 3 and 4 and vcslab part 4, which start processes, httplab part 4 and dnslab part 4, which open sockets, and the parts of pbkv that use Node's `crypto` (part 3), which stop with a note saying so.

A run is stopped after two minutes, so an endless loop can't freeze the page. To check that a new lab works in the sandbox: `node tools/sandbox_test.mjs lab/X/check_X.mjs path/to/solution.mjs all` (Python labs need `npm install pyodide@0.27.5` in the folder you run it from).

A new lab needs no change here: add its starter and checker to `sdbkit.js` with `tools/build_sdbkit.py`, and give the exercise a `script` with `file`, `key`, `starter`, `yours` and `run` as the existing labs do. The Run buttons come from the commands in `run`.

## Progress on every device

Inside claude.ai the page has a per-account database (the artifact's `db` capability; rule: `notes`, owner reads and writes). Everything is also kept in `localStorage`, so the page works signed out or offline.

| What | localStorage | Account document |
|---|---|---|
| Residency ticks, notes, answers, code exercises | `relight-res` | `notes/res` |
| Lab files you write in the sandbox, one per file | `relight-code` | `notes/code-<file>` |
| Field book case 1 and the other cases | `relight-c001`, `relight-c0NN` | `notes/c001`, `notes/c0NN` |
| C++ kit | `relight-cpp` | `notes/cpp` |
| Defence practice | `relight-defence` | `notes/defence` |
| Drills, cards, mock interviews, streak | `relight-train` | `notes/ls-relight-train` (sync.js) |
| Solved cases, terminal game save | `relight-solved`, `relight-game-save` | `notes/ls-…` (sync.js) |

On load, the newer copy wins. Progress › Your devices says which mode the page is in, and the backup file still exports and imports everything.

## Publishing a new version

The artifact holds copies of these files, so new modules reach the app when it is republished: publish every file in `relight/` except the PNGs and `README.md` to the slug above, in patch mode. The account data lives with the artifact, not with a version, so progress carries over.
