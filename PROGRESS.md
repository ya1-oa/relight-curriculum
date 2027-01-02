# Progress receipts

Newest first. Each receipt claims only what ran. A new session reads the latest receipt, then HANDOFF.md, then the HANDOFF.md on whichever branch it continues.

## RELIGHT PROGRESS RECEIPT

- checkpoint: CP-0074 (2027-01-02, branch `cp-0080`, from main at the merge of PR #83)
- done: 6.042J's textbook, chapters 9 to 12, read in full with their problems. New module F4b (`book55.js`): clashes and timetables, pairs, stable pairs, plans with helpers, bridges and separate ways, networks, drawing without crossings. 20 pages, two work pages, five exercises with 26 checks, a problem set, a written design, a project in five stages.
- checks: the solutions pass and the stubs fail; 14 broken variants are all caught; full check clean (370 stages); page walk at 390 px without errors; the five small programs run in the page.
- blockers: B1 and B9 open.
- next contract: read the remaining sources of the older modules in READING_AUDIT order: 6.042J chapters 13 to 15 and 21 (sums, counting, recurrences; most of it is missing from F3, so perhaps a book of its own as with F4b), 20 (random walks, for F2b), then 6 and 7, then the rest of 6.858, 6.828, 6.172 and the official documentation, to the teaching standard below. F4b (`book55.js`) came out of chapters 9 to 12. The AW pages are finished for all 95 written books. After that, the 20 planned modules (N6, N7, N10 to N19, H3 to H7, K2, K3, K5). The text of the book: unpack the `.part` files of 6.042J in `mit/ocw-archive` and run `pdftotext -layout` on `mit6_042js15_textbook.pdf`.

## RELIGHT PROGRESS RECEIPT (superseded)

- checkpoint: CP-0073 (2027-01-02, branch `cp-0079`, from main at the merge of PR #82)
- done: the pages "In an employer's words" and "At work" for R0 to R11, X1, X2 (`atwork10.js`) and H1, H2, G1 to G5, K1, K4, J1 to J4, T0, T1, D0, Z1b (`atwork11.js`). All 94 written books have them now. The order of 23 books was completed with their last page.
- checks: full check clean (365 stages, 0 problems), page walks of all 31 modules at 390 px without errors.
- blockers: B1 and B9 open.
- next contract: read the remaining sources of the older modules in READING_AUDIT order (6.042J ch. 6, 7, 9 to 15, 20, 21 first, then the rest of 6.858, 6.828, 6.172 and the official documentation), and correct or deepen the lessons from them, to the teaching standard below. The AW pages are finished for all 94 written books (`atwork*.js`). After that, the 20 planned modules (N6, N7, N10 to N19, H3 to H7, K2, K3, K5). Every new book gets its `AW` entry as well.

## RELIGHT PROGRESS RECEIPT (superseded)

- checkpoint: CP-0072 (2027-01-02, branch `cp-0078`, from main at the merge of PR #81)
- At-work pages for P1 to P4, N1 to N5, N8, N9, X3 and E1 to E4 (`relight/atwork9.js`). 63 of 94 written books have them now.
- Eighteen pages of documentation and articles read to the last line first (READING_AUDIT.md, section 9). Six programs run here for the numbers in the pages.
- Checks: chk.sh clean (365 stages); page walks of the sixteen modules at 390 px without errors.
- blockers: B1 and B9 open.
- next contract: at-work pages for the last 31 books: R0 to R11, X1, X2, H1, H2, G1 to G5, K1, K4, J1 to J4, T0, T1, D0 and Z1b

## RELIGHT PROGRESS RECEIPT (superseded)

- checkpoint: CP-0071 (2027-01-02, branch `cp-0077`, from main at the merge of PR #80)
- At-work pages for S1 to S3, F1, F1b, F2a, F2, F2b and F3 to F5 (`relight/atwork8.js`). 47 of 94 written books have them now.
- Nine pages of documentation and guides read to the last line first (READING_AUDIT.md, section 9). Nine small programs run here for the numbers in the pages.
- `tools/terms.mjs` leaves the two at-work pages out, because bold words there aren't explanations.
- Checks: chk.sh clean (365 stages); page walks of the eleven modules at 390 px without errors.
- blockers: B1 and B9 open.
- next contract: at-work pages for P1 to P4, N1 to N5, N8, N9, X3 and E1 to E4, then R, X1, X2, H, G, J, K

## RELIGHT PROGRESS RECEIPT (superseded)

- checkpoint: CP-0070 (2027-01-02, branch `cp-0076`, from main at the merge of PR #79)
- At-work pages for C1 to C5, Z1, Z2 and A1 to A3 (`relight/atwork7.js`): the words of job ads with the page that explains each, real commands and files, and a ticket with an answer. 36 of 94 written books have them now.
- Fourteen pages of official documentation and two chapters of the SRE book read to the last line first; the list is in READING_AUDIT.md, section 9, with what comes from general knowledge.
- Checks: chk.sh clean (365 stages); page walks of the ten modules at 390 px without errors.
- blockers: B1 and B9 open.
- next contract: at-work pages for S1 to S3, F1, F1b, F2a, F2, F2b, F3 to F5, then P, N, E1 to E4, R, X, H, G, J, K

## RELIGHT PROGRESS RECEIPT (superseded)

- checkpoint: CP-0069 (2027-01-01, branch `cp-0074`, from main at the merge of PR #77)
- AW pages (“In an employer’s words”, “At work”) for B1 to B6 in `relight/atwork6.js`; 26 of 94 written books have them. B1 and B4 now name their last page in `order`.
- Checks: 365 stages, problems 0; page walks of B1 to B6 at 390 px without findings.
- blockers: B1 and B9 open.
- next contract: write the AW pages of the older modules (B1 to B6 are done, `atwork6.js`): C1 to C5, Z1, Z2, A1 to A3, then F, S, P, N, E, R, X, H, G, J, K, sources first, to the teaching standard below. After that, the sources in READING_AUDIT order and the 20 planned modules.

## RELIGHT PROGRESS RECEIPT (superseded)

- checkpoint: CP-0068 (2027-01-01, branch `cp-0073`, from main at the merge of PR #76)
- O7 (`relight/book53.js`), “groundwork”: 19 lesson pages, six exercises. O8 (`relight/book54.js`), “thirdchair”: 21 lesson pages, six exercises. Both with their AW pages. “On the job” is complete, O1 to O8.
- Checks: reference solutions pass all checks, stubs fail; 365 stages, problems 0; page walks at 390 px without findings.
- blockers: B1 and B9 open.
- next contract: write the AW pages of the older modules, B1 to B6 first and then C, Z, A, sources first, to the teaching standard below.

## RELIGHT PROGRESS RECEIPT (superseded)

- checkpoint: CP-0067 (2027-01-01, branch `cp-0072`, from main at the merge of PR #75)
- O6 (`relight/book52.js`), “deskmate”: 17 lesson pages, six exercises, its AW pages. The loop, tools, MCP, prompt injection, evals, judges, cost, running it, and working with coding agents.
- The part “AI engineering” now comes before “On the job”, since O6 builds on A1 to A3.
- Checks: reference solutions pass all checks, stubs fail; 357 stages, problems 0; page walk at 390 px without findings.
- blockers: B1 and B9 open.
- next contract: go on with “On the job”, O7 and O8, sources first, to the teaching standard below.

## RELIGHT PROGRESS RECEIPT (superseded)

- checkpoint: CP-0066 (2027-01-01, branch `cp-0071`, from main at the merge of PR #74)
- O5 (`relight/book51.js`), “onenumber”: 17 lesson pages, five exercises, its AW pages. Star schema, slowly changing dimensions, incremental loads, tests on data, reconciliation, additive facts, metrics by name, window functions.
- Checks: reference solutions pass all checks, stubs fail; 353 stages, problems 0; page walk at 390 px without findings.
- blockers: B1 and B9 open.
- next contract: go on with “On the job”, O6 to O8, sources first, to the teaching standard below.

## RELIGHT PROGRESS RECEIPT (superseded)

- checkpoint: CP-0065 (2027-01-01, branch `cp-0070`, from main at the merge of PR #73)
- On the job, O4: APIs that others build on. GraphQL from the executor up (shape, resolvers, partial answers, null climbing), N+1 and a batch loader, limits, when not to use it; plain HTTP APIs, cursor pagination, problem details, compatible changes, versions.
- 4 exercises with checks, a problem set and a design with a rubric; 16 employer terms, 1 ticket.
- Checks: chk.sh clean; all reference solutions pass and the stubs fail; page walk at 390 px clean.
- blockers: B1 and B9 open.
- next contract: go on with “On the job”, O5 to O8, sources first, to the teaching standard below.

## RELIGHT PROGRESS RECEIPT (superseded)

- checkpoint: CP-0064 (2027-01-01, branch `cp-0069`, from main at the merge of PR #72)
- On the job, O3: who may do what. Object-level checks, deny by default, roles, attributes, relationships, how IAM decides, short-lived keys, tenants, row-level security, the setting that stays in a pooled connection, audit logs with a hash chain.
- 4 exercises with checks, a problem set and a design with a rubric; 17 employer terms, 1 ticket.
- Checks: chk.sh clean; all reference solutions pass and the stubs fail; page walk at 390 px clean.
- blockers: B1 and B9 open.
- next contract: go on with “On the job”, O4 to O8, sources first, to the teaching standard below.

## RELIGHT PROGRESS RECEIPT (superseded)

- checkpoint: CP-0063 (2027-01-01, branch `cp-0068`, from main at the merge of PR #71)
- New part “On the job”, the first two books. O1: old code that nobody understands, a net of characterization tests, seams, git bisect, replacing in pieces, decision records, code review from both sides. O2: pipelines, one build, flaky tests, short-lived keys, feature flags, canaries, going back, renaming a column with two versions running, locks, which ALTER TABLE is quick.
- 8 exercises with checks in the page, 2 problem sets, 2 reviews with a rubric; 36 employer terms, 2 tickets.
- Checks: chk.sh clean; all reference solutions pass and the stubs fail; 10 small programs run in the page; page walks at 390 px clean.
- blockers: B1 and B9 open.
- next contract: go on with “On the job”, O3 to O8, sources first, to the teaching standard below.

## RELIGHT PROGRESS RECEIPT (superseded)

- checkpoint: CP-0062 (2027-01-01, branch `cp-0067`, from main at the merge of PR #70)
- All sources behind W1 to W9, E5, E6 and Z3 were read to the last line; eight lessons corrected (READING_AUDIT.md, section 7).
- New in each of the 12 books: 'In an employer’s words' (211 terms in all, each with its page) and 'At work' (real commands and configuration, and a ticket with a worked answer), from relight/atwork*.js.
- Checks: chk.sh clean; reference solutions of the changed modules pass; page walks at 390 px clean.
- blockers: B1 and B9 open.
- next contract: read the sources for the new part “On the job” in full, then write it, to the teaching standard below.

## RELIGHT PROGRESS RECEIPT (superseded)

- checkpoint: CP-0061 (2027-01-01, branch `cp-0065`, from main at the merge of PR #68)
- why: the second new part that was promised on 2027-01-01.
- done: a new part, Large systems: E5 a store on Raft, in shards (`book44.js`), E6 batch and streams (`book45.js`), Z3 a casebook of designs: chat, feed, tickets, rides, video, money (`book46.js`). The old plans of E5 and E6 are gone from `data.js` and `hardware.js`. 86 projects on the path, in 16 parts. READING_AUDIT.md, section 7, says what was read and how much of it.
- tests: E5-1 runs 300 simulated nights with lost, doubled and late messages and crashes; five of six deliberately broken versions fail there, and the sixth fails at the check written for it. Every exercise with code has a reference solution that passes in the page's own runner, and the stub fails. All programs in the text ran; page walks; the full check; 390 pixels wide without sideways scrolling.
- not checked: a real phone; real clusters.
- blockers: B1 and B9 open.
- next contract: write, if the user wants them, the modules that are still only plans, to the teaching standard below.

## RELIGHT PROGRESS RECEIPT (superseded)

- checkpoint: CP-0060 (2027-01-01, branch `cp-0064`, from main at the merge of PR #67)
- why: the rest of the part on the cloud.
- done: W7 metrics, traces, logs and alerts (`book41.js`), W8 zones, regions, cells and disasters (`book42.js`), W9 the bill (`book43.js`). 83 projects on the path.
- read for them: in full chapter 6 of Google's SRE book and the article on shuffle sharding; in part the Prometheus page on histograms, the OpenTelemetry overview, the SRE workbook's chapter on alerting, the article on static stability, and AWS's papers on disaster recovery, fault isolation and cells. The prices in W9 were read from AWS's own price files (US East, N. Virginia, December 2026).
- tests: reference solutions pass and stubs fail; all programs in the text ran, and the text agrees with what they print; page walks; the full check.
- not checked: nothing was run on an AWS account; prices change.
- blockers: B1 and B9 open.
- next contract: write E5 a store on Raft in shards, E6 batch and streams, and Z3 a casebook of system designs, all to the teaching standard below.

## RELIGHT PROGRESS RECEIPT (superseded)

- checkpoint: CP-0059 (2027-01-01, branch `cp-0063`, from main at the merge of PR #66)
- why: on 2027-01-01 the user asked for the best possible course with system and infrastructure design, AWS and distributed systems, with nothing unfinished. C2 was the only project on AWS.
- done: a new part, The cloud, with six new modules, each a book with exercises that are checked in the page: W1 load balancing and overload (`book35.js`, which also has NEWMOD, for modules without an older text), W2 caching (`book36.js`), W3 DynamoDB (`book37.js`), W4 functions, queues and events (`book38.js`), W5 infrastructure as code (`book39.js`), W6 Kubernetes (`book40.js`). Level L15. 80 projects on the path.
- read in full for them: Amazon Builders' Library on retries, load shedding and caching; most of its article on health checks; Google SRE chapters 20 to 22; Scaling Memcache at Facebook; the DynamoDB paper without its section on benchmarks. Read in part: the DynamoDB, Lambda, SQS and Elastic Load Balancing guides, RFC 9111, Terraform's developer documents, the Kubernetes pages on controllers, scheduling, probes, deployments and resources.
- tests: every exercise with code has a reference solution (private/cl) that passes all checks, and the stub fails; every program in the text ran in the page; page walks; the full check.
- not checked: nothing was deployed to AWS, and no Kubernetes cluster or Terraform was run; a real phone.
- blockers: B1 and B9 open.
- next contract: write W7 observability, W8 regions and failure, W9 the bill, E5 a store on Raft in shards, E6 batch and streams, and Z3 a casebook of system designs, all to the teaching standard below.

## RELIGHT PROGRESS RECEIPT (superseded)

- checkpoint: CP-0058 (2026-12-31, branch `cp-0062`, from main at the merge of PR #65)
- done: parts 11 to 14 written as books: X1, X2, H1, H2 (`book30.js`), G1, G2, T1, T0 (`book31.js`), G3, G4, G5 (`book32.js`), K1, K4, J1, J2 (`book33.js`), J3, J4, Z2, D0 (`book34.js`). With that, all 74 modules on the path are books. `BOOKKIT.cpp` shows a C++ program with its question and build line. FLOW is gone from path.js: each book carries its own order. Contracts, checks, labs, answers and exercise ids unchanged.
- tests: every Python and JavaScript program of these 19 modules ran in the page without an error; the seven C++ programs were compiled with g++ and run as shown; page walk of all 19 modules; stage, audit and term checks; internal links; no page errors.
- not checked: a real phone; external links not reopened; Unity, Unreal, Luau and Blender snippets weren't run; labs and problem sets not run again (unchanged).
- blockers: B1 and B9 open.
- next contract: read 6.042J chapters 6, 7, 9 to 15, 20 and 21 and compare F2, F3 and F4 with them, then reword the worked solutions that still name lectures, all to the teaching standard below.

## RELIGHT PROGRESS RECEIPT (superseded)

- checkpoint: CP-0057 (2026-12-31, branch `cp-0061`, from main at the merge of PR #64)
- parts 9 and 10 (A1 askmynotes, A2 careful agent, A3 judge; R0 wordcount, R1 framepeek, R6 skies, R7 purse, R2 lampd, R8 benchbook, R10 saferun, R11 wordcount 1.0, R3 notary, R5 pocketdb, R9 faster, R4 Diaspora) rewritten as books in book26.js to book29.js. book1.js has a helper, rust, for the Rust programs with their Playground links.
- checks: all Python programs of the fifteen books ran in the page without errors; the Rust programs are the old ones, unchanged; steps at 390 and 1280 px, stages, audit, flow, order, tags, look and terms clean. The labs and problem sets of these modules were not run again (contracts and checks unchanged).
- not checked: a real phone; the Playground links were not opened.
- blockers: B1 and B9 open.
- next contract: rewrite X1, X2, H1 and H2 as books, then G1, G2, T1, T0, G3, G4 and G5, then K1, K4, J1 to J4, Z2 and D0, all to the teaching standard below.

## RELIGHT PROGRESS RECEIPT (superseded)

- checkpoint: CP-0056 (2026-12-31, branch `cp-0060`, from main at the merge of PR #63)
- part 8 (B1 chronoscope, B4 jobboard, B5 shrinker, B6 vault, C1 one command, C2 cloudplan, C3 jobs, C4 badline, C5 fire drill, Z1 design book, Z1b arcade backend) rewritten as books in book21.js to book25.js. Z1-1, C3-5 and Z1b-5 now carry their own situation in the task, since they had leaned on other modules.
- checks: all programs of the eleven books ran in the page without errors; steps at 390 and 1280 px, stages, audit, flow, order, tags, look and terms clean. The labs and problem sets of these modules were not run again (contracts and checks unchanged).
- not checked: a real phone; the links were not reopened.
- blockers: B1 and B9 open.
- next contract: rewrite A1, A2 and A3 as books, then R0, R1, R6, R7, R2, R8, R10, R11, R3, R5, R9 and R4, then the other modules in the order of PARTS, all to the teaching standard below.

## RELIGHT PROGRESS RECEIPT (superseded)

- checkpoint: CP-0055 (2026-12-31, branch `cp-0059`, from main at the merge of PR #62)
- part 7 (B2 inspector, B3 ledger, E1 keepdb, E2 packrow, E3 cartstore, E4 historian) rewritten as books in book18.js, book19.js and book20.js.
- checks: all 64 programs of the six books ran in the page without errors; steps at 390 and 1280 px, stages, audit, flow, order, tags, look and terms clean. The labs and problem sets of these modules were not run again (contracts and checks unchanged; no solutions at hand for simpledb).
- not checked: a real phone; the links were not reopened.
- blockers: B1 and B9 open.
- next contract: rewrite B1, B4, B5, B6, C1 to C5, Z1 and Z1b as books, then the other modules in the order of PARTS, all to the teaching standard below.

## RELIGHT PROGRESS RECEIPT (superseded)

- checkpoint: CP-0054 (2026-12-31, branch `cp-0058`, from main at the merge of PR #61)
- N3 (minish), N4 (tinygit), N8 (minigrep), N5 (tinyhttpd), N9 (tinydns), N2 (mylang), N1 (wasmc) and X3 (calc) rewritten as books: `relight/book14.js` to `book17.js` (118 pages of text).
- checks: all programs run in the page; steps at 390 and 1280 px 0 problems; stages, audit clean. Labs, problem sets and answers are unchanged and were not run again.
- blockers: B1 and B9 open.
- next contract: rewrite B2, B3, E1, E2, E3 and E4 as books, then the other modules in the order of PARTS, all to the teaching standard below.

## RELIGHT PROGRESS RECEIPT (superseded)

- checkpoint: CP-0053 (2026-12-31, branch `cp-0057`, from main at the merge of PR #60)
- P1 (csvdoctor), P4 (remindme), P3 (livesearch) and P2 (fetchmany) rewritten as books: `relight/book12.js`, `book13.js` (14, 13, 13 and 14 pages of text).
- Repaired: the change to be reviewed in P4-4 had lost its code, which stood in the list “You are done when”. It is back in the exercise.
- checks: all 28 programs run in the page; steps at 390 and 1280 px 0 problems; stages, audit clean. Contracts, checks and answers are unchanged.
- blockers: B1 and B9 open.
- next contract: rewrite N3, N4, N8, N5, N9, N2, N1 and X3 as books, then the other modules in the order of PARTS, all to the teaching standard below.

## RELIGHT PROGRESS RECEIPT (superseded)

- checkpoint: CP-0052 (2026-12-31, branch `cp-0056`, from main at the merge of PR #59)
- F3 (dupes), F4 (route) and F5 (roundtrip) rewritten as books: `relight/book9.js`, `book10.js`, `book11.js` (22, 28 and 24 pages of text).
- checks: all 25 programs run in the page; problem sets F3-7, F4-7, F5-5 12/12 each; steps at 390 and 1280 px 0 problems; stages, audit clean. The labs are unchanged and were not run again.
- blockers: B1 and B9 open.
- next contract: rewrite P1, P4, P3 and P2 as books, then the other modules in the order of PARTS, all to the teaching standard below.

## RELIGHT PROGRESS RECEIPT (superseded)

- checkpoint: CP-0051 (2026-12-31, branch `cp-0055`, from main at the merge of PR #58)
- F2a (samecond), F2 (nearest) and F2b (whatif) rewritten as books: `relight/book6.js`, `book7.js`, `book8.js` (18, 27 and 20 pages of text).
- Repaired: since CP-0048 the written defences had lost the case that they are about (the ticket, the numbers of the test, the shop). `TASK` keeps the old text as `given` now, and the page shows it as “The case”; book modules have it in their task.
- checks: all programs run in the page; labs F2a and F2b fail with the starter and pass with the solutions; problem sets 16/16 and 21/21 (F2’s lab and sets are unchanged and were not run again); steps at 390 and 1280 px 0 problems; stages, audit clean.
- blockers: B1 and B9 open.
- next contract: rewrite F3, F4 and F5 as books, then the other modules in the order of PARTS, all to the teaching standard below.

## RELIGHT PROGRESS RECEIPT (superseded)

- checkpoint: CP-0050 (2026-12-31, branch `cp-0054`, from main at the merge of PR #57)
- F1 (memspeed) and F1b (pipeview) rewritten as books: `relight/book4.js` (32 pages of text, 46 steps) and `relight/book5.js` (24 pages of text, 36 steps).
- BOOKKIT has OLD, box, c and tab now; BOOK stops with an error if an exercise has no new text.
- checks: all 19 programs run in the page; labs F1 and F1b fail with the starter and pass with the solutions (toollab was not run again, its code is unchanged); problem sets 21/21 and 22/22; page walk at 390 and 1280 px, 0 problems; stages, audit, terms clean.
- blockers: B1 and B9 open.
- next contract: rewrite F2a, F2 and F2b as books, then the other modules in the order of PARTS, all to the teaching standard below.

## RELIGHT PROGRESS RECEIPT (superseded)

- checkpoint: CP-0049 (2026-12-31, branch `cp-0053`, from main at the merge of PR #56)
- why: the user said that the course still reads like AI text and isn't a proper page-by-page course, and asked for his own prose and the textbooks as the model.
- done: S1, S2 and S3 written from scratch as books: 35, 35 and 31 pages, each page going on where the last one stopped, with labs, problem sets and project stages as pages in the same text. Files `book1.js` to `book3.js`; `BOOK(id, …)` replaces why, lesson, order, tasks and project. A module with `book` has no separate worked example and list of mistakes; those are in the text. Labs, checks, problem-set questions, answers and exercise ids unchanged.
- tests: all programs in the three modules run in the page; labs S1 to S3 with the starter (all parts fail) and the solution (all pass); their problem sets; steps.py 1,801 steps at 390 and 1280 px, problems 0; stages.py 285 stages, problems 0; audit, stages.mjs, flow, tags and headings clean. The Boeing directive, the UTF-8 letter, the Babington plot and the Dropbox article were looked up.
- not checked: a real phone. Most links weren't opened again. The other 71 modules are still in the old voice.
- blockers: B1 and B9 open.
- next contract: rewrite F1 and F1b as books, then the other modules in the order of PARTS, all to the teaching standard below.

## RELIGHT PROGRESS RECEIPT (superseded)

- checkpoint: CP-0048 (2026-12-29, branch `cp-0052`, from main at the merge of PR #55)
- done: all 74 modules: new task text and a first step for 411 of the 428 exercises (the other 17 are recordings, GitHub tools and two in S2 that already explain themselves); the last question in plain words for most modules and what it takes to be finished as a list for all; 17 of the 41 problem sets begin with the words and formulas they need, and 48 questions that sent the reader to a lecture now contain everything themselves. Files `tasks1.js`, `tasks2.js`, `lastq.js`, `psq.js`. Contracts, checks, ids, answers and worked solutions unchanged.
- tests: steps.py 1,779 steps at 390 and 1280 px, problems 0; stages.py 285 stages at 390 px, problems 0; flow, audit, stages.mjs, tag and heading checks clean; F1b lab run in the page.
- not checked: a real phone; the reworded questions by a second person; worked solutions still name lectures in places.
- blockers: B1 and B9 open.
- next contract: read the longer explanations, hints and lists in the exercises, and the worked solutions of the problem sets, some of which still name lectures, and bring them to the teaching standard below.

## RELIGHT PROGRESS RECEIPT (superseded)

- checkpoint: CP-0047 (2026-12-26, branch `cp-0051`, from main at the merge of PR #54)
The worked examples and the lists of common mistakes of 52 modules are written anew: examples1.js (P1, P4, P3, P2, B4, C2, X3, Z1b, B2, B3, B1, B5, B6, C1, C3, C4, C5, Z1, A1 to A3) and examples2.js (the Rust modules, X1, X2, H1, H2, G1 to G5, T0, T1, K1, K4, J1 to J4, Z2, D0). Left as they were, since they already work an example by hand in plain steps: S1 to F5, N1 to N5, N8, N9 and E1 to E4. Unchanged everywhere: the exercise instructions, contracts, labs, problem sets and last questions. Checked: new programs run in the page or compiled here, 1,779 steps at 390 and 1280 px and 285 stages without a problem. Not checked: as at CP-0046.
- blockers: B1 and B9 open.
- next contract: read the exercise instructions, problem sets and last questions of all modules once more and bring them to the teaching standard below.

## RELIGHT PROGRESS RECEIPT (superseded)

- checkpoint: CP-0046 (2026-12-26, branch `cp-0050`, from main at the merge of PR #53)
All 74 written modules are on the path now, in 14 parts. The 39 that were outside it have completely new lesson text: code1.js (P1, P4, P3, P2), code2.js (B4, C2, X3, Z1b), rust1.js and rust2.js (the twelve Rust modules), native1.js (X1, X2, H1, H2), gfx1.js (G1, G2, T1, T0, G3 to G5), game1.js (K1, K4, J1 to J4, Z2, D0). Each has a project in stages (project2.js, 156 new stages). New helpers in grow.js: js() for JavaScript that runs in the page (sandbox.js, data-lang), rs() with a link to the Rust Playground, cc() for C++. The 22 planned modules are no longer listed among the lessons, only under Ideas for later. Checked: every Python and JavaScript program in the page, every Rust and C++ program compiled and run here (private/mc/native.py), 1,779 steps and 285 stages at 390 and 1280 px without a problem. Not checked: the C#, Unreal, Luau, axum and YAML examples weren't compiled; the Playground links weren't opened; no real phone; no project built end to end; the labs weren't rerun with solutions. The worked examples and lists of mistakes of parts 5 to 14 still have the older text.
- blockers: B1 and B9 open.
- next contract: rewrite the worked examples and the lists of mistakes in the modules of parts 5 to 14 to the teaching standard below.

## RELIGHT PROGRESS RECEIPT (superseded)

- checkpoint: CP-0045 (2026-12-26, branch `cp-0049`, from main at the merge of PR #52)
Parts 7 and 8 have completely new text: relight/svc1.js (B1, B5, C5), svc2.js (B6, C1), svc3.js (C3, C4, Z1) and ai1.js (A1, A2, A3), each with runnable programs, experiments, homework and interview questions. In F1b and F5 all remaining teaching sections were rewritten in grow.js (left as they were: the lists of slips in the sources, what else the course has, and the lab notes). No module on the path is marked as harder to read any more. Checked: all snippets run in the page, except the sh blocks for Linux, of which loop.py and inject.py were run there; 1,545 steps at 390 and 1280 px without a problem; 129 project stages; the F1b lab with its solutions. The step test found an unescaped script tag in B6 that hid a section; it is fixed, and no module has swallowed headings now. Not done: a test on a real phone, projects built end to end, the other labs rerun. The modules outside the path (D0, P, X, G, T, J, R, H, K and others) still have older text and no staged project.
- blockers: B1 and B9 open.
- next contract: rewrite the text of the written modules outside the path (D0, P1 to P4, Z1b, B4, C2, X1 to X3, G1 to G5, T0, T1, J1 to J4, Z2, R0 to R11, H1, H2, K1, K4) to the teaching standard below.

## RELIGHT PROGRESS RECEIPT (superseded)

- checkpoint: CP-0044 (2026-12-26, branch `cp-0048`, from main at the merge of PR #51)
- **all six modules of part 6 are rewritten completely**: B2, B3 (`relight/db1.js`), E1, E2 (`db2.js`), E3, E4 (`db3.js`), in the same way as part 5 at CP-0043. Facts and measurements of the earlier text are kept; worked examples, traps, labs, problem sets and vivas are unchanged.
- sources: the earlier lessons. The papers and courses weren't read again.
- tests run this checkpoint: `snips.py` for the six modules (47 programs run in the page, results compared with the text); rules.py, plan.py and ledger.py on Linux with SQLite, which the page's Python doesn't have here; `steps.py` at 390 and 1280 px (1,523 steps, no problem); `stages.py`.
- not tested: the labs with solutions (their files weren't changed). A real phone.
- blockers: B1 and B9 open.
- next contract: rewrite the text of the modules of parts 7 and 8 (B1, B5, B6, C1, C3, C4, C5, Z1, A1 to A3) to the teaching standard below.

## RELIGHT PROGRESS RECEIPT (superseded)

- checkpoint: CP-0043 (2026-12-26, branch `cp-0047`, from main at the merge of PR #50)
- **all seven modules of part 5 are rewritten completely**, from the first line to the last: N3, N4, N8 (`relight/tools1.js`), N5, N9 (`tools2.js`), N2, N1 (`tools3.js`). Each begins with something that the learner can type or run, has small programs, an exercise with its answer after nearly every section, experiments, homework and three interview questions. All facts and measurements of the earlier text are kept. Worked example, traps, labs, problem sets and vivas are unchanged. The sections keep their subject and number.
- sources: the earlier lessons, which were written from the sources named in them. The sources weren't read again for this.
- tests run this checkpoint: `snips.py` for the seven modules (41 programs run in the page, results compared with the text); `steps.py` at 390 and 1280 px (1,511 steps, no problem); `stages.py`. The shell examples of N3 were run in bash. Links seen in a search: Pro Git, Russ Cox, Crafting Interpreters, MDN; the others stood in the course before.
- not tested: the labs weren't rerun with solutions (their files weren't changed). A real phone.
- blockers: B1 and B9 open.
- next contract: rewrite the text of the modules of part 6 (B2, B3, E1 to E4) to the teaching standard below.

## RELIGHT PROGRESS RECEIPT (superseded)

- checkpoint: CP-0042 (2026-12-25, branch `cp-0046`, from main at the merge of PR #49)
- **a project runs through every module of the path** (the user: "I should be building projects in each module"). `relight/project.js` holds one project for each of the 35, cut into stages (129 in all, and in the first eleven modules the exercise “For your GitHub” is the last one). A stage has something to build, a way to see that it works, and boxes to tick. The stages stand between the lessons (keys p1, p2, ... in path.js). In parts 5 to 8 a stage joins the parts from a lab to a tool of the learner's own.
- the modules of parts 5 to 8 now alternate: some reading, a lab, a stage. Before, all labs came after all of the text.
- F1b and F5 (`relight/grow.js`): new opening, programs to run, exercises with answers, links, experiments, homework, interview questions. The hardest sections are written anew: 5 of 16 in F1b, 8 of 17 in F5. **The other sections keep their earlier wording**, with additions. They no longer carry the note “harder to read”.
- **not done:** the text of the 24 modules in parts 5 to 8 is the old one, and the Start page says so. The 39 written modules outside the path have no staged project. 22 modules are planned only.
- the lessons that the renderer's cases name for F3, F4 and F5 pointed to old section numbers since CP-0039. Corrected in craft.js.
- tests run this checkpoint: `private/mc/stages.py` (129 stages at 390 and 1280 px, 23 programs run in the page); `snips.py F1b F5` (16 programs); `steps.py` (1,497 steps at both widths, no problem); `page.py` with the machlab solutions (all four parts, problem set 22 of 22); `flow.py`; `audit.js`, `stages.mjs`. plan.py, ledger.py, first.mjs, hello.py and the shell of N3 were run on Linux. Links: SciPy, Wikipedia (2), Redis, Gutenberg, Jepsen opened or seen in a search.
- not tested: a real phone; the projects weren't built from start to end by anybody; the later stages are instructions without a checker. hardlab wasn't rerun with its solution (its files weren't changed).
- blockers: B1 and B9 open.
- next contract: rewrite the text of part 5, N3 first, then N4, N8, N5, N9, N2, N1.

## RELIGHT PROGRESS RECEIPT (superseded)

- checkpoint: CP-0041 (2026-12-25, branch `cp-0045`, from main at the merge of PR #48)
- the demo now has eight scenes (`relight/demo.js`, taken out of index.html). The user asked for more scenes with controls, for first person, and then for hit boxes, pushing, doors, dynamic light and shadows, and an arena with bikes that leave glowing trails.
- six to look at: Ball and ring, Platform, Shadow person, Melting, Stairs, Many. One slider for each scene's own movement, turn, height, distance, lamp, fog; floor, colour of the light, characters; lamp or camera moving by itself. "Walk in" is first person: keys, a pad for touch, dragging to look around, the lamp in the hand, sliding along walls.
- two to play: Push and open (crates, a plate, a door with power, a switch, a ball to kick, several lamps with shadows) and Light bikes (own bike against two opponents, trails that light the floor, three views, fixed steps). "Show hit boxes" draws what is really compared.
- under each scene stands how the learner builds it and with which cases; the two games have 7 and 9 steps, with checks to write. The demo is an instrument: its code isn't offered as a solution, but it is in the public repository, like the demo before it.
- tests run this checkpoint: `private/ren/demo.py WIDTH`: walking into things in all scenes at 390 and 1280 px, never closer than allowed; pad, looking, camera. `private/ren/play.py`: 60 rounds of random pushing (no overlaps), the door (no power, open, not on somebody, closed), the ball stays inside, 100 to 150 games of bikes, all of which end without crossed trails. The last found a real fault, bikes that passed through a trail after landing exactly on it: repaired, and described in the guide. No page errors, no overflow.
- not tested: a real phone. The arena chooses its number of columns by the time that a frame takes.
- blockers: B1 and B9 open.
- next contract: as in CP-0039.

## RELIGHT PROGRESS RECEIPT (superseded)

- checkpoint: CP-0040 (2026-12-25, branch `cp-0044`, from main at the merge of PR #47)
- the demo (view #lamp: a lamp to drag, ball, column, ring, wet and mirror floor) had no link since CP-0036. The user asked for it. It is now the first tab under Renderer, linked on the Start card and in the goal of the ten cases whose result it shows. It must stay reachable.
- new in the demo: a choice of characters (all 95, dots, lines, letters, 0 and 1, or typed by the learner), and a list of the cases that teach each part.
- tests run this checkpoint: at 390 and 1280 px, reached from the Start page; dragging the lamp and 12 settings each change the picture; no page errors, no overflow. Not tested on a real phone.
- blockers: B1 and B9 open.
- next contract: as in CP-0039.

## RELIGHT PROGRESS RECEIPT (superseded)

- checkpoint: CP-0039 (2026-12-25, branch `cp-0043`, from main at the merge of PR #46)
- F3 (data structures) and F4 (trees, graphs, dynamic programming) are rewritten to the teaching standard, in `relight/struct.js` and `relight/graphs.js`: each begins with a small case, 16 programs to run, an exercise with its answer after nearly every section, links, experiments, homework, and four interview questions each. The labs now stand between the sections that they need (FLOW in path.js). Exercises, traps and checks are unchanged. Still 74 of 96 modules.
- sources: the 6.006 and 6.046J notes, read in full at CP-0021 and CP-0028, by way of the earlier lesson. They weren't read again. **Not read for this:** 6.042J chapters 9 to 15, 20 and 21, and CS50 lectures 3 to 5. Karatsuba, the dates of Dijkstra and AVL, and the notes beside the links rest on general knowledge.
- tests run this checkpoint: all 16 programs through the page, and the text agrees with their output. One claim in the text was wrong and was found this way (the common subsequence of two words). All 1,363 steps at 390 px. The pages of all modules and cases at 390 and 1280 px: no page errors, no overflow. The hand-worked tables (radix sort, rising sequence, railway) were checked against programs or by hand.
- links: all opened, except three to python/cpython on GitHub, which can't be reached from here.
- not run: dslab, graphlab and treelab with their solutions (unchanged). The new pages at 1280 px were tested as whole pages, not step by step.
- blockers: B1 and B9 open.
- next contract: F1b and F5 to the teaching standard, then the modules from part 5 on. Their text is the old one.

## RELIGHT PROGRESS RECEIPT (superseded)

- checkpoint: CP-0038 (2026-12-25, branch `cp-0042`, from main at the merge of PR #45)
- the learner's renderer. The user asked to improve it, with goals, links, homework and experiments "until mastery", and to make everything flow.
- a case is now shown one step at a time, like a module: goal, one step for each section, worked example, further reading, paper, code, experiments, homework, mastery. 513 steps in 35 cases. One page is still a button, and on a wide screen it is the old split view.
- new data (`relight/craft.js`): for each case a goal, the sections of the course to read first, 2 to 5 links, two or three experiments with what happens, two or three pieces of homework, one interview question with an answer. The cases form six parts, each with a goal, something to build, something to show, and a question.
- experiments run on a copy of the learner's own solution (`RB.tryCase`), show both pictures and the checks that notice the change, and accept a function `myCheck()`.
- mastery is six points: checks, review questions, predictions, homework, the interview question, and three of the five days of recall. Stored in `relight-steps`, mirrored to the account.
- the course and the renderer now point to each other: a case links to the exact section, that visit doesn't move the learner's place in the module, and a link leads back. A module's first step names the cases that use it.
- **checks that are too weak** (found by the experiments, not changed, because of the rule about tests): case 7 accepts a lift of 0.25; case 13 accepts a step that isn't divided; case 18 accepts the last box instead of the nearest; case 26 accepts a point with only its heaviest bone. The learner is told, and asked to write the missing check.
- tests run this checkpoint: private solutions now exist for all 35 cases, and all pass. 71 changes were run against them, and the texts say what happened. All 513 steps, solved and unsolved, at 390 and 1280 px: no page errors, no overflow. Cases 1 and 3 solved through the page from an empty browser, with experiments, mastery, one page, a visit to a lesson and back. The pages of all modules and cases.
- links: 80 addresses opened, and their titles read. The articles weren't read again; the notes beside them rest on general knowledge of them. a1k0n/asciitracing refused the check from here.
- not tested: `relight-steps` arriving from the account on a second device.
- fixed: case 25 named a module H7 that doesn't exist.
- blockers: B1 and B9 open.
- next contract: F1b, F3, F4 and F5 to the teaching standard.

## RELIGHT PROGRESS RECEIPT (superseded)

- checkpoint: CP-0037 (2026-12-25, branch `cp-0041`, from main at c8e2c95, the merge of PR #44)
- CP-0036 had hidden the learner's own project, the ASCII renderer, behind a tab named Engine. It now has its own card on the Start page: solved cases, the next case, and links to the picture, the cases and the workshop. The tab is named Renderer. No case was changed.
- tests run this checkpoint: at 390 px, the card with no case solved and with two solved, its button, all renderer views, no page errors, no overflow. Not tested: progress that arrives from the account, which now redraws the card.
- artifact: version 1798264930-ba84, private.
- blockers: B1 and B9 open.
- next contract: as in CP-0036.

## RELIGHT PROGRESS RECEIPT (superseded)

- checkpoint: CP-0036 (2026-12-25, branch `cp-0040`, from main at d390726, the merge of PR #43)
- curriculum phase: the way into the course. The user said that he had no idea where to start, and asked if the curriculum is project based. It was only in part: projects stood at the end of long pages, and four of the first eleven modules had none. 74 of 96 modules are written (77%), as before.
- new Start page (`relight/path.js`, now the first view): one button to the next step, how it works, and 35 projects in 8 parts.
- a module is now shown one step at a time, with Next, a list of the steps, and the place saved in the account. For S1 to S3, F1, F1b, F2a, F2 and F2b the labs stand right after the sections that they need. Other modules keep lesson, example, mistakes, exercises. The old view on one page is a button.
- five tabs in place of eight: Start, Course (all modules), Engine, Practice, Progress. All old addresses still work.
- new projects for the learner's GitHub, without checkers: F1b-7 (pipeview), F3-10 (dupes), F4-12 (route), F5-7 (roundtrip). So all of the first eleven projects end in something of his own. In parts 5 to 8 the lab is the project.
- tests run this checkpoint: every step of all 74 modules (1,354) at 390 and 1280 px through the Next button: no page errors, no overflow, each step starts at the top. The place is kept after leaving and after a reload. Progress of the old version is recognised. A program runs inside a step, and a clue keeps the step. The labs of S1 and S3 on one page. The example picture of pipeview follows the rule that it states; it was worked out by hand.
- not run: the labs inside the step view (they use the same code), except opening one. `tools/res2`.
- sources: nothing new was read.
- artifact: version 1798261706-5319, private.
- blockers: B1 and B9 open.
- next contract: F1b to the teaching standard, then F3, F4 and F5. The Start page says that their text is still harder to read.

## RELIGHT PROGRESS RECEIPT (superseded)

- checkpoint: CP-0035 (2026-12-25, branch `cp-0039`, from main at d7fe418, the merge of PR #42)
- curriculum phase: the beginning of the course. **74 of 96 modules are written (77%).**
- read in full: CS50 lecture 2 (transcript, fall 2025, 27,700 words). Of its problem set: the text of Readability, and Caesar except its last hints. **Not read:** lectures 3 to 10 and the notes.
- new: **S3, Under the hood** (`relight/hood.js`, after S2): debugging and debuggers, the four steps of compiling, memory, arrays, reading too far, strings, arguments, ciphers. Twelve sections, 6 programs to run, 5 interview questions, a 12-question problem set.
- new lab `lab/memlab/` (Python, key `me`), three parts, 13 checks: numbers and strings in a row of bytes; reading level, Caesar's cipher and breaking it; a small debugger with sys.settrace.
- projects for the learner's GitHub: S3-5 (stepper) and S3-6 (a program in C, tested with the sanitizers). Neither has a checker.
- tests run this checkpoint:
  - memlab: the solution passes 40 of 40 runs, the starter 0 of 13. 48 planted faults: 47 caught, the other doesn't change what the function does.
  - All three parts and the problem set through the page. All 36 small programs of S1 to S3. The pages of all modules and cases at 390 and 1280 px: no page errors, no overflow of the page.
  - The output of compilers, pdb, gdb, the sanitizers, the addresses and the times for strlen come from real runs (gcc 13, clang 18), shortened where the text says so or to fit a phone.
- not from a source read for this: Heartbleed, buffer overflows, AES and the history of frequency analysis rest on general knowledge. The lesson links to pages about them, except AES.
- not run: the other labs and `tools/res2`, which didn't change.
- artifact: version 1798254900-40df, private.
- blockers: B1 and B9 open.
- next contract: F1b to the teaching standard, then F3, F4 and F5, with 6.042J chapters 9 to 15, 20 and 21 and CS50 lectures 3 to 5 for F3 and F4.

## RELIGHT PROGRESS RECEIPT (superseded)

- checkpoint: CP-0034 (2026-12-25, branch `cp-0038`, from main at d1e7d0a, the merge of PR #41)
- curriculum phase: the beginning of the course. 73 of 95 modules are written (77%), as before. **S2 now has a checked lab. B10 is closed:** the user said yes to building it.
- new lab `lab/firstlab/`, three parts, 12 checks: values and decisions; text, lists and dictionaries; a command-line tool with options, messages and exit status. Key `fl` in sdbkit.js. Exercises S2-6 to S2-8, placed before the GitHub project S2-4.
- S2-4 (tally) now asks for a version of the learner's own, written again from an empty file, since the lab builds the core.
- sources: nothing new was read.
- tests run this checkpoint:
  - The solution passes 40 of 40 runs, the starter 0 of 12. 42 planted faults: 40 caught, the other two don't change what the program does.
  - All three parts through the page, starter and solution, with startlab and the problem sets S1-4 and S2-1. All 23 small programs of S2. The pages of all modules and cases at 390 and 1280 px: no page errors, no overflow of the page.
  - The solution was used as a real command: with a pipe, a missing file and a wrong option.
- not run: the other labs and `tools/res2`, which didn't change.
- artifact: version 1798254345-a699, private.
- blockers: B1 and B9 open.
- next contract: CS50 lecture 2 (arrays, strings, debugging). Then F1b, F3, F4 and F5 to the same standard, with 6.042J chapters 9 to 15, 20 and 21 for F3 and F4.

## RELIGHT PROGRESS RECEIPT (superseded)

- checkpoint: CP-0033 (2026-12-25, branch `cp-0037`, from main at f2c4577, the merge of PR #40)
- curriculum phase: the beginning of the course. The user asked for the way CS50 and Code in Place teach, from the start, with links, many things to run, work for his GitHub, and practice in explaining to an interviewer. **73 of 95 modules are written (77%).**
- read in full: CS50 lectures 0 and 1 (transcripts, fall 2025), the Karel reader (chapters 1 to 9), the Python Reader of Code in Place 2020 (16 pages; a few lines are cut off on the web pages), RFC 3629 sections 1 to 3. **Not read:** CS50 lectures 2 to 10 and its notes. They are linked and not cited as sources.
- new: **S1, The beginning** (`relight/start.js`): information, algorithms, small parts. **S2, First programs** (`relight/first.js`): values to a finished command-line tool. Both before F1.
- new lab `lab/startlab/`, three parts, 11 checks: bases, UTF-8 and a hex dump; three searches with counted looks; a robot.
- new in the page: a program in a lesson can be changed and run where it stands (46 programs). Links open in their own tab.
- `relight/deeper.js` adds to D0, F1, F1b, F2a, F2 and F2b: links beside the topic, 16 programs, 19 interview questions, and the projects F1-12 (memory speed), F2a-6 (samecond), F2-10 (nearest), F2b-6 (whatif). S1-5 (peek) and S2-4 (tally) are two more. S1 and S2 have 9 interview questions.
- tests run this checkpoint:
  - startlab: the solution passes 60 of 60 runs, the starter passes 0 of 11, the checker finds 36 of 36 planted faults. All three parts pass through the page.
  - Every small program was run in the page, and its output compared with the text. This found that unittest and cProfile didn't see the program; fixed.
  - The problem sets S1-4, S2-1, F2-9, F2a-4, F1b-5 and F2b-4 were answered through the page, all right. The printed answers of S2-1 come from running the code. Every module and case page at 390 and 1280 px: no page errors, no overflow of the page.
  - 90 links were opened. Three (nand2tetris) and three (Wikipedia) refused at the last run because of many requests, and had opened before.
  - The memory program of F1 was measured here: rows 0.04 s, columns 0.7 s.
- not run: the hex dump against the real `hexdump` (not installed here; the learner does this in S1-5). `tools/res2`, mathlab, toollab, beta (unchanged). The six GitHub projects have no checker and no reference solution; the learner writes the tests.
- **B10, open:** a lab for S2 (values, text, a tool; private solution, checker, planted faults) was drafted. The workspace's automatic permission check refused the command that would have built it, so it doesn't exist. It needs the user's decision. S2 has a checked problem set, six programs to repair, and two tasks with the learner's own tests.
- artifact: version 1798243117-baa9, private.
- blockers: B1, B9 and B10 open.
- next contract: CS50 lecture 2 (arrays, strings, debugging) for S2 or an S3. Then F1b, F3, F4 and F5 to the same standard, with 6.042J chapters 9 to 15, 20 and 21 for F3 and F4.

## RELIGHT PROGRESS RECEIPT (superseded)

- checkpoint: CP-0032 (2026-12-25, branch `cp-0036`, from main at c5d9f71, the merge of PR #39)
- curriculum phase: depth. The user said that a learner must not have to look things up or be confused by the language. 71 of 93 modules are written, as before. **F1 and F2 were summaries of their courses. They now teach from the beginning.**
- F1: rewritten, 18 sections, the page has about 8,900 words (was 3,600). New: processes and streams with real output, hashes, binary and hexadecimal, logarithms, entropy and Huffman by hand, two's complement by hand, gates and an adder column by column, one instruction encoded by hand, a program traced step by step, a stack frame built word by word, a cache trace.
- F2: rewritten, 14 sections, about 9,000 words (was 4,500). New: vectors, lengths and the dot product; matrices; a line fitted by hand; induction with a first example; binary search and fast powers traced; congruence; Euclid and the Pulverizer line by line; why inverses exist; proofs of Fermat's theorem and of phi(pq); RSA with numbers that can be checked by hand; probability from the start.
- F2a: how the words are written in mathematics and in code, tables for the examples, clauses worked out, quantifier signs, sets and relations with a small example, joins. F2b: six slogans replaced by plain statements.
- the hour estimates of F1 and F2 are removed. They came from the first outline and were never measured.
- new tool `tools/terms.mjs`: words that a lesson uses before it explains them. 58 of 293 are listed for F1 to F2b. They were read one by one: headings, everyday words, or a pointer to the section that explains them. One real gap (probability in F1) is closed.
- sources: nothing new was read. The sections on binary numbers, vectors and matrices use standard definitions. The rest rests on the sources already recorded.
- tests run this checkpoint:
  - The traces (shell output, Beta program and its words, cache, Euclid, binary search, fast powers, RSA) come from running them. Simple sums were done by hand.
  - All problem sets were answered through the page, all right. The labs beta (two starters), prooflab and oddslab pass through the page. Every module and case page at 390 and 1280 px, no page errors, no overflow of the page. Four boxes of real output in F1 and two tables in F2a scroll sideways on a phone.
- not run: `tools/res2`, mathlab, toollab. The exercises and labs didn't change.
- **still written as summaries:** F1b, F3, F4 and F5 are dense. The modules after them haven't been checked for this.
- artifact: version 1798242017-1145, private.
- blockers: B1 and B9 open.
- next contract: F1b to the same standard. Then 6.042J chapters 9 to 15, 20 and 21, and F3, F4 and F5.

## RELIGHT PROGRESS RECEIPT (superseded)

- checkpoint: CP-0031 (2026-12-25, branch `cp-0035`, from main at 24f7823, the merge of PR #38)
- curriculum phase: reading audit, and one new module. **71 of 93 modules are written (76%).**
- read in full this checkpoint, of the 6.042J textbook: the problems of chapters 5, 8 and 16 to 19, and chapters 1 to 4 with their problems (about 73,000 words, from the text layer; figures aren't in it, and some overbars and exponents are lost there). With CP-0030, chapters 1 to 5, 8 and 16 to 19 are done. The problems were read as sources of ideas; not every one was worked out.
- **not read:** chapters 6, 7, 9 to 15, 20 and 21, and the slides of the 35 sessions (about 143,000 words). So 6.042J isn't finished, but what F2 needs from the textbook is.
- new: **F2a, Statements and proofs: logic, quantifiers, relations** (`relight/proof.js`, before F2). A worked example, a 16-question problem set, a written defence.
- new lab `lab/prooflab/`, three parts, 15 checks: formulas up to a small SAT solver; quantifiers, counter models, relations; proofs as programs, with a shrinker for failing inputs.
- added to F2: safe but stuck (the toll bridge); a quantity that can't grow; check digits; the Chinese Remainder Theorem; what an RSA private key gives away. One trap, five questions.
- added to F2b: tests in groups; one sender out of n; waiting times for patterns; proving that something exists by an average; selected results in journals. Five questions, two more slips of the book. F2 and F2b had no statement that contradicts what was read.
- tests run this checkpoint (private scripts in `pf/`, `mc/` and `od/`):
  - prooflab: the solution passes 100 times in a row and in browser Python through the page; the starter fails all 15. 50 deliberate faults: 49 caught, the other is equivalent.
  - oddslab passes again through the page.
  - The numbers in F2a and in the additions are computed by script, except simple sums.
  - All problem sets of all modules were answered through the page, all right. Every module and case page at 390 and 1280 px, no page errors, no overflow.
- not run: the stored exercise solutions in `tools/res2`, mathlab and the other labs, which didn't change.
- artifact: version 1798241102-c411, private.
- blockers: B1 and B9 open.
- next contract: 6.042J chapters 9 to 15, 20 and 21 against F3 and F4, then 6 and 7, then the sessions. Then the problem sets of 6.046J and 6.006.

## RELIGHT PROGRESS RECEIPT (superseded)

- checkpoint: CP-0030 (2026-12-25, branch `cp-0033`, from main at d4c0c84, the merge of PR #36)
- curriculum phase: reading audit, and one new module. **70 of 92 modules are written (76%).**
- read in full this checkpoint, of the 6.042J textbook: the text of chapters 5, 8, 16, 17, 18 and 19 (about 57,000 words, from the text layer; figures aren't in it).
- **not read:** the problems at the end of the sections of these chapters (about 38,000 words), chapters 1 to 4, 6, 7, 9 to 15, 20 and 21, and the slides of the 35 sessions (about 143,000 words). So 6.042J isn't finished.
- new: **F2b, Probability: conditions, averages and rare events** (`relight/chance.js`, after F2). A worked example, a 16-question problem set, a written defence.
- new lab `lab/oddslab/`, three parts, 15 checks.
- added to F2: induction, strong induction and stronger claims; an order that isn't a number; remainders of negative numbers and exponents; which amounts the jugs can reach; where primes come from, and moduli that share one; why RSA gives the message back. Two traps, four questions. F2 had no statement that contradicts these chapters.
- slips in the textbook are listed in F2b.
- tests run this checkpoint (private scripts in `od/`):
  - oddslab: the solution passes 100 times in a row and in browser Python through the page; the starter fails all 15. 39 deliberate faults, all caught.
  - The numbers in F2b and in F2's additions are computed by script, except simple sums.
  - All problem sets of all modules were answered through the page, all right. Every module and case page at 390 and 1280 px, no page errors, no overflow.
- not run: the stored exercise solutions in `tools/res2`, mathlab and the other labs, which didn't change.
- artifact: version 1798240412-dbed, private.
- blockers: B1 and B9 open.
- next contract: the rest of 6.042J. For F2: the problems of chapters 5, 8 and 16 to 19, and chapters 1 to 4. For F3 and F4: chapters 9 to 15, 20 and 21. Then the sessions, and then the problem sets of 6.046J and 6.006.

## RELIGHT PROGRESS RECEIPT (superseded)

- checkpoint: CP-0029 (2026-12-25, branch `cp-0032`, from main at 02658ad, the merge of PR #35)
- curriculum phase: reading audit, and one new module from a course that is now read. **69 of 91 modules are written (76%).**
- read in full this checkpoint: MIT 6.004 (Spring 2017): the transcripts of all 21 lectures (about 173,000 words) and all 17 worksheets with their answers. The answers of 15 are handwritten scans and were read as images. Not read: the figures on the lecture slides, and the course notes that some lectures mention, which aren't in the library. An interview about the course and a podcast are not course content.
- new: **F1b, The machine: gates, clocks, pipelines and shared memory** (`relight/machine.js`, after F1). A worked example, a 22-question problem set, a written defence.
- new lab `lab/machlab/`, four parts, 14 checks: delays and sums of products; clocks, states and pipelines; a compiler and the pipelined Beta; virtual memory, strong priorities, MESI.
- added to F1: codes for pairs of symbols; why arguments are pushed last first and why PUSH moves SP first; what a conflict and a block size cost; reading a stack; four questions. F1 had no statement that contradicts 6.004.
- corrected in the beta lab's checker: it rejected a correct `fib` that saves only one register. It now counts the calls. It also tests a JMP whose link register is its target.
- slips in the transcripts are listed in F1b.
- `tools/stages.mjs` and `tools/audit.js` now load `algo3.js` and `machine.js` too.
- tests run this checkpoint (private scripts in `bt/` and `mc/`):
  - beta has a solution again. It passes the checker ten times in a row. 39 deliberate faults: 38 caught, the other is equivalent.
  - machlab: the solution passes 100 times in a row; the starter fails all 14. 53 deliberate faults: 52 caught, the other is equivalent.
  - Both labs also pass in browser Python (Pyodide 0.27.5), and through the page, except beta's parts 2 and 4, which ran in the harness in Node only.
  - The numbers in F1b and in F1's additions are computed by script. The problem sets of F1 (21) and F1b (22) were answered through the page, all right.
  - Every module and case page at 390 and 1280 px, no page errors, no overflow.
- not run: the stored exercise solutions in `tools/res2`, and the other labs, which didn't change.
- artifact: version 1798239984-9812, private.
- blockers: B1 and B9 open.
- next contract: 6.042J for F2: the rest of the textbook and the 35 sessions. Then the problem sets of 6.046J and 6.006.

## RELIGHT PROGRESS RECEIPT (superseded)

- checkpoint: CP-0028 (2026-12-25, branch `cp-0028`, from main at ed1768a, the merge of PR #31)
- curriculum phase: reading audit, and one new module from a course that is now read. **68 of 90 modules are written (76%).**
- read in full this checkpoint: MIT 6.046J, all 24 typed lectures and all 11 recitations (about 56,000 words, from the text layer; figures aren't in it). The handwritten versions of the lectures have no text and weren't read. The problem sets, quizzes and the final (about 50,000 words) aren't read.
- new: **F5, Algorithms III: proofs, coins, flows and hard problems** (`relight/algo3.js`, after F4). Eighteen lesson sections, a worked example, a 12-question problem set, a written defence.
- new lab `lab/hardlab/`, four parts, 18 checks: meetings, selection, Freivalds; skip list, perfect hashing; flow, cut, matching, elimination; vertex cover twice and exact, round trip, partition scheme, a reduction.
- added to F4: schedules as difference constraints (lecture 11). F3 and F4 had no statement that contradicts 6.046J.
- six mistakes in the notes are listed in F5.
- tests run this checkpoint (private scripts `hr/src.py`, `hr/pset.py`, `hr/mut.py`):
  - The solution passes the checker ten times in a row, and all four parts in browser Python (Pyodide 0.27.5 with the app's own harness, in Node).
  - 41 deliberate faults: 37 caught. The other four are equivalent or valid other ways.
  - The numbers in the lesson are measured, the problem set's answers computed.
  - mathlab, dslab, graphlab, treelab and httplab parts 1 to 3 also pass in browser Python.
  - The 66 stored exercise solutions pass. The seven problem sets of F1 to F5 were answered through the page, all right. Every module and case page at 390 and 1280 px, no page errors, no overflow.
- not tested: the beta lab in F1, since no solution of it is at hand.
- artifact: version 1798238083-21c3, private.
- blockers: B1 and B9 open.
- next contract: 6.004's worksheets for F1, then 6.042J for F2, because the learner starts there. Then 6.046J's and 6.006's problem sets.

## RELIGHT PROGRESS RECEIPT (superseded)

- checkpoint: CP-0027 (2026-12-25, branch `cp-0027`, from main at ab1748a, the merge of PR #30)
- curriculum phase: reading audit. **N8's articles are all read in full.** With E3, E4, N9 and N5 that makes five modules.
- read in full this checkpoint: Russ Cox's articles 1 to 3 (2007, 2009, 2010); Kernighan's text on Pike's matcher; Thompson 1968 (from the scan's text layer; its small drawings and some machine code are damaged there). The graphs in Cox's articles can't be read from the text, only the numbers in it. Of the sources of Go and RE2, only the cited parts are read. Cox's fourth article, on the trigram index, isn't used and wasn't read.
- corrected in N8: the time without the test for doubles *can* grow exponentially, it needn't; the number of stored states (one more than was said).
- added to N8: a backtracker with a memory; shortest and longest in Pike's matcher; milder slow patterns; what copies cost, and `x+` without one; what Thompson's article really says about doubles and `a**`; which engine RE2 uses for which question, with the backward search for the beginning; what the guarantee costs; how GNU grep treats references. Two traps, one reference. The problem set has 12 questions (was 8). The lab is unchanged.
- tests run this checkpoint (private script `re/src.py`, a small engine written apart from the lab):
  - Backtracker with memory: 240 comparisons for n = 15 where the plain one needs 278,527. Same yes or no as Python's `re` for 20,000 random patterns.
  - `a*` six times without the test for doubles: 4,368 threads after ten letters; with it 6.
  - Beginning found by a backward search: 2,773 random cases, none wrong.
  - The lab's checker accepts `x+` with a split that leads back (three runs).
  - N8's problem set through the page in Chrome. Every module and case page at 390 and 1280 px, no page errors, no overflow.
- artifact: version 1798235725-2ba6, private.
- blockers: B1 and B9 open.
- next contract: 6.046J (F3, F4), then the rest of the order in READING_AUDIT.md.

## RELIGHT PROGRESS RECEIPT (superseded)

- checkpoint: CP-0026 (2026-12-25, branch `cp-0026`, from main at 0fb609d, the merge of PR #29)
- curriculum phase: reading audit. **N5's three standards are read in full**, after the sources of E3, E4 and N9.
- read in full this checkpoint: RFC 9110, 9112 and 6585, with their appendices.
- corrected in N5's lab (`lab/httplab/`): two rules contradicted RFC 9110. HTTP/1.2 to 1.9 now count as HTTP/1.1 (section 6.2; the lab demanded 505). GET, HEAD and DELETE with If-Match for a missing file now give 404 (section 13.2.1; the lab demanded 412). The checker accepts the old answers too, so solutions that passed still pass.
- corrected in N5's lesson: what the standard says about both kinds of length together.
- added to N5: safe and idempotent methods, and what may be repeated; strong and weak tags, dates, the order of conditions; a lost answer to a careful PUT; If-Range; many ranges; 428 and 429; when to refuse after Expect; five kinds of places where the lab does less than the standards. Three traps, two points for the proxy exercise, one reference. The problem set has 12 questions (was 8).
- tests run this checkpoint (private script `ht/src.py`):
  - Every statement about the lab's behaviour was tried on the private solution.
  - The new checker: the corrected solution passes 6 times in a row, the solution for the old rules passes 3 times. Of 42 deliberate faults in part 1, and in the conditions and ranges of part 2, 41 are caught. The missed one was missed before too: a second test in the solution catches the same input.
  - Found on the way: a Range with 5,000 digits made the private solution answer 500. Corrected there. The checker doesn't test it.
  - N5's problem set through the page in Chrome. Every module and case page at 390 and 1280 px, no page errors, no overflow.
- artifact: version 1798235516-cc9d, private.
- blockers: B1 and B9 open.
- next contract: N8 (Cox 1 to 3, Kernighan, Thompson 1968), then 6.046J.

## RELIGHT PROGRESS RECEIPT (superseded)

- checkpoint: CP-0025 (2026-12-25, branch `cp-0025`, from main at c1055ee, the merge of PR #28)
- curriculum phase: reading audit. **N9's sources are all read in full**, after E3's and E4's.
- read in full this checkpoint: RFC 1034, 1035, 2181, 2308, 5452, 6891 and 8020.
- corrected in N9 (`relight/build.js`): when "tc" is set, and that nothing of such a response is kept; records of one set with different TTLs; what "aa" covers after an alias; who may pass on an OPT record.
- added to N9: how secondary servers copy a zone; aliases stand alone; names for addresses; the chance of a forgery, and the attack with ever new names; upper limits for "no"; four rules of RFC 1035 that no longer hold; six places where the lab does less than the standards. Two traps. The problem set has 12 questions (was 8). The lab is unchanged.
- tests run this checkpoint (private scripts `dn/src.py`, `dn/forge.py`):
  - RFC 5452's formula gives its figures of 10% after a day and 50% after a week. Its section 8.1 (50% in 7 seconds, 116 hours) only comes out with one server and not 2.5. The lesson says so.
  - Two forgeries against the private solution of the lab: a false referral is refused; a false alias within the zone is believed and replaces the remembered address. The first draft of the text had claimed the referral.
  - The lab's checker with the private solution: all checks pass. N9's problem set through the page in Chrome. Every module and case page at 390 and 1280 px, no page errors, no overflow.
- artifact: version 1798231040-4314, private.
- blockers: B1 and B9 open.
- open question for later: whether the lab should demand RFC 2181's order of trust, which would stop the replacement. It would need a new check, and solutions that pass today would fail.
- next contract: N5 on RFC 9110, 9112 and 6585 (about 86,000 words), then N8 (Cox 1 to 3, Kernighan, Thompson 1968), then 6.046J.

## RELIGHT PROGRESS RECEIPT (superseded)

- checkpoint: CP-0024 (2026-12-25, branch `cp-0024`, from main at e6eb099, the merge of PR #27)
- curriculum phase: reading audit. **E4's sources are all read in full**, as E3's are.
- read in full this checkpoint: Lamport 1978 with its appendix; Herlihy and Wing 1990 with its appendices; Terry and others 1994; the Spanner paper 2012 with its appendix; Kleppmann 2016; MIT 6.5840 lectures 8 and 12, and their questions and answers. The text of the two older papers comes from scans, so some formulas and all drawings are damaged there.
- corrected in E4: the lesson said that Spanner's clock interval is mostly below a millisecond wide. It took that from MIT's notes, which rest on a figure measured just after asking the time servers. The paper gives half the width as 1 to 7 ms, about 4 ms most of the time.
- added to E4: why one server that grants requests in order of arrival is not enough; state machines; locality, no forced waiting, and the difference to serializability; what read your writes doesn't promise; sessions with vectors when every server takes writes; clocks that only count forward; writes delayed in the network, and Redlock; Lamport's bound for real clocks. Two traps, two references. The problem set has 12 questions (was 8). The lab is unchanged.
- tests run this checkpoint (private script, `tm/src2.py`):
  - Lamport's rule for real clocks, six processes in a ring, 20 runs: largest difference 19 ms, bound 30 ms.
  - Herlihy and Wing's history with two queues: an order exists for each queue alone, none for both.
  - Terry's vectors, four servers, 150 runs for each case: with no test all four promises are broken in every run; with all four, none.
  - E4's problem set through the page in Chrome. Every module and case page at 390 and 1280 px, no page errors, no overflow.
- artifact: version 1798230808-74a6, private.
- blockers: B1 and B9 open.
- next contract: N9 on RFC 1034, 1035, 2181, 2308, 5452 and 6891, then N5 on RFC 9110, 9112 and 6585, then N8.

## RELIGHT PROGRESS RECEIPT (superseded)

- checkpoint: CP-0023 (2026-12-25, branch `cp-0023`, from main at 63d1e58, the merge of PR #26)
- curriculum phase: reading audit. All source hosts that were tried are open now (READING_AUDIT.md, section 4). **E3 is the first of the newer modules whose sources are all read in full.**
- read in full this checkpoint: DeCandia and others, Dynamo (2007); Bailis and others (2012). The curves in their figures can't be read from the text, only the numbers printed beside them.
- corrected in E3: the lesson said that a read misses the last write "much less" often in practice than by chance. Right after the write that is false for one of the systems measured (56% against 67%). It now gives the measured numbers and says that the chance falls with time.
- added to E3: how the homes of a key are found (consistent hashing, virtual nodes, fixed pieces); when a sloppy quorum still overlaps; what the choices of N, W and R buy; how Dynamo shortens its vectors; missing the last k writes; where conflicts came from. The problem set has 13 questions (was 11). The lab is unchanged.
- tests run this checkpoint:
  - The model of Bailis and others, written from section 4.1 and 5.1 of the paper, with 200,000 runs for each case: 94.3% and 99.9% against the paper's 94% and 99.9%; 42.0% and 99.9% against 41% and 99.9%.
  - Consistent hashing with 100,000 keys, going from 10 to 11 servers: 8.5% move with 200 places each, all to the new server; 91% with hash mod n.
  - E3's problem set through the page in Chrome. Every module and case page at 390 and 1280 px, no page errors, no overflow.
- downloaded for the next steps, not read: the RFCs behind N5 and N9, Cox's articles, Lamport 1978, Herlihy and Wing, Spanner, Kleppmann 2016, MapReduce, Raft, the Dataflow paper, and notes, questions and labs of MIT 6.5840.
- artifact: version 1798228708-291c, private.
- blockers: B1 and B9 open. B8 closed.
- next contract: E4 on its sources in full (Lamport, Herlihy and Wing, Spanner, Terry, Kleppmann, two sets of 6.5840 notes). Then N9 and N5 on their RFCs, and 6.046J for F3 and F4.

## RELIGHT PROGRESS RECEIPT (superseded)

- checkpoint: CP-0022 (2026-12-25, branch `cp-0022`, from main at 2b8a8fe, the merge of PR #25)
- curriculum phase: reading audit. `arxiv.org` became reachable, so E3's three papers there were read in full.
- read in full this checkpoint: Preguiça, Baquero and Shapiro (2018); Bieniusa and others (2012), except its figure 1, whose text is lost in the extraction; Preguiça and others (2010).
- changed in this block (`relight/data.js`, E3):
  - New section on why a plain vector is enough as a context, and how sending one value of several loses data.
  - Added: how the lab's cells differ from the paper's clocks; Dynamo's own weakness here; a client that writes twice without reading; operations in place of states; removing wins and the last one wins; a state that no order explains; the source of escrow. One trap. The problem set has 11 questions (was 8).
  - The lab is unchanged.
- tests run this checkpoint:
  - The paper's algorithm of 2010, written separately, against the lab's private solution and explicit histories: 20,000 random runs, no difference. Its rule for ordering clocks against sets of events: no difference.
  - The new questions and examples were run with the lab's private solution, except the one on a set where removing wins, which was worked out from the paper's definition.
  - E3's problem set through the page in Chrome. Every module and case page at 390 and 1280 px, no page errors, no overflow.
- still partial in E3: Dynamo (its host is refused), Bailis and others.
- artifact: version 1798227547-d409, private.
- blockers: B1 open. B8 eased: arxiv.org works; the other hosts in READING_AUDIT.md, section 4, are still refused. B9 open.
- next contract: 6.046J in full, and F3 and F4 compared with it.

## RELIGHT PROGRESS RECEIPT (superseded)

- checkpoint: CP-0021 (2026-12-25, branch `cp-0021`, from main at a20a8fa, the merge of PR #24)
- curriculum phase: reading audit. The user asked for every source to be read in full. READING_AUDIT.md lists what was read, module by module, and the order of work.
- **what "written" means:** 67 of 89 modules are written (75%). By the audit's stricter rule, most of them still rest on partly read sources. F3 and F4 now rest on all of 6.006's lectures and recitations, and still on parts of 6.046J.
- read in full this checkpoint: 6.006 lecture notes 1, 6, 14, 17, 18, 19 and 20 and recitations 1 to 19, from the text in `mit/`. Lecture 7 was read again.
- changed in this block:
  - **F3**: recurrences and the master theorem; F3-9, a problem set of 8.
  - **F4**: binary and AVL trees, augmentation, Johnson, Floyd–Warshall, larger subproblems, pseudopolynomial time, P and NP, and four mistakes in the course's notes. F4-9 and F4-10 are the new lab, F4-11 a problem set of 12.
  - `lab/treelab/` (Python, 18 checks in 4 parts). Key `tr` in sdbkit.js. All parts run in the browser.
  - Exercise numbers are only added, so saved progress stays.
- tests run this checkpoint:
  - A private solution passes 40 seeds. The starter fails 18 of 18. All 84 broken variants are caught.
  - All four parts through the page's Run buttons in Chrome, starter and solution. All answers of the four problem sets of F3 and F4 accepted. The answers were computed with the solution or by script.
  - The slips in the course's notes were confirmed by running its programs, except the base case in lecture 18, which was found by reading.
  - Every module and case page at 390 and 1280 px, no page errors, no overflow. 66 of 66 stored browser solutions.
- saved in the claude.ai Project, `relight-private/`: solutions and broken variants of all labs written since CP-0006, and second solutions for five older labs.
- artifact: version 1798227121-1f4f, private.
- blockers: B1 (the repo is public and `tools/res2/` holds private solutions) still open. New, B8: the sources of N1 to N9 and E1 to E4 on the web can't be read in full from the session until their hosts are allowed (READING_AUDIT.md, section 4). New, B9: no solution is at hand for simpledb, netlab, txlab, pbkv, xvthreads, xvkernel and beta.
- next contract: 6.046J in full, and F3 and F4 compared with it.

## RELIGHT PROGRESS RECEIPT (superseded)

- checkpoint: CP-0020 (2026-12-25, branch `cp-0020`, from main at d9fcb48, the merge of PR #23)
- curriculum phase: L14, Distributed data. E1 to E4 are written, E5 and E6 are planned. Over the whole curriculum, 67 of 89 modules are written (75%): all 52 original ones, and 15 of the 37 newer ones.
- changed in this block:
  - **E4, time, order, and what "consistent" means** (`relight/data.js`): twelve lesson sections, a worked example, an 8-question problem set, a written defence.
  - `lab/timelab/` (Python, 16 checks in 4 parts: order without a clock; a checker for linearizable and sequential histories; sessions; leases, fencing and commit wait). Key `tm` in sdbkit.js. All parts run in the browser.
  - Stage map: 22 planned modules in 6 stages.
- sources read, all through a page-reading tool that answers questions, not in full: MIT 6.5840's notes on linearizability and on Spanner; Lamport 1978. Of Terry and others (1994) and Kleppmann (2016) only search extracts.
- not read: Herlihy and Wing's paper, which the lesson names for the definition and for testing each key alone. The Spanner paper itself.
- tests run this checkpoint:
  - A private solution passes 40 seeds. The starter fails 16 of 16. 69 of 70 broken variants are caught, and the other keeps the promise in another way.
  - The solution's linearizability checker on the 102 etcd histories in Porcupine's repository: the same verdict on all of them, 23 yes and 79 no. The slowest took 2.1 s.
  - All four parts through the page's Run buttons in Chrome, starter and solution. All 8 answers accepted. The table of steps and the worked example were run.
  - Every module and case page at 390 and 1280 px: 246 pages, no page errors, no overflow. 66 of 66 stored browser solutions.
- not run: the checker on a database that we ran ourselves.
- artifact: version 1798226271-65b7, private.
- blockers: B1 (the repo is public and `tools/res2/` holds private solutions) still open.
- next contract: E5, a key-value store on Raft, in shards.

## RELIGHT PROGRESS RECEIPT (superseded)

- checkpoint: CP-0019 (2026-12-25, branch `cp-0019`, from main at acda318, the merge of PR #22)
- curriculum phase: L14, Distributed data. E1 to E3 are written, E4 to E6 are planned. Over the whole curriculum, 66 of 89 modules are written (74%): all 52 original ones, and 14 of the 37 newer ones.
- changed in this block:
  - **E3, copies that disagree** (`relight/data.js`): twelve lesson sections, a worked example, an 8-question problem set, a written defence of four kinds of data.
  - `lab/mergelab/` (Python, 20 checks in 4 parts: versions with dots; a counter, a latest value, a set and a stock; hash trees; a store with quorums, hints, repair and background comparison). Key `mg` in sdbkit.js. All parts run in the browser, over a simulated network.
  - Stage map: 23 planned modules in 6 stages.
- sources read, all through a page-reading tool that answers questions, not in full: Dynamo (2007), sections 4.3 to 4.8, 6 and 6.3; Preguiça, Baquero and Shapiro on CRDTs (2018); Bieniusa and others on sets (2012); Preguiça and others on dotted version vectors (2010). Of Bailis and others (2012) only search extracts.
- not read: the INRIA report of 2011 that the outline named. Its site refused automated reading, so the later papers by the same authors are used instead.
- not confirmed from a source: the three cases that the overlap of quorums doesn't cover, and the advice on servers that lost their disk, rest on general knowledge.
- tests run this checkpoint:
  - A private solution passes 40 seeds after the checker's last change, and 60 before it. The starter fails 20 of 20. 79 of 81 broken variants are caught. Of the other two, one only makes the copies agree later. The other can drop a newer hint too early, which is a real fault, hidden here because the background comparison repairs it.
  - All four parts through the page's Run buttons in Chrome, starter and solution. All 8 answers accepted. The worked example and the tables come from the solution or from the formula.
  - The page test found an endless loop in the checker when the starter ran. Fixed before release.
  - Every module and case page at 390 and 1280 px: 246 pages, no page errors, no overflow. 66 of 66 stored browser solutions.
- not run: anything over a real network; a comparison with Cassandra, Riak or another real store.
- artifact: version 1798222434-06ad, private.
- blockers: B1 (the repo is public and `tools/res2/` holds private solutions) still open.
- next contract: E4, time, order and linearizability.

## RELIGHT PROGRESS RECEIPT (superseded)

- checkpoint: CP-0018 (2026-12-25, branch `cp-0018`, from main at 91ddb2b, the merge of PR #21)
- curriculum phase: L14, Distributed data. E1 and E2 are written, E3 to E6 are planned. Over the whole curriculum, 65 of 89 modules are written (73%): all 52 original ones, and 13 of the 37 newer ones.
- changed in this block:
  - **E2, columns, and formats that can change** (`relight/data.js`): eleven lesson sections, a worked example, an 8-question problem set, a written plan for changing a price.
  - `lab/fmtlab/` (Python, 17 checks in 4 parts: fields with numbers, after Protocol Buffers; two schemas, after Avro; one column, after Parquet; a table with groups). Key `fm` in sdbkit.js. All parts run in the browser.
  - Stage map: 24 planned modules in 6 stages.
- sources read: Protocol Buffers' encoding guide (its last part only in extracts) and the sections of the proto3 guide on updating a message and on unknown fields; Parquet's Encodings.md on dictionaries and runs, and extracts of README.md and PageIndex.md, all directly from their repositories. Avro 1.12.0: the section on schema resolution directly, the rest through a page-reading tool. Avro's Java Resolver for unions.
- a finding: Avro's specification takes the first matching schema of a union, and its Java code an exact match first. The lab follows the specification, and the lesson says so.
- not confirmed from a source: the comparison of rows and columns at the end of the lesson, and SQL's rule about missing values, rest on general knowledge.
- tests run this checkpoint:
  - A private solution passes 15 seeds after the checker's last change, and 25 before it. The starter fails 17 of 17. All 84 broken variants are caught.
  - The solution against Google's protobuf 7.36: 1,500 random messages with the same bytes, and 9,000 damaged ones with the same result, except for invalid UTF-8 and numbers of more than 64 bits, which the lab refuses. Against fastavro 1.14: about 54,000 pairs of schemas, no difference except for empty lists and maps whose elements couldn't be read.
  - All four parts through the page's Run buttons in Chrome, starter and solution. All 8 answers accepted. The bytes in the worked example come from the solution.
  - Every module and case page at 390 and 1280 px: 246 pages, no page errors, no overflow. 66 of 66 stored browser solutions.
- not run: a comparison of part 3 with a real Parquet file, beyond the example in its documentation.
- artifact: version 1798197905-a8af, private.
- blockers: B1 (the repo is public and `tools/res2/` holds private solutions) still open.
- next contract: E3, copies that disagree.

## RELIGHT PROGRESS RECEIPT (superseded)

- checkpoint: CP-0017 (2026-12-25, branch `cp-0017`, from main at addb07c, the merge of PR #20)
- curriculum phase: a new level, L14 Distributed data, asked for by the user. E1 is written, E2 to E6 are planned. Over the whole curriculum, 64 of 89 modules are written: all 52 original ones, and 12 of the 37 newer ones. The share fell from 76% to 72% because six modules were added.
- changed in this block:
  - `relight/data.js`, new: the level, the module E1 and five outlines (formats and columns; copies that disagree; time and linearizability; Raft with shards; batch and streams).
  - **E1, a storage engine of sorted tables**: ten lesson sections, a worked example, an 8-question problem set, a written defence.
  - `lab/lsmlab/` (Python, 25 checks in 4 parts: a sorted table; merging; a store that survives power cuts; two merge policies and their costs). Key `ls` in sdbkit.js. All parts run in the browser, over a simulated disk.
  - Stage map: 25 planned modules in 6 stages, Distributed data first. `tools/stages.mjs` and `tools/audit.js` load data.js.
  - Long links wrap on module pages.
- sources read: LevelDB's impl.md, log_format.md and table_format.md, the opening comment of block_builder.cc, and bloom.cc, directly. The RocksDB Tuning Guide and Dong and others (CIDR 2016) through a page-reading tool, not in full. The schedule of MIT 6.5840 (2026).
- not read: the sources of E2 to E6, and each outline says so. The Bigtable paper couldn't be opened at MIT. *Designing Data-Intensive Applications* isn't in the library, and nothing is taken from it.
- not confirmed from a source: the formula for a Bloom filter's errors is standard, but was not looked up. It agrees with the measured rate. The table comparing LSM trees and B-trees rests partly on general knowledge.
- tests run this checkpoint:
  - A private solution passes 25 seeds. The starter fails 25 of 25. 75 of 81 broken variants are caught, and the other six behave the same.
  - All four parts through the page's Run buttons in Chrome, starter and solution. All 8 answers accepted.
  - The numbers in the lesson's tables were measured with the private solution.
  - Every module and case page at 390 and 1280 px, no page errors, no overflow. 66 of 66 stored browser solutions.
- not run: a comparison with LevelDB or RocksDB; anything on a real disk.
- artifact: version 1798196195-2d16, private.
- blockers: B1 (the repo is public and `tools/res2/` holds private solutions) still open. B2 is eased: 6.5840's notes, papers and lab texts are online.
- next contract: E2.

## RELIGHT PROGRESS RECEIPT (superseded)

- checkpoint: CP-0016 (2026-12-24, branch `cp-0016`, from main at f7c013a, the merge of PR #19)
- curriculum phase: the Build your own track. N1 to N5, N8 and N9 are written. 12 of its 19 projects are still only staged. Over the whole curriculum, 63 of 83 modules are written: all 52 original ones, and 11 of the 31 newer ones.
- changed in this block:
  - **N9, a DNS server** (`relight/build.js`): nine lesson sections, a worked example, an 8-question problem set, a written plan for moving a site.
  - `lab/dnslab/` (Python, 25 checks in 4 parts: bytes; a server that owns zones; a resolver over a simulated network and clock; sockets and a forwarder). Key `dn` in sdbkit.js. Parts 1 to 3 run in the browser. Part 4 uses 127.0.0.1 only.
  - Stage map: 20 planned modules in 5 stages.
- sources read, all RFCs through a page-reading tool that answers questions, not in full: RFC 1034 sections 4.3.2, 4.3.3 and 5.3.3; RFC 1035 on names, the message, record data and transport; RFC 2181 section 5; RFC 2308; RFC 5452; RFC 6891. CodeCrafters' stage texts for the DNS server, with a gap in the middle ones.
- not confirmed from a source: the 1,280 bytes that IPv6 guarantees, the use of open resolvers for attacks on others, and the advice on moving a site. They rest on general knowledge.
- tests run this checkpoint:
  - A private solution passes 10 full runs after the checker's last change, which only touched part 4, and 22 before it. The starter fails 25 of 25. 149 of 155 broken variants are caught. The other six were read one by one: five behave the same, and one keeps addresses inside a server's own zone that weren't asked for.
  - The solution's part 2 against BIND 9.18: 30,000 random questions over 200 random zones, no difference except two that are named in the lesson. Its bytes against dnspython 2.9: 4,000 random messages, no difference.
  - The solution's resolver over four BIND views (root, test, one.test, two.test), and `dig` through its server and forwarder, with a retry over TCP.
  - Parts 1 to 3 through the page's Run buttons in Chrome, starter and solution. All 8 answers accepted.
  - Every module and case page at 390 and 1280 px, no page errors, no overflow. 66 of 66 stored browser solutions. Both before three wording changes and the last change to part 4 of the checker.
- not run: CodeCrafters' own tests; the resolver against the real internet; part 4 on macOS, WSL or Termux.
- known gap: replication without a leader, quorums, conflict merging, linearizability, LSM trees, column storage, schema evolution, and batch and stream processing have no module. MIT 6.5840's public site (2026) could be the source.
- artifact: version 1798178345-8ddd, private.
- blockers: B1 (the repo is public and `tools/res2/` holds private solutions) still open.
- next contract: N6, the next in the stage map.

## RELIGHT PROGRESS RECEIPT (superseded)

- checkpoint: CP-0015 (2026-12-24, branch `cp-0015`, from main at 503f0df, the merge of PR #18)
- curriculum phase: the Build your own track. N1 to N5 and N8 are written. 13 of its 19 projects are still only staged.
- changed in this block:
  - **N5, an HTTP server** (`relight/build.js`): ten lesson sections, a worked example, an 8-question problem set, a written defence.
  - `lab/httplab/` (Python, 26 checks in 4 parts: the request reader; files; the connection; sockets). Key `ht` in sdbkit.js. Parts 1 to 3 have no sockets and run in the browser. Part 4 starts the learner's server on 127.0.0.1.
  - **N8**: Russ Cox's articles are now cited and listed. The lesson's method agreed with them. Added: Thompson 1968, that matching with references is NP-complete, and how RE2 is tested.
  - Stage map: 21 planned modules in 5 stages.
- corrects CP-0014: Cox's articles could be opened this time.
- sources read, all through a page-reading tool that answers questions, not in full: Cox's articles 1 to 3; RFC 9112 sections 2.2, 3, 3.2, 5.1, 5.2, 6, 7.1, 9.3 to 9.6, 11.1 and 11.2; RFC 9110 sections 8.8.3, 9.1, 9.3.2, 9.3.4, 10.1.1, 10.2.1, 12.4.2, 12.5.3, 12.5.5, 13.1.2, 13.2.2, 14.1.2, 14.2, 14.4, 15.5, 15.6 and 17.3. CodeCrafters' stage texts for the HTTP server, directly and nearly complete.
- not confirmed from a source: the name Slowloris, 431 (it comes from RFC 6585) and If-Match's details, which rest on general knowledge.
- tests run this checkpoint:
  - A private solution passes 12 full runs after the checker's last change, and before it 40 seeds of parts 1 to 3 and 10 full runs. The starter fails 26 of 26. 98 of 101 broken variants are caught. The other three make no difference that a client can see on Linux.
  - Python's `http.client` and curl 8.5 against the solution, as part of the checks.
  - Parts 1 to 3 through the page's Run buttons in Chrome, starter and solution. All 8 answers accepted. The table of times and the sizes after compression were measured.
  - Every module and case page at 390 and 1280 px: 234 pages, no page errors, no overflow. 66 of 66 stored browser solutions.
- not run: CodeCrafters' own tests; part 4 on macOS, WSL or Termux; a real browser against the solution.
- artifact: version 1798176835-fb56, private.
- blockers: B1 (the repo is public and `tools/res2/` holds private solutions) still open.
- next contract: N9, a DNS server.

## RELIGHT PROGRESS RECEIPT (superseded)

- checkpoint: CP-0014 (2026-12-24, branch `cp-0014`, from main at 3203ab2, the merge of PR #17)
- curriculum phase: the Build your own track. N1 to N4 and N8 are written. 14 of its 19 projects are still only staged.
- changed in this block:
  - **N8, grep and a regular expression engine** (`relight/build.js`): ten lesson sections, a worked example, an 8-question problem set, a written defence.
  - `lab/relab/` (Python, 22 checks in 4 parts: the parser; a backtracker; thread lists; a stored automaton and grep). Key `re` in sdbkit.js. All parts run in the browser. The expected matches come from Python's `re`.
  - Stage map: 22 planned modules in 5 stages. The stage that held only N8 is gone.
- sources read: CodeCrafters' stage texts for grep, all of them (one highlighting text only in part); Go's `regexp` package (the opening comment, `match`, `step` and `add` in exec.go, the construction in compile.go); RE2's dfa.cc (the opening comment and the part on resetting the store); Python's documentation of repetition. Kernighan's text on Pike's matcher through a page-reading tool, not directly.
- **not read:** Russ Cox's articles at swtch.com, which couldn't be opened from the session. The lesson doesn't cite them. It points to them only through Go's comments. MIT 6.005 reading 17 was read for CP-0008 and not again.
- tests run this checkpoint:
  - A private solution passes 40 seeds, and 15 more after the checker's last change. The starter fails 22 of 22. 60 of 62 broken variants are caught, and the other two behave the same as a correct solution.
  - All four parts through the page's Run buttons in Chrome, starter and solution. All 8 answers accepted. The counts in the lesson were measured, and the two formulas agree with them.
  - The solution's `grep -c` agrees with the installed grep on three patterns.
  - Every module and case page at 390 and 1280 px (234 pages, no page errors, no overflow), with N1 and N2 through the page. 66 of 66 stored browser solutions.
- not run: CodeCrafters' own tests; the lab under other Python versions than 3.12 (browser) and 3.13.
- artifact: version 1798170190-d3cb, private.
- blockers: B1 (the repo is public and `tools/res2/` holds private solutions) still open.
- next contract: N5, the first of the servers.

## RELIGHT PROGRESS RECEIPT (superseded)

- checkpoint: CP-0013 (2026-12-23, branch `cp-0013`, built on `cp-0011`, which is PR #16)
- curriculum phase: the Build your own track. N1 to N4 are written. 15 of its 19 projects are still only staged.
- changed in this block:
  - **N4, Git's object store** (`relight/build.js`): nine lesson sections, a worked example, an 8-question problem set, a written defence.
  - `lab/vcslab/` (Python, 26 checks in 4 parts: objects; folders, history and checkout; packs and deltas; clone). Key `vc` in sdbkit.js. Parts 1 to 3 run in the browser. Part 4 needs git: it serves repositories on the local machine and asks `git fsck` and `git status` about the copy.
  - `sandbox.js`: `web: true` now also covers a checker that contains threads for a part that doesn't run in the browser.
  - Stage map: 23 planned modules in 6 stages.
- sources read: Git's documentation, gitformat-loose, gitformat-pack, gitprotocol-common, and the parts of gitprotocol-pack and gitprotocol-http on fetching; CodeCrafters' stage texts 1 to 4 and 7, and most of 5. Stage 6 (creating a commit) was not read; the commit format was checked against git.
- tests run this checkpoint:
  - A private solution passes 40 seeds, and 12 more after the checker's last change. The starter fails 26 of 26. All 60 broken variants are caught.
  - The private solution cloned `ya1-oa/ya1-oa.github.io` from GitHub: 85 commits, `git fsck` silent, `git status` clean.
  - Parts 1 to 3 through the page's Run buttons in Chrome, starter and solution. All 8 answers accepted. The page of N4 at 390 and 1280 px. 66 of 66 stored browser solutions.
- not run: CodeCrafters' own tests; the lab on macOS, WSL or Termux; the other pages at both widths since CP-0011.
- artifact: version 1798041878-7a40, private.
- blockers: B1 (the repo is public and `tools/res2/` holds private solutions) still open.
- next contract: N8, a regular-expression matcher.

## RELIGHT PROGRESS RECEIPT (superseded)

- checkpoint: CP-0012 (2026-12-23, branch `cp-0011`, after CP-0011)
- curriculum phase: the Build your own track. N1, N2 and N3 are written. 16 of its 19 projects are still only staged.
- changed in this block:
  - **N3, a shell** (`relight/build.js`): ten lesson sections, a worked example, an 8-question problem set, a written defence.
  - `lab/shlab/` (Python, 25 checks in 4 parts: words; variables; programs, redirections and built-in commands; pipelines, conditions and jobs). Key `sh` in sdbkit.js. Parts 1 and 2 run in the browser. Parts 3 and 4 start real processes and run the same scripts in the learner's shell and in bash, so they need Linux, macOS, WSL or Termux.
  - `sandbox.js`: a lab part can say `local: 'reason'` (not in the browser) or `web: true` (runs there although its checker contains `subprocess`).
  - Stage map: 24 planned modules in 6 stages.
- sources read: the xv6 book (RISC-V edition), chapter 1, sections on processes, descriptors and pipes; CodeCrafters' stage texts for the base, quoting, redirection, pipeline, background-job and variable stages. The completion and history stages were not read and are not in the lab.
- tests run this checkpoint:
  - A private solution passes 12 seeds in a row. The starter fails 25 of 25. All 43 broken variants are caught.
  - Parts 1 and 2 through the page's Run buttons in Chrome, starter and solution. All 8 answers accepted; the numbers were checked in bash or Python where they can be.
  - The page of N3 at 390 and 1280 px; 66 of 66 stored browser solutions.
- not run: CodeCrafters' own tests (they need an account); the lab on macOS, WSL or Termux.
- artifact: version 1798027267-7332, private.
- blockers: B1 (the repo is public and `tools/res2/` holds private solutions) still open.
- next contract: N4, Git's object store.

## RELIGHT PROGRESS RECEIPT (superseded)

- checkpoint: CP-0011 (2026-12-23, branch `cp-0011`, from main at 44a0ffb)
- curriculum phase: the parts listed as not reviewed in CP-0009 are rewritten.
- changed in this block:
  - Questions and clues of cases 2 to 35 (case 4 was done before).
  - `index.html`: case 1, the ten study notes, and the introductions and build sheets of every section.
  - The notes of all 52 C++ cases (`cpp.js`, `cppgame.js`), the 71 interview questions (`defence.js`; ids and number of points unchanged, so saved marks still fit), and the figure's labels.
- correction: a note on case 1 gave right = forward × up and said that case 3 needs it. Case 3 is left-handed and has right = up × forward. The note now says both.
- kept on purpose: contracts, traces, stubs, tests, code samples, exercise and case titles, interface labels, and the notes on the source readings.
- artifact: version 1798025927-f7c4, private.
- tests run this checkpoint: 66 of 66 stored browser solutions; every module and case page at 390 and 1280 px; all sections and the 52 C++ pages at both widths; case 1 solved through its page; the page buttons compared before and after (identical).
- not run: the C++ code of the C++ track was not compiled again, since only its notes changed.
- blockers: B1 (the repo is public and `tools/res2/` holds private solutions) still open.
- next contract: N3, a shell.

## RELIGHT PROGRESS RECEIPT (superseded)

- checkpoint: CP-0010 (2026-12-23, branch `cp-0010`, from main at ecef4be)
- curriculum phase: the Build your own track. N2 is written. 17 of its 19 projects are still only staged.
- changed in this block:
  - **N2, a language with classes and closures** (`relight/build.js`): Lox, after *Crafting Interpreters* chapters 4 to 13. Ten lesson sections, a worked example, an 8-question problem set, a written defence.
  - `lab/loxlab/` (JavaScript, 21 checks in 4 parts: tokens; expressions, statements and functions; the resolver; classes). Key `lx` in sdbkit.js. Random programs are written in Lox and JavaScript at once and compared.
  - Stage map: 25 planned modules in 6 stages.
- sources read: *Crafting Interpreters*, appendix I in full, and the first half of "Resolving and Binding"; extracts from "Evaluating Expressions", "Classes" and "Inheritance"; the repository's test files. Other chapters named in the lesson by their headings only.
- tests run this checkpoint:
  - A private solution against the book's own test files (benchmarks, limits and the chapter-only tests left out): 239 of 240. The other prints a text of three lines, which the comparison script splits.
  - loxlab: the starter fails 21 of 21. The private solution passes with 40 seeds. 39 of 40 broken variants are caught, and the other behaves the same.
  - The lab through the page's Run buttons in Chrome, starter and solution. All 8 answers accepted. Seven of the numbers in the lesson, example and problem set run through the solution.
  - Every module and case page at 390 and 1280 px, 66 of 66 stored solutions, all problem-set answers.
- not run: CodeCrafters' own tests, which need an account there.
- artifact: version 1798024268-d3a0, private. build.js, hardware.js and sdbkit.js changed.
- not reviewed: as in CP-0009.
- blockers: B1 (the repo is public and `tools/res2/` holds private solutions) still open.
- next contract: N3, a shell. Or first the text listed as not reviewed in CP-0009.

## RELIGHT PROGRESS RECEIPT (superseded)

- checkpoint: CP-0009 (2026-12-23, branch `cp-0009`, from main at 3d4f998)
- curriculum phase: the exercise instructions are rewritten, so no original lesson, case or exercise text is known to be left in the Residency and the cases, apart from exercise titles and a few unchanged short lines.
- changed in this block:
  - All 220 exercises of the original 52 modules: task, instructions, "done" list and clues. Checkers, starters, contracts and exercise numbers are unchanged, so saved solutions still work.
  - 13 exercises that were only self-reported now have a written answer and a rubric: D0-1, D0-3, D0-4, P2-2, C3-5, C5-3, A2-4, Z1-1, Z1-3, Z2-2, R5-1, R9-3, R4-1. Self-reported: 91 to 78. Rubrics: 29 to 42.
  - Tasks used to show HTML tags as text. Fixed in `resview.js`.
- **ticks:** the "done" boxes are stored by position. A box ticked before this version may now stand beside a different sentence.
- not reviewed: exercise titles, exercise contracts, clues and `ask` questions of the cases, the C++ track, defence, drills, and the prose in index.html (including case 1).
- not confirmed: the Unity, Unreal, Roblox and Blender exercises were rewritten without opening those tools or their documentation again.
- artifact: version 1798023547-9003, private. residency.js and resview.js changed.
- tests run this checkpoint: every module and case page at 390 and 1280 px (234 pages, no page errors, no overflow); 66 of 66 stored browser solutions; the answers of all problem sets; wasmlab 13 of 13; a comparison showing that no name a lab checker needs was lost from the instructions.
- tests deferred: as in CP-0008.
- blockers: B1 (the repo is public and `tools/res2/` holds private solutions) still open.
- next contract: N2, the Lox interpreter. Then the parts listed as not reviewed.

## RELIGHT PROGRESS RECEIPT (superseded)

- checkpoint: CP-0008 (2026-12-23, branch `cp-0008`, built on `cp-0007`)
- curriculum phase: the original generated text of all lessons, worked examples and cases has been replaced. The text of the old exercises has not.
- original text left:
  - lessons, worked examples and case bodies (`node tools/original.mjs`, unchanged sentences against 48d97ab, so a lower bound): modules 87 of 57,177 words, cases 181 of 24,104. Was 59% and 91%.
  - **exercise instructions (`task` and `teach`): 10,812 of 16,661 words are unchanged.** The tool above doesn't count these.
  - not reviewed: titles, clues, traces, `ask` questions, the C++ track, defence, drills, and the prose in index.html (including case 1).
- changed in this block:
  - All 52 original modules: lesson and worked example rewritten.
  - Cases 2, 3 and 5 to 35: story and body rewritten. Stubs, contracts, tests and clues are untouched, so saved solutions still work.
  - **Level L13, Build your own** (`relight/build.js`), from the CodeCrafters links in the user's mail and the build-your-own-x list. N1, a compiler to WebAssembly, is written, with `lab/wasmlab/` (13 checks) and a problem set. N2 to N19 are staged with their links and are not written.
  - Labels and the stage map updated: 6 stages, 26 planned modules. `tools/stages.mjs` no longer counts cases.
  - Long formulas wrap on a phone. Seven headings with stray asterisks fixed. An exercise without clues no longer breaks its page.
- corrections: case 20 told the reader to change a default import, but the site uses a named one. Cases 22 and 30 to 34 were checked against the site's code of 2026-12-23. CP-0007 said 6.005 was missing: its quizzes were in the user's own mail and its readings are online.
- sources read: Eberly and Gregory by page or section; 6.005 readings 3, 6, 7, 9, 11, 13, 14 and 17; Saltzer and Kaashoek Part II; the official documentation named in each module.
- not confirmed: Unity, Unreal and Blender names and some AWS details were not all read again; those lessons say so. Works from outside the library that cases name (WCAG 2, Bayer, Kavan, Mori, Ekman and Friesen, Schlick, Shoemake, Kajiya) were not opened.
- artifact: version 1798020940-3d14, private. All changed files in `relight/` updated and build.js added.
- tests run this checkpoint:
  - Chrome at 390 and 1280 px: every module and case page, 234 pages, no page errors, no overflow, all 10 case figures draw.
  - wasmlab through the page: the starter fails 13 of 13, a private solution passes 13 of 13. It also passes 40 seeds, and 31 of 33 broken variants are caught (the other two behave the same).
  - The answers of every problem set are accepted by the page.
  - Browser exercises with stored solutions: 66 of 66. All 34 case checkers run, and no starter passes.
- tests deferred: Rust, C and C++ labs were not run again. Cases 2, 3 and 5 to 35 were not run against full solutions, since their code didn't change.
- blockers: B1 (the repo is public and `tools/res2/` holds private solutions) still open.
- next contract: rewrite the exercise instructions, module by module, then N2.

## RELIGHT PROGRESS RECEIPT (superseded)

- checkpoint: CP-0007 (2026-12-23, branch `cp-0007`, built on `cp-0006`)
- curriculum phase: original generated text is being replaced, not added to. F1 and F2 are done. The stage map now puts this work first.
- corrects earlier receipts:
  - "17 of 52 modules rebuilt" was too generous. Those modules had MIT sections added beside the original text. Now 2 of 52 (F1, F2) are written wholly from sources, 15 are partly original, and 35 are untouched.
  - CP-0006's stage map left out cases 2, 3 and 5 to 19. They're in it now: 13 stages, 95 items.
- original text left (`node tools/original.mjs`: words in unchanged sentences of lessons and worked examples, against 48d97ab; a reworded sentence counts as new, so this is a lower bound): modules 59%, cases 91%, together 69%. The new modules H1, H2, K1 and K4 aren't counted.
- changed in this block:
  - **F1**: shell, redirects and pipes, Git's data model, merging, debugging and profiling, from Missing Semester 2026. The 6.004 sections stay. The self-reported exercises F1-1 to F1-3 are replaced by `lab/toollab/` (Python, 12 checks: F1-9 to F1-11). Progress saved under the old numbers is not deleted, but no longer shows.
  - **F2**: projection, least squares, a matrix as a function and homogeneous coordinates, from the 18.06 notebooks. New problem set F2-9 (8 questions). The 6.042J sections stay.
  - **H2**, the 84 × 48 screen: `lab/screenlab/` (C, 7 checks), one browser exercise, a problem set.
  - **K1**, quests: `lab/questlab/` (12 checks). **K4**, buildings: `lab/buildlab/` (10 checks), a problem set.
  - Every module in the app is labelled "written from sources", "partly original text", "original text" or "planned".
  - `tools/original.mjs` added; `tools/audit.js` now loads projects.js.
- sources read: Missing Semester 2026, the shell, version control and debugging lectures; the 18.06 notebooks on projections, matrix multiplication and linear transformations; 6.033 lecture 15 (for K4).
- not confirmed: the PCD8544 data sheet copies were partly unreadable. H2's command table and bit order come from the Adafruit and TinyGo drivers, which agree, and the lesson cites them. H2 has not run on a real screen. The modpack repository wasn't opened, so K1 and K4 rest on the user's notes.
- counts: exercises 293 → 308. Checked: 94 in the browser (430 tests), 67 by a local script or lab checker, 7 prediction drills, 21 problem sets. 28 written defences. 91 self-reported. 8 modules planned. Cases rebuilt: 1/34.
- artifact: version 1798015331-0ce9, private. index.html, residency.js, resview.js, sdbkit.js and hardware.js changed; projects.js added.
- tests run this checkpoint:
  - All four labs: the starter fails every check. A private solution passes 40 seeds (screenlab 30). Broken variants caught: toollab 28 of 29, screenlab 24 of 24, questlab 27 of 29, buildlab 20 of 23. The six others behave the same as a correct solution.
  - toollab's shell against real bash on 2,042 random lines: 43 differ. Those examined came from two simplifications the lab states (no SIGPIPE, one open per file).
  - toollab, questlab and buildlab through the page's Run buttons in Chrome, starter and solution. H2-1: 5 of 5 broken variants caught. The answers to F2-9, H2-4 and K4-4 are accepted.
  - `t2.py`: 66 of 66. Case 4: 40 of 40.
  - Ten module pages at 390 and 1280 px: no page errors and no page overflow. One formula in B2 scrolls inside its box.
- tests deferred: screenlab under clang, on Termux or on hardware. Pyodide from jsDelivr itself.
- private solutions: not in this repository; they only existed in the session that wrote them.
- blockers: B1 (the repo is public and `tools/res2/` holds private solutions), B2, B3, B4 and B7 as before. B6 is eased: 18.06 is available on GitHub.
- next contract: F3 and F4, replacing the original sections from 6.006 and 6.046J, then the other 13 partly original modules in stage 1.

## RELIGHT PROGRESS RECEIPT (superseded)

- checkpoint: CP-0006 (2026-12-23, branch `cp-0006`, built on `cp-0005`)
- curriculum phase: the remaining work is staged, and a hardware track has begun. Its first module, H1, is written.
- changed in this block:
  - **Stage map**: `RESPLAN.stages` in `relight/hardware.js`, shown at the top of the Residency list. Ten stages hold the 35 modules and 16 cases still to be rebuilt, plus the 12 new modules. `node tools/stages.mjs` checks that each appears exactly once.
  - **H1, Memory on a phone-sized machine** (new level L11): nine lesson sections, three browser exercises (15 checks), a C lab in two exercises, a Rust lab, a 14-question problem set and a written defence.
    - `lab/phonemem/` (C): a pool, a merging heap, and handles with compaction. 13 checks.
    - `lab/phonepool/` (Rust, core only): a pool whose slots free themselves. 6 tests.
  - **Planned, not written**: H2 to H7 (display, reading a board, bare processor, paging and flash, own board, motor start) and K1 to K5 (Petals & Peril: quests, ships, town timetable, buildings, labyrinth). The app labels them so.
  - New modules carry no hour estimates. The audit found the old ones not credible.
- sources read for H1:
  - 6.172 lecture 11 slides (their code is garbled in extraction) and the fragmentation part of the lecture 12 transcript.
  - 6.004 lecture 14 segments 2-01 to 2-04 (the hierarchy, SRAM, DRAM, flash) and lecture 16 segment 2-04 (page map size).
  - Through a page-reading tool, not directly: the Neo 1973 GTA01 schematic and Huang's Fernvale article. From search extracts only: Nokia's 3310/3330/3410 parts list, the Openmoko wiki and the PCD8544 data sheet.
- not confirmed: the SDRAM address split in H1 section 3 is worked out from the chip size and the schematic's line names; the S3C2410 manual would settle it. What H7 and K1 to K5 say about the bicycle and the modpack comes from the user's pasted notes. The modpack repository wasn't opened.
- counts: exercises 285 → 293. Checked: 93 in the browser (426 tests), 56 by a local script or lab checker, 7 prediction drills, 18 problem sets. 25 written defences. 94 are still self-reported. Modules rebuilt on a read course: 17 of the original 52, unchanged. Cases rebuilt: 1/34.
- artifact: version 1798013543-547f, private. index.html, resview.js and sdbkit.js changed; hardware.js added.
- tests run this checkpoint:
  - C lab: the starter passes 0 of 13; a private solution passes 40 seeds; 33 of 35 broken variants are caught, and the other two are valid designs. gcc 13 with address and undefined-behaviour sanitizers.
  - Rust lab: the starter passes 2 of 6, because the given types already do that work; a private solution passes all 6; 10 of 10 broken variants are caught. rustc 1.97.
  - Browser exercises: a solution passes 25 runs of each; 14 of 15 broken variants are caught, and the other is also a correct answer.
  - `t2.py`: 66 of 66 stored solutions pass. All 14 problem-set answers are accepted through the page.
  - H1, the 11 planned modules and four older ones at 390 px and 1280 px: no page errors and no horizontal overflow.
- tests deferred: the C lab under clang with sanitizers (its runtime isn't installed here), on Termux, WSL or macOS, and on a 32-bit target. The Rust lab under Miri.
- private solutions: the H1 solutions and mutation scripts are not in this repository, and only existed in the session that wrote them.
- blockers: B1 (the repo is public and `tools/res2/` holds private solutions), B2, B3, B4 and B6 as before. New, B7: no ARM manual, board-design text or control text in the library. H4, H6 and H7 wait for them.
- next contract: H2 (the 84 × 48 screen), then H3, then case 28. H2 needs the PCD8544 data sheet read in full first.

## RELIGHT PROGRESS RECEIPT (superseded)

- checkpoint: CP-0005 (2026-12-21, branch `cp-0005`, from main at b59e31a)
- curriculum phase: the artifact now holds the merged app, and the rebuild of the cases has started. Case 4 is done; cases 20 to 35 remain.
- corrects CP-0004:
  - "All rebuild branches merged" missed PR #6, `relight-app-sandbox` (labs in the browser, progress on every device).
  - The artifact wasn't at 1797597170-4fc4. It was at 1797763881-2ce2, which was PR #6 file for file. Publishing main as it stood would have removed that work.
- changed in this block:
  - Merged `relight-app-sandbox` (no conflicts).
  - Fixed `relight/sandbox.js`. All five labs added since PR #6 (mathlab, dslab, graphlab, seclab, perflab) stopped in the browser before their first check: Pyodide has no `signal.alarm`, and no `hashlib.pbkdf2_hmac` until its `hashlib` package is loaded.
  - Rebuilt case 4 (sphere tracing): a proof that a step can't cross the surface, the Lipschitz bound, derived box and torus distances, which set operations are exact and which are bounds, the choice of h for normals, a step-count formula with a table, and the error at arrival. 10 hand traces (was 4), 13 checks (was 6), 5 questions (was 3). The function list is unchanged on purpose: `gives()` in lab.js reads a case's exports from its stub, so adding one would break saved solutions in every later case.
  - `tools/res/t2.py` now reads the saved completion flag. Before, a full pass showed as an empty status.
- sources read for case 4: Eberly pp. 663, 685–686 and 698–700 (2nd ed., from the project PDF). Hart 1996, the preprint, through a page-reading tool that answers questions rather than in full: Definitions 1–3, Theorems 1–3, Eq. 27, §§2.5, 4.2 and 4.3. Its formulas are partly garbled in extraction. Hart has no box formula.
- completion: modules 17/52 (unchanged). Cases rebuilt: 1/34. Exercise counts are the same as CP-0004: 285, of which 94 are self-reported.
- artifact: version 1797898985-14b3, private. Five files changed (cases.js, residency.js, resplan.js, sandbox.js, sdbkit.js), database rules kept.
- tests run this checkpoint:
  - The five labs in Chrome through the page's own Run buttons, on Pyodide 0.27.5 from its GitHub release: every starter fails every check, and a scratch solution passes all 54. The slowest part is perflab part 3, 21 s against a 120 s limit.
  - `t2.py` over every stored solution set: 66 of 66 pass.
  - Case 4 in Chrome: a correct solution passes 40 of 40 random runs, the stub passes 1 of 13, and 18 of 19 broken variants are caught. The other, a one-sided difference with a small h, is accurate enough to be right.
  - 14 views of the app at 390 px: no page errors and no horizontal overflow.
- tests deferred:
  - The other 24 browser exercises (D0, F1–F4, P3, P4, Z1, Z1b) have no stored solution, so nothing proves they can be passed.
  - The stored reference solutions in `relight-private/` weren't reachable. The scratch solutions used here aren't in the repo.
  - Pyodide from jsDelivr itself, which this environment blocks. The files tested are the same release.
  - The case regression (t35): the script isn't in the repo. Only case 4 was run.
- blockers:
  - **B1, still open:** the repo is public, and `tools/res2/*.json` holds the private solutions.
  - B2: 6.005/6.031, 6.5840 and 6.837 are missing.
  - B3: the primary papers aren't in the library.
  - B4: NUL bytes in some extractions.
  - B6: no linear algebra course.
- next contract: case 28 (faces), the weakest by the audit: cut it to what can be derived and checked, cite or remove every figure, and fix section 28.7. Then cases 20 to 27 and 29 to 35 in order, each like case 4: read the pages first, derive, compute the numbers by script, test against broken variants. Don't add functions to a case's stub.

## RELIGHT PROGRESS RECEIPT (superseded)

- checkpoint: CP-0004 (2026-12-21; all rebuild branches merged into main)
- curriculum phase: every row of the CURRICULUM_AUDIT.md mapping table whose course is in the library is now built and on main. What remains is cases 20 onward and case 4, the 35 modules with no course in the library, and the missing courses.
- rebuilt on a read MIT course: 11/52 → 17/52 on main (F2, F3, F4, B6, R9 and X2 added)
- exercises: 285. Checked: 90 in the browser (411 tests), 53 by a local script or lab checker, 7 prediction drills, 17 problem sets. 24 are rubric-marked written defences. 94 are still self-reported. 8 modules still have no automatic check.
- labs: 12, with 196 checks in total: simpledb 41, netlab 23 (its own HANDOFF section says 25; the checker prints 23), pbkv 23, txlab 16, beta 15, xvkernel 13, mathlab 12, graphlab 11, seclab 11, xvthreads 11, dslab 10, perflab 10. `relight/sdbkit.js` packs all 12.
- completion: 33% of modules rebuilt (17/52). Cases rebuilt: 0/34.
- changed in this block:
  - Merged `mit-6042-rebuild` (cleanly), `mit-6006-rebuild`, `mit-6858-rebuild` and `mit-6172-rebuild`.
  - The conflicts were all at append points, resolved as follows:
    - `relight/resplan.js`: a structural three-way merge of its JSON, module by module and ref by ref. No field changed on both sides.
    - `tools/build_sdbkit.py`: the union of the lab lists.
    - `relight/sdbkit.js`: regenerated with the build script, not hand-merged.
    - HANDOFF.md: unioned, then cleaned to one reading ledger, one "Not read" line and one "Next steps" section.
  - The ledger now notes that the 6.033 textbook is in the repo but unread.
- evidence: merge commits on main after 2c273fb (see `git log`). No lesson, lab or exercise content was edited by hand.
- tests run this checkpoint:
  - `node tools/audit.js` on the merged tree → the counts above. They equal the sum of the four branch deltas.
  - `node --check` on every `relight/*.js` → OK. RESPLAN loads with 52 modules and refs mit6004, 6006, 6033, 6042, 6046, 6172, 6828, 6830 and 6858.
  - Every lab checker against its starter → 0 passing in all 12 labs, which is expected.
  - Headless Chromium on the merged app, modules D0, F1–F4, P2, B2, B3, B6, C1, C3, C4, R4, R5, R9, X2, Z1 and Z1b at 1280 px and 390 px. Every module renders its page, with no page errors and no horizontal overflow. The only console error is Google Fonts, which the sandbox blocks.
- tests deferred:
  - The reference solutions against the checkers (the references are in the claude.ai Project's `relight-private/`).
  - t2.py against tools/res2 for the browser-checked exercises.
  - The case regression (t35).
  - Updating the artifact: it is still at 1797597170-4fc4.
- blockers:
  - **B1, still open:** the repo is public, and `tools/res2/*.json` holds the private solutions.
  - B2: 6.005/6.031, 6.5840 and 6.837 are missing.
  - B3: the primary papers aren't in the library.
  - B4: NUL bytes in some extractions.
  - B6: no linear algebra course.
  - B5 is closed: everything is merged.
- next contract: update the artifact with the merged app. Then rebuild cases 20 onward and case 4 on Eberly (with pages), Gregory (with sections) and primary papers, deriving formulas instead of handing them over and citing every figure. Then the self-reported exercises in modules that have no course.

## RELIGHT PROGRESS RECEIPT (superseded)

- checkpoint: CP-0003 (2026-12-21, main at c56675c, plus four unmerged branches)
- curriculum phase: every row of the CURRICULUM_AUDIT.md mapping table whose course is in the library is now built. Four of those rows are still on branches and not merged: 6.042J, 6.006/6.046J, 6.858 and 6.172.
- rebuilt on a read MIT course: 11/52 on main → 17/52 once the branches merge
  - the new six: F2 on 6.042J; F3 and F4 on 6.006 and 6.046J; B6 on 6.858; R9 and X2 on 6.172
- branches (each one commit from e666ca8, all dated 2026-12-20):
  - `mit-6042-rebuild` 4f2170b (PR #5): F2 and the mathlab lab, 12 checks
  - `mit-6006-rebuild` 9654ddd (PR #7): F3 and F4, the dslab lab (10 checks) and the graphlab lab (11)
  - `mit-6858-rebuild` 4e2a3d9 (PR #8): B6 and the seclab lab, 11 checks
  - `mit-6172-rebuild` 0dca6df: R9 and X2, and the perflab lab, 10 checks
- exercises, all four merged: 263 → 285. Checked: 90 in the browser (411 tests), 53 by a local script or lab checker, 7 prediction drills, 17 problem sets. 24 are rubric-marked written defences. 94 are still self-reported. 8 modules still have no automatic check.
- delta: 5 labs (54 checks), 6 problem sets, 6 written defences, refs mit6042, mit6006, mit6046 and mit6858, and mit6172 replacing the old `algo` ref in F3 and F4. Labs in total: 12 (198 checks).
- completion: 21% → 33% of modules rebuilt (17/52), counting the branches. Cases rebuilt: still 0/34.
- MIT read, from the branches' ledgers:
  - 6.042J: sections 5.4, 8.2, 8.8–8.11, 16.4, 18.4 and 19.1–19.5
  - 6.006: lectures 2–5, 7–13, 15 and 16
  - 6.046J: lecture 12 and recitation 3
  - 6.858: lectures 1, 6, 9, 13 and 17 (lecture 17's extraction is scrambled), and lab 3 with zoobar
  - 6.172: lecture slides 2, 3, 7, 10, 11 and 14–17, and part of 8 (formulas are lost in the extraction)
- changed in this block: PROGRESS.md only. Nothing was merged and no branch was edited.
- tests run this checkpoint:
  - `git merge` of each branch onto main, on a local scratch branch that wasn't pushed. 6.042J merges cleanly. 6.006, 6.858 and 6.172 conflict in HANDOFF.md, relight/resplan.js, relight/sdbkit.js and tools/build_sdbkit.py. Those are append-point conflicts: residency.js merged cleanly in every case.
  - Each new lab's checker against its starter, `python3 -I check_<lab>.py`: mathlab 0/12, dslab 0/10, graphlab 0/11, seclab 0/11, perflab 0/10. That is expected.
  - `node tools/audit.js` on e666ca8 and on each branch gives the counts above. The totals assume the four deltas simply add.
- claimed by the branches, not rerun here: each reference passes 40 seeds; mutation results are mathlab 37/37, dslab 23/25, graphlab 26/29, seclab 40/40 and perflab 41/41. The references live in the claude.ai Project's `relight-private/`, not in the repo.
- tests deferred:
  - Running the references against the checkers.
  - The browser checks (t2.py) and the case regression (t35) on the merged tree.
  - A render check of the new psets at 390 px.
  - Updating the artifact: it is still at 1797597170-4fc4, from before every rebuild.
- blockers:
  - **B1, still open:** the repo is public, and `tools/res2/*.json` holds the private solutions.
  - B2: 6.005/6.031, 6.5840 and 6.837 are still missing.
  - B3: the primary papers aren't in the library.
  - B4: NUL bytes in some extractions.
  - B5, new: four branches are unmerged and three of them conflict, with each other and with main, in the four shared files.
  - B6, new: no linear algebra course, so F2's vectors and matrices stay as they were.
- next contract: merge PRs #5, #7 and #8 and `mit-6172-rebuild` into main in that order, resolving the append-point conflicts by keeping every side. Then rebuild `relight/sdbkit.js` with `tools/build_sdbkit.py` instead of hand-merging it, run audit.js, t2.py and every lab checker on the merged tree, and update the artifact. After that: cases 20 onward and case 4 on Eberly, Gregory and primary papers, then the 35 modules with no course in the library.

## RELIGHT PROGRESS RECEIPT (superseded)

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
