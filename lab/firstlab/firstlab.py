# firstlab: from the first function to a tool that you can publish
#
# Three parts, after CS50's lecture on C (Harvard, fall 2025) and the Python Reader of Stanford's Code in Place.
# The Residency uses it in S2. Fill in every TODO. Then run the checker beside this file:
#   python3 check_firstlab.py 1          (or 2, 3, all)

# ================================================================ part 1: values and decisions
def store(n, bits, signed=False):
    """What a variable with this many bits holds after you store the whole number n in it. Only the last `bits` bits are kept, so
    store(256, 8) is 0. If signed is true, the upper half of the patterns stands for negative numbers: store(200, 8, True) is -56,
    since 200 - 256 = -56."""
    raise NotImplementedError('TODO: store')

def cents(text):
    """An amount such as '12.34' as a whole number of cents, 1234. Spaces around it are allowed. There is at least one digit before
    the point. The point may be missing. After a point there are one or two digits, so '12.3' is 1230. Digits are 0 to 9 only.
    Anything else raises ValueError. Don't use float."""
    raise NotImplementedError('TODO: cents')

def days_in_month(year, month):
    """28, 29, 30 or 31. A year is a leap year if it can be divided by 4. The exceptions are years that can be divided by 100: they
    are leap years only if they can also be divided by 400. A month outside 1 to 12 raises ValueError."""
    raise NotImplementedError('TODO: days_in_month')

def ask_until(ask, good, tries):
    """Call ask() and return its answer if good(answer) is true. Otherwise ask again. After `tries` bad answers return None. Never
    ask more often than necessary, and test every answer once."""
    raise NotImplementedError('TODO: ask_until')

# ================================================================ part 2: text, lists and dictionaries
def count_text(text):
    """(lines, words, bytes), as the Unix command wc counts them: the number of newline characters, the number of pieces between
    white space, and the number of bytes in UTF-8."""
    raise NotImplementedError('TODO: count_text')

def words(text):
    """The words in a text, in order, in small letters. A word is a run of letters (c.isalpha() is true). An apostrophe ' belongs to
    the word if there is a letter directly before and directly after it. "Don't stop, it's 5 o'clock!" gives
    ["don't", 'stop', "it's", "o'clock"]."""
    raise NotImplementedError('TODO: words')

def top(items, n):
    """The n most frequent items as a list of (item, count), the most frequent first. Items with the same count stand in
    alphabetical order. Go through the items once: with 200,000 items and 50,000 different ones this has to be quick."""
    raise NotImplementedError('TODO: top')

def bars(pairs, width):
    """A bar chart as a list of lines, one for each (label, count). The labels are filled with spaces on the left to the length of
    the longest one. Then come a space, the bar of '#', a space and the count. The largest count gets `width` signs. The others get
    count * width // largest, but at least one. Counts are 1 or more. No pairs give no lines."""
    raise NotImplementedError('TODO: bars')

# ================================================================ part 3: the tool
class Usage(Exception):
    """The command was called in a wrong way. The text says what is wrong."""

def options(args):
    """Read the words after the command's name: tally [-n COUNT] [-w WIDTH] [FILE ...]. Return (n, width, files). Without options n
    is 10 and width is 40. COUNT and WIDTH are whole numbers from 1 up, written with the digits 0 to 9 only. If an option comes twice,
    the last one counts. Options may also stand after files. After the word -- everything is a file. A single - is a file too.
    Any other word that begins with -, an option without its number and a bad number raise Usage."""
    raise NotImplementedError('TODO: options')

def tally(args, stdin, stdout, stderr, read):
    """The whole tool. Count the words of all files together and write the chart of the most frequent ones to stdout, each line with a
    newline at its end. Without files, or for the file -, read from stdin with stdin.read(). read(name) gives the text of a file, or
    raises OSError. A file that can't be read gives the line 'tally: NAME: cannot read' on stderr, and the others still count.
    Return the exit status: 0 if all went well, 1 if a file couldn't be read, 2 after a wrong call. A wrong call writes one line that
    begins with 'tally: ' to stderr, and nothing to stdout, and reads nothing."""
    raise NotImplementedError('TODO: tally')

def read_file(name):
    """Given. The text of a file. Bytes that aren't UTF-8 become the replacement character."""
    with open(name, encoding='utf-8', errors='replace') as f: return f.read()

if __name__ == '__main__':
    import sys
    sys.exit(tally(sys.argv[1:], sys.stdin, sys.stdout, sys.stderr, read_file))
