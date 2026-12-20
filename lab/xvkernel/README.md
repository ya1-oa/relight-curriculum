# xvkernel: descriptors and pipes, page tables, and a crash-safe log

Three parts following MIT 6.828 (Fall 2012) and its xv6 book (revision 7). The Residency uses it in module C1.

| Part | Source | You write |
|---|---|---|
| 1 | Chapter 0 | The kernel side of `open`, `close`, `dup`, `pipe`, `fork`, `read` and `write` (lowest-free descriptors, shared offsets, pipe ends that close with their last descriptor), and the shell's code that runs a pipeline |
| 2 | Chapter 2 | `walk`, `mappages` and `translate` over a two-level page table with present, writable and user flags; fork by copying; copy-on-write fork, which the book lists among what xv6 lacks |
| 3 | Chapter 6; in-class "bigger files" assignment | The logging layer with commit and recovery; `bmap` with direct, singly-indirect and doubly-indirect blocks |

## What is simplified

- A page-table entry holds a physical page number and flags, not an address; page-table pages are Python lists. The 10/10/12 split of an address is exactly the x86's.
- Programs in part 1 are Python generators run round robin, and a read on an empty pipe raises `WouldBlock` instead of sleeping.
- The log holds one transaction at a time, as xv6's does, and its header is a line of text.

## Running it

```
python3 check_xvkernel.py 1          # or 2, 3, all
python3 check_xvkernel.py all --seed 12345
```

Python 3.8 or later. 13 checks. Part 2 counts every physical page, so leaks fail; part 3 crashes the disk at every possible write of a random series of transactions, and again during recovery. The gate is ten passing runs in a row with fresh seeds.

The reference solution used to prove the checks is kept out of this repository. Every check fails on the starter and passes on the reference over 40 seeds, and each of 22 deliberately broken variants fails at least one check.
