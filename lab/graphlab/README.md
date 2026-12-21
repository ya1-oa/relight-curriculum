# graphlab: graph search, shortest paths, spanning trees and dynamic programming

Four parts following MIT 6.006 Introduction to Algorithms (Spring 2020), lectures 9 to 16, with MIT 6.046J (Spring 2015) lecture 12 and recitation 3. The Residency uses it in module F4.

| Part | Source | You write |
|---|---|---|
| 1 | Lectures 9 and 10 | BFS with a shortest-path tree; full-DFS that returns a topological order or a directed cycle; the search for everything downstream of changed artifacts |
| 2 | Lectures 11 to 13 | DAG relaxation, Bellman–Ford with −∞ for vertices reachable through a negative cycle, and Dijkstra with a binary heap |
| 3 | 6.046J lecture 12, recitation 3 | Union-find with union by rank and path compression, and Kruskal's algorithm |
| 4 | Lectures 15 and 16 | Longest common subsequence, longest increasing subsequence, bowling and coin change, each from its SRT BOT |

## How it is checked

Answers are compared with brute force and with algorithms other than the ones you write: shortest paths against Floyd–Warshall, spanning forests against every subset of edges on small graphs and against the cycle property on large ones, DP answers against exhaustive search. Searches run on paths of 100,000 vertices or more, so recursion that hits Python's limit fails. Union-find counts the parent pointers it follows.

## Running it

```
python3 check_graphlab.py 1          # or 2, 3, 4, all
python3 check_graphlab.py all --seed 12345
```

Python 3.8 or later. 11 checks. The gate is ten passing runs in a row with fresh seeds.

The reference solution used to prove the checks is kept out of this repository. Every check fails on the starter and passes on the reference over 40 seeds; 26 of 29 deliberately broken variants fail at least one check, and the other 3 give the same answers as correct code (building a BFS level in another order, a Dijkstra that reprocesses stale heap entries, and a redundant test in LCS reconstruction).
