# Reading audit

What each part of the curriculum rests on, and how much of that was really read. Started 2026-12-25 (CP-0021), because the user asked for everything to be read in full.

**The rule from now on.** A module counts as *complete* only when every source that its lesson rests on has been read in full from the text itself. An answer from a page-reading tool, or an extract from a search, is not reading. Such a source is marked *partial*, and the module stays on the list below. Statements that rest on general knowledge are looked up or removed.

Status words: **full** = every page read from the text. **partial** = some sections, or through a tool that answers questions. **no** = named but not read.

## 1. The MIT courses in `mit/`
Word counts come from the text extraction, so they are approximate. Transcripts are the spoken lectures, which mostly repeat the notes.

| Course | Modules | Read in full | Not read yet |
|---|---|---|---|
| 6.830 Databases | B2, B3, R5 | all lectures, problem sets 1–3, quizzes 1–2, labs 1–5 | the assigned papers (not in the library) |
| 6.033 Systems | C3, C4, R4, Z1, Z1b | lectures 1–26, design projects, critiques | the 2009 textbook (in `mit/6.033/resources/`, never opened); the assigned papers |
| **6.006 Algorithms** | F3, F4 | **all 20 lectures and all 19 recitations** (66,500 words; finished at CP-0021) | problem sets, problem sessions, quizzes (about 100,000 words); transcripts |
| **6.046J Algorithms** | F3, F4, F5 | **all 24 lectures and all 11 recitations** (about 56,000 words; CP-0028) | problem sets, quizzes, the final (about 50,000 words); transcripts |
| 6.042J Mathematics | F2a, F2, F2b, F4b | textbook chapters 1–5, 8 and 16–19 (CP-0030, CP-0031) and 9–12 (CP-0074), with their problems | chapters 6, 7, 13–15, 20, 21; the slides of 35 sessions (143,000 words) |
| **6.004 Computation** | F1, F1b, H1 | **all 21 lectures (transcripts, 173,000 words) and all 17 worksheets with answers** (CP-0029) | the figures on the slides |
| CS50 (Harvard, not in `mit/`) | S1, S2, S3 | transcripts of lectures 0, 1 and 2, fall 2025 (81,000 words, from cdn.cs50.net) (CP-0033, CP-0035); of problem set 2, Readability and most of Caesar | lectures 3–10, the written notes, the other problems |
| Code in Place (Stanford, not in `mit/`) | S1, S2 | the Karel reader, chapters 1–9; the Python Reader of 2020, 16 pages (a few lines are cut off on the web pages) (CP-0033) | the videos and the current course site |
| 6.828 Operating systems | P2, C1 | xv6 book chapters 0, 2, 4, 5, 6; five assignments | xv6 book chapters 1 and 3 and appendices; lecture notes (20,000 words); JOS labs; quizzes |
| 6.858 Security | B6 | lectures 1, 6, 9, 13; lab 3. Lecture 17 is scrambled, so partial | 12 lectures (about 37,000 words), 5 labs, 19 reading questions, quizzes |
| 6.172 Performance | R9, X2, H1 | slides 2, 3, 7, 10, 11, 14–17. Lecture 8 and the transcript of 12: partial | slides 1, 4–6, 9, 12, 13, 18–23 (about 70,000 words), homework, projects, quizzes |

## 2. What the missing pages did to the lessons
Found by comparing F3 and F4 with the whole of 6.006. All are fixed at CP-0021.

- F3’s table sent the reader to F4 for balanced trees. F4 had none.
- Nothing on recurrences, all-pairs shortest paths, larger subproblems, pseudopolynomial time, or P and NP.
- F3 cited lecture 1, which the ledger did not list as read.
- Case text called something “F4’s prefix sum”. F4 had no prefix sum. (It has one now, in the sequence tree, but the text meant an array.)
- Five slips in the course’s own notes, confirmed by running them where they are programs. Four are in F4’s lesson. The fifth: recitation 2’s formula for the growth of a Python list no longer describes Python 3.13.

The same comparison is still to be made for every other row of table 1.

E3, compared with its three papers at CP-0022, had missed the condition that makes a vector enough as a context, and with it a way to lose data. It had not said that the lab stores versions differently from the paper, and had not credited escrow. Dynamo and Bailis, read at CP-0023, showed one false statement (stale reads are not always much rarer than by chance) and four parts of Dynamo that were missing.

## 3. The newer modules
| Module | Full | Partial or no |
|---|---|---|
| N1 WebAssembly compiler | none recorded in the receipts | to be checked against the specification (its repository is in reach) |
| N2 Lox | *Crafting Interpreters* appendix I | chapters 4–13: half of one, extracts of three, the rest by headings only |
| N3 Shell | CodeCrafters stages for what the lab covers | xv6 book chapter 1: sections; the POSIX shell standard: no |
| N4 Git | gitformat-loose, gitformat-pack, gitprotocol-common | gitprotocol-pack and -http: the parts on fetching |
| N5 HTTP | RFC 9110, 9112 and 6585 in full (CP-0026); CodeCrafters stages, nearly all | nothing of its standards |
| N8 Regular expressions | Cox’s articles 1–3, Kernighan’s text, Thompson 1968 (CP-0027); CodeCrafters stages | Go’s regexp and RE2’s dfa.cc: only the cited parts |
| **N9 DNS: complete** | all six, RFC 1034, 1035, 2181, 2308, 5452, 6891, and also 8020 (CP-0025) | none |
| E1 LSM storage | LevelDB’s impl, log and table format, bloom.cc | RocksDB tuning guide, CIDR 2016: through a tool |
| E2 Formats | Avro’s section on resolution | Protocol Buffers guide: nearly full; Parquet: parts; the rest of Avro: through a tool |
| **E3 Copies that disagree: complete** | all five: Preguiça 2018, Bieniusa 2012, Preguiça 2010 (CP-0022), Dynamo 2007, Bailis 2012 (CP-0023) | none |
| **E4 Time and order: complete** | all seven (CP-0024): Lamport 1978, Herlihy and Wing 1990, Terry 1994, Spanner 2012, Kleppmann 2016, 6.5840 lectures 8 and 12 with their questions and answers | none |
| H1, H2 hardware | none | Neo 1973 schematic, PCD8544 data sheet, Fernvale: partial |
| K1, K4 | — | rest on the user’s notes; the modpack repository was not opened |

The labs of these modules were tested against real programs (BIND, git, bash, protobuf, etcd histories), so what they *do* is checked. What is missing is the reading behind the explanations.

The other original modules (B1, B4, B5, C2, C5, A1–A3, P1, P3, P4, the R, X, G and J modules, Z2) rest on official documentation that was read by section and not in full. Their exact sections were not recorded, so each counts as partial until it is read again.

## 4. Reaching the sources
Since CP-0023 the user's settings allow these hosts, and downloads from the shell worked: `www.rfc-editor.org`, `pdos.csail.mit.edu`, `arxiv.org`, `swtch.com`, `lamport.azurewebsites.net`, `www.allthingsdistributed.com`, `www.vldb.org`, `martin.kleppmann.com`, `www.cs.cornell.edu`. `research.google` was asked for and not tried. MIT 6.5840's pages also hold Herlihy and Wing (`papers/p463-herlihy.pdf`), Spanner, MapReduce and the Raft paper.

Fetch a source with curl and read its text to the last line. A file that the reading tool cuts off is not read. If a new host is refused, ask the user to add it, and don't replace it by a mirror.

## 5. Order of work
1. Done: E3, E4, N9, N5 and N8 on their sources.
2. The rest of 6.042J: chapters 13–15, 20 and 21 for F3, then 6 and 7 (9–12 are done and became F4b), then the sessions. What F2 needs is read. 6.004 is done for F1; H1 hasn’t been compared with it again. Then the problem sets and quizzes of 6.046J and 6.006, 6.858 (B6), 6.828 (P2, C1), 6.172 (R9, X2, H1), the 6.033 textbook.
3. The rest of table 3.
4. New modules (E5 and on) only from sources read in full.

## 6. Private solutions
Saved in the claude.ai Project under `relight-private/`: treelab, the solutions and broken variants of all labs written since CP-0006, and second solutions for dslab, graphlab, mathlab, perflab and seclab. HANDOFF.md says that the first solutions of the nine labs from 2026-12-20 are there too, but the Project doesn’t list them. For simpledb, netlab, txlab, pbkv, xvthreads and xvkernel no solution is at hand, so their checkers can’t be tested again until one is written.

## 7. The cloud and Large systems (W1 to W9, E5, E6, Z3; CP-0059 to CP-0062)

Read again from the first line to the last for CP-0062. “Full” leaves out only lists of references, menus and footers.

| Source | Modules | Read |
|---|---|---|
| Amazon Builders' Library: retries; load shedding; caching; shuffle sharding; health checks; static stability | W1, W2, W8 | full |
| Elastic Load Balancing: health checks, target group attributes; EC2 target tracking | W1 | full |
| Google SRE book, chapters 6, 20, 21, 22; SRE workbook, alerting on SLOs | W1, W7 | full |
| Scaling Memcache at Facebook; RFC 9111; RFC 5861; CloudFront expiration and cache key; Redis eviction | W2 | full |
| DynamoDB (ATC 2022) | W3 | full |
| DynamoDB guide: core components, capacity, partition keys, sharding, burst and adaptive capacity, secondary indexes, version numbers, transactions, adjacency lists | W3 | full |
| Lambda guide: environment, scaling, asynchronous calls, SQS (4 pages), best practices; SQS guide (4 pages); SNS fanout; EventBridge overview; Step Functions errors | W4 | full |
| Terraform: architecture, planning, resource lifecycle, destroying, state, locking, S3 backend, plan command | W5 | full (lifecycle arguments: as a digest) |
| Kubernetes: controllers, scheduler, probes, Deployments, resources, Pods, lifecycle, termination, Services, architecture, HPA | W6 | full |
| Prometheus: histograms, naming; OpenTelemetry overview | W7 | full |
| AWS: disaster recovery paper, fault isolation, cells, multi-Region fundamentals 2 | W8 | full |
| AWS price files, US East (N. Virginia), December 2026 | W9 | the prices that are named |
| AWS: gateway endpoints, NAT pricing, data transfer, Savings Plans (2), Spot (2), S3 lifecycle transitions, Budgets | W9 | full |
| Raft, extended version; MIT 6.5840, labs 3, 4 and 5; etcd FAQ and maintenance | E5 | full |
| MapReduce (2004); The Dataflow Model (2015); Kafka 4.2, design | E6 | full |
| Discord's two articles; notes on Twitter's timelines; Stripe on Ledger and idempotency; RFC 8216; H3 overview and README; S3 multipart upload | Z3 | full |

What the second reading changed: W2 (s-maxage forbids stale answers in shared caches), W3 (items under one key can be separated, a single item can't; canceled transactions are paid for), W5 (prevent_destroy goes away with the block; tainted resources), W6 (containers are restarted in place; the HPA measures against the request), W7 (histograms without fixed edges), W9 (a budget alert comes hours late), E5 (term, vote and log are saved before answering), Z3 (a finished playlist needs EXT-X-ENDLIST).

Commands on the At-work pages that come from general knowledge and not from these sources: the PromQL names of the metrics, the OpenTelemetry installer for Python, `aws ce`, and the Kafka command line.

## 8. On the job (O1 to O8; from CP-0063)

| Source | Modules | Read |
|---|---|---|
| Google, Engineering Practices: all eleven pages on code review | O1 | full |
| Feathers, Characterization Testing; Fowler, Legacy Seam, Strangler Fig, Branch by Abstraction; Nygard, Documenting Architecture Decisions | O1 | full |
| Git 2.56, manual page of git bisect | O1 | full |
| GitHub Docs: Understanding GitHub Actions; Secure use reference; OpenID Connect | O2 | full |
| Hodgson, Feature Toggles; Sato, Parallel Change; The Twelve-Factor App, V | O2 | full |
| Google, SRE Workbook, chapter 16 | O2 | full |
| PostgreSQL 19: ALTER TABLE; CREATE INDEX; 13.3 Explicit Locking | O2 | full |
| AWS IAM: Policy evaluation logic (two pages); Security best practices | O3 | full |
| OWASP cheat sheets: Authorization, Multi-Tenant Security, Logging | O3 | full |
| PostgreSQL 19, 5.10 Row Security Policies; Kubernetes, RBAC good practices; OpenFGA, Concepts | O3 | full |
| graphql.org, Learn: queries, schemas, execution, response, mutations, pagination, schema design, performance, security, authorization, serving over HTTP | O4 | full |
| DataLoader, README; RFC 9457; Google AIP-158 and AIP-180; Stripe on versioning; OpenAPI, Introduction | O4 | full |
| Kimball Group: dimensional modeling overview, grain, additive facts; Slowly Changing Dimensions, parts 1 and 2; dbt documentation: how we structure our projects (overview), incremental models overview, data tests, snapshots, metrics overview, about MetricFlow; PostgreSQL 19, 3.5 Window Functions | O5 | full |
| Anthropic: Building effective agents, Demystifying evals for AI agents, Writing effective tools for agents, Effective context engineering, Contextual Retrieval; Claude Code documentation, Best practices | O6 | full |
| Model Context Protocol, Architecture overview (2026-07-28) and the specification’s page on tools (2025-06-18); Willison, The lethal trifecta; OWASP, LLM Prompt Injection Prevention; Husain, Your AI product needs evals | O6 | full |
| GOV.UK Service Manual: user needs, in-depth interviews, user stories; Singer, Shape Up, chapters 3 and 6; Ubl, Design docs at Google; Nygard on ADRs; Microsoft, Maintain an ADR | O7 | full |
| Google SRE Book, Postmortem culture; Google, Technical writing one, Audience; Orosz and Cagan on forward deployed engineers; Graham, Do things that don’t scale | O7 | full |
| Tech Interview Handbook: coding preparation, rubrics, behavioral; MIT Career Advising, STAR; Amazon, Leadership Principles; McKenzie, Salary negotiation; Qureshi, Ten rules and its second part | O8 | full |
| California Labor Commissioner, Equal Pay Act and Pay Transparency FAQ (August 2026); IRS: self-employment tax, contractor or employee, estimated taxes | O8 | full |

Measured here for O2, on PostgreSQL 19.0 with a table of five million rows: the time of each command, how long readers wait behind a blocked ALTER TABLE with and without `lock_timeout`, and filling a column in batches.

From general knowledge, not from these sources: the other Git and `gh` commands, the words stub, fake, mock and spy, mutation testing, `npm ci`, `lock_timeout` and `pg_stat_activity`, and that an old flag was part of the accident at Knight Capital (the article only names the sum).

Run here for O3, on PostgreSQL 19.0: a policy by tenant with a normal role and with a superuser, a pool with one connection, `SET` against `set_config(…, true)`. From general knowledge: SOC 2, 404 against 403, and the `aws` and `kubectl` commands.

From general knowledge in O4: when gRPC is used, the meaning of the HTTP status codes, and that GraphQL began at Facebook in 2012. The introspection, federation and subscriptions pages of graphql.org were not read.

From general knowledge in O5: the names BigQuery, Snowflake, Airflow, and what retention and churn usually mean. Airflow’s best practices and BigQuery’s page on cost were not read and aren’t cited.

From general knowledge in O6: the kit for TypeScript in the example, night rates, and the current prices, which are examples. The server of O6-2 is a simplified core of the protocol and says so.

From general knowledge in O7 and O8: fixed price against hourly, pilots, handing over, take-home tasks, RSUs against options beyond what Qureshi says, and the 92.35 percent in the tax example. The first page of The Mom Test was seen, but not the book, and it isn’t cited. The advice on pay comes from 2012 and 2016, and the lesson says so.

## 9. The AW pages of the older modules (from CP-0069)

| Source | Modules | Read |
|---|---|---|
| OWASP, REST Security Cheat Sheet | B1 | full |
| PostgreSQL 19: 14.1 Using EXPLAIN; F.34 pg_stat_statements; 13.2 Transaction Isolation | B2, B3 | full |
| web.dev, Web Vitals | B4 | full |
| Playwright, Best Practices | B5 | full |
| OWASP, Session Management Cheat Sheet | B6 | full |
| OWASP Top 10:2025 | B6 | the page with the list only, not the ten chapters |
| Docker: Building best practices; Multi-stage builds; Resource constraints | C1 | full |
| Amazon ECS: deployment circuit breaker; task execution IAM role; stopped tasks error messages | C2 | full; of the error messages only the overview, not the page for each one |
| microservices.io: Transactional outbox; Saga | C3 | full |
| MDN, HTTP caching | C4 | full |
| Google SRE book: Monitoring Distributed Systems; Being On-Call | C5 | full |
| GitHub, About READMEs; Open Source Guides, The Legal Side of Open Source | Z2 | full |
| pgvector 1.0, README | A1 | full |
| LangGraph, Persistence | A2 | full |
| scikit-learn, Common pitfalls and recommended practices | A3 | full |
| Python, Unicode guide | S1 | full |
| Command Line Interface Guidelines (clig.dev) | S2 | full |
| Clang, AddressSanitizer | S3 | full |
| git-bisect manual page; Google Shell Style Guide | F1 | full |
| perf-stat manual page | F1b | full |
| Evan Miller, How Not To Run an A/B Test | F2b | full |
| Python, graphlib | F4 | full |
| Google OR-Tools, Routing Options | F5 | full; the guides to the routing problems themselves weren't read |
| Python, csv | P1 | full |
| Ham Vocke, The Practical Test Pyramid | P4 | full |
| W3C ARIA Authoring Practices, Combobox; MDN, AbortController | P3 | full |
| Python, asyncio: Coroutines and tasks | P2 | full |
| crontab(5) manual page | N3 | full |
| OWASP, Regular expression Denial of Service | N8 | full |
| nginx, Beginner's Guide | N5 | full |
| Amazon Route 53, Making Route 53 the DNS service for a domain that's in use | N9 | full |
| CEL overview | N2 | full |
| MDN, WebAssembly concepts | N1 | full |
| RocksDB Overview | E1 | full |
| Protocol Buffers, Proto Best Practices; Apache Parquet, Motivation and Configurations | E2 | full |
| Apache Cassandra, Dynamo | E3 | full |
| Cockroach Labs, Living without atomic clocks; Jepsen, Consistency (the front page) | E4 | full |
| Rust API Guidelines, checklist | R6 | full; the checklist only, not the page behind each point |
| Tokio, Graceful Shutdown | R2 | full |
| Cargo, Continuous Integration; GitHub, Artifact attestations | R11 | full |
| Stripe, Scaling your API with rate limiters | Z1b | full |
| Glenn Fiedler, Fix Your Timestep! | G5 | full |
| Unity manual, Order of execution for event functions | J1 | full |
| Roblox, Best practices for data stores; Security tactics | J3 | full |
| littlefs, README | H1, R5 | full |
| Khronos glTF-Validator, README | G3 | full |

Measured here on PostgreSQL 19.0, with two million orders: the plans and times in B2, and the sizes of the table and its index. From general knowledge: the numbering of invoices in B3, TanStack Query in B4, fast-check in B5, and the 72 hours of the GDPR in B6. In C1 to C5: the exit codes, the network commands of C4, the meaning of the ECS errors in C2, and the use of SKIP LOCKED in C3. All of Z1, the limits and the trace in A2, and the licenses' effects in Z2 beyond what the guide says. The incidents and their numbers are worked examples, not measurements.

Also measured here (CP-0071): the tool in S2, the AddressSanitizer report in S3, the bisect run with 200 commits in F1, one lock against separate counters in F1b (two hardware threads), the repeated looking at an A/B test in F2b (600 simulated experiments), list against set in F3, the order of jobs in F4, and the round through 60 random stops in F5. From general knowledge: the Git workflow in F1, core dumps in S3, recursive SQL in F4, and the rest of F2, F2a and F3. The companies, customers and bills in the tickets are invented, and the text of a ticket says "let's say" or gives round numbers where something wasn't measured.

Also measured here (CP-0072): three ways of waiting in asyncio in P2, the size of a repository after a deleted video in N4, a dangerous pattern against a safe one in N8, graying a picture in JavaScript and in WebAssembly in N1, and CSV against Parquet with DuckDB in E2. The fetching program in P2 was run against a server that fails on purpose. From general knowledge: all of X3, the rules named from Ruff, the leaked key in N4, `client_max_body_size` in N5, the mail records in N9, and the ten days for tombstones in E3.

Also measured here (CP-0073): counting a million names with copied and with borrowed keys in R1, sorting against a heap for the five largest in R7 (release and debug build), the lost damage after a growing vector and its AddressSanitizer report in X1, and one array of structs against separate arrays and two loop orders in X2. Not readable: Valve's page on multiplayer networking (J4) and the Blender manual's glTF page (G3), so nothing is attributed to them. From general knowledge: all of R0, R3, R4, R8 to R10, H2, G1, G2, G4, J2, J4, K1, K4, T0, T1 and D0, the tools named in X1 and X2, and the save recipe in R5. The Rust, C++, Unity, Unreal and three.js fragments on these pages are illustrations and weren't compiled, apart from the measured ones. The companies, people and figures in the tickets are made up as practice cases.

F4b (CP-0074) rests on chapters 9 to 12 of 6.042J's textbook. The figures aren't in the text layer. Measured here: 2,000 orders of 60 exams, first come against the best pairs (1,000 cases), 200 stable pairings of 100, the plans for the shop and Graham's nine tasks. From general knowledge: Graham's name and decade, leaf and spine, the walk with the smallest numbers for bridges, and the At-work pages; the `networkx` example was run with version 3.7.
