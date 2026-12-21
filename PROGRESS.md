# Progress receipts

Newest first. Each receipt claims only what ran. A new session reads the latest receipt, then HANDOFF.md.

## RELIGHT PROGRESS RECEIPT

- checkpoint: CP-0002 (2026-12-21, main at bde7efc)
- curriculum phase: rebuilding the Residency on MIT courses (CURRICULUM_AUDIT.md mapping table). Rows for 6.830, 6.033, 6.828 and 6.004 are done. Rows for 6.042J, 6.006/6.046J, 6.858 and 6.172 haven't started.
- rebuilt on a read MIT course: 0/52 → 11/52 modules (B2, B3, R5 on 6.830; C3, C4, Z1, R4, Z1b on 6.033; P2, C1 on 6.828; F1 on 6.004)
- exercises: 223 → 263. Checked: 90 in the browser (411 tests), 43 by a local script or lab checker, 7 prediction drills, 11 problem sets with worked solutions. 18 are rubric-marked written defences. 94 are still self-reported. 9 modules still have no automatic check.
- delta: 7 cumulative labs (144 checks), 11 problem sets, 13 written defences, new refs mit6830, mit6033, mit6828, mit6004, selinger79, aries92, kung81 and dbmin85
  - the labs: simpledb 41, netlab 25, pbkv 23, txlab 16, beta 15, xvkernel 13, xvthreads 11
- completion: 0% → 21% of modules rebuilt (11/52). Cases rebuilt: 0/34.
- changed in this block: rebuilt B2, B3, R5, C3, C4, Z1, R4, Z1b, P2, C1, F1 | added lab/, relight/sdbkit.js, tools/build_sdbkit.py, the pset exercise kind in resview.js, mit/ocw-archive (with restore.py), and the 6.033 textbook (MIT OCW RES-6-033, 2009) | invalidated: the hour estimates from the ChatGPT outline, and "all 52 modules are lessons" as a quality claim
- evidence: 11 commits (9 without merges), 181 files changed, +5,546 / −94 lines, since 48d97ab. PRs #1 (mit-830-rebuild) and #4 (mit-6004-rebuild) merged.
- tests run this checkpoint:
  - `node tools/audit.js` → the counts above.
  - Every lab checker against its starter code: `node check_{simpledb,netlab,pbkv,txlab}.mjs all` and `python3 check_{beta,xvkernel,xvthreads}.py` → every part printed reports 0 passing, which is expected.
- tests run in the earlier block (per HANDOFF.md, not rerun here):
  - Each reference solution passes 20–40 random seeds.
  - Mutation tests: 15/15 simpledb, 17/19 netlab (the other 2 are equivalent to the reference), 16/16 txlab, 20/20 pbkv, 15/15 xvthreads, 22/22 xvkernel, 29/31 beta (the other 2 are equivalent).
- tests deferred:
  - Reference solutions against the checkers. The references live in the claude.ai Project under `relight-private/` and are not in the repo.
  - The browser checks (tools/res/t2.py with tools/res2 solutions) after the rebuild.
  - The field book case regression (t35).
  - A render check of the new pset exercises at 390 px.
  - The artifact hasn't been updated: it is still at version 1797597170-4fc4, which predates every rebuild.
- blockers:
  - **B1, the repo is public** (checked with the GitHub API: private = false), and it contains `tools/res2/*.json`, the private exercise solutions. Make it private, or remove them and rewrite history.
  - B2, missing courses: 6.005/6.031 (blocks P3, P4, B5), 6.5840 (blocks R4's consensus half), 6.837 (blocks the graphics cases).
  - B3, papers named but not in the library: Selinger, ARIES, Kung–Robinson, DBMIN, BigTable, MapReduce, Raft.
  - B4, NUL bytes in 11 extracted files (nine in 6.006, one in 6.046J, one in 6.830). Strip them with `tr -d '\000'` before reading.
- next contract: F2 on 6.042J. Read the assigned 6.042J material in full and record it in the ledger. Then rebuild F2 like the others: lesson sections cited to the course, a lab with a starter that fails every check, a reference kept outside the repo, mutation-tested checks, a problem set with worked solutions computed by script, and a written defence. After that: F3/F4 on 6.006 and 6.046J, B6 on 6.858, R9/X2 on 6.172, then cases 20 onward and case 4.

## CP-0001 (2026-12-18, 48d97ab)
First snapshot. 52/52 modules had lessons; 0 were rebuilt on MIT courses. 94 of 223 exercises were self-reported. 6.033 and 6.830 were read in full. The audit was written.
