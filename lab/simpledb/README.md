# SimpleDB in JavaScript

A small relational database built in five parts, following the plan of MIT 6.830's SimpleDB labs (Fall 2010, labs 1–5). The Residency uses it in three modules: B2 (parts 1, 2 and 4), B3 (part 3) and R5 (part 5).

| Part | 6.830 lab | You write |
|---|---|---|
| 1 | Lab 1 | Heap pages (header bitmap, big-endian slots), `HeapFile.readPage` and its iterator, `BufferPool.getPage`, `SeqScan` |
| 2 | Lab 2 | `Filter`, `Join`, `Aggregate`, page and file inserts and deletes, `Insert`, `Delete`, flushing and eviction |
| 3 | Lab 3 | Page-level shared and exclusive locks, strict two-phase locking, NO STEAL, commit and abort, deadlock detection on a waits-for graph |
| 4 | Lab 4 | `IntHistogram`, `TableStats`, join cost and cardinality, Selinger join ordering by dynamic programming |
| 5 | Lab 5 | `LogFile.rollback` and `LogFile.recover` over whole-page before- and after-images |

## Differences from the MIT labs

- JavaScript and Node instead of Java. Integer columns only (6.830 also has fixed-length strings).
- The disk is in memory (`Disk`), and counts every page read and write, so the checker can test I/O behaviour directly.
- JavaScript runs one thread, so a lock that can't be granted makes `getPage` throw `LockWait` and the caller retries, instead of blocking a thread. A request that closes a cycle in the waits-for graph throws `TransactionAborted`.
- Join cardinality for equality uses Selinger's 1 / max(distinct values) selectivity from lecture 9, rather than lab 4's primary-key rule, so that the cheapest plan for a set of joins does not depend on the order it was built in. That makes dynamic programming exact, and lets the checker compare your plan against an exhaustive search.
- Recovery follows lab 5 (physical whole-page images, no CLRs). During redo, an ABORT record means redoing that transaction's rollback at that point; lab 5's handout doesn't spell this case out.

## Running it

```
node check_simpledb.mjs 1          # or 2, 3, 4, 5, all
node check_simpledb.mjs all --seed 12345
```

Node 18 or later. 6.830's graders replaced the student's tests with a larger set before grading. This repository is public, so nothing in it is truly hidden; instead, the randomised checks draw new data, new interleavings and new crash points on every run. The gate is ten passing runs in a row, each with a fresh seed.

The reference solution used to prove the checks (every check fails on the starter and passes on the reference, and fifteen deliberately broken variants each fail at least one check) is kept out of this repository.
