# Checker for graphlab. Put it next to graphlab.py and run:
#   python3 check_graphlab.py 1          (or 2, 3, 4, or all)
#   python3 check_graphlab.py all --seed 12345   (repeat a run exactly)
# Needs Python 3.8 or later. Read it after you pass, not before. Answers are compared with brute force and with
# algorithms other than the ones you write; the gate is ten passing runs in a row with new seeds.
import importlib.util, itertools, os, random, signal, sys, time
from collections import deque

path = os.environ.get('GL_PATH', 'graphlab.py')
spec = importlib.util.spec_from_file_location('graphlab', os.path.abspath(path)); X = importlib.util.module_from_spec(spec); spec.loader.exec_module(X)
args = sys.argv[1:]; part = next((a for a in args if a in ('1', '2', '3', '4', 'all')), 'all')
SEED = int(args[args.index('--seed') + 1]) if '--seed' in args else int(time.time() * 1000) % 2147483647
print(f'seed {SEED}')
R = random.Random(SEED); INF = float('inf')
results = []
class Slow(Exception): pass
def _alarm(*_): raise Slow('took more than 20 seconds: check the running time')
def check(p, name, fn):
    ok, why = False, ''
    if hasattr(signal, 'SIGALRM'): signal.signal(signal.SIGALRM, _alarm); signal.alarm(20)
    try:
        r = fn(); ok = r is True; why = r if isinstance(r, str) else ''
    except Exception as e:
        why = f'{type(e).__name__}: {e}'
    finally:
        if hasattr(signal, 'SIGALRM'): signal.alarm(0)
    results.append((p, ok)); print(f"{'pass' if ok else 'FAIL'}  [{p}] {name}" + (f'  -- {why[:220]}' if not ok and why else ''))
def want(p): return part in ('all', str(p))

def rand_graph(n, m, dag=False):
    order = list(range(n)); R.shuffle(order); pos = {v: i for i, v in enumerate(order)}
    adj = {v: [] for v in range(n)}; seen = set()
    for _ in range(m):
        u, v = R.randrange(n), R.randrange(n)
        if dag:
            if u == v: continue
            if pos[u] > pos[v]: u, v = v, u
        if (u, v) in seen: continue
        seen.add((u, v)); adj[u].append(v)
    return adj
def closure(adj, srcs):
    seen = set(srcs); q = list(srcs)
    while q:
        u = q.pop()
        for v in adj[u]:
            if v not in seen: seen.add(v); q.append(v)
    return seen

# ---------------------------------------------------------------- part 1
if want(1):
    def t_bfs():
        for _ in range(60):
            n = R.randint(1, 60); adj = rand_graph(n, R.randint(0, 3 * n)); s = R.randrange(n)
            dist, parent = X.bfs(adj, s)
            reach = closure(adj, [s])
            if set(dist) != reach or set(parent) != reach: return f'bfs must give a distance and a parent for exactly the {len(reach)} vertices reachable from s'
            if dist[s] != 0 or parent[s] is not None: return 'dist[s] = 0 and parent[s] = None'
            for u in reach:
                for v in adj[u]:
                    if dist[v] > dist[u] + 1: return f'edge {u}->{v} gives a shorter path to {v} than dist says'
                if u != s and (dist[parent[u]] != dist[u] - 1 or u not in adj[parent[u]]): return f'parent[{u}] = {parent[u]} is not one edge back on a shortest path'
        n = 200000; adj = {v: [v + 1] if v + 1 < n else [] for v in range(n)}
        d, _ = X.bfs(adj, 0)
        if d[n - 1] != n - 1: return 'bfs on a long path is wrong'
        return True
    check(1, 'BFS: distances and a shortest-path tree, checked edge by edge; linear on 200,000 vertices', t_bfs)

    def t_topo():
        for _ in range(80):
            n = R.randint(1, 40); adj = rand_graph(n, R.randint(0, 3 * n), dag=True)
            cyclic = R.random() < 0.5 and n > 1
            if cyclic:
                path = [v for v in range(n) if v in closure(adj, [0])]
                u = R.choice(path)
                if u == 0 and R.random() < 0.5: adj[0].append(0)
                else: adj[u].append(0)
                if 0 not in closure(adj, list(adj[u])) and u not in closure(adj, [0]): adj[u].append(0)
            kind, seq = X.topological_order(adj)
            truly_cyclic = any(v in closure(adj, [w for w in adj[v]]) for v in adj)
            if truly_cyclic:
                if kind != 'cycle': return 'the graph has a cycle, but topological_order returned an order'
                if not seq or any(seq[(i + 1) % len(seq)] not in adj[seq[i]] for i in range(len(seq))): return f'{seq} is not a directed cycle of the graph'
            else:
                if kind != 'order': return 'the graph is acyclic, but topological_order reported a cycle'
                if sorted(seq) != list(range(n)): return 'the order must list every vertex once'
                pos = {v: i for i, v in enumerate(seq)}
                for u in adj:
                    for v in adj[u]:
                        if pos[u] > pos[v]: return f'edge {u}->{v} goes backwards in your order'
        n = 100000; adj = {v: [v + 1] if v + 1 < n else [] for v in range(n)}
        kind, seq = X.topological_order(adj)
        if kind != 'order' or seq[0] != 0 or seq[-1] != n - 1: return 'topological order of a 100,000-vertex path is wrong (recursion limit?)'
        adj[n - 1] = [0]
        kind, seq = X.topological_order(adj)
        if kind != 'cycle' or len(seq) != n: return 'the 100,000-vertex cycle was not found'
        return True
    check(1, 'full DFS: a topological order of a DAG, or a directed cycle as proof that there is none', t_topo)

    def t_dependents():
        for _ in range(60):
            n = R.randint(1, 80); adj = rand_graph(n, R.randint(0, 3 * n), dag=R.random() < 0.7)
            ch = R.sample(range(n), R.randint(1, min(4, n)))
            if set(X.dependents(adj, ch)) != closure(adj, ch): return f'dependents of {ch} are wrong'
        n = 200000; adj = {v: [v + 1, v + 2] if v + 2 < n else [] for v in range(n)}
        if len(X.dependents(adj, [0])) != n: return 'dependents on a 200,000-vertex graph is wrong or too slow'
        return True
    check(1, 'invalidation: everything downstream of the changed artifacts, in linear time', t_dependents)

# ---------------------------------------------------------------- part 2
def rand_wgraph(n, m, lo, hi, dag=False):
    adj = rand_graph(n, m, dag)
    return {u: [(v, R.randint(lo, hi)) for v in adj[u]] for u in adj}
def oracle(wadj, s):
    # Floyd-Warshall for all pairs, then: a vertex is -inf if some vertex x with dist[x][x] < 0 lies between s and it.
    V = list(wadj); D = {u: {v: INF for v in V} for u in V}
    for u in V:
        D[u][u] = 0
        for v, w in wadj[u]: D[u][v] = min(D[u][v], w)
    for k in V:
        Dk = D[k]
        for i in V:
            dik = D[i][k]
            if dik == INF: continue
            Di = D[i]
            for j in V:
                if dik + Dk[j] < Di[j]: Di[j] = dik + Dk[j]
    out = {}
    for v in V:
        if D[s][v] == INF: out[v] = INF
        elif any(D[x][x] < 0 and D[s][x] < INF and D[x][v] < INF for x in V): out[v] = -INF
        else: out[v] = D[s][v]
    return out
if want(2):
    def t_dag():
        for _ in range(60):
            n = R.randint(1, 25); g = rand_wgraph(n, R.randint(0, 3 * n), -20, 20, dag=True); s = R.randrange(n)
            got = X.dag_relaxation(g, s); exp = oracle(g, s)
            if got != exp: return f'dag_relaxation from {s}: {got} vs the true distances {exp}'
        n = 100000; g = {v: ([(v + 1, -1)] + ([(v + 2, -3)] if v + 2 < n else [])) if v + 1 < n else [] for v in range(n)}
        d = X.dag_relaxation(g, 0)
        if d[n - 1] != -(3 * ((n - 1) // 2) + (n - 1) % 2): return 'dag_relaxation on a 100,000-vertex DAG is wrong'
        return True
    check(2, 'DAG relaxation: any weights, against Floyd–Warshall; linear time on 100,000 vertices', t_dag)

    def t_bf():
        for _ in range(80):
            n = R.randint(1, 18); g = rand_wgraph(n, R.randint(0, 3 * n), -6, 15); s = R.randrange(n)
            got = X.bellman_ford(g, s); exp = oracle(g, s)
            if got != exp:
                bad = [v for v in g if got.get(v) != exp[v]][:3]
                return f'bellman_ford from {s}: vertices {bad} should be {[exp[v] for v in bad]}, got {[got.get(v) for v in bad]} (−inf where a negative cycle can be reached on the way)'
        return True
    check(2, 'Bellman–Ford: −inf exactly where a negative-weight cycle lies on the way; checked against Floyd–Warshall', t_bf)

    def t_dijkstra():
        for _ in range(60):
            n = R.randint(1, 30); g = rand_wgraph(n, R.randint(0, 4 * n), 0, 20); s = R.randrange(n)
            if X.dijkstra(g, s) != oracle(g, s): return f'dijkstra from {s} is wrong'
        g = {0: [(1, 2)], 1: [(2, -1)], 2: []}
        try: X.dijkstra(g, 0); return 'dijkstra must raise ValueError on a negative weight'
        except ValueError: pass
        n = 60000; g = {v: [] for v in range(n)}
        for _ in range(240000): g[R.randrange(n)].append((R.randrange(n), R.randint(0, 1000)))
        t0 = time.time(); X.dijkstra(g, 0)
        if time.time() - t0 > 8: return 'dijkstra took more than 8 seconds on 60,000 vertices and 240,000 edges: use a heap'
        return True
    check(2, 'Dijkstra: correct for nonnegative weights, refuses negative ones, fast with a heap', t_dijkstra)

# ---------------------------------------------------------------- part 3
if want(3):
    def t_uf():
        uf = X.UnionFind(); comp = {}
        for i in range(300): uf.make_set(i); comp[i] = {i}
        for _ in range(3000):
            a, b = R.randrange(300), R.randrange(300)
            if R.random() < 0.5:
                was = comp[a] is not comp[b]
                if bool(uf.union(a, b)) != was: return 'union must return False exactly when the two were already one set'
                if was:
                    m = comp[a] | comp[b]
                    for x in m: comp[x] = m
            elif (uf.find(a) == uf.find(b)) != (comp[a] is comp[b]): return 'find disagrees with the true sets'
        n = 1 << 16; uf = X.UnionFind()
        for i in range(n): uf.make_set(i)
        size = 1
        while size < n:
            for i in range(0, n, 2 * size): uf.union(i + size, i)
            size *= 2
        uf.steps = 0
        for _ in range(4):
            for i in range(n): uf.find(i)
        if uf.steps > 8 * n: return f'{4 * n} finds after building one set of {n} followed {uf.steps} parent pointers; union by rank and path compression keep this near-constant'
        uf2 = X.UnionFind()
        for i in range(n): uf2.make_set(i)
        for i in range(1, n): uf2.union(i, i - 1)
        uf2.steps = 0
        for i in range(0, n, 97): uf2.find(i)
        if uf2.steps > 40 * (n // 97 + 1): return f'after linking a chain, single finds averaged {uf2.steps / (n // 97 + 1):.0f} steps: union by rank keeps trees O(log n) deep'
        if uf.steps == 0 and uf2.steps == 0: return 'count the parent pointers you follow in self.steps'
        return True
    check(3, 'union-find: correct against the true sets, and near-constant amortized steps with rank and path compression', t_uf)

    def t_kruskal():
        for _ in range(60):
            n = R.randint(1, 9); E = []
            for _ in range(R.randint(0, 14)):
                u, v = R.randrange(n), R.randrange(n)
                if u != v: E.append((R.randint(1, 9), u, v))
            T = X.kruskal(list(range(n)), E)
            if not all(e in E for e in T): return 'kruskal returned an edge that is not in the graph'
            # spanning forest: as many edges as n minus components, and acyclic
            comps = {v: {v} for v in range(n)}
            for w, u, v in E:
                if comps[u] is not comps[v]:
                    m = comps[u] | comps[v]
                    for x in m: comps[x] = m
            k = len({id(c) for c in comps.values()})
            if len(T) != n - k: return f'a spanning forest of this graph has {n - k} edges, got {len(T)}'
            best = None
            for sub in itertools.combinations(E, n - k):
                par = list(range(n))
                def f(x):
                    while par[x] != x: x = par[x]
                    return x
                okk = True
                for w, u, v in sub:
                    a, b = f(u), f(v)
                    if a == b: okk = False; break
                    par[a] = b
                if okk:
                    wt = sum(e[0] for e in sub); best = wt if best is None else min(best, wt)
            if best is not None and sum(e[0] for e in T) != best: return f'kruskal’s forest weighs {sum(e[0] for e in T)}; the lightest spanning forest weighs {best} (checked by trying every subset)'
        n = 3000; E = [(R.randint(1, 10 ** 6), R.randrange(n), R.randrange(n)) for _ in range(30000)]
        E = [e for e in E if e[1] != e[2]]
        T = X.kruskal(list(range(n)), E)
        adj = {v: [] for v in range(n)}
        for w, u, v in T: adj[u].append((v, w)); adj[v].append((u, w))
        # cycle property: every non-tree edge is at least as heavy as the heaviest tree edge on the path it closes
        root_par = {}
        for s in range(n):
            if s in root_par: continue
            root_par[s] = (None, 0, 0); st = [s]
            while st:
                u = st.pop()
                for v, w in adj[u]:
                    if v not in root_par: root_par[v] = (u, w, root_par[u][2] + 1); st.append(v)
        def maxpath(u, v):
            m = 0
            while u != v:
                if root_par[u][2] < root_par[v][2]: u, v = v, u
                p, w, _ = root_par[u]
                if p is None: return None
                m = max(m, w); u = p
            return m
        for w, u, v in R.sample(E, 3000):
            mp = maxpath(u, v)
            if mp is not None and mp > w: return f'edge ({u}, {v}) of weight {w} closes a cycle whose heaviest tree edge weighs {mp}: the tree is not minimal'
        return True
    check(3, 'Kruskal: the lightest spanning forest (brute force on small graphs, the cycle property on large ones)', t_kruskal)

# ---------------------------------------------------------------- part 4
def is_subseq(s, t):
    it = iter(t); return all(c in it for c in s)
if want(4):
    def t_lcs():
        if len(X.lcs('hieroglyphology', 'michaelangelo')) != 5: return 'the lecture’s example: LCS of hieroglyphology and michaelangelo has length 5'
        for _ in range(80):
            a = ''.join(R.choice('abc') for _ in range(R.randint(0, 10))); b = ''.join(R.choice('abcd') for _ in range(R.randint(0, 10)))
            s = X.lcs(a, b)
            if not (is_subseq(s, a) and is_subseq(s, b)): return f'lcs({a!r}, {b!r}) = {s!r} is not a subsequence of both'
            best = max(len(''.join(c)) for k in range(len(a) + 1) for c in itertools.combinations(a, k) if is_subseq(''.join(c), b)) if a else 0
            if len(s) != best: return f'lcs({a!r}, {b!r}) has length {best}, got {len(s)}'
        a = ''.join(R.choice('ACGT') for _ in range(1200)); b = ''.join(R.choice('ACGT') for _ in range(1200))
        s = X.lcs(a, b)
        if not (is_subseq(s, a) and is_subseq(s, b)) or len(s) < 700: return 'lcs on two 1,200-letter strings is wrong'
        return True
    check(4, 'LCS: a common subsequence of the greatest length (brute force), and quadratic time on 1,200 letters', t_lcs)

    def t_lis():
        if len(X.lis(list('carbohydrate'))) != 5: return 'the lecture’s example: carbohydrate has an increasing subsequence of length 5 (abort)'
        for _ in range(80):
            A = [R.randint(0, 9) for _ in range(R.randint(0, 13))]
            s = X.lis(A)
            if not is_subseq(s, A) or any(s[i] >= s[i + 1] for i in range(len(s) - 1)): return f'lis({A}) = {s} is not a strictly increasing subsequence'
            best = max((k for k in range(len(A) + 1) for c in itertools.combinations(A, k) if all(c[i] < c[i + 1] for i in range(k - 1))), default=0)
            if len(s) != best: return f'lis({A}) has length {best}, got {len(s)}'
        return True
    check(4, 'LIS: a strictly increasing subsequence of the greatest length, against brute force', t_lis)

    def t_bowl_coins():
        def brute_bowl(v):
            best = 0; n = len(v)
            for plan in itertools.product((0, 1, 2), repeat=n):
                i, tot, ok = 0, 0, True
                while i < n:
                    if plan[i] == 0: i += 1
                    elif plan[i] == 1: tot += v[i]; i += 1
                    else:
                        if i + 1 >= n: ok = False; break
                        tot += v[i] * v[i + 1]; i += 2
                if ok: best = max(best, tot)
            return best
        if X.bowl([-1, 1, 1, 1, 9, 9, 3, -3, -5, 2, 2]) != brute_bowl([-1, 1, 1, 1, 9, 9, 3, -3, -5, 2, 2]): return 'the lecture’s bowling example is wrong'
        for _ in range(60):
            v = [R.randint(-5, 9) for _ in range(R.randint(0, 9))]
            if X.bowl(v) != brute_bowl(v): return f'bowl({v}) should be {brute_bowl(v)}'
        if X.bowl([R.randint(-9, 9) for _ in range(200000)]) is None: return 'bowl must handle 200,000 pins'
        for _ in range(60):
            coins = sorted(set(R.randint(1, 12) for _ in range(R.randint(1, 4)))); amt = R.randint(0, 60)
            dist = {0: 0}; q = deque([0])
            while q:
                a = q.popleft()
                for c in coins:
                    if a + c <= amt and a + c not in dist: dist[a + c] = dist[a] + 1; q.append(a + c)
            if X.min_coins(coins, amt) != dist.get(amt): return f'min_coins({coins}, {amt}) should be {dist.get(amt)}'
        if X.min_coins([1, 3, 4], 6) != 2: return 'greedy fails on coins 1, 3, 4 for 6: the answer is 2 (3 + 3)'
        return True
    check(4, 'bowling and coin change: maximum score and fewest coins, against brute force and BFS', t_bowl_coins)

for p in sorted(set(p for p, _ in results)):
    rs = [ok for q, ok in results if q == p]; print(f'part {p}: {sum(rs)} of {len(rs)}')
print('all checks pass' if all(ok for _, ok in results) else 'some checks fail')
