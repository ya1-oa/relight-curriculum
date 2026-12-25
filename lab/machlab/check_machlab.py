# Checker for machlab. Put it next to machlab.py and run:
#   python3 check_machlab.py 1                   (or 2, 3, 4, or all)
#   python3 check_machlab.py all --seed 12345    (repeat a run exactly)
# Needs Python 3.8 or later. Read it after you pass, not before. Answers are compared with brute force, with simulations
# that go cycle by cycle, and with examples from the worksheets of 6.004. The gate is ten passing runs in a row.
import importlib.util, itertools, math, os, random, signal, sys, time

path = os.environ.get('MC_PATH', 'machlab.py')
spec = importlib.util.spec_from_file_location('machlab', os.path.abspath(path)); X = importlib.util.module_from_spec(spec); spec.loader.exec_module(X)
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

# ================================================================ part 1
@check(1, 'delays: the longest and the shortest path')
def _():
    if tuple(X.delays({'x': (['a'], 1, 5), 'y': (['x', 'b'], 2, 7)}, 'y')) != (2, 12): return 'an inverter (1, 5) into a gate (2, 7) with a second input b: the result is (2, 12)'
    for _ in range(200):
        C = {}; names = ['a', 'b', 'c']
        for k in range(R.randint(1, 9)): C[f'g{k}'] = (R.sample(names, min(len(names), R.randint(1, 3))), R.randint(0, 9), R.randint(10, 40)); names.append(f'g{k}')
        out = f'g{R.randrange(len(C))}'
        def paths(g):
            if g not in C: yield 0, 0; return
            for i in C[g][0]:
                for c, p in paths(i): yield c + C[g][1], p + C[g][2]
        P = list(paths(out)); want = (min(c for c, _ in P), max(p for _, p in P)); items = list(C.items()); R.shuffle(items); got = X.delays(dict(items), out)
        if tuple(got) != want: return f'{C}, {out}: {want} expected, got {got}'
    C = {'g0': (['a', 'b'], 1, 2)}
    for k in range(1, 5000): C[f'g{k}'] = ([f'g{k - 1}', f'g{max(0, k - 2)}'], 1, 2)
    got = X.delays(C, 'g4999')
    return tuple(got) == (2501, 10000) or f'5,000 gates in a row, each also fed by the one before the last: (2501, 10000) expected, got {got}'

def cov(t, r): return all(c == '-' or int(c) == r >> i & 1 for i, c in enumerate(reversed(t)))
def rows(n, t): return {r for r in range(1 << n) if cov(t, r)}
def allterms(n): return [''.join(t) for t in itertools.product('01-', repeat=n)]
def letters(t): return len(t) - t.count('-')
def oneset(n): return {r for r in range(1 << n) if R.random() < R.choice([.3, .5, .7, .85])}

@check(1, 'primes: against all terms there are')
def _():
    if set(X.primes(3, {1, 3, 6, 7})) != {'0-1', '11-', '-11'}: return 'the rows 1, 3, 6 and 7 of three bits have the prime implicants 0-1, 11- and -11'
    for k in range(150):
        n = R.randint(1, 4); S = [set(), set(range(1 << n))][k] if k < 2 else oneset(n); T = [t for t in allterms(n) if rows(n, t) <= S]
        want = {t for t in T if not any(u != t and rows(n, t) < rows(n, u) for u in T)}; got = set(X.primes(n, set(S)))
        if got != want: return f'n = {n}, rows {sorted(S)}: {sorted(want)} expected, got {sorted(got)}'
    S = oneset(8); got = X.primes(8, set(S))
    return (all(rows(8, t) <= S for t in got) and set().union(*map(lambda t: rows(8, t), got)) == S) or 'with 8 bits, the primes don’t cover exactly the rows'

@check(1, 'smallest_sum: nothing smaller exists')
def _():
    for k in range(120):
        n = R.choice([1, 2, 3, 3, 4]) if k != 2 else 4; S = [set(), set(range(1 << n)), set(range(16)) - {2, 3, 5, 8}][k] if k < 3 else oneset(n); got = X.smallest_sum(n, set(S))
        if any(len(t) != n or set(t) - set('01-') for t in got): return f'terms should be strings of {n} characters out of 0, 1 and -: {got}'
        have = set().union(*(rows(n, t) for t in got)) if got else set()
        if have != S: return f'n = {n}: the output should be 1 on {sorted(S)}, and {got} is 1 on {sorted(have)}'
        P = [(rows(n, t), letters(t)) for t in allterms(n) if rows(n, t) <= S]; P = [p for p in P if not any(p[0] < q[0] for q in P)]; best = None
        for m in range(len(got) + 1):
            c = [sum(l for _, l in T) for T in itertools.combinations(P, m) if set().union(*(r for r, _ in T)) == S]
            if c: best = (m, min(c)); break
        if (len(got), sum(map(letters, got))) != best: return f'n = {n}, rows {sorted(S)}: {best[0]} terms with {best[1]} letters are possible, got {got}'
    return True

@check(1, 'glitches: neighbours without a common term')
def _():
    if set(X.glitches(3, ['0-1', '11-'])) != {(3, 7)}: return 'the sum 0-1, 11- can drop between the rows 3 and 7 only'
    if set(X.glitches(3, ['0-1', '11-', '-11'])): return 'with all prime implicants there is no such pair'
    for _ in range(200):
        n = R.randint(1, 5); T = [''.join(R.choice('01--') for _ in range(n)) for _ in range(R.randint(0, 5))]; w = set()
        for x, y in itertools.combinations(range(1 << n), 2):
            if bin(x ^ y).count('1') == 1:
                A = {t for t in T if cov(t, x)}; B = {t for t in T if cov(t, y)}
                if A and B and not A & B: w.add((x, y))
        got = set(map(tuple, X.glitches(n, list(T))))
        if got != w: return f'{T}: {sorted(w)} expected, got {sorted(got)}'
    return True

# ================================================================ part 2
@check(2, 'fastest_clock: setup decides the period, hold decides the rest')
def _():
    r = {'A': (1, 3, 2, 2), 'B': (1, 3, 2, 2)}; got = X.fastest_clock(r, [('A', 'B', 0, 10), ('B', 'A', 1, 4)])
    if (got[0], list(got[1])) != (15, [0]): return f'registers with tcd 1, tpd 3, setup 2 and hold 2, logic (0, 10) and (1, 4): (15, [0]) expected, got {got}'
    for _ in range(200):
        r = {n: (R.randint(0, 4), R.randint(4, 9), R.randint(0, 6), R.randint(0, 5)) for n in 'ABCD'}; P = [(R.choice('ABCD'), R.choice('ABCD'), R.randint(0, 3), R.randint(3, 30)) for _ in range(R.randint(1, 6))]
        def works(T): return all(r[a][1] + p <= T - r[b][2] for a, b, c, p in P)
        T, bad = X.fastest_clock(r, list(P)); want = next(t for t in itertools.count() if works(t)); wb = [i for i in range(len(P)) if not r[P[i][0]][0] + P[i][2] >= r[P[i][1]][3]]
        if (T, sorted(bad)) != (want, wb): return f'{r}, {P}: {(want, wb)} expected, got {(T, bad)}'
    return True

def machine(n): return [(R.randint(0, 1), R.randrange(n), R.randrange(n)) for _ in range(n)]
def outs(m, w):
    s = 0; o = [m[0][0]]
    for c in w: s = m[s][1 + int(c)]; o.append(m[s][0])
    return o
def classes(m):
    # how many different futures can be reached: the outputs over all inputs up to length len(m)
    seen = {0}; q = [0]
    for s in q:
        for t in m[s][1:]:
            if t not in seen: seen.add(t); q.append(t)
    f = {s: (m[s][0],) for s in range(len(m))}
    for _ in range(len(m)): f = {s: hash((m[s][0], f[m[s][1]], f[m[s][2]])) for s in f}
    return len({f[s] for s in seen})
def differ(a, b):
    k = len(a) + len(b)
    if k <= 9:
        for L in range(k):
            for w in itertools.product('01', repeat=L):
                if outs(a, w)[-1] != outs(b, w)[-1]: return L
        return None
    A = {(0, 0)}
    for L in range(len(a) * len(b) + 1):
        if any(a[x][0] != b[y][0] for x, y in A): return L
        A = {(a[x][i], b[y][i]) for x, y in A for i in (1, 2)}
    return None
def twin(m):
    # the same behaviour with more states, in a different order
    k = R.randint(2, 3); n = len(m); big = [(m[i % n][0], m[i % n][1] + n * R.randrange(k), m[i % n][2] + n * R.randrange(k)) for i in range(n * k)]
    p = list(range(1, n * k)); R.shuffle(p); p = [0] + p; q = {s: i for i, s in enumerate(p)}; return [(big[s][0], q[big[s][1]], q[big[s][2]]) for s in p]

@check(2, 'tell_apart: a shortest input that shows the difference')
def _():
    a = [(0, 2, 0), (1, 2, 2), (0, 1, 0)]; b = [(0, 2, 0), (1, 0, 2), (0, 1, 0)]
    for k in range(200):
        if k: a = machine(R.randint(1, 4)); b = R.choice([machine(R.randint(1, 4)), twin(a)])
        if k > 150: b = twin(a); i = R.randrange(len(b)); b[i] = (b[i][0], b[i][1], R.randrange(len(b)))
        w = X.tell_apart(list(a), list(b)); L = differ(a, b)
        if L is None or w is None:
            if L is not w: return f'{a} and {b}: ' + ('nothing tells them apart, got ' + repr(w) if L is None else f'a sequence of {L} inputs tells them apart, got None')
        elif not isinstance(w, str) or len(w) != L or outs(a, w)[-1] == outs(b, w)[-1]: return f'{a} and {b}: a sequence of {L} inputs tells them apart, got {w!r}'
    return True

@check(2, 'smallest: the same behaviour with the fewest states')
def _():
    for k in range(250):
        m = machine(R.randint(1, 6)); m = twin(m) if R.random() < .6 else m; got = [tuple(s) for s in X.smallest(list(m))]
        if differ(m, got) is not None: return f'{m} and your {got} show different outputs'
        if len(got) != classes(m): return f'{m}: {classes(m)} states are enough, got {len(got)}'
    return True

@check(2, 'pipeline: as few stages as the period allows')
def _():
    w = X.pipeline({'F': (8, ['X']), 'G': (5, ['F']), 'H': (3, ['F', 'X'])}, 8)
    if w != {'F': 1, 'G': 2, 'H': 2}: return f'F 8, then G 5 and H 3, with a period of 8: F stands in stage 1, G and H in stage 2, got {w}'
    for _ in range(250):
        P = {}; names = ['x', 'y']
        for k in range(R.randint(1, 6)): P[f'p{k}'] = (R.randint(1, 9), R.sample(names, min(len(names), R.randint(1, 2)))); names.append(f'p{k}')
        T = R.randint(6, 16); items = list(P.items()); R.shuffle(items); got = X.pipeline(dict(items), T)
        def legal(S):
            f = {}
            for p, (t, I) in P.items():
                if any(i in P and S[i] > S[p] for i in I): return f'an input of {p} comes from a later stage'
                f[p] = t + max([f[i] for i in I if i in P and S[i] == S[p]], default=0)
                if f[p] > T: return f'a path in stage {S[p]} takes {f[p]}'
        if any(t > T for t, _ in P.values()):
            if got is not None: return f'{P}, period {T}: one part is too slow, so None'
            continue
        if not isinstance(got, dict) or set(got) != set(P) or any(type(s) is not int or s < 1 for s in got.values()): return f'{P}, period {T}: every part needs a stage 1, 2, ..., got {got}'
        e = legal(got)
        if e: return f'{P}, period {T}: {got}: {e}'
        k = max(got.values())
        if k > 1 and any(legal(dict(zip(P, S))) is None for S in itertools.product(range(1, k), repeat=len(P))): return f'{P}, period {T}: fewer than {k} stages are enough'
    return True

# ================================================================ part 3
def expr(d):
    if d == 0 or R.random() < .25: return R.choice([R.randint(-9, 99), R.choice('abcd'), R.choice('abcd')])
    return (R.choice(['+', '-', '*', '<', '<=', '==']), expr(d - 1), expr(d - 1))
def prog(d, k):
    S = []
    for _ in range(R.randint(1, 3)):
        r = R.random()
        if d and r < .3: S.append(('if', expr(2), prog(d - 1, k + 1), prog(d - 1, k + 1) if R.random() < .7 else []))
        elif d and r < .6: v = f'i{k}'; S += [('=', v, R.randint(0, 5)), ('while', R.choice([v, ('<', 0, v)]), prog(d - 1, k + 1) + [('=', v, ('-', v, 1))])]
        else: S.append(('=', R.choice('abcd'), expr(3)))
    return S
def w32(x): return (x + 2 ** 31) % 2 ** 32 - 2 ** 31
def ev(e, V):
    if isinstance(e, str): return V.get(e, 0)
    if isinstance(e, int): return e
    a, b = ev(e[1], V), ev(e[2], V); return {'+': w32(a + b), '-': w32(a - b), '*': w32(a * b), '<': int(a < b), '<=': int(a <= b), '==': int(a == b)}[e[0]]
def interpret(S, V, C):
    for s in S:
        if s[0] == '=': V[s[1]] = ev(s[2], V)
        elif s[0] == 'if': C[0] += 1; interpret(s[2] if ev(s[1], V) else s[3], V, C)
        else:
            C[1] += 1
            while ev(s[1], V): C[1] += 1; interpret(s[2], V, C)
def execute(code, V):
    at = {}; g = [R.randint(-999, 999) for _ in range(31)] + [0]; pc = n = branches = 0
    for i, c in enumerate(code):
        if c[0] == 'label':
            if c[1] in at: raise ValueError(f'the label {c[1]} appears twice')
            at[c[1]] = i
    F = {'ADD': lambda a, b: w32(a + b), 'SUB': lambda a, b: w32(a - b), 'MUL': lambda a, b: w32(a * b), 'CMPLT': lambda a, b: int(a < b), 'CMPLE': lambda a, b: int(a <= b), 'CMPEQ': lambda a, b: int(a == b)}
    while pc < len(code):
        c = code[pc]; pc += 1; n += c[0] != 'label'
        if n > 200000: raise RuntimeError('the compiled program doesn’t end')
        if c[0] == 'CMOVE': g[c[2]] = c[1]
        elif c[0] == 'LD': g[c[2]] = V.get(c[1], 0)
        elif c[0] == 'ST': V[c[2]] = g[c[1]]
        elif c[0] in F: g[c[3]] = F[c[0]](g[c[1]], g[c[2]])
        elif c[0] in ('BEQ', 'BNE'):
            branches += 1
            if (g[c[1]] == 0) == (c[0] == 'BEQ'): pc = at[c[2]]
        elif c[0] != 'label': raise ValueError(f'there is no instruction {c}')
        g[31] = 0
    return branches

def loops(S, V):
    # how often a loop is entered
    n = [0]
    def go(S):
        for s in S:
            if s[0] == '=': V[s[1]] = ev(s[2], V)
            elif s[0] == 'if': go(s[2] if ev(s[1], V) else s[3])
            else:
                n[0] += 1
                while ev(s[1], V): go(s[2])
    go(S); return n[0]

@check(3, 'compile_program: runs like the source, and loops with one branch')
def _():
    fixed = [[('=', 'a', ('-', 10, ('-', 'b', 3)))], [('while', ('<', 'a', 3), [('if', ('==', 'a', 1), [('=', 'b', 7)], []), ('=', 'a', ('+', 'a', 1))])], [('while', 0, [('=', 'a', 1)])], []]
    e = 'a'
    for _ in range(20): e = ('-', 1, e)
    fixed.append([('=', 'b', e)])
    for k in range(300):
        P = fixed[k] if k < len(fixed) else prog(2, 0); V = {v: R.randint(-5, 5) for v in 'abcd'}
        if k == 1: V['a'] = 0
        A = dict(V); C = [0, 0]; interpret(P, A, C); B = dict(V); br = execute(X.compile_program(P), B)
        A = {v: x for v, x in A.items() if x}; B = {v: x for v, x in B.items() if x}
        if A != B: return f'{str(P)[:160]} from {V}: the variables should end as {A}, and end as {B}'
        # an if may take two branches, a loop one to enter it and one for each test
        if br > 2 * C[0] + C[1] + loops(P, dict(V)): return f'{str(P)[:160]}: {br} branches were executed. Put the test behind the body, so that each pass executes one'
    return True
def simulate(T, bypass):
    # the five stages, cycle by cycle. A stage holds the place of an instruction, None (empty) or -1 (thrown away)
    if not T: return 0
    IF, RF, AL, ME, WB = 0, None, None, None, None; nxt = 1; t = 0; done = 0; last = len(T) - 1
    def ready(r, i):
        if r == 31: return True
        w = [j for j in range(i) if T[j][2] == r]
        if not w: return True
        j = w[-1]
        if j in (IF, RF): return False
        if j == AL: return bypass and T[j][0] != 'load'
        if j == ME: return bypass and T[j][0] != 'load'
        if j == WB: return bypass
        return True
    while True:
        t += 1
        if WB == last: return t
        stall = RF is not None and RF >= 0 and not all(ready(r, RF) for r in T[RF][1])
        if stall: WB, ME, AL = ME, AL, None; continue
        taken = RF is not None and RF >= 0 and T[RF][0] == 'taken'
        WB, ME, AL, RF = ME, AL, RF, (None if taken else IF)
        if taken: IF = nxt if nxt <= last else None; nxt += 1
        elif IF is not None and T[IF][0] == 'taken': IF = None  # what is fetched now will be thrown away
        else: IF = nxt if nxt <= last else None; nxt += 1
def trace(n, branches=True):
    out = []
    for _ in range(n):
        k = R.choice(['alu', 'alu', 'load', 'store'] + ['branch', 'taken'] * branches); r = [R.choice([1, 2, 3, 4, 31]) for _ in range({'alu': 2, 'load': 1, 'store': 2}.get(k, 1))]
        out.append((k, r, R.choice([1, 2, 3, 4, 31]) if k in ('alu', 'load') else R.choice([None, 31, 5]) if k in ('branch', 'taken') else None))
    return out

@check(3, 'cycles: against a pipeline that is simulated cycle by cycle')
def _():
    for T, b, w in [([], True, 0), ([('alu', [1, 2], 3)], False, 5), ([('alu', [1, 2], 3), ('alu', [3, 3], 4)], False, 9), ([('alu', [1, 2], 3), ('alu', [3, 3], 4)], True, 6), ([('load', [1], 3), ('alu', [3, 3], 4)], True, 8), ([('taken', [1], None), ('alu', [1, 1], 2)], True, 7)]:
        got = X.cycles(list(T), b)
        if got != w: return f'{T}, bypass {b}: {w} expected, got {got}'
    for _ in range(600):
        T = trace(R.randint(0, 12)); b = R.random() < .6; got, w = X.cycles(list(T), b), simulate(T, b)
        if got != w: return f'{T}, bypass {b}: {w} expected, got {got}'
    return True

def meaning(T, o):
    reg = {}; saw = {}; stores = []; loads = {}
    for i in o:
        k, r, w = T[i]; saw[i] = [reg.get(x) for x in r if x != 31]
        if k == 'load': loads[i] = len(stores)
        if k == 'store': stores.append(i)
        if w is not None and w != 31: reg[w] = i
    return saw, reg, stores, loads
@check(3, 'reorder: the fewest cycles without changing the result')
def _():
    for k in range(40):
        T = trace(R.choice([1, 3, 4, 5, 6]), False) if k else [('load', [1], 2), ('alu', [2, 2], 3), ('load', [1], 4), ('alu', [4, 4], 5)]; o = list(X.reorder(list(T))); n = len(T)
        if sorted(o) != list(range(n)): return f'{T}: every place once, got {o}'
        m = meaning(T, range(n))
        if meaning(T, o) != m: return f'{T}: the order {o} changes what is computed'
        best = min(simulate([T[i] for i in p], True) for p in itertools.permutations(range(n)) if meaning(T, p) == m); got = simulate([T[i] for i in o], True)
        if got != best: return f'{T}: {best} cycles are possible, and {o} takes {got}'
    return True

# ================================================================ part 4
@check(4, 'VirtualMemory: against a model that looks back over the whole history')
def _():
    for k in range(120):
        pb, F, L = R.choice([2, 4, 12]), R.randint(1, 5), R.randint(1, 4); vm = X.VirtualMemory(pb, F, L); hist = []; frame = {}; dirty = set(); flt = dw = tm = 0; tlb = set()
        for j in range(R.randint(1, 120)):
            v = R.randrange(R.choice([3, 7])); a = v << pb | R.randrange(1 << pb); wr = R.random() < .3
            recent = lambda S, n: sorted(S, key=lambda p: -max(i for i, q in enumerate(hist) if q == p))[:n]
            if v not in tlb: tm += 1
            if v not in frame:
                flt += 1
                if len(frame) == F: o = recent(frame, F)[-1]; f = frame.pop(o); dw += o in dirty; dirty.discard(o); tlb.discard(o)
                else: f = len(frame)
                frame[v] = f
            hist.append(v); tlb = set(recent(tlb | {v}, L)); dirty |= {v} if wr else set(); got = vm.access(a, wr); want = frame[v] << pb | a & (1 << pb) - 1
            if got != want: return f'pages of {1 << pb} bytes, {F} frames, pages {hist}: address {a:#x} is at {want:#x}, got {got}'
            c = (vm.faults, vm.disk_writes, vm.tlb_misses)
            if c != (flt, dw, tm): return f'{F} frames, {L} TLB entries, pages {hist}: (faults, disk writes, TLB misses) = {(flt, dw, tm)} expected, got {c}'
    return True

def run(tasks, order, offset):
    # tick by tick, the most important waiting task runs. Returns the longest time of each task
    H = math.lcm(*(t[0] for t in tasks)) if hasattr(math, 'lcm') else math.prod(t[0] for t in tasks); q = {i: [] for i in order}; worst = [0] * len(tasks); t = 0
    while t < H + max(offset) + max(x[0] for x in tasks):
        for i in order:
            if t >= offset[i] and (t - offset[i]) % tasks[i][0] == 0: q[i].append([t, tasks[i][1]])
        i = next((i for i in order if q[i]), None); t += 1
        if i is not None:
            q[i][0][1] -= 1
            if not q[i][0][1]: worst[i] = max(worst[i], t - q[i].pop(0)[0])
    if any(q[i] and t - q[i][0][0] > tasks[i][2] for i in order): return None
    return worst
@check(4, 'strong_order: against every order, tick by tick')
def _():
    fixed = [[(12, 7, 12), (9, 3, 9)], [(30, 5, 25), (40, 10, 20), (100, 10, 100)], [(5, 5, 5)]]; yes = 0
    for k in range(70):
        P = [2, 3, 4, 5, 6, 8, 10, 12, 15]; ts = fixed[k] if k < 3 else [(p, s, R.randint(s, p)) for p in R.choices(P, k=R.randint(1, 3)) for s in [R.randint(1, max(1, p // 2))]]
        got = X.strong_order(list(ts)); n = len(ts); good = {}
        for o in itertools.permutations(range(n)):
            w = run(ts, o, [0] * n)
            if w and all(x <= t[2] for x, t in zip(w, ts)): good[o] = w
        if not good:
            if got is not None: return f'{ts}: no order meets all deadlines, got {got}'
            continue
        yes += 1
        if got is None: return f'{ts}: the order {min(good)} meets all deadlines, got None'
        o, w = tuple(got[0]), list(got[1])
        if o not in good: return f'{ts}: the order {o} misses a deadline'
        if w != good[o]: return f'{ts}, order {o}: the longest times are {good[o]}, got {w}'
        r = run(ts, o, [R.randrange(t[0]) for t in ts])
        if any(a > b for a, b in zip(r, w)): return f'{ts}: other starting times are worse than {w}'
    return True

@check(4, 'Coherent: states and counts, against a model of the copies')
def _():
    for k in range(200):
        n = R.randint(1, 4); C = X.Coherent(n); copies = {}; changed = {}; alone = {}; m = inv = up = mw = 0; log = []
        for _ in range(R.randint(1, 40)):
            c, l, wr = R.randrange(n), R.choice([64, 128]), R.random() < .4; S = copies.setdefault(l, set()); had = c in S; log.append(('write' if wr else 'read', c, l))
            if not had: m += 1; mw += changed.get(l, False); changed[l] = False
            if wr: up += had and not alone[l]; inv += len(S - {c}); copies[l] = {c}; changed[l] = alone[l] = True; C.write(c, l)
            else:
                if not had: alone[l] = not S; S.add(c)
                C.read(c, l)
            for q in range(n):
                for x in copies:
                    w = 'I' if q not in copies[x] else 'M' if changed.get(x) else 'E' if alone[x] else 'S'
                    if C.state(q, x) != w: return f'after {log[-8:]} the line {x} is in state {w} in cache {q}, got {C.state(q, x)}'
            got = (C.misses, C.invalidations, C.upgrades, C.memory_writes)
            if got != (m, inv, up, mw): return f'after {log[-8:]} (misses, invalidations, upgrades, memory writes) = {(m, inv, up, mw)}, got {got}'
    return True

bad = sum(not ok for _, ok in results)
for p in (1, 2, 3, 4):
    r = [ok for q, ok in results if q == p]
    if r: print(f'part {p}: {sum(r)} of {len(r)}')
print('All checks pass.' if results and not bad else f'{bad} to go.')
sys.exit(1 if bad else 0)
