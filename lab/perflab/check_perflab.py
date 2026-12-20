# Checker for perflab. Put it next to perflab.py and run:
#   python3 check_perflab.py 1          (or 2, 3, 4, or all)
#   python3 check_perflab.py all --seed 12345   (repeat a run exactly)
# Needs Python 3.8 or later. Read it after you pass, not before. Answers are compared with exact arithmetic,
# brute force and models written differently from the ones you write. The gate is ten passing runs in a row with
# new seeds.
import importlib.util, itertools, math, os, random, signal, sys, time
from collections import OrderedDict
from fractions import Fraction

path = os.environ.get('PL_PATH', 'perflab.py')
spec = importlib.util.spec_from_file_location('perflab', os.path.abspath(path)); X = importlib.util.module_from_spec(spec); spec.loader.exec_module(X)
args = sys.argv[1:]; part = next((a for a in args if a in ('1', '2', '3', '4', 'all')), 'all')
SEED = int(args[args.index('--seed') + 1]) if '--seed' in args else int(time.time() * 1000) % 2147483647
print(f'seed {SEED}')
R = random.Random(SEED); MASK = (1 << 64) - 1
results = []
class Slow(Exception): pass
def _alarm(*_): raise Slow('took more than 60 seconds: check the running time')
def check(p, name, fn):
    ok, why = False, ''
    if hasattr(signal, 'SIGALRM'): signal.signal(signal.SIGALRM, _alarm); signal.alarm(60)
    try:
        r = fn(); ok = r is True; why = r if isinstance(r, str) else ''
    except Exception as e:
        why = f'{type(e).__name__}: {e}'
    finally:
        if hasattr(signal, 'SIGALRM'): signal.alarm(0)
    results.append((p, ok)); print(f"{'pass' if ok else 'FAIL'}  [{p}] {name}" + (f'  -- {why[:220]}' if not ok and why else ''))
def want(p): return part in ('all', str(p))
def close(a, b, rel=1e-9): return abs(a - b) <= rel * max(1.0, abs(b))

# ---------------------------------------------------------------- part 1
if want(1):
    def t_stats():
        a, b = [9, 8, 2, 10], [3, 2, 20, 2]
        g = X.geomean_ratio(a, b)
        if not close(g, (9 / 3 * 8 / 2 * 2 / 20 * 10 / 2) ** 0.25): return f'geomean_ratio on lecture 10\'s table gave {g}, expected about 1.565'
        for _ in range(200):
            n = R.randint(1, 30); a = [R.uniform(0.1, 100) for _ in range(n)]; b = [R.uniform(0.1, 100) for _ in range(n)]
            g, h = X.geomean_ratio(a, b), X.geomean_ratio(b, a)
            exp_ = math.exp(math.fsum(math.log(x) - math.log(y) for x, y in zip(a, b)) / n)
            if not close(g, exp_, 1e-9): return f'geomean_ratio gave {g}, expected {exp_}'
            if not close(g * h, 1.0, 1e-9): return 'geomean_ratio(b, a) must be 1 / geomean_ratio(a, b)'
        for _ in range(300):
            n = R.randint(1, 200); w = R.randint(0, n)
            exp_ = Fraction(sum(math.comb(n, k) for k in range(w, n + 1)), 2 ** n)
            got = X.sign_test_p(w, n)
            if not abs(float(got) - float(exp_)) <= 1e-12 * float(exp_) + 1e-300: return f'sign_test_p({w}, {n}) gave {got}, expected {float(exp_)}'
        big = X.sign_test_p(600, 1200); exp_big = Fraction(sum(math.comb(1200, k) for k in range(600, 1201)), 2 ** 1200)
        if not abs(big - float(exp_big)) <= 1e-12: return f'sign_test_p(600, 1200) gave {big}, expected {float(exp_big):.6f}: keep the sum in integers'
        tiny = X.sign_test_p(1000, 1000)
        if not (tiny > 0 and abs(tiny - 2.0 ** -1000) <= 1e-9 * 2.0 ** -1000): return f'sign_test_p(1000, 1000) gave {tiny}, expected 2^-1000: divide exact integers once at the end'
        return True
    check(1, 'geomean_ratio and sign_test_p: summaries that don\'t lie', t_stats)

    def exact_fit(rows):
        rows = [tuple(Fraction(x) for x in r) for r in rows]
        sII = sum(i * i for _, i, _ in rows); sCC = sum(c * c for _, _, c in rows); sIC = sum(i * c for _, i, c in rows)
        sTI = sum(t * i for t, i, _ in rows); sTC = sum(t * c for t, _, c in rows)
        det = sII * sCC - sIC * sIC; a = (sTI * sCC - sTC * sIC) / det; b = (sII * sTC - sIC * sTI) / det
        mean = sum(t for t, _, _ in rows) / len(rows)
        r2 = 1 - sum((t - a * i - b * c) ** 2 for t, i, c in rows) / sum((t - mean) ** 2 for t, _, _ in rows)
        return float(a), float(b), float(r2)
    def t_fit():
        rows = [(34864, 170889186565542, 36615004052), (2618, 7509707536406, 39322034007), (1480, 2274589361551, 68047140354), (430, 278479001783, 34049504541)]
        a, b, r2 = X.fit_two(rows)
        ea, eb, er = exact_fit(rows)
        if not (close(a, ea, 1e-6) and close(b, eb, 1e-6) and close(r2, er, 1e-6)): return f'on lecture 10\'s table fit_two gave a={a:.4g}, b={b:.4g}, r2={r2:.6f}; expected a={ea:.4g}, b={eb:.4g}, r2={er:.6f}'
        for _ in range(100):
            ta, tb = R.uniform(0.1, 2), R.uniform(5, 50); rows = []
            for _ in range(R.randint(3, 12)):
                i, c = R.randint(10**6, 10**9), R.randint(10**3, 10**7)
                rows.append((ta * i + tb * c + R.gauss(0, 1000), i, c))
            got = X.fit_two(rows); exp_ = exact_fit(rows)
            if not all(close(g, e, 1e-6) for g, e in zip(got, exp_)): return f'fit_two gave {got}, expected {exp_}'
        return True
    check(1, 'fit_two: least squares on lecture 10\'s instructions-and-misses table', t_fit)

# ---------------------------------------------------------------- part 2
if want(2):
    def words():
        base = [0, 1, 2, 3, MASK, MASK - 1, 1 << 63, (1 << 63) - 1, 0xAAAAAAAAAAAAAAAA, 0x5555555555555555, 0x0123456789ABCDEF]
        base += [1 << k for k in range(64)] + [(1 << k) + 1 for k in range(63)] + [(1 << k) - 1 for k in range(1, 65)]
        return base + [R.getrandbits(64) for _ in range(3000)] + [1 << R.randrange(64) for _ in range(200)] + [R.getrandbits(R.randint(1, 64)) for _ in range(500)]
    def t_bits():
        for x in words():
            low = 0 if x == 0 else 1 << ((x & -x).bit_length() - 1)
            if X.lowest_set(x) != low: return f'lowest_set({x:#x}) gave {X.lowest_set(x):#x}, expected {low:#x}'
            if X.popcount64(x) != bin(x).count('1'): return f'popcount64({x:#x}) gave {X.popcount64(x)}, expected {bin(x).count("1")}'
            if 1 <= x <= 1 << 63:
                p = 1 << (x - 1).bit_length()
                if X.round_up_pow2(x) != p: return f'round_up_pow2({x}) gave {X.round_up_pow2(x)}, expected {p}'
        for _ in range(3000):
            n = R.choice([R.randint(1, 50), R.getrandbits(62) + 1, (1 << 63) - 1]); x, y = R.randrange(n), R.randrange(n)
            if X.mod_add(x, y, n) != (x + y) % n: return f'mod_add({x}, {y}, {n}) gave {X.mod_add(x, y, n)}, expected {(x + y) % n}'
        for name in ('lowest_set', 'popcount64', 'round_up_pow2', 'mod_add'):
            code = getattr(X, name).__code__
            if {'bin', 'bit_count', 'bit_length', 'format'} & set(code.co_names): return f'{name} must use bit operations, not {sorted({"bin", "bit_count", "bit_length", "format"} & set(code.co_names))}'
        return True
    check(2, 'bit hacks: lowest set bit, round up, popcount, modular add', t_bits)

    def t_alloc():
        for trial in range(150):
            al = X.BinnedAllocator(); live = {}; maxlive = {}; maxbytes = 0
            for step in range(R.randint(20, 400)):
                if live and R.random() < 0.45:
                    addr = R.choice(list(live)); al.free(addr); del live[addr]
                else:
                    size = R.choice([R.randint(1, 16), R.randint(1, 200), R.randint(1, 5000)])
                    before = al.footprint(); s = 1 << (size - 1).bit_length()
                    reusable = sum(1 for a, z in live.items() if z == s) < maxlive.get(s, 0)
                    addr = al.malloc(size)
                    if al.block_size(addr) != s: return f'malloc({size}) must give a block of {s}, got {al.block_size(addr)}'
                    for a, z in live.items():
                        if a < addr + s and addr < a + z: return f'malloc({size}) returned {addr}, overlapping the live block at {a} of size {z}'
                    if addr < 0 or addr + s > al.footprint(): return 'a block must lie inside [0, footprint())'
                    if reusable and al.footprint() != before: return f'malloc({size}) grew the heap though a freed block of size {s} was waiting in its bin'
                    live[addr] = s
                    cnt = sum(1 for z in live.values() if z == s); maxlive[s] = max(maxlive.get(s, 0), cnt)
                maxbytes = max(maxbytes, sum(live.values()))
            bound = sum(k * v for k, v in maxlive.items())
            if al.footprint() > bound: return f'footprint {al.footprint()} is more than the sum over bins of (most blocks live at once) x (block size) = {bound}'
            if al.footprint() < maxbytes: return 'footprint is below the bytes once live at the same time'
        return True
    check(2, 'BinnedAllocator: no overlap, reuse, and lecture 11\'s footprint bound', t_alloc)

# ---------------------------------------------------------------- part 3
class RefLRU:
    def __init__(self, M, B): self.cap, self.B, self.misses, self.d = M // B, B, 0, OrderedDict()
    def access(self, a):
        l = a // self.B
        if l in self.d: self.d.move_to_end(l); return True
        self.misses += 1; self.d[l] = 1
        if len(self.d) > self.cap: self.d.popitem(last=False)
        return False
def run_mm(gen, n, M, B):
    c = RefLRU(M, B); seq = []
    def fma(i, j, k):
        seq.append((i, j, k)); c.access(i * n + k); c.access(n * n + k * n + j); c.access(2 * n * n + i * n + j)
    gen(fma); return c.misses, seq
def covers(seq, n): return len(seq) == n ** 3 and set(seq) == set(itertools.product(range(n), repeat=3))
if want(3):
    def t_lru():
        for _ in range(300):
            B = R.choice([1, 2, 4, 8]); M = B * R.randint(1, 16); c = X.LRUCache(M, B); hist = []; expm = 0
            span = R.choice([M * 2, M * 8, M // 2 + 1])
            for _ in range(R.randint(1, 300)):
                a = R.randrange(span); line = a // B
                # stack distance: distinct lines touched since the last use of this line
                if line in hist:
                    last = len(hist) - 1 - hist[::-1].index(line); hit = len(set(hist[last + 1:])) < M // B
                else: hit = False
                expm += not hit; hist.append(line); got = c.access(a)
                if got is not hit: return f'M={M}, B={B}: access({a}) gave {"hit" if got else "miss"}, expected {"hit" if hit else "miss"}'
            if c.misses != expm: return f'misses is {c.misses}, but {expm} accesses missed'
        return True
    check(3, 'LRUCache: hits and misses against stack distances', t_lru)

    def t_loops():
        n = R.choice([5, 6, 7])
        for order in map(''.join, itertools.permutations('ijk')):
            _, seq = run_mm(lambda f: X.mm_loops(n, order, f), n, 64, 4)
            exp_ = [tuple(dict(zip(order, t))[v] for v in 'ijk') for t in itertools.product(range(n), repeat=3)]
            if seq != exp_: return f'mm_loops(order={order!r}) must run loop {order[0]} outermost and {order[2]} innermost'
        for s in (2, 3, 4):
            _, seq = run_mm(lambda f: X.mm_tiled(n, s, f), n, 64, 4)
            exp_ = [(i, j, k) for i1 in range(0, n, s) for j1 in range(0, n, s) for k1 in range(0, n, s)
                    for i in range(i1, min(i1 + s, n)) for j in range(j1, min(j1 + s, n)) for k in range(k1, min(k1 + s, n))]
            if seq != exp_: return f'mm_tiled(n={n}, s={s}) must loop over tiles i1, j1, k1, then i, j, k inside each tile'
        q = {o: run_mm(lambda f: X.mm_loops(64, o, f), 64, 512, 8)[0] for o in ('ijk', 'ikj')}
        qt = run_mm(lambda f: X.mm_tiled(64, 16, f), 64, 512, 8)[0]
        if not (q['ikj'] * 4 <= q['ijk'] and qt * 20 <= q['ijk']): return f'expected ikj and tiling to cut misses sharply: ijk {q["ijk"]}, ikj {q["ikj"]}, tiled {qt}'
        return True
    check(3, 'mm_loops and mm_tiled: the right order of multiply-adds', t_loops)

    def t_rec():
        n = R.choice([4, 8])
        _, seq = run_mm(lambda f: X.mm_rec(n, f), n, 64, 4)
        if not covers(seq, n): return f'mm_rec({n}) must do each multiply-add C[i][j] += A[i][k]*B[k][j] exactly once'
        for M, B in ((512, 8), (2048, 8), (1024, 16)):
            qr, seq = run_mm(lambda f: X.mm_rec(64, f), 64, M, B)
            if not covers(seq, 64): return 'mm_rec(64) must do each multiply-add exactly once'
            best = min(run_mm(lambda f: X.mm_tiled(64, s, f), 64, M, B)[0] for s in (4, 8, 16, 32))
            qi = run_mm(lambda f: X.mm_loops(64, 'ijk', f), 64, M, B)[0]
            if qr > 2 * best: return f'M={M}, B={B}: mm_rec had {qr} misses, more than twice the best tiling ({best}); recurse on quadrants all the way down'
            if M == 512 and qr * 20 > qi: return f'mm_rec had {qr} misses against {qi} for ijk'
        return True
    check(3, 'mm_rec: cache-oblivious, within 2x of the best tiling at every cache size', t_rec)

# ---------------------------------------------------------------- part 4
def rand_sp(depth, leaf):
    if depth == 0 or R.random() < 0.25: return leaf()
    return (R.choice('sp'), rand_sp(depth - 1, leaf), rand_sp(depth - 1, leaf))
if want(4):
    def t_work():
        for _ in range(300):
            t = rand_sp(R.randint(0, 7), lambda: R.randint(1, 9))
            def ws(x):
                if isinstance(x, int): return x, x
                a, b = ws(x[1]), ws(x[2]); return a[0] + b[0], (a[1] + b[1] if x[0] == 's' else max(a[1], b[1]))
            if tuple(X.work_span(t)) != ws(t): return f'work_span({t}) gave {X.work_span(t)}, expected {ws(t)}'
        for _ in range(150):
            n = R.randint(1, 60); order = list(range(n)); R.shuffle(order); pos = {v: i for i, v in enumerate(order)}
            edges = {(u, v) for u, v in ((R.randrange(n), R.randrange(n)) for _ in range(R.randint(0, 3 * n))) if pos[u] < pos[v]}
            P = R.randint(1, 6); steps = X.greedy_schedule(n, sorted(edges), P)
            when = {}
            for t, st in enumerate(steps):
                for v in st:
                    if v in when: return f'strand {v} runs twice'
                    when[v] = t
            if set(when) != set(range(n)): return 'every strand must run exactly once'
            preds = {v: [u for u, w in edges if w == v] for v in range(n)}
            for v in range(n):
                if any(when[u] >= when[v] for u in preds[v]): return f'strand {v} ran before a predecessor'
            for t, st in enumerate(steps):
                ready = [v for v in range(n) if when[v] >= t and all(when[u] < t for u in preds[v])]
                if len(st) != min(P, len(ready)): return f'step {t} ran {len(st)} strands with {len(ready)} ready and P={P}: a greedy scheduler runs min(P, ready)'
            dist = {}
            for v in sorted(range(n), key=pos.get): dist[v] = 1 + max((dist[u] for u in preds[v]), default=0)
            span = max(dist.values()) if n else 0
            if len(steps) > n / P + span: return f'{len(steps)} steps breaks the greedy bound T1/P + Tinf = {n / P + span:.1f}'
        return True
    check(4, 'work_span and greedy_schedule: the work law, the span law and the greedy bound', t_work)

    def t_races():
        for _ in range(300):
            cnt = [0]
            def leaf():
                cnt[0] += 1
                return {'id': f's{cnt[0]}', 'r': set(R.sample('xyzw', R.randint(0, 2))), 'w': set(R.sample('xyzw', R.randint(0, 1)))}
            t = rand_sp(R.randint(1, 6), leaf)
            path = {}
            def walk(x, p):
                if isinstance(x, dict): path[x['id']] = (x, p); return
                walk(x[1], p + [(id(x), x[0], 0)]); walk(x[2], p + [(id(x), x[0], 1)])
            walk(t, [])
            exp_ = set()
            for a, b in itertools.combinations(path, 2):
                (la, pa), (lb, pb) = path[a], path[b]
                i = 0
                while pa[i][0] == pb[i][0] and pa[i][2] == pb[i][2]: i += 1
                if pa[i][1] == 'p' and ((la['w'] & (lb['r'] | lb['w'])) or (lb['w'] & la['r'])): exp_.add(frozenset((a, b)))
            got = X.races(t)
            if set(got) != exp_:
                extra, miss = set(got) - exp_, exp_ - set(got)
                return f'races: {"reported a pair in series or without a write: " + str(sorted(map(sorted, extra))[:2]) if extra else "missed " + str(sorted(map(sorted, miss))[:2])}'
        return True
    check(4, 'races: determinacy races in a series-parallel computation', t_races)

    def enum(pa, pb, tso):
        regs = sorted(i[1] for p in (pa, pb) for i in p if i[0] == 'ld'); out = set()
        stack = [((0, 0), frozenset(), ((), ()), frozenset())]; seen = set()
        while stack:
            st = stack.pop()
            if st in seen: continue
            seen.add(st); pcs, mem, bufs, rv = st; m = dict(mem); progs = (pa, pb); moved = False
            for t in (0, 1):
                if bufs[t]:
                    moved = True; (v, x) = bufs[t][0]; m2 = dict(m); m2[v] = x
                    stack.append((pcs, frozenset(m2.items()), tuple(b[1:] if k == t else b for k, b in enumerate(bufs)), rv))
                if pcs[t] == len(progs[t]): continue
                ins = progs[t][pcs[t]]; np_ = tuple(p + 1 if k == t else p for k, p in enumerate(pcs))
                if ins[0] == 'st':
                    moved = True
                    if tso: stack.append((np_, mem, tuple(b + ((ins[1], ins[2]),) if k == t else b for k, b in enumerate(bufs)), rv))
                    else: m2 = dict(m); m2[ins[1]] = ins[2]; stack.append((np_, frozenset(m2.items()), bufs, rv))
                elif ins[0] == 'ld':
                    moved = True; val = m.get(ins[2], 0)
                    for v, x in reversed(bufs[t]):
                        if v == ins[2]: val = x; break
                    r2 = dict(rv); r2[ins[1]] = val; stack.append((np_, mem, bufs, frozenset(r2.items())))
                elif not bufs[t]: moved = True; stack.append((np_, mem, bufs, rv))
            if not moved and pcs == (len(pa), len(pb)): out.add(tuple((r, dict(rv).get(r, 0)) for r in regs))
        return out
    def t_tso():
        sb_a = [('st', 'x', 1), ('ld', 'r1', 'y')]; sb_b = [('st', 'y', 1), ('ld', 'r2', 'x')]
        zero = (('r1', 0), ('r2', 0))
        if zero in X.outcomes(sb_a, sb_b, False): return 'under sequential consistency the store-buffer test can never end with r1 = r2 = 0'
        if zero not in X.outcomes(sb_a, sb_b, True): return 'under TSO the store-buffer test can end with r1 = r2 = 0: both loads pass the buffered stores'
        fa = [sb_a[0], ('fence',), sb_a[1]]; fb = [sb_b[0], ('fence',), sb_b[1]]
        if zero in X.outcomes(fa, fb, True): return 'with a fence between store and load, TSO must not allow r1 = r2 = 0'
        cnt = 0
        for _ in range(250):
            regs = iter(f'r{i}' for i in range(10))
            def prog():
                p = []
                for _ in range(R.randint(1, 4)):
                    k = R.random()
                    p.append(('st', R.choice('xy'), R.randint(1, 3)) if k < 0.45 else ('ld', next(regs), R.choice('xy')) if k < 0.9 else ('fence',))
                return p
            pa, pb = prog(), prog()
            for tso in (False, True):
                got, exp_ = set(X.outcomes(pa, pb, tso)), enum(pa, pb, tso)
                if got != exp_:
                    d = sorted(exp_ - got)[:1] or sorted(got - exp_)[:1]
                    return f'{"TSO" if tso else "SC"}: outcomes({pa}, {pb}) {"missed" if exp_ - got else "allowed"} {d}'
        return True
    check(4, 'outcomes: every result under sequential consistency and under TSO', t_tso)

print()
fails = [r for r in results if not r[1]]
print(f'{len(results) - len(fails)} of {len(results)} checks pass' + ('' if fails else '. Run it again with new seeds; the gate is ten clean runs in a row.'))
sys.exit(1 if fails else 0)
