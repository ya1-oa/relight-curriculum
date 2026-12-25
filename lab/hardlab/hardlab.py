# hardlab: greedy choices, coins, flows, and what to do when a problem is hard
#
# Four parts after MIT 6.046J Design and Analysis of Algorithms (Spring 2015):
#   1  greedy, and one lucky pivot        lectures 1, 2 and 6, recitations 1, 4 and 6
#   2  structures that throw coins        lectures 7 and 8
#   3  flows and cuts                     lectures 13 and 14, recitation 7
#   4  hard problems, solved anyway       lectures 16 to 18, recitation 9
# The Residency uses it in F5. Fill in every TODO. Then run the checker beside this file:
#   python3 check_hardlab.py 1          (or 2, 3, 4, all)
# Where a function gets rng, take every random number from it (it is a random.Random).

# ================================================================ part 1: greedy, and one lucky pivot
# A meeting is a pair (start, end) with start < end. It contains its start and not its end, so (1, 3) and (3, 5)
# don't overlap. Meetings are named by their places in the list.

def most_meetings(meetings):
    """As many meetings as possible of which no two overlap: a list of places, in any order. O(n log n)."""
    raise NotImplementedError('TODO: most_meetings')

def best_meetings(meetings, weights):
    """The same, but now the sum of the weights (all > 0) is to be as large as possible. Return the list of places.
    O(n log n), so 50,000 meetings take about a second."""
    raise NotImplementedError('TODO: best_meetings')

def rooms(meetings):
    """All meetings take place. Give each a room, numbered from 0, so that meetings in one room don't overlap, with
    as few rooms as possible: a list with the room of each meeting. O(n log n)."""
    raise NotImplementedError('TODO: rooms')

def select(items, i, rng):
    """The i-th smallest item, counted from 0, without sorting. Items may be equal, and support only < . Expected
    O(n): on average fewer than 8n comparisons. Don't change the list."""
    raise NotImplementedError('TODO: select')

def probably_product(A, B, C, rounds, rng):
    """Is A x B = C? The matrices are n x n, as lists of rows, with whole numbers. Never multiply two matrices: each
    round takes O(n^2). If the answer is yes in truth, return True always. If not, return True with a probability of
    at most 1/2 for each round."""
    raise NotImplementedError('TODO: probably_product')

# ================================================================ part 2: structures that throw coins

class SkipList:
    """A set of different keys that support only < . Sorted linked lists above each other. The lowest holds all
    keys. A new key goes up one more level for each head that the coin shows. Expected O(log n) for each operation,
    in any order of insertion. No tree, and no list that is searched or shifted as a whole."""
    def __init__(self, rng):
        self.rng = rng  # TODO
    def __len__(self): raise NotImplementedError('TODO: __len__')
    def __contains__(self, key): raise NotImplementedError('TODO: __contains__')
    def __iter__(self):
        """The keys in increasing order."""
        raise NotImplementedError('TODO: __iter__')
    def insert(self, key):
        """Add key. Return True, or False if it was there already."""
        raise NotImplementedError('TODO: insert')
    def delete(self, key):
        """Remove key. Return True, or False if it wasn't there."""
        raise NotImplementedError('TODO: delete')
    def after(self, key):
        """The smallest key that is larger than key (which needn't be in the set), or None."""
        raise NotImplementedError('TODO: after')

PRIME = 2 ** 61 - 1

class Hash:
    """Given. One function from the universal family of F3, into 0 .. slots - 1. Keys are whole numbers from 0 to
    PRIME - 1. The checker counts the calls."""
    def __init__(self, slots, rng):
        self.slots, self.a, self.b = slots, rng.randrange(1, PRIME), rng.randrange(PRIME)
    def __call__(self, key): return (self.a * key + self.b) % PRIME % self.slots

class PerfectTable:
    """A table for keys that never change: pairs is a list of (key, value) with different keys, perhaps empty. get()
    calls at most 2 Hash objects, whatever the key is, and looks at one pair at most. All tables together have at most
    6n + 10 slots, and building takes expected O(n). Use no dict and no set. The checker adds up `slots` over all Hash
    objects that are reachable in self.tables, so keep them there in any nesting of lists and tuples."""
    def __init__(self, pairs, rng):
        self.tables = []  # TODO
    def get(self, key, default=None):
        raise NotImplementedError('TODO: get')

# ================================================================ part 3: flows and cuts
# A network has the vertices 0 .. n - 1. edges is a list of (from, to, capacity) with whole capacities >= 0. There may
# be several edges between the same two vertices, and edges in both directions.

def max_flow(n, edges, s, t):
    """The largest flow from s to t: (value, flow), where flow[i] is what runs through edges[i], from 0 to its
    capacity. Always enlarge along a path with the fewest edges, so that the capacities don't matter for the time."""
    raise NotImplementedError('TODO: max_flow')

def min_cut(n, edges, s, t):
    """A set of vertices that contains s and not t, such that the edges that lead out of it have the smallest possible
    capacity in total."""
    raise NotImplementedError('TODO: min_cut')

def matching(left, right, pairs):
    """People 0 .. left - 1 and jobs 0 .. right - 1. pairs lists who can do what. Each person takes at most one job, and
    each job at most one person. Return as many (person, job) pairs as possible. Use max_flow."""
    raise NotImplementedError('TODO: matching')

def smallest_cover(left, right, pairs):
    """The smallest group of people and jobs such that every pair in pairs contains a member of it: (set of people, set
    of jobs). Use a cut."""
    raise NotImplementedError('TODO: smallest_cover')

def eliminated(wins, games, team):
    """Can `team` still finish with at least as many wins as every other team? wins[i] is the number of wins so far, and
    games[i][j] = games[j][i] how often i and j will still play each other. There are no draws. Return None if it can.
    Otherwise return the proof: a set R of other teams whose wins, together with the games among them, are more than
    len(R) times the wins that `team` can still reach."""
    raise NotImplementedError('TODO: eliminated')

# ================================================================ part 4: hard problems, solved anyway

def cover_twice(edges):
    """A vertex cover: a set of vertices that touches every edge (u, v). At most twice as large as the smallest one, in
    linear time."""
    raise NotImplementedError('TODO: cover_twice')

def cover_exact(edges, k):
    """A vertex cover with at most k vertices, or None if there is none. Exact, and fast as long as k is small, however
    large the graph is: first take what is forced and give up if too many edges remain, then try both ends of an edge."""
    raise NotImplementedError('TODO: cover_exact')

def tour(D):
    """D[i][j] = D[j][i] is the distance of two towns, and no detour is shorter than the direct way. Return a round trip:
    a list with every town once. It is at most twice as long as the shortest one. O(n^2)."""
    raise NotImplementedError('TODO: tour')

def split(weights, eps):
    """Two groups whose heavier one is as light as possible, or nearly: at most (1 + eps) times the best. weights are
    > 0, and 0 < eps < 1. Return the places in the first group as a set. Polynomial for a fixed eps: only a few of
    the largest weights are tried in all ways."""
    raise NotImplementedError('TODO: split')

def subset_sum_to_partition(numbers, target):
    """A reduction. numbers are whole and >= 0, and 0 <= target <= their sum. Return a list of numbers >= 0 that can be
    split into two groups of equal sum exactly if some of `numbers` add up to target. Linear time: don't solve either
    problem."""
    raise NotImplementedError('TODO: subset_sum_to_partition')
