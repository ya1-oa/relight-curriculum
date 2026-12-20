# txlab: write-ahead logging, isolation and two-phase commit

Atomicity and isolation in three parts, following MIT 6.033 (Spring 2018), lectures 16 to 18. The Residency uses it in module C3.

| Part | 6.033 lecture | You write |
|---|---|---|
| 1 | 16 | `readFromLog`, `recover` (undo the uncommitted, newest first, then redo the committed, oldest first) and `truncate` |
| 2 | 17 | `conflictGraph`, `serialOrder` (a serial order or `null`) and `follows2PL` |
| 3 | 18 | Two-phase commit: a `Coordinator` and `Worker`s that log before they promise, resend until acknowledged, and recover from their logs after a crash |

The log, the simulated network and the `Node` base class are provided.

## What is not from the lecture

- The coordinator presumes abort: asked about a transaction it has no decision for, it answers ABORT. Lecture 18 shows the coordinator recovering but doesn't name a rule for unknown transactions; this is the usual one.
- A prepared worker asks the coordinator for the outcome every `STATUS_EVERY` ms, including after its own recovery, so a decision that was lost or sent while the worker was down still reaches it.
- The coordinator logs an `end` record once every worker has acknowledged the outcome, and may forget the transaction after that.

## Running it

```
node check_txlab.mjs 1          # or 2, 3, all
node check_txlab.mjs all --seed 12345
```

Node 18 or later. 16 checks. Part 3's checker watches every message: a COMMIT sent before the coordinator logged its decision, or a yes vote sent before the worker logged PREPARED, fails the run even if the end state looks right. The randomised test crashes any node at any time on a lossy network that duplicates and reorders. The gate is ten passing runs in a row with fresh seeds.

The reference solution used to prove the checks is kept out of this repository. Every check fails on the starter and passes on the reference over 40 seeds, and each of 16 deliberately broken variants fails at least one check.
