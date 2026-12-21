# Checker for seclab. Put it next to seclab.py and run:
#   python3 check_seclab.py 1          (or 2, 3, 4, or all)
#   python3 check_seclab.py all --seed 12345   (repeat a run exactly)
# Needs Python 3.8 or later. Read it after you pass, not before. Every answer is compared with an independent
# model of the rule, and the attacks come from 6.858's lectures and lab 3. The gate is ten passing runs in a row
# with new seeds.
import hashlib, hmac, html.parser, importlib.util, itertools, os, random, signal, sqlite3, sys, time

path = os.environ.get('SL_PATH', 'seclab.py')
spec = importlib.util.spec_from_file_location('seclab', os.path.abspath(path)); X = importlib.util.module_from_spec(spec); spec.loader.exec_module(X)
args = sys.argv[1:]; part = next((a for a in args if a in ('1', '2', '3', '4', 'all')), 'all')
SEED = int(args[args.index('--seed') + 1]) if '--seed' in args else int(time.time() * 1000) % 2147483647
print(f'seed {SEED}')
R = random.Random(SEED)
results = []
class Slow(Exception): pass
def _alarm(*_): raise Slow('took more than 30 seconds: check the running time')
def check(p, name, fn):
    ok, why = False, ''
    if hasattr(signal, 'SIGALRM'): signal.signal(signal.SIGALRM, _alarm); signal.alarm(30)
    try:
        r = fn(); ok = r is True; why = r if isinstance(r, str) else ''
    except Exception as e:
        why = f'{type(e).__name__}: {e}'
    finally:
        if hasattr(signal, 'SIGALRM'): signal.alarm(0)
    results.append((p, ok)); print(f"{'pass' if ok else 'FAIL'}  [{p}] {name}" + (f'  -- {why[:220]}' if not ok and why else ''))
def want(p): return part in ('all', str(p))
def rstr(alpha, lo, hi): return ''.join(R.choice(alpha) for _ in range(R.randint(lo, hi)))
NASTY = 'ab<>&"\'=/ ;:\n#%éß€😀'

# ---------------------------------------------------------------- part 1
if want(1):
    MIN = X.MIN_ITERATIONS
    def t_hash():
        if MIN < 50_000: return 'leave MIN_ITERATIONS at 50,000 or more'
        pws = [rstr(NASTY, 0, 12) for _ in range(3)] + ['correct horse', 'pässwörd😀']
        salts = set()
        for pw in pws:
            rec = X.hash_password(pw)
            parts = rec.split('$')
            if len(parts) != 4 or parts[0] != 'pbkdf2_sha256': return f'record {rec[:60]!r} is not pbkdf2_sha256$iterations$salt$hash'
            if int(parts[1]) != MIN: return 'with no iterations argument, use MIN_ITERATIONS'
            salt = bytes.fromhex(parts[2]); dk = bytes.fromhex(parts[3])
            if len(salt) != 16 or len(dk) != 32: return 'the salt is 16 bytes and the derived key 32 bytes'
            if hashlib.pbkdf2_hmac('sha256', pw.encode('utf-8'), salt, MIN, 32) != dk: return f'the hash in the record is not PBKDF2-HMAC-SHA256 of {pw!r} with that salt'
            if salt in salts: return 'two records share a salt: draw a fresh one from os.urandom each time'
            salts.add(salt)
        rec2 = X.hash_password('x', iterations=MIN + 1000)
        p2 = rec2.split('$')
        if p2[1] != str(MIN + 1000) or hashlib.pbkdf2_hmac('sha256', b'x', bytes.fromhex(p2[2]), MIN + 1000, 32).hex() != p2[3]: return 'honour the iterations argument, in the hash and in the record'
        long_pw = rstr('abcdefgh', 100, 140)
        p3 = X.hash_password(long_pw).split('$')
        if hashlib.pbkdf2_hmac('sha256', long_pw.encode(), bytes.fromhex(p3[2]), MIN, 32).hex() != p3[3]: return 'hash the whole password, however long'
        return True
    check(1, 'hash_password: salted PBKDF2 records', t_hash)

    def mk(pw, iters, salt=None):
        salt = salt or bytes(R.randrange(256) for _ in range(16))
        return f'pbkdf2_sha256${iters}${salt.hex()}${hashlib.pbkdf2_hmac("sha256", pw.encode(), salt, iters, 32).hex()}'
    def t_verify():
        pw = rstr('abcdef01', 4, 10)
        rec = X.hash_password(pw)
        if X.verify_password(pw, rec) is not True: return 'verify_password must accept the right password'
        for wrong in (pw + 'x', pw[:-1], pw.upper() + 'Q', '', ' ' + pw):
            if X.verify_password(wrong, rec) is not False: return f'verify_password accepted the wrong password {wrong!r}'
        if X.verify_password('hunter2', mk('hunter2', MIN + 7)) is not True: return 'read the iteration count from the record'
        cheap = mk('hunter2', 1000)
        if X.verify_password('hunter2', cheap) is not False: return 'a record with 1,000 iterations must be refused: an attacker who can write a record could plant a cheap one'
        good = mk('hunter2', MIN)
        p = good.split('$')
        bad = ['', 'garbage', 'md5$' + '$'.join(p[1:]), 'pbkdf2_sha256$abc$' + p[2] + '$' + p[3], '$'.join(p[:3]),
               good + '$extra', 'pbkdf2_sha256$' + p[1] + '$zz$' + p[3], 'pbkdf2_sha256$' + p[1] + '$' + p[2] + '$' + p[3][:-2],
               'pbkdf2_sha256$-50000$' + p[2] + '$' + p[3]]
        flipped = 'pbkdf2_sha256$' + p[1] + '$' + p[2] + '$' + p[3][:-1] + ('0' if p[3][-1] != '0' else '1')
        if X.verify_password('hunter2', flipped) is not False: return 'verify_password accepted a record whose stored hash differs in its last byte: compare all of it'
        for b in bad:
            try:
                if X.verify_password('hunter2', b) is not False: return f'verify_password must return False for the malformed record {b[:50]!r}'
            except Exception as e: return f'verify_password raised {type(e).__name__} on the malformed record {b[:50]!r}; return False instead'
        return True
    check(1, 'verify_password: right, wrong, malformed and cheap records', t_verify)

    def t_throttle():
        for trial in range(200):
            limit, window = R.randint(1, 6), R.choice([5, 30, 300])
            t = X.Throttle(limit, window); fails = {}; now = 0
            for step in range(R.randint(10, 80)):
                now += R.choice([0, 0, 1, 2, window // 3, window, window - 1])
                u = R.choice('abc'); op = R.random()
                if op < 0.5:
                    want_ = len([x for x in fails.get(u, []) if now - x < window]) < limit
                    got = t.allow(u, now)
                    if got is not want_:
                        return f'limit {limit}, window {window}: allow({u!r}, {now}) gave {got}; failures at {fails.get(u, [])}'
                elif op < 0.9: t.failure(u, now); fails.setdefault(u, []).append(now)
                else: t.success(u); fails.pop(u, None)
        return True
    check(1, 'Throttle: guesses per account in a sliding window', t_throttle)

# ---------------------------------------------------------------- part 2
if want(2):
    def t_token():
        for _ in range(60):
            key = os.urandom(R.choice([16, 32])); fields = {rstr('abuid', 1, 4): rstr(NASTY, 0, 8) for _ in range(R.randint(0, 4))}
            exp = R.randint(1000, 10**9); tag = X.sign_token(key, fields, exp)
            if not isinstance(tag, str): return 'sign_token returns the tag as a hex string'
            if hmac.new(key, X.encode_fields(dict(fields, exp=str(exp))), hashlib.sha256).hexdigest() != tag:
                return 'the tag must be HMAC-SHA256(key, encode_fields(fields plus exp)) in hex'
            if X.verify_token(key, fields, exp, tag, exp - 1) is not True: return 'a fresh token must verify'
            if X.verify_token(key, fields, exp, tag, exp) is not False: return 'a token is expired at now == expires'
            if X.verify_token(key, fields, exp + 1, tag, exp - 1) is not False: return 'changing expires must break the tag'
            if X.verify_token(os.urandom(16), fields, exp, tag, 0) is not False: return 'another key must not verify'
            f2 = dict(fields); f2[rstr('xyz', 1, 3)] = 'admin'
            if X.verify_token(key, f2, exp, tag, 0) is not False: return 'adding a field must break the tag'
            if fields:
                k = R.choice(list(fields)); f3 = dict(fields); f3[k] = fields[k] + 'x'
                if X.verify_token(key, f3, exp, tag, 0) is not False: return 'changing a field must break the tag'
            flip = tag[:-1] + ('0' if tag[-1] != '0' else '1')
            if X.verify_token(key, fields, exp, flip, 0) is not False: return 'a changed tag must not verify'
            for junk in (None, 12, '', tag.upper() if tag != tag.upper() else 'zz'):
                if X.verify_token(key, fields, exp, junk, 0) is not False: return f'verify_token must return False for the tag {junk!r}'
        try: X.sign_token(b'k', {'exp': '1'}, 5); return "sign_token must refuse a field named 'exp'"
        except ValueError: pass
        if X.verify_token(b'k', {'exp': '1'}, 5, 'ab', 0) is not False: return "verify_token must return False for a field named 'exp'"
        return True
    check(2, 'sign_token and verify_token: HMAC tags with an expiry', t_token)

    def t_encode():
        pairs = [({'a': 'x&b=y'}, {'a': 'x', 'b': 'y'}), ({'a': 'x\nb\ny'}, {'a': 'x', 'b': 'y'}), ({'ab': 'c'}, {'a': 'bc'}),
                 ({'a': 'b=c'}, {'a=b': 'c'}), ({'a': 'x|b|y'}, {'a': 'x', 'b': 'y'}), ({'a': ''}, {}), ({'a': 'b', 'c': ''}, {'a': 'bc'}),
                 ({'a': 'x:b:y'}, {'a': 'x', 'b': 'y'}), ({'a': 'x,b,y'}, {'a': 'x', 'b': 'y'}), ({'a': 'x;b=y'}, {'a': 'x', 'b': 'y'}),
                 ({'a': '', 'b': 'c'}, {'a=\x00\x00\x00\x00b': 'c'}), ({'a': '\x00\x00\x00\x01b'}, {'a': '', '\x01b': ''})]
        for d1, d2 in pairs:
            if X.encode_fields(d1) == X.encode_fields(d2): return f'{d1} and {d2} encode to the same bytes, so a tag for one is a tag for the other'
        seen = {}
        for _ in range(4000):
            d = {rstr('ab=&|\n:', 0, 3): rstr('ab=&|\n:', 0, 3) for _ in range(R.randint(0, 3))}
            b = X.encode_fields(d)
            if not isinstance(b, bytes): return 'encode_fields returns bytes'
            key = tuple(sorted(d.items()))
            if b in seen and seen[b] != key: return f'{dict(seen[b])} and {d} encode to the same bytes'
            seen[b] = key
            items = list(d.items()); R.shuffle(items)
            if X.encode_fields(dict(items)) != b: return 'the same dict built in another order must give the same bytes'
        return True
    check(2, 'encode_fields: no two dicts share an encoding', t_encode)

    def t_replay():
        for _ in range(150):
            skew = R.choice([10, 60, 300]); g = X.ReplayGuard(skew); held = {}; now = 10**6; used = []
            for step in range(R.randint(20, 200)):
                now += R.choice([0, 1, 3, skew // 2, skew])
                if used and R.random() < 0.4: n, ts = R.choice(used)
                else:
                    n = f'n{R.randrange(10**9)}'; ts = now + R.randint(-skew - 3, skew + 3); used.append((n, ts))
                held = {k: t for k, t in held.items() if now - t <= skew}
                exp_ = abs(now - ts) <= skew and n not in held
                got = g.accept(n, ts, now)
                if got is not exp_:
                    why = 'replayed nonce' if n in held else ('timestamp outside the skew' if abs(now - ts) > skew else 'fresh nonce')
                    return f'skew {skew}: accept({n!r}, ts={ts}, now={now}) gave {got} for a {why}'
                if exp_: held[n] = ts
                if g.size() > len(held): return f'size() is {g.size()} but only {len(held)} accepted nonces are still within the skew: forget the rest'
        return True
    check(2, 'ReplayGuard: each authenticator once, with bounded memory', t_replay)

# ---------------------------------------------------------------- part 3
if want(3):
    def t_amount():
        for _ in range(300):
            n = R.choice([R.randint(1, 9), R.randint(10, 10**6), R.randint(1, 10**9), 10**9])
            if X.parse_amount(str(n)) != n: return f'parse_amount({str(n)!r}) must be {n}'
        sys.modules.pop('seclab_pwned', None)
        bad = ['', '0', '00', '007', '-5', '+5', ' 5', '5 ', '5\n', '1e3', '1_000', '1,000', '1.0', '0x10', '2**10', '1000000001',
               '99999999999', '５', '٣', '²', "__import__('sys').modules.__setitem__('seclab_pwned', 1) or 1", 'True', None, 5, b'5']
        for b in bad:
            try: X.parse_amount(b); return f'parse_amount({b!r}) must raise ValueError'
            except ValueError: pass
            except Exception as e: return f'parse_amount({b!r}) raised {type(e).__name__}; raise ValueError'
        if 'seclab_pwned' in sys.modules: return 'parse_amount ran code from the form field (lab 3: zoobar called eval on it)'
        return True
    check(3, 'parse_amount: digits only, no eval', t_amount)

    def t_transfer():
        names = ['a', 'b', 'c']
        amounts = [-2, -1, 0, 1, 2, 3, 4, True, False, 1.0, 2.5, '1', None]
        for bal in itertools.product(range(4), repeat=3):
            for s in names + ['z']:
                for r in names + ['z']:
                    for amt in amounts:
                        db = dict(zip(names, bal)); before = dict(db)
                        ok = (type(amt) is int and amt >= 1 and s in db and r in db and s != r and db[s] >= amt)
                        try:
                            X.transfer(db, s, r, amt); raised = False
                        except ValueError: raised = True
                        except Exception as e: return f'transfer({before}, {s!r}, {r!r}, {amt!r}) raised {type(e).__name__}; raise ValueError'
                        if raised:
                            if db != before: return f'transfer({before}, {s!r}, {r!r}, {amt!r}) raised but changed the balances to {db}'
                            if ok: return f'transfer({before}, {s!r}, {r!r}, {amt!r}) should succeed'
                        else:
                            if not ok: return f'transfer({before}, {s!r}, {r!r}, {amt!r}) must raise ValueError; it gave {db}'
                            exp_ = dict(before); exp_[s] -= amt; exp_[r] += amt
                            if db != exp_: return f'transfer({before}, {s!r}, {r!r}, {amt!r}) gave {db}, expected {exp_}'
        return True
    check(3, 'transfer: every rule, every case on three small accounts', t_transfer)

    def t_fetch():
        people = ['ana', 'bo', 'cy', 'di', 'ed']
        for _ in range(200):
            docs = {}
            for i in range(R.randint(0, 8)):
                docs[R.randrange(20)] = {'owner': R.choice(people), 'shared': set(R.sample(people, R.randint(0, 2))),
                                         'public': R.random() < 0.2, 'body': f'body{i}'}
            for p in people:
                for did in range(20):
                    d = docs.get(did)
                    can = d is not None and (d['public'] or p == d['owner'] or p in d['shared'])
                    try:
                        got = X.fetch(docs, p, did)
                        if not can: return f'{p} read document {did} owned by {d["owner"]}, shared with {sorted(d["shared"])}' if d else f'fetch returned {got!r} for the missing id {did}'
                        if got != d['body']: return f'fetch returned {got!r}, expected {d["body"]!r}'
                    except X.NotFound as e:
                        if can: return f'{p} may read document {did}'
                        if type(e) is not X.NotFound or e.args != ('no such document',): return "raise NotFound('no such document') exactly, so missing and forbidden look the same"
                    except Exception as e: return f'fetch raised {type(e).__name__} for id {did}: a missing id must look the same as a forbidden one'
        return True
    check(3, 'fetch: object-level checks that reveal nothing', t_fetch)

# ---------------------------------------------------------------- part 4
if want(4):
    class P(html.parser.HTMLParser):
        def __init__(self): super().__init__(convert_charrefs=True); self.ev = []
        def handle_starttag(self, t, a): self.ev.append(('start', t, a))
        def handle_startendtag(self, t, a): self.ev.append(('startend', t, a))
        def handle_endtag(self, t): self.ev.append(('end', t))
        def handle_data(self, d): self.ev.append(('data', d))
        def handle_comment(self, d): self.ev.append(('comment', d))
        def handle_decl(self, d): self.ev.append(('decl', d))
        def handle_pi(self, d): self.ev.append(('pi', d))
    def parse(doc):
        p = P(); p.feed(doc); p.close(); ev = []
        for e in p.ev:
            if e[0] == 'data' and ev and ev[-1][0] == 'data': ev[-1] = ('data', ev[-1][1] + e[1])
            else: ev.append(e)
        return ev
    def t_escape():
        samples = ['<script>alert(1)</script>', '"><SCRIPT>alert("XSS")</SCRIPT>', "' onmouseover='f()", '&amp;', '&lt;b&gt;', 'a&b',
                   'class1 onmouseover=javascript:func()', '<!-- x -->', '</div><div>', '&#x27;', '"\'"\'']
        samples += [rstr('<>&"\'=/ !-abc;#x', 1, 20) for _ in range(800)]
        for s in samples:
            e = X.escape_html(s)
            if any(c in e for c in '<>"\''): return f'escape_html({s!r}) = {e!r} still holds a raw < > " or \''
            ev = parse(f'<div title="{e}">{e}</div>')
            want_ = [('start', 'div', [('title', s)])] + ([('data', s)] if s else []) + [('end', 'div')]
            if ev != want_: return f'escape_html({s!r}) = {e!r} does not read back as the same text: {ev[:4]}'
            ev = parse(f"<p title='{e}'></p>")
            if ev != [('start', 'p', [('title', s)]), ('end', 'p')]: return f'escape_html({s!r}) breaks a single-quoted attribute'
        return True
    check(4, 'escape_html: the same text back, in text and in attributes', t_escape)

    def t_sql_path():
        for _ in range(20):
            conn = sqlite3.connect(':memory:'); conn.execute('CREATE TABLE users(id INTEGER, name TEXT, email TEXT)')
            pool = ['alice', 'bob', "o'brien", 'x" OR "1"="1', 'semi;colon', 'back\\slash'] + [rstr('abc\'"', 1, 5) for _ in range(5)]
            rows = [(i, R.choice(pool), f'u{i}@example.org') for i in range(R.randint(1, 30))]
            conn.executemany('INSERT INTO users VALUES (?, ?, ?)', rows)
            probes = pool + ["x' OR '1'='1", "' OR 1=1 --", "'; DROP TABLE users; --", "alice' --", "nobody", '%', '_', "' UNION SELECT 99, 'a', 'b' --"]
            for q in probes:
                try: got = X.find_users(conn, q)
                except Exception as e: return f'find_users raised {type(e).__name__} for the name {q!r}: pass it as a parameter'
                exp_ = sorted(i for i, n, _ in rows if n == q)
                if list(got) != exp_: return f'find_users({q!r}) gave {list(got)[:6]}, expected {exp_}: the name changed the query'
            if conn.execute('SELECT count(*) FROM users').fetchone()[0] != len(rows): return 'the users table changed'
        base = '/srv/files'
        for _ in range(200):
            n = rstr('abcXYZ019-_.', 1, 12)
            if n in ('.', '..'): continue
            if X.safe_path(base, n) != os.path.join(base, n): return f'safe_path({base!r}, {n!r}) must be {os.path.join(base, n)!r}'
        for n in ('', '.', '..', '../etc/passwd', '../../x', 'a/b', '/etc/passwd', 'a\\..\\b', '..\\x', 'ok\x00.png', 'sub/'):
            try: X.safe_path(base, n); return f'safe_path must refuse {n!r}'
            except ValueError: pass
            except Exception as e: return f'safe_path({n!r}) raised {type(e).__name__}; raise ValueError'
        return True
    check(4, 'find_users and safe_path: input stays data', t_sql_path)

print()
fails = [r for r in results if not r[1]]
print(f'{len(results) - len(fails)} of {len(results)} checks pass' + ('' if fails else '. Run it again with new seeds; the gate is ten clean runs in a row.'))
sys.exit(1 if fails else 0)
