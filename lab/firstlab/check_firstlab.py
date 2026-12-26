# Checker for firstlab. Put it next to firstlab.py and run:
#   python3 check_firstlab.py 1                   (or 2, 3, or all)
#   python3 check_firstlab.py all --seed 12345    (repeat a run exactly)
# Needs Python 3.8 or later. Read it after you pass, not before. Your answers are compared with
# Python's own functions, with counts of your steps, and with what a finished tool writes. The gate is ten passing runs in a row.
import importlib.util, os, random, signal, sys, time

path = os.environ.get('FL_PATH', 'firstlab.py')
spec = importlib.util.spec_from_file_location('firstlab', os.path.abspath(path)); X = importlib.util.module_from_spec(spec); spec.loader.exec_module(X)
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
import calendar, collections, io, re, struct

@check(1, 'store: against real 8, 16, 32 and 64 bit variables')
def _():
    for bits, u, s in ((8, 'B', 'b'), (16, 'H', 'h'), (32, 'I', 'i'), (64, 'Q', 'q')):
        for n in [0, 1, -1, 2 ** bits, 2 ** bits - 1, 2 ** (bits - 1), 2 ** (bits - 1) - 1, -2 ** (bits - 1)] + [R.randrange(-2 ** 70, 2 ** 70) for _ in range(100)]:
            raw = (n & (1 << bits) - 1).to_bytes(bits // 8, 'little')
            for signed, f in ((False, u), (True, s)):
                w, g = struct.unpack('<' + f, raw)[0], X.store(n, bits, signed)
                if g != w: return f'store({n}, {bits}, {signed}): {w} expected, got {g}'
    return True if X.store(9, 3) == 1 and X.store(5, 3, True) == -3 else 'three bits: store(9, 3) is 1 and store(5, 3, True) is -3'

@check(1, 'cents: exact, and strict about what it accepts')
def _():
    for _ in range(500):
        c = R.randrange(10 ** R.randint(1, 18)); t = f'{c // 100}.{c % 100:02}'
        for a, w in ((t, c), (f'  {t} ', c), (str(c), c * 100), (f'{c}.{c % 10}', c * 100 + c % 10 * 10)):
            if X.cents(a) != w: return f'{a!r}: {w} expected, got {X.cents(a)}'
    for t in ('', ' ', '.', '.5', '5.', '1.234', '1,50', '-1', '+1', '1 2', '1.2.3', 'abc', '1e3', '1_000', '\u0663', '1.\u00b2', '1. 5', '$5'):
        try: g = X.cents(t)
        except ValueError: continue
        return f'{t!r} should raise ValueError, got {g}'
    return True

@check(1, 'days_in_month: against the calendar')
def _():
    for y in range(1580, 2420):
        for m in range(1, 13):
            w = calendar.monthrange(y, m)[1]
            if X.days_in_month(y, m) != w: return f'{y}-{m:02}: {w} expected, got {X.days_in_month(y, m)}'
    for m in (0, 13, -1):
        try: g = X.days_in_month(2000, m)
        except ValueError: continue
        return f'month {m} should raise ValueError, got {g}'
    return True

@check(1, 'ask_until: as often as necessary, never more')
def _():
    for tries in range(0, 6):
        for good_at in range(0, 8):
            asked, tested = [], []
            def ask(): asked.append(1); return 0 if len(asked) - 1 == good_at else -len(asked)
            def good(a): tested.append(a); return a == 0
            g = X.ask_until(ask, good, tries); w = 0 if good_at < tries else None; k = min(tries, good_at + 1)
            what = f'{tries} tries, and answer number {good_at + 1} is good'
            if g != w or (g is None) != (w is None): return f'{what}: {w!r} expected, got {g!r}'
            if len(asked) != k: return f'{what}: {k} questions expected, got {len(asked)}'
            if len(tested) != k: return f'each answer should be tested once: {k} answers, {len(tested)} tests'
    return True

# ================================================================ part 2
BITS = ['a', 'b', 'Zoe', "don't", "'", "''", ' ', '  ', '\n', '\t', '.', ',', '5', '-', 'caf\u00e9', '\u00c9', '\U0001F602', 'the', 'The', "o'", "'n", '7up', '_']
def text(k): return ''.join(R.choice(BITS) for _ in range(R.randint(0, k)))

@check(2, 'count_text: like wc')
def _():
    for t in ['', '\n', 'a', 'a\n', 'a b\nc', '\u00e9'] + [text(30) for _ in range(300)]:
        w = (len([c for c in t if c == '\n']), len(re.findall(r'\S+', t)), len(t.encode())); g = tuple(X.count_text(t))
        if g != w: return f'{t!r}: {w} expected, got {g}'
    return True

def plain(t): return [m.lower() for m in re.findall(r"[^\W\d_]+(?:'[^\W\d_]+)*", t)]
@check(2, 'words: letters, and apostrophes between letters')
def _():
    for t in ["Don't stop, it's 5 o'clock!", '', "'", "'tis", "dogs'", "rock 'n' roll", "a''b", "a'5", "5'a", 'x', "a'b'c"] + [text(12) for _ in range(1500)]:
        w, g = plain(t), list(X.words(t))
        if g != w: return f'{t!r}: {w} expected, got {g}'
    return True

@check(2, 'top: the order, ties, and speed')
def _():
    for _ in range(300):
        L = [R.choice('abcdefgh') * R.randint(1, 2) for _ in range(R.randint(0, 40))]; n = R.randint(0, 12); keep = list(L)
        w = sorted(collections.Counter(L).items(), key=lambda p: (-p[1], p[0]))[:n]; g = [tuple(p) for p in X.top(L, n)]
        if g != w: return f'the {n} most frequent in {L}: {w} expected, got {g}'
        if L != keep: return 'the list that was passed in has been changed'
    L = [str(R.randrange(50000)) for _ in range(200000)]; t = time.time(); X.top(L, 10); t = time.time() - t
    return True if t < 5 else f'200,000 items took {t:.1f} s. Do you go through the whole list for each item?'

def chart(P, width):
    room, most = max([len(a) for a, _ in P], default=0), max([b for _, b in P], default=1)
    return [' ' * (room - len(a)) + a + ' ' + '#' * (b * width // most or 1) + ' ' + str(b) for a, b in P]
@check(2, 'bars: aligned, scaled, never empty')
def _():
    for P, width in [([], 10), ([('a', 1)], 1), ([('a', 1000), ('bb', 1)], 10)] + [([('x' * R.randint(1, 6), R.randint(1, 50)) for _ in range(R.randint(0, 8))], R.randint(1, 40)) for _ in range(300)]:
        w, g = chart(P, width), list(X.bars(P, width))
        if g != w: return f'bars({P}, {width}): {w} expected, got {g}'
    return True

# ================================================================ part 3
@check(3, 'options: right calls')
def _():
    for a, w in (([], (10, 40, [])), (['f'], (10, 40, ['f'])), (['-n', '3', 'f', '-w', '7', 'g'], (3, 7, ['f', 'g'])), (['-n', '3', '-n', '4'], (4, 40, [])), (['-'], (10, 40, ['-'])),
                 (['-n', '2', '--', '-n', '-x', '--'], (2, 40, ['-n', '-x', '--'])), (['--'], (10, 40, [])), (['-w', '007'], (10, 7, [])), (['f', '--', 'g'], (10, 40, ['f', 'g'])), (['', 'a b'], (10, 40, ['', 'a b']))):
        keep = list(a); n, width, files = X.options(a)
        if (n, width, list(files)) != w: return f'{keep}: {w} expected, got {(n, width, files)}'
        if a != keep: return 'the list that was passed in has been changed'
    return True

@check(3, 'options: wrong calls raise Usage')
def _():
    for a in (['-x'], ['-n'], ['-w'], ['f', '-n'], ['-n', '0'], ['-n', '-5'], ['-n', 'ten'], ['-n', ''], ['-n', '1.5'], ['-w', '\u0663'], ['-n', '\u00b2'], ['--help'], ['-n5'], ['-n', ' 3'], ['-n', '--']):
        try: g = X.options(list(a))
        except X.Usage as e:
            if not str(e): return f'{a}: the error should say what is wrong'
            continue
        return f'{a} should raise Usage, got {g}'
    return True

def run(args, files, stdin=''):
    out, err, seen = io.StringIO(), io.StringIO(), []
    class In(io.StringIO):
        def read(self, *a): seen.append('-'); return super().read(*a)
    def read(name):
        seen.append(name)
        if name not in files: raise OSError(name)
        return files[name]
    status = X.tally(list(args), In(stdin), out, err, read)
    return status, out.getvalue(), err.getvalue(), seen
def want(texts, n, width): return ''.join(x + '\n' for x in chart(sorted(collections.Counter(w for t in texts for w in plain(t)).items(), key=lambda p: (-p[1], p[0]))[:n], width))

@check(3, 'tally: files together, or standard input')
def _():
    for _ in range(300):
        F = {f'f{i}': text(40) for i in range(3)}; use = R.sample(sorted(F), R.randint(0, 3)); n, width, s = R.randint(1, 8), R.randint(1, 30), text(40)
        if use and R.random() < .3: use.append('-')
        g = run(['-n', str(n), '-w', str(width)] + use, F, s); T = [s if u == '-' else F[u] for u in use or ['-']]; w = want(T, n, width)
        if g[:3] != (0, w, ''): return f'the texts {T}: status 0 and {w!r} expected, got {g[:3]}'
    a = run(['a', 'b'], {'a': 'left', 'b': 'right'})
    return True if a[1] == want(['left right'], 10, 40) else f"the files 'left' and 'right' hold two words: got {a[1]!r}"

@check(3, 'tally: a missing file, and a wrong call')
def _():
    g = run(['a', 'gone', 'b'], {'a': 'x x', 'b': 'y'})
    if g[0] != 1 or g[2] != 'tally: gone: cannot read\n': return f"status 1 and 'tally: gone: cannot read' on stderr expected, got {g[0]} and {g[2]!r}"
    if g[1] != want(['x x y'], 10, 40): return f'the other files should still count, got {g[1]!r}'
    g = run(['gone'], {}, 'not me')
    if g[0] != 1 or g[1] or '-' in g[3]: return f'if the only file is missing: status 1, nothing on stdout, and stdin is left alone. Got {g[0]}, {g[1]!r}'
    for a in (['-n', '0', 'a'], ['a', '-z'], ['-w']):
        g = run(a, {'a': 'x'}, 'y')
        if g[0] != 2 or g[1] or not g[2].startswith('tally: ') or g[2].count('\n') != 1 or not g[2].endswith('\n'): return f'{a}: status 2, nothing on stdout, one line on stderr that begins with "tally: ". Got {g[:3]}'
        if g[3]: return f'{a}: a wrong call should read nothing, but it read {g[3]}'
    return True

bad = sum(not ok for _, ok in results)
for p in (1, 2, 3):
    r = [ok for q, ok in results if q == p]
    if r: print(f'part {p}: {sum(r)} of {len(r)}')
print('All checks pass.' if results and not bad else f'{bad} to go.')
sys.exit(1 if bad else 0)
