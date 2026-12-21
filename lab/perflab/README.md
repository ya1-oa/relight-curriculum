# perflab: measuring, caches, parallelism and memory models

Four parts following MIT 6.172 Performance Engineering of Software Systems (Fall 2018). The Residency uses parts 1 and 2 in module R9 and parts 3 and 4 in module X2.

| Part | Source | You write |
|---|---|---|
| 1 | Lecture 10 | The geometric mean of ratios, an exact sign-test P-value, and a least-squares fit of T = a·I + b·C |
| 2 | Lectures 3 and 11 | Lowest set bit, round up to a power of 2, parallel popcount, division-free modular addition; a binned free-list allocator |
| 3 | Lectures 14 and 15 | An LRU cache simulator; matrix multiply as loops in any order, as tiles, and as cache-oblivious recursion |
| 4 | Lectures 7, 16 and 17 | Work and span, a greedy scheduler, determinacy-race detection, and every outcome of two threads under sequential consistency and TSO |

Standard library only.

## How it is checked

Part 1 is compared with exact rational arithmetic, including on lecture 10's own table. Refitting that table gives a ≈ 0.2004 ns and b ≈ 17.1 ns with R² ≈ 0.9997; the slide prints b = 18.00 ns. Part 2's bit hacks run on every power of 2 and its neighbours and must use bit operations only; the allocator is held to lecture 11's footprint bound. In part 3 your multiplies call `fma(i, j, k)` and the checker turns each call into addresses for its own LRU cache: the loop and tile orders must be exact, and the recursion must stay within twice the best tiling at three cache sizes. In part 4 schedules are checked against the work law, the span law and the greedy bound, races against lowest common ancestors in the series-parallel tree, and outcomes against an independent state-space search, which must find the store-buffer result under TSO and lose it when fences are added.

## Running it

```
python3 check_perflab.py 1          # or 2, 3, 4, all
python3 check_perflab.py all --seed 12345
```

Python 3.8 or later. 10 checks. The gate is ten passing runs in a row with fresh seeds.

The reference solution used to prove the checks is kept out of this repository. Every check fails on the starter and passes on the reference over 40 seeds, and all 41 deliberately broken variants fail at least one check. One further variant (a different expression for the lowest set bit) was dropped because it computes the same value.
