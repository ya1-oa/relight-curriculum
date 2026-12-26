# Checker for memlab. Put it next to memlab.py and run:
#   python3 check_memlab.py 1                   (or 2, 3, or all)
#   python3 check_memlab.py all --seed 12345    (repeat a run exactly)
# Needs Python 3.8 or later. Read it after you pass, not before. Your answers are compared with
# Python's own functions, with the state of the memory, and with steps that were worked out by hand. The gate is ten passing runs in a row.
import importlib.util, os, random, signal, sys, time

path = os.environ.get('ME_PATH', 'memlab.py')
spec = importlib.util.spec_from_file_location('memlab', os.path.abspath(path)); X = importlib.util.module_from_spec(spec); spec.loader.exec_module(X)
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
import struct

def noise(k): return bytearray(R.randrange(256) for _ in range(k))
def fails(kind, f, *a):
    try: g = f(*a)
    except kind: return None
    return f'should raise {kind.__name__}, got {g!r}'

@check(1, 'put_int: four bytes, the lowest first, and nothing else')
def _():
    for n in [0, 1, -1, 255, 256, 72, 2 ** 31 - 1, -2 ** 31] + [R.randrange(-2 ** 31, 2 ** 31) for _ in range(300)]:
        M = noise(12); at = R.randint(0, 8); w = bytearray(M); w[at:at + 4] = struct.pack('<i', n); X.put_int(M, at, n)
        if M != w: return f'{n} at address {at} of 12 bytes: {list(w)} expected, got {list(M)}'
    for at in (-1, 9, 10, 11, 12, 40):
        M = noise(12); keep = bytearray(M); e = fails(IndexError, X.put_int, M, at, 5)
        if e: return f'address {at} of 12 bytes: {e}'
        if M != keep: return f'address {at} of 12 bytes: an error must not leave half a number behind'
    return True

@check(1, 'get_int: also negative numbers, and the edges of the memory')
def _():
    for _ in range(300):
        M = noise(12); at = R.randint(0, 8); w = struct.unpack_from('<i', M, at)[0]
        if X.get_int(M, at) != w: return f'the bytes {list(M[at:at + 4])}: {w} expected, got {X.get_int(M, at)}'
    for at in (-4, -1, 9, 12):
        e = fails(IndexError, X.get_int, noise(12), at)
        if e: return f'address {at} of 12 bytes: {e}'
    return True

@check(1, 'average: with its fraction, for n numbers and no more')
def _():
    for t in range(200):
        L = [72, 73, 33] if t == 0 else [R.randint(-1000, 1000) for _ in range(R.randint(1, 20))]; at = R.randint(0, 5)
        M = noise(at) + bytearray(struct.pack(f'<{len(L)}i', *L)) + noise(9); g = X.average(M, at, len(L))
        if abs(g - sum(L) / len(L)) > 1e-9: return f'the average of {L}: {sum(L) / len(L)} expected, got {g}'
    return fails(ValueError, X.average, noise(8), 0, 0) or fails(ValueError, X.average, noise(8), 0, -1) or True

def strings():
    for _ in range(300):
        a = R.randint(0, 6); s = bytes(R.randint(1, 255) for _ in range(R.choice((0, 1, 2, R.randint(0, 30))))); yield a, s, noise(a) + s + b'\0' + noise(R.randint(0, 9))
@check(1, 'length: up to the first 0, and not past the memory')
def _():
    for a, s, M in strings():
        g = X.length(M, a)
        if g != len(s): return f'memory {list(M)}, address {a}: {len(s)} expected, got {g}'
    for M, at in ((bytearray(b'abc'), 0), (bytearray(b'a\0bc'), 2), (bytearray(b'a\0'), 2), (bytearray(b'a\0'), -1)):
        e = fails(IndexError, X.length, M, at)
        if e: return f'memory {bytes(M)}, address {at}: {e}'
    return True

@check(1, 'copy: never past the room, always with a 0 at the end')
def _():
    for a, s, M in strings():
        size = R.randint(1, 12); to = len(M) + R.randint(0, 3); M = M + noise(20); w = bytearray(M); cut = s[:size - 1] + b'\0'; w[to:to + len(cut)] = cut
        g = X.copy(M, to, a, size); what = f'a string of {len(s)} bytes into a room of {size}'
        if M[:to] != w[:to] or M[to + size:] != w[to + size:]: return f'{what}: a byte outside of the room was changed'
        if M[to:to + len(cut)] != cut: return f'{what}: {list(cut)} expected in the room, got {list(M[to:to + len(cut)])}'
        if g != len(s): return f'{what}: the length of the whole string, {len(s)}, expected, got {g}'
    return True

# ================================================================ part 2
@check(2, 'upper: only a to z, only this string')
def _():
    for t in range(300):
        s = b"az`{AZ@[ it's 5!" if t == 0 else bytes(R.choice((R.randint(1, 255), R.randint(97, 122))) for _ in range(R.randint(0, 20))); a = R.randint(0, 4)
        M = noise(a) + s + b'\0' + b'after'; w = M[:a] + bytes(c - 32 if c in range(97, 123) else c for c in s) + b'\0after'; X.upper(M, a)
        if M != w: return f'{s!r}: {bytes(w[a:])!r} expected in memory, got {bytes(M[a:])!r}'
    return True

KNOWN = [("One fish. Two fish. Red fish. Blue fish.", "Before Grade 1")]
@check(2, 'grade: the formula, the rounding and both ends')
def _():
    seen = set()
    for t in range(3000):
        k = R.randint(1, 40); m = R.choice((3, 5, 7, 9, 12)); ws = [''.join(R.choice("abcXYZ'-7\u00e9") for _ in range(R.randint(1, m))) + R.choice(('', '', '', '', ',', '.', '!', '?')) for _ in range(k)]
        s = R.choice(('', ' ')) + R.choice((' ', '  ', '\n')).join(ws); L = 100 * len([c for c in s if c in 'abcXYZ']) / k; S = 100 * len([c for c in s if c in '.!?']) / k
        x = .0588 * L - .296 * S - 15.8
        if abs(x % 1 - .5) < 1e-6: continue
        g = int((x + .5) // 1); w = 'Before Grade 1' if g < 1 else 'Grade 16+' if g > 15 else f'Grade {g}'; seen.add(w); a = X.grade(s)
        if a != w: return f'{s[:80]!r}, L = {L:.1f}, S = {S:.1f}, index {x:.2f}: {w!r} expected, got {a!r}'
    if X.grade(KNOWN[0][0]) != KNOWN[0][1]: return f'{KNOWN[0][0]!r}: {KNOWN[0][1]!r} expected'
    return fails(ValueError, X.grade, '') or fails(ValueError, X.grade, ' \n') or (True if len(seen) > 12 else 'too few different grades were tested: run it again')

LOW, UP = 'abcdefghijklmnopqrstuvwxyz', 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
def turned(s, k): k %= 26; return s.translate(str.maketrans(LOW + UP, LOW[k:] + LOW[:k] + UP[k:] + UP[:k]))
@check(2, 'shift: around the end, and with any key')
def _():
    for t in range(500):
        s = 'Hi! xyz XYZ' if t < 60 else ''.join(R.choice(LOW + UP + " .,!7@[`{\u00e9") for _ in range(R.randint(0, 20))); k = t - 30 if t < 60 else R.choice((R.randint(-100, 100), R.randrange(10 ** 12)))
        if X.shift(s, k) != turned(s, k): return f'{s!r} with the key {k}: {turned(s, k)!r} expected, got {X.shift(s, k)!r}'
    return True

TEXTS = ['The train was late again, so the operator lit a second lamp and wrote the time on a card. Nobody came down the stairs that night.',
 'A program that nobody can explain is a program that nobody can repair. Read it line by line, and write down what you expect before you run it.',
 'We should meet at the old bridge after sunset. Bring the letters with you, and do not tell anyone where you are going.',
 'Most of the work was simple. She sorted the names, counted them twice, and found the mistake in the third column of the table.',
 'When the rain stopped, the children ran out of the house and looked for the small boat that they had left near the river in the morning.']
@check(2, 'crack: every key, for five messages')
def _():
    for t in TEXTS:
        for k in range(26):
            g = X.crack(turned(t, k))
            if tuple(g) != (k, t): return f'the key {k} for {t[:30]!r}...: found {g[0]}, with {g[1][:30]!r}...'
    return True

# ================================================================ part 3
def total(n):
    s = 0
    for i in range(n):
        s = s + i
    return s

def grow(x, times):
    a = [x]
    b = a

    for k in range(times):
        b.append(helper(k))
    return len(a)

def helper(k):
    y = k * 2
    return y

def fact(n):
    if n < 2:
        return 1
    m = fact(n - 1)
    return n * m

def broken(d):
    q = 10
    return q / d

def swap(a, b):
    a, b = b, a
    c = a
    return c

def want_total(n):
    S = [(1, {'n': n})]; s = 0; v = {'n': n, 's': 0}
    for i in range(n): S += [(2, dict(v)), (3, {**v, 'i': i})]; s += i; v = {'n': n, 's': s, 'i': i}
    return S + [(2, dict(v)), (4, dict(v)), (None, dict(v))], s
def want_grow(x, t):
    S = [(1, {'x': x, 'times': t}), (2, {'x': x, 'times': t, 'a': [x]})]; L = [x]; v = {'x': x, 'times': t, 'a': [x], 'b': [x]}
    for k in range(t): S += [(4, dict(v)), (5, {**v, 'k': k})]; L = L + [2 * k]; v = {**v, 'k': k, 'a': L, 'b': L}
    return S + [(4, dict(v)), (6, dict(v)), (None, dict(v))], len(L)
def want_fact(n):
    if n < 2: return [(1, {'n': n}), (2, {'n': n}), (None, {'n': n})], 1
    m = 1
    for i in range(2, n): m *= i
    v = {'n': n, 'm': m}; return [(1, {'n': n}), (3, {'n': n}), (4, v), (None, v)], n * m
def text(S): return [(l, {k: repr(x) for k, x in v.items()}) for l, v in S]

@check(3, 'steps: each line, with the values at that moment')
def _():
    for f, want, cases in ((total, want_total, [(0,), (1,), (3,), (R.randint(4, 30),)]), (grow, want_grow, [('q', 0), (1.5, 2), (7, R.randint(3, 12))]), (fact, want_fact, [(1,), (5,), (R.randint(6, 20),)])):
        for a in cases:
            w, r = want(*a); w = text(w); S, g = X.steps(f, a); S = [(l, dict(v)) for l, v in S]
            if g != r: return f'{f.__name__}{a}: the result {r!r} expected, got {g!r}'
            for i, (p, q) in enumerate(zip(w, S)):
                if p != q: return f'{f.__name__}{a}, step {i + 1}: {p} expected, got {q}'
            if len(S) != len(w): return f'{f.__name__}{a}: {len(w)} steps expected, got {len(S)}'
    return True

@check(3, 'steps: puts everything back, also after an error')
def _():
    def mine(*_): return None
    old = sys.gettrace()
    try:
        for f, a in ((total, (2,)), (broken, (0,))):
            sys.settrace(mine)
            try: X.steps(f, a); hit = False
            except ZeroDivisionError: hit = True
            now = sys.gettrace(); sys.settrace(None)
            if now is not mine: return f'after {f.__name__}{a}, sys.gettrace() should be what it was before'
            if hit != (f is broken): return 'an error in f has to reach the caller'
    finally: sys.settrace(old)
    return True

@check(3, 'changes: who changed what, and when')
def _():
    w = [(1, 's', None, '0'), (2, 'i', None, '0'), (2, 'i', '0', '1'), (3, 's', '0', '1'), (2, 'i', '1', '2'), (3, 's', '1', '3')]; g = [tuple(c) for c in X.changes(text(want_total(3)[0]))]
    if g != w: return f'total(3): {w} expected, got {g}'
    S = text([(1, {'a': 1, 'b': 2}), (2, {'a': 2, 'b': 1}), (3, {'b': 1, 'a': 2, 'c': 2}), (None, {'a': 2, 'b': 1, 'c': 2})]); w = [(1, 'a', '1', '2'), (1, 'b', '2', '1'), (2, 'c', None, '2')]; g = [tuple(c) for c in X.changes(S)]
    if g != w: return f'swap(1, 2): {w} expected, got {g}'
    S = text([(1, {'z': 1, 'y': 1}), (None, {'z': 2, 'y': 2})]); g = [tuple(c) for c in X.changes(S)]
    if g != [(1, 'y', '1', '2'), (1, 'z', '1', '2')]: return f'two changes in one step stand in alphabetical order, got {g}'
    return True if X.changes(S[:1]) == [] and X.changes([]) == [] else 'one step or none has no changes'

@check(3, 'counts: how often each line ran')
def _():
    for n in (0, 1, R.randint(2, 40)):
        w = {1: 1, 2: n + 1, 4: 1, **({3: n} if n else {})}; g = X.counts(text(want_total(n)[0]))
        if g != w: return f'total({n}): {w} expected, got {g}'
    return True

bad = sum(not ok for _, ok in results)
for p in (1, 2, 3):
    r = [ok for q, ok in results if q == p]
    if r: print(f'part {p}: {sum(r)} of {len(r)}')
print('All checks pass.' if results and not bad else f'{bad} to go.')
sys.exit(1 if bad else 0)
