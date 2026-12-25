# startlab: bits and bytes, three ways to search, and a robot
#
# Three parts, after CS50's opening lecture (Harvard, fall 2025) and the Karel reader of Stanford's Code in Place.
# The Residency uses it in S1. Fill in every TODO. Then run the checker beside this file:
#   python3 check_startlab.py 1          (or 2, 3, all)

# ================================================================ part 1: the same bytes, many meanings
DIGITS = '0123456789ABCDEF'

def to_base(n, base, width=1):
    """The whole number n (0 or more) written in the given base, from 2 to 16, as a string. Put zeros in front until it has at
    least `width` digits. to_base(5, 2, 8) is '00000101' and to_base(255, 16) is 'FF'. Don't use bin, hex, oct or format."""
    raise NotImplementedError('TODO: to_base')

def from_base(text, base):
    """The number that `text` stands for in the given base. Small letters count like capital ones. Raise ValueError if the text
    is empty or contains anything that isn't a digit of this base. Don't use int(text, base)."""
    raise NotImplementedError('TODO: from_base')

def utf8(code):
    """The bytes, as a list of numbers from 0 to 255, that UTF-8 uses for the character with this number (0 to 0x10FFFF). The
    table in the lesson shows the four patterns. Don't use encode."""
    raise NotImplementedError('TODO: utf8')

def hexdump(data):
    """Lines that show the bytes in `data`, in exactly the form of the Unix command `hexdump -C -v`. Each line shows 16 bytes:
    the position of the first one with 8 hexadecimal digits, two spaces, the bytes with two small hexadecimal digits each and a
    space between them, with one more space after the eighth, two spaces, and the text between two bars, with a dot for each byte
    that isn't between 32 and 126. A short last line is filled with spaces so that the bars stay in line. After the bytes comes
    a line with only the total number of bytes, as 8 digits. No data gives no lines at all."""
    raise NotImplementedError('TODO: hexdump')

# ================================================================ part 2: three ways to search
# A book has pages 0 to n - 1, with one name on each, in alphabetical order, and no name twice. You can't see the names. You may
# call look(i), which gives the name on page i. The checker counts your calls, and page numbers that don't exist are an error.
# Each function returns the page of the name, or None if the name isn't in the book.

def page_by_page(look, n, name):
    """From the first page on, one after the other. Stop as soon as the answer is clear, also if the name is missing."""
    raise NotImplementedError('TODO: page_by_page')

def two_at_a_time(look, n, name):
    """Look at every second page. If you have gone past the name, go back one page. At most n // 2 + 2 looks."""
    raise NotImplementedError('TODO: two_at_a_time')

def tear_in_half(look, n, name):
    """Look in the middle, and keep the half that can still contain the name. For n = 1,000 at most 10 looks, and in general no
    more than the number of times you can halve n (rounding down) until nothing is left."""
    raise NotImplementedError('TODO: tear_in_half')

# ================================================================ part 3: a robot
class Stuck(Exception):
    """The robot was told to do something that is impossible."""

class Robot:
    """Given. A robot after Stanford's Karel. It lives on a grid with walls around it. Its place is (column, row), and (1, 1) is
    in the lower left corner. It starts there, facing east, with an empty bag. `beepers` maps places to numbers."""
    def __init__(self, columns, rows, beepers=None):
        self.columns, self.rows, self.beepers = columns, rows, dict(beepers or {})
        self.x, self.y, self.dx, self.dy, self.bag, self.steps = 1, 1, 1, 0, 0, 0
    def front_is_clear(self): return 1 <= self.x + self.dx <= self.columns and 1 <= self.y + self.dy <= self.rows
    def beepers_present(self): return self.beepers.get((self.x, self.y), 0) > 0
    def beepers_in_bag(self): return self.bag > 0
    def move(self):
        if not self.front_is_clear(): raise Stuck('move: there is a wall in front of the robot')
        self.x += self.dx; self.y += self.dy; self.steps += 1
    def turn_left(self): self.dx, self.dy = -self.dy, self.dx
    def pick_beeper(self):
        if not self.beepers_present(): raise Stuck('pick_beeper: there is no beeper here')
        self.beepers[self.x, self.y] -= 1; self.bag += 1
    def put_beeper(self):
        if not self.bag: raise Stuck('put_beeper: the bag is empty')
        self.beepers[self.x, self.y] = self.beepers.get((self.x, self.y), 0) + 1; self.bag -= 1

# Use only the robot's methods: don't read or change its variables.

def turn_right(r):
    """Before: anything. After: the same place, facing 90 degrees to the right of where it faced."""
    raise NotImplementedError('TODO: turn_right')

def move_to_wall(r):
    """Before: anything. After: the robot has gone forward until it stands in front of a wall, facing the same way."""
    raise NotImplementedError('TODO: move_to_wall')

def lay_row(r):
    """Before: the robot is at the left end of a row, facing east, with enough beepers in its bag. After: there is one more beeper
    on every place of the row, also on the last one, and the robot stands at the right end."""
    raise NotImplementedError('TODO: lay_row')

def collect_tower(r):
    """Before: the robot is in the bottom row, facing east. On this column there may be a tower: beepers on every place from the
    bottom row up to some height, one or more on each. After: the beepers of the tower are in the bag, and the robot is where it
    was, facing east. A tower may reach the top wall, and there may be none."""
    raise NotImplementedError('TODO: collect_tower')

def tidy(r):
    """Before: the robot is at (1, 1), facing east, with an empty bag, and there are towers on some columns. After: all beepers lie
    on the last place of the bottom row, and the robot is back at (1, 1), facing east."""
    raise NotImplementedError('TODO: tidy')
