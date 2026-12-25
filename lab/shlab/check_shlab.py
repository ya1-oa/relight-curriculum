"""Checker for shlab. Put it next to shlab.py and run:
  python3 check_shlab.py 1            (or 2, 3, 4, or all)
  SEED=123 python3 check_shlab.py 3   (repeat a run)
Needs Python 3.8 or later. Parts 3 and 4 also need Linux, macOS, WSL or Termux, and bash: they run the same
script in your shell and in bash, in two directories that begin alike, and compare. Read it after you pass."""
import os, random, re, shutil, signal, subprocess, sys, tempfile, time
import shlab as S

SEED = int(os.environ.get("SEED") or time.time_ns() % 2**31)
R = random.Random(SEED)
part = next((a for a in sys.argv[1:] if a in ("1", "2", "3", "4", "all")), "all")
HERE = os.path.dirname(os.path.abspath(S.__file__))
BASH = shutil.which("bash")
REAL = hasattr(os, "fork") and sys.platform != "emscripten" and BASH
results = []
print("seed", SEED)


def check(p, name):
    def deco(f):
        if part not in ("all", str(p)): return f
        if p > 2 and not REAL: ok, why = False, "this part starts real processes, so it can't run here. Copy both files to Linux, macOS, WSL or Termux, with bash"
        else:
            try: r = f(); ok = r is None or r is True; why = "" if ok else str(r)
            except Exception as e: ok, why = False, f"{type(e).__name__}: {e}"
        results.append((p, ok)); print(f"{'pass' if ok else 'FAIL'}  [{p}] {name}{'  -- ' + why[:700] if why else ''}")
        return f
    return deco


def words(line, var=None):
    out = []
    for t in S.lex(line):
        if isinstance(t, S.Op): out.append(("op", str(t)))
        else: out += list(S.expand(t, (var or {}).get))
    return out


def same(line, want, var=None):
    got = words(line, var)
    if got != want: return f"{line!r}{' with ' + repr(var) if var else ''}: expected {want}, got {got}"


def first(rows): return next((w for w in (same(*r) for r in rows) if w), None)


op = lambda t: ("op", t)


# ------------------------------------------------------------------ part 1
@check(1, "quotes and backslashes: twelve lines by hand")
def _():
    return first([("echo  a\tb ", ["echo", "a", "b"]), ("a'b c'\"d\"", ["ab cd"]), (r"three\ \ blanks a\\b \n", ["three  blanks", "a\\b", "n"]),
                  (r"'a\\n\'", [r"a\\n" + "\\"]), (r'"a\"b\\c\nd"', [r'a"b\c\nd']), (r'"\$x \`"', ["$x `"]), ('"it\'s" \'say "x"\'', ["it's", 'say "x"']),
                  ("'' \"\" a''b", ["", "", "ab"]), ("", []), ("   ", []), (r"\' \"", ["'", '"']), ("é'ü  ß'", ["éü  ß"])])


@check(1, "operators: the longest one wins, and a digit may belong to a redirection")
def _():
    return first([("a|b||c&&d&e;f", ["a", op("|"), "b", op("||"), "c", op("&&"), "d", op("&"), "e", op(";"), "f"]), ("a>b>>c<d", ["a", op(">"), "b", op(">>"), "c", op("<"), "d"]),
                  ("a 2>b 1>>c 0<d", ["a", op("2>"), "b", op("1>>"), "c", op("0<"), "d"]), ("a 2>&1 >&2", ["a", op("2>&"), "1", op(">&"), "2"]),
                  ("a2>b", ["a2", op(">"), "b"]), ("a 2 >b", ["a", "2", op(">"), "b"]), ("a 12>b", ["a", "12", op(">"), "b"]), ("'a|b' c\\;d \">\"", ["a|b", "c;d", ">"]), ("'2'>f", ["2", op(">"), "f"])])


@check(1, "comments, and quotes that aren't closed")
def _():
    w = first([("a # b 'c", ["a"]), ("a#b", ["a#b"]), ("a '#' \\# b", ["a", "#", "#", "b"]), ("a;#b", ["a", op(";")]), ("#", [])])
    if w: return w
    for t in ("'a", 'a "b', '"a\\"', "a '", "\"it's"):
        try: S.lex(t)
        except ValueError: continue
        return f"{t!r} should raise ValueError"


NAMES = {"x": "a  b", "y": "", "long_1": "q", "sp": " ", "l": " p", "r": "p ", "nl": "1\n2\t3", "qu": "'z\" |;$x\\", "_u": "u"}


def line(vars):
    """A random line and what it means, built together. A field is a list of (character, does it split?)."""
    out, text, gap = [], "", True
    for _ in range(R.randint(1, 6)):
        if R.random() < .25:
            o = R.choice(["|", "||", "&&", "&", ";", ">", ">>", "<", ">&"]); d = R.choice(["", "", "2", "0"]) if o[0] in "<>" else ""
            text += " " + d + o + " " * R.randint(0 if o[-1] not in "&|<>" else 1, 2); out.append(op(d + o)); continue
        cells, src = [], ""
        for _ in range(R.randint(1, 4)):
            k = R.choice(["raw", "raw", "sq", "dq", "bs"] + (["var", "var", "dvar"] if vars else []))
            if k == "raw": t = "".join(R.choice("abc12.-/=") for _ in range(R.randint(1, 3))); src += t; cells += [(c, 0) for c in t]
            elif k == "sq": t = "".join(R.choice("ab $\\\"|>#;x") for _ in range(R.randint(0, 4))); src += "'" + t + "'"; cells += [("", 0)] + [(c, 0) for c in t]
            elif k == "bs": t = R.choice(" '\"\\|;$#a&"); src += "\\" + t; cells.append((t, 0))
            else:
                if k == "dq":
                    src += '"'; cells.append(("", 0))
                    for _ in range(R.randint(0, 4)):
                        t = R.choice(["a", " ", "'", "|", "\\\"", "\\\\", "\\$", "\\n", "#", "$ "]); src += t; cells += [(c, 0) for c in (t[1] if t in ('\\"', "\\\\", "\\$") else t)]
                    src += '"'
                else:
                    n = R.choice(list(NAMES) + ["none"]); src += ('"${' + n + '}"') if k == "dvar" else "${" + n + "}"
                    if k == "dvar": cells.append(("", 0))
                    cells += [(c, k == "var" and c in " \t\n") for c in NAMES.get(n, "")]
        fields, cur = [], None
        for c, cut in cells:
            if cut:
                if cur is not None: fields.append(cur)
                cur = None
            else: cur = (cur or "") + c
        out += fields + ([cur] if cur is not None else []); text += " " * R.randint(1, 2) + src + " "
    return text, out


@check(1, "3,000 random lines")
def _():
    for _ in range(3000):
        w = same(*line(False))
        if w: return w


# ------------------------------------------------------------------ part 2
V = {"x": "a  b", "e": "", "n": "5", "?": "7", "l": " p", "r": "p ", "op": "| > '\""}


@check(2, "names: with and without braces, $? and a $ that means nothing")
def _():
    return first([("$n ${n}5 $n.5 $nn", ["5", "55", "5.5"], V), ("$? a$?b ${?}", ["7", "a7b", "7"], V), ("$ a$ $% \"$\" \"a$ b\"", ["$", "a$", "$%", "$", "a$ b"], {}),
                  ("$n$n", ["55"], V), ("$none", [], V), ("a${none}b", ["ab"], V)])


@check(2, "quotes: which ones let a variable through")
def _():
    return first([("'$n' \"$n\" \\$n \"\\$n\"", ["$n", "5", "$n", "$n"], V), ("\"[$x]\" '[$x]'", ["[a  b]", "[$x]"], V), ("\"it's $n\"", ["it's 5"], V), ("\"$n\"'$n'$n", ["5$n5"], V)])


@check(2, "splitting: only outside quotes, and only what came from a variable")
def _():
    return first([("$x", ["a", "b"], V), ("\"$x\"", ["a  b"], V), ("1$x'2 3'", ["1a", "b2 3"], V), ("a$l b", ["a", "p", "b"], V), ("$r$l", ["p", "p"], V), ("\"$r\"$l", ["p ", "p"], V)])


@check(2, "nothing, or an empty text?")
def _():
    return first([("$e", [], V), ("\"$e\"", [""], V), ("$e\"\"", [""], V), ("a $e b", ["a", "b"], V), ("$r\"\"", ["p", ""], V), ("''$l", ["", "p"], V), ("'' \"$none\"", ["", ""], V)])


@check(2, "what comes out isn't read again")
def _(): return first([("$op", ["|", ">", "'\""], V), ("\"$op\"", ["| > '\""], V), ("$a", ["$b"], {"a": "$b", "b": "no"}), ("$a", ["a\\", "b"], {"a": "a\\ b"})])


@check(2, "3,000 random lines")
def _():
    for _ in range(3000):
        t, w = line(True); w = same(t, w, NAMES)
        if w: return w


# ------------------------------------------------------------------ parts 3 and 4: against bash
def setup(d):
    sh = shutil.which("sh"); os.makedirs(d + "/bin"); os.makedirs(d + "/bin2"); os.makedirs(d + "/w/sub")
    def prog(p, body, mode=0o755):
        with open(d + p, "w") as f: f.write(f"#!{sh}\n{body}\n")
        os.chmod(d + p, mode)
    prog("/bin/args", "for a do printf '<%s>' \"$a\"; done; echo"); prog("/bin/err", "echo out; echo oops >&2; exit ${1:-3}")
    prog("/bin/env1", "echo \"A=$A B=$B\""); prog("/bin/my prog", "echo mine \"$1\""); prog("/bin/plain", "echo no", 0o644); prog("/bin/pick", "echo wrong", 0o644); prog("/bin2/pick", "echo right"); prog("/bin2/args", "echo wrong")
    for p in ("/w/in", "/w/sub/in"):
        with open(d + p, "w") as f: f.write("one\ntwo\nthree\n")


def go(cmd, d, limit):
    env = {k: v for k, v in os.environ.items() if k not in ("A", "B", "x", "BASH_ENV", "ENV")}; env.update(PATH=f"{d}/bin:{d}/bin2:" + env.get("PATH", ""), HOME=d + "/w/sub", LC_ALL="C", PYTHONPATH=HERE)
    with open(d + "/out", "wb") as fo, open(d + "/err", "wb") as fe:
        p = subprocess.Popen(cmd, cwd=d + "/w", env=env, stdin=subprocess.DEVNULL, stdout=fo, stderr=fe, start_new_session=True); t = time.time()
        try: p.wait(limit); late = False
        except subprocess.TimeoutExpired: late = True
        t = time.time() - t
        try: os.killpg(p.pid, signal.SIGKILL)
        except OSError: pass
        p.wait()
    if late: return None
    with open(d + "/out", "rb") as fo, open(d + "/err", "rb") as fe: o, e = fo.read(), fe.read()
    files = {}
    for r, _, fs in os.walk(d + "/w"):
        for f in fs:
            with open(os.path.join(r, f), "rb") as h: files[os.path.relpath(os.path.join(r, f), d + "/w")] = h.read()
    for f in files:
        if os.path.basename(f) == "msg": files[f] = b"(some message)" if files[f].strip() else b""
    return o.replace(d.encode(), b"DIR"), p.returncode if p.returncode >= 0 else 128 - p.returncode, files, e, t


def both(script, limit=10):
    """None if your shell and bash agree on the output, the final status and every file."""
    base = os.path.realpath(tempfile.mkdtemp(prefix="shlab"))
    try:
        r = []
        for cmd in ([sys.executable, os.path.join(HERE, "shlab.py"), "-c", script], [BASH, "-c", script]): setup(base + "/s"); r.append(go(cmd, base + "/s", limit)); shutil.rmtree(base + "/s")
        a, b = r; s = f"the script\n    " + script.replace("\n", "\n    ") + "\n  "
        if a is None: return s + f"was still running after {limit} seconds"
        for i, n in enumerate(("standard output", "final status")):
            if a[i] != b[i]: return s + f"{n}: bash has {b[i]!r}, yours {a[i]!r}" + (f"\n  your error output: {a[3][-250:].decode(errors='replace')}" if a[3] else "")
        for f in sorted(set(a[2]) | set(b[2])):
            if a[2].get(f) != b[2].get(f): return s + f"the file {f}: bash has {b[2].get(f)!r}, yours {a[2].get(f)!r}"
    finally: shutil.rmtree(base, ignore_errors=True)


def alone(script, limit=10):
    d = os.path.realpath(tempfile.mkdtemp(prefix="shlab"))
    try: setup(d); return go([sys.executable, os.path.join(HERE, "shlab.py"), "-c", script], d, limit)
    finally: shutil.rmtree(d, ignore_errors=True)


def scripts(*ss): return next((w for w in map(both, ss) if w), None)


@check(3, "programs: found in PATH, given their arguments, and their status")
def _():
    with open(S.__file__, encoding="utf-8") as f: src = f.read()
    m = re.search(r"\b(subprocess|shlex|os\.system|os\.popen|os\.spawn\w*|posix_spawn\w*|pty)\b(?=[^\n\"]*(\n|$))", re.sub(r'""".*?"""|#[^\n]*', "", src, flags=re.S))
    if m: return f"the lab is to be written without {m[1]}"
    return scripts("args a 'b c' \"\" d; args", "err; echo $?; err 0; echo $?", "'my prog' x; ../bin/args y; pick", "echo $?; false; echo $? $?\nfalse", "", "   # nothing")


@check(3, "statuses 126, 127 and 128 + signal")
def _(): return scripts("nosuch 2>msg; echo $?", "../bin/plain 2>msg; echo $?; plain 2>msg; echo $?", "./nosuch 2>msg; echo $?", "sh -c 'kill -9 $$' 2>msg; echo $?", "sh -c 'kill -15 $$'", "nosuch 2>msg", "\"\" 2>msg; echo $?")


@check(3, "variables: the shell's own, the environment, and one command's")
def _():
    return scripts("x='a  b'; args $x \"$x\"; y=$x; args \"$y\"", "A=1; env1; export A; env1; A=2; env1", "A=1 B='2 3' env1; env1; echo \"[$A]\"", "export A=7 B; B=8; env1", "A=1 B=$A env1; echo \"$A\"", "x=1; x=2 args $x; echo $x", "echo $HOME; A=$HOME/k env1", "x==a=b; echo $x; args a=b 1a=2", "false; x=$?; echo $? $x", "x='echo hi'; $x; $none echo there; $none; echo $?", "\"A=1\" 2>msg; echo $?")


@check(3, "redirections: order, digits, appending, and a file without a command")
def _():
    return scripts("err >f; cat f", "err 2>f; cat f", "err >f 2>&1; cat f", "err 2>&1 >f 2>msg", "args a >f b; >f args c d; cat <f", "cat <in >f; cat <in >>f; echo x 1>>f", "echo a >f; > f; echo b >g >h", "err 3>&1 1>&2 2>&3 3>f 2>g", "x=f; echo a >$x; echo b >\"$x g\"; echo c >'$x'", "cat < in > f < f", "echo a >f; echo b >>f; cat 0<f")


@check(3, "redirections that fail: the command doesn't run")
def _(): return scripts("args x <nosuch 2>msg; echo $?", "args x >nodir/f; echo $?", "args x <nosuch >f; echo $?", "args x >f <nosuch; echo $?", "x='a b'; args y >$x; echo $?", "args x >&9; echo $?; echo on", "cd sub <nosuch; echo $?; pwd")


@check(3, "built-in commands, and the shell's own files afterwards")
def _():
    return scripts("cd sub; pwd; cd ..; pwd; cd; pwd", "cd nosuch 2>msg; echo $?; pwd", "cd sub >f; echo here; pwd; cd nosuch 2>msg; nosuch2 2>msg", "export A=1 >f; echo out; err 2>g", "exit 3; echo no", "false; exit", "exit 300", "x=5 >f; echo $x", "cd sub; echo a >f; cat ../in")


@check(3, "a line that makes no sense: status 2, and none of it runs")
def _(): return scripts("echo a >", "echo a; ; echo b", "echo a\necho 'b", "; echo a", "echo > > f")


def redirs(files="fgh"):
    r = []
    for _ in range(R.choice([0, 0, 1, 1, 2, 3])): r.append(R.choice([">", ">", ">>", "2>", "2>>", "1>"]) + R.choice(["", " "]) + R.choice(files) if R.random() < .75 else R.choice(["2>&1", "1>&2", ">&2"]))
    return r


def command():
    k = R.random()
    if k < .3: w = ["err"] + R.choice([[], ["0"], ["5"]])
    elif k < .6: w = ["args"] + [R.choice(["a", "'b  c'", "$x", '"$x"', "$y", '"$y$x"', "\\$x", "$?", "''", "$x\"$y\"z", "2"]) for _ in range(R.randint(0, 3))]
    elif k < .75: w = ["cat", R.choice(["in", "in in", "<in", "0<in"])]
    elif k < .85: w = [R.choice(["true", "false", "env1", "A=$x env1", "B=1 A=2 env1"])]
    else: return R.choice(["x='p  q'", "x=", "x=\"$x$y\"", "y=' 1 '", "y=$x", "export A=$?", "A=9", "cd sub", "cd $HOME/..", "echo $?", "nosuch 2>msg", "pwd"])
    for r in redirs(): w.insert(R.randint(1, len(w)), r)
    return " ".join(w)


@check(3, "50 random scripts, against bash")
def _():
    for _ in range(50):
        w = both("\n".join("; ".join(command() for _ in range(R.randint(1, 3))) for _ in range(R.randint(1, 5))))
        if w: return w


@check(4, "pipelines: data, statuses, redirections and built-in commands")
def _():
    return scripts("cat in | sort | tr a-z A-Z", "false | true; echo $?; true | err 4; echo $?", "err | cat; err 2>&1 | cat; err >f | cat", "cd sub | cat; pwd; x=1 | true; echo \"[$x]\"; exit 3 | cat; echo $?", "cat in | exit 5; echo $?", "echo a | cat <in", "nosuch 2>msg | cat; echo $?; true | nosuch 2>msg; echo $?", "A=1 env1 | cat")


@check(4, "all at once: long output, and a first program that never ends by itself")
def _():
    w = scripts("seq 1 60000 | tail -n 1", "seq 1 60000 | cat | cat | cat | wc -l", "yes | head -n 2", "yes | cat | head -n 1; echo $?", "cat in | true; echo a | cat")
    if w: return w
    r = alone("yes | head -n 1")
    if r is None or r[3].strip(): return f"yes | head -n 1 should be quiet. Its error output: {r and r[3][:200]!r}. What does Python do with SIGPIPE, and what does a new program inherit?"
    r = alone("sleep 0.6 | sleep 0.6 | sleep 0.6")
    if r is None or r[4] > 1.5: return "three commands that sleep 0.6 s together took over 1.5 s, so they ran one after the other"


@check(4, "&& || and !")
def _():
    return scripts("true && echo a || echo b; false && echo c || echo d; false || false && echo e; echo $?", "! true; echo $?; ! false; echo $?; ! err 4 | false; echo $?", "true || echo a && echo b", "false && false || ! true || echo z", "cd sub && pwd; cd nosuch 2>msg || pwd", "x=1 && echo $x", "echo a &&", "| cat", "echo a | ; echo b", "echo a || | echo", "args ! '!' ", "'!' true 2>msg; echo $?")


@check(4, "background: the shell goes on, and wait waits")
def _():
    w = scripts("sh -c 'sleep 0.3; echo second >>f' & echo first >>f; wait; cat f", "false & echo $?; wait; echo $?", "false; true & echo $?", "cd sub & wait; pwd; x=1 & wait; echo \"[$x]\"", "sleep 0.2 && echo late >f & wait; cat f", "exit 4 & wait; echo $?")
    if w: return w
    r = alone("sleep 5 & sleep 5 & echo on")
    if r is None or r[4] > 3 or r[0] != b"on\n": return f"after & the shell should go on at once: {r and (r[0], round(r[4], 1))}"


@check(4, "a foreground command is waited for, whichever child ends first")
def _(): return scripts("sleep 0.1 & sh -c 'sleep 0.4; exit 6'; echo $?; echo done", "sh -c 'sleep 0.1; exit 9' & sleep 0.3 | sh -c 'sleep 0.3; exit 2'; echo $?")


@check(4, "jobs: numbers, marks, states, and forgetting")
def _():
    row = lambda n, m, s, t: f"[{n}]{m}  {s:<24}{t}\n"
    for script, want in [("sleep 5 &\njobs", row(1, "+", "Running", "sleep 5 &")),
                         ("sleep 5 & sleep 6 &   true  'a  b' &\nsleep 0.3; jobs; echo -; jobs", row(1, " ", "Running", "sleep 5 &") + row(2, "-", "Running", "sleep 6 &") + row(3, "+", "Done", "true  'a  b'") + "-\n" + row(1, "-", "Running", "sleep 5 &") + row(2, "+", "Running", "sleep 6 &")),
                         ("true & sleep 5 &\nsleep 0.3; jobs; true & sleep 0.3; jobs", row(1, "-", "Done", "true") + row(2, "+", "Running", "sleep 5 &") + row(2, "-", "Running", "sleep 5 &") + row(3, "+", "Done", "true")),
                         ("sh -c 'exit 3' &\nsleep 0.3; jobs; sleep 5 | cat && true & jobs", row(1, "+", "Exit 3", "sh -c 'exit 3'") + row(1, "+", "Running", "sleep 5 | cat && true &")),
                         ("true & wait; jobs; echo end", "end\n"), ("jobs", "")]:
        r = alone(script)
        if r is None or r[0].decode() != want: return f"the script\n    {script}\n  expected\n{want}  got\n{r and r[0].decode()}" + (f"  error output: {r[3][-200:]!r}" if r and r[3] else "")


@check(4, "50 random scripts, against bash")
def _():
    def pipe():
        c = [command() for _ in range(R.choice([1, 1, 2, 3]))]
        return ("! " if R.random() < .15 else "") + " | ".join([c[0]] + [R.choice(["cat", "sort", "tr a-z A-Z", "wc -l", x if ">" not in x else "cat"]) for x in c[1:]])
    for _ in range(50):
        t = "\n".join(R.choice(["; ", " && ", " || "]).join(pipe() for _ in range(R.randint(1, 3))) for _ in range(R.randint(1, 4)))
        w = both(t + "\necho $?")
        if w: return w


for p in (1, 2, 3, 4):
    r = [ok for q, ok in results if q == p]
    if r: print(f"part {p}: {sum(r)} pass, {len(r) - sum(r)} fail")
bad = [1 for _, ok in results if not ok]
print("All checks pass." if results and not bad else f"{len(bad)} to go. Repeat this run with SEED={SEED}")
sys.exit(1 if bad else 0)
