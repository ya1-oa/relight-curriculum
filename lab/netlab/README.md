# netlab: routing, reliable transport, congestion control and scheduling

A network you program in four parts, following MIT 6.033 (Spring 2018), lectures 9 to 12. The Residency uses it in module C4.

| Part | 6.033 lecture | You write |
|---|---|---|
| 1 | 9 | `linkStateTable` (Dijkstra over flooded advertisements) and `DVNode` (distance vector, with and without split horizon) |
| 2 | 11 | `Receiver` (cumulative ACKs, in-order exactly-once delivery) and `Sender` (sliding window, per-packet timeouts, fast retransmit on the third duplicate ACK) |
| 3 | 11 | `AIMD`: slow start, additive increase, halving on three duplicate ACKs, back to one on a timeout |
| 4 | 12 | `redProbability`, weighted round robin's per-round packet counts, and deficit round robin, exactly as the lecture writes them |

The simulator, the lossy `Channel` and the drop-tail `Bottleneck` are provided. Everything runs in a deterministic discrete-event simulator, so a failing run repeats exactly from the seed the checker prints.

## What is not from the lecture

6.033's slides give the rules; the details that turn them into code are choices made here, and the comments in `netlab.mjs` state each one. Two matter:

- `INF` is 64. A distance-vector cost of 64 or more means unreachable.
- When a neighbour's advertisement omits a destination that you route through that neighbour, the route becomes unreachable. Without this rule, a route through a neighbour that has stopped advertising it (because split horizon hides it) can survive a failure as a loop.

## Running it

```
node check_netlab.mjs 1          # or 2, 3, 4, all
node check_netlab.mjs all --seed 12345
```

Node 18 or later. 25 checks. The randomised ones (random networks, lossy links, competing flows) draw fresh values on every run; the gate is ten passing runs in a row with fresh seeds.

The reference solution used to prove the checks is kept out of this repository. Every check fails on the starter and passes on the reference over 40 seeds. Of 19 deliberately broken variants, 17 fail at least one check; the other two behave identically to the reference by construction (a timer that is always cancelled before it fires, and deficit-round-robin credit kept for a queue that never refills).
