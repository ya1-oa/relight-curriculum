# prooflab: statements, quantifiers and proofs that run
#
# Three parts after chapters 1 to 4 of the textbook of MIT 6.042J Mathematics for Computer Science (Spring 2015):
#   1  formulas                          chapter 3
#   2  for all, there is, relations      chapters 3 and 4
#   3  proofs as programs                chapters 1, 2 and 5
# The Residency uses it in F2a. Fill in every TODO. Then run the checker beside this file:
#   python3 check_prooflab.py 1          (or 2, 3, all)
from itertools import product, combinations

# ================================================================ part 1: formulas
# A formula is a variable (a string) or a tuple: ('not', f), ('and', f, g), ('or', f, g), ('implies', f, g), ('iff', f, g)
# or ('xor', f, g). An environment is a dict: variable -> True or False.

def value(f, env):
    """True or False: the value of the formula f in the environment env."""
    raise NotImplementedError('TODO: value')

def classify(f):
    """'valid' if f is true in every environment, 'unsatisfiable' if it is true in none, otherwise 'satisfiable'."""
    raise NotImplementedError('TODO: classify')

def push_not(f):
    """A formula that is equivalent to f, has only 'and', 'or' and 'not', and has 'not' only directly before variables."""
    raise NotImplementedError('TODO: push_not')

def clauses(f):
    """Turn f into a list of clauses. A clause is a list of one to three literals, a literal is a pair (variable, wanted value),
    and a clause is true if at least one of its variables has the wanted value. An environment for the variables of f makes f
    true exactly if it can be completed, with values for your new variables, so that all clauses are true. Give each operator
    in f a new variable, named '#1', '#2' and so on. Use at most 24 literals for each operator, and one clause more."""
    raise NotImplementedError('TODO: clauses')

def solve(cs):
    """An environment that makes all clauses true (a variable may be missing if it doesn't matter), or None if there is none.
    The checker's formulas have up to 400 variables, so a truth table is out of the question. Work by cases, and after each
    decision follow what it forces: a clause with one literal left has no choice."""
    raise NotImplementedError('TODO: solve')

# ================================================================ part 2: for all, there is, relations

def holds(q, domain, P):
    """q is a string of the letters A (for all) and E (there is), one for each variable of the predicate P, from left to right.
    'AE' with P(x, y) means: for all x there is a y with P(x, y). All variables range over the list `domain`, which may be
    empty."""
    raise NotImplementedError('TODO: holds')

def deny(f):
    """A formula that says the opposite of f. f is ('all', 'x', g), ('some', 'x', g), ('and', g, h), ('or', g, h),
    ('implies', g, h), ('not', g), or a predicate like ('P', 'x', 'y'). In your answer, 'not' may stand only directly before a
    predicate, and 'implies' not at all."""
    raise NotImplementedError('TODO: deny')

def counter_model(p, q, most):
    """Somebody claims that p implies q, for every relation on every nonempty set. p and q are functions that take (D, R), a list
    D = [0, 1, ..., n - 1] and a set R of pairs from it, and return True or False. Return a pair (D, R) for which the claim is
    wrong, with D as small as possible, or None if there is none with up to `most` elements."""
    raise NotImplementedError('TODO: counter_model')

def kinds(A, B, R):
    """R is a set of pairs (a, b) with a from the set A and b from the set B. Return the set of the words that fit:
    'function' (at most one arrow out of each a), 'total' (at least one out), 'injective' (at most one into each b),
    'surjective' (at least one in), 'bijective' (exactly one out and exactly one in)."""
    raise NotImplementedError('TODO: kinds')

def then(R, S):
    """The relation "first R, then S": all pairs (a, c) for which there is a b with (a, b) in R and (b, c) in S. With 20,000
    pairs in each, comparing every pair with every other is too slow."""
    raise NotImplementedError('TODO: then')

# ================================================================ part 3: proofs as programs

def broken_link(P, limit):
    """Somebody has "proved" by induction that P(n) holds for all n >= 0. Where does it break? Return 'base' if P(0) is false,
    otherwise the smallest n < limit for which P(n) is true and P(n + 1) is false, or None if there is none."""
    raise NotImplementedError('TODO: broken_link')

def shrink(case, fails, smaller):
    """`case` is an input for which a program fails: fails(case) is true. smaller(case) gives a list of smaller inputs. Return an
    input that fails while none of its smaller ones does. Start from `case` and never leave the failing ones."""
    raise NotImplementedError('TODO: shrink')

def trio(people, met):
    """Six people. met(a, b) says whether a and b have met. Return three who have all met each other, or three of whom no two
    have. The proof in section 1.7 shows that there always are three, and it needs at most 8 questions. So may you."""
    raise NotImplementedError('TODO: trio')

def teams(n, a, b):
    """Divide n people into teams of a and teams of b. Return (number of teams of a, number of teams of b), or None if it can't
    be done. n may have 15 digits, and a and b are below 100."""
    raise NotImplementedError('TODO: teams')

def always(start, step, ok, limit):
    """A system starts in the state `start`, and step(state) gives the list of the possible next states. Is ok(state) true in all
    states that it can reach? Return None if it is, otherwise a shortest list of states from the start to one where it is false.
    Raise ValueError if more than `limit` states can be reached and none of the first ones is wrong."""
    raise NotImplementedError('TODO: always')
