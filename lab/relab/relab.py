r"""relab: a regular-expression engine and a small grep (module N8). Run `python3 check_relab.py 1` (or 2, 3, 4, all).
Everything marked TODO is yours. All parts run in the browser. Don't use the modules re, fnmatch or glob.

The patterns, a part of what Python's re understands:

  a          the character itself            .          any character but a newline
  \d \w \s   0-9 | 0-9 A-Z a-z _ | space \t \n \r \f \v      \ before punctuation: that character
  [a-f_\d]   one of these      [^a-f]  one that isn't        a - at either end of the brackets is itself
  ^ $        the beginning and the end of the whole text; neither uses up a character
  xy  x|y    one after the other, one or the other
  x* x+ x?   any number, at least one, at most one           x{3} x{3,} x{3,5}   counted, at most 1000
  x*? x+? x?? x{3,5}?     the same, but as few as possible
  (x)        a group with a number, counted by its opening bracket from 1        (?:x)  brackets only
  \1 ... \9  the text that the group matched last"""
import os, sys


# ---------------------------------------------------------------- PART 1: from text to tree
def parse(pattern):
    r"""The tree of a pattern, made of tuples:
      ("set", negated, ranges)     one character. ranges: a tuple of (first, last) in the order written.
                                   a is ("set", False, (("a", "a"),))   and . is ("set", True, (("\n", "\n"),))
                                   \d is (("0", "9"),)    \w is (("0", "9"), ("A", "Z"), ("_", "_"), ("a", "z"))
                                   \s is ((" ", " "), ("\t", "\r"))     Inside [...] they add their ranges.
      ("cat", [nodes])             one after the other. Nothing at all is ("cat", []). A single node stands alone.
      ("alt", [nodes])             two or more alternatives
      ("rep", node, low, high, greedy)     high is None if there is no limit
      ("group", number, node)      (?:x) gives just the node of x, and isn't merged into a cat around it
      ("begin",)  ("end",)  ("ref", number)
    Raise ValueError if the pattern makes no sense: brackets that don't match, a repetition of nothing, of ^ or $, or
    of a repetition (a** and also a*+), [] or [^], a range backwards or with a class at one end, {3,2}, a { or } that
    is no counter, more than 1000, a \ at the end or before another letter, or a reference to a group that isn't
    closed yet. A ] alone is a character. So is - outside of brackets."""
    return ("cat", [])  # TODO


# ---------------------------------------------------------------- PART 2: by trying
def search_back(pattern, text, start=0):
    r"""The first match in text[start:], or None. The result is a list: [(from, to) of the match, then the same for each
    group, or None for a group that took no part]. ^ is still the beginning of the whole text, not of start.
    Which match is the first?
    - The one that begins furthest left.
    - Among those: try x|y with x before y, a greedy repetition with one more round before stopping, and a
      reluctant one with stopping before one more round. The first way that leads to the end of the pattern counts.
    A group keeps the text of its last round. What a failed attempt stored in groups must be undone.
    A reference to a group that has matched nothing yet fails. A round of a repetition that uses no characters must
    not be repeated for ever.
    Texts are short here (up to 40 characters), and this version may be slow."""
    return None  # TODO


# ---------------------------------------------------------------- PART 3: all ways at once
def search(pattern, text, start=0):
    r"""The same result as search_back, but in one pass over the text. For a pattern of size m and a text of length n the
    work grows with m times n, whatever the pattern is. Texts may have 100,000 characters.
    Turn the tree into a program with a few kinds of instructions, and keep an ordered list of the places in it that
    can be reached at the present character, each at most once.
    Raise ValueError for a pattern with a reference: this method can't do it."""
    return None  # TODO


# ---------------------------------------------------------------- PART 4: an automaton that grows, and grep
class Dfa:
    r"""Says only whether a pattern matches somewhere. A state is a set of places in the program. States and the steps
    between them are computed when they are needed for the first time, and then looked up.
    self.built counts how many steps were computed. self.states is the number of states that are kept. It never
    exceeds limit. If there is no room for a new state, throw all away and go on from the present one."""

    def __init__(self, pattern, limit=500):
        self.built = 0
        self.states = 0
        # TODO

    def matches(self, text):
        return False  # TODO


def grep(args, stdin=""):
    r"""Do what grep does with these arguments. Returns (status, output).
      [options] pattern [files]          without files, search stdin
      -o               print only the parts that match, each on its own line, and no empty ones
      -v               print the lines that don't match (with -o: nothing, but the status is as usual)
      -c               print only the number of lines
      -r               search all files in the given folders, at any depth, in the order of their sorted paths
      --color=always   put \033[01;31m before each part that matches, and \033[m after it
    With more than one file, or with -r, each line begins with the file's path and a colon.
    To find all parts: search from the end of the last match. After an empty match, go on one character further.
    A line ends at \n. A last line without \n counts, and is printed with one.
    Status: 0 if a line was selected, 1 if none, 2 if the pattern is wrong or a file doesn't exist. In that case the
    output is empty. Decide which lines match with Dfa if the pattern has no reference, and with search_back if it has."""
    return 1, ""  # TODO


# ---------------------------------------------------------------- given
def show(node, depth=0):
    """Print a tree, one node on each line."""
    pad = "  " * depth
    if node[0] in ("cat", "alt"):
        print(pad + node[0])
        for x in node[1]: show(x, depth + 1)
    elif node[0] == "rep": print(pad + "rep", *node[2:]); show(node[1], depth + 1)
    elif node[0] == "group": print(pad + "group", node[1]); show(node[2], depth + 1)
    else: print(pad + " ".join(map(repr, node)))


if __name__ == "__main__":
    status, out = grep(sys.argv[1:], "" if sys.stdin.isatty() else sys.stdin.read())
    sys.stdout.write(out)
    sys.exit(status)
