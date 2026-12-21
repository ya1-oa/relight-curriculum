# Checker for dslab. Put it next to dslab.py and run:
#   python3 check_dslab.py 1          (or 2, 3, 4, or all)
#   python3 check_dslab.py all --seed 12345   (repeat a run exactly)
# Needs Python 3.8 or later. Read it after you pass, not before. The randomised checks draw new operation
# sequences and keys every run; the gate is ten passing runs in a row with new seeds.
import importlib.util, math, os, random, signal, sys, time

path = os.environ.get('DS_PATH', 'dslab.py')
spec = importlib.util.spec_from_file_location('dslab', os.path.abspath(path)); X = importlib.util.module_from_spec(spec); spec.loader.exec_module(X)
args = sys.argv[1:]; part = next((a for a in args if a in ('1', '2', '3', '4', 'all')), 'all')
SEED = int(args[args.index('--seed') + 1]) if '--seed' in args else int(time.time() * 1000) % 2147483647
print(f'seed {SEED}')
R = random.Random(SEED)
results = []
class Slow(Exception): pass
def _alarm(*_): raise Slow('took more than 20 seconds')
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

# ---------------------------------------------------------------- part 1
if want(1):
    def t_da_basic():
        d = X.DynamicArray(); ref = []
        for _ in range(3000):
            r = R.random()
            if r < 0.55 or not ref:
                x = R.random(); d.insert_last(x); ref.append(x)
            elif r < 0.8:
                if d.delete_last() != ref.pop(): return 'delete_last returned the wrong item'
            elif r < 0.9:
                i = R.randrange(len(ref)); x = R.random(); d.set_at(i, x); ref[i] = x
            else:
                i = R.randrange(len(ref))
                if d.get_at(i) != ref[i]: return f'get_at({i}) is wrong'
            if len(d) != len(ref): return 'len is wrong'
        for bad in (len(ref), -1):
            try: d.get_at(bad); return f'get_at({bad}) must raise IndexError'
            except IndexError: pass
        if not isinstance(d.A, list) or d.capacity() != len(d.A): return 'keep the items in the list self.A'
        return True
    check(1, 'the sequence operations: get_at, set_at, insert_last and delete_last against a Python list', t_da_basic)

    def t_da_amortized():
        d = X.DynamicArray(); ops = 0
        for i in range(10000):
            d.insert_last(i); ops += 1
            if d.capacity() > 2 * max(1, len(d)) + 2: return f'after {len(d)} inserts the capacity is {d.capacity()}: space must stay Θ(n)'
        if d.copies > 3 * ops: return f'{ops} inserts copied {d.copies} items; doubling keeps this under 3 per insert'
        if d.copies < ops // 2: return f'only {d.copies} copies for {ops} inserts: count every item moved to a new array'
        for _ in range(9990): d.delete_last(); ops += 1
        if d.capacity() > 4 * max(1, len(d)) + 4: return f'with {len(d)} items left the capacity is still {d.capacity()}: shrink when under a quarter full'
        d = X.DynamicArray()
        for i in range(1024): d.insert_last(i)
        before = d.copies
        for _ in range(500): d.insert_last(0); d.delete_last(); d.delete_last()
        if d.copies - before > 4 * 1024: return f'inserts and deletes around a resize point copied {d.copies - before} items: it thrashes (shrink to half full when under a quarter full)'
        for _ in range(30):
            d = X.DynamicArray(); n = 0; ops = 0
            for _ in range(R.randint(1000, 5000)):
                if R.random() < 0.6 or n == 0: d.insert_last(0); n += 1
                else: d.delete_last(); n -= 1
                ops += 1
            if d.copies > 4 * ops + 8: return f'a random mix of {ops} operations copied {d.copies} items; amortized O(1) allows about 4 per operation'
        return True
    check(1, 'amortized O(1): copies per operation stay bounded, space stays Θ(n), no thrashing at a boundary', t_da_amortized)

# ---------------------------------------------------------------- part 2
if want(2):
    def t_ht_basic():
        t = X.HashTable(random.Random(R.random())); ref = {}
        for _ in range(20000):
            k = R.randrange(1, 5000); r = R.random()
            if r < 0.5: v = R.random(); t.insert(k, v); ref[k] = v
            elif r < 0.75:
                if k in ref:
                    if t.delete(k) != ref.pop(k): return 'delete returned the wrong value'
                else:
                    try: t.delete(k); return f'delete({k}) of an absent key must raise KeyError'
                    except KeyError: pass
            elif t.find(k) != ref.get(k): return f'find({k}) should be {ref.get(k)}'
            if t.n != len(ref): return 'n is wrong'
        if sum(t.chain_lengths()) != len(ref): return 'the chains must hold exactly the stored keys'
        return True
    check(2, 'the set operations: insert, find and delete against a Python dict', t_ht_basic)

    def t_ht_load():
        t = X.HashTable(random.Random(R.random()))
        for k in range(1, 30001):
            t.insert(k * 7919, k)
            if k % 97: continue
            m = len(t.chain_lengths())
            if t.n >= 8 and not (t.n / m <= 1.0 and t.n / m >= 0.25): return f'with {t.n} keys and {m} chains the load factor is {t.n / m:.2f}: keep it between 1/4 and 1'
        for k in range(1, 29990): t.delete(k * 7919)
        m = len(t.chain_lengths())
        if t.n >= 8 and t.n / m < 0.25 or m > 64: return f'after deletes, {t.n} keys in {m} chains: shrink the table'
        return True
    check(2, 'resizing: the load factor stays between 1/4 and 1 as the table grows and shrinks', t_ht_load)

    def t_ht_universal():
        # Keys that all collide under k mod m for any m that divides 2**20: a fixed division hash fails here.
        n = 4096
        for trial in range(3):
            t = X.HashTable(random.Random(R.random()))
            keys = [k << 20 for k in range(1, n + 1)]
            for k in keys: t.insert(k, 1)
            L = t.chain_lengths(); m = len(L)
            mean_probe = sum(l * l for l in L) / n
            if max(L) > 40 or mean_probe > 12: return f'{n} keys that are multiples of 2**20 gave a longest chain of {max(L)} and an average chain of {mean_probe:.1f} per lookup: draw a and b at random'
        seen = set()
        for s in range(6):
            t = X.HashTable(random.Random(s * 1000 + R.randrange(1000)))
            t.insert(12345, 1); seen.add(tuple(t.h(k) for k in range(1, 40)))
        if len(seen) < 4: return 'different random generators should give different hash functions'
        r = random.Random(7); t = X.HashTable(r)
        if not all(0 <= t.h(k) < len(t.chain_lengths()) for k in range(1000)): return 'h(k) must be in [0, m)'
        return True
    check(2, 'universal hashing: keys that defeat k mod m still spread out; each table draws its own function', t_ht_universal)

# ---------------------------------------------------------------- part 3
def is_heap(Q): return all(Q[(i - 1) // 2] >= Q[i] for i in range(1, len(Q)))
if want(3):
    def t_heap_ops():
        Q = []; ref = []; sw = [0]
        for _ in range(5000):
            if R.random() < 0.6 or not ref:
                x = R.randint(0, 1000); X.heap_push(Q, x, sw); ref.append(x)
            else:
                got = X.heap_pop(Q, sw); mx = max(ref); ref.remove(mx)
                if got != mx: return f'heap_pop returned {got}, the maximum was {mx}'
            if not is_heap(Q): return 'the max-heap property is broken after an operation'
        n = 4096; Q = []; sw = [0]
        for i in range(n): X.heap_push(Q, i, sw)
        if sw[0] > n * 13: return f'{n} increasing pushes made {sw[0]} swaps; each is O(log n)'
        if sw[0] < n * 5: return f'{n} increasing pushes made only {sw[0]} swaps: count every swap in swaps[0]'
        return True
    check(3, 'push and pop keep the max-heap property; each push costs O(log n) swaps', t_heap_ops)

    def t_build():
        for n in [0, 1, 2, 3, 10, 1000, 2 ** 14 - 1, 2 ** 14 + 5]:
            A = list(range(n)); R.shuffle(A) if n < 1000 else None; sw = [0]
            X.build_heap(A, sw)
            if sorted(A) != list(range(n)) or not is_heap(A): return f'build_heap on {n} items did not produce a max-heap of the same items'
            if sw[0] > 2 * n: return f'build_heap on {n} increasing items made {sw[0]} swaps: that is not linear (heapify down from the bottom)'
        return True
    check(3, 'build_heap in linear time: at most 2n swaps even on increasing input', t_build)

    def t_heapsort():
        for _ in range(30):
            n = R.randint(0, 3000); A = [R.randint(-50, 50) for _ in range(n)]; ref = sorted(A); B = A; sw = [0]
            X.heap_sort(B, sw)
            if B is not A or A != ref: return f'heap_sort must sort the list in place (n = {n})'
            if n > 100 and sw[0] > 3 * n * math.log2(n): return f'heap_sort made {sw[0]} swaps on {n} items; O(n log n) allows about {int(2 * n * math.log2(n))}'
            if n > 100 and sw[0] < n: return 'heap_sort must count its swaps'
        return True
    check(3, 'heap sort: in place, correct, O(n log n) swaps', t_heapsort)

# ---------------------------------------------------------------- part 4
class Key:
    count = 0
    def __init__(self, v): self.v = v
    def __lt__(self, o): Key.count += 1; return self.v < o.v
    def __le__(self, o): Key.count += 1; return self.v <= o.v
    def __gt__(self, o): Key.count += 1; return self.v > o.v
    def __ge__(self, o): Key.count += 1; return self.v >= o.v
    def __eq__(self, o): Key.count += 1; return self.v == o.v
    def __hash__(self): return hash(self.v)
def hide(fn):
    def run():
        saved = {k: X.__dict__.get(k) for k in ('sorted', 'heapq')}
        def nope(*a, **k): raise RuntimeError('sorted() and heapq are off limits in part 4')
        X.sorted = nope
        if 'heapq' in X.__dict__: X.heapq = None
        try: return fn()
        finally:
            for k, v in saved.items():
                if v is None: X.__dict__.pop(k, None)
                else: X.__dict__[k] = v
    return run
def stable_sorted(A): return sorted(A, key=lambda x: x[0].v if isinstance(x[0], Key) else x[0])
if want(4):
    def t_merge():
        for n in [0, 1, 2, 3, 17, 1000, 4096]:
            A = [(Key(R.randint(0, max(1, n // 3))), i) for i in range(n)]
            Key.count = 0; c = [0]
            out = X.merge_sort(A, c)
            if [(k.v, p) for k, p in out] != [(k.v, p) for k, p in stable_sorted(A)]: return f'merge_sort on {n} items is wrong or not stable'
            if n > 1 and Key.count > n * math.ceil(math.log2(n)): return f'merge_sort made {Key.count} key comparisons on {n} items; n·lg n is {n * math.ceil(math.log2(n))}'
            if c[0] != Key.count: return f'cmp_count says {c[0]}, but {Key.count} key comparisons were made'
        return True
    check(4, 'merge sort: stable, and at most n·⌈lg n⌉ key comparisons, counted honestly', hide(t_merge))

    def t_linear():
        for _ in range(40):
            n = R.randint(0, 400); u = R.choice([1, 5, n + 1, 3 * n + 2])
            A = [(R.randrange(u), i) for i in range(n)]
            if X.counting_sort(A) != stable_sorted(A): return f'counting_sort on {n} items with keys below {u} is wrong or not stable'
        big = [0]; real = X.counting_sort
        def watched(A, key=lambda x: x[0]):
            if A: big[0] = max(big[0], 1 + max(key(x) for x in A))
            return real(A, key)
        X.counting_sort = watched
        try:
            for _ in range(15):
                n = R.randint(2, 800); A = [(R.randrange(10 ** R.randint(1, 30)), i) for i in range(n)]
                big[0] = 0; out = X.radix_sort(A)
                if out != stable_sorted(A): return f'radix_sort on {n} items is wrong or not stable'
                if big[0] > n: return f'radix_sort on {n} items asked counting_sort for an array of {big[0]}: use base-n digits'
                if big[0] == 0: return 'radix_sort must sort its digits with counting_sort'
            A = [(R.randrange(10 ** 6), i) for i in range(1000)]; t0 = time.time(); X.radix_sort(A)
        finally: X.counting_sort = real
        if X.radix_sort([]) != []: return 'radix_sort([]) should be []'
        return True
    check(4, 'counting sort and radix sort: stable, and radix sort keeps counting sort’s array within n', hide(t_linear))

for p in sorted(set(p for p, _ in results)):
    rs = [ok for q, ok in results if q == p]; print(f'part {p}: {sum(rs)} of {len(rs)}')
print('all checks pass' if all(ok for _, ok in results) else 'some checks fail')
