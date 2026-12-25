# Checker for oddslab. Put it next to oddslab.py and run:
#   python3 check_oddslab.py 1                   (or 2, 3, or all)
#   python3 check_oddslab.py all --seed 12345    (repeat a run exactly)
# Needs Python 3.8 or later. Read it after you pass, not before. Every formula is compared with a count of all outcomes, or
# with a calculation step by step. The gate is ten passing runs in a row.
import importlib.util, itertools, math, os, random, signal, sys, time
from fractions import Fraction as F

path = os.environ.get('OD_PATH', 'oddslab.py')
spec = importlib.util.spec_from_file_location('oddslab', os.path.abspath(path)); X = importlib.util.module_from_spec(spec); spec.loader.exec_module(X)
args = sys.argv[1:]; part = next((a for a in args if a in ('1', '2', '3', 'all')), 'all')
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

# ================================================================ part 1
def dist(n):
    w = [R.randint(0, 4) for _ in range(n)]; w[R.randrange(n)] += 1; t = sum(w); return [F(x, t) for x in w]
def tree(depth):
    # a random experiment: a dict from paths to branches
    T = {}
    def go(path):
        if len(path) == depth or (path and R.random() < .25): T[path] = []; return
        D = dist(R.randint(1, 3)); T[path] = [('abc'[i], q) for i, q in enumerate(D)]
        for x, _ in T[path]: go(path + (x,))
    go(()); return T
def leaves(T):
    out = {}
    for path in T:
        if T[path]: continue
        q = F(1)
        for i, x in enumerate(path): q *= dict(T[path[:i]])[x]
        if q: out[path] = q
    return out
def exact(got, want, what):
    if isinstance(got, float): return f'{what}: return a Fraction, not a float'
    if got != want: return f'{what}: {want} expected, got {got}'

@check(1, 'space: every leaf of the tree with the product along its path')
def _():
    for _ in range(150):
        T = tree(R.randint(1, 4)); w = leaves(T); got = X.space(lambda path: list(T[path]))
        if dict(got) != w: return f'{T}: {w} expected, got {got}'
    return True

@check(1, 'prob: with and without a condition')
def _():
    for _ in range(300):
        S = leaves(tree(3)); O = sorted(S); A = {o for o in O if R.random() < .5}; B = {o for o in O if R.random() < .6}
        e = exact(X.prob(dict(S), A.__contains__), sum((S[o] for o in A), F(0)), f'{S}, event {A}')
        if e: return e
        if not B:
            try: X.prob(dict(S), A.__contains__, B.__contains__); return 'a condition with probability 0 should raise ValueError'
            except ValueError: continue
        e = exact(X.prob(dict(S), A.__contains__, B.__contains__), sum((S[o] for o in A & B), F(0)) / sum(S[o] for o in B), f'{S}, event {A} under the condition {B}')
        if e: return e
    return True

@check(1, 'switch_wins: every place of the prize and every choice of the host, counted')
def _():
    if X.switch_wins(3, 1, True) != F(2, 3): return 'three doors, one opened by a host who knows: 2/3'
    for d in range(3, 8):
        for o in range(1, d - 1):
            for k in (True, False):
                good = all_ = F(0)
                for prize in range(d):  # you take door 0
                    C = list(itertools.combinations([x for x in range(1, d) if not (k and x == prize)], o))
                    for c in C:
                        if prize in c: continue
                        q = F(1, d * len(C)); all_ += q; rest = [x for x in range(1, d) if x not in c]; good += q * F(prize in rest, len(rest))
                e = exact(X.switch_wins(d, o, k), good / all_, f'{d} doors, {o} opened, the host {"knows" if k else "guesses"}')
                if e: return e
    return True

@check(1, 'after_alarms: against the whole space of all test results')
def _():
    e = exact(X.after_alarms(F(1, 100), F(9, 10), F(1, 20), 1), F(2, 13), '1% have it, 90% are detected, 5% false alarms, one alarm')
    if e: return e
    for _ in range(200):
        p, d, f = (F(R.randint(1, 19), 20) for _ in range(3)); a, q = R.randint(0, 3), R.randint(0, 3); n = a + q; have = tot = F(0)
        for sick in (1, 0):
            t = d if sick else f
            for r in itertools.product((1, 0), repeat=n):
                if r != (1,) * a + (0,) * q: continue
                w = p if sick else 1 - p
                for x in r: w *= t if x else 1 - t
                tot += w; have += w * sick
        e = exact(X.after_alarms(p, d, f, a, q), have / tot, f'prior {p}, detects {d}, false alarms {f}, {a} alarms and {q} quiet tests')
        if e: return e
    return True

@check(1, 'independence: pairs are not enough')
def _():
    def coins(n): return {o: F(1, 2 ** n) for o in itertools.product('HT', repeat=n)}
    for n in (3, 4, 5):
        got = X.independence(coins(n), [lambda o, i=i: o[i] == o[(i + 1) % n] for i in range(n)])
        if got != n - 1: return f'{n} coins in a circle, event i says that coin i equals the next one: {n - 1} expected, got {got}'
        if X.independence(coins(n), [lambda o, i=i: o[i] == 'H' for i in range(n)]) != n: return f'{n} separate coins: {n} expected'
    if X.independence(coins(2), [lambda o: o[0] == 'H', lambda o: o[0] == 'T']) != 1: return 'heads and tails of the same coin: 1 expected'
    for _ in range(120):
        n = R.randint(2, 4); S = coins(n); O = sorted(S); E = [{o for o in O if sum(o[i] == 'H' for i in R.sample(range(n), R.randint(1, n))) % 2 == R.randint(0, 1)} if R.random() < .2 else {o for o in O if (sum(o[i] == 'H' for i in m) % 2)} for m in [R.sample(range(n), R.randint(1, n)) for _ in range(R.randint(2, 4))]]
        w = len(E)
        for k in range(2, len(E) + 1):
            if any(F(len(set.intersection(*T)), len(O)) != math.prod(F(len(e), len(O)) for e in T) for T in itertools.combinations(E, k)): w = k - 1; break
        got = X.independence(S, [e.__contains__ for e in E])
        if got != w: return f'{n} fair coins, events {E}: {w} expected, got {got}'
    return True

# ================================================================ part 2
@check(2, 'moments: mean and variance')
def _():
    for _ in range(200):
        S = leaves(tree(3)); V = {o: R.randint(-9, 9) for o in S}; m = sum((S[o] * V[o] for o in S), F(0)); v = sum((S[o] * V[o] ** 2 for o in S), F(0)) - m * m; got = X.moments(dict(S), V.__getitem__)
        for g, w, n in zip(got, (m, v), ('mean', 'variance')):
            e = exact(g, w, f'{n} of the values {V} with probabilities {S}')
            if e: return e
    return True

@check(2, 'collect: against the solution of the equations for each state')
def _():
    e = exact(X.collect(6), F(147, 10), 'all six numbers of a die')
    if e: return e
    for n in range(1, 13):
        E = [F(0)] * (n + 1)
        for h in range(n - 1, -1, -1): E[h] = (1 + F(n - h, n) * E[h + 1]) / (1 - F(h, n))  # E = 1 + (h/n) E + ((n-h)/n) E'
        for h in range(n + 1):
            e = exact(X.collect(n, h), E[h], f'{n} kinds, {h} of them there already')
            if e: return e
    return True

@check(2, 'expected_runs: all sequences, counted')
def _():
    for n in range(0, 9):
        p = F(R.randint(0, 7), 7); t = F(0)
        for s in itertools.product((1, 0), repeat=n):
            q = F(1)
            for x in s: q *= p if x else 1 - p
            t += q * len(list(itertools.groupby(s)))
        e = exact(X.expected_runs(n, p), t, f'{n} tosses with p = {p}')
        if e: return e
    return True

@check(2, 'doubling: the whole evening, step by step')
def _():
    for _ in range(100):
        p = F(R.randint(0, 38), 38); r = R.randint(1, 12); win = gain = F(0); here = F(1); lost = 0; bet = 1
        for _ in range(r): win += here * p; gain += here * p * (bet - lost); lost += bet; bet *= 2; here *= 1 - p
        gain -= here * lost; got = X.doubling(p, r)
        for g, w, n in zip(got, (win, gain), ('probability of a gain', 'average gain')):
            e = exact(g, w, f'p = {p}, {r} rounds, {n}')
            if e: return e
    return True

@check(2, 'backoff: the average wait')
def _():
    for _ in range(100):
        p = F(R.randint(1, 10), 10); a = R.randint(1, 5); k = R.randint(1, 9); t = F(0); here = F(1); w = 0; s = a
        for i in range(k):
            t += here * p * w; here *= 1 - p
            if i < k - 1: w += s; s *= 2
        e = exact(X.backoff(p, a, k), t + here * w, f'p = {p}, first wait {a}, {k} attempts')
        if e: return e
    return True

# ================================================================ part 3
def near(a, b, r=1e-9): return isinstance(a, (int, float, F)) and abs(a - b) <= r * max(abs(a), abs(b)) + 1e-300
def binom(n, p, k): return sum(math.comb(n, i) * p ** i * (1 - p) ** (n - i) for i in range(max(k, 0), n + 1))

@check(3, 'tail: exact, also far away from the mean')
def _():
    for _ in range(150):
        n = R.randint(1, 60); p = F(R.randint(0, 20), 20); k = R.randint(-1, n + 2); w = float(binom(n, p, k)); g = X.tail(n, p, k)
        if not near(g, w, 1e-8): return f'at least {k} of {n} with p = {p}: {w} expected, got {g}'
    w = binom(1000, F(1, 2), 700); g = X.tail(1000, .5, 700)
    if not near(g, float(w), 1e-7): return f'at least 700 heads in 1,000: {float(w)} expected, got {g}'
    t = time.process_time(); g = X.tail(20000, .5, 10000); d = time.process_time() - t
    if abs(g - .5028) > 1e-3: return f'at least 10,000 heads in 20,000: about 0.5028 expected, got {g}'
    return d < (20 if sys.platform == 'emscripten' else 2) or f'20,000 attempts took {d:.1f} s'

@check(3, 'chernoff: the value, and that it is a limit')
def _():
    if not near(X.chernoff(1.2, 500), math.exp(-500 * (1.2 * math.log(1.2) - .2)), 1e-9): return f'1.2 times a mean of 500: about 0.0000834 expected, got {X.chernoff(1.2, 500)}'
    for _ in range(200):
        n = R.randint(1, 40); p = F(R.randint(1, 19), 20); m = n * p; k = R.randint(math.ceil(m), n); c = k / float(m)
        if c < 1: continue
        g = X.chernoff(c, float(m))
        if not near(g, math.exp(k - float(m)) * (float(m) / k) ** k, 1e-7): return f'c = {c}, mean {float(m)}: {math.exp(k - float(m)) * (float(m) / k) ** k} expected, got {g}'
        if g < float(binom(n, p, k)) - 1e-12: return f'{g} is below the exact probability'
    return True

@check(3, 'servers: the smallest number whose bound is small enough')
def _():
    def risk(m, jobs, avg, cap):
        mean = jobs * avg / m; return 2.0 if cap < mean else m * math.exp(cap - mean + cap * math.log(mean / cap))
    for a, w in [((24000, .25, 600, .8), 11), ((24000, .25, 600, .01), 12), ((24000, .25, 600, 1e-6), 13)]:
        if X.servers(*a) != w: return f'the forum of the textbook, risk {a[3]}: {w} servers expected, got {X.servers(*a)}'
    for _ in range(100):
        a = (R.randint(50, 50000), R.choice([.05, .25, .6]), R.choice([10, 60, 600])); r = 10 ** -R.uniform(.5, 9); g = X.servers(*a, r)
        if type(g) is not int or g < 1 or risk(g, *a) > r * (1 + 1e-9) or any(risk(m, *a) <= r * (1 - 1e-9) for m in range(max(1, g - 400), g)): return f'jobs, average, capacity = {a}, risk {r}: {g} isn\'t the smallest number that is enough'
    return True

@check(3, 'none_of: exact and bounded')
def _():
    for _ in range(100):
        P = [F(R.randint(0, 10), R.choice([10, 100])) for _ in range(R.randint(0, 30))]; w = F(1)
        for q in P: w *= 1 - q
        g = X.none_of(list(P)); b = math.exp(-float(sum(P, F(0))))
        if not near(g[0], float(w), 1e-9) or not near(g[1], b, 1e-9): return f'{[str(q) for q in P]}: {(float(w), b)} expected, got {g}'
    return True

@check(3, 'poll: the smallest sample, exactly')
def _():
    def ok(n, m, r): return F(2 * sum(math.comb(n, i) for i in range(n + 1) if F(i, n) - F(1, 2) > m), 2 ** n) <= r
    for m, r in [(F(1, 10), F(1, 20)), (F(1, 5), F(1, 10)), (F(1, R.randint(4, 12)), F(1, R.choice([5, 10, 20, 50])))]:
        w = next(n for n in itertools.count(1) if ok(n, m, r)); g = X.poll(m, r)
        if g != w: return f'margin {m}, risk {r}: {w} expected, got {g}'
    return True

bad = sum(not ok for _, ok in results)
for p in (1, 2, 3):
    r = [ok for q, ok in results if q == p]
    if r: print(f'part {p}: {sum(r)} of {len(r)}')
print('All checks pass.' if results and not bad else f'{bad} to go.')
sys.exit(1 if bad else 0)
