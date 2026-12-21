# graphlab: graph search, shortest paths, spanning trees and dynamic programming
#
# Four parts following MIT 6.006 Introduction to Algorithms (Spring 2020) lectures 9 to 16, with MIT 6.046J
# (Spring 2015) lecture 12 (minimum spanning trees) and recitation 3 (union-find). The Residency uses it in F4.
# Fill in every function marked TODO. Run the checker next to this file:  python3 check_graphlab.py 1   (or 2-4, all)
#
# A graph is a dict mapping each vertex to a list of its outgoing neighbours (Adj in 6.006). A weighted graph maps
# each vertex to a list of (neighbour, weight) pairs. Every vertex appears as a key, even with no edges.
import heapq
INF = float('inf')

# ================================================================ part 1: BFS and DFS (lectures 9 and 10)

def bfs(adj, s):
    """Return (dist, parent): dist[v] is the number of edges on a shortest path from s, for every vertex reachable
    from s (unreachable vertices are absent); parent[s] is None and parent[v] is v's predecessor on such a path."""
    raise NotImplementedError('TODO: bfs')

def topological_order(adj):
    """Full-DFS over every vertex. If the graph is acyclic, return ('order', list) with every edge (u, v) having u
    before v (the reverse of a finishing order). Otherwise return ('cycle', list) holding a directed cycle as a
    list of vertices [v0, v1, ..., vk] with edges v0->v1, ..., vk->v0. Iterate rather than recurse: the checker
    uses a path of 100,000 vertices."""
    raise NotImplementedError('TODO: topological_order')

def dependents(adj, changed):
    """F4's invalidation problem: adj maps each artifact to the artifacts built from it. Return the set of every
    artifact reachable from any vertex in `changed`, including those vertices, in O(V + E)."""
    raise NotImplementedError('TODO: dependents')

# ================================================================ part 2: weighted shortest paths (lectures 11-13)

def dag_relaxation(wadj, s):
    """Shortest-path weights from s in a weighted DAG, any weights, in O(V + E): relax edges out of each vertex in
    topological order. Return dist with dist[v] = INF for unreachable v."""
    raise NotImplementedError('TODO: dag_relaxation')

def bellman_ford(wadj, s):
    """Shortest-path weights from s in any weighted directed graph: dist[v] is INF if v is unreachable and -INF if v
    can be reached through a negative-weight cycle. O(V E)."""
    raise NotImplementedError('TODO: bellman_ford')

def dijkstra(wadj, s):
    """Shortest-path weights from s when every weight is nonnegative, with a binary heap: O((V + E) log V).
    Raise ValueError if any edge weight is negative."""
    raise NotImplementedError('TODO: dijkstra')

# ================================================================ part 3: union-find and spanning trees (6.046J)

class UnionFind:
    """Disjoint sets over the hashable items you make_set, with union by rank and path compression (6.046J
    recitation 3), so m operations take O(m alpha(n)) time. Count every parent pointer you follow in self.steps."""
    def __init__(self):
        self.steps = 0

    def make_set(self, x):
        raise NotImplementedError('TODO: make_set')

    def find(self, x):
        raise NotImplementedError('TODO: find')

    def union(self, x, y):
        """Merge the sets of x and y; return False if they were already one set."""
        raise NotImplementedError('TODO: union')

def kruskal(vertices, edges):
    """A minimum spanning forest of an undirected graph given as a list of (weight, u, v): sort the edges by
    weight and keep each edge whose ends are still in different sets of a UnionFind. Return the list of kept
    (weight, u, v) triples."""
    raise NotImplementedError('TODO: kruskal')

# ================================================================ part 4: dynamic programming (lectures 15 and 16)
# Write each one from its SRT BOT: subproblems, relation, topological order, base cases, original problem, time.

def lcs(A, B):
    """A longest common subsequence of strings A and B, as a string. O(|A| |B|)."""
    raise NotImplementedError('TODO: lcs')

def lis(A):
    """A longest strictly increasing subsequence of the list A, as a list. O(|A|^2) is fine."""
    raise NotImplementedError('TODO: lis')

def bowl(v):
    """6.006's bowling problem: pins with values v; a ball hits one pin i for v[i] points or two adjacent pins i, i+1
    for v[i]*v[i+1]; each pin can be hit once and you may skip pins. Return the maximum total. O(n)."""
    raise NotImplementedError('TODO: bowl')

def min_coins(coins, amount):
    """The fewest coins (each value usable any number of times) that sum to amount, or None if impossible.
    O(amount * len(coins))."""
    raise NotImplementedError('TODO: min_coins')
