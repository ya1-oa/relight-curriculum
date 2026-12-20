# xvthreads: locks, sleep and wakeup in a Python interleaving simulator

Three parts following MIT 6.828 (Fall 2012): the xv6 book's chapter 4 (locking) and chapter 5 (scheduling), and the in-class assignments on locking, barriers and user-level threads, plus the ticket-lock homework. The Residency uses it in module P2.

| Part | Source | You write |
|---|---|---|
| 1 | Chapter 4; in-class locking | A spinlock on `xchg`, a hash table with a lock per bucket, and two-account transfers that take locks in a fixed order |
| 2 | Chapter 5; in-class barriers | `sleep` and `wakeup` as xv6 does them, pipes with a circular buffer, and a barrier that survives fast threads re-entering |
| 3 | Chapter 5's real-world section; ticket-lock homework | A ticket lock granted in strict ticket order, and semaphores |

## How the simulator works

Every thread is a Python generator, and the machine runs one atomic step of one thread at a time, choosing the thread at random from a seed. Shared memory is held in `Cell`s that can be touched only through `load`, `store`, `xchg` and `faa`, each one step. A race in your code therefore shows up as a wrong answer under some seed, and the checker prints the seed so you can repeat it. `sched()` is provided: it stands for xv6's `sched` and `scheduler` together, releasing the process-table lock and stopping in one step.

This differs from xv6 in two ways worth knowing: there are no interrupts (so no `pushcli`), and plain Python between two steps is atomic, so data protected by a lock can be ordinary attributes.

## Running it

```
python3 check_xvthreads.py 1          # or 2, 3, all
python3 check_xvthreads.py all --seed 12345
```

Python 3.8 or later. 11 checks, each run under hundreds of random interleavings; the gate is ten passing runs in a row with fresh seeds.

The reference solution used to prove the checks is kept out of this repository. Every check fails on the starter and passes on the reference over 40 seeds, and each of 15 deliberately broken variants (test-then-set locks, one lock for the whole table, no lock order, releasing the lock before sleeping, `if` instead of `while` around sleep, and others) fails at least one check.
