# Checker for startlab. Put it next to startlab.py and run:
#   python3 check_startlab.py 1                   (or 2, 3, or all)
#   python3 check_startlab.py all --seed 12345    (repeat a run exactly)
# Needs Python 3.8 or later. Read it after you pass, not before. Your answers are compared with
# Python's own functions, with counts of your steps, and with the state of the robot's world. The gate is ten passing runs in a row.
import importlib.util, os, random, signal, sys, time

path = os.environ.get('ST_PATH', 'startlab.py')
spec = importlib.util.spec_from_file_location('startlab', os.path.abspath(path)); X = importlib.util.module_from_spec(spec); spec.loader.exec_module(X)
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
@check(1, 'to_base: against bin, oct and hex')
def _():
    for n, b, w, t in ((5, 2, 8, '00000101'), (255, 16, 1, 'FF'), (0, 2, 1, '0'), (0, 2, 4, '0000'), (72, 2, 8, '01001000')):
        if X.to_base(n, b, w) != t: return f'{n} in base {b} with {w} digits: {t!r} expected, got {X.to_base(n, b, w)!r}'
    for _ in range(500):
        n = R.randrange(1 << R.randint(1, 70))
        for b, f in ((2, 'b'), (8, 'o'), (16, 'X')):
            w = R.randint(1, 20); t = format(n, f).rjust(w, '0'); g = X.to_base(n, b, w)
            if g != t: return f'{n} in base {b} with {w} digits: {t!r} expected, got {g!r}'
        b = R.randint(3, 15)
        if int(X.to_base(n, b), b) != n: return f'{n} in base {b}: {X.to_base(n, b)!r} is another number'
    return True

@check(1, 'from_base: against int, and refusing what is no digit')
def _():
    for _ in range(500):
        b = R.randint(2, 16); t = ''.join(R.choice('0123456789abcdef'[:b] + '0123456789ABCDEF'[:b]) for _ in range(R.randint(1, 20)))
        if X.from_base(t, b) != int(t, b): return f'{t!r} in base {b}: {int(t, b)} expected, got {X.from_base(t, b)}'
    for t, b in (('', 2), ('102', 2), ('G', 16), ('8', 8), ('-1', 10), ('1 0', 2), ('1.5', 10)):
        try: g = X.from_base(t, b)
        except ValueError: continue
        return f'{t!r} in base {b} should raise ValueError, got {g}'
    return True

@check(1, 'utf8: against encode, for every length')
def _():
    edge = [0, 65, 0x7F, 0x80, 0x7FF, 0x800, 0xFFFD, 0x10000, 0x10FFFF, 0x1F602, 0xE9, 0x20AC]
    for c in edge + [R.randrange(0x80) for _ in range(50)] + [R.randrange(0x80, 0x800) for _ in range(200)] + [R.randrange(0x800, 0xD800) for _ in range(200)] + [R.randrange(0x10000, 0x110000) for _ in range(200)]:
        w = list(chr(c).encode()); g = list(X.utf8(c))
        if g != w: return f'character number 0x{c:X}: {[hex(x) for x in w]} expected, got {[x if not isinstance(x, int) else hex(x) for x in g]}'
    return True

def dump(d):
    out = []
    for i in range(0, len(d), 16):
        row = d[i:i + 16]; cells = [f'{b:02x}' for b in row] + ['  '] * (16 - len(row))
        out.append(f'{i:08x}  ' + ' '.join(cells[:8]) + '  ' + ' '.join(cells[8:]) + '  |' + ''.join(chr(b) if 31 < b < 127 else '.' for b in row) + '|')
    return out + [f'{len(d):08x}'] if d else []
@check(1, 'hexdump: line by line like the Unix command')
def _():
    cases = [b'', b'HI!', b'Hello, world\n', bytes(range(256)), b'12345678', b'123456789', b'x' * 16, b'x' * 17] + [bytes(R.randrange(256) for _ in range(R.randint(0, 70))) for _ in range(200)]
    for d in cases:
        w, g = dump(d), list(X.hexdump(d))
        for a, b in zip(w, g):
            if a != b: return f'for {d[:20]!r}: expected {a!r}, got {b!r}'
        if len(w) != len(g): return f'for {d[:20]!r}: {len(w)} lines expected, got {len(g)}'
    return True

# ================================================================ part 2
def book(n): return sorted({''.join(R.choice('abcdefghijklmnopqrstuvwxyz') for _ in range(6)) for _ in range(n)})
def search(f, limit, what):
    sizes = list(range(0, 18)) + [R.randint(18, 300) for _ in range(12)] + [1000]
    for size in sizes:
        B = book(size); n = len(B)
        names = [(x, i) for i, x in enumerate(B)] if n < 40 else [(B[i], i) for i in [0, 1, n // 2, n - 2, n - 1] + [R.randrange(n) for _ in range(20)]]
        gone = ['', '~'] + [x + 'a' for x in R.sample(B, min(n, 12))]
        for name, w in names + [(x, None) for x in gone]:
            seen = []
            def look(i):
                if not 0 <= i < n: raise IndexError(f'the book has the pages 0 to {n - 1}, and you looked at page {i}')
                seen.append(i); return B[i]
            g = f(look, n, name)
            if g != w: return f'{n} pages, looking for {"the name on page " + str(w) if w is not None else "a name that is missing"}: got {g}'
            m = limit(n, w, sum(x < name for x in B))
            if len(seen) > m: return f'{n} pages, {"page " + str(w) if w is not None else "a missing name"}: {what}, so at most {m} looks, got {len(seen)}'
    return True

@check(2, 'page_by_page: right, and no further than necessary')
def _(): return search(X.page_by_page, lambda n, w, before: min(before + 1, n), 'stop as soon as the answer is clear')
@check(2, 'two_at_a_time: right, with about half the looks')
def _(): return search(X.two_at_a_time, lambda n, w, before: n // 2 + 2, 'every second page')
@check(2, 'tear_in_half: right, with very few looks')
def _(): return search(X.tear_in_half, lambda n, w, before: n.bit_length(), 'halve the book each time')

# ================================================================ part 3
WAYS = [(1, 0), (0, 1), (-1, 0), (0, -1)]
def world(c, r, b=None, bag=0): w = X.Robot(c, r, b); w.bag = bag; return w
def where(w): return (w.x, w.y, w.dx, w.dy)
def lying(w): return {k: v for k, v in w.beepers.items() if v}

@check(3, 'turn_right and move_to_wall: from every place, in every direction')
def _():
    for c in range(1, 5):
        for r in range(1, 5):
            for x in range(1, c + 1):
                for y in range(1, r + 1):
                    for k, (dx, dy) in enumerate(WAYS):
                        w = world(c, r); w.x, w.y, w.dx, w.dy = x, y, dx, dy; X.turn_right(w)
                        if where(w) != (x, y) + WAYS[k - 1]: return f'turn_right at {(x, y)} facing {(dx, dy)}: ended with {where(w)}'
                        w = world(c, r); w.x, w.y, w.dx, w.dy = x, y, dx, dy; X.move_to_wall(w)
                        want = (c if dx > 0 else 1 if dx < 0 else x, r if dy > 0 else 1 if dy < 0 else y, dx, dy)
                        if where(w) != want: return f'move_to_wall in a world of {c} by {r}, from {(x, y)} facing {(dx, dy)}: {want} expected, got {where(w)}'
    return True

@check(3, 'lay_row: every place, also the last one, for every width')
def _():
    for c in range(1, 12):
        for extra in (0, 3):
            b = {(x, 1): R.randint(1, 3) for x in range(1, c + 1) if R.random() < .3}; w = world(c, R.randint(1, 3), b, c + extra); X.lay_row(w)
            want = {(x, 1): b.get((x, 1), 0) + 1 for x in range(1, c + 1)}
            if lying(w) != want: return f'a row of {c}: {want} expected, got {lying(w)}'
            if where(w) != (c, 1, 1, 0): return f'a row of {c}: the robot should end at the right end, facing east, got {where(w)}'
    return True

def towers(c, r): return {(x, y): R.choice((1, 1, 1, 2, 3)) for x in range(1, c + 1) for h in [R.choice((0, 0, r, R.randint(0, r)))] for y in range(1, h + 1)}
@check(3, 'collect_tower: any height, also none and up to the wall')
def _():
    for _ in range(400):
        c, r = R.randint(1, 6), R.randint(1, 6); b = towers(c, r); x = R.randint(1, c); bag = R.randint(0, 2); w = world(c, r, b, bag); w.x = x
        X.collect_tower(w); rest = {k: v for k, v in b.items() if k[0] != x}; mine = sum(v for k, v in b.items() if k[0] == x)
        if lying(w) != rest or w.bag != bag + mine: return f'a tower of {sum(k[0] == x for k in b)} places in a world with {r} rows: {mine} beepers expected in the bag, got {w.bag - bag}'
        if where(w) != (x, 1, 1, 0): return f'after a tower of {sum(k[0] == x for k in b)} places the robot should be back at {(x, 1)}, facing east. It is at {where(w)}'
    return True

@check(3, 'tidy: random worlds, from one column up')
def _():
    for t in range(400):
        c, r = (1, R.randint(1, 5)) if t < 20 else (R.randint(1, 9), R.randint(1, 6)); b = towers(c, r); w = world(c, r, b); X.tidy(w); n = sum(b.values())
        if lying(w) != ({(c, 1): n} if n else {}): return f'{n} beepers in a world of {c} by {r}: all should lie at {(c, 1)}, got {lying(w)} and {w.bag} in the bag'
        if where(w) != (1, 1, 1, 0): return f'a world of {c} by {r}: the robot should be back at (1, 1), facing east, got {where(w)}'
    return True

bad = sum(not ok for _, ok in results)
for p in (1, 2, 3):
    r = [ok for q, ok in results if q == p]
    if r: print(f'part {p}: {sum(r)} of {len(r)}')
print('All checks pass.' if results and not bad else f'{bad} to go.')
sys.exit(1 if bad else 0)
