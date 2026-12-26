# memlab: bytes in a row, text and secrets, and a debugger of your own
#
# Three parts, after CS50's lecture 2 (Harvard, fall 2025) and its problems Readability and Caesar.
# The Residency uses it in S3. Fill in every TODO. Then run the checker beside this file:
#   python3 check_memlab.py 1          (or 2, 3, all)
import sys

# ================================================================ part 1: memory is a row of bytes
# M is a bytearray: the memory of a small computer. An address is a position in it, from 0 to len(M) - 1. Do the work with single
# bytes: M[a] gives a number from 0 to 255, and M[a] = b stores one. Don't use struct, to_bytes, from_bytes, find or index.

def put_int(M, at, n):
    """Store the whole number n, from -2147483648 to 2147483647, in the 4 bytes from address `at`. The lowest byte comes first.
    A negative n is stored as n + 2 ** 32. If one of the 4 bytes would lie outside of M, raise IndexError and change nothing."""
    raise NotImplementedError('TODO: put_int')

def get_int(M, at):
    """The number that put_int stored from address `at`. IndexError if one of the 4 bytes lies outside of M."""
    raise NotImplementedError('TODO: get_int')

def average(M, at, n):
    """The average of the n whole numbers that stand one after the other from address `at`, 4 bytes each, with its fraction: the
    average of 72, 73 and 33 is 59.33... An array in C doesn't know its own length, so n is handed over too. ValueError if n is 0
    or less."""
    raise NotImplementedError('TODO: average')

def length(M, at):
    """The length of the string that begins at address `at`: the number of bytes before the first byte that is 0. IndexError if the
    memory ends before a 0 comes, or if `at` lies outside of M."""
    raise NotImplementedError('TODO: length')

def copy(M, to, at, size):
    """Copy the string at address `at` to address `to`, where there is room for `size` bytes (1 or more), including the 0 at its end.
    If the string is too long, copy only as many bytes as fit, and still end with a 0. Never change a byte outside of the room.
    Return the length of the whole string at `at`, so that the caller can see if something was cut off. The two places don't
    overlap."""
    raise NotImplementedError('TODO: copy')

# ================================================================ part 2: text and secrets
def upper(M, at):
    """Change the string at address `at` in place: a to z become A to Z. All other bytes stay as they are."""
    raise NotImplementedError('TODO: upper')

def grade(text):
    """The school grade in which a text can be read, by the Coleman-Liau formula: 0.0588 * L - 0.296 * S - 15.8. L is the number of
    letters (A to Z and a to z) for each 100 words, and S the number of sentences for each 100 words. A word is a piece between white
    space. The number of sentences is the number of the signs . ! and ?. Round the result to the nearest whole number g and return
    'Grade g', or 'Before Grade 1' if g is below 1, or 'Grade 16+' if g is 16 or more. A text without words raises ValueError."""
    raise NotImplementedError('TODO: grade')

def shift(text, key):
    """Caesar's cipher: move each letter A to Z and a to z by `key` places in the alphabet. After Z comes A. Capital letters stay
    capital. Everything else stays as it is. The key is any whole number, also a negative one or one above 26. shift('Hi!', 3)
    is 'Kl!', and shift('Kl!', -3) is 'Hi!'."""
    raise NotImplementedError('TODO: shift')

# Given. How often each letter occurs in ordinary English text, in percent, from a to z.
ENGLISH = [8.2, 1.5, 2.8, 4.3, 12.7, 2.2, 2.0, 6.1, 7.0, 0.15, 0.77, 4.0, 2.4, 6.7, 7.5, 1.9, 0.095, 6.0, 6.3, 9.1, 2.8, 0.98, 2.4, 0.15, 2.0, 0.074]

def crack(secret):
    """Read a message without its key. `secret` is English text of at least a few sentences that went through shift with an unknown
    key from 0 to 25. Return (key, message). Try all 26 keys, give each result a number that says how much its letters look like
    ENGLISH, and take the best."""
    raise NotImplementedError('TODO: crack')

# ================================================================ part 3: a debugger of your own
# Python can tell you about each line that it is about to run. sys.settrace(g) makes it call g(frame, event, arg) whenever a function
# is called. If g returns a function, Python calls that one, with the same three arguments, for everything that happens inside this
# call: the event is 'line' just before a line runs, and 'return' just before the function ends. frame.f_code is the code of the
# running function (compare it with f.__code__ using `is`), frame.f_lineno the line, frame.f_locals a dictionary with its variables, and
# f.__code__.co_firstlineno the line where the def stands. sys.gettrace() gives what is set at the moment.

def steps(f, args):
    """Run f(*args) and write down each step. Return (S, result). S is a list of pairs (line, variables). `line` counts from the def,
    which is 0, so the first line below it is 1. `variables` maps each name to the repr of its value just before this line runs. (Use
    repr at once: a list that is changed later would otherwise change in your notes too.) One last pair, with None as its line, has the
    variables at the end. Only the first call of f is written down, not what other functions do, and not further calls of f from
    within. Whatever happens, also after an error in f, sys.settrace has to be set back to what it was."""
    raise NotImplementedError('TODO: steps')

def changes(S):
    """From the list of steps, all changes as (line, name, before, after), in order. `line` is the line that made the change, so it is
    the one from the step before. `before` is None if the variable is new. Several changes in one step stand in alphabetical order.
    The parameters are there from the beginning and are no change."""
    raise NotImplementedError('TODO: changes')

def counts(S):
    """How often each line ran: a dictionary from the line to the number, without the last pair."""
    raise NotImplementedError('TODO: counts')
