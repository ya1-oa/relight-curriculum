r"""Checker for lsmlab. Put it next to lsmlab.py and run:
  python3 check_lsmlab.py 1            (or 2, 3, 4, or all)
  SEED=123 python3 check_lsmlab.py 3   (repeat a run)
Needs Python 3.8 or later. It writes no files: the disk is simulated. Read it after you pass."""
import itertools, os, random, struct, sys, time, zlib
import lsmlab as S
from lsmlab import Entry, order

SEED = int(os.environ.get("SEED") or time.time_ns() % 2**31)
R = random.Random(SEED)
part = next((a for a in sys.argv[1:] if a in ("1", "2", "3", "4", "all")), "all")
results = []
print("seed", SEED)


def check(p, name):
    def deco(f):
        if part not in ("all", str(p)): return f
        try: r = f(); ok = r is None; why = "" if ok else str(r)
        except RecursionError: ok, why = False, "RecursionError"
        except Exception as e: ok, why = False, f"{type(e).__name__}: {e}"
        results.append((p, ok)); print(f"{'pass' if ok else 'FAIL'}  [{p}] {name}{'  -- ' + why[:600] if why else ''}")
        return f
    return deco


def some(n, keys=None, tomb=.2, vmax=30):
    """n ordered entries with different seqs."""
    keys = keys or [bytes(R.choice(b"abc\0\xff") for _ in range(R.randint(0, 12))) for _ in range(max(1, n // 2))]
    q = R.sample(range(1, 50 * n + 2), n)
    return sorted((Entry(R.choice(keys), s, None if R.random() < tomb else R.randbytes(R.randint(0, vmax)) if hasattr(R, "randbytes") else bytes(R.randrange(256) for _ in range(R.randint(0, vmax)))) for s in q), key=order)


def refused(f, *a):
    try: f(*a)
    except ValueError: return True
    return False


# ------------------------------------------------------------------ part 1
@check(1, "varints")
def _():
    for n, h in ((0, "00"), (1, "01"), (127, "7f"), (128, "8001"), (300, "ac02"), (2**32, "8080808010"), (2**64 - 1, "ffffffffffffffffff01")):
        if S.varint(n) != bytes.fromhex(h): return f"{n} is {h}, got {S.varint(n).hex()}"
        if S.read_varint(b"xy" + bytes.fromhex(h) + b"\xff", 2) != (n, 2 + len(h) // 2): return f"reading {h} at place 2: got {S.read_varint(b'xy' + bytes.fromhex(h) + b'z', 2)}"
    for h in ("", "80", "ffff", "ffffffffffffffffff02", "8080808080808080808001", "80" * 50 + "01"):
        if not refused(S.read_varint, bytes.fromhex(h), 0): return f"{h or 'no bytes at all'} should be a ValueError"


@check(1, "a block: writing and reading")
def _():
    E = [Entry(b"lamp", 9, b"on"), Entry(b"lamp", 4, None), Entry(b"lantern", 300, b"")]; body = bytes.fromhex("000409036c616d706f6e" "04000400" "0205ac02016e7465726e"); w = body + struct.pack("<II", 0, 1); w += struct.pack("<I", zlib.crc32(w))
    if S.build_block(E) != w: return f"expected {w.hex()}, got {S.build_block(E).hex()}"
    for n in (0, 1, 15, 16, 17, 40, 300):
        E = some(n); b = S.build_block(E)
        if S.read_block(b) != E: return f"{n} entries didn't come back"
        k = (n + 15) // 16
        if struct.unpack("<I", b[-8:-4])[0] != k: return f"{n} entries need {k} places at the end"
        for i, p in enumerate(struct.unpack(f"<{k}I", b[len(b) - 8 - 4 * k:-8])):
            if b[p] != 0: return "an entry that stands at a listed place shares nothing with the key before it"
    E = [Entry(b"a" * 200 + b"%03d" % i, 1000 - i, b"v") for i in range(160)]
    if len(S.build_block(E)) > 5200: return f"keys with 200 equal bytes: the block has {len(S.build_block(E))} bytes, and about 3,100 are enough"


@check(1, "a block: damaged bytes")
def _():
    for _ in range(300):
        b = bytearray(S.build_block(some(R.randint(1, 40)))); k = R.random()
        if k < .4: b[R.randrange(len(b))] ^= 1 << R.randrange(8)
        elif k < .7: b = b[:R.randrange(len(b))]
        else:  # damage with a correct checksum
            b[-8:-4] = struct.pack("<I", R.choice([len(b), 2**31, 2**32 - 1])); b[-4:] = struct.pack("<I", zlib.crc32(b[:-4]))
        if not refused(S.read_block, bytes(b)): return f"accepted: {bytes(b).hex()[:200]}"
    for body in ("0301010161", "000901016161", "0001010961", "00", "000101"):  # shares more than there is, key too long, value too long, cut off
        b = bytes.fromhex(body) + struct.pack("<II", 0, 1); b += struct.pack("<I", zlib.crc32(b))
        if not refused(S.read_block, b): return f"the checksum is right, but the entry {body} isn't possible"


@check(1, "finding an entry in a block")
def _():
    for _ in range(150):
        E = some(R.choice([1, 5, 16, 33, 200])); b = S.build_block(E); K = list({e.key for e in E}) + [b"", b"b", b"zz", b"\xff" * 13]
        for _ in range(12):
            k = R.choice(K); q = R.choice([0, 2**63, R.choice(E).seq, R.choice(E).seq - 1, R.choice(E).seq + 1]); w = next((e for e in E if e.key == k and e.seq <= q), None)
            if S.find(b, k, q) != w: return f"key {k}, seq {q} among {len(E)} entries: expected {w}, got {S.find(b, k, q)}"
    E = [Entry(b"%07d" % i, i + 1, b"v" * 5) for i in range(60000)]; b = S.build_block(E); t = time.perf_counter(); S.read_block(b); whole = time.perf_counter() - t; t = time.perf_counter()
    for _ in range(50): i = R.randrange(60000); e = S.find(b, b"%07d" % i, 2**60)
    if e != E[i]: return "wrong entry in a large block"
    if time.perf_counter() - t > whole / 2: return "50 searches in 60,000 entries took longer than half of reading them all. Use the places at the end"


FILTER = "200a02a00008a80006"
@check(1, "the filter")
def _():
    f = S.make_filter([b"lamp", b"train", b"lamp"])
    if f.hex() != FILTER: return f"for lamp, train and lamp: expected {FILTER}, got {f.hex()}"
    K = [b"%d" % R.randrange(10**12) for _ in range(5000)]; f = S.make_filter(K)
    if not all(S.may_contain(f, k) for k in K): return "a key that is there was excluded. That must never happen"
    if S.make_filter(K + K) != f: return "a key that comes twice counts once"
    x = sum(S.may_contain(f, b"x%d" % i) for i in range(20000)) / 200
    if not .3 < x < 2: return f"{x:.2f}% of the absent keys pass. With 10 bits for each key it is about 1%"
    g = S.make_filter(K, 5)
    if len(g) > len(f) / 2 + 2 or g[-1] != 3 or S.make_filter(K, 1)[-1] != 1: return "bits_per_key is ignored"
    if not all(S.may_contain(g, k) for k in K): return "the number of bits for each key comes from the filter's last byte"


class Counted:
    def __init__(s, b): s.b = b; s.log = []
    def __call__(s, at, n):
        if at < 0 or n < 0 or at + n > len(s.b): s.log.append((at, n)); return s.b[max(0, at):max(0, at) + max(0, n)] if at < 2**62 else b""
        s.log.append((at, n)); return s.b[at:at + n]


@check(1, "a table")
def _():
    for n in (1, 10, 400, 1500):
        for size in (100, 1000, 4096):
            E = some(n); b = S.build_table(E, size); r = Counted(b); t = S.Table(r, len(b))
            if len(r.log) > 3: return f"opening took {len(r.log)} reads"
            r.log = []
            if list(t.entries()) != E: return "entries() doesn't give back what was written"
            L = [m for _, m in r.log]; ent = len(b)
            if len(L) != len(set(r.log)): return "a block was read twice"
            if n == 1500 and (max(L) > size + 400 or min(L[:-1]) < size): return f"with block_bytes={size} there are blocks from {min(L[:-1])} to {max(L)} bytes"
            r.log = []; it = t.entries(E[-1].key); next(it)
            if len(r.log) != 1: return "entries(start) should begin at the right block"
            r.log = []; it = t.entries(); next(it)
            if len(r.log) != 1: return "entries() should read a block only when it is needed"
            s = R.choice(E).key + b"\0"
            if list(t.entries(s)) != [e for e in E if e.key >= s]: return f"entries({s}) is wrong"
            for _ in range(60):
                k = R.choice(E).key; q = R.choice([R.choice(E).seq, 2**63, 0]); w = next((e for e in E if e.key == k and e.seq <= q), None); r.log = []; g = t.get(k, q)
                if g != w: return f"get({k}, {q}) in {n} entries with blocks of {size}: expected {w}, got {g}"
                if len(r.log) > 1: return f"get took {len(r.log)} reads. The index says which block it is"
            r.log = []
            for i in range(300):
                if t.get(b"none%d" % i, 2**63): return "found a key that isn't there"
            if len(r.log) > 30 and n > 1: return f"300 absent keys took {len(r.log)} reads. The filter should save nearly all"
    E = some(60); b = S.build_table(E, 200)
    for i in range(400):
        x = bytearray(b); j = R.randrange(len(b)) if i > 60 else len(b) - 1 - i; x[j] ^= 1 << R.randrange(8)
        if i % 8 == 7: x = x[:j]
        def use(): t = S.Table(Counted(bytes(x)), len(x)); [t.get(e.key, e.seq) for e in E]; list(t.entries())
        if not refused(use): return f"{'a missing end' if i % 8 == 7 else 'a changed bit'} at byte {j} of {len(b)} wasn't noticed"


# ------------------------------------------------------------------ part 2
@check(2, "merging")
def _():
    for _ in range(60):
        E = some(R.randint(1, 120)); k = R.randint(1, 7); runs = [[] for _ in range(k)]
        for e in E: R.choice(runs).append(e)
        if list(S.merge([iter(r) for r in runs])) != E: return "the merged sequence isn't in order, or not complete"
    if list(S.merge([])) != []: return "no runs give no entries"
    pulled = [0, 0, 0]
    def endless(j):
        for i in range(5000): pulled[j] += 1; yield Entry(b"%09d" % (3 * i + j), 1, b"v")
    got = list(itertools.islice(S.merge([endless(j) for j in range(3)]), 300))
    if [e.key for e in got] != [b"%09d" % i for i in range(300)]: return "three endless runs are merged wrongly"
    if max(pulled) > 103: return f"for 300 entries, {pulled} were taken from three runs. One in advance from each is enough"


def view(E, q, below):
    """What a reader with seq q sees of one key. If older tables may have the key, seeing nothing here means looking there."""
    e = next((e for e in E if e.seq <= q), None)
    return ("look below" if below else None) if e is None else e.value


def compacted(E, snaps, below):
    k = R.randint(1, 4); runs = [[] for _ in range(k)]
    for e in E: R.choice(runs).append(e)
    G = list(S.compact([iter(r) for r in runs], list(snaps), below))
    if any(g not in E for g in G) or G != sorted(set(G), key=order): return "the result has to be some of the entries, in order"
    readers = list(snaps) + [2**63]; by = {}
    for e in E: by.setdefault(e.key, ([], []))[0].append(e)
    for g in G: by[g.key][1].append(g)
    for key, (a, b) in by.items():
        w = below(key); want = [view(a, q, w) for q in readers]
        if [view(b, q, w) for q in readers] != want: return f"snapshots {list(snaps)}, older tables {'may' if w else 'can’t'} have the key: from {a} you kept {b}, and somebody sees something else now"
        idle = [g for g in b if all(next((e for e in a if e.seq <= q), None) != g for q in readers)]
        if idle: return f"snapshots {list(snaps)}: from {a} you kept {b}. Nobody sees {idle[0]}"
        if b and b[-1].value is None and not w: return f"snapshots {list(snaps)}, older tables can’t have the key: from {a} you kept {b}. The last deletion hides nothing"


@check(2, "compaction without snapshots")
def _():
    for _ in range(80):
        e = compacted(some(R.randint(1, 60), [b"a", b"b", b"c", b"dd"], .4), [], lambda k: True)
        if e: return e


@check(2, "deletions")
def _():
    for _ in range(80):
        e = compacted(some(R.randint(1, 60), [b"a", b"b", b"c", b"dd"], .5), [], lambda k: k in (b"a", b"dd")) or compacted(some(R.randint(1, 12), [b"a", b"b"], 1), [], lambda k: False)
        if e: return e


@check(2, "snapshots")
def _():
    for _ in range(400):
        E = some(R.randint(1, 14), [b"a", b"b"], .5); q = [e.seq for e in E]; s = sorted({max(0, R.choice(q) + R.choice([-1, 0, 0, 1])) for _ in range(R.randint(1, 4))}, reverse=R.random() < .5)
        e = compacted(E, s, R.choice([lambda k: True, lambda k: False, lambda k: k == b"a"]))
        if e: return e


@check(2, "compaction in small memory")
def _():
    n = [0]
    def endless():
        for i in range(9000): n[0] += 1; yield Entry(b"%09d" % (i // 3), 9 - i % 3, b"v")
    G = list(itertools.islice(S.compact([endless()], [], lambda k: False), 100))
    if [g.key for g in G] != [b"%09d" % i for i in range(100)] or any(g.seq != 9 for g in G): return "wrong entries from an endless run"
    if n[0] > 310: return f"{n[0]} entries were read to give 100, and about 300 are needed"


# ------------------------------------------------------------------ parts 3 and 4
class PowerCut(Exception): pass


class D(S.Disk):
    """Counts, and can lose its power in the middle of an operation."""
    def __init__(d, left=None): super().__init__(R); d.left = left; d.ops = d.wrote = d.tables = d.reads = d.got = d.syncs = 0; d.dead = False
    def step(d, half=None):
        if d.dead: raise PowerCut
        d.ops += 1
        if d.left is not None and d.ops > d.left:
            d.dead = True
            if half: half()
            raise PowerCut
    def append(d, n, b):
        b = bytes(b); d.step(lambda: S.Disk.append(d, n, b[:R.randint(0, len(b))])); S.Disk.append(d, n, b); d.wrote += len(b)
        if n.endswith(".sst"): d.tables += len(b)
    def sync(d, n): d.step(); S.Disk.sync(d, n); d.syncs += 1
    def rename(d, a, b): d.step(); S.Disk.rename(d, a, b)
    def delete(d, n): d.step(); S.Disk.delete(d, n)
    def sync_names(d): d.step(); S.Disk.sync_names(d); d.syncs += 1
    def read(d, n, p, l):
        if d.dead: raise PowerCut
        d.reads += 1; b = S.Disk.read(d, n, p, l); d.got += len(b); return b
    def crash(d, left=None): S.Disk.crash(d); d.dead = False; d.ops = 0; d.left = left


SMALL = dict(memory=300, table_bytes=400, block_bytes=120)
def key(n=40): return b"k%03d" % R.randrange(n)
def val(): return b"v%d" % R.randrange(10**6) * R.choice([1, 1, 2]) if R.random() < .95 else b""
def batch(n=40): return [(key(n), None if R.random() < .3 else val()) for _ in range(R.choice([1, 1, 1, 2, 6]))]
def put(m, C):
    for k, v in C:
        if v is None: m.pop(k, None)
        else: m[k] = v
def same(s, m, what, **kw):
    g = list(s.scan(**kw)); w = sorted(m.items())
    if g != w: d = next((a, b) for a, b in itertools.zip_longest(w, g) if a != b); return f"{what}: scan has {len(g)} pairs, and {len(w)} are right. First difference: expected {d[0]}, got {d[1]}"
    for k in list(m)[:40] + [key() for _ in range(10)] + [b"", b"zz"]:
        if s.get(k, **kw) != m.get(k): return f"{what}: get({k}) should be {m.get(k)}, got {s.get(k, **kw)}"
POL = ("leveled", "tiered")


@check(3, "like a dictionary, also after opening it again")
def _():
    for r in range(8):
        d = D(); p = POL[r % 2]; s = S.Store(d, policy=p, **SMALL); m = {}
        for i in range(400):
            C = batch(); s.write(C); put(m, C)
            if R.random() < .02: s = S.Store(d, policy=p, **SMALL)
            if i % 40 == 0:
                e = same(s, m, f"policy {p}, after {i + 1} writes")
                if e: return e
        a, b = sorted((key(), key())); w = [(k, v) for k, v in sorted(m.items()) if a <= k < b]
        if list(s.scan(a, b)) != w: return f"scan({a}, {b}): expected {len(w)} pairs, got {len(list(s.scan(a, b)))}"
        s = S.Store(d, policy=p, **SMALL); e = same(s, m, "opened again")
        if e: return e
        if not any(n.endswith(".sst") for n in d.names()): return "after 400 writes there should be tables, in files that end in .sst"
        s.put(b"big", b"x" * 5000)
        if s.get(b"big") != b"x" * 5000: return "a value that is larger than the memory's limit"


@check(3, "snapshots")
def _():
    for r in range(8):
        d = D(); s = S.Store(d, policy=POL[r % 2], **SMALL); m = {}; held = []
        for i in range(500):
            C = batch(); s.write(C); put(m, C)
            if R.random() < .03: held.append((s.snapshot(), dict(m)))
            if held and R.random() < .02: s.release(held.pop(R.randrange(len(held)))[0])
            if i % 60 == 0:
                for x, w in held:
                    e = same(s, w, "a snapshot, after later writes", snapshot=x)
                    if e: return e
        x, y = s.snapshot(), s.snapshot(); w = dict(m); s.release(x)
        for _ in range(150): C = batch(); s.write(C); put(m, C)
        e = same(s, w, "two snapshots of the same moment, and one was released", snapshot=y)
        if e: return e


@check(3, "scans while somebody writes")
def _():
    for r in range(10):
        d = D(); s = S.Store(d, policy=POL[r % 2], **SMALL); m = {}
        for _ in range(250): C = batch(150); s.write(C); put(m, C)
        w = sorted(m.items()); it = iter(s.scan()); late = iter(s.scan()); g = [next(it) for _ in range(R.randint(0, 10))]
        for _ in range(60):
            for _ in range(R.randint(1, 6)): s.write(batch(150))
            g += itertools.islice(it, 2)
        if g + list(it) != w: return "a scan that began before the writes must show the store as it was then"
        if list(late) != w: return "scan() was called before the writes, although nothing was taken from it until now"


@check(3, "a power cut at every step")
def _():
    n = 0
    for r in range(3):
        p = POL[r % 2]; script = [batch(25) for _ in range(90)]; k = R.randint(0, 3)
        while True:
            d = D(k); m = {}; new = None
            try:
                s = S.Store(d, policy=p, **SMALL)
                for C in script: new = dict(m); put(new, C); s.write(C); m = new; new = None
                break
            except PowerCut: pass
            d.crash(); n += 1; s = S.Store(d, policy=p, **SMALL); g = dict(s.scan())
            if g != m and g != new:
                lost = [x for x in m if x not in g and (new is None or x in new)]
                return f"power cut at step {k}: {'lost the finished write of ' + str(lost[0]) if lost else 'the store is neither as before nor as after the write that was cut off'}"
            m = g; C = batch(25); s.write(C); put(m, C); d.crash(); e = same(S.Store(d, policy=p, **SMALL), m, f"power cut at step {k}, opened, written, and another power cut")
            if e: return e
            k += 1 if r == 0 else R.randint(1, 6)
    if n < 100: return f"the disk was used in only {n} steps. Does write() sync?"


@check(3, "a power cut while it recovers from one")
def _():
    for r in range(40):
        p = POL[r % 2]; d = D(); s = S.Store(d, policy=p, **SMALL); m = {}
        for _ in range(R.randint(5, 60)): C = batch(); s.write(C); put(m, C)
        d.crash(R.randint(0, 6))
        for _ in range(6):
            try: S.Store(d, policy=p, **SMALL)
            except PowerCut: pass
            d.crash(R.randint(0, 10))
        d.crash(); e = same(S.Store(d, policy=p, **SMALL), m, "after several power cuts in a row while opening")
        if e: return e


@check(3, "one sync for each write")
def _():
    d = D(); s = S.Store(d, memory=10**6); n = d.syncs
    for i in range(50): s.put(b"a%d" % i, b"b")
    if d.syncs - n != 50: return f"50 writes took {d.syncs - n} syncs"
    n = d.syncs; s.write([(b"c%d" % i, b"d") for i in range(500)])
    if d.syncs - n != 1: return f"one write with 500 pairs took {d.syncs - n} syncs"
    s.write([(b"x", b"1"), (b"x", None), (b"y", None), (b"y", b"2"), (b"y", b"3")])
    if (s.get(b"x"), s.get(b"y")) != (None, b"3"): return "if a key comes twice in one write, the last one counts"
    if d.tables or any(x.endswith(".sst") for x in d.names()): return "below the memory limit there is no reason for a table"
    d.crash(); s = S.Store(d, memory=10**6)
    if (s.get(b"c499"), s.get(b"x"), s.get(b"y")) != (b"d", None, b"3"): return "after a power cut"


@check(3, "no files left behind")
def _():
    for r in range(12):
        d = D(R.randint(150, 500)); p = POL[r % 2]
        try:
            s = S.Store(d, policy=p, **SMALL)
            for _ in range(2000): s.write(batch())
            return "2,000 writes used the disk fewer than 500 times"
        except PowerCut: d.crash()
        for again in (0, 1):
            s = S.Store(d, policy=p, **SMALL); n = sum(map(len, s.levels())); t = [x for x in d.names() if x.endswith(".sst")]
            if len(t) != n: return f"levels() has {n} tables, and there are {len(t)} files that end in .sst"
            if sum(x.endswith(".log") for x in d.names()) > 1 or len(d.names()) > n + 4: return f"files that nobody needs: {d.names()}"
            for _ in range(80): s.write(batch())
        it = s.scan(); next(it, None)
        for _ in range(80): s.write(batch())
        del it
        for _ in range(80): s.write(batch())
        n = sum(map(len, s.levels())); t = [x for x in d.names() if x.endswith(".sst")]
        if len(t) != n: return f"after a scan that was given up: {n} tables in use, and {len(t)} files"


def load(policy, n=9000, keys=3000, seq=False, **kw):
    d = D(); s = S.Store(d, policy=policy, **kw); m = {}; u = 0
    for i in range(n):
        k = b"k%06d" % (i if seq else R.randrange(keys)); v = b"%020d" % R.randrange(10**20); s.put(k, v); m[k] = v; u += len(k) + len(v)
    return d, s, m, u


@check(4, "the shape of the levels")
def _():
    d = D(); s = S.Store(d, table_bytes=2000, memory=2000); 
    for i in range(7000):
        s.put(b"k%06d" % R.randrange(2500), b"%020d" % i)
        if i % 50: continue
        L = s.levels(); real = sorted(d.size(x) for x in d.names() if x.endswith(".sst"))
        if sorted(b for l in L for _, _, b in l) != real: return "levels() should list all tables with their sizes"
        if len(L[0]) > 3: return f"level 0 has {len(L[0])} tables after a write"
        for j, l in enumerate(L[1:], 1):
            if any(x[1] >= y[0] for x, y in zip(sorted(l), sorted(l)[1:])): return f"tables in level {j} overlap"
            if sum(x[2] for x in l) > 2000 * 4**j: return f"level {j} has {sum(x[2] for x in l)} bytes, and the limit is {2000 * 4**j}"
            if any(x[2] > 3600 for x in l): return f"a table in level {j} has {max(x[2] for x in l)} bytes, with table_bytes=2000"
        if any(a > b for l in L for a, b, _ in l): return "first key, last key, bytes"
    if len(L) < 3: return "after 7,000 writes there should be a level 2"
    d = D(); s = S.Store(d, policy="tiered", memory=2000)
    for i in range(6000):
        s.put(b"k%06d" % R.randrange(2500), b"%020d" % i)
        if i % 50 == 0 and any(len(l) > 3 for l in s.levels()): return "tiered: a level with 4 runs has to be merged into one run of the next"


@check(4, "reads for one key")
def _():
    for p in POL:
        d, s, m, u = load(p); K = R.sample(list(m), 1000); d.reads = 0
        if any(s.get(k) != m[k] for k in K): return "wrong value"
        if d.reads > 1060: return f"{p}: 1,000 keys that are there took {d.reads} reads. Newer tables without the key should cost almost nothing"
        d.reads = d.got = 0
        if any(s.get(k + b"x") for k in K): return "found a key that isn't there"
        if d.reads > 110: return f"{p}: 1,000 absent keys took {d.reads} reads"
        s = S.Store(d, policy=p); n = sum(map(len, s.levels())); d.reads = 0; s.get(K[0])
        if d.reads > 3: return "tables should stay open"


@check(4, "bytes written, and space")
def _():
    f = {}
    for p in POL:
        d, s, m, u = load(p, 16000, 4000); size = sum(d.size(x) for x in d.names() if x.endswith(".sst")); f[p] = (d.tables / u, size / sum(len(k) + len(v) for k, v in m.items()))
    if min(f[p][0] for p in POL) < .5: return "the tables don't contain what was written"
    if f["leveled"][0] > 8: return f"leveled: each byte was written to tables {f['leveled'][0]:.1f} times. About 5 are expected. Do you merge only the tables that overlap?"
    if f["tiered"][0] > 4: return f"tiered: each byte was written to tables {f['tiered'][0]:.1f} times. About 3 are expected"
    if f["tiered"][0] > f["leveled"][0]: return "tiered should write less than leveled"
    if f["leveled"][1] > 2.3: return f"leveled: the tables take {f['leveled'][1]:.1f} times the space of the data"
    worst = 0; d = D(); s = S.Store(d)
    for i in range(9000):
        b = d.tables; s.put(b"k%06d" % R.randrange(6000), b"%020d" % i); worst = max(worst, d.tables - b)
    if worst > 110000: return f"one write made the store write {worst} bytes of tables. A few tables at a time are enough"


@check(4, "keys that arrive in order")
def _():
    d, s, m, u = load("leveled", 9000, seq=True); f = d.tables / u
    if f > 1.6: return f"each byte was written {f:.1f} times. Tables that overlap with nothing can move down as they are"
    return same(s, m, "keys in order")


SPACE = {"leveled": 1.85, "tiered": 1.6}
@check(4, "snapshots cost space, and give it back")
def _():
    for p in POL:
        d = D(); s = S.Store(d, policy=p); size = lambda: sum(d.size(x) for x in d.names() if x.endswith(".sst")); held = []; m = {}
        def more(n):
            for _ in range(n): k = b"k%05d" % R.randrange(800); v = b"%030d" % R.randrange(10**20); s.put(k, v); m[k] = v
        for _ in range(20): more(1200); held.append((s.snapshot(), dict(m)))
        for x, w in held[::6]:
            if dict(s.scan(snapshot=x)) != w: return f"{p}: a snapshot shows something else now"
        for x, _ in held: s.release(x)
        
        for i in R.sample(range(10000), 10000): k = b"k%05dx%d" % (i % 800, i); v = b"%026d" % i; s.put(k, v); m[k] = v
        u = size() / sum(len(k) + len(v) for k, v in m.items())
        
        if u > SPACE[p]: return f"{p}: the snapshots are released and 10,000 new keys were written all over the range, and the tables still take {u:.1f} times the space of the data"
        if dict(s.scan()) != m: return "wrong pairs"
        for k in m: s.delete(k)
        for i in range(6000): s.put(b"k%05d" % (i % 3), b"%030d" % i)
        if [k for k, _ in s.scan()] != [b"k00000", b"k00001", b"k00002"]: return "deleted keys came back"


@check(4, "a queue: written, read, deleted")
def _():
    for p in POL:
        d = D(); s = S.Store(d, policy=p)
        for i in range(12000):
            s.put(b"job%07d" % i, b"%020d" % i)
            if i >= 20: s.delete(b"job%07d" % (i - 20))
        if [k for k, _ in s.scan()] != [b"job%07d" % i for i in range(11980, 12000)]: return "20 jobs are left"
        n = sum(d.size(x) for x in d.names() if x.endswith(".sst"))
        if n > 14000: return f"{p}: 20 jobs are left, and the tables have {n} bytes. A deletion that hides nothing any more has to go"


@check(4, "short scans")
def _():
    for p in POL:
        d, s, m, u = load(p); w = sorted(m.items()); d.reads = d.got = 0
        for _ in range(50):
            i = R.randrange(len(w) - 20)
            if list(itertools.islice(s.scan(w[i][0]), 10)) != w[i:i + 10]: return "wrong pairs"
        if d.got > 50 * 7000: return f"{p}: 10 neighbours cost {d.got // 50} bytes of reading, and one block for each run that can have them is enough"


for p in (1, 2, 3, 4):
    r = [ok for q, ok in results if q == p]
    if r: print(f"part {p}: {sum(r)} pass, {len(r) - sum(r)} fail")
bad = [1 for _, ok in results if not ok]
print("All checks pass." if results and not bad else f"{len(bad)} to go. Repeat this run with SEED={SEED}")
sys.exit(1 if bad else 0)
