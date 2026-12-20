# mathlab: invariants, number theory and probability
#
# Three parts following MIT 6.042J Mathematics for Computer Science (Spring 2015) and its textbook by Lehman,
# Leighton and Meyer (revised May 2015). The Residency uses it in module F2.
# Fill in every function marked TODO. Run the checker next to this file:  python3 check_mathlab.py 1   (or 2, 3, all)
from fractions import Fraction
import math

# ================================================================ part 1: state machines and invariants (5.4, 8.2)
# The textbook proves programs correct the way Floyd did: a preserved invariant P that holds at the start and is
# kept by every transition (so it holds at every reachable state), plus a nonnegative integer "derived variable"
# that strictly decreases with every transition (so the machine stops). The checker does not trust a run of your
# code: it draws states at random, keeps the ones where your P is true, applies a transition and checks P again.
# So P must be preserved from every state that satisfies it, reachable or not.

# --- Die Hard (5.4.4). A state is (b, l): gallons in the big jug (capacity B) and the little jug (capacity L).
def jug_moves(B, L, state):
    """Given: every state one transition away, by the textbook's six rules (fill, empty, pour)."""
    b, l = state
    out = []
    if l < L: out.append((b, L))
    if b < B: out.append((B, l))
    if l > 0: out.append((b, 0))
    if b > 0: out.append((0, l))
    if l > 0: out.append((b + l, 0) if b + l <= B else (B, l - (B - b)))
    if b > 0: out.append((0, b + l) if b + l <= L else (b - (L - l), L))
    return out

def jug_invariant(B, L, state):
    """A preserved invariant of the Die Hard machine with jugs of B and L gallons that is true at (0, 0) and
    false at every state where either jug holds a number of gallons that is not a multiple of gcd(B, L).
    (So it proves that such amounts can never be measured.)"""
    raise NotImplementedError('TODO: jug_invariant')

# --- Fast exponentiation (5.4.5). A state is (x, y, z); the start state is (a, 1, b).
def fexp_step(state):
    """Given: the textbook's transition. Returns None when z = 0 (the machine has stopped)."""
    x, y, z = state
    if z == 0: return None
    return (x * x, y, z // 2) if z % 2 == 0 else (x * x, x * y, z // 2)

def fexp_invariant(a, b, state):
    """The preserved invariant that proves fast exponentiation correct: when the machine stops, it must
    force y = a ** b."""
    raise NotImplementedError('TODO: fexp_invariant')

def fexp_measure(state):
    """A nonnegative integer that strictly decreases with every transition."""
    raise NotImplementedError('TODO: fexp_measure')

# --- Binary search for the lower bound. a is a sorted list and x a value; the answer is the least index i with
# a[i] >= x, or len(a) if there is none. A state is (lo, hi); the start state is (0, len(a)).
def bs_step(a, x, state):
    """One transition of binary search, or None once the machine has stopped (then lo is the answer)."""
    raise NotImplementedError('TODO: bs_step')

def bs_invariant(a, x, state):
    """A preserved invariant strong enough that, when bs_step returns None, lo is the lower bound."""
    raise NotImplementedError('TODO: bs_invariant')

def bs_measure(state):
    """A nonnegative integer that strictly decreases with every transition."""
    raise NotImplementedError('TODO: bs_measure')

def bsearch(a, x):
    """Given: run the machine from (0, len(a))."""
    s = (0, len(a))
    while True:
        t = bs_step(a, x, s)
        if t is None: return s[0]
        s = t

# ================================================================ part 2: number theory (chapter 8)
# Python's pow() and math.gcd are off limits here: the checker hides them from this module.

def pulverizer(a, b):
    """For nonnegative integers a and b, not both 0: return (g, s, t) with g = gcd(a, b) = s*a + t*b, computed as
    the textbook does, by keeping each remainder as a linear combination of a and b while running Euclid."""
    raise NotImplementedError('TODO: pulverizer')

def inverse(k, n):
    """The inverse of k in Z_n, as an integer in [0, n). Raise ValueError if k has none (gcd(k, n) != 1)."""
    raise NotImplementedError('TODO: inverse')

def modexp(a, b, n):
    """a ** b in Z_n by fast exponentiation, with every intermediate result reduced mod n. b >= 0, n >= 1."""
    raise NotImplementedError('TODO: modexp')

def phi(n):
    """Euler's phi function for n >= 1, from the prime factors of n (Corollary 8.10.11), not by counting."""
    raise NotImplementedError('TODO: phi')

def rsa_keys(p, q, e):
    """The RSA receiver's step: for distinct primes p and q and a public exponent e with
    gcd(e, (p-1)(q-1)) = 1, return (n, d). Raise ValueError if e is not allowed."""
    raise NotImplementedError('TODO: rsa_keys')

def rsa_encrypt(m, e, n):
    raise NotImplementedError('TODO: rsa_encrypt')

def rsa_decrypt(c, d, n):
    raise NotImplementedError('TODO: rsa_decrypt')

def turing_v2_attack(m, c, n):
    """Turing's code, version 2.0 (8.8 and 8.9.4): c = m * k in Z_n for a prime n. Given one known plaintext m
    (0 < m < n) and its ciphertext c, return the secret key k."""
    raise NotImplementedError('TODO: turing_v2_attack')

# ================================================================ part 3: probability (16.4, 18.4, 19.1-19.4)
# Return exact Fractions where the answer is rational.

def p_no_match(n, d):
    """The exact probability that n people, each with a birthday chosen uniformly and independently from d days,
    all have different birthdays."""
    raise NotImplementedError('TODO: p_no_match')

def no_match_bound(n, d):
    """The textbook's upper bound on p_no_match, e ** (-n(n-1)/2d), as a float."""
    raise NotImplementedError('TODO: no_match_bound')

def matching_pairs(n, d):
    """(Ex[M], Var[M]) as Fractions, where M is the number of pairs of the n people who share a birthday."""
    raise NotImplementedError('TODO: matching_pairs')

def mttf(p):
    """Mean time to failure (18.4.6): the expected number of steps up to and including the first failure, when
    each step fails independently with probability p (a Fraction, 0 < p <= 1)."""
    raise NotImplementedError('TODO: mttf')

def capped_attempts(p, k):
    """A request succeeds on each attempt independently with probability p; the client gives up after k attempts.
    Return (expected number of attempts made, probability that all k fail), as Fractions. Derive the expectation
    the way the textbook derives the mean time to failure, by conditioning on the first attempt."""
    raise NotImplementedError('TODO: capped_attempts')

def markov_bound(mean, x, lower=0):
    """Markov's bound on Pr[R >= x] for a random variable R >= lower with Ex[R] = mean (x > lower),
    applied to R - lower as the textbook does for the IQ example."""
    raise NotImplementedError('TODO: markov_bound')

def chebyshev_bound(var, x):
    """Chebyshev's bound on Pr[|R - Ex[R]| >= x]."""
    raise NotImplementedError('TODO: chebyshev_bound')

def sample_size(sigma2, eps, delta):
    """The smallest n for which the Pairwise Independent Sampling Theorem guarantees that the average of n samples
    with variance sigma2 is within eps of the mean with probability at least 1 - delta."""
    raise NotImplementedError('TODO: sample_size')
