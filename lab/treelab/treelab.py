# treelab: balanced trees, all pairs of shortest paths, and the edge of polynomial time
#
# Four parts after MIT 6.006 Introduction to Algorithms (Spring 2020):
#   1  a set as an AVL tree               lectures 6 and 7, recitations 6 and 7
#   2  a sequence as an AVL tree          the same, with augmentation
#   3  shortest paths between all pairs   lectures 14 and 17, recitation 14
#   4  larger subproblems, and hard ones  lectures 17 to 19, recitations 18 and 19
# The Residency uses it in F4. Fill in every TODO. Then run the checker beside this file:
#   python3 check_treelab.py 1          (or 2, 3, 4, all)
import heapq
INF = float('inf')

# ================================================================ part 1: a set that stays balanced

class Node:
    """One node. `height` is the number of edges on the longest way down to a leaf, and an empty tree (None) has
    height -1. `size` is the number of nodes in the subtree."""
    def __init__(self, item):
        self.item, self.left, self.right = item, None, None
        self.height, self.size = 0, 1

    def update(self):
        """Compute height and size again from the two children alone, in O(1)."""
        raise NotImplementedError('TODO: update')

def skew(node):
    """Height of the right subtree minus height of the left one."""
    raise NotImplementedError('TODO: skew')

def rotate_left(node):
    """`node` has a right child. Lift that child above `node`, keep the traversal order, update both nodes, and
    return the new top."""
    raise NotImplementedError('TODO: rotate_left')

def rotate_right(node):
    """The mirror image of rotate_left."""
    raise NotImplementedError('TODO: rotate_right')

def rebalance(node):
    """Both subtrees of `node` are balanced and their numbers are right, but one child has just changed. Update
    `node`. If its skew is 2 or -2, repair it by one or two rotations. Return the top of the subtree."""
    raise NotImplementedError('TODO: rebalance')

class SetTree:
    """Different keys in increasing traversal order. Every operation except iteration takes O(log n), and compares
    keys only with < (so keys can be anything that has an order)."""
    def __init__(self): self.root = None
    def __len__(self): return self.root.size if self.root else 0

    def __iter__(self):
        """The keys in increasing order, O(n) for all of them."""
        raise NotImplementedError('TODO: __iter__')

    def __contains__(self, key):
        raise NotImplementedError('TODO: __contains__')

    def insert(self, key):
        """Add key. Return True, or False if it was there already."""
        raise NotImplementedError('TODO: insert')

    def delete(self, key):
        """Take key out. Return True, or False if it wasn't there."""
        raise NotImplementedError('TODO: delete')

    def next(self, key):
        """The smallest key in the set that is larger than `key`, or None. `key` itself need not be in the set."""
        raise NotImplementedError('TODO: next')

    def previous(self, key):
        """The largest key in the set that is smaller than `key`, or None."""
        raise NotImplementedError('TODO: previous')

# ================================================================ part 2: a sequence, and one more number per node

class SumNode(Node):
    """A node of a sequence of numbers. It also stores `total`, the sum of all items in its subtree."""
    def __init__(self, item):
        super().__init__(item); self.total = item

    def update(self):
        """height and size as before, and total, from the children in O(1)."""
        raise NotImplementedError('TODO: update')

class SequenceTree:
    """Numbers in an order that you impose. Position 0 is the first. rotate_left, rotate_right and rebalance from
    part 1 work here unchanged. A position that doesn't exist raises IndexError, and so does a negative one."""
    def __init__(self, items=()):
        """Build a balanced tree from the items in O(n), without a single rotation."""
        raise NotImplementedError('TODO: __init__')

    def __len__(self): return self.root.size if self.root else 0

    def __iter__(self):
        raise NotImplementedError('TODO: __iter__')

    def get(self, i):
        """The item at position i, O(log n)."""
        raise NotImplementedError('TODO: get')

    def set(self, i, x):
        """Replace the item at position i, O(log n)."""
        raise NotImplementedError('TODO: set')

    def insert(self, i, x):
        """Put x at position i, 0 <= i <= len. Everything from i on moves up by one. O(log n)."""
        raise NotImplementedError('TODO: insert')

    def delete(self, i):
        """Take out the item at position i and return it. O(log n)."""
        raise NotImplementedError('TODO: delete')

    def prefix(self, i):
        """The sum of the first i items, 0 <= i <= len, in O(log n)."""
        raise NotImplementedError('TODO: prefix')

# ================================================================ part 3: shortest paths between all pairs
# A weighted graph is a dict from each vertex to a list of (neighbour, weight). Every vertex is a key. Weights are
# integers and may be negative. Two edges may join the same pair, and an edge may lead back to its own vertex.

def floyd_warshall(graph):
    """Return (dist, after), or None if the graph has a cycle of negative weight. dist[u][v] is the smallest weight
    of a path from u to v, INF if there is none, and at most 0 for u = v. after[u][v] is the vertex that follows u
    on such a path, and None if there is no path or u = v. O(V^3), with one new vertex allowed in each round."""
    raise NotImplementedError('TODO: floyd_warshall')

def route(after, u, v):
    """The vertices of a shortest path from u to v, both included, read from `after`. None if there is no path."""
    raise NotImplementedError('TODO: route')

def potentials(graph):
    """A number h[v] for each vertex with w + h[u] - h[v] >= 0 on every edge from u to v of weight w, or None if
    there is a cycle of negative weight. Imagine a new vertex with an edge of weight 0 to every other. O(V E)."""
    raise NotImplementedError('TODO: potentials')

def johnson(graph):
    """dist as in floyd_warshall, or None, by potentials and one Dijkstra from each vertex:
    O(V E log V), which beats V^3 when the graph has few edges."""
    raise NotImplementedError('TODO: johnson')

# ================================================================ part 4: larger subproblems, and hard problems

def parenthesize(numbers, operators):
    """numbers a0 .. an (integers, maybe negative) with an operator '+' or '*' between each two. Choose the order of
    evaluation that gives the largest value. Return (value, text). The text has the numbers and operators in their
    order, with a pair of parentheses around every operation: for [7, -4, 3] and '+*' it is '(7+(-4*3))' or
    '((7+-4)*3)'. O(n^3)."""
    raise NotImplementedError('TODO: parenthesize')

def fingering(notes, fingers, cost):
    """Give each note a finger so that the sum of cost(note, finger, next note, next finger) over neighbouring notes
    is smallest. Return (total, list of fingers). O(n F^2) calls of cost, for n notes and F fingers."""
    raise NotImplementedError('TODO: fingering')

def knapsack(sizes, values, space):
    """Choose items, each at most once, with sizes that sum to at most `space` and the largest total value. Sizes
    are positive integers, values are integers >= 0. Return the chosen indices in increasing order.
    O(n * space)."""
    raise NotImplementedError('TODO: knapsack')

def partition(A):
    """Split positive integers into two groups of equal sum. Return the indices of one group in increasing order, or
    None if it can't be done. Do it by a reduction: one call of knapsack, and no other search."""
    raise NotImplementedError('TODO: partition')

def verify_partition(A, certificate):
    """The verifier that puts partition in NP. `certificate` may be any Python value, also a wrong or malformed one.
    Return True only if it is a list of different valid indices of A whose items make up half of the sum. Never
    raise, and take time polynomial in the size of A and the certificate."""
    raise NotImplementedError('TODO: verify_partition')
