# perflab: measuring, caches, parallelism and memory models
#
# Four parts following MIT 6.172 Performance Engineering of Software Systems (Fall 2018): lecture 10
# (measurement and timing), lectures 3 and 11 (bit hacks, storage allocation), lectures 14 and 15 (caches and
# cache-oblivious algorithms), and lectures 7, 16 and 17 (work and span, races, synchronization without locks).
# The Residency uses parts 1 and 2 in R9 and parts 3 and 4 in X2.
# Fill in every function marked TODO. Run the checker next to this file:  python3 check_perflab.py 1   (or 2-4, all)
# Standard library only. Machine words are 64-bit unsigned integers held in Python ints.
import math
MASK = (1 << 64) - 1

# ================================================================ part 1: honest numbers (lecture 10)

def geomean_ratio(a, b):
    """The geometric mean of a[i] / b[i] over all i (lists of positive numbers, same length). Unlike the
    arithmetic mean of ratios, geomean_ratio(b, a) is exactly 1 / geomean_ratio(a, b)."""
    raise NotImplementedError('TODO: geomean_ratio')

def sign_test_p(wins, n):
    """Head-to-head runs of A against B: A won `wins` of n. Return the P-value of the null hypothesis that A is
    no faster, P(X >= wins) for X ~ Binomial(n, 1/2), computed exactly with integers."""
    raise NotImplementedError('TODO: sign_test_p')

def fit_two(rows):
    """Least-squares fit of T = a*I + b*C with no constant term, for rows of (T, I, C). Return (a, b, r2), where
    r2 = 1 - (residual sum of squares) / (sum of (T - mean T)^2). Solve the 2x2 normal equations yourself."""
    raise NotImplementedError('TODO: fit_two')

# ================================================================ part 2: bits and storage (lectures 3 and 11)

def lowest_set(x):
    """The lowest set bit of the 64-bit word x as a word (0 for 0). One expression: no loop."""
    raise NotImplementedError('TODO: lowest_set')

def round_up_pow2(x):
    """The smallest power of 2 that is >= x, for 1 <= x <= 2**63, by smearing the bits of x - 1 rightwards."""
    raise NotImplementedError('TODO: round_up_pow2')

def popcount64(x):
    """The number of 1 bits in the 64-bit word x, by lecture 3's parallel divide and conquer: add neighbouring
    1-bit fields, then 2-bit, 4-bit and so on, with masks. No loop over bits, no bin() or bit_count()."""
    raise NotImplementedError('TODO: popcount64')

def mod_add(x, y, n):
    """(x + y) mod n for 0 <= x, y < n < 2**63, without % or division: subtract n at most once."""
    raise NotImplementedError('TODO: mod_add')

class BinnedAllocator:
    """Lecture 11's binned free lists over a heap that only grows. malloc(size) for size >= 1 rounds up to a
    power of 2, takes a block from that bin's free list if there is one, and otherwise carves a new block at the
    top of the heap, moving brk up. free(addr) puts the block back on its bin's list; blocks never split or merge.
    block_size(addr) gives the size of a live block; footprint() returns brk."""
    def __init__(self):
        raise NotImplementedError('TODO: BinnedAllocator')
    def malloc(self, size):
        raise NotImplementedError('TODO: BinnedAllocator.malloc')
    def free(self, addr):
        raise NotImplementedError('TODO: BinnedAllocator.free')
    def block_size(self, addr):
        raise NotImplementedError('TODO: BinnedAllocator.block_size')
    def footprint(self):
        raise NotImplementedError('TODO: BinnedAllocator.footprint')

# ================================================================ part 3: caches (lectures 14 and 15)

class LRUCache:
    """A fully associative cache of M elements in lines of B elements (B divides M), with least-recently-used
    replacement: the ideal-cache model's stand-in, by the LRU lemma. access(addr) returns True on a hit and
    False on a miss; misses counts the misses so far."""
    def __init__(self, M, B):
        raise NotImplementedError('TODO: LRUCache')
    def access(self, addr):
        raise NotImplementedError('TODO: LRUCache.access')

def mm_loops(n, order, fma):
    """Matrix multiply C += A*B on n x n matrices as three nested loops. order is a permutation of 'ijk' naming
    the loops from outermost to innermost. Call fma(i, j, k) for each multiply-add C[i][j] += A[i][k]*B[k][j];
    the checker turns the calls into memory addresses."""
    raise NotImplementedError('TODO: mm_loops')

def mm_tiled(n, s, fma):
    """Lecture 14's tiled multiply: loop over s x s tiles in i1, j1, k1 order, and within each tile run i, j, k.
    n need not be a multiple of s."""
    raise NotImplementedError('TODO: mm_tiled')

def mm_rec(n, fma):
    """Lecture 14's cache-oblivious divide and conquer for n a power of 2: split C, A and B into quadrants and do
    the 8 half-size multiply-adds, down to 1 x 1. No tuning parameter."""
    raise NotImplementedError('TODO: mm_rec')

# ================================================================ part 4: parallelism and memory models (lectures 7, 16, 17)

def work_span(t):
    """t is a series-parallel computation: an int (a strand taking that many unit steps), ('s', x, y) for x then
    y, or ('p', x, y) for x and y in parallel. Return (work, span)."""
    raise NotImplementedError('TODO: work_span')

def greedy_schedule(n, edges, P):
    """Unit-time strands 0..n-1 with dependency edges (u, v): u before v; the graph is acyclic. Return a greedy
    schedule as a list of steps, each a list of strands: every strand appears once, after all its predecessors'
    steps, and each step runs min(P, number of ready strands) strands."""
    raise NotImplementedError('TODO: greedy_schedule')

def races(t):
    """t is a series-parallel tree whose leaves are strands {'id': name, 'r': set of locations read, 'w': set
    written}, with ('s', x, y) and ('p', x, y) nodes. Return the set of frozenset({id1, id2}) pairs of logically
    parallel strands that form a determinacy race: they touch a common location and at least one writes it."""
    raise NotImplementedError('TODO: races')

def outcomes(prog_a, prog_b, tso=False):
    """Two threads run the programs with every interleaving. Instructions: ('st', var, value), ('ld', reg, var)
    and ('fence',). Memory starts at 0; registers are named uniquely across both programs. Under sequential
    consistency each store goes straight to memory. Under TSO (lecture 17) each thread's stores enter its own
    FIFO store buffer and drain to memory one at a time at any later moment; a load reads the newest buffered
    store to that variable from its own buffer if there is one, else memory; a fence waits until its buffer is
    empty. Return the set of possible final register states, each as a tuple of (reg, value) pairs sorted by reg,
    with every register of both programs."""
    raise NotImplementedError('TODO: outcomes')

