# Checker for hardlab. Put it next to hardlab.py and run:
#   python3 check_hardlab.py 1                   (or 2, 3, 4, or all)
#   python3 check_hardlab.py all --seed 12345    (repeat a run exactly)
# Needs Python 3.8 or later. Read it after you pass, not before. Answers are compared with brute force on small inputs,
# and with proofs on large ones: a cut proves a flow, a matching proves a cover. The gate is ten passing runs in a row.
import importlib.util, itertools, math, os, random, signal, sys, time

path = os.environ.get('HR_PATH', 'hardlab.py')
spec = importlib.util.spec_from_file_location('hardlab', os.path.abspath(path)); X = importlib.util.module_from_spec(spec); spec.loader.exec_module(X)
args = sys.argv[1:]; part = next((a for a in args if a in ('1', '2', '3', '4', 'all')), 'all')
SEED = int(args[args.index('--seed') + 1]) if '--seed' in args else int(time.time() * 1000) % 2147483647
print(f'seed {SEED}')
R = random.Random(SEED); results = []
class Slow(Exception): pass
def _alarm(*_): raise Slow('took more than 30 seconds: check the running time')
def check(p, name):
    def run(fn):
        if part not in ('all', str(p)): return
        ok, why = False, ''; R.seed(f'{SEED} {name}')
        if hasattr(signal, 'SIGALRM'): signal.signal(signal.SIGALRM, _alarm); signal.alarm(30)
        try: r = fn(); ok = r is True; why = r if isinstance(r, str) else ''
        except Exception as e: why = f'{type(e).__name__}: {e}'
        finally:
            if hasattr(signal, 'SIGALRM'): signal.alarm(0)
        results.append((p, ok)); print(f"{'pass' if ok else 'FAIL'}  [{p}] {name}" + (f'  -- {why[:300]}' if not ok and why else ''))
    return run

class Key:
    # supports < only, and counts how often it is used
    used = 0
    __slots__ = ('k',)
    def __init__(self, k): self.k = k
    def __lt__(self, o): Key.used += 1; return self.k < o.k
    __hash__ = None
    def _no(self, *_): raise TypeError('compare keys with < only')
    __eq__ = __ne__ = __gt__ = __le__ = __ge__ = _no
    def __repr__(self): return f'Key({self.k})'

def timed(fn, limit, what):
    if sys.platform == 'emscripten': limit *= 8  # in the browser
    t = time.process_time(); r = fn(); d = time.process_time() - t
    return r, (f'{what} took {d:.1f} s of computing time, and {limit} s are allowed' if d > limit else None)

# ================================================================ part 1
def meet(n, span): return [(s, s + R.randint(1, max(1, span // 3))) for s in (R.randint(0, span) for _ in range(n))]
def clash(L, S):
    T = sorted(L[i] for i in S); return any(a[1] > b[0] for a, b in zip(T, T[1:]))
def picked(L, S, name):
    if not isinstance(S, list) or len(set(S)) != len(S) or any(type(i) is not int or not 0 <= i < len(L) for i in S): return f'{name} should return a list of different places, got {str(S)[:80]}'
    if clash(L, S): return f'{name}({str(L)[:120]}) gave {str(S)[:60]}, and two of them overlap'

@check(1, 'most meetings: greedy, against trying all groups')
def _():
    for k in range(400):
        L = meet(R.randint(0, 9), R.choice([4, 10, 30])); c = list(L); S = X.most_meetings(L); e = picked(L, S, 'most_meetings')
        if L != c: return 'most_meetings changed its input'
        if e: return e
        best = next(m for m in range(len(L), -1, -1) if any(not clash(L, T) for T in itertools.combinations(range(len(L)), m)))
        if len(S) != best: return f'{L}: {best} meetings are possible, got {len(S)}'
    L = meet(100000, 10 ** 6); S, slow = timed(lambda: X.most_meetings(L), 3, '100,000 meetings'); return slow or picked(L, S, 'most_meetings') or True

@check(1, 'the most valuable meetings, where greed fails')
def _():
    for k in range(400):
        L = meet(R.randint(0, 9), R.choice([4, 10, 30])); W = [R.choice([1, 2, 3, 5, 20]) for _ in L]; S = X.best_meetings(L, W); e = picked(L, S, 'best_meetings')
        if e: return e
        best = max(sum(W[i] for i in T) for m in range(len(L) + 1) for T in itertools.combinations(range(len(L)), m) if not clash(L, T))
        if sum(W[i] for i in S) != best: return f'{L} with weights {W}: {best} is possible, got {sum(W[i] for i in S)}'
    L = meet(50000, 10 ** 5); W = [R.randint(1, 99) for _ in L]; S, slow = timed(lambda: X.best_meetings(L, W), 5, '50,000 meetings'); return slow or picked(L, S, 'best_meetings') or True

@check(1, 'as few rooms as possible')
def _():
    def need(L):
        ev = sorted([(s, 1) for s, f in L] + [(f, 0) for s, f in L]); n = m = 0
        for _, a in ev: n += 1 if a else -1; m = max(m, n)
        return m
    for k in range(501):
        L = meet(R.randint(0, 25) if k < 500 else 50000, R.choice([4, 10, 60]) if k < 500 else 10 ** 7); r, slow = timed(lambda: X.rooms(L), 4, f'{len(L)} meetings')
        if slow: return slow
        if not isinstance(r, list) or len(r) != len(L): return 'rooms should return a list with one room for each meeting'
        by = {}
        for i, x in enumerate(r): by.setdefault(x, []).append(i)
        for x, S in by.items():
            if clash(L, S): return f'{str(L)[:150]}: two meetings overlap in room {x}'
        if sorted(by) != list(range(need(L))): return f'{str(L)[:150]}: {need(L)} rooms are enough and must be numbered from 0, got {str(sorted(by))[:60]}'
    return True

@check(1, 'select: any place, equal items, and expected linear time')
def _():
    for k in range(400):
        a = [R.randint(0, R.choice([2, 50])) for _ in range(R.randint(1, 30))]; K = [Key(x) for x in a]; c = list(K); i = R.randrange(len(a)); g = X.select(K, i, R)
        if len(K) != len(c) or any(x is not y for x, y in zip(K, c)): return 'select changed its input'
        if not isinstance(g, Key) or g.k != sorted(a)[i]: return f'select({a}, {i}): expected {sorted(a)[i]}, got {g}'
    n = 4000
    for name, make in (('random', lambda: R.sample(range(n), n)), ('sorted', lambda: list(range(n))), ('falling', lambda: list(range(n, 0, -1))), ('equal', lambda: [7] * n)):
        t = 0
        for _ in range(25):
            K = [Key(x) for x in make()]; Key.used = 0; X.select(K, n // 2, R); t += Key.used
        if t / 25 > 8 * n: return f'on {name} items, select used {t / 25 / n:.1f} n comparisons on average, and 8 n are allowed'
    return True

@check(1, 'checking a product without multiplying')
def _():
    def mul(A, B): return [[sum(a * b for a, b in zip(r, c)) for c in zip(*B)] for r in A]
    for k in range(200):
        n = R.randint(1, 7); A, B = ([[R.randint(-5, 5) for _ in range(n)] for _ in range(n)] for _ in 'ab'); C = mul(A, B)
        if X.probably_product(A, B, C, 3, R) is not True: return 'a true product was refused'
    miss = 0
    for k in range(600):
        n = R.randint(2, 6); A, B = ([[R.randint(-5, 5) for _ in range(n)] for _ in range(n)] for _ in 'ab'); C = mul(A, B); i, j = R.randrange(n), R.randrange(n); C[i][j] += R.choice([-3, 1, 2])
        if k % 2: C[i][(j + 1) % n] -= C[i][j] - mul(A, B)[i][j]
        miss += X.probably_product(A, B, C, 1, R) is True
        if X.probably_product(A, B, C, 40, R) is not False: return 'a false product passed 40 rounds. Does each round draw new numbers?'
    if miss > 370: return f'one round missed {miss} of 600 false products. At most about half may pass'
    if miss == 0: return 'one round never missed anything. Are you computing the whole product?'
    n = 300; A = [[R.randint(0, 9) for _ in range(n)] for _ in range(n)]; I = [[int(i == j) for j in range(n)] for i in range(n)]
    r, slow = timed(lambda: X.probably_product(A, I, A, 10, R), 4, '10 rounds for n = 300'); return slow or r is True or 'A x 1 = A was refused'

# ================================================================ part 2
@check(2, 'skip list: against a plain list')
def _():
    import bisect
    for k in range(60):
        s = X.SkipList(random.Random(R.random())); ref = []; top = R.choice([5, 40, 400])
        for step in range(300):
            x = R.randint(0, top); op = R.randrange(5); at = bisect.bisect_left(ref, x); there = at < len(ref) and ref[at] == x
            if op < 2:
                want = not there; got = s.insert(Key(x))
                if want: ref.insert(at, x)
            elif op == 2:
                want = there; got = s.delete(Key(x))
                if want: del ref[at]
            elif op == 3: want = there; got = Key(x) in s
            else:
                j = bisect.bisect_right(ref, x); want = ref[j] if j < len(ref) else None; got = s.after(Key(x)); got = got.k if isinstance(got, Key) else got
            if got != want or (op != 4 and type(got) is not bool): return f"after {step} operations, {['insert', 'insert', 'delete', 'in', 'after'][op]} {x} gave {got}, expected {want}"
            if step % 20 == 0 and ([y.k for y in s] != ref or len(s) != len(ref)): return f'the list holds {[y.k for y in s][:20]}, expected {ref[:20]}'
    return True

@check(2, 'skip list: logarithmic, whatever the order')
def _():
    n = 4000
    for name, order in (('growing', range(n)), ('falling', range(n, 0, -1)), ('random', R.sample(range(n), n))):
        s = X.SkipList(random.Random(R.random())); order = list(order); Key.used = 0
        for x in order: s.insert(Key(x))
        a = Key.used / n; Key.used = 0
        for x in R.sample(order, 1000): Key(x) in s
        b = Key.used / 1000; Key.used = 0
        for x in R.sample(order, 1000): s.delete(Key(x))
        c = Key.used / 1000
        if max(a, b, c) > 75: return f'{n} keys in {name} order: {a:.0f}, {b:.0f} and {c:.0f} comparisons for each insert, search and delete. About 2 lg n = 24 are expected, and 75 allowed'
    return True

@check(2, 'a table without collisions')
def _():
    H = X.Hash; calls = [0]; old = H.__call__
    def counted(self, k): calls[0] += 1; return old(self, k)
    def slots(t):
        if isinstance(t, H): return t.slots
        return sum(map(slots, t)) if isinstance(t, (list, tuple)) else 0
    H.__call__ = counted
    try:
        for k in range(120):
            n = R.choice([0, 1, 2, 3, 10, 100, 1000]) if k < 118 else 20000; step = R.choice([1, 1 << 20, 4096]); K = R.sample(range(4 * n + 4), n) if k % 2 else list(range(n)); P = [(x * step, ('v', x)) for x in K]; calls[0] = 0
            T, slow = timed(lambda: X.PerfectTable(P, R), 5, f'building for {n} keys')
            if slow: return slow
            if n >= 1000 and calls[0] > 60 * n: return f'building for {n} keys called hash functions {calls[0] / n:.0f} times for each key'
            if n and slots(T.tables) == 0: return 'no Hash object was found in self.tables'
            if slots(T.tables) > 6 * n + 10: return f'{n} keys use {slots(T.tables)} slots, and {6 * n + 10} are allowed'
            for x, v in P[:300]:
                calls[0] = 0; g = T.get(x)
                if g != v: return f'get({x}) gave {g}, expected {v}'
                if not 1 <= calls[0] <= 2: return f'get called {calls[0]} hash functions'
            S = set(K)
            for _ in range(50):
                x = R.randrange(4 * n + 9); calls[0] = 0; g = T.get(x * step, 'none')
                if x not in S and g != 'none': return f'get of a key that isn’t there gave {g}'
                if calls[0] > 2: return f'get called {calls[0]} hash functions'
        # an unlucky start: with the first two numbers drawn, every key falls into the same slot
        class Unlucky(random.Random):
            n = 0
            def randrange(self, *a): self.n += 1; return super().randrange(*a) if self.n > 2 else 0 if self.n == 2 else 300 * 5040
        T, slow = timed(lambda: X.PerfectTable([(x, x) for x in range(300)], Unlucky(R.random())), 5, 'building after an unlucky start')
        if slow or slots(T.tables) > 1810: return slow or f'after an unlucky first function, 300 keys use {slots(T.tables)} slots, and 1810 are allowed. Draw again if the chains are too uneven'
        if any(T.get(x) != x for x in range(300)): return 'after an unlucky first function, a key was lost'
    finally: H.__call__ = old
    return True

# ================================================================ part 3
def net(n, m, c): return [(R.randrange(n), R.randrange(n), R.randint(0, c)) for _ in range(m)]
def flow_ok(n, E, s, t, r):
    try: v, f = r; f = list(f)
    except Exception: return 'max_flow should return (value, list)'
    if len(f) != len(E): return f'{len(E)} edges, and {len(f)} numbers in the flow'
    ex = [0] * n
    for (a, b, c), x in zip(E, f):
        if not 0 <= x <= c: return f'edge {(a, b, c)} carries {x}'
        ex[a] -= x; ex[b] += x
    for u in range(n):
        if u not in (s, t) and ex[u]: return f'vertex {u} keeps {ex[u]} of the flow'
    if ex[t] != v: return f'the value is said to be {v}, and {ex[t]} arrives'
    # nothing more fits: no way through what is left. By the theorem this proves that the flow is as large as possible
    adj = [[] for _ in range(n)]
    for (a, b, c), x in zip(E, f):
        if x < c: adj[a].append(b)
        if x > 0: adj[b].append(a)
    S = {s}; q = [s]
    for u in q:
        for w in adj[u]:
            if w not in S: S.add(w); q.append(w)
    if t in S: return f'a flow of {v} isn’t the largest: there is still a way to enlarge it'
def cap(E, S): return sum(c for a, b, c in E if a in S and b not in S)

@check(3, 'largest flow, on random networks')
def _():
    for k in range(400):
        n = R.randint(2, 9); E = net(n, R.randint(0, 25), R.choice([1, 4, 50])); s, t = R.sample(range(n), 2); e = flow_ok(n, E, s, t, X.max_flow(n, E, s, t))
        if e: return f'n = {n}, from {s} to {t}, {E}: {e}'
    return True

@check(3, 'flow: huge capacities, long chains, many edges')
def _():
    B = 10 ** 9; E = [(0, 1, B), (0, 2, B), (1, 2, 1), (1, 3, B), (2, 3, B)]; 
    for F in itertools.permutations(E):
        r, slow = timed(lambda: X.max_flow(4, F, 0, 3), 1, 'a network with four vertices and capacities of a billion'); e = slow or flow_ok(4, F, 0, 3, r)
        if e: return e
    E = [(i, i + 1, 5) for i in range(5000)]; r, slow = timed(lambda: X.max_flow(5001, E, 0, 5000), 2, 'a chain of 5,000 edges'); e = slow or flow_ok(5001, E, 0, 5000, r)
    if e: return e
    n = 120; E = net(n, 3000, 10 ** 6); r, slow = timed(lambda: X.max_flow(n, E, 0, n - 1), 10, '3,000 edges'); return slow or flow_ok(n, E, 0, n - 1, r) or True

@check(3, 'smallest cut')
def _():
    for k in range(300):
        n = R.randint(2, 8); E = net(n, R.randint(0, 20), R.choice([1, 4, 50])); s, t = R.sample(range(n), 2); S = X.min_cut(n, E, s, t); O = [u for u in range(n) if u not in (s, t)]
        if not isinstance(S, set) or s not in S or t in S or not S <= set(range(n)): return f'min_cut should return a set with {s} and without {t}, got {S}'
        best = min(cap(E, {s, *T}) for m in range(len(O) + 1) for T in itertools.combinations(O, m))
        if cap(E, S) != best: return f'n = {n}, from {s} to {t}, {E}: a cut of {best} exists, got {cap(E, S)}'
    return True

@check(3, 'people and jobs: matching, and the cover that proves it')
def _():
    for k in range(301):
        a, b = (R.randint(0, 8), R.randint(0, 8)) if k < 300 else (150, 150); P = [(i, j) for i in range(a) for j in range(b) if R.random() < (R.choice([.1, .3, .6]) if k < 300 else .02)]; R.shuffle(P)
        (M, C), slow = timed(lambda: (X.matching(a, b, list(P)), X.smallest_cover(a, b, list(P))), 10, f'{len(P)} pairs')
        if slow: return slow
        M = [tuple(p) for p in M]
        if not set(M) <= set(P) or len({i for i, _ in M}) != len(M) or len({j for _, j in M}) != len(M): return f'{str(P)[:120]}: {str(M)[:80]} isn’t a matching'
        L, Q = C
        if any(i not in L and j not in Q for i, j in P): return f'{str(P)[:120]}: the cover {C} misses a pair'
        if len(M) != len(L) + len(Q): return f'{str(P)[:120]}: a matching of {len(M)} and a cover of {len(L) + len(Q)}. The best ones are equally large'
    return True

def brute(w, g, t, top):
    O = [i for i in range(len(w)) if i != t]; G = [(i, j, g[i][j]) for i in O for j in O if i < j and g[i][j]]
    if any(w[i] > top for i in O): return False
    seen = set()
    def go(k, room):
        if k == len(G): return True
        if (k, room) in seen: return False
        seen.add((k, room)); i, j, c = G[k]; r = list(room)
        for x in range(c + 1):
            if x <= room[i] and c - x <= room[j]:
                r[i] = room[i] - x; r[j] = room[j] - c + x
                if go(k + 1, tuple(r)): return True
        return False
    return go(0, tuple(top - x for x in w))

@check(3, 'who can still win the league, with a proof')
def _():
    W = [75, 71, 69, 63, 48]; G = [[0, 5, 7, 4, 3], [5, 0, 2, 4, 4], [7, 2, 0, 4, 0], [4, 4, 4, 0, 0], [3, 4, 0, 0, 0]]
    def judge(w, g, t, can):
        top = w[t] + sum(g[t]); r = X.eliminated(w, g, t)
        if r is None: return None if can else f'wins {w}, games {g}: team {t} can’t finish first any more'
        r = set(r)
        if not r or t in r or not r <= set(range(len(w))): return f'{r} isn’t a set of other teams'
        if can: return f'wins {w}, games {g}: team {t} can still finish first'
        if sum(w[i] for i in r) + sum(g[i][j] for i in r for j in r if i < j) <= len(r) * top: return f'wins {w}, games {g}: the teams {r} don’t prove anything about team {t}'
    top5 = [(46, False), (49, False), (50, True)]
    for w5, can in top5:
        w = W[:4] + [w5]; g = [r[:] for r in G]; g[4] = [21 if j == 0 else 7 if j == 1 else 0 for j in range(5)]
        for i in range(4): g[i][4] = g[4][i]
        top = w5 + 28; can = brute(w, g, 4, top); e = judge(w, g, 4, can)
        if e: return e
    seen = [0, 0]
    for k in range(400):
        n = R.randint(2, 5); w = [R.randint(0, 6) for _ in range(n)]; g = [[0] * n for _ in range(n)]
        for i in range(n):
            for j in range(i): g[i][j] = g[j][i] = R.choice([0, 0, 1, 2, 3])
        t = R.randrange(n); can = brute(w, g, t, w[t] + sum(g[t])); seen[can] += 1; e = judge(w, g, t, can)
        if e: return e
    return True

# ================================================================ part 4
def touches(E, C): return all(u in C or v in C for u, v in E)
def smallest(E):
    V = sorted({x for e in E for x in e}); return next(m for m in range(len(V) + 1) if any(touches(E, set(T)) for T in itertools.combinations(V, m)))
def graph(n, m): return [tuple(R.sample(range(n), 2)) for _ in range(m)]

@check(4, 'a cover at most twice too large')
def _():
    for k in range(200):
        E = graph(R.randint(2, 9), R.randint(0, 14)); C = X.cover_twice(E)
        if not isinstance(C, set) or not touches(E, C): return f'{E}: {C} isn’t a cover'
        if len(C) > 2 * smallest(E): return f'{E}: {len(C)} vertices, and {smallest(E)} are enough'
    m = 300; E = [(('star', i), (i, j)) for i in range(m) for j in range(40)]; R.shuffle(E)
    for F in (E, [(v, u) for u, v in E]):
        C, slow = timed(lambda: X.cover_twice(F), 2, '12,000 edges')
        if slow: return slow
        if not touches(F, C) or len(C) > 2 * m: return f'300 stars with 40 edges each: {len(C)} vertices, and 600 are allowed'
    return True

@check(4, 'the exact cover, in a large graph with a small answer')
def _():
    for k in range(300):
        E = graph(R.randint(2, 9), R.randint(0, 14)); b = smallest(E); j = R.randint(max(0, b - 2), b + 2); C = X.cover_exact(E, j)
        if C is None:
            if b <= j: return f'{E}, k = {j}: a cover with {b} exists'
        elif not isinstance(C, set) or not touches(E, C) or len(C) > j: return f'{E}, k = {j}: got {C}'
    # 6 hubs with many neighbours, and a ring of 21 vertices whose smallest cover has 11
    E = [(h, 1000 * h + i) for h in range(1, 7) for i in range(700)] + [(100000 + i, 100000 + (i + 1) % 21) for i in range(21)]; R.shuffle(E)
    for j, want in ((17, True), (16, False)):
        C, slow = timed(lambda: X.cover_exact(E, j), 8, f'4,221 edges with k = {j}')
        if slow: return slow
        if (C is not None) != want or want and (not touches(E, C) or len(C) > j): return f'4,221 edges, k = {j}: ' + ('a cover exists' if want else 'there is none')
    E = graph(3000, 20000); C, slow = timed(lambda: X.cover_exact(E, 30), 3, '20,000 edges and k = 30, where too many edges remain'); return slow or C is None or 'no cover with 30 vertices exists here'

@check(4, 'a round trip at most twice too long')
def _():
    def towns(n):
        if R.random() < .5: P = [(R.random(), R.random()) for _ in range(n)]; return [[math.dist(a, b) for b in P] for a in P]
        D = [[0 if i == j else R.randint(1, 30) for j in range(n)] for i in range(n)]
        for i in range(n):
            for j in range(i): D[i][j] = D[j][i]
        for k in range(n):
            for i in range(n):
                for j in range(n): D[i][j] = min(D[i][j], D[i][k] + D[k][j])
        return D
    def length(D, T): return sum(D[a][b] for a, b in zip(T, T[1:] + T[:1]))
    for k in range(150):
        n = R.randint(1, 7); D = towns(n); T = X.tour(D)
        if sorted(T) != list(range(n)): return f'{T} doesn’t contain each of {n} towns once'
        best = min(length(D, [0, *p]) for p in itertools.permutations(range(1, n)))
        if length(D, T) > 2 * best + 1e-9: return f'{D}: a tour of {best} exists, got {length(D, T)}'
    n = 500; D = towns(2) and [[abs(i - j) if (i - j) else 0 for j in range(n)] for i in range(n)]; p = R.sample(range(n), n); D = [[D[a][b] for b in p] for a in p]; T, slow = timed(lambda: X.tour(D), 5, '500 towns')
    return slow or (sorted(T) == list(range(n)) and length(D, T) <= 2 * 2 * (n - 1)) or f'500 towns on a line: {length(D, T)}, and the best is {2 * (n - 1)}'

@check(4, 'splitting nearly evenly, as nearly as you like')
def _():
    def best(w): return min(max(sum(w[i] for i in T), sum(w) - sum(w[i] for i in T)) for m in range(len(w) // 2 + 1) for T in itertools.combinations(range(len(w)), m))
    hard = [[3, 3, 2, 2, 2], [6, 6, 4, 4, 4], [5, 5, 4, 4, 3, 3], [7], [1, 1, 1]]
    for k in range(250):
        w = hard[k] if k < len(hard) else [R.randint(1, R.choice([5, 60])) for _ in range(R.randint(1, 10))]; b = best(w)
        for eps in (.5, .3, .1, .05):
            A = X.split(list(w), eps)
            if not isinstance(A, set) or not A <= set(range(len(w))): return f'split should return a set of places, got {A}'
            x = sum(w[i] for i in A); x = max(x, sum(w) - x)
            if x > (1 + eps) * b + 1e-9: return f'{w}, eps = {eps}: the heavier group weighs {x}, and {b} is possible'
    w = [R.randint(1, 10 ** 9) for _ in range(20000)]; A, slow = timed(lambda: X.split(w, .1), 3, '20,000 weights with eps = 0.1'); x = sum(w[i] for i in A) if not slow else 0
    return slow or max(x, sum(w) - x) <= 1.1 * sum(w) / 2 or 'the groups are too uneven'

@check(4, 'a reduction from subset sum to partition')
def _():
    def sums(a):
        S = {0}
        for x in a: S |= {y + x for y in S}
        return S
    seen = [0, 0]
    for k in range(600):
        a = [R.choice([0, 1, 2, 3, 6, 10, 25]) * R.choice([1, 1, 7]) for _ in range(R.randint(0, 6))]; t = R.randint(0, sum(a)); b = list(X.subset_sum_to_partition(list(a), t))
        if any(type(x) is not int or x < 0 for x in b): return f'{a}, target {t}: {b} contains something that isn’t a whole number >= 0'
        if len(b) > len(a) + 5: return 'the new list is much longer than the old one'
        want = t in sums(a); got = sum(b) % 2 == 0 and sum(b) // 2 in sums(b); seen[want] += 1
        if want != got: return f'numbers {a}, target {t}: the answer is {want}, and for the split of {b} it is {got}'
    a = [R.randint(1, 9) for _ in range(100000)]; r, slow = timed(lambda: X.subset_sum_to_partition(a, sum(a) // 3), 1, '100,000 numbers'); return slow or True

bad = sum(not ok for _, ok in results)
for p in (1, 2, 3, 4):
    r = [ok for q, ok in results if q == p]
    if r: print(f'part {p}: {sum(r)} of {len(r)}')
print('All checks pass.' if results and not bad else f'{bad} to go.')
sys.exit(1 if bad else 0)
