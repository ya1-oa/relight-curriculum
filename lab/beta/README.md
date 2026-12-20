# beta: information, gates, the Beta and its cache

Four parts following MIT 6.004 Computation Structures (Spring 2017). The Residency uses it in module F1.

| Part | Source | You write |
|---|---|---|
| 1 | Information worksheet | Entropy, Huffman’s algorithm, minimum Hamming distance with errors detected and corrected, and two’s complement encoding and decoding |
| 2 | Lectures on gates and adders; F1-4 | NOT, AND, OR, XOR and MUX from NAND alone, a full adder, a 32-bit ripple-carry adder, and the Beta’s ALU: ADD and SUB with the Z, V and N flags, the three comparisons, the bitwise functions and a five-stage shifter |
| 3 | ISA and procedures worksheets | The Beta’s fetch-decode-execute step over encoded instructions, with a record of every memory access; and a recursive `fib` in Beta assembly under 6.004’s calling convention |
| 4 | Caches worksheet; lecture 14 | A set-associative cache with LRU replacement, write-back or write-through, and its address fields |

## What is simplified

- Bits are Python ints, and a gate is a function call. The checker counts calls to `nand` and also swaps in a broken `nand`, so a gate that doesn’t go through it fails.
- The Beta has no supervisor bit, no interrupts and no MMU. An undefined opcode saves PC + 4 in XP and jumps to address 4. A word of 0 is HALT, as in 6.004’s simulator.
- The assembler is given. It encodes instructions as the 6.004 ISA summary does and provides the usual macros (BR, CMOVE, MOVE, PUSH, POP, ALLOCATE, DEALLOCATE, HALT).
- The cache keeps tags and dirty bits but no data: it decides hits and counts memory traffic. A write that misses allocates the block.

## Running it

```
python3 check_beta.py 1          # or 2, 3, 4, all
python3 check_beta.py all --seed 12345
```

Python 3.8 or later. 15 checks. Part 1 compares your Huffman codes with the best code found by brute force. Part 4 compares every hit and miss with a model built a different way (stack distances), and runs the caches worksheet’s benchmark on your Beta through your cache. The gate is ten passing runs in a row with fresh seeds.

The reference solution used to prove the checks is kept out of this repository. Every check fails on the starter and passes on the reference over 40 seeds, and 29 of 31 deliberately broken variants fail at least one check; the other two cannot be told apart from correct code through any interface the lab defines.
