# Handoff: Relight field book, Residency and MIT library

Written 2026-12-18; last updated 2027-01-02. Read this first.

## Start here (state on 2027-01-01)
- Everything up to CP-0074 is merged into `main` and is in the field book. 95 of 115 modules are written. The course now starts at S1, S2 and S3 (after CS50 and Code in Place). Pull requests 33 and 34 only tidied files.
- **The way in (CP-0036).** The user couldn't find where to start. The app now opens on a Start page with one button, and the course is a path of 95 projects (all written modules) (`relight/path.js`: PARTS is the path, `order` in each book the order of steps inside a module). A module is shown one step at a time. A new module needs a line in PARTS, and an `order` in its book. The learner's ASCII renderer (TRIPLE BLACK, the 35 cases) is what the app was made for: it has its own card on the Start page, and must stay visible there. Keep the front page this simple. `private/mc/steps.py` walks through every step.
- **The renderer (CP-0038).** `relight/craft.js` holds what surrounds a case (goal, lessons to read first, links, experiments, homework, interview question) and the six parts. `relight/caseview.js` cuts a case into steps by grouping the nodes that lab.js builds; it never changes stubs, traces or tests. Run `private/ren/run.py` (all solutions), `exp.py` (the experiments), `view.py` (every step) and `flow.py` (through the page) after a change.
- **Projects (CP-0042).** The user wants to build a project in each module. `relight/project.js` has one for every module of the path, in stages that name the step after which they come; path.js inserts them and stops with an error if a step doesn't exist or the stages are out of order. A new module on the path needs one. Check with `private/mc/stages.py`.
- **The present job (2027-01-01, evening).** The user: “never again read something only in part and actually give it to me as something that will prepare me for real positions”, for all course work, all modules, and anything more that’s needed. Sixteen current job postings around LA were read in full (Indeed). The order of work:
  1. Done with CP-0062: every source of W1 to W9, E5, E6 and Z3 is read to its last line, and the lessons are corrected, each with its two work pages. `READING_AUDIT.md`, section 7, has the state. Nothing is marked as read before its last line.
  2. Every book gets two pages before the interview, from `relight/atwork*.js`: “In an employer’s words” (term, page, meaning) and “At work” (real commands and configuration, and a ticket with an answer). `AW(id, {words, real, ticket})`; `atwork.js` puts them in and numbers the pages again. Plain language there.
  3. A new part, “On the job” (level L16, ids O1 to O8, each book with its own `AW` entry in the same file). Written: O1 old code and code review (`book47.js`), O2 releases and migrations (`book48.js`). O3 rights, tenants and audit logs (`book49.js`). O4 GraphQL and APIs (`book50.js`). O5 the warehouse and business numbers (`book51.js`). O6 applications on language models (`book52.js`). O7 customers and requirements (`book53.js`), O8 the interviews and pay (`book54.js`). All eight are done. The list it came from: joining a codebase and code review; CI/CD and releases; RBAC, IAM and audit logs; GraphQL; warehouses and business metrics; applications on language models (RAG, evals, MCP); working with coding agents; customers and requirements; the interviews and pay.
  4. The older modules in the order of READING_AUDIT.md, then the 20 that are only plans.
- Read next: the newest receipt at the top of PROGRESS.md, then READING_AUDIT.md (what has been read in full, per module, and the order of work).
- **Next work:** read the remaining sources of the older modules in READING_AUDIT order: 6.042J chapters 13 to 15 and 21 (sums, counting, recurrences; most of it is missing from F3, so perhaps a book of its own as with F4b), 20 (random walks, for F2b), then 6 and 7, then the rest of 6.858, 6.828, 6.172 and the official documentation, to the teaching standard below. F4b (`book55.js`) came out of chapters 9 to 12. The AW pages are finished for all 95 written books. After that, the 20 planned modules (N6, N7, N10 to N19, H3 to H7, K2, K3, K5). The text of the book: unpack the `.part` files of 6.042J in `mit/ocw-archive` and run `pdftotext -layout` on `mit6_042js15_textbook.pdf`. F4b (`book55.js`) came out of chapters 9 to 12. The AW pages are finished for all 95 written books. After that, the 20 planned modules (N6, N7, N10 to N19, H3 to H7, K2, K3, K5). The text of the book: unpack the `.part` files of 6.042J in `mit/ocw-archive` and run `pdftotext -layout` on `mit6_042js15_textbook.pdf`.
- **Standing rules from the user:** read every source in full before writing from it, no partial work, say plainly what is unfinished. The user answered "Always and yes proceed" to merging finished curriculum pull requests of this repository once their tests pass; tell them what was merged. Write lessons as plain textbook prose, without the persona in the Project instructions.
- **Private solutions, source checks and test scripts** are in the claude.ai Project under `relight-private/`, not here. In a new workspace, download them into `private/` and list that folder in `.git/info/exclude`.
- **Open problem (B1):** this repository is public and `tools/res2/*.json` holds exercise solutions. Only the user can change the visibility (GitHub: Settings, General, Danger Zone).
- A new workspace has none of the downloaded papers. Course texts are in `mit/`; papers must be fetched again.

## What is here
- `relight/`: the field book web app, published as a claude.ai artifact (slug `d024d0a5-433b-4494-919a-4fed9f00b64c`, version given in the newest receipt; check the live version before publishing). It is plain HTML/JS: serve it with `python3 -m http.server 8123 -d relight` and open index.html.
  - `cases*.js`: field book cases 2–35. `cppkit.js`, `cpp*.js`: the C++ kit.
  - `resplan.js`: the 52-module outline (originally from a ChatGPT curriculum), plus references.
  - `residency.js`: the lessons, as `RES.<id> = {why, lesson, example, traps, ex[], viva, reads, gate}`.
  - `hardware.js`: the hardware and original-project levels (L11, L12), their references, and the stage map. A module with `staged` is a plan with no lesson.
  - `book1.js` to `book55.js`: all parts as books, one page after the other (`BOOK` in book1.js). They replace the lesson, the tasks and the project of a module.
  - `book35.js` also has `NEWMOD(id, meta, book)` and `NEWREF(id, title, url, kind, assignment)`, for modules that never had an older text (W1 to W9, E5, E6, Z3). Their exercises are checked in the page; a check may use helpers from `code.setup`. The reference solutions are in `private/cl/` (not in git; a copy is in the Project, `relight-private/cl-cloud.txt`), with `check.py`, which runs them in the page's own runner.
  - `tasks1.js`, `tasks2.js`: the task and first step of each exercise. `lastq.js`: the last question and what it takes to be finished. `psq.js`: reworded problem-set questions and the words they need. They override the text in the older files.
  - `projects.js`: the lessons of H2, K1 and K4. `algo3.js`: F5, after 6.046J. `machine.js`: F1b, after 6.004. `chance.js`: F2b, and `proof.js`: F2a, after 6.042J. `start.js`: S1 and `first.js`: S2 and `hood.js`: S3, after CS50 and Code in Place. `deeper.js`: adds links, small programs, interview questions and GitHub projects to D0, F1, F1b, F2a, F2 and F2b, by the beginning of a section's heading; a heading that isn't found is an error.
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
- **Teaching standard (2026-12-25): a full course, not a summary.** The learner must never have to look something up elsewhere. Explain every term where it is first used, work each idea with real numbers before using it, show the steps between the lines, and put a small exercise with its answer after hard sections. Plain sentences only: no slogans, no clever last lines, no “it isn’t X, it’s Y”. `node tools/terms.mjs F1 F1b ...` lists words that are used before they are explained.
- **Voice and form (2026-12-31). This overrides older notes on style.** The user finds the older text sloppy and generated. The model is his own prose (a private manuscript in his Gmail: use it for the manner only, never quote it or mention its content here) and the two engine books. `book1.js` to `book3.js` show it. Each module is a book: one page is one idea, 200 to 350 words, it begins where the last page stopped and leaves something open for the next. One project runs through all of it.
  - Say things the way a person would across a table: contractions, "you", whole sentences joined by so, but, and, because. Vary their length. No rows of short, clipped statements.
  - Concrete things first, with their numbers: the shopping cart that adds 2 and 2 to 22, a house with two addresses. Name the idea after it was seen, in passing.
  - Let the reader do something and be surprised, then explain what he saw. A program's explanation talks about its actual output.
  - Dry humor is fine. No slogans, no "it isn't X, it's Y", no rhetorical question answered in one word, no summary at the end, no praise, no invented people or anecdotes. Measured numbers must be measured.
  - Refer to other pages by what is on them, not by number.
- **How to teach (2026-12-25, after CS50 and Code in Place).** Begin with something concrete and small, and name the idea after it was seen. Improve one example in steps. Break it on purpose and read the error. Ask “is it correct?” and then “is it well designed?”. Each module gets: a link beside the topic (`<p class="more">More: …</p>`, every link opened once), small programs in the text (`<pre class="run" data-ask="question">`, Python, run each one in the page), questions of an interviewer with a strong answer and the next questions (`<details class="ask">`), and a project for the learner's own GitHub that he writes and tests himself.
- Textbook prose: no invented story, no mentor persona, no generated-sounding lines. Say plainly what was and wasn't read or verified. Never fill gaps with made-up content.
- Lessons may cite only MIT material that the reading ledger marks as read in full.
- Replace original text; don't add new sections beside it. The user asked for everything to be rewritten from real course material. `node tools/original.mjs` measures what is left. A module moves from `P.half` to `P.rebuilt` in `relight/hardware.js` only when none is.
- Read-only: the user's site repo `ya1-oa/ya1-oa.github.io` and the Syntara repo `ya1-oa/syntara`.

## Reading ledger (MIT)
READING_AUDIT.md is the full list, module by module, with the order of work. Keep it up to date.
- **Read in full:**
  - 6.033: all course content, meaning lectures 1–26, both design projects with rubrics and the two exemplary reports, and the critiques.
  - 6.830: all lectures, problem sets 1–3, quizzes 1–2 with solutions, and labs 1–5.
  - 6.828 (in part): the xv6 book chapters 0, 2, 4, 5 and 6; the in-class assignments on locking, barriers, user-level threads and bigger files; the ticket-lock homework.
  - 6.004: the transcripts of all 21 lectures and all 17 worksheets with their answers (CP-0029). Not the figures on the slides.
  - 6.172, added for H1: the part of the lecture 12 transcript that defines fragmentation.
  - 6.042J (in part): the textbook (Lehman, Leighton and Meyer, revised May 2015), chapters 1 to 5, 8, 9 to 12 (CP-0074) and 16 to 19 with the problems at the end of their sections (CP-0030, CP-0031). Figures aren't in the text layer.
  - 6.006: all 20 lecture notes and all 19 recitations. Not the problem sets, problem sessions, quizzes and transcripts.
  - 6.046J: all 24 typed lectures and all 11 recitations (CP-0028). Not the problem sets, quizzes, final or transcripts.
  - Missing Semester 2026 (in part, for F1): the shell, version control and debugging lectures. CC BY-NC-SA; paraphrased. Source: GitHub, not `mit/`.
  - 18.06 (in part, for F2): the notebooks on projections, matrix multiplication perspectives and linear transformations, from `mitmath/1806` on GitHub.
  - 6.858 (in part): the lecture notes for lectures 1, 6, 9, 13 and 17, and the lab 3 handout with its zoobar code. The PDF extraction of lecture 17 is badly scrambled, so only its readable points (hashing, salting, slow hashes, rainbow tables, throttling, entropy, recovery questions, challenge-response, SRP) are used.
  - 6.172 (in part): the slides for lectures 2, 3, 7, 10, 11, 14, 15, 16 and 17, and parts of lecture 8. The slide extractions lose most formulas and figures, so only statements whose text survived are used.
- **Not read:** everything else, including the rest of 6.828, 6.042J, 6.858 and 6.172 (READING_AUDIT.md has the exact state). The 6.033 textbook (OCW RES-6-033, 2009) is in `mit/6.033/resources/` but has not been read.
- **Missing from the library:** 6.005/6.031 (its Spring 2016 readings can be read on OCW), 6.5840, the 6.033 course's assigned papers, and any MIT graphics course (6.837).

## State of the work
- All 52 Residency modules have lessons, and the checks pass. The test results are in the claude.ai Project doc RELIGHT_TRACK.md.
- The audit (Project doc CURRICULUM_AUDIT.md) found:
  - 94 of 223 exercises are self-reported, and 10 modules have no automatic check.
  - Little quantitative work; no cumulative lab with hidden tests; few primary papers; invented hour estimates.
  - The faults it found in the cases were dealt with by the rewrite in CP-0008.
- **The user's direction:** the MIT material should be integrated into the whole curriculum and inform it, cases included, rather than sitting in a separate block. Replace the slop with human-course rigour.

## Done on 2026-12-20
The proposed rebuild of B2, B3 and R5 on 6.830 is done, on branch `mit-830-rebuild`:
- **SimpleDB lab** (`lab/simpledb/`), five parts following 6.830 labs 1–5: heap pages and buffer pool; operators, writes and eviction; strict 2PL with NO STEAL and waits-for deadlock detection; histograms, cost model and Selinger DP; whole-page log rollback and recovery. 41 checks; randomised ones reseed every run. Verified: the starter fails all 41; a reference solution passes 20 seeds; 15 deliberately broken variants each fail at least one check. Part 4's join ordering is compared against an exhaustive search.
- **Reference solution**: not in this repository (the repository is public). Kept in the project's shared files at `relight-private/simpledb-reference.mjs`, with `mkstarter.py` (generates the starter from it) and `mutate.py` (the broken-variant test).
- **Problem sets** with worked solutions, a new exercise kind (`pset` in `resview.js`): B2-9 (14 questions: page layout, scan and index I/O, join I/O, histogram selectivity, Selinger cost), B3-6 (8: 3NF, lock counts, OCC, write skew, deadlock victim, isolation degrees), R5-6 (11: LRU/MRU/DBMIN, an ARIES log with CLRs, a lab-5 log, 2PC, group commit). All numbers are original, in the style of 6.830 PS2, PS3 and the 2008 quizzes, and were computed by script.
- **Lessons**: B2, B3 and R5 each gained 6.830-grounded sections, cited to lecture, lab or quiz. New written defences with rubrics: B2-10, B3-7 (normalisation), B3-8, R5-7.
- **Readings**: new refs `mit6830`, `selinger79`, `aries92`, `kung81`, `dbmin85`. The papers themselves are not in the library and have not been read; the refs say so, and the lessons cite only 6.830's notes and exams about them.
- `tools/audit.js` now uses repository-relative paths and counts problem sets. Self-reported exercises: still 94, now of 235.

Not done in that pass: the cases (20 onward), the mapping table's other rows, and publishing the new version of the artifact.

**Flag:** `tools/res2/*.json` (marked above as private solutions) are in this repository, which is public on GitHub.

## Done on 2026-12-20, second pass: the 6.033 block
On branch `mit-6033-rebuild` (built on `mit-830-rebuild`), C4, C3 and Z1 now follow 6.033 (Spring 2018):
- **netlab** (`lab/netlab/`), four parts on lectures 9 to 12: link-state and distance-vector routing (split horizon, count to infinity), a sliding-window sender and receiver with fast retransmit, AIMD through a shared drop-tail bottleneck, and RED, weighted round robin and deficit round robin. 25 checks. Verified: the starter fails all 25; the reference passes 40 seeds; 17 of 19 broken variants fail at least one check, and the other two are equivalent to the reference by construction.
- **txlab** (`lab/txlab/`), three parts on lectures 16 to 18: reading from a log, undo/redo recovery and truncation; conflict graphs, serial orders and a two-phase-locking checker; two-phase commit with crashes on a lossy network, with the checker watching message order against the logs. 16 checks. Verified: the starter fails all 16; the reference passes 40 seeds; all 16 broken variants are caught.
- Reference solutions and the mutation scripts are in the project's shared files (`relight-private/netlab-reference.mjs`, `txlab-reference.mjs`, `netlab-mutate.py`, `txlab-mutate.py`), not in this repository. `tools/build_sdbkit.py` now packs all three labs' starters and checkers into `relight/sdbkit.js`.
- **Problem sets** with worked solutions: C4-8 (12: link state, count to infinity, BGP preference, bandwidth-delay product, slow start, the AIMD sawtooth, RED, WRR, DRR, queue delay), C3-8 (13: log reads, recovery, truncation, conflict graphs, 2PL, 2PC, RAID parity, disk failure rates, shadow-copy cost), Z1-5 (10: the 2018 design project's rates, storage, buffers, BLE limits with header overhead, gateway cost, thermostat traffic, crisis latency). All numbers are new and were computed by script.
- **Lessons**: C4 gained sections on routing, BGP, windows, AIMD, in-switch scheduling and lecture 13; C3 on atomicity (shadow copies, the write-ahead log), isolation, two-phase commit and replication; Z1 on the design project, the report and its rubric, and the critique method. Written defences with rubrics: C4-9, C3-9, Z1-6 (a design report on 6.033's 40/35/25 weights) and Z1-7 (a critique on 6.033's rubric).
- New ref `mit6033`. The 6.033 textbook and its papers are still not in the library.

Then, on the same branch, R4 and Z1b:
- **pbkv** (`lab/pbkv/`), three parts on lectures 19, 22 and 24: a view server, primary-backup replication that forwards reads and writes and transfers state before acknowledging a view, and a secure channel, Diffie-Hellman and a hash-chained log of signed transfers. 23 checks, every client history tested for single-copy consistency. Verified: the starter fails all 23; the reference passes 40 seeds; each of 20 broken variants is caught. Reference and mutation script in `relight-private/` (`pbkv-reference.mjs`, `pbkv-mutate.py`).
- R4 gained lesson sections on primary-backup and the view server, secure channels and the public log, a problem set (R4-8, 11 questions) and a written defence (R4-9). Raft and PBFT are still cited from the existing lesson; 6.5840 is not in the library.
- Z1b gained a section on evaluating designs with 6.033's questions and a problem set (Z1b-6, 7 questions) on its five designs.

The 6.033 mapping rows are done.

## Done on 2026-12-20: 6.828 (P2 and C1)
On branch `mit-6828-rebuild` (built on `mit-6033-rebuild`):
- **Read for this curriculum** from 6.828 (Fall 2012): the xv6 book, revision 7, chapters 4 (locking) and 5 (scheduling); the in-class assignments on locking (the hash table), barriers and user-level threads; the ticket-lock homework. The reading ledger lists exactly this.
- **xvthreads** (`lab/xvthreads/`, Python): a deterministic interleaving simulator in which threads are generators and shared memory is touched only through atomic primitives. Three parts: spinlocks, the hash table and ordered locking; xv6's sleep and wakeup, pipes and barriers; ticket locks and semaphores. 11 checks. Verified: the starter fails all 11; the reference passes 40 seeds; all 15 broken variants are caught. Reference and mutation script in `relight-private/` (`xvthreads-reference.py`, `xvthreads-mutate.py`); `mkstarter.py` now also takes Python markers.
- P2 gained lesson sections on what a lock protects, sleep and wakeup, and contexts and asyncio; a problem set (P2-7, 10 questions); a written defence (P2-8). New ref `mit6828`.

Then C1, on the same branch:
- **Read:** the xv6 book's chapters 0 (operating system interfaces), 2 (page tables) and 6 (file system), and the in-class "bigger files" assignment. Chapters 1 and 3 and the appendices are not read.
- **xvkernel** (`lab/xvkernel/`, Python): file descriptors, fork, dup and pipes with the shell's pipeline code; two-level page tables with copy-on-write fork; xv6's log with crash recovery, and `bmap` with a doubly-indirect block. 13 checks. Verified: the starter fails all 13; the reference passes 40 seeds; all 22 broken variants are caught. Reference and mutation script in `relight-private/`.
- C1 gained lesson sections on processes and descriptors, page tables and isolation, and the log; a problem set (C1-7, 10 questions); a written defence (C1-8).

The 6.828 mapping rows are done.

## Done on 2026-12-20: 6.004 (F1)
On branch `mit-6004-rebuild` (built on `mit-6828-rebuild`):
- **Read:** as the ledger says. The shell, Git and debugger half of F1 is not from 6.004 and is unchanged.
- **beta** (`lab/beta/`, Python): entropy, Huffman, Hamming distance and two's complement; gates from NAND, a ripple-carry adder and the Beta's ALU with flags and a MUX shifter; a Beta that executes encoded instructions, with a given assembler, and a recursive `fib` under 6.004's calling convention; a set-associative LRU cache with write-back, checked against a stack-distance model and run on the caches worksheet's benchmark. 15 checks. Verified: the starter fails all 15; the reference passes 40 seeds; 29 of 31 broken variants are caught, and the other two are equivalent through the lab's interface (a write to R31 that `get` hides, and JMP's low bits, which the fetch masks). Reference and mutation script in `relight-private/` (`beta-reference.py`, `beta-mutate.py`).
- F1 gained lesson sections on information, gates and the ALU, the Beta, procedures and the stack, and caches; two lab exercises (F1-5, F1-6); a problem set (F1-7, 17 questions); a written defence (F1-8). New ref `mit6004`.

The 6.004 mapping row is done.

## Done on 2026-12-20: 6.042J (F2)
On branch `mit-6042-rebuild` (from main after PR #4):
- **Read:** as the ledger says. F2's vector and matrix sections are not from 6.042J (the library has no linear algebra course) and are unchanged.
- **mathlab** (`lab/mathlab/`, Python): preserved invariants and derived variables for Die Hard, fast exponentiation and binary search, checked on random states rather than runs; the Pulverizer, inverses, phi, modular exponentiation, RSA and the attack on Turing's code, with `pow` and `gcd` hidden; exact birthday, colliding-pair, retry and bound computations checked against enumeration. 12 checks. Verified: the starter fails all 12; the reference passes 40 seeds; all 37 broken variants are caught. Reference and mutation script in `relight-private/` (`mathlab-reference.py`, `mathlab-mutate.py`).
- F2 gained lesson sections 5 to 7 (Floyd's method, number theory, probability); two lab exercises (F2-5, F2-6); a problem set (F2-7, 17 questions); a written defence (F2-8). New ref `mit6042`.

The 6.042J mapping row is done.

## Done on 2026-12-20: 6.006 and 6.046J (F3 and F4)
On branch `mit-6006-rebuild` (from main after PR #4; F2's PR #5 is separate):
- **Read:** as the ledger says. F3's and F4's existing in-browser exercises (F3-1 to F3-4, F4-1 to F4-4) are kept.
- **dslab** (`lab/dslab/`, Python): a dynamic array that counts copies, a hash table with universal hashing, a binary heap with linear build and heap sort, merge, counting and radix sort. 10 checks. 23 of 25 broken variants caught; the other 2 only undercount the swap counter. Reference and mutation script in `relight-private/` (`dslab-reference.py`, `dslab-mutate.py`).
- **graphlab** (`lab/graphlab/`, Python): BFS, full-DFS with topological order or cycle, invalidation, DAG relaxation, Bellman–Ford with −∞, Dijkstra, union-find, Kruskal, LCS, LIS, bowling and coin change, checked against brute force and Floyd–Warshall. 11 checks. 26 of 29 broken variants caught; the other 3 are equivalent. Reference and mutation script in `relight-private/`.
- F3 and F4 each gained lesson sections, two lab exercises, a 12-question problem set and a written defence. New refs `mit6006` and `mit6046`; F3 and F4 now cite those in place of the older `algo` ref.

The 6.006 and 6.046J mapping rows are done.

## Done on 2026-12-20: 6.858 (B6)
On branch `mit-6858-rebuild` (from main):
- **Read:** as the ledger says. B6's five earlier exercises (webhooks, JWTs, PKCE, retries, object-level authorisation) are kept.
- **seclab** (`lab/seclab/`, Python, standard library only): salted PBKDF2 records with a floor on iterations, a guess throttle, an unambiguous field encoding, HMAC tokens with a signed expiry, a replay guard, a form-amount parser, zoobar's transfer under lab 3's two invariants, an object-level fetch, an HTML escaper checked by parsing, a parameterised SQL lookup and a path check. 11 checks. Verified: the starter fails all 11; the reference passes 40 seeds; all 40 broken variants are caught. Reference and mutation script in `relight-private/` (`seclab-reference.py`, `seclab-mutate.py`).
- B6 gained lesson sections on policy and threat models, passwords, tokens and replay, the confused deputy and lab 3, and sanitization; two lab exercises (B6-6, B6-7); a problem set (B6-8, 13 questions); a written defence (B6-9). New ref `mit6858`.

The 6.858 mapping row is done.

## Done on 2026-12-20: 6.172 (R9 and X2)
On branch `mit-6172-rebuild` (from main):
- **Read:** as the ledger says. R9's and X2's earlier exercises (Criterion, profiling, unsafe and Miri; layout, the thread pool, races and determinism under ThreadSanitizer) are kept.
- **perflab** (`lab/perflab/`, Python, standard library only): geometric mean of ratios, an exact sign test and lecture 10's least-squares model; four bit hacks and a binned free-list allocator; an LRU cache simulator and loop, tiled and cache-oblivious matrix multiplies checked through the checker's own cache; work and span, a greedy scheduler, race detection, and an outcome enumerator for sequential consistency and TSO. 10 checks. Verified: the starter fails all 10; the reference passes 40 seeds; all 41 broken variants are caught (one equivalent variant dropped). Reference and mutation script in `relight-private/` (`perflab-reference.py`, `perflab-mutate.py`).
- Refitting lecture 10's table gives b ≈ 17.1 ns where the slide prints 18.00 ns; the lesson says so.
- R9 gained lessons on measurement, Bentley's rules and bit hacks, and storage allocation; a lab exercise (R9-5), a problem set (R9-6, 11 questions) and a benchmark-report rubric (R9-7). X2 gained lessons on caches and cache-oblivious algorithms, work and span, races and deadlock, and memory models; a lab exercise (X2-5), a problem set (X2-6, 11 questions) and a speedup rubric (X2-7). New ref `mit6172`.

The 6.172 mapping row is done.

## Next steps
1. Done at CP-0005: the artifact holds the merged app, including PR #6. How to publish is in `relight/README.md`.
2. Every row of the mapping table in CURRICULUM_AUDIT.md whose course is in the library is done, and all rebuild branches are merged into main (see PROGRESS.md, CP-0004). The rebuilt modules still held original text, and the rest are to be rewritten too: see step 3.
3. The lessons, worked examples, cases (CP-0008) and exercise instructions (CP-0009) are rewritten, and the clues, C++ notes, interview questions and index.html (CP-0011). N1 to N5, N8 and N9 are written, and E1 to E4 of the Distributed data track (`relight/data.js`). **First comes the reading in READING_AUDIT.md** (the user asked for it on 2026-12-25). After it the planned modules in the order of the stage map in `relight/hardware.js` (`node tools/stages.mjs` checks it). `relight/build.js` holds the Build your own level. Don't add functions to a case's stub: later cases read its exports from there, so saved solutions would break. The first "done" item of an exercise with checks is ticked by the app, so it must stay the one about the checks.
4. Make the repository private, or remove `tools/res2/` from it and from its history.

## Earlier proposal (now done)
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
