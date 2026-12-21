# dslab: dynamic arrays, hashing, heaps and linear sorting

Four parts following MIT 6.006 Introduction to Algorithms (Spring 2020), lectures 2 to 8, with the amortized analysis of MIT 6.046J (Spring 2015) recitation 3. The Residency uses it in module F3.

| Part | Source | You write |
|---|---|---|
| 1 | Lecture 2 | A dynamic array that grows to half full when full, shrinks to half full when under a quarter full, and counts every item it copies |
| 2 | Lecture 4 | A hash table with chaining, a hash function drawn from the universal family ((ak + b) mod p) mod m, and rebuilding that keeps the load factor between 1/4 and 1 |
| 3 | Lecture 8 | A binary max-heap in an array: push, pop, linear bottom-up build and in-place heap sort, counting swaps |
| 4 | Lectures 3 and 5 | Merge sort that counts its comparisons, stable counting sort, and radix sort on base-n digits |

## How it is checked

- Part 1 holds you to O(1) amortized copies, Θ(n) space, and no thrashing when inserts and deletes alternate around a resize point.
- Part 2 inserts thousands of keys that are all multiples of 2^20, which defeat k mod m, and checks the chains stay short; each table must draw its own function.
- Part 3 checks the max-heap property after every operation and counts swaps, so n inserts can't pass for a linear build.
- Part 4 hides `sorted` and `heapq`, counts merge sort's key comparisons with instrumented keys, checks stability on equal keys, and watches the size of every array radix sort asks counting sort for.

## Running it

```
python3 check_dslab.py 1          # or 2, 3, 4, all
python3 check_dslab.py all --seed 12345
```

Python 3.8 or later. 10 checks. The gate is ten passing runs in a row with fresh seeds.

The reference solution used to prove the checks is kept out of this repository. Every check fails on the starter and passes on the reference over 40 seeds; 23 of 25 deliberately broken variants fail at least one check. The two that pass only undercount the swap counter by one per pop, which the swap bounds can't detect.
