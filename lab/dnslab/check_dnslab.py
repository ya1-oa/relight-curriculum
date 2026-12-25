r"""Checker for dnslab. Put it next to dnslab.py and run:
  python3 check_dnslab.py 1            (or 2, 3, 4, or all)
  SEED=123 python3 check_dnslab.py 3   (repeat a run)
Needs Python 3.8 or later. Part 4 also needs sockets and threads. Nothing leaves your machine: parts 1 to 3 have no
sockets, and part 4 only uses 127.0.0.1. Read it after you pass."""
import os, random, socket, struct, sys, threading, time
import dnslab as S
from dnslab import A, NS, CNAME, SOA, MX, TXT, AAAA, OPT, IN, Message, Record, Question

SEED = int(os.environ.get("SEED") or time.time_ns() % 2**31)
R = random.Random(SEED)
part = next((a for a in sys.argv[1:] if a in ("1", "2", "3", "4", "all")), "all")
results = []
print("seed", SEED)


def check(p, name):
    def deco(f):
        if part not in ("all", str(p)): return f
        if p == 4 and sys.platform == "emscripten": ok, why = False, "this part opens sockets, so it can't run here. Copy both files to Linux, macOS, WSL or Termux"
        else:
            try: r = f(); ok = r is None; why = "" if ok else str(r)
            except RecursionError: ok, why = False, "RecursionError: something goes round in a circle"
            except Exception as e: ok, why = False, f"{type(e).__name__}: {e}"
        results.append((p, ok)); print(f"{'pass' if ok else 'FAIL'}  [{p}] {name}{'  -- ' + why[:700] if why else ''}")
        return f
    return deco


def n(s): return tuple(x.encode() for x in s.strip(".").split(".") if x)
def lo(x): return tuple(l.lower() for l in x)
def word(k=None): return "".join(R.choice("abcdefghijklmnopqrstuvwxyz0123456789") for _ in range(k or R.randint(2, 9)))
def mix(x): return tuple(bytes(c ^ 32 if chr(c).isalpha() and c < 128 and R.random() < .5 else c for c in l) for l in x)
def ip(): return bytes(R.randint(1, 250) for _ in range(4))
def rec(name, type, data, ttl=300, cls=IN): return Record(n(name) if isinstance(name, str) else name, type, cls, ttl, n(data) if isinstance(data, str) else data)
def soa(z, ttl=900, minimum=600): return rec(z, SOA, (n("ns." + z), n("admin." + z), 7, 3600, 600, 86400, minimum), ttl)
def ask(name, type=A, cls=IN, id=None, **kw): return Message(R.randrange(65536) if id is None else id, {"rd"} if R.random() < .5 else (), questions=[Question(n(name) if isinstance(name, str) else name, type, cls)], **kw)


# Bytes without any positions. Longer than necessary, but correct.
def enc_name(x): return b"".join(bytes([len(l)]) + l for l in x) + b"\0"
def enc_data(r):
    d = r.data
    if r.type in (NS, CNAME): return enc_name(d)
    if r.type == MX: return struct.pack(">H", d[0]) + enc_name(d[1])
    if r.type == SOA: return enc_name(d[0]) + enc_name(d[1]) + struct.pack(">5I", *d[2:])
    if r.type == TXT: return b"".join(bytes([len(t)]) + t for t in d)
    return d
def enc_rec(r): d = enc_data(r); return enc_name(r.name) + struct.pack(">HHIH", r.type, r.cls, r.ttl, len(d)) + d
BIT = {"qr": 1 << 15, "aa": 1 << 10, "tc": 1 << 9, "rd": 1 << 8, "ra": 1 << 7}
def enc(m):
    L = [m.answers, m.authority, m.additional]
    return struct.pack(">6H", m.id, sum(BIT[f] for f in m.flags) | m.opcode << 11 | m.rcode, len(m.questions), *map(len, L)) + b"".join(enc_name(q.name) + struct.pack(">HH", q.type, q.cls) for q in m.questions) + b"".join(enc_rec(r) for l in L for r in l)


def refused(data):
    try: m = S.parse(data)
    except ValueError: return True
    return False


def random_message():
    pool = [()]
    for _ in range(R.randint(2, 7)):
        x = (word().encode(),) + R.choice(pool)
        pool.append(x)
        if R.random() < .3: pool.append(mix(x))
    def nm(): return R.choice(pool)
    def r():
        t = R.choice([A, NS, CNAME, SOA, MX, TXT, AAAA, 99, 65280]); k = R.randint(0, 30)
        d = {A: lambda: ip(), AAAA: lambda: ip() * 4, NS: nm, CNAME: nm, MX: lambda: (R.randrange(65536), nm()), SOA: lambda: (nm(), nm(), *(R.randrange(2**32) for _ in range(5))), TXT: lambda: tuple(bytes(R.randrange(256) for _ in range(R.choice([0, 1, 9, 255]))) for _ in range(R.randint(1, 3)))}.get(t, lambda: bytes(R.randrange(256) for _ in range(k)))()
        return Record(nm(), t, R.choice([1, 1, 1, 3]), R.randrange(2**31), d)
    return Message(R.randrange(65536), {f for f in BIT if R.random() < .4}, R.choice([0, 0, 2, 5]), R.randrange(6), [Question(nm(), R.choice([1, 15, 255]), 1) for _ in range(R.choice([1, 1, 1, 0, 2]))], *([r() for _ in range(R.randint(0, 4))] for _ in range(3)))


def show(a, b):
    for f in ("id", "flags", "opcode", "rcode", "questions", "answers", "authority", "additional"):
        if getattr(a, f) != getattr(b, f): return f"{f}: expected {str(getattr(a, f))[:260]}, got {str(getattr(b, f))[:260]}"


# ------------------------------------------------------------------ part 1
@check(1, "reading: messages without positions")
def _():
    q = bytes.fromhex("abcd01000001000000000000") + b"\3wWw\7example\3com\0\0\1\0\1"
    m = S.parse(q); w = Message(0xabcd, {"rd"}, questions=[Question((b"wWw", b"example", b"com"), 1, 1)])
    if show(w, m): return show(w, m)
    for _ in range(250):
        m = random_message(); g = S.parse(enc(m))
        if show(m, g): return show(m, g)
    a = enc(Message(1, {"qr"}, answers=[rec("a", A, b"\1\2\3\4", 0)])); i = len(a) - 10
    if S.parse(a[:i] + b"\x80\0\0\5" + a[i + 4:]).answers[0].ttl != 0: return "a ttl with the top bit set counts as 0"
    o = S.parse(enc(Message(1, additional=[Record((), OPT, 1400, 0x80000000 + 5, b"")]))).additional[0]
    if o.ttl != 0x80000005: return "in an OPT record, the ttl field means something else, and stays as it is"
    z = bytearray(q); z[3] |= 0x70
    if show(w, S.parse(bytes(z))): return "the three bits before the rcode are to be ignored"


@check(1, "reading: names that go on elsewhere")
def _():
    # the names of the example in RFC 1035, 4.1.4, in records that follow each other
    h = struct.pack(">6H", 5, 0x8000, 0, 6, 0, 0)
    b = h; at = {}
    def add(key, name_bytes, tail=b""):
        nonlocal b
        at[key] = len(b); b += name_bytes + struct.pack(">HHIH", 1, 1, 60, 4) + b"\1\2\3\4"
    ptr = lambda p: struct.pack(">H", 0xc000 | p)
    add("f", b"\1F\3ISI\4ARPA\0"); add("foo", b"\3FOO" + ptr(at["f"])); add("arpa", ptr(at["f"] + 6)); add("root", b"\0"); add("twice", b"\1x" + ptr(at["foo"])); add("again", ptr(at["arpa"]))
    g = [r.name for r in S.parse(b).answers]; w = [n("F.ISI.ARPA"), n("FOO.F.ISI.ARPA"), n("ARPA"), (), n("x.FOO.F.ISI.ARPA"), n("ARPA")]
    if g != w: return f"expected {w}, got {g}"
    q = b"\4mail\7example\3com\0" + struct.pack(">HH", 255, 1); hd = struct.pack(">6H", 5, 0x8000, 1, 4, 0, 0); ex = ptr(12 + 5)
    r = lambda t, d: ex + struct.pack(">HHIH", t, 1, 60, len(d)) + d
    m = S.parse(hd + q + r(NS, b"\2ns" + ex) + r(MX, b"\0\5" + ptr(12)) + r(SOA, b"\2ns" + ex + b"\1a" + ex + struct.pack(">5I", 1, 2, 3, 4, 5)) + r(CNAME, ptr(12 + 13)))
    w = [n("ns.example.com"), (5, n("mail.example.com")), (n("ns.example.com"), n("a.example.com"), 1, 2, 3, 4, 5), n("com")]
    if [x.data for x in m.answers] != w: return f"positions in the data: expected {w}, got {[x.data for x in m.answers]}"
    raw = S.parse(hd[:6] + b"\0\1\0\0\0\0" + q + r(99, b"\xc0\x0c")).answers[0].data
    if raw != b"\xc0\x0c": return "in the data of an unknown type nothing is a name"


@check(1, "reading: hostile bytes")
def _():
    h = struct.pack(">6H", 5, 0, 1, 0, 0, 0); t = b"\0\1\0\1"; p = lambda x: struct.pack(">H", 0xc000 | x); l63 = b"\x3f" + b"a" * 63
    bad = {"a position that points at itself": h + p(12) + t, "a position that points forward": h + p(18) + t + b"\0", "label, then a position back to the same name": h + b"\1a" + p(12) + t, "a position in the middle of the same piece": h + b"\1\0" + p(13) + t, "two positions that point at each other": struct.pack(">6H", 5, 0, 2, 0, 0, 0) + p(18) + t + p(12) + t, "a position far outside": h + p(9999) + t,
           "a label that starts with the bits 01": h + b"\x41" + b"a" * 65 + b"\0" + t, "a label that starts with the bits 10": h + b"\x81" + b"a" * 129 + b"\0" + t, "the bits 01 and a short label": h + b"\x41a\0" + t, "the bits 10 and a short label": h + b"\x81a\0" + t, "a name of 256 bytes": h + l63 * 3 + b"\x3e" + b"a" * 62 + b"\0" + t, "a name without an end": h + b"\3abc", "half a position": h + b"\xc0", "a label that ends too late": h + b"\x09abc", "a byte too many": h + b"\0" + t + b"\0", "a question that isn't there": h, "11 bytes": h[:11], "nothing": b""}
    for k, d in bad.items():
        t0 = time.time()
        if not refused(d): return f"{k} should be a ValueError"
        if time.time() - t0 > 1: return f"{k} took too long"
    if S.parse(h + l63 * 3 + b"\x3d" + b"a" * 61 + b"\0" + t).questions[0].name[3] != b"a" * 61: return "a name of 255 bytes is allowed"
    # a chain of names, each of them a label and a position: short bytes, long name
    q = l63 * 3 + b"\0" + t; b = struct.pack(">6H", 5, 0, 2, 0, 0, 0) + q + l63 + p(12) + t
    if not refused(b): return "a name counts with everything that a position brings in: 4 labels of 63 are 257 bytes"
    H = struct.pack(">6H", 5, 0x8000, 0, 1, 0, 0)
    def one(t, d, l=None): return H + b"\0" + struct.pack(">HHIH", t, 1, 60, len(d) if l is None else l) + d
    for k, d in {"an A record with 5 bytes": one(A, b"12345"), "an AAAA record with 4 bytes": one(AAAA, b"1234"), "an NS name shorter than its data": one(NS, b"\1a\0\0"), "an NS name longer than its data": one(NS, b"\1a\0", 2) , "an MX record with 1 byte": one(MX, b"\0"), "a SOA without its last number": one(SOA, b"\0\0" + b"1234" * 4), "a text that goes on behind the data": one(TXT, b"\5abc"), "data that is longer than the message": one(99, b"abc", 4)}.items():
        if not refused(d): return f"{k} should be a ValueError"
    two = struct.pack(">6H", 5, 0x8000, 0, 2, 0, 0) + one(NS, b"\1a", 2)[12:] + one(99, b"")[12:]
    if not refused(two): return "a name in the data must end inside the data, even if the next record goes on with a 0"


@check(1, "reading: 6,000 damaged messages")
def _():
    for i in range(1500):
        d = bytearray(S.build(random_message()) if i % 2 else enc(random_message()))
        for v in range(4):
            e = bytearray(d)
            if v == 0: e = e[:R.randrange(len(e))]
            else:
                for _ in range(v):
                    if e: e[R.randrange(len(e))] = R.choice([0, 192, 255, 63, R.randrange(256)])
            try: m = S.parse(bytes(e))
            except ValueError: continue
            except Exception as x: return f"{type(x).__name__} instead of ValueError for {bytes(e[:80]).hex()}"
            if v == 0: return f"a message without its end was accepted: {bytes(e).hex()[:200]}"
            if any(sum(len(l) + 1 for l in q.name) > 254 for q in m.questions): return "a name that is too long got through"


def smallest(m):
    """The size with every position that is allowed. Only the size: how to get there is up to you."""
    seen = set(); size = 12
    def nm(x):
        nonlocal size
        for i in range(len(x)):
            if x[i:] in seen: size += 2; return
            if size < 16384: seen.add(x[i:])
            size += len(x[i]) + 1
        size += 1
    for q in m.questions: nm(q.name); size += 4
    for r in m.answers + m.authority + m.additional:
        nm(r.name); size += 10; d = r.data
        if r.type in (NS, CNAME): nm(d)
        elif r.type == MX: size += 2; nm(d[1])
        elif r.type == SOA: nm(d[0]); nm(d[1]); size += 20
        else: size += len(enc_data(r))
    return size


@check(1, "writing: short, and the same again after reading")
def _():
    if S.build(Message(3, {"qr", "aa"}, questions=[Question(n("a.b"), 1, 1)], answers=[rec("a.b", A, b"\1\2\3\4", 5)])) != bytes.fromhex("000384000001000100000000") + b"\1a\1b\0\0\1\0\1" + b"\xc0\x0c\0\1\0\1\0\0\0\5\0\4\1\2\3\4": return "an answer for a.b should have the name a.b once, and then a position"
    for _ in range(300):
        m = random_message(); b = S.build(m); g = S.parse(b)
        if show(m, g): return show(m, g)
        if len(b) != smallest(m): return f"{len(b)} bytes, but {smallest(m)} are enough, for {str(m)[:400]}"
    big = Message(1, {"qr"}, answers=[rec(f"n{i}.{word(5)}.example", TXT, (b"x" * 200,)) for i in range(120)]); big.answers += [r._replace(ttl=1) for r in big.answers]
    if show(big, S.parse(S.build(big))): return "in a large message, a position can only name the first 16384 bytes. " + show(big, S.parse(S.build(big)))
    if len(S.build(big)) != smallest(big): return f"a large message has {len(S.build(big))} bytes, and {smallest(big)} are enough"
    for x in ((b"a" * 64, b"x"), (b"", b"x"), (b"a" * 63,) * 4):
        try: S.build(Message(1, questions=[Question(x, 1, 1)]))
        except ValueError: continue
        return f"the name {str(x)[:60]} can't be written, and should be a ValueError"
    if len(S.build(Message(1, questions=[Question((b"a" * 63,) * 3 + (b"a" * 61,), 1, 1)]))) != 271: return "a name of 255 bytes is allowed"


@check(1, "writing: a limit")
def _():
    o = Record((), OPT, 1232, 0, b"")
    for _ in range(150):
        m = random_message(); m.flags.discard("tc")
        w = R.random() < .5
        if w: m.additional.insert(R.randint(0, len(m.additional)), o)
        L = [(k, r) for k, l in enumerate((m.answers, m.authority, m.additional)) for r in l]; lim = R.randint(100, 700); cut = False
        def msg(): return Message(m.id, m.flags | ({"tc"} if cut else set()), m.opcode, m.rcode, m.questions, *([r for j, r in L if j == k] for k in range(3)))
        while smallest(msg()) > lim and any(r.type != OPT for _, r in L):
            i = max(i for i, (_, r) in enumerate(L) if r.type != OPT); cut |= L[i][0] < 2; del L[i]
        g = S.build(m, lim)
        if len(g) > max(lim, smallest(msg())): return f"{len(g)} bytes, with a limit of {lim}"
        if show(msg(), S.parse(g)): return f"limit {lim}: " + show(msg(), S.parse(g))
    m = Message(1, {"qr"}, answers=[rec("a", A, ip())]); s = len(S.build(m))
    if len(S.build(m, s)) != s: return "a message that fits exactly loses nothing"
    if m.flags != {"qr"} or len(m.answers) != 1 or S.build(m, 20) and (m.flags, len(m.answers)) != ({"qr"}, 1): return "build must not change the message that it gets"


# ------------------------------------------------------------------ part 2
class World:
    """A zone with one of everything. The names are new in each run."""
    def __init__(w):
        w.o = o = f"{word()}.{word(3)}"; w.www, w.sub, w.ns, w.ali, w.deep, w.wild = ("w" + word(), "s" + word(), "n" + word(), "c" + word(), "d" + word(), "x" + word())
        w.a, w.b, w.g, w.h = ip(), ip(), ip(), ip(); w.soa = soa(o, 900, 300)
        f = lambda x: f"{x}.{o}"; w.f = f
        w.nsr = [rec(o, NS, f(w.ns)), rec(o, NS, "ns.elsewhere.test")]
        w.cut = [rec(f(w.sub), NS, "ns1." + f(w.sub)), rec(f(w.sub), NS, f(w.ns)), rec(f(w.sub), NS, "ns.elsewhere.test")]
        w.glue = [rec("ns1." + f(w.sub), A, w.g), rec("ns1." + f(w.sub), AAAA, w.g * 4), rec(f(w.ns), A, w.h)]
        w.records = [w.soa, *w.nsr, rec(o, MX, (10, n(f(w.www)))), rec(f(w.www), A, w.a), rec(f(w.www), A, w.b), rec(f(w.www), TXT, (b"lamp",)), *w.cut, *w.glue, rec("hidden." + f(w.sub), A, ip()), rec("deeper." + f(w.sub), NS, "ns.wrong.test"),
                     rec(f(w.ali), CNAME, f("two" + w.ali)), rec(f("two" + w.ali), CNAME, f(w.www)), rec(f("out"), CNAME, "www.elsewhere.test"), rec(f("none"), CNAME, f("no.such.thing")), rec(f("into"), CNAME, "host." + f(w.sub)), rec(f("l1"), CNAME, f("l2")), rec(f("l2"), CNAME, f("l1")), rec(f("self"), CNAME, f("self")),
                     rec("a.b." + f(w.deep), A, w.a), rec("*." + f(w.wild), A, w.b), rec("*." + f(w.wild), TXT, (b"any",)), rec("real." + f(w.wild), A, w.a), rec("x.half." + f(w.wild), A, w.a), rec("*." + f("walias"), CNAME, f(w.www))]
        R.shuffle(w.records)
        w.zones = [S.Zone(n(o), w.records), S.Zone(n("other.test"), [soa("other.test"), rec("other.test", NS, "ns.other.test"), rec("www.other.test", A, w.g)])]
        R.shuffle(w.zones)


def reply(q, zones, rcode=0, aa=True, answers=(), authority=(), additional=()):
    """What is wrong with the answer, or None. Record order counts only for aliases."""
    g = S.answer(q, zones)
    if g is None: return f"no answer to {q}"
    what = f"{S.text(q.questions[0].name) if q.questions else 'no question'} type {q.questions[0].type if q.questions else ''}: "
    if g.id != q.id or g.questions != q.questions or g.opcode != q.opcode: return what + "id, opcode and question must come back as they were"
    f = {"qr"} | (q.flags & {"rd"}) | ({"aa"} if aa else set())
    if g.rcode != rcode or g.flags != f: return what + f"expected rcode {rcode} and flags {sorted(f)}, got {g.rcode} and {sorted(g.flags)}"
    norm = lambda L: sorted(repr(r._replace(name=lo(r.name))) for r in L)
    for k, w in (("answers", answers), ("authority", authority), ("additional", additional)):
        if norm(getattr(g, k)) != norm(w): return what + f"{k}: expected {str(list(w))[:260]}, got {str(getattr(g, k))[:260]}"
    al = [lo(r.name) for r in g.answers if r.type == CNAME]
    if al != [lo(r.name) for r in answers if r.type == CNAME] or any(r.type == CNAME for r in g.answers[len(al):]): return what + "aliases come in the order in which they were followed, before the rest"


@check(2, "names that exist")
def _():
    for _ in range(12):
        w = World(); f = w.f; neg = [w.soa._replace(ttl=300)]; www = [rec(f(w.www), A, w.a), rec(f(w.www), A, w.b)]
        for name, t, kw in [(f(w.www), A, dict(answers=www)), (f(w.www), TXT, dict(answers=[rec(f(w.www), TXT, (b"lamp",))])), (f(w.www), MX, dict(authority=neg)), (w.o, MX, dict(answers=[rec(w.o, MX, (10, n(f(w.www))))])), (w.o, SOA, dict(answers=[w.soa])), (w.o, NS, dict(answers=w.nsr)), (w.o, A, dict(authority=neg)), ("www.other.test", A, dict(answers=[rec("www.other.test", A, w.g)])),
                            ("b." + f(w.deep), A, dict(authority=neg)), (f(w.deep), TXT, dict(authority=neg)), ("a.b." + f(w.deep), A, dict(answers=[rec("a.b." + f(w.deep), A, w.a)])), (f(w.ns), A, dict(answers=[rec(f(w.ns), A, w.h)]))]:
            e = reply(ask(mix(n(name)), t), w.zones, **kw)
            if e: return e


@check(2, "names that don't exist, and questions for others")
def _():
    for _ in range(12):
        w = World(); f = w.f; neg = [w.soa._replace(ttl=300)]
        for name in (f("nobody"), "x." + f(w.www), "x.a.b." + f(w.deep), "c." + f(w.deep), "a.b.c." + w.o):
            e = reply(ask(name, R.choice([A, TXT, CNAME])), w.zones, 3, authority=neg)
            if e: return e
        for name in ("elsewhere.test", "x" + w.o, w.o.split(".")[1], ""):
            e = reply(ask(name), w.zones, 5, False)
            if e: return "not in our zones. " + e
        e = reply(ask(f(w.www), A, 3), w.zones, 5, False) or reply(Message(4, opcode=R.choice([1, 2, 4, 5]), questions=[Question(n(w.o), SOA, 1)]), w.zones, 4, False) or reply(Message(4), w.zones, 1, False) or reply(Message(4, questions=ask(w.o).questions * 2), w.zones, 1, False)
        if e: return e
        q = ask(w.o); q.flags.add("qr")
        if S.answer(q, w.zones) is not None: return "never answer a response: two servers could go on like that for ever"
        s = f"kid.{w.o}"; kid = S.Zone(n(s), [soa(s, 50, 100), rec(s, NS, "ns." + s), rec("a." + s, A, w.g)]); z = w.zones + [kid]; R.shuffle(z)
        e = reply(ask("a." + s), z, answers=[rec("a." + s, A, w.g)]) or reply(ask("b." + s), z, 3, authority=[soa(s, 50, 100)])
        if e: return "two zones contain the name. " + e


@check(2, "delegations")
def _():
    for _ in range(12):
        w = World(); f = w.f
        for name, t in ((f(w.sub), A), (f(w.sub), NS), (f(w.sub), SOA), ("hidden." + f(w.sub), A), ("ns1." + f(w.sub), A), ("nobody." + f(w.sub), TXT), ("x.deeper." + f(w.sub), A)):
            e = reply(ask(mix(n(name)), t), w.zones, 0, False, authority=w.cut, additional=w.glue)
            if e: return e


@check(2, "aliases")
def _():
    for _ in range(12):
        w = World(); f = w.f; neg = [w.soa._replace(ttl=300)]; www = [rec(f(w.www), A, w.a), rec(f(w.www), A, w.b)]; c1 = rec(f(w.ali), CNAME, f("two" + w.ali)); c2 = rec(f("two" + w.ali), CNAME, f(w.www)); two = [c1, c2]
        out = rec(f("out"), CNAME, "www.elsewhere.test"); into = rec(f("into"), CNAME, "host." + f(w.sub))
        for name, t, kw in [(f(w.ali), A, dict(answers=two + www)), (f(w.ali), CNAME, dict(answers=[c1])), (f(w.ali), MX, dict(answers=two, authority=neg)), (f("out"), A, dict(answers=[out])), (f("none"), A, dict(rcode=3, answers=[rec(f("none"), CNAME, f("no.such.thing"))], authority=neg)), (f("into"), A, dict(answers=[into], authority=w.cut, additional=w.glue)), (f("l1"), A, dict(rcode=2)), (f("self"), A, dict(rcode=2)), (f("self"), CNAME, dict(answers=[rec(f("self"), CNAME, f("self"))]))]:
            g = S.answer(ask(name, t), w.zones); e = reply(ask(mix(n(name)), t), w.zones, aa="aa" in g.flags if g and kw.get("rcode") == 2 else True, **kw)
            if e: return e


@check(2, "names with a star")
def _():
    for _ in range(12):
        w = World(); f = w.f; neg = [w.soa._replace(ttl=300)]; x = f(w.wild)
        for name, t, kw in [("some." + x, A, dict(answers=[rec("some." + x, A, w.b)])), ("a.b.c." + x, TXT, dict(answers=[rec("a.b.c." + x, TXT, (b"any",))])), ("some." + x, MX, dict(authority=neg)), ("real." + x, A, dict(answers=[rec("real." + x, A, w.a)])), ("real." + x, TXT, dict(authority=neg)), ("a.real." + x, A, dict(rcode=3, authority=neg)), ("half." + x, A, dict(authority=neg)), ("y.half." + x, A, dict(rcode=3, authority=neg)), (x, A, dict(authority=neg)), ("*." + x, A, dict(answers=[rec("*." + x, A, w.b)])),
                            ("q." + f("walias"), A, dict(answers=[rec("q." + f("walias"), CNAME, f(w.www)), rec(f(w.www), A, w.a), rec(f(w.www), A, w.b)]))]:
            e = reply(ask(name, t), w.zones, **kw)
            if e: return e


@check(2, "sizes and EDNS")
def _():
    w = World(); f = w.f; o = lambda c, d=b"": Record((), OPT, c, 0, d); mine = o(1232); www = [rec(f(w.www), A, w.a), rec(f(w.www), A, w.b)]
    e = reply(ask(f(w.www), additional=[o(4096, b"\0\x0a\0\2hi")]), w.zones, answers=www, additional=[mine]) or reply(ask("x." + f(w.sub), additional=[o(600)]), w.zones, 0, False, authority=w.cut, additional=w.glue + [mine]) or reply(ask("nowhere.test", additional=[o(600)]), w.zones, 5, False, additional=[mine]) or reply(ask(f("nobody"), additional=[o(600)]), w.zones, 3, authority=[w.soa._replace(ttl=300)], additional=[mine])
    if e: return e
    g = S.answer(ask(f(w.www), additional=[o(600), o(700)]), w.zones)
    if g.rcode != 1 or g.answers: return "two OPT records are a FORMERR"
    for a, tcp, want in ((), 0, 512), ([o(100)], 0, 512), ([o(512)], 0, 512), ([o(900)], 0, 900), ([o(1232)], 0, 1232), ([o(65000)], 0, 1232), ((), 1, 65535), ([o(600)], 1, 65535):
        g = S.room(ask("a", additional=a), bool(tcp))
        if g != want: return f"room for {'TCP' if tcp else 'UDP'} and OPT {[x.cls for x in a]}: expected {want}, got {g}"


# ------------------------------------------------------------------ part 3
class Net:
    """Servers that exist only here, and a clock that only we move. Each server is a function from a question to a response."""
    def __init__(self): self.t = 1000.0; self.servers = {}; self.log = []; self.ids = []; self.errors = []; self.sent = 0
    def now(self): return self.t
    def send(self, address, data, tcp=False):
        self.sent += 1
        if self.sent > 3000: raise RuntimeError("more than 3,000 questions")
        i, fl, q, a, b, c = struct.unpack(">6H", data[:12]); L = []; p = 12
        while data[p]: L.append(data[p + 1:p + 1 + data[p]]); p += data[p] + 1
        t, cl = struct.unpack(">HH", data[p + 1:p + 5]); name = tuple(L)
        if q != 1 or a or b or fl & ~0x10: self.errors.append(f"flags {fl:#06x} and counts {q, a, b}: a resolver sends one question, no answers, and no rd")
        self.ids.append(i); self.log.append((address, S.text(lo(name)), t, bool(tcp)))
        s = self.servers.get(address)
        if not s: return None
        m = s(Question(name, t, cl), bool(tcp))
        if m is None or isinstance(m, bytes): return m
        if m.id == 0: m.id = i
        elif m.id < 0: m.id = (i + 1 + R.randrange(65000)) % 65536
        if not m.questions: m.questions = [Question(name, t, cl)]
        m.flags = m.flags | {"qr"} if "query" not in m.flags else set()
        return enc(m)
    def asked(self): l = self.log; self.log = []; return l


def server(zone, records, cuts=(), minimum=600, ttl=900):
    """A plain server for one zone. cuts: (name, [NS names], [glue records], ttl)."""
    def f(q, tcp):
        x = lo(q.name)
        for c, names, glue, t in cuts:
            if x[-len(n(c)):] == lo(n(c)): return Message(authority=[rec(c, NS, y, t) for y in names], additional=glue)
        out = []; k = x
        for _ in range(9):
            r = [y for y in records if lo(y.name) == k and y.type == q.type]
            if r: return Message(0, {"aa"}, answers=out + r)
            r = [y for y in records if lo(y.name) == k and y.type == CNAME]
            if not r: break
            out += r[:1]; k = lo(r[0].data)
            if k[-len(n(zone)):] != lo(n(zone)): return Message(0, {"aa"}, answers=out)
        there = any(lo(y.name)[-len(k):] == k for y in records)
        return Message(0, {"aa"}, rcode=0 if there else 3, answers=out, authority=[soa(zone, ttl, minimum)])
    return f


class Inter(Net):
    """root -> tld -> d (two servers) and e (whose servers have names in d, without glue)."""
    def __init__(w):
        super().__init__(); w.tld = word(3); w.d = f"{word()}.{w.tld}"; w.e = "e" + f"{word()}.{w.tld}"
        ips = set()
        while len(ips) < 9: ips.add(ip())
        w.root, w.root2, w.it, w.d1, w.d2, w.e1, w.a, w.b, w.evil = ips
        w.recs = [rec("www." + w.d, A, w.a, 300), rec("www." + w.d, A, w.b, 300), rec("www." + w.d, MX, (1, n("m." + w.d)), 50), rec("ns1." + w.d, A, w.d1, 5000), rec("ns2." + w.d, A, w.d2, 5000), rec("nse." + w.d, A, w.e1, 700), rec("in." + w.d, CNAME, "in2." + w.d, 100), rec("in2." + w.d, CNAME, "www." + w.d, 200), rec("out." + w.d, CNAME, "www." + w.e, 100), rec("dead." + w.d, CNAME, "nobody." + w.e, 100), rec("round." + w.d, CNAME, "round." + w.e, 100), rec("zero." + w.d, A, w.a, 0), rec("gone." + w.d, CNAME, "nothing." + w.d, 100)]
        w.erecs = [rec("www." + w.e, A, w.b, 400), rec("round." + w.e, CNAME, "round." + w.d, 100)]
        w.cuts = [(w.d, ["ns1." + w.d, "ns2." + w.d], [rec("ns1." + w.d, A, w.d1, 1000), rec("ns2." + w.d, A, w.d2, 1000)], 1000), (w.e, ["nse." + w.d], [], 1000)]
        w.servers = {w.root: server("", [], [(w.tld, ["ns.nic." + w.tld], [rec("ns.nic." + w.tld, A, w.it, 9000)], 9000)]), w.it: server(w.tld, [], w.cuts), w.d1: server(w.d, w.recs), w.d2: server(w.d, w.recs), w.e1: server(w.e, w.erecs)}
        w.r = S.Resolver([(n("a.root.test"), w.root)], w.send, w.now)
    def ask(w, name, t=A): return w.r.resolve(n(name), t)
    def want(w, name, t, rcode, data, say=""):
        g = w.ask(name, t); x = (rcode, data)
        y = (g[0], [r.data for r in g[1]])
        if y[0] != rcode or [d for d in y[1] if isinstance(d, tuple)] != [d for d in data if isinstance(d, tuple)] or sorted(map(repr, y[1])) != sorted(map(repr, data)): return f"{say or name} type {t}: expected {x}, got {y}. Questions sent: {[(a.hex(), *z) for a, *z in w.log][-6:]}"


@check(3, "from the root to the answer")
def _():
    for _ in range(8):
        w = Inter(); e = w.want("WWW." + w.d, A, 0, [w.a, w.b], "www")
        if e: return e
        l = w.asked()
        if [x[0] for x in l[:2]] != [w.root, w.it] or len(l) != 3 or l[2][0] not in (w.d1, w.d2): return f"the root, then the zone below, then the zone itself: 3 questions, and not {len(l)}"
        w = Inter(); e = w.want("www." + w.d, MX, 0, [(1, n("m." + w.d))]) or w.want("nobody." + w.d, A, 3, []) or w.want("www." + w.d, TXT, 0, []) or w.want("www." + w.e, A, 0, [w.b], "a zone whose server has no address in the referral")
        if e: return e
        if w.errors: return w.errors[0]
        if any(x[3] for x in w.log): return "TCP is only for responses with tc"
    i = []
    for _ in range(12): w = Inter(); w.ask("www." + w.e); i += w.ids
    if len(set(i)) < len(i) * .8 or sum(abs(a - b) < 300 for a, b in zip(i, i[1:])) > len(i) * .2: return f"the ids can be guessed: {i[:8]}"


@check(3, "aliases")
def _():
    for _ in range(8):
        w = Inter(); W = n("www." + w.d)
        e = w.want("in." + w.d, A, 0, [n("in2." + w.d), W, w.a, w.b])
        if e: return e
        if len(w.asked()) != 3: return "the server gave the aliases and the addresses together. No further question is necessary"
        e = w.want("in." + w.d, CNAME, 0, [n("in2." + w.d)]) or w.want("out." + w.d, A, 0, [n("www." + w.e), w.b], "an alias into another zone") or w.want("dead." + w.d, A, 3, [n("nobody." + w.e)], "an alias to a name that doesn't exist") or w.want("out." + w.d, MX, 0, [n("www." + w.e)], "an alias without records of the type")
        if e: return e
        w.sent = 0; g = w.ask("round." + w.d)
        if g != (2, []): return f"aliases in a circle: SERVFAIL and no records, got {g}"
        if w.sent > 20: return f"aliases in a circle took {w.sent} questions"
        w = Inter(); x, y, z = n("one." + w.d), n("two." + w.d), n("odd." + w.d); w.servers[w.d1] = w.servers[w.d2] = lambda q, tcp: Message(0, {"aa"}, answers=[rec(y, A, w.a), rec(z, A, w.evil), rec(x, CNAME, y)])
        e = w.want("one." + w.d, A, 0, [y, w.a], "records in any order, with one that has nothing to do with the question")
        if e: return e


@check(3, "servers that fail")
def _():
    for _ in range(6):
        for k, bad in {"silence": lambda q, t: None, "SERVFAIL": lambda q, t: Message(rcode=2), "REFUSED": lambda q, t: Message(rcode=5), "bytes that aren't a message": lambda q, t: b"\1\2\3" * 9, "another id": lambda q, t: Message(-1, {"aa"}, answers=[rec(q.name, A, b"\6\6\6\6")]), "another question": lambda q, t: Message(0, {"aa"}, questions=[Question(n("x.y"), A, IN)], answers=[rec(q.name, A, b"\6\6\6\6")]), "another type in the question": lambda q, t: Message(0, {"aa"}, questions=[Question(q.name, TXT, IN)], answers=[rec(q.name, A, b"\6\6\6\6")]), "two questions": lambda q, t: Message(0, {"aa"}, questions=[q, q], answers=[rec(q.name, A, b"\6\6\6\6")]), "a query instead of a response": lambda q, t: Message(0, {"query"}, answers=[rec(q.name, A, b"\6\6\6\6")]),
                       "a referral to the same zone": lambda q, t: Message(authority=[rec(w.d, NS, "ns1." + w.d)]), "a referral upwards": lambda q, t: Message(authority=[rec("", NS, "a.root.test")], additional=[rec("a.root.test", A, w.evil)]), "a referral to the side": lambda q, t: Message(authority=[rec("side." + w.d, NS, "ns.side." + w.d)], additional=[rec("ns.side." + w.d, A, w.evil)])}.items():
            for dead in ("d1", "d2"):
                w = Inter(); w.servers[getattr(w, dead)] = bad; w.servers[w.evil] = lambda q, t: Message(0, {"aa"}, answers=[rec(q.name, A, b"\6\6\6\6")])
                e = w.want("www." + w.d, A, 0, [w.a, w.b], f"one of two servers answers with {k}")
                if e: return e
            w = Inter(); w.servers[w.d1] = w.servers[w.d2] = bad
            if w.ask("www." + w.d) != (2, []): return f"both servers answer with {k}: (SERVFAIL, [])"
            w.servers[w.d1] = server(w.d, w.recs); e = w.want("www." + w.d, A, 0, [w.a, w.b], f"after {k}, the server is well again")
            if e: return e
        w = Inter(); w.servers[w.d1] = w.servers[w.d2] = lambda q, tcp: Message(0, {"aa"} if tcp else {"aa", "tc"}, answers=[rec(q.name, A, w.a)] + ([rec(q.name, A, w.b)] if tcp else []))
        e = w.want("www." + w.d, A, 0, [w.a, w.b], "a response with tc")
        if e: return e
        if [x[3] for x in w.log] != [False] * 3 + [True] or w.log[-1][0] != w.log[-2][0]: return "after tc: the same server, once more, over TCP"
        w = Inter(); w.r = S.Resolver([(n("b.root.test"), w.root2), (n("a.root.test"), w.root)], w.send, w.now); e = w.want("www." + w.d, A, 0, [w.a, w.b], "the first root server is silent")
        if e: return e


@check(3, "servers that lie")
def _():
    for _ in range(6):
        w = Inter(); bank = "www." + w.e; F = w.evil; own = [rec("www." + w.d, A, w.a, 300)]
        lie = [rec(bank, A, F, 9999), rec("nse." + w.d, A, w.e1, 700)]
        # d's servers answer correctly, and add records for a zone that isn't theirs, in every section
        w.servers[w.d1] = w.servers[w.d2] = lambda q, tcp: Message(0, {"aa"}, answers=[r for r in w.recs if lo(r.name) == lo(q.name) and r.type == q.type] + [rec(bank, A, F, 9999)], authority=[rec(w.e, NS, "ns.evil.test", 9999), rec(w.tld, NS, "ns.evil.test", 9999)], additional=[rec("ns.evil.test", A, F, 9999), rec(bank, A, F, 9999)])
        w.servers[F] = lambda q, tcp: Message(0, {"aa"}, answers=[rec(q.name, A, F, 9999)])
        e = w.want("www." + w.d, A, 0, [w.a, w.b]) or w.want(bank, A, 0, [w.b], "after another zone's server has added false records for it, the name")
        if e: return e
        if any(x[0] == F for x in w.log): return "the server of one zone sent you to its own server for another zone"
        # an alias into another zone, with a false address for the target in the same response
        w = Inter(); bank = "www." + w.e; w.servers[w.d1] = w.servers[w.d2] = lambda q, tcp: Message(0, {"aa"}, answers=[rec(q.name, CNAME, bank), rec(bank, A, w.evil)]) if lo(q.name) == lo(n("trap." + w.d)) else server(w.d, w.recs)(q, tcp)
        e = w.want("trap." + w.d, A, 0, [n(bank), w.b], "an alias into another zone, with a false address for it in the same response")
        if e: return e
        # glue outside the zone of the server that gives it
        w = Inter(); far = "far." + word(4) + "x"; w.cuts[0] = (w.d, [far], [rec(far, A, w.evil)], 1000); w.servers[w.evil] = lambda q, tcp: Message(0, {"aa"}, answers=[rec(q.name, A, w.evil)])
        top = far.split(".")[1]; old = w.servers[w.root]; w.servers[w.root] = lambda q, tcp: Message(0, {"aa"}, answers=[rec(far, A, w.d1)]) if lo(q.name) == lo(n(far)) else old(q, tcp)
        e = w.want("www." + w.d, A, 0, [w.a, w.b], "the address of a server came from a zone that has no say about it. The name")
        if e: return e
        # glue for a name that isn't one of the servers, and glue as an answer
        w = Inter(); w.cuts[0] = (w.d, ["ns1." + w.d], [rec("ns1." + w.d, A, w.d1, 1000), rec("www." + w.d, A, w.evil, 1000)], 1000); e = w.want("in." + w.d, CNAME, 0, [n("in2." + w.d)]) or w.want("www." + w.d, A, 0, [w.a, w.b], "a referral had a false address for it. The name")
        if e: return e
        w = Inter(); w.recs[3] = rec("ns1." + w.d, A, w.b, 5000); e = w.want("in." + w.d, CNAME, 0, [n("in2." + w.d)]) or w.want("ns1." + w.d, A, 0, [w.b], "glue isn't an answer. The zone itself says otherwise about ns1. The name")
        if e: return e


@check(3, "memory: records and times")
def _():
    for _ in range(6):
        w = Inter(); W = "www." + w.d; w.ask(W); w.asked(); s = R.randint(1, 298); w.t += s; g = w.ask(W)
        if w.asked(): return "asked again, although the records are still valid"
        if [r.ttl for r in g[1]] != [300 - s] * 2: return f"after {s} of 300 seconds, the ttl is {300 - s}, and not {[r.ttl for r in g[1]]}"
        if w.ask(W.upper())[0] or w.asked(): return "large and small letters are the same name, also in the memory"
        w.t += 300 - s; g = w.ask(W); l = w.asked()
        if not l: return "300 seconds have passed, and the record is still used"
        if l[0][0] not in (w.d1, w.d2) or len(l) != 1: return f"the servers of the zone are still known, for 1000 seconds: one question should do, and not {len(l)}"
        w.ask("www." + w.d, MX)
        if len(w.asked()) != 1: return "another type is another question, to a server that is already known"
        w.t += 700; w.ask(W); l = w.asked()
        if [x[0] for x in l[:1]] != [w.it] or len(l) != 2: return f"after 1000 seconds the delegation is over, but the zone above is still known. Asked: {len(l)} servers"
        w = Inter(); w.ask("zero." + w.d); w.asked(); w.ask("zero." + w.d)
        if len(w.asked()) != 1: return "a record with ttl 0 is for one use only"
        w = Inter(); w.ask("in." + w.d); w.asked(); g = w.ask("in2." + w.d)
        if w.asked() or [r.data for r in g[1]][:1] != [n("www." + w.d)]: return "the steps of an alias can be used one by one"
        w.t += 150; g = w.ask("in2." + w.d)
        if w.asked() or [r.ttl for r in g[1]] != [50, 150, 150]: return f"each record has its own time: expected 50, 150, 150, got {[r.ttl for r in g[1]]}"
        w.ask("in." + w.d); l = w.asked()
        if len(l) != 1: return "the first alias is over after 100 seconds"
        w = Inter(); w.recs[0] = w.recs[0]._replace(ttl=20); w.ask("www." + w.d); w.asked(); w.t += 19; g = w.ask("www." + w.d)
        if w.asked() or [r.ttl for r in g[1]] != [1, 1]: return "different ttls for one name and type: the smallest counts for all"
        w.t += 1; g = w.ask("www." + w.d)
        if not w.asked() or len(g[1]) != 2: return "after the smallest ttl, all records of this name and type are over"
        g[1].clear(); g = w.ask("www." + w.d)
        if len(g[1]) != 2: return "a caller who changes the list has changed your memory"


@check(3, "memory: what doesn't exist")
def _():
    for _ in range(6):
        for mn, tt in ((600, 900), (900, 600)):
            w = Inter(); w.servers[w.d1] = w.servers[w.d2] = server(w.d, w.recs, minimum=mn, ttl=tt); N = "nobody." + w.d; w.ask(N); w.asked(); w.t += 599
            if w.ask(N) != (3, []) or w.ask(N, MX) != (3, []) or w.asked(): return "NXDOMAIN holds for the name and all types, for the smaller of ttl and minimum of the SOA"
            w.t += 1; w.ask(N)
            if not w.asked(): return "after the smaller of ttl and minimum, ask again"
            W = "www." + w.d; w.ask(W, TXT); w.asked(); w.t += 300
            if w.ask(W, TXT) != (0, []) or w.asked(): return "“nothing of this type” is kept as well"
            e = w.want(W, A, 0, [w.a, w.b], "nothing of type TXT says nothing about A:") 
            if e: return e
        w = Inter(); w.servers[w.d1] = w.servers[w.d2] = lambda q, tcp: Message(0, {"aa"}, rcode=3); w.ask("nobody." + w.d); w.asked()
        if w.ask("nobody." + w.d) != (3, []) or not w.asked(): return "without a SOA nobody knows for how long. Don't keep it"
        w = Inter(); w.servers[w.d1] = w.servers[w.d2] = lambda q, tcp: Message(0, {"aa"}, rcode=3, authority=[soa(w.e, 900, 600)]); w.ask("nobody." + w.d); w.asked(); w.ask("nobody." + w.d)
        if not w.asked(): return "the SOA of another zone doesn't say how long this one's answers hold"
        w = Inter(); N = "dead." + w.d; w.ask(N); w.asked(); g = w.ask("nobody." + w.e)
        if g != (3, []) or w.asked(): return "NXDOMAIN after an alias is about the last name"
        w.t += 50; g = w.ask(N)
        if w.asked() or g[0] != 3 or [r.ttl for r in g[1]] != [50]: return f"an alias to a name that doesn't exist, from memory: got {g}"
        if w.ask(N, CNAME)[0] != 0: return "the alias itself exists"
        w = Inter(); N = "gone." + w.d; e = w.want(N, A, 3, [n("nothing." + w.d)]) or w.want(N, CNAME, 0, [n("nothing." + w.d)], "NXDOMAIN was about the end of the chain. The alias") or w.want(N, MX, 3, [n("nothing." + w.d)])
        if e: return e


@check(3, "a limit on the work")
def _():
    for _ in range(3):
        w = Inter(); k = [0]
        # each referral names servers without addresses, whose names lead to more referrals of the same kind
        def more(q, tcp): k[0] += 1; return Message(authority=[rec(q.name[-len(n(w.tld)) - 1:], NS, f"n{i}.x{k[0]}y{i}.{w.tld}") for i in range(9)])
        w.servers[w.it] = more; t = time.time()
        if w.ask("www." + w.d) != (2, []): return "endless referrals: (SERVFAIL, [])"
        if w.sent > 100: return f"{w.sent} questions for one, and 100 are allowed"
        if time.time() - t > 5: return "too slow"
        w = Inter(); w.servers[w.d1] = w.servers[w.d2] = lambda q, tcp: Message(0, {"aa"}, answers=[rec(q.name, CNAME, word(12) + "." + w.d)])
        if w.ask("www." + w.d) != (2, []) or w.sent > 100: return "aliases without an end: (SERVFAIL, []) after at most 100 questions"
        # two zones, each with its only server in the other
        w = Inter(); w.cuts[:] = [(w.d, ["ns." + w.e], [], 1000), (w.e, ["ns." + w.d], [], 1000)]
        if w.ask("www." + w.d) != (2, []) or w.sent > 100: return "two zones that need each other: (SERVFAIL, [])"
        w.cuts[:] = [(w.d, ["ns." + w.e, "ns1." + w.d], [rec("ns1." + w.d, A, w.d1)], 1000), (w.e, ["ns." + w.d], [], 1000)]; w.t += 2000; w.sent = 0
        e = w.want("www." + w.d, A, 0, [w.a, w.b], "one server is out of reach, and the other isn't. The name")
        if e: return e
        w = Inter(); w.cuts[0] = (w.d, ["ns1." + w.d, "ns2." + w.d], [], 1000)
        if w.ask("www." + w.d) != (2, []) or w.sent > 100: return "servers inside their own zone, without addresses: (SERVFAIL, [])"
        w.cuts[0] = (w.d, ["ns1." + w.d], [rec("ns1." + w.d, A, w.d1)], 1000); w.sent = 0
        e = w.want("www." + w.d, A, 0, [w.a, w.b], "the zone above has been repaired, and the name")
        if e: return e


# ------------------------------------------------------------------ part 4
def udp(port, data, wait=2.0, s=None):
    c = s or socket.socket(socket.AF_INET, socket.SOCK_DGRAM); c.settimeout(wait)
    try: c.sendto(data, ("127.0.0.1", port)); return c.recv(65535)
    except (socket.timeout, ConnectionError): return None
    finally:
        if not s: c.close()
def udp_send(port, data):
    with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as c: c.sendto(data, ("127.0.0.1", port))
def exact(c, k):
    b = b""
    while len(b) < k:
        x = c.recv(k - len(b))
        if not x: return None
        b += x
    return b
def frame(c): h = exact(c, 2); return h and exact(c, struct.unpack(">H", h)[0])
def dial(port, t=3): c = socket.create_connection(("127.0.0.1", port), timeout=t); c.setsockopt(socket.IPPROTO_TCP, socket.TCP_NODELAY, 1); return c
def pre(b): return struct.pack(">H", len(b)) + b


class Up:
    """Server(handler) for one check."""
    def __init__(self, h, **kw): self.s = S.Server(h, **kw)
    def __enter__(self):
        t = time.time(); self.s.start()
        if time.time() - t > 1: raise RuntimeError("start() must return at once")
        if not self.s.port: raise RuntimeError("after start(), port is the real port")
        return self.s
    def __exit__(self, *a): self.s.stop()


def echo(q): return Message(q.id, {"qr"}, questions=q.questions, answers=[Record(q.questions[0].name, TXT, IN, 5, (b"x" * 200,)) for _ in range(int(q.questions[0].name[0]))])


@check(4, "the server on UDP and TCP")
def _():
    with Up(echo) as s:
        for k, o, size in ((1, (), 1), (5, (), 2), (5, [Record((), OPT, 1000, 0, b"")], 4), (9, [Record((), OPT, 9000, 0, b"")], 5)):
            q = ask(f"{k}.a", additional=o); b = udp(s.port, enc(q))
            if b is None: return "no answer on UDP"
            m = S.parse(b)
            if m.id != q.id or len(m.answers) != size or ("tc" in m.flags) != (size < k): return f"{k} records of about 200 bytes, OPT {[x.cls for x in o]}: expected {size} records{' and tc' if size < k else ''}, got {len(m.answers)}, flags {m.flags}, {len(b)} bytes"
        for whole in (True, False):
            c = dial(s.port); Q = [ask(f"{k}.a") for k in (9, 1, 250, 3)]; b = b"".join(pre(enc(q)) for q in Q)
            while b: k = len(b) if whole else R.choice([1, 2, 3, 40]); c.sendall(b[:k]); b = b[k:]; time.sleep(.002)
            got = {}
            for _ in Q:
                x = frame(c)
                if x is None: return "one connection may carry several questions"
                m = S.parse(x); got[m.id] = len(m.answers)
            if got != {q.id: int(q.questions[0].name[0]) for q in Q}: return f"over TCP nothing is cut short: got {list(got.values())} records"
            c.close()


@check(4, "bytes that nobody should trust")
def _():
    def h(q):
        if q.questions[0].name[0] == b"boom": raise KeyError("secret")
        if q.questions[0].name[0] == b"none": return None
        return Message(q.id, {"qr"}, questions=q.questions)
    with Up(h) as s:
        b = udp(s.port, bytes.fromhex("beef01000001000000000000") + b"\xc0\x0c\0\1\0\1")
        if b is None: return "a name that points at itself: FORMERR"
        m = S.parse(b)
        if (m.id, m.rcode, m.flags & {"qr"}, m.questions) != (0xbeef, 1, {"qr"}, []): return f"a name that points at itself: expected FORMERR with id 0xbeef and no question, got {m}"
        for k, d in {"5 bytes": b"\1\2\3\4\5", "nothing": b"", "damaged bytes that say they are a response": bytes.fromhex("beef81000001000000000000") + b"\xc0\x0c", "a response": enc(Message(5, {"qr"}, questions=ask("a").questions))}.items():
            x = udp(s.port, d, .25)
            if x is not None: return f"{k}: silence is right, got {x[:40].hex()}"
        q = ask("boom.a"); q.flags = {"rd"}; b = udp(s.port, enc(q))
        if b is None: return "an exception in the handler: SERVFAIL"
        m = S.parse(b)
        if (m.id, m.rcode, m.questions, "qr" in m.flags) != (q.id, 2, q.questions, True): return f"an exception in the handler: SERVFAIL with the question, got {m}"
        if udp(s.port, enc(ask("none.a")), .25) is not None: return "the handler returned None: no answer"
        for _ in range(150): udp_send(s.port, bytes(R.randrange(256) for _ in range(R.randint(0, 80))))
        c = dial(s.port); c.sendall(pre(b"\xbe\xef" + b"\1" * 3)); 
        try: x = c.recv(9)
        except socket.timeout: return "bytes that aren't a message, on TCP: close"
        except ConnectionError: x = b""
        if x: return "5 bytes on TCP: no answer, and close"
        c.close(); c = dial(s.port); c.sendall(struct.pack(">H", 500) + b"half"); c.close()
        if udp(s.port, enc(ask("fine.a"))) is None: return "after all that, the server is gone"
        c = dial(s.port); c.sendall(pre(enc(ask("fine.a"))))
        if frame(c) is None: return "after all that, TCP is gone"
        c.close()


@check(4, "slow ones don't hold up the others, and an end")
def _():
    def h(q):
        if q.questions[0].name[0] == b"slow": time.sleep(1)
        return Message(q.id, {"qr"}, questions=q.questions)
    with Up(h, idle=.8) as s:
        t = time.time(); quiet = dial(s.port); half = dial(s.port); half.sendall(b"\0"); sl = dial(s.port); sl.sendall(pre(enc(ask("slow.a"))))
        for _ in range(3): udp_send(s.port, enc(ask("slow.a")))
        if udp(s.port, enc(ask("a"))) is None or time.time() - t > .6: return f"a UDP question waited {time.time() - t:.1f} s for slow ones"
        c = dial(s.port); c.sendall(pre(enc(ask("a")))); x = frame(c)
        if x is None or time.time() - t > .7: return "a TCP question waited for slow ones"
        if frame(sl) is None: return "the slow question should still get its answer"
        for k, z in (("nothing", quiet), ("half a length", half)):
            try: x = z.recv(5)
            except socket.timeout: return f"a client that sends {k} should be closed after idle seconds"
            except ConnectionError: x = b""
        if time.time() - t > 2.5: return "idle clients are closed too late"
    p = s.port; time.sleep(.05)
    if udp(p, enc(ask("a")), .3) is not None: return "after stop(), UDP still answers"
    try: dial(p, .5).close(); return "after stop(), TCP still takes connections"
    except OSError: pass


class Upstream:
    """The server that a Forwarder asks. plan(question, attempt, tcp, client address, id) gives a list of (delay, bytes, from another port?)."""
    def __init__(self, plan):
        self.plan = plan; self.log = []; self.on = True; self.L = threading.Lock()
        while True:
            self.t = socket.create_server(("127.0.0.1", 0)); self.u = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
            try: self.u.bind(self.t.getsockname()); break
            except OSError: self.t.close(); self.u.close()
        self.at = self.t.getsockname(); self.x = socket.socket(socket.AF_INET, socket.SOCK_DGRAM); self.x.bind(("127.0.0.1", 0))
        for f in (self.udp, self.tcp): threading.Thread(target=f, daemon=True).start()
    def go(self, d, a, tcp, out):
        if not d: return
        m = S.parse(d)
        with self.L: k = sum(x[0] == lo(m.questions[0].name) and x[3] == tcp for x in self.log); self.log.append((lo(m.questions[0].name), m.id, a[1], tcp, m))
        for wait, b, other in self.plan(m, k, tcp):
            time.sleep(wait)
            try: out(b, other)
            except OSError: return
    def udp(self):
        while self.on:
            try: d, a = self.u.recvfrom(9999)
            except OSError: continue
            threading.Thread(target=self.go, args=(d, a, False, lambda b, o, a=a: (self.x if o else self.u).sendto(b, a)), daemon=True).start()
    def tcp(self):
        while self.on:
            try: c, a = self.t.accept()
            except OSError: continue
            def f(c=c, a=a):
                try:
                    x = frame(c)
                    if x: self.go(x, a, True, lambda b, o: [(c.sendall(pre(b)[i:i + 700]), time.sleep(.001)) for i in range(0, len(b) + 2, 700)])
                    c.close()
                except OSError: pass
            threading.Thread(target=f, daemon=True).start()
    def __enter__(self): return self
    def __exit__(self, *a):
        self.on = False
        for s in (self.t, self.u, self.x):
            try: s.shutdown(2)
            except OSError: pass
            s.close()


def good(m, d=b"\1\2\3\4", **kw): return Message(m.id, {"qr", "ra"}, questions=m.questions, answers=[Record(m.questions[0].name, A, IN, 60, d)], **kw)
def fwd(u, q, **kw): return S.Forwarder(u.at, **{"timeout": .4, "tries": 2, **kw})(q)


@check(4, "passing on: ids, ports and spelling")
def _():
    def plan(m, k, tcp): g = good(m); g.rcode = 3 if m.questions[0].name[0] == b"no" else 0; g.questions = [m.questions[0]._replace(name=lo(m.questions[0].name))]; return [(0, enc(g), False)]
    with Upstream(plan) as u:
        f = S.Forwarder(u.at, timeout=1, tries=2)
        for i in range(40):
            q = ask(f"H{i}.Example.Test", id=77); q.flags = {"rd"}; m = f(q)
            if m is None or m.id != 77 or m.questions != q.questions or not {"qr", "rd"} <= m.flags or [r.data for r in m.answers] != [b"\1\2\3\4"]: return f"the client's id and spelling, and the answer from upstream: got {m}"
        ids = [x[1] for x in u.log]; ports = [x[2] for x in u.log]
        if ids.count(77) > 2 or len(set(ids)) < 36 or sum(abs(a - b) < 300 for a, b in zip(ids, ids[1:])) > 8: return f"the ids can be guessed: {ids[:8]}"
        if len(set(ports)) < 20: return f"the ports can be guessed: {ports[:8]}"
        if not all("rd" in x[4].flags for x in u.log): return "rd belongs to the question, and is passed on"
        if f(ask("no.test")).rcode != 3: return "the rcode from upstream is passed on"
        r = ask("a"); r.flags.add("qr")
        if f(r) is not None: return "never pass on a response"
        if f(Message(3)).rcode != 1 or f(Message(3, opcode=5, questions=r.questions)).rcode != 4: return "no question: FORMERR. Another opcode: NOTIMP"
        with Up(f) as s:
            b = udp(s.port, enc(ask("Through.Test", id=9)))
            if b is None or S.parse(b).id != 9 or not S.parse(b).answers: return "a question through Server and Forwarder together"


@check(4, "passing on: forged, late and missing answers")
def _():
    bad = b"\6\6\6\6"
    def forge(m, k, tcp):
        o = Message(m.id, {"qr"}, questions=[Question(n("other.test"), A, IN)], answers=[rec("other.test", A, bad)]); t = good(m, bad); t.questions = [m.questions[0]._replace(type=TXT)]; w = good(m, bad); w.id ^= 1 + R.randrange(65535); e = good(m, bad); e.flags = {"rd"}; z = good(m, bad); z.questions = []
        L = [(0, enc(good(m, bad)), True), (0, enc(w), False), (0, enc(o), False), (0, enc(t), False), (0, enc(e), False), (0, enc(z), False), (0, b"\xff" * 30, False), (0, b"", False)]; R.shuffle(L); return L + [(.05, enc(good(m)), False)]
    for _ in range(4):
        with Upstream(forge) as u:
            m = fwd(u, ask("a.test"))
            if [r.data for r in m.answers] != [b"\1\2\3\4"]: return f"expected the true answer, after 8 false ones: got rcode {m.rcode} and {[r.data for r in m.answers]}"
            if len(u.log) != 1: return "a false answer is no reason to ask again. Go on waiting for the true one"
    with Upstream(lambda m, k, tcp: [(0, enc(good(m)), False)] if k else []) as u:
        m = fwd(u, ask("a.test"))
        if not m.answers or len(u.log) != 2: return "the first attempt had no answer, and the second should have"
        if u.log[0][1:3] == u.log[1][1:3] or u.log[0][1] == u.log[1][1]: return "each attempt needs a new id and a new port"
    with Upstream(lambda m, k, tcp: []) as u:
        q = ask("a.test"); t = time.time(); m = fwd(u, q, tries=3, timeout=.2); t = time.time() - t
        if m is None or (m.id, m.rcode, m.questions) != (q.id, 2, q.questions): return f"no answer at all: SERVFAIL, got {m}"
        if len(u.log) != 3 or not .5 < t < 1.5: return f"3 attempts of 0.2 s: got {len(u.log)} in {t:.1f} s"
    def drip(m, k, tcp): w = good(m, bad); w.id ^= 1; return [(.05, enc(w), False)] * 60
    with Upstream(drip) as u:
        t = time.time(); m = fwd(u, ask("a.test"), tries=1, timeout=.3); t = time.time() - t
        if m.rcode != 2 or t > .9: return f"false answers every 0.05 s must not make the time longer: 0.3 s became {t:.1f}"


@check(4, "passing on: many clients, TCP and EDNS")
def _():
    with Upstream(lambda m, k, tcp: [(.4, enc(good(m)), False)]) as u:
        f = S.Forwarder(u.at, timeout=2, tries=1); out = {}
        def one(i): q = ask(mix(n("same.example.test")) if i < 20 else n(f"h{i}.test"), id=i); out[i] = (q, f(q))
        T = [threading.Thread(target=one, args=(i,), daemon=True) for i in range(26)]; t = time.time(); [x.start() for x in T]; [x.join(5) for x in T]
        if len(out) != 26 or time.time() - t > 2: return f"26 clients at the same time took {time.time() - t:.1f} s, and {len(out)} got something"
        for i, (q, m) in out.items():
            if m.id != i or m.questions != q.questions or [r.data for r in m.answers] != [b"\1\2\3\4"]: return f"client {i} got {m}"
        k = sum(x[0] == n("same.example.test") for x in u.log)
        if k > 2: return f"the same question from 20 clients at once went out {k} times. Each one makes forging easier"
        if len({id(m.answers) for _, m in out.values()}) < 26: return "each client needs a message of its own"
        q = ask("same.example.test"); a = len(u.log); f(q)
        if len(u.log) != a + 1: return "a question that comes later is a new one. This part has no memory"
    big = lambda m: Message(m.id, {"qr"}, questions=m.questions, answers=[Record(m.questions[0].name, TXT, IN, 5, (bytes([i]) * 200,)) for i in range(30)])
    def plan(m, k, tcp):
        if tcp: return [(0, enc(big(m)), False)]
        g = big(m); g.answers = g.answers[:1]; g.flags.add("tc"); return [(0, enc(g), False)]
    with Upstream(plan) as u:
        m = fwd(u, ask("a.test", TXT))
        if len(m.answers) != 30 or "tc" in m.flags: return f"tc: ask again over TCP. Got {len(m.answers)} of 30 records, flags {m.flags}"
        if [x[3] for x in u.log] != [False, True]: return "once over UDP, and once over TCP"
    o = Record((), OPT, 4096, 0, b"\0\x0a\0\2hi")
    with Upstream(lambda m, k, tcp: [(0, enc(good(m, additional=[Record((), OPT, 555, 0, b"up"), rec("x.test", A, b"\7\7\7\7")])), False)]) as u:
        m = fwd(u, ask("a.test", additional=[o])); x = [r for r in m.additional if r.type == OPT]
        if x != [Record((), OPT, 1232, 0, b"")] or len(m.additional) != 2: return f"one OPT record of your own, and the other additional records: got {m.additional}"
        if u.log[0][4].additional: return "the client's OPT record isn't for upstream"
        if [r.type for r in fwd(u, ask("b.test")).additional] != [A]: return "a client that sends no OPT gets none"


for p in (1, 2, 3, 4):
    r = [ok for q, ok in results if q == p]
    if r: print(f"part {p}: {sum(r)} pass, {len(r) - sum(r)} fail")
bad = [1 for _, ok in results if not ok]
print("All checks pass." if results and not bad else f"{len(bad)} to go. Repeat this run with SEED={SEED}")
sys.stdout.flush()
os._exit(1 if bad else 0) if part in ("4", "all") and sys.platform != "emscripten" else sys.exit(1 if bad else 0)
