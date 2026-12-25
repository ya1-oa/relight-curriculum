r"""Checker for httplab. Put it next to httplab.py and run:
  python3 check_httplab.py 1            (or 2, 3, 4, or all)
  SEED=123 python3 check_httplab.py 3   (repeat a run)
Needs Python 3.8 or later. Part 4 also needs sockets and threads. It talks only to your server on 127.0.0.1, which it
starts itself. Read it after you pass."""
import calendar, gzip, hashlib, os, random, re, shutil, sys, tempfile, time
import httplab as S

SEED = int(os.environ.get("SEED") or time.time_ns() % 2**31)
R = random.Random(SEED)
part = next((a for a in sys.argv[1:] if a in ("1", "2", "3", "4", "all")), "all")
results = []
print("seed", SEED)


def check(p, name):
    def deco(f):
        if part not in ("all", str(p)): return f
        d = os.path.realpath(tempfile.mkdtemp(prefix="httplab"))
        if p == 4 and sys.platform == "emscripten": ok, why = False, "this part opens sockets, so it can't run here. Copy both files to Linux, macOS, WSL or Termux"
        else:
            try: r = f(d); ok = r is None; why = "" if ok else str(r)
            except S.Refuse as e: ok, why = False, f"Refuse({e}) where nothing should be refused"
            except Exception as e: ok, why = False, f"{type(e).__name__}: {e}"
        shutil.rmtree(d, ignore_errors=True)
        results.append((p, ok)); print(f"{'pass' if ok else 'FAIL'}  [{p}] {name}{'  -- ' + why[:650] if why else ''}")
        return f
    return deco


def cut(data):
    """The same bytes in random pieces."""
    k = R.random(); out = []
    if k < .2: return [data]
    if k < .4 and len(data) < 3000: return [data[i:i + 1] for i in range(len(data))]
    while data: n = R.choice([1, 2, 3, R.randint(1, 60), R.randint(1, len(data))]); out.append(data[:n]); data = data[n:]
    return out


def requests(pieces, **kw):
    """Everything a Reader makes of the pieces: tuples for requests, and a number for a refusal."""
    r = S.Reader(**kw); out = []
    for p in pieces:
        r.feed(p)
        while True:
            try: q = r.next()
            except S.Refuse as e:
                try: r.next()
                except S.Refuse as e2:
                    if e2.status == e.status: return out + [e.status]
                return out + ["after a refusal, next() should refuse again"]
            if q is None: break
            out.append((q.method, q.target, q.version, dict(q.headers), bytes(q.body)))
            if len(out) > 100: return out
    return out


def reads(data, want, **kw):
    for pieces in ([data], [data[i:i + 1] for i in range(len(data))] if len(data) < 20000 else [data], cut(data)):
        got = requests(pieces, **kw)
        if got != want: return f"{data[:260]!r} in {len(pieces)} piece(s): expected {str(want)[:220]}, got {str(got)[:220]}"


G = b"GET / HTTP/1.1\r\nHost: h\r\n"; P = b"POST /x HTTP/1.1\r\nHost: h\r\n"
def get(t="/", v="HTTP/1.1", m="GET", body=b"", **h): return (m, t, v, {"host": "h", **{k.replace("_", "-"): x for k, x in h.items()}}, body)
def rows(rs, **kw): return next((w for w in (reads(d, w, **kw) for d, w in rs) if w), None)


# ------------------------------------------------------------------ part 1
@check(1, "heads: request lines, fields and hosts that are right")
def _(d):
    return rows([(G + b"\r\n", [get()]), (b"\r\n\r\n" + G + b"\r\n", [get()]), (G + b"A: 1\r\na:2 \r\nB:\t x  y\t\r\nC:\r\n\r\n", [get(a="1, 2", b="x  y", c="")]), (b"GET /a%20b?c=d&e HTTP/1.0\r\n\r\n", [("GET", "/a%20b?c=d&e", "HTTP/1.0", {}, b"")]), (b"OPTIONS * HTTP/1.1\r\nhOST: h\r\n\r\n", [get("*", m="OPTIONS")]),
                 (b"GET http://other:81/p?q HTTP/1.1\r\nHost: h\r\n\r\n", [("GET", "/p?q", "HTTP/1.1", {"host": "other:81"}, b"")]), (b"GET HTTP://other HTTP/1.1\r\nHost: h\r\n\r\n", [("GET", "/", "HTTP/1.1", {"host": "other"}, b"")]), (b"GET http://o?x HTTP/1.1\r\nHost: h\r\n\r\n", [("GET", "/?x", "HTTP/1.1", {"host": "o"}, b"")]), (b"M-x! / HTTP/1.1\r\nHost:\r\n\r\n", [("M-x!", "/", "HTTP/1.1", {"host": ""}, b"")]),
                 (G + b"N: caf\xe9 \x80\r\nM: a:b: c\r\n\r\n", [("GET", "/", "HTTP/1.1", {"host": "h", "n": "caf\xe9 \x80", "m": "a:b: c"}, b"")]), (G + b"\r", []), (G, []), (b"\r\n", [])])


@check(1, "heads that are wrong")
def _(d):
    H = b" HTTP/1.1\r\nHost: h\r\n\r\n"
    return rows([(x, [400]) for x in (b"GET /\r\nHost: h\r\n\r\n", b"GET  /" + H, b"GET /  HTTP/1.1\r\nHost: h\r\n\r\n", b" GET /" + H, b"GET /" + H[:-2] + b" X: 1\r\n\r\n", b"GET\t/" + H, b"GET /a b" + H, b"G(T /" + H, b"GET a" + H, b"GET *" + H, b"GET /\xe9" + H, b"GET / http/1.1\r\nHost: h\r\n\r\n", b"GET / HTTP/1.1 \r\nHost: h\r\n\r\n", b"GET / HTTP/11\r\nHost: h\r\n\r\n", b"GET / HTTP/1.1\r\n\r\n", G + b"Host: h\r\n\r\n",
                 b"GET / HTTP/1.0\r\nHost: a\r\nHost: b\r\n\r\n", b"GET / HTTP/1.1\r\nHost: a b\r\n\r\n", b"GET / HTTP/1.1\r\nHost: a, b\r\n\r\n", b"GET / HTTP/1.1\r\nHost: a/b\r\n\r\n", b"GET / HTTP/1.1\r\nHost: u@h\r\n\r\n", G + b"A : 1\r\n\r\n", G + b"A\r\n\r\n", G + b": 1\r\n\r\n", G + b"A b: 1\r\n\r\n", G + b"A: 1\r\n b\r\n\r\n", G + b"A: 1\nB: 2\r\n\r\n", G + b"A: 1\rB: 2\r\n\r\n", G + b"A: \x00\r\n\r\n", G + b"A: \x7f\r\n\r\n", b"GET / HTTP/1.1\nHost: h\n\r\n\r\n", b"CONNECT h:1" + H, b"GET ftp://h/" + H, b"GET http://" + H)]
                + [(b"GET / HTTP/2.0\r\nHost: h\r\n\r\n", [505]), (G + b"\r\n" + b"nonsense\r\n\r\n" + G + b"\r\n", [get(), 400])]) or \
        (None if requests([b"GET / HTTP/1.2\r\nHost: h\r\n\r\n"]) in ([get()], [505]) else "HTTP/1.2 should be read as HTTP/1.1")  # 505 was the lab's rule until 2026-12-25


@check(1, "limits: the longest line and head that fit, and one byte more")
def _(d):
    line = lambda n: b"GET /" + b"a" * (n - 14) + b" HTTP/1.1"; pad = lambda n: G + b"X: " + b"a" * (n - len(G) - 7) + b"\r\n\r\n"
    return rows([(pad(100), [get(x="a" * (100 - len(G) - 7))]), (pad(101), [431]), (line(101) + b"\r\nHost: h\r\n\r\n", [414]), (line(100) + b"\r\nHost: h\r\n\r\n", [431]), (b"a" * 102, [414]), (G + b"X: " + b"a" * 200, [431]), (b"\r\n" * 200 + pad(100), [get(x="a" * (100 - len(G) - 7))]), (b"bad\r\n" + b"a" * 200, [431])], max_head=100) or \
        rows([(P + b"Content-Length: 11\r\n\r\n", [413]), (P + b"Content-Length: 10\r\n\r\n0123456789", [get("/x", m="POST", body=b"0123456789", content_length="10")]), (P + b"Content-Length: 99999999999999999999999999\r\n\r\n", [413]), (P + b"Transfer-Encoding: chunked\r\n\r\n6\r\n012345\r\n5\r\n", [413]), (P + b"Transfer-Encoding: chunked\r\n\r\nffffffffffffffffffffff\r\n", [413]), (P + b"Transfer-Encoding: chunked\r\n\r\n6\r\n012345\r\n4\r\n6789\r\n0\r\n\r\n", [get("/x", m="POST", body=b"0123456789", transfer_encoding="chunked")])], max_body=10)


@check(1, "bodies: where a request ends")
def _(d):
    post = lambda b, **h: get("/x", m="POST", body=b, **h); C = P + b"Transfer-Encoding: chunked\r\n\r\n"; ch = lambda b: post(b, transfer_encoding="chunked")
    return rows([(P + b"Content-Length: 5\r\n\r\na\r\n\r\n" + G + b"\r\n", [post(b"a\r\n\r\n", content_length="5"), get()]), (P + b"Content-Length: 3, 3\r\nContent-Length: 3\r\n\r\nabc", [post(b"abc", content_length="3, 3, 3")]), (P + b"Content-Length: 0\r\n\r\n" + G + b"\r\n", [post(b"", content_length="0"), get()]), (P + b"\r\n" + G + b"\r\n", [post(b""), get()]), (P + b"Content-Length: 5\r\n\r\nabcd", []),
                 (C + b"0\r\n\r\n" + G + b"\r\n", [ch(b""), get()]), (C + b"3\r\nabc\r\nA;x=\"y\"\r\n0\r\n1\r\n2\r\n!\r\n000\r\n\r\n", [ch(b"abc0\r\n1\r\n2\r\n!")]), (C + b"1 ;q\r\nz\r\n0;end\r\nTrailer: 1\r\nHost: evil\r\n\r\n" + G + b"\r\n", [ch(b"z"), get()]), (P + b"transfer-encoding: CHUNKED\r\n\r\n1\r\nz\r\n0\r\n\r\n", [post(b"z", transfer_encoding="CHUNKED")]), (C + b"1\r\nz\r\n0\r\n", [])])


@check(1, "bodies about whose end two programs could disagree")
def _(d):
    C = P + b"Transfer-Encoding: chunked\r\n\r\n"
    return rows([(P + b"%b\r\n\r\nabc" % x, [400]) for x in (b"Content-Length: 3\r\nTransfer-Encoding: chunked", b"Transfer-Encoding: chunked\r\nContent-Length: 3", b"Content-Length: 3, 4", b"Content-Length: 3\r\nContent-Length: 4", b"Content-Length: +3", b"Content-Length: -3", b"Content-Length: 3 3", b"Content-Length: 0x3", b"Content-Length:", b"Content-Length: 3,", "Content-Length: \xb3".encode("latin-1"), b"Content-Length: 3.0", b"Transfer-Encoding: identity", b"Transfer-Encoding: chunked, gzip", b"Transfer-Encoding: chunked, chunked", b"Transfer-Encoding: xchunked", b"Transfer-Encoding:", b"Transfer-Encoding: chunked;a=b")]
                + [(P + b"Transfer-Encoding: gzip, chunked\r\n\r\n", [501]), (P + b"Transfer-Encoding: gzip\r\nTransfer-Encoding: Chunked\r\n\r\n", [501]), (b"POST / HTTP/1.0\r\nTransfer-Encoding: chunked\r\n\r\n0\r\n\r\n", [400])]
                + [(C + x, [400]) for x in (b"\r\n", b"g\r\n", b"-1\r\n", b"+1\r\nz\r\n0\r\n\r\n", b"0x1\r\nz\r\n0\r\n\r\n", b" 1\r\nz\r\n0\r\n\r\n", b"1_0\r\n", b"2\r\nabc\r\n0\r\n\r\n", b"2\r\nab0\r\n\r\n", b"2\r\nabXX0\r\n\r\n", b"1\nz\r\n0\r\n\r\n", b"1;a\nb\r\nz\r\n0\r\n\r\n", b"0\r\nbad trailer\r\n\r\n", b"0\r\nA : 1\r\n\r\n")] + [(C + b"1;" + b"x" * 300 + b"\r\n", [431]), (C + b"0\r\n" + b"X: " + b"y" * 9000, [431])])


def make(n=None):
    """Random requests: (bytes, what they mean)."""
    out, want = b"", []
    for _ in range(n or R.randint(1, 5)):
        m = R.choice(["GET", "POST", "PUT", "HEAD"]); v = R.choice(["HTTP/1.1"] * 4 + ["HTTP/1.0"]); t = "/" + "".join(R.choice("ab/%?=.") for _ in range(R.randint(0, 9))); H = {"host": "h"}; L = [(R.choice(["Host", "host", "HOST"]), "h")]
        for _ in range(R.randint(0, 4)): k = R.choice(["X-A", "x-a", "Via", "Accept"]); x = "".join(R.choice("ab :;=,\t\xe9") for _ in range(R.randint(0, 8))).strip(" \t"); L.append((k, x)); H[k.lower()] = H[k.lower()] + ", " + x if k.lower() in H else x
        body = R.getrandbits(8 * (R.choice([0, 1, 5, 40, 300]) + 1)).to_bytes(400, "big")[-R.choice([1, 5, 40, 300]):] if R.random() < .6 else b""; raw = body; k = R.random()
        if body and v == "HTTP/1.1" and k < .5:
            L.append(("Transfer-Encoding", "chunked")); H["transfer-encoding"] = "chunked"; raw = b""; b = body
            while b: j = R.randint(1, len(b)); raw += (b"%x" if R.random() < .5 else b"%X" if R.random() < .5 else b"0%x") % j + R.choice([b"", b";a=1"]) + b"\r\n" + b[:j] + b"\r\n"; b = b[j:]
            raw += b"0\r\n" + R.choice([b"", b"T: 1\r\n"]) + b"\r\n"
        elif body or k < .3: L.append(("Content-Length", str(len(body)))); H["content-length"] = str(len(body))
        out += R.choice([b"", b"", b"\r\n"]) + f"{m} {t} {v}\r\n".encode() + b"".join(f"{a}:{R.choice(['', ' ', '  ', chr(9)])}{x}{R.choice(['', ' '])}\r\n".encode("latin-1") for a, x in L) + b"\r\n" + raw; want.append((m, t, v, H, body))
    return out, want


@check(1, "600 random streams, cut at random places")
def _(d):
    for _ in range(600):
        data, want = make(); got = requests(cut(data))
        if got != want: k = next((i for i, (a, b) in enumerate(zip(got, want)) if a != b), min(len(got), len(want))); return f"in {data[:300]!r}...: request {k + 1} should be {str(want[k:k + 1])[:250]}, got {str(got[k:k + 1])[:250]}"


# ------------------------------------------------------------------ part 2
tag = lambda b, z="": '"' + hashlib.sha256(b).hexdigest()[:32] + z + '"'
LONG = b"The lamp is on. " * 40


def folder(d):
    os.makedirs(d + "/www/box/deep"); os.makedirs(d + "/www/empty"); F = {"a.txt": b"0123456789", "index.html": b"<p>home", "long.html": LONG, "b.bin": bytes(range(256)) * 2, "box/index.html": b"in the box", "box/deep/x.JSON": b"{}" + b" " * 300, "zero.txt": b"", "sp ace+\u00fc.txt": b"name", "pic.png": LONG, "PIC.svg": LONG, "noext": b"n"}
    for n, b in F.items():
        with open(f"{d}/www/{n}", "wb") as f: f.write(b)
    with open(d + "/secret.txt", "w") as f: f.write("secret")
    os.makedirs(d + "/www2")
    with open(d + "/www2/s.txt", "w") as f: f.write("secret")
    os.symlink(d + "/secret.txt", d + "/www/out.txt"); os.symlink(d, d + "/www/up"); os.symlink(d + "/www2", d + "/www/next"); os.symlink("a.txt", d + "/www/in.txt")
    return F


def ask(d, target, method="GET", body=b"", **h):
    r = S.handle(S.Request(method, target, "HTTP/1.1", {"host": "h", **{k.replace("_", "-"): v for k, v in h.items()}}, body), d + "/www"); low = {}
    for k, v in r.headers:
        if k.lower() in low: raise ValueError(f"the field {k} stands twice in {r}")
        low[k.lower()] = v
    return r.status, low, bytes(r.body)


def like(d, args, status, body=None, only=None, **want):
    t, kw = args[0], args[1] if len(args) > 1 else {}; s, h, b = ask(d, t, **kw); w = f"{kw.get('method', 'GET')} {t} {({k: v for k, v in kw.items() if k != 'method'}) or ''}: "
    if s != status: return w + f"expected {status}, got {s}"
    if body is not None and b != body: return w + f"expected the body {body[:60]!r} ({len(body)} bytes), got {b[:60]!r} ({len(b)})"
    for k, v in want.items():
        k = k.replace("_", "-")
        if h.get(k) != v: return w + f"{k} should be {v!r}, got {h.get(k)!r}"


def every(d, rs): return next((w for w in (like(d, *r[:-1], **r[-1]) if isinstance(r[-1], dict) else like(d, *r) for r in rs) if w), None)


@check(2, "GET and HEAD: files, types, folders and names")
def _(d):
    F = folder(d); T, H = "text/plain; charset=utf-8", "text/html; charset=utf-8"
    return every(d, [(("/a.txt",), 200, F["a.txt"], dict(content_type=T, etag=tag(F["a.txt"]), accept_ranges="bytes", vary="Accept-Encoding", content_encoding=None)), (("/",), 200, F["index.html"], dict(content_type=H)), (("/box/",), 200, F["box/index.html"]), (("/box",), 301, dict(location="/box/")), (("/box?a=b?c",), 301, dict(location="/box/?a=b?c")), (("/b%6Fx",), 301, dict(location="/b%6Fx/")), (("/a.txt?x=/../",), 200, F["a.txt"]), (("/sp%20ace+%c3%BC.txt",), 200, b"name"),
                     (("/b.bin",), 200, F["b.bin"], dict(content_type="application/octet-stream", vary=None)), (("/noext",), 200, b"n", dict(content_type="application/octet-stream")), (("/box/deep/x.JSON",), 200, dict(content_type="application/json")), (("/zero.txt",), 200, b"", dict(etag=tag(b""))), (("/in.txt",), 200, F["a.txt"]), (("/none",), 404), (("/empty/",), 404), (("/a.txt/",), 404), (("/a.txt/b",), 404), (("/a.txt", dict(method="HEAD")), 200, F["a.txt"], dict(etag=tag(F["a.txt"]))), (("/none", dict(method="HEAD")), 404)])


@check(2, "paths that try to leave the folder, or to confuse")
def _(d):
    folder(d); bad = ["/../secret.txt", "/..%2fsecret.txt", "/%2e%2e/secret.txt", "/box/../../secret.txt", "/box/../a.txt", "/box/%2e%2e/a.txt", "/box/.%2E/a.txt", "/./a.txt", "//a.txt", "/box//index.html", "//", "/out.txt", "/up/secret.txt", "/up/", "/next/s.txt", "/..%5csecret.txt", "/a%5cb", "/up/www2/s.txt", "//evil.example/%2e%2e", "//box", "/.", "/.."]
    for m in ("GET", "PUT", "DELETE"):
        for t in bad:
            w = like(d, (t, dict(method=m, body=b"gotcha")), 404)
            if w: return w
    w = every(d, [((t,), 400) for t in ("/%", "/%4", "/%zz", "/a%00.txt", "/%ff", "/a.txt%0", "/%c3")] + [(("*",), 404)])
    if w: return w
    with open(d + "/secret.txt") as f, open(d + "/www2/s.txt") as g:
        if (f.read(), g.read()) != ("secret", "secret"): return "a file outside the folder was changed"


@check(2, "PUT and DELETE, and methods that aren't there")
def _(d):
    F = folder(d); w = every(d, [(("/new.txt", dict(method="PUT", body=b"1")), 201), (("/new.txt",), 200, b"1"), (("/new.txt", dict(method="PUT", body=b"22")), 204, b""), (("/new.txt",), 200, b"22"), (("/box/n%20w", dict(method="PUT", body=b"")), 201), (("/box/n%20w",), 200, b""), (("/nofolder/x", dict(method="PUT")), 409), (("/box", dict(method="PUT")), 409), (("/box/", dict(method="PUT")), 409), (("/new/", dict(method="PUT")), 409), (("/a.txt/x", dict(method="PUT")), 409), (("/gone.txt", dict(method="PUT", body=b"1")), 201), (("/gone.txt", dict(method="DELETE")), 204, b""), (("/gone.txt", dict(method="DELETE")), 404), (("/gone.txt",), 404)]
                 + [((t, dict(method=m)), 405, dict(allow="GET, HEAD, PUT, DELETE")) for m in ("POST", "PATCH", "OPTIONS", "TRACE", "CONNECT") for t in ("/a.txt", "/%zz", "*")] + [((t, dict(method=m)), 501, dict(allow=None)) for m in ("BREW", "get") for t in ("/a.txt", "/../x")])
    if w: return w
    left = [n for r, _, fs in os.walk(d + "/www") for n in fs if os.path.relpath(os.path.join(r, n), d + "/www") not in F and n not in ("new.txt", "n w", "out.txt", "in.txt")]
    if left: return f"files are left over: {left}"
    # a reader must never see half a file: the old name may not be opened for writing
    keep = open(d + "/www/a.txt", "rb"); ask(d, "/a.txt", method="PUT", body=b"new text")
    with keep: seen = keep.read()
    if seen != F["a.txt"]: return f"somebody who had the file open while it was replaced now reads {seen!r}. Write another file, and rename it"


@check(2, "validators: If-None-Match and If-Match")
def _(d):
    F = folder(d); t = tag(F["a.txt"]); no = '"' + "0" * 32 + '"'; g = lambda v, **k: ("/a.txt", dict(if_none_match=v, **k)); m = lambda v, **k: ("/a.txt", dict(if_match=v, **k))
    return every(d, [(g(t), 304, b"", dict(etag=t, vary="Accept-Encoding")), (g("W/" + t), 304), (g("*"), 304), (g(no), 200), (g(f'{no}, W/"x" ,{t}'), 304), (g(t, method="HEAD"), 304), (g(t[1:-1]), 200), (g("*", method="PUT", body=b"x"), 412), (g(t, method="DELETE"), 412), (("/a.txt",), 200, F["a.txt"]), (("/made.txt", dict(if_none_match="*", method="PUT", body=b"x")), 201), (("/none", dict(if_none_match="*")), 404),
                     (m(t), 200), (m("*"), 200), (m(no), 412), (m("W/" + t), 412), *((("/none", dict(if_match="*", method=x)), 404) for x in ("GET", "HEAD", "DELETE") if ask(d, "/none", if_match="*", method=x)[0] != 412), (("/none.txt", dict(if_match="*", method="PUT")), 412), (("/none.txt",), 404), (m(no, method="PUT", body=b"lost"), 412), (m(no, method="DELETE"), 412), (m(no, if_none_match=t), 412), (m(t, if_none_match=t), 304), (m(f"{no}, {t}", method="PUT", body=b"second"), 204), (m(t, method="PUT", body=b"third"), 412), (("/a.txt",), 200, b"second")])


@check(2, "compression: when, how, and with which tag")
def _(d):
    F = folder(d); L = ("/long.html",)
    for v, yes in [("gzip", 1), ("GZIP", 1), ("br, gzip;q=0.5", 1), ("*", 1), ("br;q=1, *;q=0.1", 1), ("gzip;q=0", 0), ("gzip;q=0.000, *", 0), ("gzip ; q=0.001", 1), ("*;q=0", 0), ("gzip, *;q=0", 1), ("identity", 0), ("br", 0), ("", 0), ("xgzip", 0), ("gzip;Q=0", 0), (None, 0)]:
        for p, b in (("/long.html", LONG), ("/PIC.svg", LONG), ("/box/deep/x.JSON", F["box/deep/x.JSON"])):
            s, h, got = ask(d, p, **({"accept_encoding": v} if v is not None else {}))
            if s != 200 or h.get("vary") != "Accept-Encoding": return f"{p} with Accept-Encoding {v!r}: status {s}, Vary {h.get('vary')!r}"
            if (h.get("content-encoding") == "gzip") != bool(yes): return f"{p} with Accept-Encoding {v!r} should {'' if yes else 'not '}be compressed"
            if (gzip.decompress(got) if yes else got) != b: return f"{p} with Accept-Encoding {v!r}: the content is wrong"
            if h.get("etag") != tag(b, "-gz" if yes else ""): return f"{p} with Accept-Encoding {v!r}: the tag should be {tag(b, '-gz' if yes else '')}, got {h.get('etag')}"
    z = dict(accept_encoding="gzip")
    return every(d, [(("/a.txt", z), 200, F["a.txt"], dict(content_encoding=None, vary="Accept-Encoding", etag=tag(F["a.txt"]))), (("/pic.png", z), 200, LONG, dict(content_encoding=None, vary=None)), (("/long.html", dict(z, if_none_match=tag(LONG, "-gz"))), 304, b"", dict(etag=tag(LONG, "-gz"))), (("/long.html", dict(z, if_none_match=tag(LONG))), 200), (("/long.html", dict(if_none_match=tag(LONG, "-gz"))), 200), (("/long.html", dict(z, range="bytes=0-3")), 206, LONG[:4], dict(content_encoding=None, etag=tag(LONG))), (("/long.html", dict(z, range="lines=1")), 200, LONG, dict(content_encoding=None)), (("/long.html", dict(z, if_match=tag(LONG))), 200, dict(content_encoding="gzip"))])


@check(2, "ranges: 10 bytes and every kind of request for a part of them")
def _(d):
    F = folder(d); b = F["a.txt"]; r = lambda v, **k: ("/a.txt", dict(range=v, **k)); rows_ = [(r("bytes=5-2"), 200, b), (r("bytes=-"), 200, b), (r("bytes=1-2,4-5"), 200, b), (r("bytes= 1-2"), 200, b), (r("chars=1-2"), 200, b), (r("bytes=a-b"), 200, b), (r("bytes=+1-2"), 200, b), (r("bytes=-0"), 416, dict(content_range="bytes */10")), (r("bytes=2-5", method="HEAD"), 200, b), (r("bytes=2-5", if_range=tag(b)), 200, b), (r("bytes=2-5", if_none_match=tag(b)), 304), (r("bytes=2-5", if_match='"x"'), 412), (r("bytes=2-5", method="PUT", body=b"0123456789"), 204),
                                                                                    (("/none", dict(range="bytes=0-1")), 404), (("/zero.txt", dict(range="bytes=0-")), 416, dict(content_range="bytes */0")), (r("bytes=2-99999999999999999999999"), 206, b[2:])]
    for _ in range(60):
        x, y = R.randint(0, 12), R.randint(0, 12); k = R.choice("abc")
        if k == "a" and x <= y: rows_.append((r(f"bytes={x}-{y}"), 206, b[x:y + 1], dict(content_range=f"bytes {x}-{min(y, 9)}/10", etag=tag(b), accept_ranges="bytes", content_type="text/plain; charset=utf-8")) if x < 10 else (r(f"bytes={x}-{y}"), 416, dict(content_range="bytes */10")))
        if k == "b": rows_.append((r(f"bytes={x}-"), 206, b[x:], dict(content_range=f"bytes {x}-9/10")) if x < 10 else (r(f"bytes={x}-"), 416))
        if k == "c" and x: rows_.append((r(f"bytes=-{x}"), 206, b[-x:], dict(content_range=f"bytes {max(0, 10 - x)}-9/10")))
    return every(d, rows_)


# ------------------------------------------------------------------ parts 3 and 4: responses
def answers(data, methods):
    """Take a stream of responses apart: [(status, headers, body)]. methods says what each answers."""
    out = []; methods = list(methods)
    while data:
        head, sep, rest = data.partition(b"\r\n\r\n")
        if not sep: raise ValueError(f"the bytes {data[:80]!r} don't form a complete response")
        L = head.decode("latin-1").split("\r\n"); m = re.fullmatch(r"HTTP/1\.1 ([1-5]\d\d) ([ -~]*)", L[0])
        if not m: raise ValueError(f"{L[0]!r} isn't a status line")
        s = int(m[1]); h = {}
        for l in L[1:]:
            k, c, v = l.partition(":")
            if not c or not re.fullmatch(r"[!-9;-~]+", k): raise ValueError(f"{l!r} isn't a field")
            if k.lower() in h: raise ValueError(f"the field {k} stands twice")
            h[k.lower()] = v.strip()
        data = rest
        if s == 100: out.append((100, h, b"")); continue
        me = methods.pop(0) if methods else "GET"
        if s in (204, 304):
            if s == 204 and "content-length" in h: raise ValueError("a 204 has no Content-Length")
            n = 0
        else:
            if not h.get("content-length", "").isdigit(): raise ValueError(f"a response with {s} needs Content-Length: {h}")
            n = 0 if me == "HEAD" else int(h["content-length"])
        if len(data) < n: raise ValueError(f"a body should have {n} bytes, and only {len(data)} follow")
        if not re.fullmatch(r"(Mon|Tue|Wed|Thu|Fri|Sat|Sun), \d\d (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) \d{4} \d\d:\d\d:\d\d GMT", h.get("date", "")): raise ValueError(f"the field Date is {h.get('date')!r}")
        t = time.time(); g = calendar.timegm((int(h["date"][12:16]), "JanFebMarAprMayJunJulAugSepOctNovDec".index(h["date"][8:11]) // 3 + 1, int(h["date"][5:7]), *map(int, h["date"][17:25].split(":"))))
        if abs(t - g) > 100: raise ValueError(f"the Date {h['date']} isn't now")
        out.append((s, h, data[:n])); data = data[n:]
    return out


def echo(q):
    if q.target == "/boom": raise RuntimeError("password=1234")
    if q.target == "/split": return S.Response(301, [("Location", "/x\r\nSet-Cookie: a=b")])
    if q.target == "/none": return S.Response(204)
    if q.target == "/same": return S.Response(304, [("ETag", '"x"')])
    return S.Response(200, [("X-Target", q.target)], (q.method + " " + q.target + " ").encode() + q.body)


def talk(pieces, methods=(), handler=echo, **kw):
    c = S.Connection(handler, **kw); out = b""
    for p in pieces: out += c.receive(p)
    return answers(out, methods), c


R1 = lambda t, *f, v="1.1", m="GET", b=b"": f"{m} {t} HTTP/{v}\r\nHost: h\r\n".encode() + b"".join(x.encode() + b"\r\n" for x in f) + b"\r\n" + b


@check(3, "one response: status line, fields, length, date, and none of the body for HEAD")
def _(d):
    (a,), c = talk([R1("/a")])
    if (a[0], a[2], a[1].get("x-target")) != (200, b"GET /a ", "/a") or c.closed or "connection" in a[1]: return f"GET /a gives {a}, closed: {c.closed}"
    (a, b), c = talk([R1("/a", m="HEAD") + R1("/b")], ["HEAD", "GET"])
    if a[1]["content-length"] != "8" or b[2] != b"GET /b ": return f"HEAD /a and GET /b give {a} and {b}"
    r, c = talk([R1("/none") + R1("/same") + R1("/c")])
    if [x[0] for x in r] != [204, 304, 200] or c.closed: return f"a 204, a 304 and a 200 are expected, got {r}"


@check(3, "which connections stay open")
def _(d):
    for v, f, stay, say in [("1.1", [], True, None), ("1.1", ["Connection: close"], False, "close"), ("1.1", ["Connection: Close"], False, "close"), ("1.1", ["Connection: foo, CLOSE ,bar"], False, "close"), ("1.1", ["Connection: foo", "Connection: close"], False, "close"), ("1.1", ["Connection: closed"], True, None), ("1.1", ["Connection: keep-alive"], True, None), ("1.0", [], False, "close"), ("1.0", ["Connection: Keep-Alive"], True, "keep-alive"), ("1.0", ["Connection: keep-alive, close"], False, "close")]:
        r, c = talk([R1("/a", *f, v=v), R1("/b")]); n = 2 if stay else 1
        if len(r) != n or c.closed != (not stay) or (r[0][1].get("connection") or "").lower() != (say or ""): return f"HTTP/{v} {f}, and then another request: expected {n} response(s), the first with Connection: {say}, got {[(x[0], x[1].get('connection')) for x in r]}, closed: {c.closed}"
        if c.closed and c.receive(R1("/c")) != b"": return "after closing, receive should return nothing"
    r, c = talk([R1("/a"), b""])
    if len(r) != 1 or not c.closed: return "when the client sends no more, the connection should be closed"
    r, c = talk([R1("/a", "Connection: close") + b"garbage\r\n\r\n"])
    if len(r) != 1: return "what follows a request with Connection: close should be ignored"


@check(3, "refusals: the right status, before it closes")
def _(d):
    for x, s in [(b"GET / HTTP/3.0\r\nHost: h\r\n\r\n", 505), (b"x\r\n\r\n", 400), (R1("/a", "Content-Length: 2000000", m="PUT"), 413), (b"GET /" + b"a" * 9000, 414), (R1("/a", "Transfer-Encoding: br, chunked", m="PUT"), 501)]:
        r, c = talk([R1("/ok") + x + R1("/never")])
        if [y[0] for y in r] != [200, s] or not c.closed or r[1][1].get("connection", "").lower() != "close": return f"a good request and then {x[:60]!r}: expected 200 and {s} with Connection: close, got {[(y[0], y[1].get('connection')) for y in r]}, closed: {c.closed}"


@check(3, "a handler that fails, and one that would split the response")
def _(d):
    for t in ("/boom", "/split"):
        r, c = talk([R1(t) + R1("/after")])
        if [x[0] for x in r] != [500, 200] or c.closed: return f"{t} and then /after should give 500 and 200, got {[x[0] for x in r]}"
        if b"1234" in r[0][2] or b"RuntimeError" in r[0][2] or "set-cookie" in r[0][1]: return f"the response to {t} tells the client too much: {r[0]}"


@check(3, "Expect: 100-continue")
def _(d):
    E = "Expect: 100-continue"; h = R1("/up", E, "Content-Length: 3", m="PUT")
    for name, pieces, want in [("the body waits", [h, b"abc"], [100, 200]), ("the head comes in pieces", [h[:20], h[20:], b"a", b"bc"], [100, 200]), ("the body comes with it", [h + b"abc"], [200]), ("a part of the body comes with it", [h + b"a", b"bc"], [200]), ("there is no body", [R1("/up", E)], [200]), ("the body is too large", [R1("/up", E, "Content-Length: 9999999", m="PUT")], [413]), ("chunked", [R1("/up", E, "Transfer-Encoding: chunked", m="PUT"), b"1\r\nz\r\n", b"0\r\n\r\n"], [100, 200]), ("HTTP/1.0", [R1("/up", E, "Content-Length: 3", "Connection: keep-alive", m="PUT", v="1.0"), b"abc"], [200]), ("capitals", [R1("/up", "Expect: 100-Continue", "Content-Length: 3", m="PUT"), b"abc"], [100, 200]), ("something else", [R1("/up", "Expect: tea", "Content-Length: 3", m="PUT"), b"abc"], [417]), ("two in a row", [h, b"abc" + h, b"abc"], [100, 200, 100, 200])]:
        r, c = talk(pieces, ["PUT"] * 4)
        if [x[0] for x in r] != want: return f"{name}: expected {want}, got {[x[0] for x in r]}"
    c = S.Connection(echo)
    if not c.receive(h).startswith(b"HTTP/1.1 100 ") or c.receive(b"a") != b"" or not c.receive(b"bc").startswith(b"HTTP/1.1 200 "): return "100 should be sent as soon as the head is there, once, and the 200 only after the body"


@check(3, "300 random streams: every response in its place")
def _(d):
    for _ in range(300):
        data, want = make(); pieces = cut(data); r, c = talk(pieces, [w[0] for w in want]); n = next((i + 1 for i, w in enumerate(want) if w[2] == "HTTP/1.0"), len(want))
        if len(r) != n: return f"{len(want)} requests in {len(pieces)} pieces: expected {n} responses, got {len(r)}. {data[:200]!r}"
        for (m, t, v, h, b), (s, f, got) in zip(want, r):
            if got != (b"" if m == "HEAD" else f"{m} {t} ".encode() + b): return f"{m} {t} got the response of another request, or a wrong one: {got[:80]!r}"


@check(3, "expire: 408 in the middle of a request, silence otherwise")
def _(d):
    for pieces, want in [([], []), ([R1("/a")], []), ([b"\r\n"], []), ([b"GET"], [408]), ([R1("/a") + b"G"], [408]), ([R1("/a", "Content-Length: 5", m="PUT"), b"ab"], [408]), ([R1("/a", "Transfer-Encoding: chunked", m="PUT")], [408])]:
        c = S.Connection(echo)
        for p in pieces: c.receive(p)
        r = answers(c.expire(), [])
        if [x[0] for x in r] != want or not c.closed or (r and r[0][1].get("connection", "").lower() != "close"): return f"after {pieces}: expected {want}, got {r}, closed: {c.closed}"


# ------------------------------------------------------------------ part 4
def slow(q):
    if q.target.startswith("/sleep"): time.sleep(float(q.target[6:] or .5))
    if q.target.startswith("/big"): return S.Response(200, [], b"x" * int(q.target[4:]))
    return echo(q)


class Running:
    def __init__(self, h=slow, **kw): self.s = S.Server(h, **kw)
    def __enter__(self): self.s.start(); return self
    def __exit__(self, *a): self.s.stop()
    def dial(self, data=b"", timeout=6):
        import socket
        c = socket.create_connection(("127.0.0.1", self.s.port), timeout=timeout)
        if data: c.sendall(data)
        return c


def until(c, n=None):
    """Read to the end of the connection, or to n complete responses."""
    b = b""
    while True:
        if n:
            try:
                if len(answers(b, [])) >= n: return b
            except ValueError: pass
        x = c.recv(65536)
        if not x: return b
        b += x


@check(4, "one client after another, and two requests on one connection")
def _(d):
    with Running() as r:
        if not r.s.port: return "after start(), port should be the real port"
        for k in range(20):
            c = r.dial(R1(f"/{k}", "Connection: close")); a = answers(until(c), []); c.close()
            if a[0][2] != f"GET /{k} ".encode(): return f"request {k} got {a}"
        c = r.dial()
        for k in range(20):
            c.sendall(R1(f"/{k}")); a = answers(until(c, 1), [])
            if a[0][2] != f"GET /{k} ".encode(): return f"request {k} on one connection got {a}"
        c.sendall(R1("/x") * 3); a = answers(until(c, 3), [])
        if len(a) != 3: return "three requests in one piece should give three responses"
        c.close(); big = os.urandom(900_000); c = r.dial(); c.sendall(R1("/up", f"Content-Length: {len(big)}", "Connection: close", m="PUT")); c.sendall(big); a = answers(until(c), [])
        if a[0][2] != b"PUT /up " + big: return "a body of 900,000 bytes came back changed"
        c = r.dial(R1("/big9000000", "Connection: close")); time.sleep(.3); b = until(c); c.close(); k = len(b.partition(b"\r\n\r\n")[2])
        if k != 9_000_000: return f"a client that begins to read late got {k:,} of 9,000,000 bytes"


@check(4, "nobody waits for somebody else")
def _(d):
    with Running() as r:
        still = [r.dial(x) for x in (b"", b"GET /", R1("/a", "Content-Length: 9", m="PUT"), R1("/sleep3"), R1("/big60000000"))]; time.sleep(.1); t = time.time()
        for k in range(5): c = r.dial(R1("/q", "Connection: close")); until(c); c.close()
        if time.time() - t > 1: return f"while others were slow, five short requests took {time.time() - t:.1f} s"
        t = time.time(); cs = [r.dial(R1("/sleep.6", "Connection: close")) for _ in range(20)]; n = [answers(until(c), [])[0][0] for c in cs]
        if n != [200] * 20 or time.time() - t > 3: return f"20 requests of 0.6 s at once took {time.time() - t:.1f} s"
        for c in still + cs: c.close()


@check(4, "clients that disappear, and more than there is room for")
def _(d):
    import socket, struct
    with Running(most=8, idle=20) as r:
        for k in range(30):
            c = r.dial([b"GE", R1("/big5000000"), R1("/a", "Content-Length: 9", m="PUT"), b""][k % 4])
            if k % 2: c.setsockopt(socket.SOL_SOCKET, socket.SO_LINGER, struct.pack("ii", 1, 0))
            c.close(); time.sleep(.01 if k % 8 else .3)
        time.sleep(1.6); keep = [r.dial(R1("/a")) for _ in range(8)]; got = [answers(until(c, 1), [])[0][0] for c in keep]
        if got != [200] * 8: return f"after 30 clients that vanished, 8 new ones should be served: {got}"
        c = r.dial(R1("/a")); a = answers(until(c), []); c.close()
        if [x[0] for x in a] != [503] or a[0][1].get("connection", "").lower() != "close": return f"the ninth client should get 503 with Connection: close, got {a}"
        keep.pop().close(); time.sleep(.5); c = r.dial(R1("/a")); a = answers(until(c, 1), [])
        if a[0][0] != 200: return "when one has left, there should be room again"
        for c in keep + [c]: c.close()


@check(4, "time: idle clients, and one that sends a byte now and then")
def _(d):
    with Running(idle=.8) as r:
        t = time.time(); c = r.dial(); b = until(c); w = time.time() - t; c.close()
        if b or not .5 < w < 2.5: return f"a silent client should be closed without a word after 0.8 s. It got {b[:60]!r} after {w:.1f} s"
        c = r.dial(); t = time.time(); got = b""; c.settimeout(.2)
        for x in R1("/a" * 20):
            try: c.sendall(bytes([x]))
            except OSError: break
            try: got = c.recv(9999); break
            except OSError: pass
            if time.time() - t > 4: break
        w = time.time() - t; c.close()
        if w > 2.5 or not got.startswith(b"HTTP/1.1 408 "): return f"a client that sends one byte every 0.2 s should get 408 after 0.8 s. After {w:.1f} s it had {got[:40]!r}"
        c = r.dial()
        for k in range(4):
            time.sleep(.5); c.sendall(R1("/a"))
            if not until(c, 1): return "a client that sends a complete request every 0.5 s should be kept"
        c.sendall(R1("/sleep1.2")); a = until(c, 1); c.close()
        if not a: return "the time that your handler needs shouldn't count against the client"


@check(4, "the last response arrives, although the client is still sending")
def _(d):
    import threading
    with Running(max_body=1000) as r:
        for k in range(6):
            c = r.dial(R1("/up", "Content-Length: 3000000", m="PUT")); err = []
            def send():
                try: c.sendall(b"z" * 3000000)
                except OSError as e: err.append(e)
            t = threading.Thread(target=send, daemon=True); t.start(); time.sleep(.15)
            try: b = until(c)
            except OSError as e: return f"the client lost the response: {e}"
            c.close(); t.join(3)
            if not b.startswith(b"HTTP/1.1 413 "): return f"expected 413, got {b[:60]!r}"
        c = r.dial(R1("/a", "Connection: close") + b"more and more" * 9); b = until(c); c.close()
        if not b.startswith(b"HTTP/1.1 200 "): return f"expected 200, got {b[:60]!r}"


@check(4, "stop: what is being answered is finished, and nothing new begins")
def _(d):
    r = Running(idle=30); r.__enter__(); port = r.s.port; quiet = r.dial(R1("/a")); until(quiet, 1); c = r.dial(R1("/sleep.7")); time.sleep(.2); t = time.time(); r.s.stop(); w = time.time() - t
    try: b = until(c)
    except OSError as e: return f"the request that was being answered was cut off: {e}"
    if not b.startswith(b"HTTP/1.1 200 "): return f"the request that was being answered got {b[:60]!r}"
    if w > 3: return f"stop() took {w:.1f} s, although only one request was left"
    try: x = quiet.recv(10)
    except ConnectionError: x = b""
    if x: return "an idle connection should be closed"
    try: r.dial(); return "after stop(), nobody should be able to connect"
    except OSError: pass


@check(4, "files, for a client that isn't yours")
def _(d):
    import http.client
    F = folder(d)
    with Running(lambda q: S.handle(q, d + "/www")) as r:
        c = http.client.HTTPConnection("127.0.0.1", r.s.port, timeout=5)
        def do(m, t, body=None, **h): c.request(m, t, body, {k.replace("_", "-"): v for k, v in h.items()}); x = c.getresponse(); return x.status, x.read(), x
        for n in ("a.txt", "b.bin", "long.html", "zero.txt"):
            s, b, x = do("GET", "/" + n)
            if (s, b) != (200, F[n]): return f"GET /{n}: {s}, {len(b)} bytes"
        s, b, x = do("GET", "/long.html", accept_encoding="gzip")
        if gzip.decompress(b) != LONG: return "the compressed page is wrong"
        if [do("HEAD", "/a.txt")[:2], do("PUT", "/n.txt", b"new")[:2], do("PUT", "/n.txt", iter([b"in ", b"pieces"]))[:2], do("GET", "/n.txt")[:2], do("GET", "/n.txt", range="bytes=-6")[:2], do("DELETE", "/n.txt")[:2], do("GET", "/n.txt")[0]] != [(200, b""), (201, b""), (204, b""), (200, b"in pieces"), (206, b"pieces"), (204, b""), 404]: return "PUT, GET, a range and DELETE through Python's http.client went wrong"
        c.close(); curl = shutil.which("curl")
        if curl:
            import subprocess
            q = subprocess.run([curl, "-s", "--compressed", f"http://127.0.0.1:{r.s.port}/long.html", "-w", "%{http_code} %{num_connects}\n", f"http://127.0.0.1:{r.s.port}/box/"], stdout=subprocess.PIPE, timeout=20, env={**os.environ, "no_proxy": "*"}).stdout
            if q != LONG + b"200 1\n" + b"in the box" + b"200 0\n": return f"curl got {q[-80:]!r}. It should need one connection for two pages"


for p in (1, 2, 3, 4):
    r = [ok for q, ok in results if q == p]
    if r: print(f"part {p}: {sum(r)} pass, {len(r) - sum(r)} fail")
bad = [1 for _, ok in results if not ok]
print("All checks pass." if results and not bad else f"{len(bad)} to go. Repeat this run with SEED={SEED}")
sys.stdout.flush()
os._exit(1 if bad else 0) if part in ("4", "all") and sys.platform != "emscripten" else sys.exit(1 if bad else 0)
