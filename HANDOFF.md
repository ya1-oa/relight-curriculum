# Handoff: Relight field book, Residency and MIT library

Written 2026-12-18, when the previous session ran out of usage. Read this first.

## What is here
- `relight/`: the field book web app, published as a claude.ai artifact (slug `d024d0a5-433b-4494-919a-4fed9f00b64c`, last version `1797597170-4fc4`). It is plain HTML/JS: serve it with `python3 -m http.server 8123 -d relight` and open index.html.
  - `cases*.js`: field book cases 2–35. `cppkit.js`, `cpp*.js`: the C++ kit.
  - `resplan.js`: the 52-module outline (originally from a ChatGPT curriculum), plus references.
  - `residency.js`: the lessons, as `RES.<id> = {why, lesson, example, traps, ex[], viva, reads, gate}`.
  - `rescheck.js`: local checker scripts. `resview.js`: the renderer.
- `hall-cpp/`: the C++ terminal engine.
- `mit/`: text extractions of nine MIT OCW courses that the user emailed (6.004, 6.006, 6.033, 6.042J, 6.046J, 6.172, 6.828, 6.830, 6.858). The original zips aren't included; they are in the user's Gmail ("MIT study materials for Claude 1/3–3/3").
  - Joined reading files: `033-*.txt`, `830-lectures.txt`, `830-ps-quiz.txt`, `830-labs.txt`, `830-lab4.txt`.
  - **Warning:** some extractions contain NUL bytes and are dropped silently by grep. Run `tr -d '\000'` before joining.
- `tools/`:
  - `res/t2.py`: the Playwright check. Usage: `t2.py SOL.json MODS`. It checks that the stub fails and the solution passes.
  - `res2/*.json`: **private exercise solutions.** Never publish them.
  - `rs/`: Rust checker crates (`*_good.rs` are the correct versions), plus the prediction drills.
  - `audit.js`, `acase.js`: the curriculum metrics used in the audit.
  - `get_courses.py`: OCW downloader.

## Rules the user set
- Textbook prose: no invented story, no mentor persona, no generated-sounding lines. Say plainly what was and wasn't read or verified. Never fill gaps with made-up content.
- Lessons may cite only MIT material that the reading ledger marks as read in full.
- Read-only: the user's site repo `ya1-oa/ya1-oa.github.io` and the Syntara repo `ya1-oa/syntara`.

## Reading ledger (MIT)
- **Read in full:**
  - 6.033: all course content, meaning lectures 1–26, both design projects with rubrics and the two exemplary reports, and the critiques.
  - 6.830: all lectures, problem sets 1–3, quizzes 1–2 with solutions, and labs 1–5.
- **Not read:** everything else.
- **Missing from the library:** 6.005/6.031, 6.5840, the 6.033 textbook and its assigned papers, and any MIT graphics course (6.837).

## State of the work
- All 52 Residency modules have lessons, and the checks pass. The test results are in the claude.ai Project doc RELIGHT_TRACK.md.
- The audit (Project doc CURRICULUM_AUDIT.md) found:
  - 94 of 223 exercises are self-reported, and 10 modules have no automatic check.
  - Little quantitative work; no cumulative lab with hidden tests; few primary papers; invented hour estimates.
  - 15 of 34 cases cite nothing.
  - Case 28 is a generated-style survey, with uncited figures and a garbled sentence in section 28.7.
  - Case 4 hands over formulas instead of having the reader derive them.
- **The user's direction:** the MIT material should be integrated into the whole curriculum and inform it, cases included, rather than sitting in a separate block. Replace the slop with human-course rigour.

## Next step (proposed, waiting for the user's yes)
Rebuild B2, B3 and R5 on 6.830. Each rebuilt module gets:
- a numeric problem set with worked solutions (in the style of 6.830's PS2 and PS3 and its quizzes);
- one cumulative lab, a browser-JS SimpleDB with heap pages and slot bitmaps, a buffer pool, iterator operators, strict two-phase locking with waits-for deadlock detection, a histogram and Selinger join ordering, and log-based undo/redo, with hidden tests;
- an ARIES-style failure question with one answer;
- one primary paper;
- a written defence marked against a rubric.

Tie it to Syntara: `server/db.ts` opens SQLite with `PRAGMA journal_mode = WAL` and runs each migration inside BEGIN/COMMIT/ROLLBACK.

After that, follow the mapping table in CURRICULUM_AUDIT.md, then fix the cases from 20 onward (sources, derivations).

## Project docs
These are in the claude.ai Project "the hall lxd os, breach lab": MIT_LIBRARY.md, CURRICULUM_AUDIT.md, RELIGHT_TRACK.md, CURRICULUM.md, TERMINAL_TRACK.md, LEDGER.md, CLAUDE.md and VESPER.md. Copy them into `docs/` if you continue on another account.
