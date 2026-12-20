# dslab: dynamic arrays, hashing, heaps and linear sorting
#
# Four parts following MIT 6.006 Introduction to Algorithms (Spring 2020) lectures 2 to 8, with the amortized
# analysis of MIT 6.046J (Spring 2015) recitation 3. The Residency uses it in module F3.
# Fill in every function marked TODO. Run the checker next to this file:  python3 check_dslab.py 1   (or 2, 3, 4, all)
import random

# ================================================================ part 1: the dynamic array (lecture 2)
class DynamicArray:
    """A sequence on top of fixed-size arrays (Python lists you never append to or pop from: allocate with
    [None] * size and move items yourself). Keep the 6.006 rules: when the array is full, grow it so that it is
    half full (fill ratio 1/2); when a delete leaves it less than a quarter full, shrink it to half full. Count
    every item you copy from an old array to a new one in self.copies. Never let the capacity drop below 1."""
    def __init__(self):
        self.A = [None]; self.size = 0; self.copies = 0

    def __len__(self): return self.size
    def capacity(self): return len(self.A)

    def get_at(self, i):
        raise NotImplementedError('TODO: get_at')

    def set_at(self, i, x):
        raise NotImplementedError('TODO: set_at')


    def insert_last(self, x):
        raise NotImplementedError('TODO: insert_last')

    def delete_last(self):
        raise NotImplementedError('TODO: delete_last')

# ================================================================ part 2: hashing (lecture 4)
class HashTable:
    """A set of integer keys (each mapped to a value) with chaining and a hash function drawn at random from the
    universal family h_ab(k) = ((a*k + b) mod p) mod m, where p is the prime below and a, b are drawn from rng
    (a != 0). Keep the load factor n/m between 1/4 and 1 (except when n is tiny), rebuilding with a newly drawn
    hash function and a new m = 2n (at least 4) when it leaves that range. Keys are below p."""
    P = (1 << 61) - 1

    def __init__(self, rng=None):
        self.rng = rng or random.Random()
        self.n = 0


    def h(self, k):
        """The current hash of key k, an integer in [0, m)."""
        raise NotImplementedError('TODO: h')

    def chain_lengths(self):
        """A list of the m chain lengths."""
        raise NotImplementedError('TODO: chain_lengths')

    def find(self, k):
        """The value stored with key k, or None."""
        raise NotImplementedError('TODO: find')

    def insert(self, k, v):
        """Store v under k, replacing any old value."""
        raise NotImplementedError('TODO: insert')

    def delete(self, k):
        """Remove key k and return its value; raise KeyError if it is absent."""
        raise NotImplementedError('TODO: delete')

# ================================================================ part 3: binary heaps (lecture 8)
# A max-heap is a list Q with Q[i] >= Q[2i+1] and Q[i] >= Q[2i+2]. Count every swap in the list `swaps`
# passed in (append nothing: increment swaps[0]), so the checker can see what your code does.

def heapify_up(Q, i, swaps):
    raise NotImplementedError('TODO: heapify_up')

def heapify_down(Q, i, n, swaps):
    """Restore the max-heap property below index i, considering only Q[:n]."""
    raise NotImplementedError('TODO: heapify_down')

def build_heap(Q, swaps):
    """Make Q a max-heap in place in linear time: heapify_down from the last internal node back to the root."""
    raise NotImplementedError('TODO: build_heap')

def heap_push(Q, x, swaps):
    raise NotImplementedError('TODO: heap_push')

def heap_pop(Q, swaps):
    """Remove and return the largest item."""
    raise NotImplementedError('TODO: heap_pop')

def heap_sort(A, swaps):
    """Sort A in place, ascending, using build_heap and repeated moves of the maximum to the end."""
    raise NotImplementedError('TODO: heap_sort')

# ================================================================ part 4: sorting (lectures 3 and 5)
# Items are (key, payload) tuples; sort by key only. Don't call sorted(), list.sort() or heapq here: the checker
# hides them.

def merge_sort(A, cmp_count):
    """Return a new list sorted by key, stable. Count key comparisons in cmp_count[0]."""
    raise NotImplementedError('TODO: merge_sort')

def counting_sort(A, key=lambda x: x[0]):
    """Return a new list sorted by key(x), a nonnegative integer, stable: chains in a direct access array."""
    raise NotImplementedError('TODO: counting_sort')

def radix_sort(A):
    """Return a new list sorted by key, stable, for nonnegative integer keys: write each key in base n = len(A)
    (at least 2) and counting-sort on each digit, least significant first. Counting sort's direct access array
    must never be larger than n here, so a key of 10**30 with n = 1000 is fine."""
    raise NotImplementedError('TODO: radix_sort')
