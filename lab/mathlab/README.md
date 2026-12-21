# mathlab: invariants, number theory and probability

Three parts following MIT 6.042J Mathematics for Computer Science (Spring 2015) and its textbook by Lehman, Leighton and Meyer (revised May 2015). The Residency uses it in module F2.

| Part | Source | You write |
|---|---|---|
| 1 | Section 5.4 | Preserved invariants for the Die Hard machine and fast exponentiation, with derived variables that prove termination; binary search for the lower bound as a state machine, with its invariant and derived variable |
| 2 | Chapter 8 | The Pulverizer, inverses in Z_n, Euler's phi from prime factors, fast modular exponentiation, RSA key generation, encryption and decryption, and the known-plaintext attack on Turing's code |
| 3 | Sections 16.4, 18.4, 19.1 to 19.4 | The exact birthday probability and the textbook's bound, the expectation and variance of colliding pairs, mean time to failure and capped retries, and the Markov, Chebyshev and sample-size bounds |

## How part 1 is checked

The checker doesn't trust a run of your code. It draws states at random, keeps those where your invariant is true, applies one transition and checks the invariant again, so an invariant must be preserved from every state that satisfies it, reachable or not. It also checks that the invariant holds at the start, that it forces the right answer when the machine stops, and that your derived variable is a nonnegative integer that strictly decreases.

## Running it

```
python3 check_mathlab.py 1          # or 2, 3, all
python3 check_mathlab.py all --seed 12345
```

Python 3.8 or later. 12 checks. In part 2 the checker hides `pow` and `gcd` from your module and stops any check that runs longer than 10 seconds. Part 3 compares your answers exactly with an enumeration of every outcome of small cases. The gate is ten passing runs in a row with fresh seeds.

The reference solution used to prove the checks is kept out of this repository. Every check fails on the starter and passes on the reference over 40 seeds, and each of 37 deliberately broken variants fails at least one check.
