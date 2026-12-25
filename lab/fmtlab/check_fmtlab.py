r"""Checker for fmtlab. Put it next to fmtlab.py and run:
  python3 check_fmtlab.py 1            (or 2, 3, 4, or all)
  SEED=123 python3 check_fmtlab.py 3   (repeat a run)
Needs Python 3.8 or later. It writes no files. Read it after you pass."""
import os, random, struct, sys, time
import fmtlab as S
from fmtlab import Field, Message, UNKNOWN, varint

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


def refused(f, *a):
    try: f(*a)
    except ValueError: return True
    return False
def bits(k): return R.choice([0, 1, 2, R.randrange(2**R.randint(1, k)), 2**k - 1])
def signed(k): n = bits(k - 1); return n if R.random() < .6 else -n - 1
def blob(n=20): return bytes(R.randrange(256) for _ in range(R.choice([0, 1, R.randint(0, n)])))
def text(): return "".join(R.choice("abc é火\0") for _ in range(R.randint(0, 6)))
def real(): return R.choice([0.0, 1.5, -2.25, R.random() * 1e9, float("inf")])


# ------------------------------------------------------------------ part 1
SCALAR = {"int32": lambda: signed(32), "int64": lambda: signed(64), "sint64": lambda: signed(64), "bool": lambda: R.random() < .5, "double": real, "string": text, "bytes": blob}
def a_message(depth=2):
    n = R.sample([1, 2, 3, 7, 15, 16, 200, 3000, 2**29 - 1], R.randint(1, 6))
    return Message(*(Field(k, f"f{k}", a_message(depth - 1) if depth and R.random() < .25 else R.choice(list(SCALAR)), R.random() < .35) for k in n))
def one(t): return a_value(t) if isinstance(t, Message) else SCALAR[t]()
def a_value(m, p=.75): return {f.name: [one(f.type) for _ in range(R.randint(1, 4))] if f.repeated else one(f.type) for f in m.fields if R.random() < p}


@check(1, "writing")
def _():
    T1 = Message(Field(1, "a", "int32")); M = Message(Field(5, "e", "int32", True), Field(3, "c", T1), Field(1, "a", "int32"), Field(4, "s", "string", True), Field(2, "b", "string"), Field(16, "z", "sint64"), Field(6, "d", "double"), Field(7, "y", "bool"))
    for v, h in [({"a": 150}, "089601"), ({"b": "testing"}, "120774657374696e67"), ({"c": {"a": 150}}, "1a03089601"), ({"e": [1, 2, 3]}, "2a03010203"), ({"a": -2}, "08feffffffffffffffff01"), ({"z": -2}, "80010 3".replace(" ", "")), ({"z": 2**63 - 1}, "8001feffffffffffffffff01"), ({"z": -2**63}, "8001ffffffffffffffffff01"), ({"s": ["x", "", "yz"]}, "220178" "2200" "2202797a"), ({"d": 25.4}, "316666666666663940"), ({"y": True, "a": 0}, "08003801"), ({"e": [], "s": []}, ""), ({"c": {}}, "1a00"), ({"e": [1], "a": 1}, "0801" "2a0101"), ({"b": "é", "a": 1}, "08011202c3a9"), ({"a": 1, UNKNOWN: b"\x48\x05"}, "08014805")]:
        g = S.encode(M, v)
        if g != bytes.fromhex(h): return f"{v}: expected {h}, got {g.hex()}"


@check(1, "reading what was written")
def _():
    for _ in range(500):
        m = a_message(); v = a_value(m); b = S.encode(m, v); g = S.decode(m, b)
        if g != v: return f"wrote {v}, got back {g} from {b.hex()[:120]}"
        for f in m.fields:
            if f.name in g and not isinstance(f.type, Message) and type(g[f.name][0] if f.repeated else g[f.name]) != type(v[f.name][0] if f.repeated else v[f.name]): return f"{f.type}: got {g[f.name]!r}"


@check(1, "fields in any order, twice, packed or not")
def _():
    I = Message(Field(1, "x", "int32"), Field(2, "l", "int64", True), Field(3, "m", Message(Field(1, "p", "int32"), Field(2, "q", "int32")))); M = Message(Field(1, "a", "int32"), Field(2, "s", "string"), Field(3, "i", I), Field(4, "r", "int32", True), Field(5, "n", I, True), Field(6, "d", "double", True), Field(7, "b", "bool"))
    for h, w in [("0801" "0805", {"a": 5}), ("120161" "0801" "120162", {"s": "b", "a": 1}), ("22020102" "0801" "2003" "220104", {"r": [1, 2, 3, 4], "a": 1}), ("2200", {}), ("1a020801" "1a0412020708" "1a020802" "1a03120109", {"i": {"x": 2, "l": [7, 8, 9]}}), ("1a041a020801" "1a041a021002" "1a041a020803", {"i": {"m": {"p": 3, "q": 2}}}), ("2a020801" "2a020802" "2a00", {"n": [{"x": 1}, {"x": 2}, {}]}),
                 ("31" + "00" * 6 + "f03f" "3208" + "00" * 6 + "f03f", {"d": [1.0, 1.0]}), ("0880808080 10".replace(" ", ""), {"a": 0}), ("08ffffffff0f", {"a": -1}), ("0880808080 08".replace(" ", ""), {"a": -2**31}), ("3802", {"b": True}), ("3800", {"b": False})]:
        g = S.decode(M, bytes.fromhex(h))
        if g != w: return f"{h}: expected {w}, got {g}"


@check(1, "old programs and new data")
def _():
    for _ in range(300):
        new = a_message(); gone = {f.number for f in new.fields if R.random() < .5}; old = Message(*(f for f in new.fields if f.number not in gone)); v = a_value(new); b = S.encode(new, v)
        g = S.decode(old, b); known = {f.name: v[f.name] for f in old.fields if f.name in v}
        if {k: x for k, x in g.items() if k != UNKNOWN} != known: return f"a program that doesn't know {gone} should see {known}, got {g}"
        if (UNKNOWN in g) != any(f.name in v for f in new.fields if f.number in gone): return "UNKNOWN is there if and only if there was something unknown"
        back = S.decode(new, S.encode(old, g))
        if back != v: return f"new, then through an old program, then new again: from {v} became {back}"
    M = Message(Field(1, "a", "int32"), Field(2, "s", "string"), Field(3, "r", "int32", True), Field(4, "m", Message(Field(1, "x", "int32"))))
    for h, w in [("0a0161" "0801", {"a": 1, UNKNOWN: b"\x0a\x01a"}), ("1005", {UNKNOWN: b"\x10\x05"}), ("1d01020304", {UNKNOWN: b"\x1d\1\2\3\4"}), ("0d01020304" "4d05060708" "0802", {"a": 2, UNKNOWN: bytes.fromhex("0d010203044d05060708")}), ("22041001 0801".replace(" ", ""), {"m": {"x": 1, UNKNOWN: b"\x10\1"}}), ("22021001" "22021002", {"m": {UNKNOWN: b"\x10\1\x10\2"}})]:
        g = S.decode(M, bytes.fromhex(h))
        if g != w: return f"{h}: expected {w}, got {g}"


@check(1, "bytes that can't be right")
def _():
    M = Message(Field(1, "a", "int32"), Field(2, "s", "string"), Field(3, "r", "int32", True), Field(4, "m", Message(Field(1, "x", "int32"))), Field(5, "d", "double"), Field(6, "e", "double", True))
    for h, w in {"08": "a value is missing", "80": "half a number", "0880": "half a value", "1203616200"[:8]: "a text that is too short", "0005": "field number 0", "0b" + "00" * 4: "wire type 3", "0c" + "00" * 8: "wire type 4", "0e": "wire type 6", "0f": "wire type 7", "1201ff": "a text that isn't UTF-8", "1a0180": "half a number in a packed field", "22020880": "half a value in an inner message", "2901020304050607": "7 bytes for a double", "3209" + "00" * 9: "9 bytes of packed doubles", "4a05": "an unknown field that is too short", "4d010203": "3 bytes for wire type 5", "08" + "ff" * 9 + "7f": "more than 64 bits"}.items():
        if not refused(S.decode, M, bytes.fromhex(h)): return f"{h} ({w}) should be a ValueError, got {S.decode(M, bytes.fromhex(h))}"
    for _ in range(3000):
        m = a_message(); d = bytearray(S.encode(m, a_value(m))) or bytearray(b"\0")
        for _ in range(R.randint(1, 3)): d[R.randrange(len(d))] = R.randrange(256)
        try: S.decode(m, bytes(d[:R.randint(0, len(d))]))
        except ValueError: pass
        except Exception as e: return f"{type(e).__name__} instead of ValueError"


# ------------------------------------------------------------------ part 2
def rec(name, *fields): return {"type": "record", "name": name, "fields": [dict(name=n, type=t, **kw) for n, t, kw in ((*f, {})[:3] for f in fields)]}
def enum(name, *s, **kw): return {"type": "enum", "name": name, "symbols": list(s), **kw}
def arr(s): return {"type": "array", "items": s}
def mp(s): return {"type": "map", "values": s}
PRIM = {"null": lambda: None, "boolean": lambda: R.random() < .5, "int": lambda: signed(32), "long": lambda: signed(64), "double": real, "string": text, "bytes": blob}
NAMES = "pqrstu"


def a_schema(depth=2, union=True):
    k = R.random()
    if not depth or k < .4: return R.choice(list(PRIM))
    if k < .5: return enum("E", *R.sample("ABCD", R.randint(1, 4)))
    if k < .6: return arr(a_schema(depth - 1))
    if k < .68: return mp(a_schema(depth - 1))
    if k < .8 and union:
        out = []; seen = set()
        for _ in range(R.randint(1, 4)):
            s = a_schema(depth - 1, False); n = s if isinstance(s, str) else s["type"]
            if n not in seen: seen.add(n); out.append(s)
        return out
    return rec("R", *((n, a_schema(depth - 1)) for n in R.sample(NAMES, R.randint(1, 4))))


def a_datum(s):
    if isinstance(s, list): return a_datum(R.choice(s))
    t = s if isinstance(s, str) else s["type"]
    if t in PRIM: return PRIM[t]()
    if t == "enum": return R.choice(s["symbols"])
    if t == "array": return [a_datum(s["items"]) for _ in range(R.randint(0, 3))]
    if t == "map": return {text(): a_datum(s["values"]) for _ in range(R.randint(0, 3))}
    return {f["name"]: a_datum(f["type"]) for f in s["fields"]}


def evolve(s):
    """The same schema after somebody has worked on it. Not every change is harmless."""
    if R.random() < .06: return a_schema(1)
    if isinstance(s, list):
        s = [evolve(x) if R.random() < .3 else x for x in s]; seen = set(); out = []
        for x in s:
            k = x if isinstance(x, str) else "union" if isinstance(x, list) else x["type"]
            if k != "union" and k not in seen: seen.add(k); out.append(x)
        R.shuffle(out)
        return out if out and R.random() < .8 else (out or ["null"])[0]
    if isinstance(s, str):
        k = R.random()
        if k < .3: return {"int": R.choice(["long", "double"]), "long": R.choice(["double", "int"]), "string": "bytes", "bytes": "string"}.get(s, s)
        return ["null", s] if k < .4 and s != "null" else s
    s = dict(s)
    if s["type"] == "enum":
        k = R.random()
        if k < .4: s["symbols"] = R.sample("ABCD", R.randint(1, 4))
        if R.random() < .4: s["default"] = R.choice(s["symbols"])
        if R.random() < .05: s["name"] = "E2"
    elif s["type"] == "array": s["items"] = evolve(s["items"])
    elif s["type"] == "map": s["values"] = evolve(s["values"])
    else:
        F = [dict(f, type=evolve(f["type"])) for f in s["fields"] if R.random() < .85]; used = {f["name"] for f in F}
        for f in F:
            if R.random() < .12: f["aliases"] = ["old", f["name"]]; f["name"] += "2"
        for n in NAMES:
            if n not in used and R.random() < .15: t = a_schema(1, False); F.append({"name": n, "type": t, **({"default": a_datum(t)} if R.random() < .7 else {})})
        R.shuffle(F); s["fields"] = F
    return s


@check(2, "writing")
def _():
    P = rec("P", ("name", "string"), ("age", ["null", "int"]), ("tags", arr("string")))
    for s, v, h in [("long", 0, "00"), ("long", -1, "01"), ("int", 1, "02"), ("long", -64, "7f"), ("long", 64, "8001"), ("string", "foo", "06666f6f"), ("null", None, ""), ("boolean", True, "01"), ("bytes", b"\xff", "02ff"), (rec("t", ("a", "long"), ("b", "string")), {"b": "foo", "a": 27}, "3606666f6f"), (arr("long"), [3, 27], "04063600"), (arr("long"), [], "00"), (mp("int"), {"a": 1}, "0202610200"), (["null", "string"], "a", "020261"), (["null", "string"], None, "00"), (["int", "long"], 2**40, "028080808080 40".replace(" ", "")), (["int", "double"], 1.0, "02000000000000f03f"), (enum("E", "A", "B"), "B", "02"),
                    (P, {"name": "Ada", "age": None, "tags": ["x"]}, "06416461" "00" "02027800"), (["int", "boolean"], True, "0201")]:
        g = S.write(s, v)
        if g != bytes.fromhex(h): return f"{v!r} as {s}: expected {h}, got {g.hex()}"


GROWS = [("int", "long"), ("int", "double"), ("long", "double"), ("string", "bytes"), ("bytes", "string")]
def doubtful(s):
    """Does it have a union in which a value of one schema would be read with an earlier one? Then the rule changes values."""
    if isinstance(s, str): return False
    if isinstance(s, list): return any((b, a) in GROWS for i, b in enumerate(s) if isinstance(b, str) for a in s[:i] if isinstance(a, str)) or any(map(doubtful, s))
    return any(doubtful(x) for x in [s[k] for k in ("items", "values") if k in s] + [f["type"] for f in s.get("fields", ())])


@check(2, "reading with the writer's own schema")
def _():
    for _ in range(600):
        s = a_schema(3)
        if doubtful(s): continue
        v = a_datum(s); b = S.write(s, v); g = S.read(s, s, b)
        if g != v or type(g) != type(v): return f"{v!r} as {s}: got back {g!r}"
        if not refused(S.read, s, s, b + b"\0"): return "a byte too many should be a ValueError"
        if b and not refused(S.read, s, s, b[:-1]): return f"{s}: a byte too few should be a ValueError"
    L = arr("int"); M = mp("string")
    for s, h, w in [(L, "0202" "0204" "00", [1, 2]), (L, "0304" "0204" "00", [1, 2]), (L, "0102" "02" "0406 08".replace(" ", "") + "00", [1, 3, 4]), (M, "0108" "0261 0262".replace(" ", "") + "020263 026400".replace(" ", ""), {"a": "b", "c": "d"})]:
        g = S.read(s, s, bytes.fromhex(h))
        if g != w: return f"blocks: {h} is {w}, got {g}"
        W = rec("W", ("gone", s), ("n", "int")); X = rec("W", ("n", "int"))
        if S.read(W, X, bytes.fromhex(h) + b"\x0e") != {"n": 7}: return "blocks in a field that is skipped"
    for s, h in [("boolean", "02"), ("string", "01"), ("string", "0461"), ("string", "02ff"), (["null"], "02"), (["null"], "01"), (enum("E", "A"), "02"), ("int", "8080808020"), (L, "02"), ("double", "00" * 7), (rec("R", ("a", "string"), ("b", "int")), "01"), (rec("R", ("a", "bytes"), ("b", "bytes"), ("c", "int")), "0261" "05")]:
        if not refused(S.read, s, s, bytes.fromhex(h)): return f"{h} can't be {s}"


@check(2, "reading with another schema")
def _():
    F = lambda *f: rec("P", *f); A = enum("E", "A", "B", "C"); D = enum("E", "B", "A", default="A")
    good = [(F(("a", "int"), ("b", "string")), F(("b", "string"), ("a", "int")), {"a": 1, "b": "x"}, {"a": 1, "b": "x"}), (F(("a", "int"), ("b", mp(arr("string"))), ("c", "int")), F(("c", "long")), {"a": 1, "b": {"k": ["x", "y"], "l": []}, "c": 5}, {"c": 5}), (F(("a", "int")), F(("a", "int"), ("n", "string", {"default": "none"}), ("l", arr("int"), {"default": [1]})), {"a": 1}, {"a": 1, "n": "none", "l": [1]}),
            (F(("first", "string")), F(("given", "string", {"aliases": ["forename", "first"]})), {"first": "Ada"}, {"given": "Ada"}), (A, D, "C", "A"), (A, D, "B", "B"), (arr("int"), arr("double"), [1, 2], [1.0, 2.0]), ("string", "bytes", "é", "é".encode()), ("bytes", "string", b"hi", "hi"), (["null", "int"], "long", 5, 5), ("int", ["null", "double"], 5, 5.0), ("int", ["null", "double", "long"], 5, 5.0), (["double", "int"], ["double", "int"], 5, 5.0), (["string", "null"], ["null", "bytes"], "a", b"a"), (F(("a", ["null", "int"])), F(("a", ["int", "null"], {"default": 0})), {"a": None}, {"a": None}),
            (["null", F(("a", "int"))], ["null", F(("b", "int", {"default": 3}))], {"a": 1}, {"b": 3}), (F(("x", rec("Q", ("a", "int")))), F(("x", rec("Q", ("a", "long"), ("z", "null", {"default": None})))), {"x": {"a": 4}}, {"x": {"a": 4, "z": None}}), (F(("a", "int"), ("b", "int")), F(("b", "int", {"aliases": ["a"]})), {"a": 1, "b": 2}, {"b": 2})]
    for w, r, v, want in good:
        g = S.read(w, r, S.write(w, v))
        if g != want or type(g) != type(want): return f"written as {w}, read as {r}: {v!r} should become {want!r}, got {g!r}"
    if not all(type(x) is float for x in S.read(arr("int"), arr("double"), S.write(arr("int"), [1]))): return "an int that is read as a double is a float in Python"
    r = F(("a", "int"), ("l", arr("int"), {"default": []})); w = F(("a", "int")); S.read(w, r, S.write(w, {"a": 1}))["l"].append(9)
    if S.read(w, r, S.write(w, {"a": 1}))["l"]: return "the program changed the list that it got, and with it the default in the schema"
    for w, r, v in [("long", "int", 1), ("double", "long", 1.0), ("string", "int", "a"), (F(("a", "int")), F(("b", "int")), {"a": 1}), (F(("a", "int")), rec("Q", ("a", "int")), {"a": 1}), (A, enum("E", "A", "B"), "C"), (A, enum("X", "A", "B", "C"), "A"), (["null", "int"], "int", None), ("int", ["null", "string"], 1), (arr("int"), mp("int"), []), ("bytes", "string", b"\xff"), ("null", "int", None), ("boolean", "int", True), (["null", F(("a", "int"))], ["null", F(("b", "int"))], {"a": 1})]:
        if not refused(S.read, w, r, S.write(w, v)): return f"written as {w}, read as {r}: {v!r} has no meaning there, and should be a ValueError"


@check(2, "is it safe?")
def _():
    yes = no = 0
    for _ in range(4000):
        w = a_schema(R.randint(1, 3)); r = evolve(w); c = S.can_read(w, r); bad = None
        for _ in range(25):
            v = a_datum(w)
            try: g = S.read(w, r, S.write(w, v))
            except ValueError: bad = v; break
            if not S.fits(r, g): return f"{v!r}, written as {w}, read as {r}: got {g!r}, which doesn't fit the reader's schema"
        if c and bad is not None: return f"can_read says yes for {w} and {r}, but {bad!r} can't be read"
        yes += bool(c); no += not c
    if min(yes, no) < 400: return f"can_read says yes {yes} times and no {no} times. Both should happen often"
    F = lambda *f: rec("P", *f)
    for w, r, c in [("int", "long", 1), ("long", "int", 0), ("bytes", "string", 0), ("string", "bytes", 1), (enum("E", "A"), enum("E", "B", "A"), 1), (enum("E", "A", "B"), enum("E", "A"), 0), (enum("E", "A", "B"), enum("E", "A", default="A"), 1), (F(("a", "int")), F(("b", "int")), 0), (F(("a", "int")), F(("b", "int", {"default": 0})), 1), (F(("a", "string")), F(("a", "int", {"default": 0})), 0), (F(("a", "string")), F(), 1), ("int", ["null", "long"], 1), (["null", "int"], "int", 0), (["int"], "long", 1), (["null", "int"], ["double", "null"], 1), (arr("long"), arr("int"), 0), (mp(["null", "int"]), mp("int"), 0), (F(("old", "int")), F(("new", "int", {"aliases": ["old"]})), 1), (["null", arr("int")], ["null", arr("string"), arr("int")], 0)]:
        if S.can_read(w, r) != bool(c): return f"can {r} read everything from {w}? {'Yes' if c else 'No'}"


# ------------------------------------------------------------------ part 3
def stretches(L):
    out = []
    for x in L:
        if out and out[-1][0] == x: out[-1][1] += 1
        else: out.append([x, 1])
    return out


def limit(L, w):
    """What the rule in the task allows."""
    n = open_ = 0
    for x, k in stretches(L):
        take = min(k, -open_ % 8)
        if k - take >= 8:
            open_ += take; g = (open_ + 7) // 8; n += g * w + len(varint(g * 2 + 1)) * bool(g); open_ = 0; n += len(varint((k - take) * 2)) + (w + 7) // 8
        else: open_ += k
    g = (open_ + 7) // 8; return n + g * w + len(varint(g * 2 + 1)) * bool(g)


def numbers(w, n):
    out = []
    while len(out) < n: out += [R.randrange(2**w)] * R.choice([1, 1, 1, 2, 7, 8, 9, 40, 700])
    return out[:n]


@check(3, "runs and packed bits: reading")
def _():
    for h, w, n, x in [("0388c6fa", 3, 8, list(range(8))), ("0388c6fa", 3, 5, list(range(5))), ("c80107", 3, 100, [7] * 100), ("0205" "0388c6fa", 3, 9, [5, *range(8)]), ("1000", 0, 0, []), ("10", 0, 8, [0] * 8), ("080102", 9, 4, [513] * 4), ("0301020304050607ff", 8, 8, [1, 2, 3, 4, 5, 6, 7, 255]), ("05" "55" "0f", 1, 16, [1, 0] * 4 + [1] * 4 + [0] * 4), ("0855", 8, 3, [0x55] * 3)]:
        g = S.unpack(bytes.fromhex(h), w, n)
        if list(g) != x: return f"{h} with {w} bits: expected {x[:20]}, got {list(g)[:20]}"
    for h, w, n in [("", 3, 1), ("0388c6", 3, 8), ("0388c6fa", 3, 9), ("10", 3, 8), ("80", 3, 1), ("0007" * 9, 3, 1), ("01" * 5, 3, 1), ("06", 1, 3)]:
        if not refused(S.unpack, bytes.fromhex(h), w, n): return f"{h or 'nothing'} with {w} bits doesn't contain {n} numbers"
    if not refused(S.unpack, varint(2**21 + 1) + b"\0", 3, 10**6): return "a header that promises too many groups"
    t = time.time()
    if list(S.unpack(varint(2**22 + 1), 0, 5)) != [0] * 5 or time.time() - t > .3: return "with 0 bits, all numbers are 0, however many groups the header promises"


@check(3, "runs and packed bits: writing")
def _():
    if S.pack(list(range(8)), 3).hex() != "0388c6fa": return f"0 to 7 with 3 bits: expected 0388c6fa, got {S.pack(list(range(8)), 3).hex()}"
    for _ in range(400):
        w = R.choice([0, 1, 2, 3, 7, 8, 9, 13, 32]); L = numbers(w, R.choice([0, 1, 7, 8, 9, R.randint(0, 300)])); b = S.pack(L, w)
        if list(S.unpack(b, w, len(L))) != L: return f"{L[:30]} with {w} bits didn't come back"
        if len(b) > limit(L, w): return f"{[tuple(x) for x in stretches(L)][:12]} (number, how often) with {w} bits: {len(b)} bytes, and {limit(L, w)} are enough"
        at = n = 0  # only the last packed group may be filled up
        while at < len(b):
            h, at = S.read_varint(b, at)
            if h & 1: at += (h >> 1) * w; n += (h >> 1) * 8
            else: at += (w + 7) // 8; n += h >> 1
            if n > len(L) and at < len(b): return "a group was filled up with zeros, although more follows"
        if n - len(L) > 7 or at != len(b): return "the bytes have a part that nobody needs"


def column(t, n):
    k = R.random(); P = [signed(64) if t == "int" else blob(40) for _ in range(R.choice([1, 3, 50]) if k < .7 else n + 1)]
    q = R.choice([0, 0, .2, 1]); return [None if R.random() < q else R.choice(P) for _ in range(n)]


@check(3, "a column comes back")
def _():
    for _ in range(300):
        t = R.choice(["int", "bytes"]); v = column(t, R.choice([0, 1, 8, 9, R.randint(0, 400)])); g = S.decode_column(t, S.encode_column(t, v))
        if list(g) != v: return f"{t}: {v[:12]} became {list(g)[:12]}"


@check(3, "a column is short")
def _():
    n = 20000; big = [R.randrange(-2**62, 2**62) for _ in range(n)]
    for what, t, v, most in [("one value 20,000 times", "int", [5] * n, 40), ("only None", "bytes", [None] * n, 40), ("four words, sorted", "bytes", sum(([w] * (n // 4) for w in (b"red", b"green", b"blue", b"black")), []), 90), ("four words, mixed", "bytes", [R.choice([b"red", b"green", b"blue", b"black"]) for _ in range(n)], n // 4 + 120), ("100 numbers, mixed", "int", [R.randrange(100) * 10**12 for _ in range(n)], n * 7 // 8 + 900), ("different numbers", "int", big, 8 * n + 60), ("different words", "bytes", [b"%08d" % i for i in range(n)], 12 * n + 60), ("different numbers, half of them None", "int", [x if i % 2 else None for i, x in enumerate(big)], 4 * n + n // 8 + 80)]:
        b = S.encode_column(t, v)
        if list(S.decode_column(t, b)) != v: return f"{what}: didn't come back"
        b = len(b)
        if b > most: return f"{what}: {b} bytes, and {most} are enough"


# ------------------------------------------------------------------ part 4
class Counted:
    def __init__(s, b): s.b = b; s.log = []
    def __call__(s, at, n):
        if at < 0 or n < 0 or at + n > len(s.b): raise RuntimeError(f"read({at}, {n}) in a file of {len(s.b)} bytes")
        s.log.append((at, n)); return s.b[at:at + n]
    def took(s): n = sum(x for _, x in s.log); s.log = []; return n


def answer(schema, rows, columns, where):
    """The plain way: look at every row."""
    at = {n: i for i, (n, _) in enumerate(schema)}; out = []
    def ok(r, c, o, v):
        x = r[at[c]]
        if o == "is null": return x is None
        return x is not None and {"=": x == v, "<": x < v, "<=": x <= v, ">": x > v, ">=": x >= v}[o]
    return [tuple(r[at[c]] for c in columns) for r in rows if all(ok(r, *w) for w in where)]


SC = [("id", "int"), ("city", "bytes"), ("note", "bytes"), ("price", "int")]
OPS = ["=", "<", "<=", ">", ">="]


@check(4, "questions, compared with looking at every row")
def _():
    for _ in range(60):
        words = [blob(30) for _ in range(6)] + [b"", b"\xff" * 16, b"\xff" * 20, b"\xff" * 16 + b"\0", b"a" * 16, b"a" * 17, b"a" * 15 + b"\xff" * 9, b"a" * 15 + b"\xff"]; n = R.choice([0, 1, 10, 95, 200])
        rows = [(i, R.choice([None, *words]), R.choice(words), R.choice([None, signed(8), signed(64)])) for i in range(n)]
        if R.random() < .5: rows.sort(key=lambda r: (r[1] is None, r[1] or b""))
        f = Counted(S.write_table(SC, rows, R.choice([1, 10, 1000]))); r = S.Reader(f, len(f.b))
        if [tuple(x) for x in r.schema] != SC: return f"schema: got {r.schema}"
        for _ in range(12):
            where = []
            for _ in range(R.choice([0, 1, 1, 2, 3])):
                c = R.randrange(4); t = SC[c][1]; where.append((SC[c][0], R.choice(OPS + ["is null"]), R.choice(words + [w[:16] for w in words] + [w + b"\0" for w in words]) if t == "bytes" else R.choice([0, signed(8), R.randint(0, 200)] + [x[c] for x in rows if x[c] is not None][:3])))
            cols = [SC[i][0] for i in R.sample(range(4), R.randint(1, 4))]; w = answer(SC, rows, cols, where); g = r.select(cols, where)
            if [tuple(x) for x in g] != w: return f"{cols} where {where}, in {n} rows: expected {len(w)} rows {str(w)[:150]}, got {len(g)} rows {str(g)[:150]}"


def orders(n=20000):
    rows = []; T = 10**9
    for i in range(n): T += R.randint(1, 60); rows.append((T, R.choice([b"Lima", b"Oslo", b"Pune", b"Rome"]), b"%030d" % R.randrange(10**30), R.randrange(100, 10**6)))
    return rows


@check(4, "only the columns that are asked for")
def _():
    rows = orders(8000); b = S.write_table(SC, rows, 1000); f = Counted(b); r = S.Reader(f, len(b))
    if len(f.log) > 2: return f"opening took {len(f.log)} reads"
    head = f.took()
    if head > 8 * 4 * 160: return f"the description has {head} bytes"
    for c, most in (("city", 8 * 300), ("price", 8 * 8060), ("id", 8 * 8060)):
        if len(r.select([c])) != 8000: return "8,000 rows"
        n = f.took()
        if n > most: return f"select({[c]}) read {n} bytes of {len(b)}. {most} are enough"
    r.select(["price", "price", "id"], [("price", ">", 0), ("price", "<", 10**7)])
    if len(f.log) != len(set(f.log)) or f.took() > 2 * 8 * 8060: return "a column was read twice for one question"


@check(4, "groups that can't match")
def _():
    rows = orders(); b = S.write_table(SC, rows, 1000); f = Counted(b); r = S.Reader(f, len(b)); f.took()
    for i in (0, 7, 999, 1000, 13500, 19999):
        t = rows[i][0]
        if r.select(["note"], [("id", "=", t)]) != [(rows[i][2],)]: return "one row by its id"
        n = f.took()
        if n > 8060 + 34060: return f"one row by a sorted id read {n} bytes. One group with two columns has about 42,000"
    a, z = rows[5000][0], rows[5999][0]
    for w in ([("id", ">=", a), ("id", "<=", z)], [("id", ">", rows[4999][0]), ("id", "<", rows[6000][0])]):
        if len(r.select(["price"], w)) != 1000 or f.took() > 2 * 8060: return f"{w} is exactly one group"
    for w in ([("id", "<", rows[0][0])], [("id", ">", rows[-1][0])], [("id", "=", 0)], [("id", "is null", None)], [("city", ">", b"Rome")], [("city", "<", b"Lima")], [("city", "=", b"Lima"), ("price", "<", 100)]):
        if r.select(["note"], w) or f.took(): return f"{w} can be answered from the description alone"
    half = [(i, None if i < 1000 else i) for i in range(2000)]; b2 = S.write_table([("i", "int"), ("x", "int")], half, 1000); f2 = Counted(b2); q = S.Reader(f2, len(b2)); f2.took()
    if len(q.select(["i"], [("x", ">=", 0)])) != 1000 or f2.took() > 2 * 8060: return "a group in which a column is always None can't match a comparison"
    if q.select(["i"], [("i", "<", 1000), ("x", ">=", 0)]) or f2.took(): return "in the first group x is always None, and in the second no i is below 1000. No column is needed"
    if len(q.select(["i"], [("x", "is null", 0)])) != 1000 or f2.took() > 8060 + 60: return "“is null” needs only the groups that have a None"
    long = sorted(b"warehouse/%05d/%040d" % (i // 7, i) for i in range(5000)); b2 = S.write_table([("k", "bytes")], [(x,) for x in long], 100); f2 = Counted(b2); q = S.Reader(f2, len(b2))
    if f2.took() > 50 * 160: return "keep at most 16 bytes of a long value as a bound"
    if q.select(["k"], [("k", "=", long[2222])]) != [(long[2222],)] or f2.took() > 6 * 100 * 62: return "long values with sorted beginnings: few groups can match"


@check(4, "columns that nobody needs in the end")
def _():
    rows = orders(6000); X = b"\1" * 30; rows[4321] = (*rows[4321][:2], X, rows[4321][3]); b = S.write_table(SC, rows, 1000); f = Counted(b); r = S.Reader(f, len(b)); f.took()
    if r.select(["id", "price"], [("note", "=", X)]) != [(rows[4321][0], rows[4321][3])]: return "one row by its note"
    n = f.took()
    if n > 6 * 34060 + 2 * 8060: return f"{n} bytes. Look at the column in the condition first, and at the others only in a group with a match"
    r.select(["id"], [("city", "=", b"Moss"), ("note", ">", b"")]); n = f.took()
    if n > 6 * 300: return f"no city matches, and {n} bytes were read. If one condition excludes all rows of a group, the next needs no column"


for p in (1, 2, 3, 4):
    r = [ok for q, ok in results if q == p]
    if r: print(f"part {p}: {sum(r)} pass, {len(r) - sum(r)} fail")
bad = [1 for _, ok in results if not ok]
print("All checks pass." if results and not bad else f"{len(bad)} to go. Repeat this run with SEED={SEED}")
sys.exit(1 if bad else 0)
