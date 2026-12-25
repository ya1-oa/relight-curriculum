# Checker for prooflab. Put it next to prooflab.py and run:
#   python3 check_prooflab.py 1                   (or 2, 3, or all)
#   python3 check_prooflab.py all --seed 12345    (repeat a run exactly)
# Needs Python 3.8 or later. Read it after you pass, not before. Answers are compared with a try of all cases, on random
# formulas, relations and systems. The gate is ten passing runs in a row.
import copy, importlib.util, itertools, os, random, signal, sys, time

path = os.environ.get('PF_PATH', 'prooflab.py')
spec = importlib.util.spec_from_file_location('prooflab', os.path.abspath(path)); X = importlib.util.module_from_spec(spec); spec.loader.exec_module(X)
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
OPS = {'and': lambda a, b: a and b, 'or': lambda a, b: a or b, 'implies': lambda a, b: b if a else True, 'iff': lambda a, b: a is b, 'xor': lambda a, b: a is not b}
def val(f, env): return env[f] if isinstance(f, str) else (not val(f[1], env)) if f[0] == 'not' else OPS[f[0]](val(f[1], env), val(f[2], env))
def formula(depth, names='PQRS'):
    if depth == 0 or R.random() < .15: return R.choice(names)
    if R.random() < .25: return ('not', formula(depth - 1, names))
    return (R.choice(sorted(OPS)), formula(depth - 1, names), formula(depth - 1, names))
def names_of(f): return {f} if isinstance(f, str) else set().union(*(names_of(g) for g in f[1:]))
def envs(V): V = sorted(V); return [dict(zip(V, row)) for row in itertools.product((True, False), repeat=len(V))]
def operators(f): return 0 if isinstance(f, str) else 1 + sum(operators(g) for g in f[1:])

@check(1, 'value: every operator, in every row')
def _():
    for op in OPS:
        for e in envs('PQ'):
            if X.value((op, 'P', 'Q'), dict(e)) is not val((op, 'P', 'Q'), e): return f'P {op} Q with {e}: {val((op, "P", "Q"), e)} expected'
    for _ in range(200):
        f = formula(4)
        for e in envs(names_of(f)):
            if X.value(f, dict(e)) is not val(f, e): return f'{f} with {e}: {val(f, e)} expected'
    return True

@check(1, 'classify: valid, satisfiable or unsatisfiable')
def _():
    fixed = [(('implies', ('and', ('implies', 'P', 'Q'), ('implies', 'Q', 'R')), ('implies', 'P', 'R')), 'valid'), (('iff', ('implies', 'P', 'Q'), ('implies', 'Q', 'P')), 'satisfiable'),
             (('iff', ('implies', 'P', 'Q'), ('implies', ('not', 'Q'), ('not', 'P'))), 'valid'), (('and', 'P', ('not', 'P')), 'unsatisfiable'), ('P', 'satisfiable')]
    for _ in range(300):
        f = formula(3, 'PQ'); T = {val(f, e) for e in envs(names_of(f))}
        fixed.append((f, 'satisfiable' if len(T) == 2 else 'valid' if T == {True} else 'unsatisfiable'))
    for f, w in fixed:
        g = X.classify(f)
        if g != w: return f'{f}: {w!r} expected, got {g!r}'
    return True

@check(1, 'push_not: the same truth table, and "not" only before variables')
def _():
    def shape(g):
        if isinstance(g, str): return True
        if g[0] == 'not': return isinstance(g[1], str)
        return g[0] in ('and', 'or') and len(g) == 3 and shape(g[1]) and shape(g[2])
    for _ in range(400):
        f = formula(R.randint(0, 4)); g = X.push_not(f)
        if not shape(g): return f'{f}: {g} has another operator, or a "not" in the wrong place'
        for e in envs(names_of(f)):
            if val(g, e) is not val(f, e): return f'{f} and your {g} differ with {e}'
    return True

def completes(cs, env):
    # can env be completed? By cases, for small sets of clauses
    cs = [[l for l in c if l[0] not in env] for c in cs if not any(v in env and env[v] is b for v, b in c)]
    if not cs: return True
    if any(not c for c in cs): return False
    v, b = min(cs, key=len)[0]
    return any(completes(cs, {v: w}) for w in (b, not b))
def bad_clauses(cs):
    for c in cs:
        if not 1 <= len(c) <= 3: return f'a clause has one to three literals: {c}'
        for l in c:
            if not (isinstance(l, tuple) and len(l) == 2 and isinstance(l[0], str) and isinstance(l[1], bool)): return f'a literal is a pair (variable, True or False): {l}'

@check(1, 'clauses: three literals at most, and the same solutions')
def _():
    for _ in range(150):
        f = formula(R.randint(0, 4)); cs = [list(c) for c in X.clauses(f)]; e = bad_clauses(cs)
        if e: return f'{f}: {e}'
        size = sum(len(c) for c in cs); most = 24 * operators(f) + 3
        if size > most: return f'{f}: at most {most} literals, got {size}'
        for e in envs(names_of(f)):
            if completes(cs, dict(e)) is not val(f, e): return f'{f} is {val(f, e)} with {e}, but your clauses {"cannot" if val(f, e) else "can"} be completed'
    f = 'P'
    for i in range(14): f = ('xor', f, 'QRS'[i % 3])
    size = sum(len(c) for c in X.clauses(f))
    return True if size <= 24 * 14 + 3 else f'14 times xor in a row: at most {24 * 14 + 3} literals, got {size}'

@check(1, 'solve: chains, random clauses, and too few places')
def _():
    def test(cs, want, what):
        g = X.solve(copy.deepcopy(cs))
        if g is None: return f'{what}: there is a solution' if want is not False else None
        if want is False: return f'{what}: there is no solution, got one'
        if not all(any(g.get(v) is b for v, b in c) for c in cs): return f'{what}: your environment leaves a clause false'
    n = 400; V = [f'x{i}' for i in range(n)]; R.shuffle(V)
    chain = [[(V[i], False), (V[i + 1], True)] for i in range(n - 1)]; R.shuffle(chain)
    for cs, w, t in ((chain + [[(V[0], True)]], True, f'a chain of {n} implications'), (chain + [[(V[0], True)], [(V[-1], False)]], False, 'the same chain, with a false end'), ([], True, 'no clauses')):
        e = test(cs, w, t)
        if e: return e
    for _ in range(150):
        k = R.randint(3, 8); W = [f'v{i}' for i in range(k)]
        cs = [[(v, R.random() < .5) for v in R.sample(W, R.randint(1, 3) if R.random() < .2 else 3)] for _ in range(R.randint(1, 6 * k))]
        e = test(cs, completes(cs, {}), f'{cs}')
        if e: return e
    for _ in range(5):
        W = [f'v{i}' for i in range(40)]; secret = {v: R.random() < .5 for v in W}; cs = []
        while len(cs) < 160:
            c = [(v, R.random() < .5) for v in R.sample(W, 3)]
            if any(secret[v] is b for v, b in c): cs.append(c)
        e = test(cs, True, '160 clauses with 40 variables')
        if e: return e
    for p, places in ((4, 4), (5, 4)):  # each person has a place, and no place has two
        cs = [[(f'{i}at{j}', True) for j in range(places)] for i in range(p)] + [[(f'{a}at{j}', False), (f'{b}at{j}', False)] for j in range(places) for a, b in itertools.combinations(range(p), 2)]
        e = test(cs, p <= places, f'{p} people and {places} places')
        if e: return e
    return True

# ================================================================ part 2
@check(2, 'holds: the order of the quantifiers')
def _():
    if X.holds('AE', [0, 1, 2], lambda x, y: y == (x + 1) % 3) is not True: return "'AE': for all x there is a y, and y may depend on x"
    if X.holds('EA', [0, 1, 2], lambda x, y: y == (x + 1) % 3) is not False: return "'EA': one x has to fit all y"
    for _ in range(400):
        k = R.randint(0, 3); D = list(range(R.randint(0, 3))); q = ''.join(R.choice('AE') for _ in range(k)); T = {t: R.random() < R.choice((.3, .5, .8)) for t in itertools.product(D, repeat=k)}
        W = dict(T)
        for i in range(k - 1, -1, -1): W = {t: (all if q[i] == 'A' else any)([W[t + (d,)] for d in D]) for t in itertools.product(D, repeat=i)}
        g = X.holds(q, list(D), lambda *t: T[t])
        if g is not W[()]: return f'{q!r} over {D} with P true for {[t for t in T if T[t]]}: {W[()]} expected, got {g}'
    return True

def quantified(depth, free):
    r = R.random()
    if depth == 0 or (r < .1 and free):
        return ('P', R.choice(free), R.choice(free)) if free and R.random() < .6 else ('Q', R.choice(free)) if free else ('all', 'z', ('Q', 'z'))
    if r < .6 and len(free) < 3: v = 'xyz'[len(free)]; return (R.choice(('all', 'some')), v, quantified(depth - 1, free + [v]))
    if r < .7: return ('not', quantified(depth - 1, free))
    return (R.choice(('and', 'or', 'implies')), quantified(depth - 1, free), quantified(depth - 1, free))
def truth(f, D, M, env):
    if f[0] in ('all', 'some'): return (all if f[0] == 'all' else any)([truth(f[2], D, M, {**env, f[1]: d}) for d in D])
    if f[0] == 'not': return not truth(f[1], D, M, env)
    if f[0] in OPS: return OPS[f[0]](truth(f[1], D, M, env), truth(f[2], D, M, env))
    return M[(f[0],) + tuple(env[v] for v in f[1:])]

@check(2, 'deny: the opposite, with "not" only before predicates')
def _():
    def shape(g):
        if g[0] in ('all', 'some'): return shape(g[2])
        if g[0] in ('and', 'or'): return shape(g[1]) and shape(g[2])
        return g[1][0] in 'PQ' if g[0] == 'not' else g[0] in 'PQ'
    for _ in range(300):
        f = quantified(R.randint(1, 5), []); g = X.deny(f)
        if not shape(g): return f'{f}: {g} has "implies", or a "not" in the wrong place'
        for _ in range(12):
            D = range(R.randint(1, 3)); M = {('Q', a): R.random() < .5 for a in D}; M.update({('P', a, b): R.random() < .5 for a in D for b in D})
            if truth(g, D, M, {}) is truth(f, D, M, {}): return f'{f}: your {g} isn’t the opposite of it'
    return True

@check(2, 'counter_model: the smallest one, or none')
def _():
    ae = lambda D, S: all(any((x, y) in S for y in D) for x in D); ea = lambda D, S: any(all((x, y) in S for x in D) for y in D)
    refl = lambda D, S: all((x, x) in S for x in D); sym = lambda D, S: all((b, a) in S for a, b in S); trans = lambda D, S: all((a, d) in S for a, b in S for c, d in S if b == c)
    some = lambda D, S: any((x, x) in S for x in D); one = lambda D, S: all(sum((x, y) in S for y in D) <= 1 for x in D); inj = lambda D, S: all(sum((x, y) in S for x in D) <= 1 for y in D)
    both = lambda *f: lambda D, S: all(g(D, S) for g in f); true = lambda D, S: True
    for name, p, q, size in (('"for all x a y" implies "one y for all x"', ae, ea, 2), ('"one y for all x" implies "for all x a y"', ea, ae, None), ('symmetric and transitive implies reflexive', both(sym, trans), refl, 1),
                             ('symmetric, transitive and total implies reflexive', both(sym, trans, ae), refl, None), ('reflexive and symmetric implies transitive', both(refl, sym), trans, 3),
                             ('a total function is injective', both(ae, one), inj, 2), ('a total injective function has every y as a value', both(ae, one, inj), lambda D, S: all(any((x, y) in S for x in D) for y in D), None),
                             ('total and transitive implies that some x is related to itself', both(ae, trans), some, None), ('every relation has a pair', true, lambda D, S: bool(S), 1)):
        g = X.counter_model(p, q, 3)
        if size is None:
            if g is not None: return f'{name}: this has no counter model with up to 3 elements, got {g}'
            continue
        if g is None: return f'{name}: there is a counter model with {size} elements'
        D, S = g; D = list(D); S = set(S)
        if D != list(range(len(D))) or not p(D, S) or q(D, S): return f'{name}: {g} is no counter model'
        if len(D) != size: return f'{name}: {size} elements are enough, got {len(D)}'
    return True

@check(2, 'kinds: arrows out and arrows in')
def _():
    for _ in range(600):
        A = set('abcd'[:R.randint(0, 4)]); B = set(range(R.randint(0, 4))); S = {(a, b) for a in A for b in B if R.random() < .3}
        if R.random() < .4 and B: S = {(a, R.choice(sorted(B))) for a in A}
        if R.random() < .2 and len(A) == len(B): S = set(zip(sorted(A), R.sample(sorted(B), len(B))))
        o = [sum(x == a for x, _ in S) for a in A]; i = [sum(y == b for _, y in S) for b in B]
        w = {k for k, t in (('function', all(n < 2 for n in o)), ('total', 0 not in o), ('injective', all(n < 2 for n in i)), ('surjective', 0 not in i), ('bijective', set(o + i) <= {1})) if t}
        g = set(X.kinds(set(A), set(B), set(S)))
        if g != w: return f'A = {sorted(A)}, B = {sorted(B)}, R = {sorted(S)}: {sorted(w)} expected, got {sorted(g)}'
    return True

@check(2, 'then: one relation after another')
def _():
    for _ in range(300):
        S = {(R.randrange(5), R.randrange(5)) for _ in range(R.randint(0, 8))}; T = {(R.randrange(5), R.randrange(5)) for _ in range(R.randint(0, 8))}
        w = {(a, d) for a, b in S for c, d in T if b == c}; g = set(X.then(set(S), set(T)))
        if g != w: return f'{sorted(S)} then {sorted(T)}: {sorted(w)} expected, got {sorted(g)}'
    n = 20000; S = {(i, (i * 7) % n) for i in range(n)}; T = {(i, i + 1) for i in range(n)}
    t = time.time(); g = X.then(S, T); t = time.time() - t
    if g != {(i, (i * 7) % n + 1) for i in range(n)}: return 'wrong for 20,000 pairs'
    return True if t < 5 else f'{t:.0f} seconds for 20,000 pairs. Look up the partners of b instead of searching for them'

# ================================================================ part 3
@check(3, 'broken_link: the first domino that stands')
def _():
    if X.broken_link(lambda n: n != 1, 50) != 0: return 'a claim that is false only for 1: the step from 0 to 1 breaks'
    if X.broken_link(lambda n: n > 0, 50) != 'base': return "false for 0: 'base'"
    prime = lambda m: m > 1 and all(m % d for d in range(2, int(m ** .5) + 1))
    if X.broken_link(lambda n: prime(n * n + n + 41), 100) != 39: return 'n² + n + 41 is prime up to n = 39'
    for _ in range(300):
        T = [R.random() < .85 for _ in range(12)]; asked = []
        P = lambda n: (asked.append(n), T[n])[1]
        L = R.randint(1, 11); w = 'base' if not T[0] else next((n for n in range(L) if T[n] and not T[n + 1]), None); g = X.broken_link(P, L)
        if g != w: return f'P = {T}, limit {L}: {w!r} expected, got {g!r}'
    return True

@check(3, 'shrink: it still fails, and nothing smaller does')
def _():
    for _ in range(200):
        case = [R.randint(0, 9) for _ in range(R.randint(3, 14))]; a, b = R.sample(case, 2)
        kind = R.randrange(3); fails = [lambda c: a in c and b in c and (a != b or c.count(a) > 1), lambda c: sum(c) >= a + b, lambda c: any(x >= a for x in c)][kind]
        smaller = lambda c: [c[:i] + c[i + 1:] for i in range(len(c))] + [c[:i] + [c[i] - 1] + c[i + 1:] for i in range(len(c)) if c[i] > 0]
        calls = [0]
        def f(c):
            calls[0] += 1; return fails(c)
        g = X.shrink(list(case), f, smaller)
        if not fails(g): return f'started with {case}: your {g} doesn’t fail'
        if any(map(fails, smaller(g))): return f'started with {case}: {g} still has a smaller input that fails'
        if len(g) > len(case) or calls[0] > 40000: return 'only go to smaller inputs, and never back'
    return True

@check(3, 'trio: all 32,768 groups of six, with at most 8 questions')
def _():
    P = list('abcdef'); E = [frozenset(e) for e in itertools.combinations(P, 2)]
    for bits in range(1 << 15):
        M = {e for i, e in enumerate(E) if bits >> i & 1}; asked = set()
        def met(a, b): asked.add(frozenset((a, b))); return frozenset((a, b)) in M
        g = list(X.trio(P, met))
        if len(set(g)) != 3 or not set(g) <= set(P): return f'three different people, got {g}'
        if len({frozenset(e) in M for e in itertools.combinations(g, 2)}) != 1: return f'with {[tuple(sorted(e)) for e in M]}: {g} is neither'
        if len(asked) > 8: return f'{len(asked)} questions, and 8 are enough'
    return True

@check(3, 'teams: small numbers against a full search, and 15 digits')
def _():
    for _ in range(40):
        a, b = R.randint(1, 12), R.randint(1, 12)
        for n in range(0, 160):
            can = any((n - i * a) % b == 0 for i in range(n // a + 1)); g = X.teams(n, a, b)
            if g is None:
                if can: return f'{n} people in teams of {a} and {b}: it can be done'
            elif not can or min(g) < 0 or g[0] * a + g[1] * b != n: return f'{n} people in teams of {a} and {b}: {g} is wrong'
    for _ in range(100):
        a, b = R.randint(2, 99), R.randint(2, 99); n = R.randint(10 ** 14, 10 ** 15); g = X.teams(n, a, b); x, y = a, b
        while y: x, y = y, x % y
        if (g is None) != (n % x != 0): return f'{n} people in teams of {a} and {b}: ' + ('it can be done' if g is None else 'it can’t be done')
        if g and (min(g) < 0 or g[0] * a + g[1] * b != n): return f'{n} people in teams of {a} and {b}: {g} is wrong'
    return True

@check(3, 'always: a shortest way to a wrong state')
def _():
    def bridge(cap, first):
        # money at the entry, money at the exit, cars: a car pays 3 to enter and 2 to leave
        return lambda s: ([(s[0] + 3, s[1], s[2] + 1)] if s[0] - s[1] < 3 * cap - first else []) + ([(s[0], s[1] + 2, s[2] - 1)] if s[2] else [])
    g = X.always((0, 0, 0), bridge(4, 0), lambda s: s[2] <= 4, 5000)
    if g is not None: return f'the bridge never has more than 4 cars, got {g}'
    g = X.always((0, 0, 0), bridge(4, 0), lambda s: bridge(4, 0)(s) != [], 5000)
    if not g or tuple(g[-1]) != (36, 24, 0) or len(g) != 25: return 'after 12 cars in and out nobody may enter any more. 25 states, with the first and the last'
    for _ in range(250):
        n = R.randint(1, 12); S = {i: [R.randrange(n) for _ in range(R.randint(0, 3))] for i in range(n)}; bad = {i for i in range(n) if R.random() < .15}
        dist = {0: 0}; row = [0]
        for s in row:
            for t in S[s]:
                if t not in dist: dist[t] = dist[s] + 1; row.append(t)
        best = min((dist[b] for b in bad if b in dist), default=None); g = X.always(0, lambda s: list(S[s]), lambda s: s not in bad, 100)
        if best is None:
            if g is not None: return f'{S}, wrong states {bad}: none can be reached, got {g}'
            continue
        if g is None: return f'{S}, wrong states {bad}: one can be reached'
        if g[0] != 0 or g[-1] not in bad or any(b not in S[a] for a, b in zip(g, g[1:])): return f'{S}, wrong states {bad}: {g} is no way there'
        if len(g) != best + 1: return f'{S}, wrong states {bad}: {best} steps are enough, got {len(g) - 1}'
    try: X.always(0, lambda s: [s + 1], lambda s: True, 500); return 'more states than the limit should raise ValueError'
    except ValueError: return True

bad = sum(not ok for _, ok in results)
for p in (1, 2, 3):
    r = [ok for q, ok in results if q == p]
    if r: print(f'part {p}: {sum(r)} of {len(r)}')
print('All checks pass.' if results and not bad else f'{bad} to go.')
sys.exit(1 if bad else 0)
