# Checker for treelab. Put it next to treelab.py and run:
#   python3 check_treelab.py 1                   (or 2, 3, 4, or all)
#   python3 check_treelab.py all --seed 12345    (repeat a run exactly)
# Needs Python 3.8 or later. Read it after you pass, not before. Answers are compared with plain lists, brute force,
# or a different algorithm. The gate is ten passing runs in a row with new seeds.
import importlib.util, itertools, os, random, signal, sys, time

path = os.environ.get('TR_PATH', 'treelab.py')
spec = importlib.util.spec_from_file_location('treelab', os.path.abspath(path)); X = importlib.util.module_from_spec(spec); spec.loader.exec_module(X)
args = sys.argv[1:]; part = next((a for a in args if a in ('1', '2', '3', '4', 'all')), 'all')
SEED = int(args[args.index('--seed') + 1]) if '--seed' in args else int(time.time() * 1000) % 2147483647
print(f'seed {SEED}')
R = random.Random(SEED); INF = float('inf'); results = []
class Slow(Exception): pass
def _alarm(*_): raise Slow('took more than 30 seconds: check the running time')
def check(p, name, fn):
    if part not in ('all', str(p)): return
    ok, why = False, ''
    if hasattr(signal, 'SIGALRM'): signal.signal(signal.SIGALRM, _alarm); signal.alarm(30)
    try: r = fn(); ok = r is True; why = r if isinstance(r, str) else ''
    except Exception as e: why = f'{type(e).__name__}: {e}'
    finally:
        if hasattr(signal, 'SIGALRM'): signal.alarm(0)
    results.append((p, ok)); print(f"{'pass' if ok else 'FAIL'}  [{p}] {name}" + (f'  -- {why[:260]}' if not ok and why else ''))

def sound(root, total=False, balanced=True):
    # walks the whole tree without trusting it: returns (error or None, items in order, height)
    seen = set()
    def go(t, depth):
        if t is None: return None, [], -1
        if id(t) in seen: return 'a node can be reached twice', [], 0
        if depth > 200: return 'the tree is more than 200 levels deep', [], 0
        seen.add(id(t))
        e, a, h = go(t.left, depth + 1)
        if e: return e, [], 0
        f, b, k = go(t.right, depth + 1)
        if f: return f, [], 0
        items = a + [t.item] + b
        if t.height != 1 + max(h, k): return f'node {t.item!r} stores height {t.height} and has height {1 + max(h, k)}', [], 0
        if t.size != len(items): return f'node {t.item!r} stores size {t.size} and has {len(items)} nodes', [], 0
        if total and t.total != sum(items): return f'node {t.item!r} stores total {t.total} and its items sum to {sum(items)}', [], 0
        if balanced and abs(h - k) > 1: return f'node {t.item!r} has skew {k - h}', [], 0
        return None, items, 1 + max(h, k)
    return go(root, 0)

class Rotations:
    # counts calls of the two rotations
    def __enter__(self):
        self.n = 0; self.old = X.rotate_left, X.rotate_right
        def wrap(f):
            def g(node): self.n += 1; return f(node)
            return g
        X.rotate_left, X.rotate_right = wrap(self.old[0]), wrap(self.old[1]); return self
    def __exit__(self, *_): X.rotate_left, X.rotate_right = self.old

class Key:
    # supports < only, and counts how often it is used
    used = 0
    __slots__ = ('k',)
    def __init__(self, k): self.k = k
    def __lt__(self, o): Key.used += 1; return self.k < o.k
    def __gt__(self, o): raise TypeError('compare keys with < only')
    __le__ = __ge__ = __gt__
    def __eq__(self, o): raise TypeError('compare keys with < only, not with ==')
    __hash__ = None
    def __repr__(self): return f'Key({self.k})'

def random_tree(items):
    # any shape, with right numbers, made without the learner's code
    if not items: return None
    m = R.randrange(len(items)); t = X.Node(items[m]); t.left, t.right = random_tree(items[:m]), random_tree(items[m + 1:])
    t.height = 1 + max(t.left.height if t.left else -1, t.right.height if t.right else -1); t.size = len(items)
    return t

# ---------------------------------------------------------------- part 1
def t_rotate():
    for _ in range(300):
        n = R.randint(2, 14); t = random_tree(list(range(n)))
        if t.left is None and t.right is None: continue
        want = (t.right.height if t.right else -1) - (t.left.height if t.left else -1)
        if X.skew(t) != want: return f'skew should be {want}, got {X.skew(t)}'
        side = R.choice([s for s in ('left', 'right') if getattr(t, 'right' if s == 'left' else 'left')])
        lifted = t.right if side == 'left' else t.left
        top = (X.rotate_left if side == 'left' else X.rotate_right)(t)
        if top is not lifted: return f'rotate_{side} must return the child that it lifted'
        if (top.left if side == 'left' else top.right) is not t: return f'after rotate_{side}, the old top must be a child of the new one'
        e, items, _ = sound(top, balanced=False)
        if e: return f'after rotate_{side}: {e}'
        if items != list(range(n)): return f'rotate_{side} changed the traversal order to {items}'
    return True
check(1, 'skew and rotations: same order, right heights and sizes, on trees of any shape', t_rotate)

def t_insert():
    for _ in range(60):
        S = X.SetTree(); ref = set(); n = R.randint(1, 60); mode = R.random()
        keys = [R.randint(0, 80) for _ in range(n)] if mode < .5 else list(range(n)) if mode < .75 else list(range(n, 0, -1))
        for k in keys:
            with Rotations() as r: got = S.insert(k)
            if got is not (k not in ref): return f'insert({k}) returned {got!r}'
            ref.add(k); e, items, _ = sound(S.root)
            if e: return f'after insert({k}): {e}'
            if items != sorted(ref): return f'after insert({k}) the tree holds {items}'
            if r.n > 2: return f'one insert made {r.n} rotations. After a rotation or two, no ancestor needs another'
            if len(S) != len(ref): return 'len is wrong'
        if list(S) != sorted(ref): return 'iteration must give the keys in increasing order'
    return True
check(1, 'insert: a balanced tree after every step, and at most two rotations each time', t_insert)

def t_delete():
    chains = 0
    for _ in range(60):
        S = X.SetTree(); ref = set()
        for k in R.sample(range(200), R.randint(1, 90)): S.insert(k); ref.add(k)
        while ref:
            k = R.choice(sorted(ref)) if R.random() < .85 else R.randint(0, 200)
            with Rotations() as r: got = S.delete(k)
            if got is not (k in ref): return f'delete({k}) returned {got!r}'
            chains = max(chains, r.n); ref.discard(k); e, items, _ = sound(S.root)
            if e: return f'after delete({k}): {e}'
            if items != sorted(ref): return f'after delete({k}) the tree is not the old one without {k}'
        if S.root is not None or len(S) != 0 or list(S): return 'an empty set must have root None'
    # the sparsest balanced tree: taking out its shallowest leaf needs a repair on every second level
    def sparse(h, at):
        if h < 0: return None, at
        a, at = sparse(h - 2, at) if h else (None, at); item = at; b, at = sparse(h - 1, at + 1) if h else (None, at + 1)
        t = X.Node(item); t.left, t.right = a, b; t.height = h; t.size = 1 + (a.size if a else 0) + (b.size if b else 0); return t, at
    for h in range(2, 13):
        S = X.SetTree(); S.root, n = sparse(h, 0)
        if not S.delete(0): return 'delete(0) should find the smallest key'
        e, items, _ = sound(S.root)
        if e: return f'in the sparsest tree of height {h}, after taking out the smallest key: {e}'
        if items != list(range(1, n)): return 'keys were lost'
    return True
check(1, 'delete: leaves, inner nodes and the root, and repairs that go on up to the top', t_delete)

def t_queries():
    for _ in range(80):
        ks = sorted(R.sample(range(0, 120, 1), R.randint(0, 40))); S = X.SetTree()
        for k in R.sample(ks, len(ks)): S.insert(k)
        for q in R.sample(range(-3, 124), 40):
            a = min((k for k in ks if k > q), default=None); b = max((k for k in ks if k < q), default=None)
            if S.next(q) != a: return f'next({q}) in {ks} should be {a}, got {S.next(q)}'
            if S.previous(q) != b: return f'previous({q}) in {ks} should be {b}, got {S.previous(q)}'
            if (q in S) is not (q in ks): return f'{q} in the set should be {q in ks}'
    return True
check(1, 'next, previous and membership, for keys inside and outside the set', t_queries)

def t_cost():
    n = 20000; S = X.SetTree(); order = R.sample(range(n), n) if R.random() < .5 else range(n)
    for k in order: S.insert(Key(2 * k))
    limit = 2 * 21 + 4                                             # two uses of < per level, and at most 21 levels
    for name, call in (('insert', lambda: S.insert(Key(2 * R.randrange(n) + 1))), ('delete', lambda: S.delete(Key(2 * R.randrange(n)))), ('in', lambda: Key(R.randrange(2 * n)) in S),
                       ('next', lambda: S.next(Key(R.randrange(2 * n)))), ('previous', lambda: S.previous(Key(R.randrange(2 * n))))):
        for _ in range(300):
            Key.used = 0; call()
            if Key.used > limit: return f'{name} on {n} keys used < {Key.used} times; a balanced tree needs at most {limit}'
    e, items, h = sound(S.root)
    return e or True
check(1, 'at most two comparisons per level on 20,000 keys, with < only', t_cost)

# ---------------------------------------------------------------- part 2
def t_build():
    for n in list(range(0, 40)) + [R.randint(40, 400) for _ in range(10)]:
        A = [R.randint(-50, 50) for _ in range(n)]
        with Rotations() as r: T = X.SequenceTree(A)
        if r.n: return 'building needs no rotation: start from the middle item'
        e, items, h = sound(T.root, total=True)
        if e: return f'building from {n} items: {e}'
        if items != A or list(T) != A: return f'the tree built from {A[:12]} is in another order'
        if len(T) != n: return 'len is wrong'
        if n and h != n.bit_length() - 1: return f'{n} items fit in height {n.bit_length() - 1}, and the tree has height {h}'
    made = [0]; old = X.SumNode.update
    def counted(self): made[0] += 1; return old(self)
    X.SumNode.update = counted
    try: X.SequenceTree(range(4096))
    finally: X.SumNode.update = old
    if made[0] > 3 * 4096: return f'building from 4,096 items updated nodes {made[0]} times; O(n) is about one each'
    return True
check(2, 'build: the least possible height in linear time, with totals', t_build)

def t_seq():
    for _ in range(50):
        A = [R.randint(-50, 50) for _ in range(R.randint(0, 12))]; T = X.SequenceTree(A)
        for step in range(70):
            op = R.choice(('insert', 'insert', 'delete', 'set', 'get')) if step < 45 else R.choice(('delete', 'delete', 'set', 'get'))
            i = R.randint(-1, len(A) + 1); x = R.randint(-50, 50); ok = 0 <= i <= len(A) if op == 'insert' else 0 <= i < len(A)
            try: got = getattr(T, op)(i, x) if op in ('insert', 'set') else getattr(T, op)(i); raised = False
            except IndexError: raised = True; got = None
            if raised == ok: return f'{op} at {i} with {len(A)} items should {"work" if ok else "raise IndexError"}'
            if ok:
                if op in ('get', 'delete') and got != A[i]: return f'{op}({i}) gave {got}, not {A[i]}'
                if op == 'insert': A.insert(i, x)
                elif op == 'delete': A.pop(i)
                elif op == 'set': A[i] = x
            e, items, _ = sound(T.root, total=True)
            if e: return f'after {op}({i}): {e}'
            if items != A: return f'after {op}({i}) the sequence is {items}, not {A}'
    return True
check(2, 'get, set, insert and delete at any position, against a Python list', t_seq)

def t_prefix():
    for _ in range(80):
        A = [R.randint(-50, 50) for _ in range(R.randint(0, 40))]; T = X.SequenceTree(A)
        for i in range(-1, len(A) + 2):
            ok = 0 <= i <= len(A)
            try: got = T.prefix(i); raised = False
            except IndexError: raised = True
            if raised == ok: return f'prefix({i}) with {len(A)} items should {"work" if ok else "raise IndexError"}'
            if ok and got != sum(A[:i]): return f'prefix({i}) of {A} should be {sum(A[:i])}, got {got}'
    return True
check(2, 'prefix sums, from nothing to everything', t_prefix)

def t_touch():
    # counts the nodes that an operation looks into
    n = 30000; T = X.SequenceTree(range(n)); seen = [0]
    class Watch:
        def __get__(self, o, t=None): seen[0] += 1; return o.__dict__['left']
        def __set__(self, o, v): o.__dict__['left'] = v
    X.Node.left = Watch()
    try:
        for name, call in (('get', lambda: T.get(R.randrange(n - 300))), ('set', lambda: T.set(R.randrange(n - 300), 5)), ('prefix', lambda: T.prefix(R.randrange(n - 300))),
                           ('insert', lambda: T.insert(R.randrange(n - 300), 7)), ('delete', lambda: T.delete(R.randrange(n - 300)))):
            for _ in range(200):
                seen[0] = 0; call()
                if seen[0] > 1500: return f'{name} on {n} items read a left child {seen[0]} times; one way down the tree is enough'
    finally: del X.Node.left
    return True
check(2, 'each operation follows one path of a tree of 30,000 items', t_touch)

# ---------------------------------------------------------------- part 3
def graph(n, m, low, high, loops=False):
    g = {v: [] for v in R.sample([f'v{i}' for i in range(n)], n)}; V = list(g)
    for _ in range(m):
        u, v = R.choice(V), R.choice(V)
        if u != v or loops: g[u].append((v, R.randint(low, high)))
    return g
def hidden(n, m):
    # negative edges without a negative cycle: start from weights >= 0 and shift them by a secret potential
    g = graph(n, m, 0, 9); p = {v: R.randint(-15, 15) for v in g}
    return {u: [(v, w + p[u] - p[v]) for v, w in es] for u, es in g.items()}
def truth(g):
    # one Bellman-Ford from each vertex; None if some cycle is negative
    out = {}
    for s in g:
        d = {v: INF for v in g}; d[s] = 0
        for k in range(len(g) + 1):
            change = False
            for u in g:
                for v, w in g[u]:
                    if d[u] + w < d[v]: d[v] = d[u] + w; change = True
            if not change: break
        if change: return None
        out[s] = d
    return out
def cases():
    for _ in range(60):
        n = R.randint(1, 9); yield hidden(n, R.randint(0, 4 * n))
    for _ in range(60):
        n = R.randint(1, 7); yield graph(n, R.randint(0, 2 * n), -4, 9, True)
    for w in (-1, 0, 1): yield {'a': [('a', w)]}
    yield {'a': [('b', -3)], 'b': [('a', 3)], 'c': [('b', -5)]}
    yield {'a': [('b', 1), ('b', -2), ('b', 4)], 'b': []}
    yield {'a': [], 'b': [('c', -2)], 'c': [('b', 1)]}

def t_floyd():
    for g in cases():
        t = truth(g); got = X.floyd_warshall({u: list(es) for u, es in g.items()})
        if t is None:
            if got is not None: return f'{g} has a cycle of negative weight, so the answer is None'
            continue
        if got is None: return f'{g} has no cycle of negative weight'
        dist, after = got
        for u in g:
            for v in g:
                if dist[u][v] != t[u][v]: return f'in {g}, the distance from {u} to {v} is {t[u][v]}, not {dist[u][v]}'
    return True
check(3, 'Floyd-Warshall: every distance, or None for a negative cycle, against Bellman-Ford', t_floyd)

def t_route():
    zero = {'a': [('b', 0)], 'b': [('c', 0), ('a', 0)], 'c': [('a', 0), ('d', 1)], 'd': []}
    for g in itertools.chain(cases(), [zero]):
        t = truth(g)
        if t is None: continue
        dist, after = X.floyd_warshall(g)
        for u in g:
            for v in g:
                r = X.route(after, u, v)
                if t[u][v] == INF:
                    if r is not None or after[u][v] is not None: return f'there is no path from {u} to {v}: route and after must be None'
                    continue
                if u == v and (r != [u] or after[u][u] is not None): return f'the route from {u} to itself is [{u!r}], and after is None'
                if not r or r[0] != u or r[-1] != v or len(set(r)) != len(r): return f'{r} is not a simple route from {u} to {v}'
                w = 0
                for a, b in zip(r, r[1:]):
                    ws = [x for c, x in g[a] if c == b]
                    if not ws: return f'route {r} uses an edge from {a} to {b} that does not exist'
                    w += min(ws)
                if w != t[u][v]: return f'route {r} weighs {w}, and the shortest weighs {t[u][v]}'
    return True
check(3, 'routes: real edges with the right weight, also beside cycles of weight 0', t_route)

def t_potentials():
    for g in cases():
        t = truth(g); h = X.potentials(g)
        if t is None:
            if h is not None: return f'{g} has a cycle of negative weight, so there are no potentials'
            continue
        if h is None or set(h) != set(g): return f'potentials must give a number for each vertex of {g}'
        for u in g:
            for v, w in g[u]:
                if not w + h[u] - h[v] >= 0 or h[u] in (INF, -INF): return f'edge {u} to {v} of weight {w} becomes {w + h[u] - h[v]}'
    return True
check(3, 'potentials: no edge stays negative, also in a graph that falls into pieces', t_potentials)

class Num(int):
    # an integer that counts its additions and subtractions
    used = 0
    def _w(f):
        def g(self, o): Num.used += 1; r = f(self, o); return Num(r) if type(r) is int else r if r is not NotImplemented else (float(self) + o if f in (int.__add__, int.__radd__) else NotImplemented)
        return g
    __add__, __radd__, __sub__, __rsub__ = _w(int.__add__), _w(int.__radd__), _w(int.__sub__), _w(int.__rsub__)
def t_johnson():
    for g in cases():
        t = truth(g); d = X.johnson(g)
        if (d is None) != (t is None): return f'johnson gave {"None" if d is None else "distances"} for {g}'
        if t is not None:
            for u in g:
                for v in g:
                    if d[u][v] != t[u][v]: return f'in {g}, the distance from {u} to {v} is {t[u][v]}, not {d[u][v]}'
    n = 150; g = hidden(n, 2 * n); h = {u: [(v, Num(w)) for v, w in es] for u, es in g.items()}; Num.used = 0
    d = X.johnson(h); t = truth(g)
    if any(d[u][v] != t[u][v] for u in g for v in g): return 'wrong distances on a graph with 150 vertices'
    m = sum(map(len, g.values())); limit = 8 * n * (n + m)
    if Num.used > limit: return f'{Num.used} additions for {n} vertices and {m} edges; V Dijkstras need fewer than {limit}'
    return True
check(3, 'Johnson: the same distances with far less work on a graph with few edges', t_johnson)

# ---------------------------------------------------------------- part 4
def t_paren():
    def brute(a, ops):
        if len(a) == 1: return {a[0]}
        return {x + y if ops[k] == '+' else x * y for k in range(len(ops)) for x in brute(a[:k + 1], ops[:k]) for y in brute(a[k + 1:], ops[k + 1:])}
    def read(s):
        # value of a fully parenthesised text, with its numbers and operators in order
        i = 0; nums = []; ops = []
        def go():
            nonlocal i
            if s[i] == '(':
                i += 1; a = go(); op = s[i]; at = len(ops); ops.append(None); i += 1
                if op not in '+*': raise ValueError
                mark = len(nums) - 1; b = go()
                if s[i] != ')': raise ValueError
                i += 1; ops[at] = (mark, op); return a + b if op == '+' else a * b
            j = i
            if s[i] == '-': i += 1
            while i < len(s) and s[i].isdigit(): i += 1
            nums.append(int(s[j:i])); return nums[-1]
        v = go()
        if i != len(s): raise ValueError
        return v, nums, ''.join(o for _, o in sorted(ops))
    some = [([7, 4, 3, 5], '+*+'), ([7, -4, 3, -5], '+*+'), ([-3, -3], '*'), ([5], ''), ([-2, 1, -3], '++')]
    some += [([R.randint(-6, 6) for _ in range(n)], ''.join(R.choice('+*') for _ in range(n - 1))) for n in (R.randint(1, 7) for _ in range(120))]
    for a, ops in some:
        best = max(brute(a, ops)); v, s = X.parenthesize(list(a), ops)
        if v != best: return f'{a} with {ops!r}: the largest value is {best}, got {v}'
        try: got = read(s)
        except (ValueError, IndexError): return f'{s!r} is not a fully parenthesised text'
        if got != (best, a, ops): return f'{s!r} is worth {got[0]} and holds {got[1]} and {got[2]!r}'
    X.parenthesize([R.randint(-3, 3) for _ in range(45)], ''.join(R.choice('+*') for _ in range(44)))
    return True
check(4, 'parentheses: the largest value and a text that has it, with negative numbers', t_paren)

def t_fingers():
    for _ in range(80):
        n, F = R.randint(0, 6), R.sample('abcde', R.randint(1, 3)); notes = [R.randint(1, 5) for _ in range(n)]
        table = {}
        def cost(t, f, u, g): return table.setdefault((t, f, u, g), R.randint(0, 9))
        for q in itertools.product(range(1, 6), F, range(1, 6), F): cost(*q)
        total = lambda p: sum(cost(notes[i], p[i], notes[i + 1], p[i + 1]) for i in range(n - 1))
        best = min(map(total, itertools.product(F, repeat=n))); v, p = X.fingering(notes, F, cost)
        if v != best: return f'the least cost is {best}, got {v}'
        if len(p) != n or not set(p) <= set(F) or total(p) != best: return f'the fingers {p} do not cost {best}'
    calls = [0]
    def c(t, f, u, g): calls[0] += 1; return abs(f - g) + (t == u) * (f != g)
    X.fingering([R.randint(1, 9) for _ in range(400)], [1, 2, 3, 4, 5], c)
    if calls[0] > 2 * 400 * 25 + 100: return f'{calls[0]} calls of cost for 400 notes and 5 fingers; n F^2 is 10,000'
    return True
check(4, 'fingering: the cheapest fingers, in O(n F^2)', t_fingers)

def t_knapsack():
    for case in [([6, 9, 10], [6, 9, 12], 15), ([], [], 5), ([3], [4], 2), ([2, 2, 2], [0, 0, 0], 4)] + [None] * 150:
        if case is None:
            n = R.randint(0, 9); case = [R.randint(1, 9) for _ in range(n)], [R.randint(0, 12) for _ in range(n)], R.randint(0, 25)
        s, v, S = case; n = len(s)
        best = max(sum(v[i] for i in c) for k in range(n + 1) for c in itertools.combinations(range(n), k) if sum(s[i] for i in c) <= S)
        got = X.knapsack(list(s), list(v), S)
        if list(got) != sorted(set(got)) or not all(0 <= i < n for i in got): return f'{got} is not an increasing list of indices'
        if sum(s[i] for i in got) > S: return f'the items {got} of sizes {s} do not fit in {S}'
        if sum(v[i] for i in got) != best: return f'sizes {s}, values {v}, space {S}: the best value is {best}, got {sum(v[i] for i in got)}'
    n = 60; X.knapsack([R.randint(1, 200) for _ in range(n)], [R.randint(1, 200) for _ in range(n)], 4000)
    return True
check(4, 'knapsack: the best choice, against every subset', t_knapsack)

def t_partition():
    calls = []; old = X.knapsack
    def spy(*a): calls.append(a); return old(*a)
    X.knapsack = spy
    try:
        for A in [[1, 4, 3, 12, 19, 21, 22], [], [1, 1], [2], [3, 3, 3, 4, 5]] + [[R.randint(1, 12) for _ in range(R.randint(1, 9))] for _ in range(120)]:
            yes = any(2 * sum(c) == sum(A) for k in range(len(A) + 1) for c in itertools.combinations(A, k)); calls.clear(); got = X.partition(list(A))
            if (got is not None) != yes: return f'{A} {"can" if yes else "cannot"} be split into equal halves, got {got}'
            if yes and (list(got) != sorted(set(got)) or 2 * sum(A[i] for i in got) != sum(A)): return f'{got} is not half of {A}'
            if len(calls) > 1 or (yes and A and not calls): return f'use exactly one call of knapsack; {A} made {len(calls)}'
    finally: X.knapsack = old
    return True
check(4, 'partition, reduced to one call of knapsack', t_partition)

def t_verify():
    for _ in range(200):
        A = [R.randint(1, 9) for _ in range(R.randint(1, 8))]; c = R.sample(range(len(A)), R.randint(0, len(A)))
        want = 2 * sum(A[i] for i in c) == sum(A); got = X.verify_partition(A, c)
        if got is not want: return f'{c} for {A} should give {want}, got {got!r}'
    A = [3, 1, 2, 2]                                              # [0, 1] is half
    for bad in ([1, 1, 1, 1], [0, 1, 0], [0, -3], [-4, 1], [0, 1, 4], [0, 1.0], ['0', 1], [0, [1]], None, 7, 'ab', {0: 1}, {0, 1}, (0, 1), [None], [0, True], [1, 2, 1], [float('nan')]):
        got = X.verify_partition(A, bad)
        if got is not False: return f'{bad!r} is not a certificate for {A}, and got {got!r}'
    for good in ([0, 1], [1, 0], [2, 3]):
        if X.verify_partition(A, good) is not True: return f'{good} is a certificate for {A}'
    n = 4000; A = [1] * n
    t = time.time()
    if X.verify_partition(A, list(range(n // 2))) is not True or X.verify_partition(A, list(range(n // 2 + 1))) is not False: return 'wrong on 4,000 items'
    if time.time() - t > 5: return 'too slow on 4,000 items: a verifier only checks'
    return True
check(4, 'the verifier accepts every proof and no false one', t_verify)

for p in sorted(set(p for p, _ in results)):
    rs = [ok for q, ok in results if q == p]; print(f'part {p}: {sum(rs)} of {len(rs)}')
print('all checks pass' if all(ok for _, ok in results) else 'some checks fail')
