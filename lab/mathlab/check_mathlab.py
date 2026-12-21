# Checker for mathlab. Put it next to mathlab.py and run:
#   python3 check_mathlab.py 1          (or 2, 3, or all)
#   python3 check_mathlab.py all --seed 12345   (repeat a run exactly)
# Needs Python 3.8 or later. Read it after you pass, not before. The randomised checks draw new states, numbers
# and cases every run; the gate is ten passing runs in a row with new seeds.
import importlib.util, itertools, math, os, random, signal, sys, time
from fractions import Fraction

path = os.environ.get('ML_PATH', 'mathlab.py')
spec = importlib.util.spec_from_file_location('mathlab', os.path.abspath(path)); X = importlib.util.module_from_spec(spec); spec.loader.exec_module(X)
args = sys.argv[1:]; part = next((a for a in args if a in ('1', '2', '3', 'all')), 'all')
SEED = int(args[args.index('--seed') + 1]) if '--seed' in args else int(time.time() * 1000) % 2147483647
print(f'seed {SEED}')
R = random.Random(SEED)
results = []
class Slow(Exception): pass
def _alarm(*_): raise Slow('took more than 10 seconds: is this really the fast method?')
def check(p, name, fn):
    ok, why = False, ''
    if hasattr(signal, 'SIGALRM'): signal.signal(signal.SIGALRM, _alarm); signal.alarm(10)
    try:
        r = fn(); ok = r is True; why = r if isinstance(r, str) else ''
    except Exception as e:
        why = f'{type(e).__name__}: {e}'
    finally:
        if hasattr(signal, 'SIGALRM'): signal.alarm(0)
    results.append((p, ok)); print(f"{'pass' if ok else 'FAIL'}  [{p}] {name}" + (f'  -- {why[:220]}' if not ok and why else ''))
def want(p): return part in ('all', str(p))

# ---------------------------------------------------------------- part 1
if want(1):
    def t_jugs():
        cases = [(5, 3), (9, 3), (1147, 899), (21, 26), (6, 4), (12, 8), (15, 10)]
        cases += [(R.randint(2, 40) * k, R.randint(2, 40) * k) for k in (R.randint(2, 6) for _ in range(6))]
        for B, L in cases:
            if B < L: B, L = L, B
            g = math.gcd(B, L)
            if not X.jug_invariant(B, L, (0, 0)): return f'jugs {B} and {L}: the invariant must hold at the start state (0, 0)'
            for b in range(0, min(B, 60) + 1):
                for l in range(0, min(L, 60) + 1):
                    st = (b, l); P = bool(X.jug_invariant(B, L, st))
                    if (b % g or l % g) and P: return f'jugs {B} and {L}: the invariant is true at {st}, where a jug holds a non-multiple of gcd = {g}; it proves nothing'
                    if P:
                        for nxt in X.jug_moves(B, L, st):
                            if not X.jug_invariant(B, L, nxt): return f'jugs {B} and {L}: true at {st} but false after the move to {nxt}: not preserved'
            for _ in range(200):
                st = (R.randrange(0, B + 1, g), R.randrange(0, L + 1, g))
                if X.jug_invariant(B, L, st):
                    for nxt in X.jug_moves(B, L, st):
                        if not X.jug_invariant(B, L, nxt): return f'jugs {B} and {L}: true at {st} but false after the move to {nxt}: not preserved'
                else: return f'jugs {B} and {L}: false at {st}, which is reachable (both amounts are multiples of {g})'
        return True
    check(1, 'Die Hard: an invariant that holds at the start, is preserved by every move, and rules out the unmeasurable amounts', t_jugs)

    def t_fexp():
        for _ in range(60):
            a = R.choice([R.randint(-9, 9), Fraction(R.randint(-9, 9), R.randint(1, 9))]); b = R.randint(0, 70)
            if a == 0 and b == 0: continue
            start = (a, 1, b)
            if not X.fexp_invariant(a, b, start): return f'a = {a}, b = {b}: the invariant must hold at the start state (a, 1, b)'
            # preservation from random states where the invariant holds (reachable or not)
            for _ in range(25):
                x = R.choice([R.randint(-5, 5), Fraction(R.randint(1, 7), R.randint(1, 7))]); z = R.randint(0, 40)
                if x == 0: continue
                y = Fraction(a) ** b / Fraction(x) ** z if R.random() < 0.8 else Fraction(R.randint(-50, 50))
                st = (x, y, z)
                if X.fexp_invariant(a, b, st):
                    nxt = X.fexp_step(st)
                    if nxt is None:
                        if y != Fraction(a) ** b: return f'a = {a}, b = {b}: the invariant is true at the stopped state {st}, but y is not a ** b'
                        continue
                    if not X.fexp_invariant(a, b, nxt): return f'a = {a}, b = {b}: true at {st}, false after one transition to {nxt}'
                    if not (isinstance(X.fexp_measure(nxt), int) and 0 <= X.fexp_measure(nxt) < X.fexp_measure(st)): return 'the measure must be a nonnegative integer that strictly decreases with every transition'
            for y in (Fraction(a) ** b + 1, Fraction(a) ** b - Fraction(1, 2)):
                wrong = (R.randint(2, 9), y, 0)
                if X.fexp_invariant(a, b, wrong): return f'a = {a}, b = {b}: the invariant holds at {wrong}, a stopped state where y is not a ** b; it is too weak'
        return True
    check(1, 'fast exponentiation: the invariant y·x^z = a^b is preserved from any state, and the measure decreases', t_fexp)

    def lower_bound(a, x):
        return next((i for i, v in enumerate(a) if v >= x), len(a))
    def arrays():
        yield [], 3
        yield [5], 5
        yield [5], 9
        yield [5], 1
        for _ in range(60):
            n = R.randint(0, 14); a = sorted(R.randint(0, 9) for _ in range(n)); yield a, R.randint(-1, 11)
    def t_bs_correct():
        for a, x in arrays():
            got = X.bsearch(a, x)
            if got != lower_bound(a, x): return f'bsearch({a}, {x}) returned {got}; the least index with a[i] >= {x} is {lower_bound(a, x)}'
        big = list(range(0, 2 * 10 ** 6, 2)); real = X.bs_step; steps = [0]
        def counting(a, x, st):
            steps[0] += 1; return real(a, x, st)
        X.bs_step = counting
        try:
            for x in (-1, 0, 1, R.randrange(2 * 10 ** 6), 2 * 10 ** 6, 3 * 10 ** 6):
                steps[0] = 0; got = X.bsearch(big, x); exp = 0 if x <= 0 else min(len(big), (x + 1) // 2)
                if got != exp: return f'bsearch on a million even numbers, x = {x}: expected {exp}, got {got}'
                if steps[0] > 22: return f'bsearch took {steps[0]} steps on a million elements; halving needs about 21'
        finally: X.bs_step = real
        return True
    check(1, 'binary search: the lower bound on empty, one-element and random arrays, and fast on a million elements', t_bs_correct)

    def t_bs_proof():
        for a, x in arrays():
            n = len(a); lb = lower_bound(a, x)
            if not X.bs_invariant(a, x, (0, n)): return f'a = {a}, x = {x}: the invariant must hold at the start state (0, {n})'
            for lo in range(0, n + 1):
                for hi in range(lo, n + 1):
                    st = (lo, hi)
                    if not X.bs_invariant(a, x, st): continue
                    nxt = X.bs_step(a, x, st)
                    if nxt is None:
                        if lo != lb: return f'a = {a}, x = {x}: the invariant holds at the stopped state {st} but lo = {lo} is not the lower bound {lb}; it is too weak'
                        continue
                    if not X.bs_invariant(a, x, nxt): return f'a = {a}, x = {x}: true at {st}, false after one step to {nxt}: not preserved'
                    m0, m1 = X.bs_measure(st), X.bs_measure(nxt)
                    if not (isinstance(m1, int) and 0 <= m1 < m0): return f'a = {a}, x = {x}: the measure went from {m0} to {m1} on the step {st} to {nxt}; it must be a nonnegative integer that strictly decreases'
        return True
    check(1, 'binary search proved: invariant preserved from every state that satisfies it, strong enough at the end, measure decreasing', t_bs_proof)

# ---------------------------------------------------------------- part 2
class NoGcdMath:
    def __getattr__(self, k):
        if k in ('gcd', 'lcm', 'pow'): raise AttributeError(f'math.{k} is off limits in part 2')
        return getattr(math, k)
def hidden(fn):
    def run():
        saved = {k: X.__dict__.get(k, None) for k in ('pow', 'math', 'gcd', 'lcm')}
        def nopow(*a): raise RuntimeError('pow() is off limits in part 2: write it yourself')
        X.pow = nopow
        if 'math' in X.__dict__: X.math = NoGcdMath()
        for k in ('gcd', 'lcm'):
            if k in X.__dict__: X.__dict__[k] = nopow
        try: return fn()
        finally:
            for k, v in saved.items():
                if v is None: X.__dict__.pop(k, None)
                else: X.__dict__[k] = v
    return run
PRIMES = [p for p in range(3, 400) if all(p % q for q in range(2, int(p ** 0.5) + 1))]
BIGP = [2305843009213693951, 618970019642690137449562111, 162259276829213363391578010288127, 170141183460469231731687303715884105727]

if want(2):
    def t_pulv():
        for a, b, g in [(259, 70, 7), (1147, 899, 31), (26, 21, 1), (0, 5, 5), (5, 0, 5), (1, 1, 1)]:
            G, s, t = X.pulverizer(a, b)
            if G != g or s * a + t * b != g: return f'pulverizer({a}, {b}) should give gcd {g} = s·a + t·b; got ({G}, {s}, {t})'
        for _ in range(300):
            k = R.randint(1, 60); a, b = R.getrandbits(k), R.getrandbits(k)
            if R.random() < 0.3: f = R.getrandbits(20) + 1; a, b = a * f, b * f
            if a == 0 and b == 0: continue
            G, s, t = X.pulverizer(a, b)
            if G != math.gcd(a, b) or s * a + t * b != G: return f'pulverizer({a}, {b}) = ({G}, {s}, {t}); gcd is {math.gcd(a, b)}'
        G, s, t = X.pulverizer(BIGP[3] * 12345, BIGP[2] * 12345)
        if G != 12345 or s * BIGP[3] * 12345 + t * BIGP[2] * 12345 != G: return 'pulverizer on 128-bit numbers is wrong'
        return True
    check(2, 'the Pulverizer: gcd(a, b) = s·a + t·b, on the textbook’s examples and random numbers up to 128 bits', hidden(t_pulv))

    def t_inverse_phi():
        if X.inverse(8, 15) != 2: return 'the textbook: 2 is the inverse of 8 in Z_15'
        for k, n in [(3, 15), (0, 7), (6, 9)]:
            try: X.inverse(k, n); return f'{k} has no inverse modulo {n}: raise ValueError'
            except ValueError: pass
        for _ in range(300):
            n = R.randint(2, 10 ** R.randint(1, 30)); k = R.randrange(n)
            if math.gcd(k, n) == 1:
                v = X.inverse(k, n)
                if not (0 <= v < n and v * k % n == 1): return f'inverse({k}, {n}) = {v} is not in [0, n) or k·v is not 1 mod n'
        for n, f in [(7, 6), (12, 4), (300, 80), (1, 1), (2, 1)]:
            if X.phi(n) != f: return f'phi({n}) should be {f} (the textbook’s examples), got {X.phi(n)}'
        for n in range(1, 400):
            if X.phi(n) != sum(1 for k in range(n) if math.gcd(k, n) == 1) if n > 1 else X.phi(1) != 1: return f'phi({n}) is wrong'
        p, q = R.sample(PRIMES, 2)
        if X.phi(p * q) != (p - 1) * (q - 1): return f'phi({p}·{q}) should be (p−1)(q−1)'
        if X.phi(1000000007 * 9) != 1000000006 * 6: return 'phi must use the prime factors: phi(9·1000000007) is 1000000006·6'
        return True
    check(2, 'inverses in Z_n, which exist exactly when gcd(k, n) = 1; Euler’s phi from prime factors', hidden(t_inverse_phi))

    def t_modexp():
        for _ in range(200):
            n = R.randint(1, 2 ** R.randint(1, 127)); a = R.randrange(-n, 2 * n + 1); b = R.choice([0, 1, 2, R.getrandbits(R.randint(1, 128))])
            if X.modexp(a, b, n) != pow(a, b, n): return f'modexp({a}, {b}, {n}) is wrong'
        for p in BIGP[:3]:
            k = R.randrange(2, p)
            if X.modexp(k, p - 1, p) != 1: return 'Fermat’s little theorem fails: k^(p−1) should be 1 mod a prime p'
        return True
    check(2, 'fast modular exponentiation with exponents up to 128 bits (Fermat’s little theorem as a check)', hidden(t_modexp))

    def t_rsa():
        for _ in range(8):
            p, q = R.sample(PRIMES[2:40], 2); m = (p - 1) * (q - 1)
            e = R.choice([k for k in range(3, m) if math.gcd(k, m) == 1][:40])
            n, d = X.rsa_keys(p, q, e)
            if n != p * q or d * e % m != 1: return f'rsa_keys({p}, {q}, {e}) should give n = pq and d with d·e = 1 mod (p−1)(q−1)'
            for msg in range(n):
                c = X.rsa_encrypt(msg, e, n)
                if X.rsa_decrypt(c, d, n) != msg: return f'p = {p}, q = {q}: message {msg} did not survive encryption and decryption (it must work even when gcd(m, n) > 1)'
        p, q = 13, 17
        try: X.rsa_keys(p, q, 6); return 'rsa_keys must refuse e = 6 when (p−1)(q−1) = 192 is even'
        except ValueError: pass
        p, q = BIGP[0], BIGP[1]; e = 65537; n, d = X.rsa_keys(p, q, e)
        msg = R.randrange(n)
        if X.rsa_decrypt(X.rsa_encrypt(msg, e, n), d, n) != msg: return 'RSA with 61-bit and 89-bit primes did not round-trip'
        for _ in range(20):
            n = R.choice(BIGP); k = R.randrange(2, n); m = R.randrange(1, n)
            if X.turing_v2_attack(m, m * k % n, n) != k: return 'the known-plaintext attack on Turing’s code version 2.0 should recover k from m and m·k mod n'
        return True
    check(2, 'RSA keys, encryption and decryption for every message, and the known-plaintext attack on Turing’s code', hidden(t_rsa))

# ---------------------------------------------------------------- part 3
if want(3):
    def t_birthday():
        for n in range(0, 6):
            for d in range(1, 7):
                total = d ** n; distinct = sum(1 for s in itertools.product(range(d), repeat=n) if len(set(s)) == n)
                got = X.p_no_match(n, d)
                if Fraction(got) != Fraction(distinct, total): return f'p_no_match({n}, {d}) should be {Fraction(distinct, total)} exactly, got {got}'
        if abs(float(X.p_no_match(23, 365)) - 0.4927) > 1e-4: return 'p_no_match(23, 365) is about 0.4927'
        if not 1e-6 < float(X.p_no_match(95, 365)) < 1 / 200000: return 'the textbook: for 95 students the chance of no shared birthday is below 1/200,000'
        for _ in range(40):
            d = R.randint(2, 2000); n = R.randint(1, 150)
            ex = float(X.p_no_match(n, d)); bd = X.no_match_bound(n, d)
            if abs(bd - math.exp(-n * (n - 1) / (2 * d))) > 1e-12: return f'no_match_bound({n}, {d}) should be e^(−n(n−1)/2d)'
            if ex > bd + 1e-12: return f'p_no_match({n}, {d}) = {ex} exceeds the bound {bd}'
        return True
    check(3, 'the birthday problem: the exact probability (checked by enumeration) and the textbook’s bound', t_birthday)

    def t_pairs():
        for n in range(0, 6):
            for d in range(1, 5):
                outs = list(itertools.product(range(d), repeat=n)); N = len(outs)
                Ms = [sum(1 for i in range(n) for j in range(i + 1, n) if s[i] == s[j]) for s in outs]
                mean = Fraction(sum(Ms), N); var = Fraction(sum(m * m for m in Ms), N) - mean ** 2
                got = X.matching_pairs(n, d)
                if (Fraction(got[0]), Fraction(got[1])) != (mean, var): return f'matching_pairs({n}, {d}) should be ({mean}, {var}) exactly (by enumeration), got {got}'
        m, v = X.matching_pairs(95, 365)
        if abs(float(m) - 12.23) > 0.01: return 'the textbook: about 12.23 matching pairs expected among 95 students'
        return True
    check(3, 'matching pairs: expectation and variance from pairwise independence, checked by enumeration', t_pairs)

    def t_retries():
        if X.mttf(Fraction(1, 100)) != 100: return 'the textbook: a 1% chance of a crash each hour means 100 hours on average'
        for _ in range(60):
            p = Fraction(R.randint(1, 20), R.randint(20, 40)); k = R.randint(1, 30)
            q = 1 - p; dist = [(i, q ** (i - 1) * p) for i in range(1, k)] + [(k, q ** (k - 1))]
            ex = sum(i * w for i, w in dist)
            got = X.capped_attempts(p, k)
            if (Fraction(got[0]), Fraction(got[1])) != (ex, q ** k): return f'capped_attempts({p}, {k}) should be ({ex}, {q ** k}) exactly, got {got}'
            if Fraction(X.mttf(p)) != 1 / p: return f'mttf({p}) should be {1 / p}'
        return True
    check(3, 'mean time to failure, and retries that give up after k attempts (exact, against the full distribution)', t_retries)

    def t_bounds():
        if Fraction(X.markov_bound(150, 200)) != Fraction(3, 4) or Fraction(X.markov_bound(150, 200, lower=100)) != Fraction(1, 2): return 'the textbook’s IQ example: 3/4 from Markov, 1/2 once IQ is known to be at least 100'
        if Fraction(X.chebyshev_bound(100, 200)) != Fraction(1, 400): return 'the textbook: Chebyshev gives 1/400 for an IQ 200 above the mean with standard deviation 10'
        if X.sample_size(Fraction(1, 4), Fraction(4, 100), Fraction(5, 100)) != 3125: return 'the textbook’s poll: 3,125 voters for ±0.04 at 95%'
        for _ in range(100):
            s2 = Fraction(R.randint(1, 400), R.randint(1, 20)); eps = Fraction(R.randint(1, 50), 100); dl = Fraction(R.randint(1, 50), 100)
            n = X.sample_size(s2, eps, dl)
            if not (s2 / (n * eps * eps) <= dl and (n == 1 or s2 / ((n - 1) * eps * eps) > dl)): return f'sample_size({s2}, {eps}, {dl}) = {n} is not the smallest n with sigma²/(n·eps²) <= delta'
            mu = Fraction(R.randint(1, 100)); lo = Fraction(R.randint(0, int(mu))); x = mu + R.randint(1, 100)
            if Fraction(X.markov_bound(mu, x, lower=lo)) != min(1, (mu - lo) / (x - lo)): return f'markov_bound({mu}, {x}, lower={lo}) is wrong'
            v, d = Fraction(R.randint(1, 100)), Fraction(R.randint(1, 30))
            if Fraction(X.chebyshev_bound(v, d)) != min(1, v / (d * d)): return f'chebyshev_bound({v}, {d}) is wrong'
        if Fraction(X.chebyshev_bound(100, 1)) != 1: return 'a probability bound above 1 should be reported as 1'
        return True
    check(3, 'Markov, Chebyshev and the sample size for a poll, on the textbook’s examples and random ones', t_bounds)

for p in sorted(set(p for p, _ in results)):
    rs = [ok for q, ok in results if q == p]; print(f'part {p}: {sum(rs)} of {len(rs)}')
print('all checks pass' if all(ok for _, ok in results) else 'some checks fail')
