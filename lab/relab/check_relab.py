r"""Checker for relab. Put it next to relab.py and run:
  python3 check_relab.py 1            (or 2, 3, 4, or all)
  SEED=123 python3 check_relab.py 3   (repeat a run)
Needs Python 3.8 or later and nothing else. The expected results come from Python's own module re. Read it after you
pass."""
import os, random, re, shutil, sys, tempfile, time
import relab as S

SEED = int(os.environ.get("SEED") or time.time_ns() % 2**31)
R = random.Random(SEED)
part = next((a for a in sys.argv[1:] if a in ("1", "2", "3", "4", "all")), "all")
results = []
print("seed", SEED)


class TooSlow(Exception): pass


class Tape(str):
    """A text that counts how often one of its characters is read, and stops the run after too many times."""
    left = 0
    def __getitem__(self, k):
        self.left -= 1
        if self.left < 0: raise TooSlow("the characters of the text were read far too often")
        return str.__getitem__(self, k)
    def __iter__(self):
        for k in range(len(self)): yield self[k]


def tape(s, times=40): t = Tape(s); t.left = times * (len(s) + 5); return t


def check(p, name):
    def deco(f):
        if part not in ("all", str(p)): return f
        try: r = f(); ok = r is None; why = "" if ok else str(r)
        except RecursionError: ok, why = False, "RecursionError: too many calls inside one another"
        except Exception as e: ok, why = False, f"{type(e).__name__}: {e}"
        results.append((p, ok)); print(f"{'pass' if ok else 'FAIL'}  [{p}] {name}{'  -- ' + why[:600] if why else ''}")
        return f
    return deco


def refused(what, f):
    try: r = f()
    except ValueError: return
    except Exception as e: return f"{what}: expected ValueError, got {type(e).__name__}: {e}"
    return f"{what}: expected ValueError, got {str(r)[:120]}"


def cheat():
    with open(S.__file__, encoding="utf-8") as f: src = re.sub(r'r?""".*?"""|#[^\n]*', "", f.read(), flags=re.S)
    m = re.search(r"^\s*(?:import|from)\b[^\n]*\b(re|sre_\w+|regex|fnmatch|glob|_sre)\b|__import__|importlib", src, re.M)
    if m: return "the lab is to be written without the modules re, fnmatch and glob"


def spans(m):
    if m is None: return None
    return [m.span(k) if m.span(k) != (-1, -1) else None for k in range((m.re.groups or 0) + 1)]


def norm(r): return None if r is None else [None if x is None else tuple(x) for x in r]


# ------------------------------------------------------------------ random patterns, with their trees
one = lambda *r: ("set", False, r)
D, W, SP = (("0", "9"),), (("0", "9"), ("A", "Z"), ("_", "_"), ("a", "z")), ((" ", " "), ("\t", "\r"))


class Maker:
    def __init__(self, refs=False, letters="ab", odd=False): self.n = 0; self.done = []; self.refs = refs; self.letters = letters; self.odd = odd

    def atom(self, depth):
        """(pattern, tree, can it match nothing?)"""
        k = R.random(); c = R.choice(self.letters)
        if k < .5 or depth <= 0 and k < .8: return c, one((c, c)), False
        if k < .58: return ".", ("set", True, (("\n", "\n"),)), False
        if k < .64 or depth <= 0: return R.choice([(r"\d", one(*D), False), (r"\w", one(*W), False), ("[ab]", one(("a", "a"), ("b", "b")), False), ("[^a]", ("set", True, (("a", "a"),)), False), ("[a-c]", one(("a", "c")), False)])
        if self.odd and k < .72:
            t, r = R.choice([(r"\s", one(*SP)), (r"\.", one((".", "."))), (r"\\", one(("\\", "\\"))), (r"[\d_x-]", one(*D, ("_", "_"), ("x", "x"), ("-", "-"))), (r"[-a]", one(("-", "-"), ("a", "a"))), (r"[^\]\w]", ("set", True, (("]", "]"),) + W)), ("[.*+]", one((".", "."), ("*", "*"), ("+", "+"))),
                             ("]", one(("]", "]"))), ("[a^]", one(("a", "a"), ("^", "^"))), ("-", one(("-", "-"))), (r"\(", one(("(", "("))), ("é", one(("é", "é"))), (r"[\\-a]", one(("\\", "a")))]); return t, r, False
        if self.refs and self.done and k < .8: n = R.choice(self.done); return f"\\{n}", ("ref", n), True
        if k < .86 and self.n < 9:
            self.n += 1; n = self.n; p, t, e = self.alt(depth - 1); self.done.append(n); return f"({p})", ("group", n, t), e
        p, t, e = self.alt(depth - 1); return f"(?:{p})", t, e

    def rep(self, depth):
        p, t, e = self.atom(depth); k = R.random()
        if e or k < .55: return p, t, e
        q, lo, hi = R.choice([("*", 0, None), ("+", 1, None), ("?", 0, 1), ("*", 0, None), ("{2}", 2, 2), ("{1,}", 1, None), ("{0,2}", 0, 2), ("{1,3}", 1, 3)]); lazy = R.random() < .3
        return p + q + ("?" if lazy else ""), ("rep", t, lo, hi, not lazy), lo == 0

    def cat(self, depth):
        if R.random() < .04: return "", ("cat", []), True
        xs = [self.rep(depth) for _ in range(R.choice([1, 1, 2, 2, 3, 4] if depth < 3 else [2, 3, 4]))]
        if depth == 3 and R.random() < .15: xs.insert(0, ("^", ("begin",), True))
        if R.random() < (.15 if depth == 3 else .03): xs.append(("$", ("end",), True))
        return "".join(x[0] for x in xs), xs[0][1] if len(xs) == 1 else ("cat", [x[1] for x in xs]), all(x[2] for x in xs)

    def alt(self, depth):
        xs = [self.cat(depth) for _ in range(R.choice([1, 1, 1, 2, 3]))]
        return "|".join(x[0] for x in xs), xs[0][1] if len(xs) == 1 else ("alt", [x[1] for x in xs]), any(x[2] for x in xs)


def text(n=None, letters="aaabbbc1_"): return "".join(R.choice(letters) for _ in range(R.randint(0, 12) if n is None else n))


def tidy(t):
    """The same tree, with lists where lists were promised."""
    if not isinstance(t, (tuple, list)) or not t: return t
    if t[0] in ("cat", "alt") and len(t) == 2: return (t[0], [tidy(x) for x in t[1]])
    if t[0] == "rep" and len(t) == 5: return ("rep", tidy(t[1]), t[2], t[3], bool(t[4]))
    if t[0] == "group" and len(t) == 3: return ("group", t[1], tidy(t[2]))
    if t[0] == "set" and len(t) == 3: return ("set", bool(t[1]), tuple(tuple(r) for r in t[2]))
    return tuple(t)


def same_tree(p, want):
    got = tidy(S.parse(p))
    if got != want: return f"parse({p!r}): expected {want}, got {got}"


a, b, c = (one((x, x)) for x in "abc")


# ------------------------------------------------------------------ part 1
@check(1, "characters, classes and brackets")
def _():
    for p, t in [("a", a), (".", ("set", True, (("\n", "\n"),))), (r"\d", one(*D)), (r"\w", one(*W)), (r"\s", one(*SP)), (r"\.", one((".", "."))), (r"\\", one(("\\", "\\"))), ("[a-f_]", one(("a", "f"), ("_", "_"))), (r"[^\d-]", ("set", True, D + (("-", "-"),))), ("[-a]", one(("-", "-"), ("a", "a"))), (r"[\]^]", one(("]", "]"), ("^", "^"))), ("[$.*|(]", one(*((x, x) for x in "$.*|("))), ("-]", ("cat", [one(("-", "-")), one(("]", "]"))])), (" ", one((" ", " "))), (r"[a\-z]", one(("a", "a"), ("-", "-"), ("z", "z")))]:
        w = same_tree(p, t)
        if w: return w


@check(1, "order: repetition before cat, cat before |")
def _():
    rep = lambda x, lo, hi, g=True: ("rep", x, lo, hi, g)
    for p, t in [("", ("cat", [])), ("ab", ("cat", [a, b])), ("a|b", ("alt", [a, b])), ("ab|c", ("alt", [("cat", [a, b]), c])), ("a||b", ("alt", [a, ("cat", []), b])), ("|", ("alt", [("cat", []), ("cat", [])])), ("ab*", ("cat", [a, rep(b, 0, None)])), ("a+?", rep(a, 1, None, False)), ("a??", rep(a, 0, 1, False)), ("a{3}", rep(a, 3, 3)), ("a{2,}?b", ("cat", [rep(a, 2, None, False), b])),
                 ("a{0,12}", rep(a, 0, 12)), ("^a$", ("cat", [("begin",), a, ("end",)])), ("a{1000}", rep(a, 1000, 1000)), ("a|b|c", ("alt", [a, b, c]))]:
        w = same_tree(p, t)
        if w: return w


@check(1, "groups, their numbers, and references")
def _():
    g = lambda n, x: ("group", n, x)
    for p, t in [("(a)", g(1, a)), ("(?:a)", a), ("a(?:bc)", ("cat", [a, ("cat", [b, c])])), ("()", g(1, ("cat", []))), ("((a)(b))(c)", ("cat", [g(1, ("cat", [g(2, a), g(3, b)])), g(4, c)])), (r"(a)\1", ("cat", [g(1, a), ("ref", 1)])), ("(ab)+", ("rep", g(1, ("cat", [a, b])), 1, None, True)), ("(?:a|b)*", ("rep", ("alt", [a, b]), 0, None, True)), (r"((a)\2)", g(1, ("cat", [g(2, a), ("ref", 2)]))), (r"(a)\12", ("cat", [g(1, a), ("ref", 1), one(("2", "2"))]))]:
        w = same_tree(p, t)
        if w: return w


@check(1, "patterns that make no sense")
def _():
    for p in ["(", ")", "(a", "a)", "(?:a", "*a", "+", "a|*", "(*)", "a**", "a*+", "a+*", "a{2}{3}", "a???", "^*", "$+", "[", "[a", "[]", "[^]", "[^", "[b-a]", r"[\d-z]", r"[a-\w]", r"[\s-z]", "a{3,2}", "a{", "a{,3}", "a{x}", "a{1", "a{1,2", "a}", "{2}", "a{1001}", "a{1,1001}", "\\", "a\\", r"\q", r"[\q]", r"\b", r"\1", r"(a)\2", r"(a\1)", r"(a)|\3", r"\0", "(?a)", "(?"]:
        w = refused(f"parse({p!r})", lambda: S.parse(p))
        if w: return w


@check(1, "2,000 random patterns")
def _():
    for _ in range(2000):
        p, t, e = Maker(refs=True, odd=True).alt(3); w = same_tree(p, t)
        if w: return w


# ------------------------------------------------------------------ parts 2 and 3
def agree(f, p, s, start=0):
    want = spans(re.compile(p, re.A).search(s, start)); got = norm(f(p, s, start) if start else f(p, s))
    if got != want: return f"{f.__name__}({p!r}, {s!r}{', ' + str(start) if start else ''}): expected {want}, got {got}"


def rows(f, list_): return next((w for w in (agree(f, *r) for r in list_) if w), None)


BASIC = [("a", "xa"), ("", "ab"), ("b", "a"), ("ab|cd", "xcdab"), (".", "\na"), (r"\d+", "ab12c"), ("[^a]+", "aabca"), ("^a", "ba"), ("a$", "ab"), ("a$", "aba"), ("^$", ""), ("$^", ""), ("$^", "a"), ("^$", "a"), ("a|$", "b"), (r"\w\s\w", "a\tb"), ("x*", "aax"), ("(?:^a|b)c", "bcac"), ("a{2,3}", "aaaa"), ("a{2}", "a"), ("[a-c]{2,}", "xabcab"), ("a", "a" * 5, 3), ("a", "ab", 1), ("^a", "aa", 1), ("$", "ab", 1), ("", "ab", 2)]
FIRST = [("a|ab", "ab"), ("ab|a", "ab"), ("a*?b", "aab"), ("<.*>", "<a><b>"), ("<.*?>", "<a><b>"), ("a??b", "ab"), ("a{1,3}?", "aaa"), ("(?:a|ab)(?:c|bcd)", "abcd"), ("a+?$", "aaa"), ("(?:ab?)*?c", "ababc"), ("b|a|ab", "xab"), ("(?:a|b)*?b", "aabb"), ("x??", "x")]
GROUPS = [("(a)(b)?", "ac"), ("(a|ab)(c|bcd)(d*)", "xabcd"), ("(a*)(a*)", "aaa"), ("(a*?)(a*)", "aaa"), ("(?:(a)|b)*", "ab"), ("(?:(a)|(b))+", "aba"), ("(a|(b))+", "ba"), ("((a)|b)+c", "abc"), ("()", "a"), ("(a)|b", "b"), ("(?:(a)b|a(c))", "ac"), ("(?:(a)x|(a)y)", "ay"), ("(a+)(a)", "aaa"), ("((a+)b)*c", "abaabc"), ("(a)(b)(c)(d)(e)(f)(g)(h)(i)(j)", "abcdefghij"), ("(a){2}", "aa"), ("(a|b){0,2}?c", "abc")]


def loops(f):
    """Rounds that use no characters. Only yes or no is compared, and where the match lies if there is no doubt."""
    for p, s, want in [("(a*)*b", "aac", False), ("(a*)*b", "aab", True), ("(?:a|b*)*c", "abbac", True), ("(?:a|b*)*c", "abba", False), ("(?:)*a", "ba", True), ("(?:a?)*$", "aaa", True), ("(a*)+$", "ab", True), ("(?:a*?)*?b", "aab", True), ("(?:$)*a", "ab", None), ("(?:a*){3,}b", "ab", True), ("(?:a?){4}b", "b", True), ("((a?)*)*c", "aab", False), ("(?:^)*b", "ab", None), ("(?:a*)*", "", True)]:
        if want is None: continue
        r = f(p, tape(s, 400))
        if (r is not None) != want: return f"{f.__name__}({p!r}, {s!r}): there is {'a' if want else 'no'} match, got {r}"


def rnd(f, n, refs, size=None):
    for _ in range(n):
        while True:
            m = Maker(refs=refs); p = m.alt(3)[0]
            if len(p) < 40: break
        for _ in range(4):
            s = text(size); w = agree(f, p, s, R.choice([0, 0, 0, R.randint(0, len(s))]))
            if w: return w


@check(2, "characters, anchors, and where to start")
def _(): return cheat() or rows(S.search_back, BASIC)


@check(2, "which match is the first?")
def _(): return rows(S.search_back, FIRST)


@check(2, "groups: the last round, and none that a failed attempt left")
def _(): return rows(S.search_back, GROUPS)


@check(2, "references")
def _():
    return rows(S.search_back, [(r"(a+)b\1", "aabaa"), (r"(\w+) and \1", "cat and cat"), (r"(\w+) and \1", "cat and dog"), (r"(a)?\1b", "b"), (r"(a*)\1", "aaaaa"), (r"(a|b)\1", "abb"), (r"((\w)\2)\1", "xaabbaabbbb"), (r"(\d+) (\w+) and \2 \1", "3 red and red 3"), (r"(a*)b\1$", "aaba"), (r"(?:(a)|b)\1", "ba"), (r"()\1a", "a"), (r"(.+)\1", "xabcabc"), (r"(a)(b)\2\1", "abba")])


@check(2, "rounds that use no characters come to an end")
def _(): return loops(S.search_back)


@check(2, "1,500 random patterns on 4 texts each, against Python's re")
def _(): return rnd(S.search_back, 1500, True)


@check(3, "characters, anchors, order and groups again")
def _(): return cheat() or rows(S.search, BASIC + FIRST + GROUPS)


@check(3, "rounds that use no characters, and references refused")
def _(): return loops(S.search) or refused(r"search('(a)\\1', ...)", lambda: S.search(r"(a)\1", "aa"))


@check(3, "1,500 random patterns on 4 texts each, against Python's re")
def _(): return rnd(S.search, 1500, False)


@check(3, "patterns that take a method of trial and error for ever")
def _():
    n = 40
    for p, s, want in [("a?" * n + "a" * n, "a" * n, [(0, n)]), ("(?:a+)+b", "a" * 60, None), ("(?:a|aa)*c", "a" * 60, None), ("(?:a|a)*$", "a" * 60, [(0, 60)]), ("(?:a*)*b", "a" * 60, None), (".*.*.*.*x", "a" * 80, None), ("(?:a?){40}a{40}", "a" * 40, [(0, 40)])]:
        got = norm(S.search(p, tape(s, 30 * n)))
        if got != want: return f"search({p[:40]!r}, {len(s)} times a): expected {want}, got {got}"


@check(3, "a long text in one pass, not one for each beginning")
def _():
    n = 20000
    for p, s, want in [("a*b", "a" * n, None), ("a*b", "a" * n + "b", [(0, n + 1)]), ("(a|b)*c", "ab" * (n // 2), None), ("x(a*)$", "x" + "a" * n, [(0, n + 1), (1, n + 1)]), ("[ab]+?c", "ab" * (n // 2) + "c", [(0, n + 1)]), (".*", "a" * n, [(0, n)])]:
        got = norm(S.search(p, tape(s)))
        if got != want: return f"search({p!r}, a text of {len(s):,}): expected {want}, got {got}"


# ------------------------------------------------------------------ part 4
@check(4, "Dfa: 1,500 random patterns on 4 texts each, with room for 500, 3 or 1 states")
def _():
    w = cheat()
    if w: return w
    for p, s in [r[:2] for r in BASIC + FIRST + GROUPS] + [(Maker().alt(3)[0], None) for _ in range(1500)]:
        lim = R.choice([500, 500, 3, 1]); d = S.Dfa(p, lim)
        for s in ([s, s] if s is not None else [text(), text(), text(), ""]):
            want = re.search(p, s, re.A) is not None; got = d.matches(s)
            if got is not want: return f"Dfa({p!r}, {lim}).matches({s!r}): expected {want}, got {got}"
            if d.states > lim: return f"Dfa({p!r}, {lim}) keeps {d.states} states"


@check(4, "Dfa: steps are looked up, not computed again")
def _():
    for p, unit, most in [("abc", "ab", 12), ("(?:a|b)*c", "ab", 8), (r"\d{3}-", "12a", 30), ("(?:a?){20}a{20}b", "a", 60)]:
        d = S.Dfa(p); s = tape(unit * (30000 // len(unit)), 6)
        if d.matches(s): return f"{p!r} shouldn't match"
        k = d.built
        if not 0 < k <= most: return f"Dfa({p!r}) computed {k} steps for a text that repeats {unit!r}. {most} are more than enough"
        d.matches(unit * 1000)
        if d.built != k: return f"Dfa({p!r}) computed {d.built - k} steps again for a text it knew"


@check(4, "Dfa: many states, and little room for them")
def _():
    p = "(?:a|b)*a" + "(?:a|b)" * 11 + "c"; s = text(6000, "ab"); big, small = S.Dfa(p, 100000), S.Dfa(p, 50)
    for t in (s, s + "c", s + "a" + "b" * 11 + "c", s[:-12] + "b" * 12 + "c"):
        want = re.search("a[ab]{11}c", t) is not None
        if big.matches(t) is not want or small.matches(t) is not want: return f"{p!r} on a text of {len(t):,}: expected {want}, got {big.matches(t)} and, with room for 50 states, {small.matches(t)}"
    if small.states > 50: return f"with a limit of 50, {small.states} states are kept"
    if big.states < 500: return f"this pattern should need more than 500 states on such a text, and yours says {big.states}. Is states counted?"


ON, OFF = "\033[01;31m", "\033[m"


def expect(opts, pat, named):
    """What grep should print. named: a list of (prefix, content)."""
    out, any_ = [], False; rx = re.compile(pat, re.A)
    for pre, body in named:
        n = 0; ls = body.split("\n"); ls = ls[:-1] if ls[-1] == "" else ls
        for l in ls:
            if bool(rx.search(l)) == ("-v" in opts): continue
            n += 1; any_ = True; at, parts = 0, []
            while at <= len(l) and "-v" not in opts:
                m = rx.search(l, at)
                if not m: break
                if m.end() > m.start(): parts.append(m.span()); at = m.end()
                else: at = m.end() + 1
            on, off = (ON, OFF) if "--color=always" in opts else ("", "")
            if "-c" in opts: continue
            if "-o" in opts: out += [f"{pre}{on}{l[x:y]}{off}\n" for x, y in parts]; continue
            z, r = 0, ""
            for x, y in parts: r += l[z:x] + on + l[x:y] + off; z = y
            out.append(pre + r + l[z:] + "\n")
        if "-c" in opts: out.append(f"{pre}{n}\n")
    return 0 if any_ else 1, "".join(out)


def grep(args, want, stdin=""):
    got = tuple(S.grep(args, stdin))
    if got != want: return f"grep {args} with {stdin[:80]!r}: expected {want}, got {got}"


@check(4, "grep: lines from standard input, and the options")
def _():
    s = "I have 10 apples\nno digits\n7 cats, 12 dogs"
    for o, p in [([], r"\d"), (["-o"], r"\d+"), (["-v"], r"\d"), (["-c"], r"\d"), (["-c", "-v"], "x"), (["-o", "-c"], r"\d"), (["--color=always"], "cats|dogs|a"), (["-o", "--color=always"], r"\d"), ([], "z"), (["-o"], "x*"), (["--color=always"], "p*"), (["-v", "-o"], "a"), (["-o"], "^."), (["--color=always"], "^[^ ]"), (["-o"], r"(.)\1"), ([], r"(p)\1l"), (["-c"], "")]:
        w = grep(o + [p], expect(o, p, [("", s)]), s)
        if w: return w
    for t in ("", "\n", "a", "a\n\n", "a\r\nb"):
        w = grep(["-c", ""], expect(["-c"], "", [("", t)]), t) or grep(["^.?.?$"], expect([], "^.?.?$", [("", t)]), t)
        if w: return w


@check(4, "grep: files, folders, and what goes wrong")
def _():
    d = tempfile.mkdtemp(prefix="relab"); old = os.getcwd()
    try:
        os.chdir(d); F = {}
        for n in ["fruit.txt", "b.txt", "box/z.txt", "box/a/deep.txt", "box/a.txt", "box/empty"]:
            os.makedirs(os.path.dirname(n) or ".", exist_ok=True); F[n] = "" if n == "box/empty" else "\n".join(text(R.randint(0, 9)) for _ in range(R.randint(1, 8))) + R.choice(["", "\n"])
            with open(n, "w", encoding="utf-8", newline="") as f: f.write(F[n])
        box = sorted(n for n in F if n.startswith("box/"))
        for o in ([], ["-o"], ["-c"], ["-v"], ["--color=always"]):
            for p in ("a+", "b1|c", "^a"):
                w = grep(o + [p, "b.txt"], expect(o, p, [("", F["b.txt"])])) or grep(o + [p, "fruit.txt", "b.txt"], expect(o, p, [(n + ":", F[n]) for n in ("fruit.txt", "b.txt")])) or grep(["-r"] + o + [p, "box"], expect(o, p, [(n + ":", F[n]) for n in box]))
                if w: return w
        return grep(["(", "b.txt"], (2, "")) or grep(["a", "b.txt", "none.txt"], (2, "")) or grep(["a*+"], (2, ""), "a")
    finally: os.chdir(old); shutil.rmtree(d, ignore_errors=True)


@check(4, "grep: 300 random calls")
def _():
    for _ in range(300):
        o = R.choice([[], ["-o"], ["-v"], ["-c"], ["--color=always"], ["-o", "--color=always"]]); p = Maker(refs=R.random() < .3).alt(3)[0]; s = "\n".join(text() for _ in range(R.randint(0, 5)))
        if p.startswith("-") or len(p) > 40: continue
        w = grep(o + [p], expect(o, p, [("", s)]), s)
        if w: return w


for p in (1, 2, 3, 4):
    r = [ok for q, ok in results if q == p]
    if r: print(f"part {p}: {sum(r)} pass, {len(r) - sum(r)} fail")
bad = [1 for _, ok in results if not ok]
print("All checks pass." if results and not bad else f"{len(bad)} to go. Repeat this run with SEED={SEED}")
sys.exit(1 if bad else 0)
