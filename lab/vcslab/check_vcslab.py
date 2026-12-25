"""Checker for vcslab. Put it next to vcslab.py and run:
  python3 check_vcslab.py 1            (or 2, 3, 4, or all)
  SEED=123 python3 check_vcslab.py 3   (repeat a run)
Needs Python 3.8 or later. Part 4 also needs git and a system that can start it: it serves repositories made by git
on this machine only, lets you clone them, and asks git whether the copy is sound. Read it after you pass."""
import contextlib, hashlib, os, random, shutil, stat, struct, subprocess, sys, tempfile, time, zlib
import vcslab as S

SEED = int(os.environ.get("SEED") or time.time_ns() % 2**31)
R = random.Random(SEED)
part = next((a for a in sys.argv[1:] if a in ("1", "2", "3", "4", "all")), "all")
GIT = shutil.which("git") if sys.platform != "emscripten" else None
results = []
print("seed", SEED)


def check(p, name):
    def deco(f):
        if part not in ("all", str(p)): return f
        if p == 4 and not GIT: ok, why = False, "this part needs git and real processes, so it can't run here. Copy both files to a machine with git"
        else:
            d = os.path.realpath(tempfile.mkdtemp(prefix="vcslab"))
            try: r = f(d); ok = r is None; why = "" if ok else str(r)
            except Exception as e: ok, why = False, f"{type(e).__name__}: {e}"
            finally: shutil.rmtree(d, ignore_errors=True)
        results.append((p, ok)); print(f"{'pass' if ok else 'FAIL'}  [{p}] {name}{'  -- ' + why[:600] if why else ''}")
        return f
    return deco


def raises(kind, what, f):
    try: r = f()
    except kind: return
    except Exception as e: return f"{what}: expected {kind.__name__}, got {type(e).__name__}: {e}"
    return f"{what}: expected {kind.__name__}, got {str(r)[:80]!r}"


def blob(n=None, words=False):
    n = R.choice([0, 1, 15, 16, 200, R.randint(0, 3000)]) if n is None else n
    return b" ".join(R.choice([b"signal", b"lamp", b"rail", b"fog", b"\0", b"\n"]) for _ in range(n // 5)) if words else R.getrandbits(8 * n + 1).to_bytes(n + 1, "big")[1:]


oid = lambda kind, data: hashlib.sha1(kind.encode() + b" " + str(len(data)).encode() + b"\0" + data).hexdigest()
order = lambda e: os.fsencode(e[1]) + (b"/" if e[0] == "40000" else b"")
tree = lambda es: b"".join(m.encode() + b" " + os.fsencode(n) + b"\0" + bytes.fromhex(i) for m, n, i in sorted(es, key=order))
WHO = "Ada <ada@example.com> 1700000000 +0000"
NAMES = ["a", "a.b", "a-b", "ab", "a0", "A", "lib", "lib.py", "lib-x", "Zug", "ü", "z z", "readme", ".gitignore", ".github", "git", "x.git"]


# ------------------------------------------------------------------ part 1
@check(1, "init: the three things that make a repository")
def _(d):
    r = S.init(d + "/new")
    for p in ("objects", "refs/heads"):
        if not os.path.isdir(f"{d}/new/.git/{p}"): return f"there is no directory .git/{p}"
    with open(d + "/new/.git/HEAD") as f: t = f.read()
    if t != "ref: refs/heads/main\n": return f"HEAD contains {t!r}"
    if not isinstance(r, S.Repo): return "init should return a Repo"


@check(1, "write: known ids, and the exact bytes in the file")
def _(d):
    r = S.init(d)
    for k, b, want in [("blob", b"hello world", "95d09f2b10159347eece71399a7e2e907ea3df4f"), ("blob", b"hello world\n", "3b18e512dba79e4c8300dd08aeb37f8e728b8dad"), ("tree", b"", "4b825dc642cb6eb9a060e54bf8d69288fbee4904"), ("blob", b"", "e69de29bb2d1d6434b8b29ae775ad8c2e48c5391")] + [(k, b, oid(k, b)) for k, b in ((R.choice(["blob", "commit", "tag"]), blob()) for _ in range(40))]:
        got = r.write(k, b)
        if got != want: return f"the id of a {k} with {b[:30]!r} is {want}, got {got}"
        with open(f"{d}/.git/objects/{want[:2]}/{want[2:]}", "rb") as f: z = f.read()
        if zlib.decompress(z) != f"{k} {len(b)}\0".encode() + b: return "the decompressed file isn't the header and the content"
    left = [f for _, _, fs in os.walk(d + "/.git/objects") for f in fs if len(f) != 38]
    if left: return f"files are left over: {left[:3]}"


@check(1, "write: an object that exists isn't written again")
def _(d):
    r = S.init(d); i = r.write("blob", b"once"); p = f"{d}/.git/objects/{i[:2]}/{i[2:]}"; os.utime(p, (1000, 1000)); r.write("blob", b"once")
    if os.stat(p).st_mtime != 1000: return "the file was written a second time"


@check(1, "read: what was written, and what somebody else wrote")
def _(d):
    r = S.init(d)
    for n in range(60):
        k, b = R.choice(["blob", "tree", "commit", "tag"]), blob(words=n % 2); i = oid(k, b)
        if n % 3: r.write(k, b)
        else:
            os.makedirs(f"{d}/.git/objects/{i[:2]}", exist_ok=True)
            with open(f"{d}/.git/objects/{i[:2]}/{i[2:]}", "wb") as f: f.write(zlib.compress(f"{k} {len(b)}\0".encode() + b, R.randint(0, 9)))
        g = S.Repo(d).read(i)
        if tuple(g) != (k, b): return f"expected ({k!r}, {b[:40]!r}...), got {str(g)[:100]}"


@check(1, "read: missing and damaged objects")
def _(d):
    r = S.init(d); w = raises(KeyError, "an id that isn't there", lambda: r.read("ab" * 20))
    if w: return w
    good = b"blob 5\0hello"; i = r.write("blob", b"hello"); z = zlib.compress(good)
    for what, bad in [("a file that isn't zlib", b"hello"), ("a file cut short", z[:-6]), ("an empty file", b""), ("other content", zlib.compress(b"blob 5\0jello")), ("another type", zlib.compress(b"tree 5\0hello"))]:
        with contextlib.suppress(OSError): os.remove(f"{d}/.git/objects/{i[:2]}/{i[2:]}")
        with open(f"{d}/.git/objects/{i[:2]}/{i[2:]}", "wb") as f: f.write(bad)
        w = raises(ValueError, what, lambda: r.read(i))
        if w: return w
    b = b"blob 9\0hello"; i = hashlib.sha1(b).hexdigest(); os.makedirs(f"{d}/.git/objects/{i[:2]}", exist_ok=True)
    with open(f"{d}/.git/objects/{i[:2]}/{i[2:]}", "wb") as f: f.write(zlib.compress(b))
    return raises(ValueError, "a header with the wrong length", lambda: r.read(i))


@check(1, "trees: the order of names, raw ids, and back again")
def _(d):
    x, y = "11" * 20, "00" * 20
    want = b"100644 a-b\0" + b"\x11" * 20 + b"100644 a.b\0" + b"\x11" * 20 + b"40000 a\0" + bytes(20) + b"100644 a0\0" + b"\x11" * 20
    if S.tree_bytes([("40000", "a", y), ("100644", "a0", x), ("100644", "a.b", x), ("100644", "a-b", x)]) != want: return "the order should be a-b, a.b, a (a directory, so it counts as a/), a0"
    for _ in range(200):
        es = [(R.choice(["100644", "100755", "120000", "40000"]), n, blob(20).hex()) for n in R.sample(NAMES, R.randint(0, 9))]; b = tree(es)
        if S.tree_bytes(es) != b: return f"tree_bytes({es}) is wrong"
        g = [tuple(e) for e in S.tree_entries(b)]
        if g != sorted(es, key=order): return f"tree_entries: expected {sorted(es, key=order)}, got {g}"
        if es:
            w = raises(ValueError, "a tree cut short", lambda: S.tree_entries(b[:-R.randint(1, 20)]))
            if w: return w


# ------------------------------------------------------------------ part 2
def grow(path, depth=0):
    """Make a random folder. Returns its entries as {name: (mode, content)}, without empty folders."""
    os.makedirs(path, exist_ok=True); out = {}; low = set()
    for n in R.sample(NAMES, R.randint(0 if depth else 2, 6)):
        if n.lower() in low: continue
        low.add(n.lower()); p = os.path.join(path, n); k = R.random()
        if k < .35 and depth < 3:
            c = grow(p, depth + 1)
            if c: out[n] = ("40000", c)
        elif k < .45: os.symlink(R.choice(["readme", "../x", "/nowhere", "."]), p); out[n] = ("120000", os.fsencode(os.readlink(p)))
        else:
            b = blob()
            with open(p, "wb") as f: f.write(b)
            x = R.random() < .3; os.chmod(p, 0o755 if x else 0o644); out[n] = ("100755" if x else "100644", b)
    return out


def plant(c, put):
    """Store such a folder with put(kind, data). Returns the id of its tree."""
    es = [(m, n, plant(b, put) if m == "40000" else put("blob", b)) for n, (m, b) in c.items()]
    return put("tree", tree(es))


def look(path):
    """What is in a folder, without empty folders, which Git doesn't store."""
    out = {}
    for n in os.listdir(path):
        p = os.path.join(path, n)
        if n == ".git": continue
        if os.path.islink(p): out[n] = ("120000", os.fsencode(os.readlink(p)))
        elif os.path.isdir(p):
            c = look(p)
            if c: out[n] = ("40000", c)
        else:
            with open(p, "rb") as f: out[n] = ("100755" if os.stat(p).st_mode & stat.S_IXUSR else "100644", f.read())
    return out


@check(2, "save: files, programs, links and folders")
def _(d):
    for k in range(25):
        r = S.init(f"{d}/{k}"); c = grow(f"{d}/{k}"); os.makedirs(f"{d}/{k}/sub-empty/deeper"); os.makedirs(f"{d}/{k}/sub-repo/.git")
        with open(f"{d}/{k}/sub-repo/.git/secret", "w") as f: f.write("no")
        want = plant(c, oid); got = r.save()
        if got != want: return f"for {str(c)[:400]}: expected the tree {want}, got {got}"
        plant(c, lambda t, b: (r.read(oid(t, b)), oid(t, b))[1])


@check(2, "save: an empty folder, a folder of links, and a part of the repository")
def _(d):
    r = S.init(d)
    if r.save() != oid("tree", b""): return "an empty repository should give the empty tree"
    r.read(oid("tree", b"")); os.makedirs(d + "/in/er"); os.symlink("..", d + "/in/up")
    with open(d + "/in/er/f", "w") as f: f.write("x")
    c = {"in": ("40000", {"up": ("120000", os.fsencode(os.readlink(d + "/in/up"))), "er": ("40000", {"f": ("100644", b"x")})})}
    if r.save() != plant(c, oid): return "the link in/up, which points to .., should be stored as a link"
    if r.save(d + "/in") != plant(c["in"][1], oid): return "save(folder) should store only that folder"


@check(2, "commit: the exact text, with none, one or several parents")
def _(d):
    r = S.init(d); t = r.write("tree", b"")
    for n in range(12):
        ps = [r.commit(t, [], WHO, str(k)) for k in range(n % 4)]; m = R.choice(["one line", "with newline\n", "two\n\nparts", "ü\n"])
        want = f"tree {t}\n" + "".join(f"parent {p}\n" for p in ps) + f"author {WHO}\ncommitter {WHO}\n\n{m}" + ("" if m.endswith("\n") else "\n"); i = r.commit(t, ps, WHO, m)
        if tuple(r.read(i)) != ("commit", want.encode()): return f"expected the content {want!r}, got {r.read(i)[1]!r}"


@check(2, "references: HEAD follows the branch, and a branch may have a / in its name")
def _(d):
    r = S.init(d); a, b, c = ("%02x" % k * 20 for k in (1, 2, 3))
    if r.get_ref("HEAD") is not None or r.get_ref("refs/heads/none") is not None: return "a reference that doesn't exist should be None"
    r.set_ref("HEAD", a)
    with open(d + "/.git/HEAD") as f:
        if f.read() != "ref: refs/heads/main\n": return "set_ref('HEAD', ...) should change the branch, and leave the file HEAD alone"
    if (r.get_ref("HEAD"), r.get_ref("refs/heads/main")) != (a, a): return "HEAD and refs/heads/main should both lead to the new id"
    with open(d + "/.git/refs/heads/main") as f:
        if f.read() != a + "\n": return "the file of a branch holds the id and a newline"
    r.set_ref("refs/heads/fix/fog", b)
    with open(d + "/.git/HEAD", "w") as f: f.write("ref: refs/heads/fix/fog\n")
    r.set_ref("HEAD", c)
    if [r.get_ref(n) for n in ("HEAD", "refs/heads/fix/fog", "refs/heads/main")] != [c, c, a]: return "after changing HEAD to fix/fog, only that branch should move"
    with open(d + "/.git/HEAD", "w") as f: f.write(b + "\n")
    r.set_ref("HEAD", a)
    if r.get_ref("HEAD") != a or r.get_ref("refs/heads/fix/fog") != c: return "if HEAD holds an id itself, set_ref changes HEAD"


@check(2, "history: random graphs, and 3,000 commits in a row")
def _(d):
    r = S.init(d); t = r.write("tree", b"")
    for _ in range(12):
        P = {}; ids = []
        for n in range(R.randint(1, 25)):
            ps = R.sample(ids, min(len(ids), R.choice([0, 1, 1, 1, 2, 2, 3]))); i = r.commit(t, ps, WHO, f"{R.random()}\n\nparent {'ab' * 20}"); P[i] = ps; ids.append(i)
        start = R.choice(ids); want = {start}
        for i in reversed(ids):
            if i in want: want |= set(P[i])
        g = list(r.history(start))
        if len(g) != len(set(g)) or set(g) != want: return f"expected {len(want)} different commits, got {len(g)}, of which {len(set(g))} different. (A message may contain a line that begins with parent.)"
        at = {i: k for k, i in enumerate(g)}
        if any(at[p] < at[i] for i in g for p in P[i]): return "a commit stands before one of its children"
    i = r.commit(t, [], WHO, "0")
    for n in range(2999): i = r.commit(t, [i], WHO, "x")
    if len(r.history(i)) != 3000: return "3,000 commits in a row should give 3,000 ids"


@check(2, "history: many merges, without walking every path")
def _(d):
    r = S.init(d); t = r.write("tree", b""); i = r.commit(t, [], WHO, "0"); n = 1; t0 = time.time()
    for k in range(18): i = r.commit(t, [r.commit(t, [i], WHO, f"a{k}"), r.commit(t, [i], WHO, f"b{k}")], WHO, "m"); n += 3
    made = time.time() - t0; t0 = time.time(); g = r.history(i)
    if len(g) != n: return f"expected {n} commits, got {len(g)}"
    if time.time() - t0 > 2 + 5 * made: return f"it took {time.time() - t0:.1f} s for {n} commits. There are {2**18:,} paths through this history"


@check(2, "checkout: the same files, modes and links again")
def _(d):
    r = S.init(d + "/r")
    for k in range(25):
        c = grow(f"{d}/src{k}"); t = plant(c, r.write); os.makedirs(f"{d}/out{k}"); r.checkout(t, f"{d}/out{k}"); g = look(f"{d}/out{k}")
        if g != c: return f"expected {str(c)[:250]}, got {str(g)[:250]}"


@check(2, "checkout: a tree from a stranger can't write outside the folder")
def _(d):
    r = S.init(d + "/r"); b = r.write("blob", b"gotcha"); inner = r.write("tree", tree([("100644", "config", b)])); link = r.write("blob", os.fsencode(d + "/target")); os.makedirs(d + "/target")
    raw = lambda *es: r.write("tree", b"".join(m.encode() + b" " + n.encode() + b"\0" + bytes.fromhex(i) for m, n, i in es)); ok = ("100644", "aa", b)
    bad = [("../evil", [ok, ("100644", "../evil", b)]), ("..", [ok, ("40000", "..", inner)]), (".git", [ok, ("40000", ".git", inner)]), (".GIT", [ok, ("40000", ".GiT", inner)]), (d + "/target/f", [("100644", d + "/target/f", b)]),
           (".", [("40000", ".", inner)]), ("an empty name", [("100644", "", b)]), ("a link and a folder of the same name", [("120000", "s", link), ("40000", "s", inner)])]
    for n, (what, es) in enumerate(bad):
        for deep in (0, 1):
            t = raw(*es); t = raw(ok, ("40000", "in", t)) if deep else t; o = f"{d}/o{n}{deep}"; os.makedirs(o)
            w = raises(ValueError, f"a tree with {what}", lambda: r.checkout(t, o))
            if w: return w
            if os.listdir(o): return f"a tree with {what}: files were written before the error"
    if os.listdir(d + "/target") or os.path.exists(d + "/evil"): return "something was written outside the folder"
    r.checkout(raw(("100644", ".gitignore", b), ("100644", "..a", b), ("100644", "x.git", b)), d + "/fine")


# ------------------------------------------------------------------ part 3
def size(n):
    out = b""
    while n > 127: out += bytes([n & 127 | 128]); n >>= 7
    return out + bytes([n])


def copy(o, n):
    op, rest = 128, b""
    for k in range(4):
        if o >> 8 * k & 255: op |= 1 << k; rest += bytes([o >> 8 * k & 255])
    if n != 65536:
        for k in range(3):
            if n >> 8 * k & 255: op |= 16 << k; rest += bytes([n >> 8 * k & 255])
    return bytes([op]) + rest


def delta(base):
    """A random delta and its result."""
    ins, out = b"", b""
    for _ in range(R.randint(1, 6)):
        if base and R.random() < .6:
            o = R.choice([0, R.randrange(len(base)), R.randrange(len(base)) & ~255]); n = min(R.choice([len(base), R.randint(1, len(base)), 256, 65536]), len(base) - o, 0xffffff); ins += copy(o, n); out += base[o:o + n]
        else: b = blob(R.choice([1, 127, R.randint(1, 127)])); ins += bytes([len(b)]) + b; out += b
    return size(len(base)) + size(len(out)) + ins, out


def head(t, n):
    b = t << 4 | n & 15; n >>= 4; out = b""
    while n: out += bytes([b | 128]); b = n & 127; n >>= 7
    return out + bytes([b])


def back(n):
    out = bytes([n & 127]); n >>= 7
    while n: n -= 1; out = bytes([n & 127 | 128]) + out; n >>= 7
    return out


KIND = {1: "commit", 2: "tree", 3: "blob", 4: "tag"}


def seal(objs, count=None, version=2):
    b = b"PACK" + struct.pack(">II", version, len(objs) if count is None else count) + b"".join(objs); return b + hashlib.sha1(b).digest()


def pack(n, thin=None, deltas=.6):
    """A random pack: (bytes, what it holds). Deltas by distance and by id, some before their base."""
    made, objs = [], []
    for _ in range(n):
        if made and R.random() < deltas: k = R.randrange(len(made)); d, b = delta(made[k][1]); made.append((made[k][0], b)); objs.append((k, d))
        elif thin and R.random() < .3: i = R.choice(list(thin)); d, b = delta(thin[i][1]); made.append((thin[i][0], b)); objs.append((i, d))
        else: t = R.choice([1, 2, 3, 3, 4]); b = blob(words=True) if R.random() < .5 else blob(); made.append((KIND[t], b)); objs.append((None, t))
    todo = list(range(n)); at = 12; where = {}; out = []
    if R.random() < .5: R.shuffle(todo)
    for k in todo:
        base, x = objs[k]
        if base is None: b = made[k][1]; o = head(x, len(b)) + zlib.compress(b, R.choice([0, 1, 9]))
        elif base in where and R.random() < .6: o = head(6, len(x)) + back(at - where[base]) + zlib.compress(x)
        else: o = head(7, len(x)) + bytes.fromhex(base if isinstance(base, str) else oid(*made[base])) + zlib.compress(x)
        where[k] = at; at += len(o); out.append(o)
    return seal(out), {oid(*m): m for m in made}


@check(3, "deltas: copies and new bytes, by hand")
def _(d):
    b = b"The lamp is on."
    for dl, want in [(b"\x0f\x10\x90\x0c\x04off.", b"The lamp is off."), (b"\x0f\x04\x91\x04\x04", b"lamp"), (b"\x0f\x00", b""), (b"\x0f\x06\x03ab \x91\x0c\x03", b"ab on.")]:
        g = S.apply_delta(b, dl)
        if g != want: return f"the delta {dl!r} should turn {b!r} into {want!r}, got {g!r}"
    big = bytes(range(256)) * 600
    for o, n in [(0, 65536), (256, 256), (65536, 65536), (70000, 3), (0x10001, 0x10100), (512, 65536)]:
        if S.apply_delta(big, size(len(big)) + size(n) + copy(o, n)) != big[o:o + n]: return f"a copy of {n} bytes from {o}, written as {copy(o, n).hex()}, is wrong"


@check(3, "deltas: 2,000 random ones")
def _(d):
    for _ in range(2000):
        b = blob(); x, want = delta(b); g = S.apply_delta(b, x)
        if g != want: return f"base {b[:40]!r} ({len(b)} bytes), delta {x[:60].hex()}: expected {len(want)} bytes, got {len(g)}"


@check(3, "deltas that are wrong")
def _(d):
    b = b"0123456789"
    for what, x in [("the wrong size of the base", b"\x09\x02\x90\x02"), ("the wrong size of the result", b"\x0a\x03\x90\x02"), ("a copy beyond the end", b"\x0a\x04\x91\x08\x04"), ("a copy that leaves the base, with a size that fits what is left", b"\x0a\x02\x91\x08\x04"), ("the instruction 0", b"\x0a\x00\x00"), ("new bytes that are missing", b"\x0a\x03\x03ab"),
                    ("a copy without its length byte", b"\x0a\x04\x91\x08"), ("no sizes", b""), ("a size cut short", b"\x0a\x80")]:
        w = raises(ValueError, "a delta with " + what, lambda: S.apply_delta(b, x))
        if w: return w


def compare(got, want):
    got = {k: tuple(v) for k, v in dict(got).items()}
    if got != want:
        miss = [f"{k[:8]} ({want[k][0]}, {len(want[k][1])} bytes)" for k in want if got.get(k) != want[k]]; more = [k[:8] for k in got if k not in want]
        return f"missing or wrong: {miss[:4]}, not expected: {more[:4]} (of {len(want)} objects)"


@check(3, "packs without deltas")
def _(d):
    for _ in range(40):
        p, want = pack(R.randint(0, 12), deltas=0); w = compare(S.read_pack(p), want)
        if w: return w
    b = blob(300000); w = compare(S.read_pack(seal([head(3, len(b)) + zlib.compress(b), head(3, 0) + zlib.compress(b"")])), {oid("blob", b): ("blob", b), oid("blob", b""): ("blob", b"")})
    if w: return "one large and one empty object: " + w


@check(3, "packs with deltas: by distance and by id, before and after their base")
def _(d):
    for _ in range(150):
        p, want = pack(R.randint(2, 25)); w = compare(S.read_pack(p), want)
        if w: return w
    b = b"near"; far = blob(40000); x, res = size(4) + size(5) + copy(0, 4) + b"\x01!", b"near!"
    o1 = head(3, 4) + zlib.compress(b); o2 = head(3, len(far)) + zlib.compress(far, 0); w = compare(S.read_pack(seal([o1, o2, head(6, len(x)) + back(len(o1) + len(o2)) + zlib.compress(x)])), {oid("blob", q): ("blob", q) for q in (b, far, res)})
    if w: return f"a base {len(o1) + len(o2):,} bytes back: " + w


@check(3, "a base outside the pack, and a chain of 3,000 deltas")
def _(d):
    for _ in range(60):
        thin = {oid("blob", b): ("blob", b) for b in (blob() for _ in range(3))}
        def get(i):
            if i in thin: return thin[i]
            raise KeyError(i)
        p, want = pack(R.randint(1, 12), thin); w = compare(S.read_pack(p, get), want)
        if w: return w
    b = b"0"; objs = [head(3, 1) + zlib.compress(b)]; want = {oid("blob", b): ("blob", b)}
    for k in range(3000): x = size(len(b)) + size(4) + b"\x04" + b"%04d" % k; i = oid("blob", b); b = b"%04d" % k; objs.append(head(7, len(x)) + bytes.fromhex(i) + zlib.compress(x)); want[oid("blob", b)] = ("blob", b)
    for o in (objs, objs[::-1]):
        w = compare(S.read_pack(seal(o)), want)
        if w: return "a chain: " + w


@check(3, "packs that are damaged")
def _(d):
    ob = head(3, 5) + zlib.compress(b"hello"); x = size(5) + size(5) + copy(0, 5); re_ = lambda b: b + hashlib.sha1(b).digest(); p = seal([ob, ob]); z = bytearray(p); z[14] ^= 1
    for what, q in [("a changed byte", bytes(z)), ("a wrong checksum", p[:-1] + bytes([p[-1] ^ 1])), ("no beginning", b"JUNK" + p[4:]), ("a short file", p[:20]), ("too few objects", seal([ob], 2)), ("too many objects", seal([ob, ob], 1)), ("type 5", seal([head(5, 5) + zlib.compress(b"hello")])),
                    ("a wrong size", seal([head(3, 6) + zlib.compress(b"hello")])), ("an object cut short", re_(p[:-24])), ("version 9", seal([ob], version=9)), ("a delta without a base", seal([ob, head(7, len(x)) + b"\1" * 20 + zlib.compress(x)])),
                    ("two deltas that need each other", seal([ob, head(6, len(x)) + back(3) + zlib.compress(x)])), ("a base before the pack", seal([head(6, len(x)) + back(900) + zlib.compress(x)]))]:
        w = raises(ValueError, "a pack with " + what, lambda: S.read_pack(q))
        if w: return w


# ------------------------------------------------------------------ part 4: against git
def git(folder, *args, text=None, ok=True, env=None):
    e = {k: v for k, v in os.environ.items() if not k.startswith("GIT_")}; e.update(GIT_CONFIG_NOSYSTEM="1", HOME=folder, GIT_AUTHOR_NAME="Ada", GIT_AUTHOR_EMAIL="ada@example.com", GIT_COMMITTER_NAME="Ada", GIT_COMMITTER_EMAIL="ada@example.com", LC_ALL="C.UTF-8", GIT_CONFIG_COUNT="1", GIT_CONFIG_KEY_0="safe.directory", GIT_CONFIG_VALUE_0="*"); e.update(env or {})
    r = subprocess.run([GIT, *args], cwd=folder, env=e, input=text, stdout=subprocess.PIPE, stderr=subprocess.PIPE)
    if ok and r.returncode: raise RuntimeError(f"git {' '.join(args)} says: {r.stderr.decode(errors='replace')[:300]}")
    return r.stdout


@contextlib.contextmanager
def serve(root, log):
    """Git's smart HTTP protocol, on this machine only."""
    import http.server, threading, urllib.parse
    class H(http.server.BaseHTTPRequestHandler):
        def log_message(self, *a): pass
        def answer(self, code, kind="text/plain", b=b""): self.send_response(code); self.send_header("Content-Type", kind); self.send_header("Content-Length", str(len(b))); self.end_headers(); self.wfile.write(b)
        def do_GET(self):
            u = urllib.parse.urlsplit(self.path); log.append(("GET", self.path))
            if not u.path.endswith("/info/refs") or u.query != "service=git-upload-pack": return self.answer(404)
            b = git(root, "upload-pack", "--stateless-rpc", "--advertise-refs", root + u.path[:-10]); self.answer(200, "application/x-git-upload-pack-advertisement", b"001e# service=git-upload-pack\n0000" + b)
        def do_POST(self):
            q = self.rfile.read(int(self.headers.get("Content-Length") or 0)); log.append(("POST", q))
            if not self.path.endswith("/git-upload-pack") or self.headers.get("Content-Type") != "application/x-git-upload-pack-request": return self.answer(415)
            self.answer(200, "application/x-git-upload-pack-result", git(root, "upload-pack", "--stateless-rpc", root + self.path[:-16], text=q, ok=False))
    s = http.server.ThreadingHTTPServer(("127.0.0.1", 0), H); threading.Thread(target=s.serve_forever, daemon=True).start()
    try: yield f"http://127.0.0.1:{s.server_address[1]}"
    finally: s.shutdown(); s.server_close()


def project(d, name, commits, packed):
    """A repository made by git, with branches, merges and tags."""
    p = f"{d}/{name}"; os.makedirs(p); git(p, "init", "-q"); git(p, "symbolic-ref", "HEAD", "refs/heads/trunk"); text = [b"line %d of the long file\n" % k for k in range(400)]
    for n in range(commits):
        text[R.randrange(400)] = b"changed in %d\n" % n
        with open(p + "/long.txt", "wb") as f: f.write(b"".join(text))
        shutil.rmtree(p + "/dir", ignore_errors=True); grow(p + "/dir"); git(p, "add", "-A", "-f"); git(p, "commit", "-q", "-m", f"commit {n}\n\nü", env={"GIT_COMMITTER_DATE": f"{1700000000 + n} +0100"})
        if n == 2: git(p, "branch", "side/one"); git(p, "tag", "light"); git(p, "tag", "-a", "v1", "-m", "a tag with its own object")
    git(p, "checkout", "-q", "side/one"); git(p, "commit", "-q", "--allow-empty", "-m", "side"); git(p, "checkout", "-q", "trunk"); git(p, "merge", "-q", "--no-ff", "-m", "merge", "side/one")
    if packed: git(p, "repack", "-q", "-a", "-d", "-f", "--depth=50", "--window=50")
    return p


def inspect(copy, orig):
    if git(copy, "rev-parse", "HEAD") != git(orig, "rev-parse", "HEAD"): return "HEAD leads to another commit"
    git(copy, "fsck", "--full", "--strict")
    every = lambda p: set(git(p, "rev-list", "--objects", "--all", "--no-object-names").split())
    if every(copy) != every(orig): return "the copy doesn't lead to the same objects"
    if look(copy) != look(orig): return "the files in the folder differ"
    git(copy, "read-tree", "HEAD"); out = git(copy, "status", "--porcelain")
    if out: return f"git status finds changes: {out[:200]!r}"


@check(4, "packets")
def _(d):
    for p, want in [(b"a\n", b"0006a\n"), (b"foobar\n", b"000bfoobar\n"), (None, b"0000"), (b"\0\xff", b"0006\0\xff"), (b"x" * 300, b"0130" + b"x" * 300)]:
        if S.pkt(p) != want: return f"pkt({p!r:.40}) should be {want!r:.40}, got {S.pkt(p)!r:.40}"
        if tuple(S.read_pkt(b"??" + want + b"rest", 2)) != (p, 2 + len(want)): return f"read_pkt of {want!r:.40} at position 2 gives {S.read_pkt(b'??' + want + b'rest', 2)!r:.80}"
    for b in (b"", b"00", b"0003", b"000a123", b"zzzz", b"-001", b"0x1f" + b"a" * 40, b" 005a"):
        w = raises(ValueError, f"the packet {b!r:.20}", lambda: S.read_pkt(b))
        if w: return w


@check(4, "git reads what you wrote: save, commit, set_ref")
def _(d):
    r = S.init(d + "/r"); last = []
    for n in range(4):
        for f in os.listdir(d + "/r"):
            q = f"{d}/r/{f}"
            if f != ".git": shutil.rmtree(q) if os.path.isdir(q) and not os.path.islink(q) else os.remove(q)
        grow(d + "/r")
        with open(d + "/r/n", "w") as f: f.write(str(n))
        i = r.commit(r.save(), last[-1:], WHO, f"number {n}"); r.set_ref("HEAD", i); last.append(i)
    git(d + "/r", "fsck", "--full", "--strict"); got = git(d + "/r", "log", "--format=%H").decode().split()
    if got != last[::-1]: return "git log shows other commits"
    git(d + "/r", "read-tree", "HEAD"); out = git(d + "/r", "status", "--porcelain")
    if out: return f"git status finds changes: {out[:300]!r}"


@check(4, "you read a pack that git wrote")
def _(d):
    p = project(d, "p", 12, True); f = next(x for x in os.listdir(p + "/.git/objects/pack") if x.endswith(".pack"))
    with open(p + "/.git/objects/pack/" + f, "rb") as h: got = S.read_pack(h.read())
    want = {}
    for l in git(p, "cat-file", "--batch-check", "--batch-all-objects").decode().split("\n")[:-1]: i, k, n = l.split(); want[i] = (k, int(n))
    if {i: (v[0], len(v[1])) for i, v in got.items()} != want: return f"git counts {len(want)} objects, and you found {len(got)}, or their types or sizes differ"


@check(4, "clone: branches, tags, merges, and the files")
def _(d):
    log = []
    with serve(d, log) as url:
        for n, packed in ((3, False), (15, True)):
            p = project(d, f"p{n}", n, packed); del log[:]; S.clone(f"{url}/p{n}/.git", f"{d}/copy{n}"); w = inspect(f"{d}/copy{n}", p)
            if w: return w
            refs = lambda q: dict(x.split()[::-1] for x in git(q, "show-ref").decode().split("\n")[:-1]); a = refs(p); want = {k.replace("refs/heads/", "refs/remotes/origin/"): v for k, v in a.items()}; want["refs/heads/trunk"] = a["refs/heads/trunk"]; g = refs(f"{d}/copy{n}")
            if g != want: return f"the references should be {sorted(want)}, got {sorted(g)}, or their ids differ"
            if git(f"{d}/copy{n}", "symbolic-ref", "HEAD") != b"refs/heads/trunk\n": return "HEAD should point to refs/heads/trunk"
            ws = [x for k, q in log if k == "POST" for x in q.split(b"\n") if b"want " in x]
            if len(ws) != len(set(ws)): return "the same id was wanted twice"


@check(4, "clone: an empty repository, and a HEAD that holds an id")
def _(d):
    with serve(d, []) as url:
        os.makedirs(d + "/e"); git(d + "/e", "init", "-q"); S.clone(url + "/e/.git", d + "/ce")
        if git(d + "/ce", "for-each-ref") or look(d + "/ce"): return "the copy of an empty repository should be empty"
        git(d + "/ce", "fsck")
        p = project(d, "p", 4, False); git(p, "checkout", "-q", "--detach", "HEAD~2"); S.clone(url + "/p/.git", d + "/cp"); w = inspect(d + "/cp", p)
        if w: return w
        if not git(d + "/cp", "symbolic-ref", "-q", "HEAD", ok=False) == b"": return "HEAD should hold the id itself"


for p in (1, 2, 3, 4):
    r = [ok for q, ok in results if q == p]
    if r: print(f"part {p}: {sum(r)} pass, {len(r) - sum(r)} fail")
bad = [1 for _, ok in results if not ok]
print("All checks pass." if results and not bad else f"{len(bad)} to go. Repeat this run with SEED={SEED}")
sys.exit(1 if bad else 0)
