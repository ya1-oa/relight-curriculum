"""Checker for toollab. Put it next to toollab.py and run:
  python3 check_toollab.py 1            (or 2, 3, or all)
  SEED=123 python3 check_toollab.py 2   (repeat a run)
Needs Python 3.8 or later, standard library only. Read it after you pass, not before."""
import hashlib, math, os, random, signal, sys, time
import toollab as T

SEED = int(os.environ.get("SEED") or time.time_ns() % 2**31)
R = random.Random(SEED)
part = next((a for a in sys.argv[1:] if a in ("1", "2", "3", "all")), "all")
results = []
print("seed", SEED)


def check(p, name):
    def deco(f):
        if part not in ("all", str(p)): return f
        why = ""
        try:
            if hasattr(signal, "SIGALRM"):
                signal.signal(signal.SIGALRM, lambda *a: (_ for _ in ()).throw(TimeoutError("still running after 60 seconds"))); signal.alarm(60)
            r = f(); ok = r is None or r is True
            if not ok: why = str(r)
        except Exception as e: ok, why = False, f"{type(e).__name__}: {e}"
        finally:
            if hasattr(signal, "SIGALRM"): signal.alarm(0)
        results.append((p, ok)); print(f"{'pass' if ok else 'FAIL'}  [{p}] {name}{'  -- ' + why[:260] if why else ''}")
        return f
    return deco


# ------------------------------------------------------------------ part 1
def oid(kind, body): return hashlib.sha1(kind.encode() + b" " + str(len(body)).encode() + b"\0" + body).hexdigest()
def tid(t):
    rows = [(n.encode() + (b"/" if isinstance(v, dict) else b""), n.encode(), v) for n, v in t.items()]
    return oid("tree", b"".join((b"40000 " if isinstance(v, dict) else b"100644 ") + n + b"\0" + bytes.fromhex(tid(v) if isinstance(v, dict) else oid("blob", v)) for _, n, v in sorted(rows, key=lambda r: r[0])))


@check(1, "blobs and trees: the ids printed in the lecture, which real Git gives too")
def _():
    if T.blob_id(b"git is wonderful\n") != "4448adbf7ecd394f42ae135bbeed9676e894af85": return "baz.txt should be 4448adbf..., got " + str(T.blob_id(b"git is wonderful\n"))
    if T.blob_id(b"") != "e69de29bb2d1d6434b8b29ae775ad8c2e48c5391": return "the empty file should be e69de29b..."
    lecture = {"foo": {"bar.txt": b"hello world\n"}, "baz.txt": b"git is wonderful\n"}
    if T.tree_id(lecture) != "698281bc680d1995c5f4caaf3359721a5a58d48d": return "the lecture's tree should be 698281bc..., got " + str(T.tree_id(lecture))
    for _ in range(200):
        def t(d): return {n: t(d - 1) if d and R.random() < .4 else bytes(R.randrange(256) for _ in range(R.randrange(20))) for n in R.sample(["a", "a.txt", "a-b", "a0", "b", "é", "lib", "lib.c", "Z"], R.randint(1, 5))}
        x = t(2)
        if T.tree_id(x) != tid(x): return f"wrong id for {x}: a directory sorts as if its name ended in a slash" if any(isinstance(v, dict) for v in x.values()) else f"wrong id for {x}"


@check(1, "commits: the parent is part of the content, so history can't be edited")
def _():
    who = "Ada <ada@example.com> 1700000000 +0000"; t = "698281bc680d1995c5f4caaf3359721a5a58d48d"
    def c(ps, w, m): return oid("commit", ("tree " + t + "\n" + "".join(f"parent {p}\n" for p in ps) + f"author {w}\ncommitter {w}\n\n" + m).encode())
    a = T.commit_id(t, [], who, "first\n")
    if a != c([], who, "first\n"): return f"first commit: expected {c([], who, 'first' + chr(10))}, got {a}"
    b = T.commit_id(t, [a], who, "café\n")
    if b != c([a], who, "café\n"): return "a commit with one parent, and a message with an accent (lengths are in bytes)"
    return all(T.commit_id(t, q, who, "merge\n") == c(q, who, "merge\n") for q in ([b, a], [a, b])) or "a merge commit has a parent line for each parent, in order"


@check(1, "merge bases: 500 random histories against every pair")
def _():
    if T.merge_bases({"a": [], "b": ["a"], "c": ["a"]}, "b", "c") != {"a"}: return "two branches from a should give {a}"
    if T.merge_bases({"a": [], "b": ["a"]}, "a", "b") != {"a"}: return "when one commit is behind the other, the answer is that commit"
    if T.merge_bases({"a": [], "b": []}, "a", "b") != set(): return "unrelated histories have none"
    for _ in range(500):
        n = R.randint(2, 12); P = {i: R.sample(range(i), min(i, R.choice([0, 1, 1, 1, 2]))) for i in range(n)}
        reach = {}
        for i in range(n): reach[i] = {i}.union(*[reach[p] for p in P[i]])
        a, b = R.randrange(n), R.randrange(n); com = reach[a] & reach[b]; want = {x for x in com if not any(x in reach[y] for y in com if y != x)}; got = T.merge_bases(P, a, b)
        if got != want: return f"history {P}, commits {a} and {b}: expected {want}, got {got}"


@check(1, "merge and revert: 3,000 random snapshots")
def _():
    m = T.merge({"f": "1", "g": "1"}, {"f": "2", "g": "1"}, {"f": "1", "h": "9"})
    if m != ({"f": "2", "h": "9"}, []): return f"we changed f, they deleted g and added h: expected ({{'f': '2', 'h': '9'}}, []), got {m}"
    for _ in range(3000):
        S = [{p: R.choice("xyz") for p in "abcd" if R.random() < .7} for _ in range(3)]; B, O, H = S; was = repr(S); want, bad = {}, []
        for p in "abcd":
            b, o, h = B.get(p), O.get(p), H.get(p); v = h if o == b else o
            if o != b and h != b and o != h: bad.append(p)
            if v is not None: want[p] = v
        got = T.merge(B, O, H)
        if got != (want, bad): return f"base {B}, ours {O}, theirs {H}: expected {(want, bad)}, got {got}"
        if repr(S) != was: return "merge changed its arguments"
        old = {p: R.choice("xy") for p in "abc"}; com = dict(old); com[R.choice("abcd")] = "NEW"; head = dict(com); head["e"] = "later"
        w = dict(old); w["e"] = "later"
        if T.revert(head, com, old) != (w, []): return f"reverting a commit should undo it and keep later work: parent {old}, commit {com}, head {head}, got {T.revert(head, com, old)}"


# ------------------------------------------------------------------ part 2
PROG = {
    "echo": lambda a, i: (" ".join(a) + "\n", "", 0), "cat": lambda a, i: (i, "", 0), "true": lambda a, i: ("", "", 0), "false": lambda a, i: ("", "", 1),
    "both": lambda a, i: ("out\n", "err\n", 3), "count": lambda a, i: (str(i.count("\n")) + "\n", "", 0),
    "match": lambda a, i: (lambda L: ("".join(x + "\n" for x in L), "", 0 if L else 1))([x for x in i.split("\n")[:-1] if a[0] in x]), "exit": lambda a, i: ("", "", int(a[0]))}


class Model:  # the same rules, written another way
    def __init__(s, files, pf, ee): s.f, s.pf, s.ee, s.tty = files, pf, ee, {"O": "", "E": ""}
    def put(s, t, x, pipe):
        if t in s.tty: s.tty[t] += x
        elif t == "P": pipe.append(x)
        else: s.f[t[1]] = s.f.get(t[1], "") + x
    def one(s, c, inp, o):
        _, name, args, red = c; e = "E"; pipe = []
        for r in red:
            if r[0] == "<":
                if r[1] not in s.f: s.put(e, r[1] + ": No such file or directory\n", pipe); return 1, "".join(pipe)
                inp = s.f[r[1]]
            elif r[0] == "2>&1": e = o
            else:
                if r[0] != ">>": s.f[r[1]] = ""
                else: s.f.setdefault(r[1], "")
                if r[0] == "2>": e = ("F", r[1])
                else: o = ("F", r[1])
        x, y, st = PROG[name](args, inp) if name in PROG else ("", name + ": command not found\n", 127)
        s.put(o, x, pipe); s.put(e, y, pipe); return st, "".join(pipe)
    def go(s, x):  # status, and whether errexit may act on it
        k = x[0]
        if k == "cmd": return s.one(x, "", "O")[0], True
        if k == "pipe":
            inp, sts = "", []
            for i, c in enumerate(x[1]): st, inp = s.one(c, inp, "O" if i == len(x[1]) - 1 else "P"); sts.append(st)
            return ([z for z in sts if z] or [0])[-1] if s.pf else sts[-1], True
        if k == "not": return int(s.go(x[1])[0] == 0), False
        if k in ("and", "or"):
            st, _ = s.go(x[1])
            return s.go(x[2]) if (st == 0) == (k == "and") else (st, False)
        st = 0
        for y in x[1]:
            st, act = s.go(y)
            if st and act and s.ee: break
        return st, True


def cmd(name, *args, r=()): return ("cmd", name, list(args), list(r))
def same(x, files=None, pf=False, ee=False):
    f, g = dict(files or {}), dict(files or {}); sh = T.Shell(PROG, f, pipefail=pf, errexit=ee); st = sh.run(x); m = Model(g, pf, ee); want = m.go(x)[0]
    for what, a, b in (("status", st, want), ("standard output", sh.out, m.tty["O"]), ("standard error", sh.err, m.tty["E"]), ("files", f, g)):
        if a != b: return f"{show(x)}{' with pipefail' if pf else ''}{' with set -e' if ee else ''}: {what} should be {b!r}, got {a!r}"
def show(x):
    k = x[0]
    if k == "cmd": return " ".join([x[1], *x[2], *["".join(r) if r[0] == "2>&1" else r[0] + r[1] for r in x[3]]])
    if k == "pipe": return " | ".join(map(show, x[1]))
    if k == "not": return "! " + show(x[1])
    if k in ("and", "or"): return show(x[1]) + (" && " if k == "and" else " || ") + show(x[2])
    return "; ".join(map(show, x[1]))
LOG = {"log": "j41 start\nj42 start\nj42 error\nj42 error\n"}


@check(2, "one command: output, errors, status, and a name that doesn't exist")
def _(): return next((r for r in (same(cmd("both")), same(cmd("nope", "x")), same(cmd("cat", r=[("<", "log")]), LOG), same(cmd("cat", r=[("<", "gone")]), LOG)) if r), True)
@check(2, "redirects, in order: > f 2>&1 is not 2>&1 > f")
def _(): return next((r for r in (same(cmd("both", r=q), {"f": "old\n"}) for q in ([(">", "f")], [(">>", "f")], [("2>", "f")], [(">", "f"), ("2>&1",)], [("2>&1",), (">", "f")], [(">", "f"), ("2>", "g")], [("2>", "e"), ("<", "gone"), (">", "f")])) if r), True)
@check(2, "pipes: errors stay out, and a failure in the middle needs pipefail to be seen")
def _():
    P = [("pipe", [cmd("both"), cmd("count")]), ("pipe", [cmd("both", r=[("2>&1",)]), cmd("count")]), ("pipe", [cmd("cat", r=[("<", "gone")]), cmd("match", "error"), cmd("count")]), ("pipe", [cmd("exit", "2"), cmd("exit", "5"), cmd("true")]), ("pipe", [cmd("both", r=[(">", "f")]), cmd("count")])]
    return next((r for p in P for pf in (False, True) for r in [same(p, LOG, pf)] if r), True)
@check(2, "set -e: where it stops, and where it doesn't")
def _():
    t, f, e = cmd("true"), cmd("false"), cmd("echo", "next")
    return next((r for x in ([f, e], [("not", t), e], [("and", f, t), e], [("and", t, f), e], [("or", f, t), e], [("or", f, f), e], [("and", ("or", f, t), f), e], [("pipe", [f, t]), e]) for pf in (False, True) for ee in (False, True) for r in [same(("seq", x), {}, pf, ee)] if r), True)
@check(2, "3,000 random command lines")
def _():
    def c():
        name = R.choice(["echo", "cat", "true", "false", "both", "count", "match", "exit", "nope"]); a = {"echo": ["hi"], "match": [R.choice(["error", "zz"])], "exit": [str(R.randint(0, 4))]}.get(name, [])
        return cmd(name, *a, r=[(k,) if k == "2>&1" else (k, R.choice(["log", "f", "gone"] if k == "<" else ["f", "g"])) for k in R.choices([">", ">>", "<", "2>", "2>&1"], k=R.choice([0, 0, 1, 1, 2, 3]))])
    def n(d):
        k = R.random()
        if d == 0 or k < .3: return c()
        if k < .6: return ("pipe", [c() for _ in range(R.randint(2, 4))])
        if k < .7: return ("not", ("pipe", [c(), c()]))
        return (R.choice(["and", "or"]), n(d - 1), R.choice([c(), ("pipe", [c(), c()])]))
    for _ in range(3000):
        r = same(("seq", [n(2) for _ in range(R.randint(1, 4))]), LOG, R.random() < .5, R.random() < .5)
        if r: return r


# ------------------------------------------------------------------ part 3
@check(3, "first_bad: every position, in the fewest tests")
def _():
    for n in [2, 3, 4, 5, 8, 9, 17, 100, R.randint(1000, 5000)]:
        for k in (range(1, n) if n <= 100 else R.sample(range(1, n), 50)):
            calls = []
            def bad(i): calls.append(i); return i >= k
            g = T.first_bad(n, bad); lim = math.ceil(math.log2(n - 1)) if n > 2 else 0
            if g != k: return f"{n} commits, first bad {k}: got {g}"
            if len(calls) > lim: return f"{n} commits took {len(calls)} tests; {lim} are enough"
@check(3, "shrink: what is left still fails, and nothing more can go")
def _():
    for _ in range(200):
        n = R.randint(1, 40); items = [R.randrange(100) for _ in range(n)]; idx = sorted(R.sample(range(n), R.randint(1, min(4, n)))); need = [items[i] for i in idx]
        def fails(x):
            it = iter(x); return all(v in it for v in need)
        if R.random() < .3: lim = R.randint(1, max(1, sum(items))); fails = lambda x, lim=min(lim, sum(items)): sum(x) >= lim
        if R.random() < .2: items = list(range(R.randint(1, 8))); salt = R.random(); full = tuple(items); fails = lambda x, salt=salt, full=full: tuple(x) == full or random.Random(repr((salt, tuple(x)))).random() < .4
        was = list(items); g = T.shrink(items, fails); it = iter(was)
        if items != was: return "shrink changed the list it was given"
        if not fails(g): return f"{was} was shrunk to {g}, which doesn't fail"
        if not all(v in it for v in g): return "the result isn't in the original order"
        for i in range(len(g)):
            if fails(g[:i] + g[i + 1:]): return f"{was} was shrunk to {g}, and removing {g[i]} still fails"
@check(3, "profile: self and total time, with recursion")
def _():
    s = [("main", "read"), ("main", "parse", "parse", "scan"), ("main", "parse", "parse"), ("main",), ()]; want = {"main": (1, 4), "read": (1, 1), "parse": (1, 2), "scan": (1, 1)}; g = T.profile(s)
    if g != want: return f"expected {want}, got {g}"
    for _ in range(100):
        s = [tuple(R.choice("abcde") for _ in range(R.randrange(6))) for _ in range(R.randrange(60))]; w = {f: (sum(x[-1:] == (f,) for x in s), sum(f in x for x in s)) for f in "abcde" if any(f in x for x in s)}
        if T.profile(s) != w: return f"wrong for {s[:6]}..."


by = {}
for p, ok in results: by.setdefault(p, []).append(ok)
for p, v in by.items(): print(f"part {p}: {sum(v)} of {len(v)}")
ok = all(o for _, o in results); print("all checks pass" if ok else "some checks fail"); sys.exit(0 if ok else 1)
