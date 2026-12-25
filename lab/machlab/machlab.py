# machlab: gates that take time, machines with states, a pipeline, and shared memory
#
# Four parts after MIT 6.004 Computation Structures (Spring 2017):
#   1  gates take time                    lectures 3 and 4
#   2  clocks, states and pipelines       lectures 5 to 7
#   3  a compiler and a pipelined Beta    lectures 11 and 15
#   4  sharing one memory and one CPU     lectures 16, 18 and 21
# The Residency uses it in F1b. Fill in every TODO. Then run the checker beside this file:
#   python3 check_machlab.py 1          (or 2, 3, 4, all)

# ================================================================ part 1: gates take time
# A circuit is a dict: name -> (inputs, tcd, tpd). inputs is a list of names. A name that isn't a key of the dict is an
# input of the circuit. There are no cycles. tcd: after a change at a gate's input, its old output holds at least that long.
# tpd: once all inputs are valid, the output is valid after at most that time.

def delays(circuit, out):
    """(tcd, tpd) from the inputs of the circuit to the gate `out`. Linear time. A path may have 5,000 gates."""
    raise NotImplementedError('TODO: delays')

# A function of n bits is given by n and the set of the rows (0 .. 2**n - 1) with the output 1. A term is a string of n
# characters, the highest bit first: '1' and '0' ask for this value, and '-' leaves the bit out. For n = 3, '1-0' covers the
# rows 4 and 6. A sum of products is a list of terms: its output is 1 where at least one term covers the row.

def covers(term, row):
    """Given. Does the term cover the row?"""
    return all(c == '-' or int(c) == row >> i & 1 for i, c in enumerate(reversed(term)))

def primes(n, ones):
    """The set of all prime implicants: the terms that cover only rows in `ones`, and stop doing so as soon as any of their
    letters is left out. n <= 8. An empty set of rows has none."""
    raise NotImplementedError('TODO: primes')

def smallest_sum(n, ones):
    """A sum of products that is 1 exactly on `ones`, with as few terms as possible, and among those with as few letters
    (characters other than '-') as possible. n <= 4."""
    raise NotImplementedError('TODO: smallest_sum')

def glitches(n, terms):
    """Where the output of this sum of products may drop to 0 for a moment although it should stay 1: the set of the pairs
    (x, y) of rows, x < y, that differ in one bit, both have the output 1, and share no term that covers both."""
    raise NotImplementedError('TODO: glitches')

# ================================================================ part 2: clocks, states and pipelines

def fastest_clock(regs, paths):
    """regs: name -> (tcd, tpd, tsetup, thold), all registers on the same clock. paths: a list of (from, to, tcd, tpd) for the
    logic between two registers. Return (period, bad): the smallest period that all paths allow, and the list of the places
    in `paths` where the hold time is violated. No period can repair those."""
    raise NotImplementedError('TODO: fastest_clock')

# A Moore machine is a list of states (output, next state on input 0, next state on input 1). It starts in state 0. Its output
# can be seen before the first input and after each one.

def smallest(machine):
    """A machine with as few states as possible that nobody can tell apart from this one by its outputs."""
    raise NotImplementedError('TODO: smallest')

def tell_apart(a, b):
    """A shortest sequence of inputs, such as '0110', after which the two machines show different outputs ('' if they
    already do at the start). None if there is none."""
    raise NotImplementedError('TODO: tell_apart')

def pipeline(parts, period):
    """parts: name -> (tpd, inputs), without cycles. Names in inputs that aren't keys are inputs of the whole circuit. Put each
    part into a stage 1, 2, ... so that an input never comes from a later stage, and no path inside one stage takes longer than
    period. Registers stand wherever a value passes into a later stage, and here they take no time. Use as few stages as
    possible: return name -> stage. None if one part alone is too slow."""
    raise NotImplementedError('TODO: pipeline')

# ================================================================ part 3: a compiler and a pipelined Beta
# An expression is a whole number, the name of a variable, or (op, left, right) with op in '+', '-', '*', '<', '<=', '=='.
# The comparisons give 1 or 0. A statement is one of
#   ('=', name, expression)      ('if', expression, [statements], [statements])      ('while', expression, [statements])
# where every value except 0 counts as true. The machine has the registers 0 to 31, and 31 is always 0. Its instructions are
#   ('CMOVE', number, rc)        ('LD', name, rc)        ('ST', rc, name)
#   ('ADD', ra, rb, rc)          and the same with SUB, MUL, CMPLT, CMPLE, CMPEQ
#   ('BEQ', ra, label)           ('BNE', ra, label)      ('label', label)     a label is any string and takes no time
# Variables live in memory. Everything wraps around at 32 bits, as in F1. The program ends after its last instruction.

def compile_program(statements):
    """The list of instructions. Expressions are at most 20 levels deep. Each pass of a while loop executes one branch only
    (not counting branches in its body)."""
    raise NotImplementedError('TODO: compile_program')

# The pipeline of lecture 15 has five stages: IF, RF, ALU, MEM, WB. Registers are read in RF and written at the end of WB, so
# that they can be read in the next cycle. An instruction whose operands aren't ready waits in RF, and the ones behind it wait
# too. With bypassing, a result can be read in RF as soon as it exists: that of an 'alu' while its instruction is in ALU, MEM or
# WB, and that of a 'load' while it is in WB. A 'taken' branch is recognised in RF. The instruction fetched behind it is
# thrown away, and the right one is fetched in the next cycle. If a branch writes a register, that works as with 'alu'.
# An executed instruction is (kind, reads, writes): kind is 'alu', 'load', 'store', 'branch' or 'taken', reads a list of
# registers, and writes a register or None. Register 31 is always ready.

def cycles(trace, bypass):
    """How many cycles the instructions of the trace take, from the fetch of the first to the WB of the last. An empty trace
    takes 0."""
    raise NotImplementedError('TODO: cycles')

def reorder(block):
    """block is a trace without branches, at most 7 instructions. Return the order (a list of places) that takes the fewest
    cycles with bypassing and computes the same: every read gets the value from the same instruction as before, each register
    ends with the same writer, and loads and stores keep their order among each other, except that two loads may swap."""
    raise NotImplementedError('TODO: reorder')

# ================================================================ part 4: sharing one memory and one CPU

class VirtualMemory:
    """Pages of 2**page_bits bytes, `frames` frames of physical memory, all empty at the start, and a TLB with tlb_size
    entries. A page table says for each virtual page in which frame it is. Empty frames are used first, in the order 0, 1, 2, ...
    When none is empty, the page that was used longest ago leaves, and it is written to the disk only if it was changed since
    it came in. The TLB keeps the pages used last, and never one that isn't in memory."""
    def __init__(self, page_bits, frames, tlb_size):
        self.page_bits, self.frames, self.tlb_size = page_bits, frames, tlb_size
        self.faults = self.disk_writes = self.tlb_misses = 0
        # TODO: what else do you need?
    def access(self, address, write=False):
        """The physical address for a virtual one. Keep the three counts: page faults, pages written to the disk, and accesses
        that didn't find their page in the TLB (a page fault is always one of those)."""
        raise NotImplementedError('TODO: access')

def strong_order(tasks):
    """tasks is a list of (period, service, deadline), whole numbers with service <= deadline <= period. A request of each task
    comes at most once per period, at any moment, and has to be finished at most `deadline` later. Priorities are strong: a more
    important task interrupts a less important one at once. Return (order, worst): the places of the tasks from the most to
    the least important, and for each task (in the order of `tasks`) the longest time that it can take from request to end.
    None if no order meets all deadlines."""
    raise NotImplementedError('TODO: strong_order')

class Coherent:
    """n caches in front of one memory, with the protocol MESI. Lines never have to leave for lack of room. For each cache, a
    line is in one state: 'M' (the only copy, and changed), 'E' (the only copy, unchanged), 'S' (others may have it too) or 'I'
    (not there, or invalid). Count: misses, invalidations (how many copies in other caches were made invalid), upgrades (a write
    to a line in state S, which has to be announced although the data is there), and memory_writes (how often a changed line
    was written to memory)."""
    def __init__(self, n):
        self.n = n; self.misses = self.invalidations = self.upgrades = self.memory_writes = 0
        # TODO: what else do you need?
    def state(self, cache, line):
        """'M', 'E', 'S' or 'I'."""
        raise NotImplementedError('TODO: state')
    def read(self, cache, line):
        """The processor of this cache reads. If another cache holds the line changed, it is written to memory first."""
        raise NotImplementedError('TODO: read')
    def write(self, cache, line):
        """The processor of this cache writes. A miss fetches the line first, from memory, where a changed copy in another
        cache is written before. Afterwards there is one copy only."""
        raise NotImplementedError('TODO: write')
