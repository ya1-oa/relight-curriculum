"""toollab: the tools under everything else (module F1). Following MIT's Missing Semester (2026): the shell,
version control, debugging and profiling. Run `python3 check_toollab.py 1` (or 2, 3, all).
Everything marked TODO is yours. Standard library only."""
import hashlib


# ---------------------------------------------------------------- PART 1: Git's data model
# An object's id is the SHA-1, in hex, of a header and the content:  b"<type> <length in bytes>\0" + content
def blob_id(data):
    """The id Git gives a file with these bytes."""
    return ""  # TODO


def tree_id(tree):
    """The id of a directory. tree maps names to bytes (a file) or to another such dict (a directory).
    The content of a tree object is one entry after another:  b"<mode> <name>\0" + the 20 raw bytes of the id.
    The mode is 100644 for a file and 40000 for a directory. Entries are sorted by name as bytes, except that
    a directory sorts as if its name ended in "/"."""
    return ""  # TODO


def commit_id(tree, parents, who, message):
    """The id of a commit. tree and parents are ids. who is like "Ada <ada@example.com> 1700000000 +0000", used as
    author and as committer. The content is these lines, each ended by a newline: "tree <id>", one "parent <id>"
    for each parent, "author <who>", "committer <who>", an empty line; then the message as it is."""
    return ""  # TODO


def merge_bases(parents, a, b):
    """The best common ancestors of commits a and b, as a set: commits that both can reach, leaving out any that
    another common ancestor can reach. A commit reaches itself. parents maps a commit to the list of its parents."""
    return set()  # TODO


def merge(base, ours, theirs):
    """Three-way merge of snapshots. Each is a dict from path to content; a missing path means no such file.
    If only one side changed a path since base, take that side. If both made the same change, take it.
    Otherwise it is a conflict: keep our version. Return (merged snapshot, sorted list of conflicting paths)."""
    return {}, []  # TODO


def revert(head, commit, parent):
    """Undo one old commit on top of head: snapshots of the current state, of the commit, and of its parent.
    Return the same pair as merge. One call to merge is enough: which snapshot is the base?"""
    return {}, []  # TODO


# ---------------------------------------------------------------- PART 2: what a shell does with a command
class Shell:
    """programs maps a name to a function (args, stdin) -> (stdout, stderr, status); all text is str.
    files maps a file name to its text. Both survive between commands.

    A command is one of
      ("cmd", name, args, redirects)   ("pipe", [cmd, cmd, ...])   ("not", x)     which is  ! x
      ("and", x, y)   which is  x && y        ("or", x, y)   which is  x || y     ("seq", [x, y, ...])  x; y; ...
    redirects is a list, applied from left to right before the program starts:
      (">", file)  (">>", file)  ("<", file)  ("2>", file)  ("2>&1",)
    "2>&1" sends errors wherever output is going at that moment. ">" and "2>" empty the file at once.
    Left out, compared with bash: a program isn't killed when the next one in a pipe stops reading, and two
    redirects to one file take turns instead of overwriting each other."""

    def __init__(self, programs, files=None, pipefail=False, errexit=False):
        self.programs, self.files = programs, files if files is not None else {}
        self.pipefail, self.errexit = pipefail, errexit
        self.out, self.err = "", ""  # what reached the terminal on standard output and on standard error

    def run(self, x):
        """Run a command and return its exit status, adding to self.out and self.err.
        - An unknown program has status 127 and the error "<name>: command not found\\n".
        - "<" with a missing file: the program doesn't run, the status is 1, and the error is
          "<file>: No such file or directory\\n", sent wherever errors are going at that moment. Redirects
          after it are not applied.
        - In a pipe, output goes to the next program's input unless redirected; errors do not. Every program runs.
          The status is the last program's, or with pipefail the last status that isn't 0.
        - With errexit (set -e), "seq" stops after a command that fails, unless it is a "not", or an "and"/"or"
          in which a part other than the last one failed. A "seq" only appears at the top."""
        return 0  # TODO


# ---------------------------------------------------------------- PART 3: finding the fault, finding the cost
def first_bad(n, is_bad):
    """Commits 0 to n-1 in order; 0 is known to be good and n-1 known to be bad, and once bad, always bad.
    Return the first bad one, testing as few as possible: at most ceil(log2(n - 1)) calls to is_bad."""
    return n - 1  # TODO


def shrink(items, fails):
    """fails(items) is True. Return a shorter list, in the same order, that still fails and from which no single
    item can be removed without fails becoming False."""
    return list(items)  # TODO


def profile(samples):
    """samples are call stacks from a sampling profiler, each a tuple of names from the outermost to the innermost.
    Return {name: (self, total)}: in how many samples it was innermost, and in how many it was on the stack at
    all. A function that calls itself still counts once in a sample. Empty stacks count for nobody."""
    return {}  # TODO
