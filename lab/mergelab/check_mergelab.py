r"""Checker for mergelab. Put it next to mergelab.py and run:
  python3 check_mergelab.py 1            (or 2, 3, 4, or all)
  SEED=123 python3 check_mergelab.py 3   (repeat a run)
Needs Python 3.8 or later. It opens no connections: servers, network and clock are simulated. Read it after you pass."""
import copy, itertools, os, random, sys, time
import mergelab as S
from mergelab import Cell, EMPTY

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
        results.append((p, ok)); print(f"{'pass' if ok else 'FAIL'}  [{p}] {name}{'  -- ' + why[:620] if why else ''}")
        return f
    return deco


def events(v): return {(s, i) for s, n in v.items() for i in range(1, n + 1)}
def clean(v): return {s: n for s, n in v.items() if n}


# ------------------------------------------------------------------ part 1
@check(1, "vectors")
def _():
    for a, b, w in [({}, {}, "="), ({"a": 1}, {}, ">"), ({}, {"b": 2}, "<"), ({"a": 1}, {"b": 1}, "|"), ({"a": 2, "b": 1}, {"a": 2, "b": 3}, "<"), ({"a": 3, "b": 1}, {"a": 2, "b": 3}, "|"), ({"a": 0}, {}, "="), ({"a": 10}, {"a": 9}, ">")]:
        if S.compare(a, b) != w: return f"{a} and {b}: expected {w}, got {S.compare(a, b)}"
    for _ in range(500):
        a, b = ({s: R.randint(0, 3) for s in "abc" if R.random() < .7} for _ in range(2)); x, y = events(a), events(b); w = "=" if x == y else "<" if x < y else ">" if x > y else "|"
        if S.compare(a, b) != w: return f"{a} and {b}: expected {w}, got {S.compare(a, b)}"
        if events(S.join(a, b)) != x | y: return f"join of {a} and {b}: got {S.join(a, b)}"


@check(1, "one server")
def _():
    c = S.write(EMPTY, "a", "tea", {}); v, x = S.read(c)
    if (v, x) != (["tea"], {"a": 1}) or list(c.values) != [("a", 1)]: return f"the first write: context {{'a': 1}} and the dot ('a', 1), got {c}"
    d = S.write(c, "a", "coffee", x)
    if S.read(d) != (["coffee"], {"a": 2}): return f"a write after reading replaces what was read, got {d}"
    e = S.write(c, "a", "milk", {})
    if sorted(S.read(e)[0]) != ["milk", "tea"]: return f"somebody who hasn't read “tea” writes “milk”. Both have to stay, got {e}"
    f = S.write(S.write(e, "a", "cocoa", x), "a", "juice", S.read(e)[1])
    if sorted(S.read(f)[0]) != ["cocoa", "juice"]: return f"“juice” replaces tea and milk, and not the cocoa that its client hadn't seen, got {f}"
    if S.read(S.delete(f, S.read(e)[1]))[0] != ["cocoa", "juice"]: return "a deletion removes only what the client had seen"
    g = S.delete(f, S.read(f)[1])
    if g != Cell(f.context, {}): return f"a deletion leaves the context, got {g}"
    if S.read(S.write(g, "a", "tea", {}))[1] != {"a": f.context["a"] + 1}: return "a dot must never be used twice, also after a deletion"
    if S.write(EMPTY, "a", "x", {"a": 5, "b": 2}) != Cell({"a": 6, "b": 2}, {("a", 6): "x"}): return f"the client has read at another server: expected dot ('a', 6), got {S.write(EMPTY, 'a', 'x', {'a': 5, 'b': 2})}"
    if c != Cell({"a": 1}, {("a", 1): "tea"}) or EMPTY != Cell({}, {}): return "a function has changed what it was given"


@check(1, "two copies")
def _():
    # the example of Dynamo's paper, section 4.4
    d1 = S.write(EMPTY, "x", "D1", {}); d2 = S.write(d1, "x", "D2", S.read(d1)[1]); d3 = S.write(d2, "y", "D3", S.read(d2)[1]); d4 = S.write(d2, "z", "D4", S.read(d2)[1]); m = S.merge(d3, d4)
    if sorted(S.read(m)[0]) != ["D3", "D4"] or clean(m.context) != {"x": 2, "y": 1, "z": 1}: return f"D3 and D4 don't know each other: both stay, got {m}"
    d5 = S.write(m, "x", "D5", S.read(m)[1])
    if S.read(d5)[0] != ["D5"] or clean(d5.context) != {"x": 3, "y": 1, "z": 1}: return f"D5 has seen both: got {d5}"
    for o in (d1, d2, d3, d4, m):
        if S.merge(d5, o) != d5 or S.merge(o, d5) != d5: return f"an old copy brings back what was replaced: {o}"
    g = S.delete(d5, S.read(d5)[1])
    if S.read(S.merge(g, d4))[0] or S.read(S.merge(d5, g))[0]: return "an old copy brings back what was deleted"
    if sorted(S.read(S.merge(S.delete(d3, S.read(d3)[1]), d4))[0]) != ["D4"]: return "D4 wasn't seen by the one who deleted D3"


@check(1, "3,000 random histories")
def _():
    # Every write gets a name of its own. What must be visible follows from who had seen what.
    for r in range(3000):
        cells = {s: EMPTY for s in "abc"}; heard = {s: set() for s in "abc"}; gone = {s: set() for s in "abc"}; clients = [({}, set())]; n = 0; story = []
        for _ in range(R.randint(2, 12)):
            s = R.choice("abc"); k = R.random(); before = copy.deepcopy(cells)
            if k < .35: v, c = S.read(cells[s]); clients.append((c, set(heard[s]))); story.append(f"client {len(clients) - 1} reads at {s}")
            elif k < .75:
                c, saw = R.choice(clients[-3:]); n += 1; heard[s] = heard[s] | saw | {n}; gone[s] = gone[s] | saw; story.append(f"write {n} at {s} with context {c}"); cells[s] = S.write(cells[s], s, n, c)
            elif k < .82: c, saw = R.choice(clients[-3:]); gone[s] = gone[s] | saw; heard[s] = heard[s] | saw; cells[s] = S.delete(cells[s], c); story.append(f"delete at {s} with context {c}")
            else:
                t = R.choice([x for x in "abc" if x != s]); cells[t] = S.merge(cells[t], cells[s]); heard[t] = heard[t] | heard[s]; gone[t] = gone[t] | gone[s]; story.append(f"{t} takes over from {s}")
            g = {x: set(S.read(cells[x])[0]) for x in "abc"}; w = {x: heard[x] - gone[x] for x in "abc"}
            if g != w: return f"{'; '.join(story)}: expected {w}, got {g}"
            if any(before[x] != cells[x] for x in "abc" if x != s and not story[-1].startswith(x + " takes")): return "a function has changed what it was given"
        a, b, c = cells.values()
        if S.merge(a, b) != S.merge(b, a) or S.merge(S.merge(a, b), c) != S.merge(a, S.merge(b, c)) or S.merge(a, a) != a: return "merge must not depend on order, grouping or repetition"


# ------------------------------------------------------------------ part 2
def storm(make, act, model, start, steps=60, copies=3):
    """Random changes and merges on several copies. model says what each copy should show, from the changes that it has heard of."""
    names = "abcd"[:copies]; X = {s: make(s) for s in names}; H = {s: start() for s in names}
    for i in range(steps):
        s = R.choice(names)
        if R.random() < .6: act(X[s], H[s], s, i)
        else:
            t = R.choice(names); o = copy.deepcopy(X[t]); X[s].merge(o); H[s] |= H[t]
            if o.value() != X[t].value() and s != t: return "x.merge(y) has changed y"
        w = model(H[s]); g = X[s].value()
        if g != w: return f"copy {s} after {i + 1} steps: expected {w}, got {g}"
    for a in names:
        for b in names: X[a].merge(copy.deepcopy(X[b])); H[a] |= H[b]
    for a in names:
        for b in names: X[a].merge(copy.deepcopy(X[b])); H[a] |= H[b]
    v = [X[s].value() for s in names]
    if any(x != v[0] for x in v): return f"all copies have heard of everything, and show {v}"
    a = X["a"]; b = copy.deepcopy(X["b"]); a.merge(b); a.add(5) if hasattr(a, "add") else a.set(5, 10**9)
    if b.value() != v[0]: return "after a.merge(b), a change of a has changed b"


@check(2, "a counter")
def _():
    ids = itertools.count()
    def act(x, h, s, i): n = R.choice([1, 2, 5, -1, -3, 0]); x.add(n); h.add((next(ids), n))
    for _ in range(150):
        e = storm(S.Counter, act, lambda h: sum(n for _, n in h), set)
        if e: return e


@check(2, "the latest value")
def _():
    a, b = S.Latest("a"), S.Latest("b")
    if a.value() is not None: return "None before the first write"
    a.set("x", 100); b.set("y", 90); a.merge(b); b.merge(a)
    if (a.value(), b.value()) != ("x", "x"): return "the latest time wins"
    b.set("z", 91); a.merge(b)
    if b.value() != "z" or a.value() != "z": return "b had seen “x” from the time 100, and its own clock says 91. Its new value must win all the same"
    c, d = S.Latest("c"), S.Latest("d"); c.set("p", 5); d.set("q", 5); c2 = copy.deepcopy(c); c.merge(d); d.merge(c2)
    if (c.value(), d.value()) != ("q", "q"): return "equal times: the larger name wins, on both sides"
    for _ in range(200):
        X = {s: S.Latest(s) for s in "abc"}; off = {s: R.randint(-50, 50) for s in "abc"}
        for i in range(30):
            s = R.choice("abc")
            if R.random() < .5:
                X[s].set(i, i + off[s])
                if X[s].value() != i: return "who writes must see his own value"
            else: X[s].merge(copy.deepcopy(X[R.choice("abc")]))
        for _ in range(2):
            for s in "abc":
                for t in "abc": X[s].merge(copy.deepcopy(X[t]))
        if len({X[s].value() for s in "abc"}) != 1: return "all have heard of everything, and show different values"


@check(2, "a set")
def _():
    a, b = S.Set("a"), S.Set("b"); a.add("lamp"); b.merge(a); b.remove("lamp"); a.add("lamp"); a.merge(b); b.merge(a)
    if (a.value(), b.value()) != ({"lamp"}, {"lamp"}): return "one adds it again while the other removes it: it stays, on both sides"
    a.remove("lamp"); b.merge(a)
    if a.value() or b.value(): return "removed after everything was seen: it is gone"
    b.add("lamp"); a.merge(b)
    if a.value() != {"lamp"}: return "an element that was removed can be added again"
    a.remove("nothing"); a.add(("a", 1))
    if a.value() != {"lamp", ("a", 1)}: return "removing what isn't there does nothing"
    ids = itertools.count()
    class H:
        def __init__(self): self.adds, self.gone = set(), set()
        def __ior__(self, o): self.adds |= o.adds; self.gone |= o.gone; return self
    def act(x, h, s, i):
        e = R.choice("pqr")
        if R.random() < .55: x.add(e); h.adds.add((next(ids), e))
        else: x.remove(e); h.gone |= {t for t in h.adds if t[1] == e}
    for _ in range(300):
        e = storm(S.Set, act, lambda h: {e for _, e in h.adds - h.gone}, H)
        if e: return e


@check(2, "a set that forgets")
def _():
    X = {s: S.Set(s) for s in "abc"}
    for i in range(3000):
        s = R.choice("abc"); X[s].add(i)
        if R.random() < .3: X[s].merge(X[R.choice("abc")])
        for e in list(X[s].value())[5:]: X[s].remove(e)
    for s in "abcabc": [X[s].merge(X[t]) for t in "abc"]
    n = len(X["a"].value())
    if not n: return "the last elements were never removed"
    if X["a"].size() > 3 + 3 * n: return f"3,000 elements came and went, {n} are there, and {X['a'].size()} numbers are kept"
    for _ in range(500): X["a"].add("same")
    if X["a"].size() > 3 + 3 * (n + 1): return "an element that is added 500 times needs one dot of this server, not 500"
    if len(str(X["a"].__dict__)) > 1500 + 100 * n: return f"size() says {X['a'].size()}, but the object is much larger than that"


@check(2, "a stock that can't go below zero")
def _():
    a, b = S.Stock("a"), S.Stock("b"); a.add(10)
    if (a.share(), a.value(), b.share(), b.take(1)) != (10, 10, 0, False): return "10 new pieces belong to the server that added them"
    if not a.give(4, "b") or (a.share(), a.value()) != (6, 10): return f"giving 4 away leaves a share of 6, and the value is the same: got {(a.share(), a.value())}"
    if a.take(7) or a.give(7, "b") or a.share() != 6: return "7 are more than the share of 6"
    b.merge(a)
    if b.share() != 4 or not b.take(4) or b.take(1) or b.value() != 6: return "b takes its 4"
    b.merge(a); b.merge(copy.deepcopy(b)); a.merge(b)
    if (a.value(), b.value(), b.share(), a.share()) != (6, 6, 0, 6): return "merging again must not bring anything back"
    if not a.give(2, "a") or a.share() != 6: return "giving to oneself changes nothing"
    for _ in range(200):
        X = {s: S.Stock(s) for s in "abc"}; left = 0
        for i in range(60):
            s = R.choice("abc"); x = X[s]; n = R.randint(0, 6); k = R.random(); old = x.share()
            if k < .2: x.add(n); left += n
            elif k < .55:
                if x.take(n) != (n <= old): return f"share {old}, and take({n}) was {'refused' if n <= old else 'allowed'}"
                left -= n if n <= old else 0
            elif k < .7: x.give(n, R.choice("abc"))
            else: x.merge(copy.deepcopy(X[R.choice("abc")]))
            if left < 0: return "more was taken than there ever was"
            if x.share() < 0: return "a negative share"
        for s in "abcabc": [X[s].merge(copy.deepcopy(X[t])) for t in "abc"]
        if [x.value() for x in X.values()] != [left] * 3 or sum(x.share() for x in X.values()) != left: return f"{left} are left. The copies say {[x.value() for x in X.values()]}, and the shares {[x.share() for x in X.values()]}"


# ------------------------------------------------------------------ part 3
def fill(items):
    t = S.Tree()
    for k, d in items: t.set(k, d)
    return t


def talk(a, b):
    """Both sides in turn. Returns the keys that came out, the number of messages and of hashes sent."""
    m = S.begin(a); side = b; other = a; found = set(); n = 1; size = 1
    while m:
        r, k = S.step(side, copy.deepcopy(m)); found |= set(k); side, other = other, side; m = r
        if m: n += 1; size += len(m["hashes"]) + sum(map(len, m["leaves"].values()))
        if n > 20: raise RuntimeError("20 messages, and still no end")
    return found, n, size


@check(3, "the hashes")
def _():
    t = S.Tree()
    if [t.hash(p) for p in ("", "a", "0123")] != [""] * 3: return "an empty tree has empty hashes"
    items = [(f"k{i}", f"d{i}") for i in range(300)]; a = fill(items); R.shuffle(items); b = fill(items)
    if a.hash("") != b.hash("") or not a.hash(""): return "the same content in another order must give the same hash"
    for _ in range(40):
        k = R.choice(items)[0]; p = S.path(k); before = {q: a.hash(q) for q in [p[:i] for i in range(5)] + ["f" * 4, "0"]}; a.set(k, "new")
        if any(a.hash(q) == before[q] for q in [p[:i] for i in range(5)]): return "a changed key must change its leaf and everything above"
        a.set(k, dict(items)[k])
        if any(a.hash(q) != before[q] for q in before): return "changed back: the old hashes again"
    e = fill([("x", "1")]); f = fill([("x", "1"), ("y", "2")])
    if len({e.hash(""), f.hash(""), fill([("y", "1")]).hash(""), fill([("x", "2")]).hash("")}) != 4: return "different contents need different hashes"
    k = next(f"z{i}" for i in itertools.count() if S.path(f"z{i}") == S.path("x"))
    if fill([("x", "1")]).hash("") == fill([(k, "1")]).hash("") or fill([("x", "1"), (k, "2")]).hash("") == fill([("x", "2"), (k, "1")]).hash(""): return "two keys in the same leaf have changed places, and the hash is the same"
    big = fill([(f"n{i}", "d") for i in range(20000)]); t0 = time.perf_counter()
    for i in range(300): big.set(f"n{i}", "e")
    if time.perf_counter() - t0 > 1: return "300 changes in a tree of 20,000 keys took more than a second. Only 5 hashes change each time"


@check(3, "one step")
def _():
    a = fill([("lamp", "1")]); b = fill([("lamp", "2")]); p = S.path("lamp")
    if S.step(a, S.begin(a)) != (None, set()): return "equal roots: nothing to say"
    r, k = S.step(b, S.begin(a))
    if k or r["leaves"] or r["hashes"] != {c: b.hash(c) for c in "0123456789abcdef"}: return f"a different root: the 16 hashes below it, got {r}"
    r, k = S.step(a, {"hashes": {p: b.hash(p)}, "leaves": {}})
    if k or r != {"hashes": {}, "leaves": {p: {"lamp": "1"}}}: return f"a different leaf: its content, got {r}"
    r, k = S.step(b, {"hashes": {}, "leaves": {p: {"lamp": "1", "other": "9"}}})
    if r is not None or k != {"lamp", "other"}: return f"the content of a leaf: no reply, and the keys that are different, got {r} and {k}"
    if S.step(b, {"hashes": {}, "leaves": {p: {"lamp": "2"}}}) != (None, set()): return "the leaf is the same by now"
    if S.step(S.Tree(), {"hashes": {}, "leaves": {p: {"lamp": "2"}}})[1] != {"lamp"} or S.step(b, {"hashes": {}, "leaves": {p: {}}})[1] != {"lamp"}: return "keys that are missing on one side"


@check(3, "few messages, and all differences")
def _():
    for _ in range(40):
        n = R.choice([0, 1, 30, 1500]); base = {f"key{i}": f"v{R.randrange(9)}" for i in range(n)}; A, B = dict(base), dict(base); diff = set()
        for _ in range(R.choice([0, 1, 5, 20])):
            k = f"key{R.randrange(n + 20)}"; X = R.choice([A, B]); X[k] = f"new{R.randrange(10**9)}"; diff.add(k)
        f, m, s = talk(fill(A.items()), fill(B.items()))
        if f != diff: return f"{n} keys, {len(diff)} different: found {len(f)}. Wrong or missing: {sorted(f ^ diff)[:4]}"
        if not diff and m != 1: return "nothing is different, and one message is enough"
        if m > 6: return f"{m} messages. One for each level, and one with the leaves"
        if s > 1 + 16 * 4 * len(diff) + 4 * len(diff): return f"{n} keys, {len(diff)} different: {s} hashes and digests were sent"
    f, m, s = talk(fill([]), fill([(f"q{i}", "1") for i in range(50)]))
    if len(f) != 50: return "one side is empty"


# ------------------------------------------------------------------ part 4
class Net:
    """Servers a, b, c, ... with a clock that only we move. Messages are copied, and can be lost, late, or come twice."""
    def __init__(self, n=5, loss=0, late=0, twice=0, **kw):
        self.t = 0.0; self.q = []; self.n = itertools.count(); self.loss, self.late, self.twice = loss, late, twice; self.down = set(); self.cut = None; self.bytes = 0; self.sent = 0; self.names = "abcdefgh"[:n]
        self.node = {s: S.Node(s, self.order, lambda to, m, s=s: self.post(s, to, m), rng=random.Random(R.random()), **kw) for s in self.names}
    def order(self, key): i = sum(key.encode()) % len(self.names); return list(self.names[i:] + self.names[:i])
    def apart(self, a, b): return self.cut and (a in self.cut) != (b in self.cut)
    def post(self, a, b, m):
        if a in self.down: raise RuntimeError(f"{a} is down, and sends")
        if b not in self.names or a == b: raise RuntimeError(f"{a} sends to {b}")
        self.sent += 1; self.bytes += len(repr(m))
        for _ in range(1 + (R.random() < self.twice)):
            if R.random() >= self.loss: self.q.append((self.t + .01 + R.random() * (self.late or .02), next(self.n), a, b, copy.deepcopy(m)))
    def run(self, sec):
        end = self.t + sec
        while self.t < end - 1e-9:
            self.t = round(self.t + .01, 6); now = sorted(x for x in self.q if x[0] <= self.t) if self.q else []
            self.q = [x for x in self.q if x[0] > self.t]
            for _, _, a, b, m in now:
                if b not in self.down and not self.apart(a, b): self.node[b].receive(a, m, self.t)
            if round(self.t * 100) % 10 == 0:
                for s in self.names:
                    if s not in self.down: self.node[s].tick(self.t)
    def call(self, what, s, *a):
        """Returns a list that will hold (time, answer) as soon as done is called."""
        out = []; t = self.t; getattr(self.node[s], what)(*a, self.t, lambda x: out.append((self.t - t, copy.deepcopy(x)))); return out
    def put(self, s, key, value, context=None, sec=1.5): o = self.call("put", s, key, value, context or {}); self.run(sec); return one(o)
    def get(self, s, key, sec=1.5): o = self.call("get", s, key); self.run(sec); return one(o)
    def crash(self, s): self.down.add(s)
    def back(self, s): self.down.discard(s); self.node[s].restart()
    def vals(self, key): return {s: sorted(S.read(self.node[s].cells.get(key, EMPTY))[0], key=str) for s in self.order(key)[:3]}


def one(o):
    if len(o) != 1: raise RuntimeError(f"done was called {len(o)} times")
    return o[0][1]


K = "k"
@check(4, "writing and reading")
def _():
    w = Net(); a, b, c, d, e = w.order(K); x = w.put(a, K, "tea")
    if x != {a: 1}: return f"put: expected the context {{'{a}': 1}}, got {x}"
    if w.vals(K) != {a: ["tea"], b: ["tea"], c: ["tea"]} or any(K in w.node[s].cells or w.node[s].hints for s in (d, e)): return f"all three homes have it, and nobody else: {w.vals(K)}"
    if w.get(b, K) != (["tea"], {a: 1}): return "get at another home"
    if w.get(a, "nothing") != ([], {}): return "a key that doesn't exist: no values and an empty context"
    w.put(b, K, "coffee", x); v, x = w.get(c, K)
    if v != ["coffee"]: return f"written with the context from before: it replaces the old value, got {v}"
    o1, o2 = w.call("put", a, K, "milk", x), w.call("put", c, K, "juice", x); w.run(1.5); v, y = w.get(b, K)
    if sorted(v) != ["juice", "milk"]: return f"two clients write at the same time at two servers: both values, got {v}"
    if w.get(b, K)[0] != v: return "reading must not decide between them"
    w.put(b, K, "both", y)
    if w.get(a, K)[0] != ["both"]: return "a write with the context of both replaces both"
    w.put(a, K, None, w.get(a, K)[1])
    if w.get(c, K)[0] != []: return "deleted"


@check(4, "W and R")
def _():
    for W, RR in ((1, 1), (2, 2), (3, 1), (1, 3), (3, 3)):
        for dead in (0, 1, 2):
            w = Net(3, W=W, R=RR); a, b, c = w.order(K); [w.crash(s) for s in (b, c)[:dead]]
            o = w.call("put", a, K, "x", {}); fast = len(o); w.run(2); r = one(o); ok = 3 - dead >= W
            if (r is not None) != ok: return f"W={W} with {3 - dead} of 3 servers: put should {'work' if ok else 'fail'}, got {r}"
            if W == 1 and not fast: return "W=1: done is called at once, since this server has it"
            if ok and o[0][0] > .2: return f"W={W} with {3 - dead} servers: done after {o[0][0]:.2f} s. Don't wait for more answers than necessary"
            if not ok and not .9 <= o[0][0] <= 1.2: return f"without enough answers, done(None) comes at the timeout, and not after {o[0][0]:.2f} s"
            o = w.call("get", a, K); w.run(2); r = one(o); ok = 3 - dead >= RR
            if (r is not None) != ok or ok and o[0][0] > .2: return f"R={RR} with {3 - dead} of 3 servers: got {r} after {o[0][0]:.2f} s"
    w = Net(3, twice=1, W=3); a, b, c = w.order(K); w.crash(c)
    if w.put(a, K, "x") is not None: return "the same answer came twice, and was counted as two servers"


@check(4, "read repair")
def _():
    for _ in range(5):
        w = Net(3, sloppy=False); a, b, c = w.order(K); w.crash(c); x = w.put(a, K, "new"); w.down.discard(c); node = w.node[c]; node.restart()
        w.get(a, K, .3)
        if w.vals(K)[c] != ["new"]: return "one home answered a get with an old cell. It should have been sent the new one"
        n = w.sent; [w.get(a, K, .1) for _ in range(20)]
        if w.sent - n > 100: return "all have the same, and still something is repaired"
        w = Net(3, sloppy=False, R=1); a, b, c = w.order(K); w.cut = {a}; w.put(b, K, "new"); w.cut = None; w.get(a, K, .3)
        if w.vals(K)[a] != ["new"]: return "the server that was asked is itself one that may need repair"
        w = Net(3, sloppy=False); a, b, c = w.order(K); w.cut = {a}; w.put(b, K, "new"); w.cut = None; g = w.get(a, K, .3)
        if g is None or g[0] != ["new"]: return f"the server that is asked has an old cell, and R=2: the answer of another one counts too, got {g}"
    for _ in range(12):
        w = Net(3, sloppy=False); a, b, c = w.order(K); w.cut = {a}; w.put(b, K, "new", sec=.1); w.cut = None; w.crash(c); w.get(b, K, 1.25)
        if w.vals(K)[a] != ["new"]: return "one home never answers. At the timeout, the others are repaired all the same"


@check(4, "a substitute with a hint")
def _():
    w = Net(5); a, b, c, d, e = w.order(K); w.crash(b); w.crash(c); o = w.call("put", a, K, "x", {}); w.run(1.5); x = one(o)
    if x is None: return "two of three homes are down, and two other servers could take their place"
    if not .3 <= o[0][0] <= .7: return f"a substitute is asked after a third of the timeout. The put took {o[0][0]:.2f} s"
    H = {s: {h: list(v) for h, v in w.node[s].hints.items() if v} for s in (d, e)}
    if sorted(h for v in H.values() for h in v) != sorted([b, c]) or K in w.node[d].cells or K in w.node[e].cells: return f"{d} and {e} keep it as hints for {b} and {c}, and not among their own cells: {H}"
    g = w.get(a, K)
    if g is None or g[0] != ["x"]: return f"a get can also ask the substitutes, got {g}"
    w.back(b); w.run(2.5)
    if w.vals(K)[b] != ["x"]: return "the owner of a hint is back, and should have got it"
    left = [h for s in (d, e) for h, v in w.node[s].hints.items() if v]
    if left != [c]: return f"the hint for {b} was delivered and can go, and that for {c} has to stay: there are hints for {left}"
    w.crash(d); w.crash(e); w.back(d); w.back(e); w.back(c); w.run(2.5)
    if w.vals(K)[c] != ["x"]: return "hints survive a crash of the substitute"
    w = Net(5, W=3); a, b, c, d, e = w.order(K); w.crash(b); w.crash(c)
    if w.put(a, K, "x") is None: return "W=3 and two homes are down: each needs a substitute of its own"
    w = Net(5); a, b, c, d, e = w.order(K); w.crash(b); w.call("put", a, K, "x", {}); w.call("put", c, K, "y", {}); w.run(.6); g = S.read(w.node[d].hints.get(b, {}).get(K, EMPTY))[0]
    if sorted(g) != ["x", "y"]: return f"two writes at the same time, both with {d} as the substitute for {b}: it must keep both, got {g}"
    w = Net(5, sloppy=False); a, b, c, d, e = w.order(K); w.crash(b); w.crash(c)
    if w.put(a, K, "x") is not None or w.node[d].hints or w.node[e].hints: return "sloppy=False: only homes count"
    w = Net(5); a, b, c, d, e = w.order(K); w.crash(b); x = w.put(a, K, "1"); w.put(a, K, "2", x); w.cut = {d}; w.back(b); w.run(.2); w.cut = None; w.run(2)
    if w.get(b, K)[0] != ["2"]: return "two writes while a home was away: the later one counts"


@check(4, "a crash forgets what was being done")
def _():
    for _ in range(5):
        w = Net(3, sloppy=False); a, b, c = w.order(K); o = w.call("put", a, K, "x", {})
        for _ in range(20):
            if any(m[3] == a for m in w.q): break
            w.run(.01)
        else: return "no server has answered a put"
        w.crash(a); w.crash(b); w.crash(c); w.back(a); p = w.call("put", a, K, "y", {}); w.run(1.5)
        if o: return "done was called for a request from before the crash"
        if one(p) is not None: return "an answer from before the crash was counted for a request after it"
        if sorted(w.vals(K)[a]) != ["x", "y"]: return f"cells survive a crash, got {w.vals(K)[a]}"


@check(4, "comparing in the background")
def _():
    for _ in range(3):
        w = Net(5, sloppy=False); keys = [f"key{i}" for i in range(150)]
        for k in keys: w.call("put", w.order(k)[0], k, "v", {})
        w.run(2); base = {s: len(n.cells) for s, n in w.node.items()}; w.crash("c"); ch = keys[:6]
        for k in ch: s = next(s for s in w.order(k)[:3] if s != "c"); w.call("put", s, k, "changed", S.read(w.node[s].cells[k])[1])
        for k in ("fresh1", "fresh2", "fresh3"): s = next(s for s in w.order(k)[:3] if s != "c"); w.call("put", s, k, "f", {})
        w.run(2); w.back("c"); w.bytes = 0; w.run(12)
        for k in ch + ["fresh1", "fresh2", "fresh3"]:
            v = {tuple(x) for x in w.vals(k).values()}
            if len(v) != 1: return f"12 seconds after the server came back, and nobody has read anything: {k} is {w.vals(k)}"
        if sum(len(n.cells) for n in w.node.values()) != 3 * 153: return "each key should be at its three homes, and nowhere else"
        if w.bytes > 70000: return f"9 keys were different, and {w.bytes} bytes were sent in 12 seconds. The keys that are equal must not be sent"
        w.bytes = 0; w.run(5)
        if w.bytes > 9000: return f"nothing is different, and {w.bytes} bytes were sent in 5 seconds"


@check(4, "a split network, and clients on both sides")
def _():
    for _ in range(4):
        w = Net(5); a, b, c, d, e = w.order(K); x = w.put(a, K, ["base"]); w.cut = {a, d}
        p, q = w.put(a, K, ["base", "left"], x), w.put(b, K, ["base", "right"], x)
        if p is None or q is None: return f"with substitutes, both sides can write: got {p} and {q}"
        w.cut = None; w.run(6); g = w.get(c, K)
        if sorted(g[0]) != [["base", "left"], ["base", "right"]]: return f"after the split, both values are there: got {g}"
        if len({tuple(map(str, v)) for v in w.vals(K).values()}) != 1: return f"after 6 seconds, all homes should agree: {w.vals(K)}"
        w.crash(b); w.put(a, K, None, g[1]); w.crash(d); w.run(.5); w.back(b); w.back(d); w.run(6)
        if any(w.vals(K).values()): return f"deleted while one home was away. It must not come back with it: {w.vals(K)}"


@check(4, "everything at once")
def _():
    # Each write adds its name to what its client has read, as with a shopping cart. So no confirmed name may ever disappear.
    for r in range(6):
        w = Net(5, loss=.15, late=.15, twice=.1); keys = ["k1", "k2", "k3"]; sure = {k: set() for k in keys}; tried = {k: set() for k in keys}; jobs = []; i = 0
        for step in range(60):
            for k in keys:
                up = [s for s in w.order(k)[:3] if s not in w.down]
                if up and R.random() < .6:
                    i += 1; s = R.choice(up); n = i; tried[k].add(n)
                    def got(x, k=k, s=s, n=n, w=w):
                        if x is None or s in w.down: return
                        cart = sorted(set().union(*x[0], {n}))
                        w.node[s].put(k, cart, x[1], w.t, lambda c: sure[k].add(n) if c is not None else None)
                    w.node[s].get(k, w.t, got)
            f = R.random()
            if f < .1 and len(w.down) < 2: w.crash(R.choice([s for s in w.names if s not in w.down]))
            elif f < .25 and w.down: w.back(R.choice(sorted(w.down)))
            elif f < .32: w.cut = set(R.sample(w.names, 2))
            elif f < .45: w.cut = None
            w.run(R.choice([.1, .3, .5]))
        w.cut = None; w.loss = 0; [w.back(s) for s in list(w.down)]; w.run(15)
        for k in keys:
            homes = [w.node[s].cells.get(k, EMPTY) for s in w.order(k)[:3]]
            if any(h != homes[0] for h in homes): return f"15 seconds after the last trouble, the homes of {k} are different"
            v = set().union(*S.read(homes[0])[0], set())
            if sure[k] - v: return f"{k}: the writes {sorted(sure[k] - v)[:5]} were confirmed and have disappeared"
            if v - tried[k]: return "a value that nobody wrote"
            if len(sure[k]) < 5: return f"only {len(sure[k])} of {len(tried[k])} writes were confirmed"
        left = [h for n in w.node.values() for h, x in n.hints.items() if x]
        if left: return f"15 seconds after the last trouble, there are still hints for {left}"


for p in (1, 2, 3, 4):
    r = [ok for q, ok in results if q == p]
    if r: print(f"part {p}: {sum(r)} pass, {len(r) - sum(r)} fail")
bad = [1 for _, ok in results if not ok]
print("All checks pass." if results and not bad else f"{len(bad)} to go. Repeat this run with SEED={SEED}")
sys.exit(1 if bad else 0)
