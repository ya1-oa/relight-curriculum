# oddslab: counting outcomes, averages, and how bad it can get
#
# Three parts after chapters 16 to 19 of the textbook of MIT 6.042J Mathematics for Computer Science (Spring 2015):
#   1  outcomes, conditions and independence      chapters 16 and 17
#   2  averages                                   chapter 18
#   3  how far from the average                   chapter 19
# The Residency uses it in F2b. Fill in every TODO. Then run the checker beside this file:
#   python3 check_oddslab.py 1          (or 2, 3, all)
# Probabilities are Fractions unless a function says otherwise. Return Fractions too (whole numbers are fine).
from fractions import Fraction
import math

# ================================================================ part 1: outcomes, conditions and independence
# A space is a dict: outcome -> probability, and the probabilities add up to 1. An outcome is a tuple of labels. An event
# is a function that takes an outcome and returns True or False.

def space(step):
    """Build a space from a tree. step(path) gives the branches after the labels in the tuple `path`: a list of
    (label, probability), or [] if the experiment ends there. Leave out outcomes with probability 0."""
    raise NotImplementedError('TODO: space')

def prob(S, event, given=None):
    """The probability of the event, or its probability under the condition `given`, which is an event too. Raise ValueError
    if the condition has the probability 0."""
    raise NotImplementedError('TODO: prob')

def switch_wins(doors, opened, knows):
    """One prize behind one of `doors` doors. You pick one. The host opens `opened` of the others, and all of them turn out to
    be empty (1 <= opened <= doors - 2). Then you switch to one of the doors that are still closed, chosen evenly. With which
    probability do you win? If `knows` is true, the host knows where the prize is and always opens empty doors. Otherwise he
    opened doors at random, and happened to find nothing."""
    raise NotImplementedError('TODO: switch_wins')

def after_alarms(prior, detects, false_alarm, alarms, quiet=0):
    """A fault is present with probability prior. If it is, a test gives an alarm with probability `detects`, and if it isn't,
    with probability `false_alarm`. The test ran alarms + quiet times, independently in both cases, and gave that many alarms.
    How probable is the fault now?"""
    raise NotImplementedError('TODO: after_alarms')

def independence(S, events):
    """The largest k for which the events are k-way independent: for every choice of at most k of them, the probability that
    all of these happen is the product of their probabilities. At least 1, at most len(events)."""
    raise NotImplementedError('TODO: independence')

# ================================================================ part 2: averages

def moments(S, value):
    """(mean, variance) of the number value(outcome)."""
    raise NotImplementedError('TODO: moments')

def collect(n, have=0):
    """n kinds of coupons, each draw gives one of them evenly and independently. You have `have` kinds already. How many more
    draws does it take on average until you have all?"""
    raise NotImplementedError('TODO: collect')

def expected_runs(n, p):
    """A coin that shows heads with probability p is tossed n times. A run is a longest possible block of equal results: HHTHH
    has 3. How many runs are there on average?"""
    raise NotImplementedError('TODO: expected_runs')

def doubling(p, rounds):
    """You bet 1, and win with probability p. After a loss you double the bet, after a win you stop. Your money is enough for
    `rounds` bets in a row, and then you are broke. Return (the probability that you go home with a gain, your average gain,
    which is negative for a loss)."""
    raise NotImplementedError('TODO: doubling')

def backoff(p, first, tries):
    """A request succeeds with probability p on each attempt, independently. After failure number i (i = 1, 2, ...) the client
    waits first * 2 ** (i - 1) seconds and tries again, but it gives up after `tries` attempts, without waiting after the
    last one. How long does it wait in total, on average?"""
    raise NotImplementedError('TODO: backoff')

# ================================================================ part 3: how far from the average
# In this part, results are floats, except where a function returns a count.

def tail(n, p, k):
    """The exact probability of at least k successes in n independent attempts that succeed with probability p each. n goes up
    to 20,000, so work with logarithms (math.lgamma), or multiply each term to get the next."""
    raise NotImplementedError('TODO: tail')

def chernoff(c, mean):
    """The Chernoff bound: a limit for the probability that a sum of independent numbers between 0 and 1, with this mean, is at
    least c times its mean. c >= 1."""
    raise NotImplementedError('TODO: chernoff')

def servers(jobs, average, capacity, risk):
    """`jobs` jobs arrive in each interval. Each goes to one of m servers, chosen evenly and independently. A job takes between 0
    and 1 second, `average` seconds on average, and a server can work `capacity` seconds in an interval. Find the smallest m for
    which the Chernoff bound for one server, added up over all servers, is at most `risk`."""
    raise NotImplementedError('TODO: servers')

def none_of(probabilities):
    """Independent faults, each with its probability. Return (the exact probability that none of them happens, the upper bound
    for it that needs only the sum of the probabilities)."""
    raise NotImplementedError('TODO: none_of')

def poll(margin, risk):
    """Each person says yes with probability 1/2. Find the smallest number n of people for which the share of yes in the sample
    is more than `margin` away from 1/2 with a probability of at most `risk`, computed exactly. margin and risk are Fractions."""
    raise NotImplementedError('TODO: poll')
