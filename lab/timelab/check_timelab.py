r"""Checker for timelab. Put it next to timelab.py and run:
  python3 check_timelab.py 1            (or 2, 3, 4, or all)
  SEED=123 python3 check_timelab.py 3   (repeat a run)
Needs Python 3.8 or later. Time and network are simulated. Read it after you pass."""
import itertools, os, random, sys, time
import timelab as S
from timelab import Op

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


# ------------------------------------------------------------------ part 1
def a_trace(n, names="abc", flight=False):
    """A random run. Also returns the events in the order in which they really happened."""
    T = {p: [] for p in names}; air = []; real = []
    for i in range(n):
        p = R.choice(names); k = R.random(); mine = [m for m in air if m[1] == p]
        if k < .4: e = ("send", i, f"m{i}"); air.append((f"m{i}", R.choice([x for x in names if x != p])))
        elif k < .8 and mine: m = R.choice(mine); air.remove(m); e = ("get", i, m[0])
        else: e = ("do", i)
        T[p].append(e); real.append((p, e))
    return T, real


def chains(T):
    """All pairs, found by adding steps until nothing new appears."""
    P = {(a[1], b[1]) for L in T.values() for a, b in zip(L, L[1:])}; sent = {e[2]: e[1] for L in T.values() for e in L if e[0] == "send"}
    P |= {(sent[e[2]], e[1]) for L in T.values() for e in L if e[0] == "get" and e[2] in sent}
    while True:
        new = {(a, d) for a, b in P for c, d in P if b == c} - P
        if not new: return P
        P |= new


@check(1, "happened before")
def _():
    T = {"a": [("do", 1), ("send", 2, "x"), ("do", 3)], "b": [("do", 4), ("get", 5, "x"), ("send", 6, "y")], "c": [("get", 7, "y"), ("do", 8)]}; g = set(S.before(T))
    for a, b, w in [(1, 2, 1), (2, 5, 1), (1, 8, 1), (4, 7, 1), (3, 5, 0), (5, 3, 0), (1, 4, 0), (4, 1, 0), (8, 1, 0), (2, 2, 0)]:
        if ((a, b) in g) != bool(w): return f"in {T}: did {a} happen before {b}? {'Yes' if w else 'No'}"
    for _ in range(120):
        T, _ = a_trace(R.randint(0, 25)); g = set(S.before(T)); w = chains(T)
        if g != w: d = sorted(g ^ w)[0]; return f"{T}: the pair {d} is {'missing' if d in w else 'wrong'}"
    if S.before({"a": [("get", 1, "lost"), ("do", 2)]}) != {(1, 2)}: return "a message from outside has no sender here"
    if len(S.before({"a": [("do", i) for i in range(1200)]})) != 1200 * 1199 // 2: return "1,200 events in a row"


@check(1, "stamps")
def _():
    for _ in range(150):
        T, real = a_trace(R.randint(5, 40)); C = {p: S.Clock(p) for p in T}; st = {}; m = {}
        for p, e in real:
            st[e[1]] = C[p].get(m[e[2]]) if e[0] == "get" else C[p].tick()
            if e[0] == "send": m[e[2]] = st[e[1]]
        for a, b in chains(T):
            if not st[a] < st[b]: return f"{a} happened before {b}, and the stamps are {st[a]} and {st[b]}. {real}"
        if len(set(st.values())) != len(st): return "two events have the same stamp"
        if any(s[1] != p for p, e in real for s in [st[e[1]]]): return "a stamp has the name of the process where the event took place"
        if max(s[0] for s in st.values()) > len(st): return "the numbers grow faster than necessary: one more than the larger of the two is enough"
    c = S.Clock("a"); c.get((50, "b"))
    if not c.tick() > (50, "b"): return "after a message with number 50, everything here comes later"


class Lines:
    """Messages keep their order between each two processes."""
    def __init__(self, names, make): self.q = {(a, b): [] for a in names for b in names if a != b}; self.sent = 0; self.m = {a: make(a, [b for b in names if b != a], lambda to, m, a=a: self.post(a, to, m)) for a in names}
    def post(self, a, b, m): self.q[a, b].append(m); self.sent += 1
    def one(self):
        L = [k for k, v in self.q.items() if v]
        if not L: return False
        a, b = R.choice(L); self.m[b].receive(a, self.q[a, b].pop(0)); return True


@check(1, "a lock without a server")
def _():
    for _ in range(60):
        names = "abcd"[:R.randint(2, 4)]; w = Lines(names, S.Mutex); want = set(); got = 0; asked = {}; n = 0; known = {a: set() for a in names}
        for step in range(400):
            k = R.random(); a = R.choice(names); H = [x for x in names if w.m[x].holds()]
            if len(H) > 1: return f"{H[0]} and {H[1]} hold the lock at the same time"
            if H and H[0] not in want: return f"{H[0]} holds the lock without having asked for it"
            if k < .15 and a not in want: want.add(a); w.m[a].request()
            elif k < .3 and H: w.m[H[0]].release(); want.discard(H[0]); got += 1
            else: w.one()
        for _ in range(3000):
            H = [x for x in names if w.m[x].holds()]
            if len(H) > 1: return f"{H} hold the lock at the same time"
            if H: w.m[H[0]].release(); want.discard(H[0]); got += 1
            elif not w.one(): break
        if want: return f"all messages have arrived, and {sorted(want)} never got the lock"
        if got > 3 and w.sent > got * 3 * (len(names) - 1): return f"{w.sent} messages for {got} times. A request, an answer and a release for each other process are enough"
    w = Lines("ab", S.Mutex); w.m["a"].request()
    while w.one(): pass
    if not w.m["a"].holds(): return "nobody else wants it, and b has answered"
    w.m["b"].request()
    while w.one(): pass
    if w.m["b"].holds() or not w.m["a"].holds(): return "b must wait for a's release"
    w.m["a"].release(); w.m["a"].request()
    while w.one(): pass
    if not w.m["b"].holds() or w.m["a"].holds(): return "b had asked before a asked again, and a knew that"


# ------------------------------------------------------------------ part 2
def tidy(H, order, real=True):
    """What is wrong with an order, or None."""
    if len(set(order)) != len(order) or any(not 0 <= i < len(H) for i in order): return "each place at most once"
    if any(H[i].end is not None for i in set(range(len(H))) - set(order)): return "an operation with an answer was left out"
    st = {}
    for n, i in enumerate(order):
        o = H[i]; st[o.key], r = S.apply(st.get(o.key), o.action, o.arg)
        if o.end is not None and r != o.result: return f"in this order, {o} would have the result {r}"
        for j in order[n + 1:]:
            p = H[j]
            if p.end is not None and p.end < o.start and (real or p.client == o.client): return f"{p} had ended before {o} began, and comes later"


def every_order(H, real):
    """Trying everything. Only for a few operations."""
    must = [i for i, o in enumerate(H) if o.end is not None]; may = [i for i, o in enumerate(H) if o.end is None]
    return any(tidy(H, p, real) is None for k in range(len(may) + 1) for c in itertools.combinations(may, k) for p in itertools.permutations(must + list(c)))


def W(c, a, b, v, k="x"): return Op(c, a, b, k, "write", v, None)
def Rd(c, a, b, v, k="x"): return Op(c, a, b, k, "read", None, v)


def judge(f, H, w, real=True, say=""):
    g = f(list(H))
    if (g is not None) != w: return f"{say}{f.__name__}({[tuple(o) for o in H][:9]}): {'there is such an order' if w else 'there is none'}, got {g}"
    if w: e = tidy(H, list(g), real); return e and f"{say}{[tuple(o) for o in H][:9]}: the order {g} is wrong: {e}"


@check(2, "short histories")
def _():
    for say, H, w in [("a read after a write: ", [W(1, 0, 1, 5), Rd(2, 2, 3, 5)], True), ("an old value after the write has ended: ", [W(1, 0, 1, 5), Rd(2, 2, 3, None)], False), ("a read during a write may see the old value: ", [W(1, 0, 9, 5), Rd(2, 2, 3, None)], True), ("or the new one: ", [W(1, 0, 9, 5), Rd(2, 2, 3, 5)], True),
                      ("new, and then old again: ", [W(1, 0, 9, 5), Rd(2, 1, 2, 5), Rd(3, 3, 4, None)], False), ("two readers see two writes in different orders: ", [W(1, 0, 99, 1), W(2, 0, 99, 2), Rd(3, 1, 2, 1), Rd(3, 3, 4, 2), Rd(4, 1, 2, 2), Rd(4, 3, 4, 1)], False), ("a write that was sent twice: ", [W(1, 0, 1, 1), W(2, 2, 3, 2), Rd(3, 4, 5, 2), Rd(3, 6, 7, 1)], False),
                      ("nothing: ", [], True), ("no answer, but seen: ", [W(1, 0, None, 5), Rd(2, 8, 9, 5)], True), ("no answer, and never seen: ", [W(1, 0, None, 5), Rd(2, 8, 9, None)], True), ("no answer, seen, and then gone: ", [W(1, 0, None, 5), Rd(2, 8, 9, 5), Rd(2, 10, 11, None)], False), ("no answer, and only seen late: ", [W(1, 0, None, 5), Rd(2, 8, 9, None), Rd(2, 10, 11, 5)], True), ("seen before it began: ", [Rd(2, 0, 1, 5), W(1, 2, None, 5)], False), ("two counts with the same result: ", [Op(1, 0, 5, "x", "add", 1, 1), Op(2, 0, 5, "x", "add", 1, 1)], False),
                      ("both think that they were first: ", [Op(1, 0, 5, "x", "cas", (None, 1), True), Op(2, 0, 5, "x", "cas", (None, 2), True)], False), ("end and start at the same moment count as overlapping: ", [W(1, 0, 2, 5), Rd(2, 2, 3, None)], True)]:
        e = judge(S.linearizable, H, w, say=say)
        if e: return e


def small(keys="x", clients=3, n=6):
    """A random history that is right or nearly right."""
    H = []; st = {}; free = {c: 0 for c in range(clients)}
    for _ in range(R.randint(1, n)):
        c = R.randrange(clients); a = free[c] + R.randint(0, 4); b = a + R.randint(1, 8); free[c] = b + 1; k = R.choice(keys); act = R.choice(["read", "read", "write", "cas", "add"])
        arg = {"read": None, "write": R.randint(1, 3), "cas": (R.choice([None, 1, 2]), R.randint(1, 3)), "add": 1}[act]; res = {"read": R.choice([None, 1, 1, 2, 2, 3]), "write": None, "cas": R.random() < .5, "add": R.randint(1, 4)}[act]
        H.append(Op(c, a, None, k, act, arg, None) if R.random() < .12 else Op(c, a, b, k, act, arg, res))
    return H


@check(2, "random histories, compared with trying every order")
def _():
    n = [0, 0]
    for _ in range(700):
        H = small(R.choice(["x", "xy"])); w = every_order(H, True); n[w] += 1; e = judge(S.linearizable, H, w)
        if e: return e
    if min(n) < 50: return f"too few of one kind: {n}"


def one_copy(n, clients=5, keys="x", lost=0.0, values=5, acts=("read", "read", "write", "cas", "add")):
    """What clients with overlapping calls see of a store that is right. Each call takes effect at a moment in between."""
    H = []; free = [0.0] * clients; ev = []; st = {}
    for i in range(n):
        c = min(range(clients), key=lambda c: free[c]); a = free[c] + R.random(); b = a + R.random() * 4 + .01; free[c] = b; act = R.choice(acts); v = lambda: R.randrange(values) if values else i
        ev.append((a + (b - a) * R.random(), i, c, a, b, R.choice(keys), act, {"read": None, "write": v(), "cas": (v(), v()), "add": 1}[act]))
    for t, i, c, a, b, k, act, arg in sorted(ev):
        new, r = S.apply(st.get(k), act, arg); lose = R.random() < lost
        if not lose or R.random() < .5: st[k] = new
        H.append(Op(c, a, None if lose else b, k, act, arg, None if lose else r))
    R.shuffle(H); return H


@check(2, "long histories")
def _():
    t = time.time()
    for n, kw in ((1000, {}), (1000, dict(clients=8)), (3000, dict(keys="abcdefgh")), (250, dict(lost=.03, values=50))):
        H = one_copy(n, **kw); g = S.linearizable(H)
        if g is None: return f"{n} operations on a store that is right ({kw or '5 clients'}), and the answer is None"
        e = tidy(H, g) if n <= 1000 else None
        if e: return e
        if time.time() - t > 25: return f"{time.time() - t:.0f} seconds so far. Remember which operations were done in which state"
    if S.linearizable([Op(0, 2 * i, 2 * i + 1, "x", "add", 1, i + 1) for i in range(1500)]) != list(range(1500)): return "1,500 operations one after the other"


@check(2, "finding a fault")
def _():
    t = time.time()
    for _ in range(12):
        H = one_copy(150, values=0, acts=("read", "write")); w = [o for o in H if o.action == "write"]; j = R.choice([i for i, o in enumerate(H) if o.action == "read" and o.start > 60])
        old = [x.arg for x in w if any(x.end < y.start and y.end < H[j].start for y in w)]; H[j] = H[j]._replace(result=R.choice(old[-20:]))
        if S.linearizable(H) is not None: return f"{H[j]} returned a value that had been replaced before the read began"
        H = [Op(0, 2 * i, 2 * i + 1, "x", "add", 1, i + 1) for i in range(400)]; i = R.randrange(100, 399); H[i] = H[i]._replace(result=i)
        if S.linearizable(H) is not None: return "a counter gave the same number twice"
        W1 = [W(0, 10 * i, 10 * i + 9, i) for i in range(100)]; i = R.randrange(2, 99); r = [Rd(1, 10 * i + 1, 10 * i + 3, i), Rd(2, 10 * i + 5, 10 * i + 7, i - 1)]
        if S.linearizable(W1 + r) is not None: return "one reader saw the new value, and a later one the old value, both during the write"
        if S.linearizable(W1 + r[::-1][:1] + [Rd(1, 10 * i + 8, 10 * i + 9, i)]) is None: return "the old value and then the new one, both during the write, is possible"
    if time.time() - t > 15: return f"{time.time() - t:.0f} seconds. To say no, everything has to be tried, but nothing twice"


@check(2, "one order for all, without time")
def _():
    a = [W(1, 0, 1, 1, "x"), Rd(1, 2, 3, None, "y"), W(2, 0, 1, 1, "y"), Rd(2, 2, 3, None, "x")]
    for say, H, w in [("an old value from another client is allowed here: ", [W(1, 0, 1, 5), Rd(2, 2, 3, None)], True), ("but not one's own write unseen: ", [W(1, 0, 1, 5), Rd(1, 2, 3, None)], False), ("nor going backwards: ", [W(1, 0, 1, 5), Rd(2, 2, 3, 5), Rd(2, 4, 5, None)], False), ("each key alone is possible, and both together are not: ", a, False), ("the key x alone: ", [a[0], a[3]], True), ("the key y alone: ", [a[1], a[2]], True), ("the future can be seen if nobody can tell: ", [Rd(2, 0, 1, 5), W(1, 2, 3, 5)], True), ("no answer, and the client goes on: ", [W(1, 0, None, 5), Rd(1, 2, 3, None), Rd(1, 4, 5, 5)], True), ("nothing: ", [], True)]:
        e = judge(S.sequential, H, w, False, say)
        if e: return e
    n = [0, 0]
    for _ in range(500):
        H = small(R.choice(["x", "xy", "xy"])); w = every_order(H, False); n[w] += 1; e = judge(S.sequential, H, w, False)
        if e: return e
        if S.linearizable(H) is not None and not w: return "whatever is linearizable is also sequential"
    if min(n) < 40: return f"too few of one kind: {n}"


# ------------------------------------------------------------------ part 3
@check(3, "a user and his session")
def _():
    for _ in range(80):
        L = S.Leader(); P = [S.Replica() for _ in range(3)]; users = [S.Session(L, P, rng=random.Random(R.random())) for _ in range(3)]; seen = [{} for _ in users]; ver = {}
        for i in range(150):
            u = R.randrange(3); k = R.choice("xyz"); q = R.random()
            if q < .3:
                users[u].write(k, i); ver[i] = L.position; seen[u][k] = i
                if L.log[-1] != (k, i): return "a write goes to the leader, once"
            elif q < .75:
                before = [r.reads for r in P]; lead = L.reads; v = users[u].read(k); far = max([ver[x] for x in seen[u].values() if x is not None], default=0)
                if v is None and seen[u].get(k) is not None: return f"user {u} had seen {seen[u][k]} for {k}, and now there is nothing"
                if v is not None and seen[u].get(k) is not None and ver[v] < ver[seen[u][k]]: return f"user {u} had seen write {seen[u][k]}, and now {k} shows the older write {v}"
                if v is not None: seen[u][k] = v
                if L.reads > lead and any(r.position >= L.position for r in P): return "a replica has everything, and the leader was asked"
                if L.reads + sum(r.reads for r in P) - lead - sum(before) != 1: return "one read asks one copy"
            else: r = R.choice(P); r.follow(L, r.position + R.randint(0, 6))
            if i % 40 == 39:
                n = S.Session(L, P, users[u].token(), rng=random.Random(R.random()))
                if len(repr(users[u].token())) > 60: return "a token should be small"
                users[u] = n


@check(3, "sharing the work")
def _():
    L = S.Leader(); P = [S.Replica() for _ in range(4)]; s = S.Session(L, P, rng=random.Random(R.random()))
    for i in range(20): L.write("x", i)
    [r.follow(L, n) for r, n in zip(P, (5, 20, 20, 12))]
    for _ in range(200): S.Session(L, P, rng=random.Random(R.random())).read("x")
    if L.reads or min(r.reads for r in P) < 20: return f"a user who has seen nothing can ask any replica: they were asked {[r.reads for r in P]} times, and the leader {L.reads} times"
    s.write("y", 1)
    if s.read("y") != 1 or L.reads != 1: return "no replica has the write yet: only the leader can answer"
    P[1].follow(L, 21)
    for _ in range(50): s.read("x")
    if L.reads != 1: return "one replica has the write by now"
    # what was seen for one key counts for all: x is written after y, so who has seen x must also see y
    L = S.Leader(); A, B = S.Replica(), S.Replica(); L.write("photo", "there"); L.write("text", "look at the photo"); A.follow(L, 2)
    for _ in range(60):
        s = S.Session(L, [A, B], rng=random.Random(R.random()))
        if s.read("text") and s.read("photo") is None: return "the user has read a text that was written after the photo, and the photo isn't there"


@check(3, "what a user could complain about")
def _():
    for st, w in [([("write", "x", 3), ("read", "x", 2)], {(1, "own write")}), ([("read", "x", 3), ("read", "x", 2)], {(1, "backwards")}), ([("write", "x", 3), ("read", "x", 5), ("read", "x", 4)], {(2, "backwards")}), ([("read", "x", 4), ("write", "x", 5), ("read", "x", 3)], {(2, "own write"), (2, "backwards")}), ([("read", "x", 4), ("read", "y", 1), ("read", "x", 4)], set()), ([("write", "x", 1), ("read", "x", 0)], {(1, "own write")}), ([], set()), ([("read", "x", 5), ("read", "x", 2), ("read", "x", 3)], {(1, "backwards"), (2, "backwards")}), ([("write", "x", 4), ("read", "x", 3), ("read", "x", 3)], {(1, "own write"), (2, "own write")})]:
        if S.complaints(st) != w: return f"{st}: expected {sorted(w)}, got {S.complaints(st)}"
    for _ in range(300):
        st = [(R.choice(["read", "read", "write"]), R.choice("xy"), R.randint(0, 6)) for _ in range(R.randint(1, 12))]
        w = {(i, "own write") for i, (a, k, v) in enumerate(st) if a == "read" and any(b == "write" and l == k and u > v for b, l, u in st[:i])} | {(i, "backwards") for i, (a, k, v) in enumerate(st) if a == "read" and any(b == "read" and l == k and u > v for b, l, u in st[:i])}
        if S.complaints(st) != w: return f"{st}: expected {sorted(w)}, got {S.complaints(st)}"


# ------------------------------------------------------------------ part 4
@check(4, "lending a lock")
def _():
    k = S.Locks(10); a = k.acquire("ann", 100)
    if a is None or k.acquire("bob", 109) is not None: return "ann has it until 110"
    if k.acquire("ann", 105) != a: return "ann asks again: the same token"
    if k.acquire("bob", 114) is not None: return "and her time began anew at 105"
    b = k.acquire("bob", 115)
    if b is None or not b > a: return f"at 115 the time is over: bob gets it, with a larger token, got {b} after {a}"
    if k.renew(a, 116): return "ann's token is old"
    k.release(a)
    if k.acquire("cat", 117) is not None: return "ann's late release must not take the lock from bob"
    if not k.renew(b, 124) or k.acquire("cat", 133) is not None: return "bob has renewed, until 134"
    if k.renew(b, 134): return "at 134 the time is over, and it can't be renewed"
    b2 = k.acquire("bob", 140)
    if b2 is None or not b2 > b: return "the time was over in between, so bob gets a new token. Somebody else could have had it"
    k.release(b2); c = k.acquire("cat", 141)
    if c is None or not c > b2: return "released: cat gets it at once"
    k.release(c)
    if k.renew(c, 141): return "a lock that was given back can't be renewed"
    d = k.acquire("cat", 142)
    if not d > c or k.renew(c, 143): return "a new loan after a release is a new token, also for the same client"


@check(4, "knowing when to stop")
def _():
    h = S.Holder(10, 0)
    if h.may_work(0): return "nothing was asked yet"
    h.asking(100)
    if h.may_work(100): return "there is no answer yet"
    h.got(1)
    if not h.may_work(109) or h.may_work(110): return "10 seconds from the moment of asking, since the answer may have been on its way for long"
    h.asking(105)
    if not h.may_work(109) or h.may_work(110): return "asked again, and no answer yet: the old time still counts"
    h.got(1)
    if not h.may_work(114) or h.may_work(115): return "the answer came: 10 seconds from 105"
    h.asking(112); h.got(None)
    if h.may_work(112): return "the server has said no"
    for _ in range(1500):
        drift = R.choice([0, .01, .1, .5]); length = 10; off = R.randint(-100, 100); rate = 1 + drift * R.random()   # true seconds for one second of the holder's clock
        k = S.Locks(length); h = S.Holder(length, drift); t = 50.0; own = lambda t: off + t / rate; idle = 0
        for _ in range(4):
            h.asking(own(t)); at = t + R.random() * 6; tok = k.acquire("me", at); end = at + length; t = at + R.random() * 6; h.got(tok)
            for x in (0, .3, .7, 1): y = t + x * (end - t) * 1.001; assert not (y >= end and h.may_work(own(y))), f"the server's time is over, and the holder still works (drift {drift})"
            t += R.random() * 5
    h = S.Holder(100, .01); h.asking(0); h.got(1)
    if not h.may_work(98.9) or h.may_work(99.1): return "with a drift of 1%, 100 seconds are safe up to about 99.01 of one's own"


@check(4, "a client that slept too long")
def _():
    s = S.Store()
    if not s.write("x", "a", 33) or not s.write("x", "b", 34) or s.write("x", "late", 33) or s.data != {"x": "b"}: return "after a write with token 34, one with 33 is refused"
    if not s.write("y", "c", 34): return "the same token may write again"
    if s.write("z", "late", 33): return "another key makes no difference: the lock protects the whole store"
    if s.data != {"x": "b", "y": "c"}: return f"a refused write must leave nothing behind, got {s.data}"
    for _ in range(100):
        k = S.Locks(5); s = S.Store(); t = 0; toks = []; last = 0
        for i in range(30):
            t += R.randint(0, 4); tok = k.acquire(R.choice("abc"), t)
            if tok: toks.append(tok)
            if toks:
                u = R.choice(toks[-4:]); ok = s.write("x", i, u)
                if ok != (u >= last): return f"token {u}, after {last}: {'accepted' if ok else 'refused'}"
                last = max(last, u)


class World:
    """True time, and clocks that are wrong by up to a bound that they know."""
    def __init__(w, n=3, most=8): w.t = 1000; w.err = [R.randint(0, most) for _ in range(n + 1)]; w.off = [R.randint(-e, e) for e in w.err]; w.s = [S.Shard(w.clock(i)) for i in range(n)]; w.me = w.clock(n)
    def clock(w, i):
        def f():
            if R.random() < .05: w.off[i] = R.randint(-w.err[i], w.err[i])
            m = w.t + w.off[i]; return m - w.err[i], m + w.err[i]
        return f


@check(4, "one shard and its times")
def _():
    c = [100, 110]; s = S.Shard(lambda: tuple(c)); a = s.begin({"x": 1, "y": 1})
    if s.finished(a) is not None or s.read("x", 109) is not None: return "nothing is finished, and there was nothing at time 109"
    if s.read("x", 200) != S.WAIT: return "a write with a time up to 200 isn't finished: the reader has to wait"
    c[:] = [110, 120]
    if s.finished(a) is not None: return "the time 110 might be right now. Wait until it is surely over"
    c[:] = [111, 121]
    if s.finished(a) != 110: return f"the time of the write is 110, the latest that it could be at its begin, got {s.finished(a)}"
    if s.read("x", 200) != 1: return "now the reader for the time 200 can have his answer"
    if (s.read("x", 110), s.read("x", 109), s.read("z", 110)) != (1, None, None): return "at 110 it is there, at 109 not yet"
    b = s.begin({"x": 2}); c[:] = [300, 310]; t = s.finished(b)
    if not t or not t > 200: return f"somebody has read at the time 200. So no new write may get a time up to 200, got {t}"
    if (s.read("x", t - 1), s.read("x", t), s.read("y", t)) != (1, 2, 1): return "old versions stay readable"
    d, e = s.begin({"x": 3}), s.begin({"x": 4}); c[:] = [900, 910]
    if not s.finished(d) < s.finished(e) or s.read("x", 905) != 4: return "two writes at the same moment need different times"
    f = s.begin({"q": 1})
    if s.read("x", 905) != 4: return "time 905 lies before this write, so there is nothing to wait for"
    if s.read("x", 910 + 5) == S.WAIT: return "the open write is about another key"


@check(4, "before and after, on all shards")
def _():
    for _ in range(250):
        w = World(); done = []; open_ = []; reads = []; n = 0
        for _ in range(60):
            w.t += R.choice([0, 1, 1, 3])
            for x in open_[:]:
                i, tick, begin, ws = x; t = w.s[i].finished(tick)
                if t is not None:
                    open_.remove(x); done.append((t, begin, w.t, ws))
                    if not begin <= t <= w.t: return f"a write began at the true time {begin} and was finished at {w.t}, and its time is {t}"
                elif w.t - begin > 4 * max(w.err) + 2 + n: return f"after {w.t - begin} seconds a write still isn't finished, with clocks that are wrong by at most {max(w.err)}"
            k = R.random()
            if k < .35: n += 1; i = R.randrange(3); ws = {f"{i}{c}": n for c in "xy" if R.random() < .7} or {f"{i}x": n}; open_.append((i, w.s[i].begin(ws), w.t, ws))
            elif k < .6:
                t = S.now_for_reading(w.me); got = {}
                for i in R.sample(range(3), 3):
                    for c in "xy":
                        for _ in range(200):
                            v = w.s[i].read(f"{i}{c}", t)
                            if v != S.WAIT: break
                            w.t += 1
                        else: return "a reader has waited for 200 seconds"
                        got[f"{i}{c}"] = v
                at = {v: x[0] for x in done for v in x[3].values()}
                for x in done:
                    for q, v in x[3].items():
                        if got[q] is None or got[q] in at and at[got[q]] < at[v]: return f"{q}: the write {v} was finished before the reader began, and he got {got[q]}"
                reads.append((t, got))
                if len(reads) > 1 and R.random() < .5:
                    t, old = R.choice(reads)
                    for q, v in old.items():
                        g = w.s[int(q[0])].read(q, t)
                        if g != v: return f"{q} at the time {t} was {v}, and is {g} now. The past must not change"
        for a in done:
            for b in done:
                if a[2] < b[1] and not a[0] < b[0]: return f"one write was finished at the true time {a[2]}, another began at {b[1]}, and their times are {a[0]} and {b[0]}"


for p in (1, 2, 3, 4):
    r = [ok for q, ok in results if q == p]
    if r: print(f"part {p}: {sum(r)} pass, {len(r) - sum(r)} fail")
bad = [1 for _, ok in results if not ok]
print("All checks pass." if results and not bad else f"{len(bad)} to go. Repeat this run with SEED={SEED}")
sys.exit(1 if bad else 0)
