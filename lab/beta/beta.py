# beta: information, gates, the Beta and its cache
#
# Four parts following MIT 6.004 Computation Structures (Spring 2017). The Residency uses it in module F1.
# Fill in every function marked TODO. Run the checker next to this file:  python3 check_beta.py 1   (or 2, 3, 4, all)
import math

# ================================================================ part 1: information (6.004 lecture 1)

def entropy(p):
    """p maps each symbol to its probability. Return the entropy H = sum of p * log2(1/p), in bits."""
    raise NotImplementedError('TODO: entropy')

def huffman(p):
    """p maps each symbol to its probability (at least two symbols). Return a dict mapping each symbol to its
    codeword, a string of '0' and '1', built by Huffman's algorithm: repeatedly join the two least likely
    subtrees. Ties may be broken any way you like."""
    raise NotImplementedError('TODO: huffman')

def hd_min(words):
    """words is a list of equal-length bit strings. Return the minimum Hamming distance over all pairs."""
    raise NotImplementedError('TODO: hd_min')

def detects_corrects(words):
    """Return (errors detected, errors corrected) for a code whose codewords are words."""
    raise NotImplementedError('TODO: detects_corrects')

def to_twos(x, n):
    """Return the n-bit two's complement encoding of the integer x as an unsigned int in [0, 2**n).
    Raise OverflowError if x does not fit in n bits."""
    raise NotImplementedError('TODO: to_twos')

def from_twos(u, n):
    """Return the integer whose n-bit two's complement encoding is the unsigned int u."""
    raise NotImplementedError('TODO: from_twos')

# ================================================================ part 2: gates and the ALU (lectures 4-6, 9)
# Every gate below must be built from nand() alone: no Python and/or/not/^/+ on bits. The checker swaps nand()
# for a counting version and for a broken one, so a gate that does not go through nand() is caught.
# Bits are the ints 0 and 1. A 32-bit word passed to add32 is a list of 32 bits, least significant first.

def nand(a, b):
    return 0 if a and b else 1

def NOT(a):
    """One NAND."""
    raise NotImplementedError('TODO: NOT')

def AND(a, b):
    """Two NANDs."""
    raise NotImplementedError('TODO: AND')

def OR(a, b):
    """Three NANDs (De Morgan)."""
    raise NotImplementedError('TODO: OR')

def XOR(a, b):
    """Four NANDs."""
    raise NotImplementedError('TODO: XOR')

def MUX(s, a, b):
    """Return a when s is 0 and b when s is 1. Four NANDs."""
    raise NotImplementedError('TODO: MUX')

def full_adder(a, b, c):
    """Return (sum, carry out) of three bits."""
    raise NotImplementedError('TODO: full_adder')

def add32(A, B, cin):
    """Ripple-carry adder. A and B are lists of 32 bits, least significant first. Return (S, carry out)."""
    raise NotImplementedError('TODO: add32')

def bits(x):
    return [(x >> i) & 1 for i in range(32)]

def word(B):
    return sum(b << i for i, b in enumerate(B))

ALU_FNS = ('ADD', 'SUB', 'CMPEQ', 'CMPLT', 'CMPLE', 'AND', 'OR', 'XOR', 'XNOR', 'SHL', 'SHR', 'SRA')

def alu(fn, a, b):
    """The Beta's ALU. a and b are unsigned 32-bit ints; fn is one of ALU_FNS. Return (result, z, v, n) where
    result is an unsigned 32-bit int and z, v and n are the flags of the adder's output for a - b (for SUB and the
    comparisons) or a + b (for ADD); for the other functions return the flags of a - b.
    Build it from gates: the adder with B inverted and a carry in of 1 subtracts; CMPEQ is Z, CMPLT is N xor V,
    CMPLE is Z or (N xor V); a shift moves by the low five bits of b, through five stages of MUXes
    (by 1, 2, 4, 8 and 16). The only Python arithmetic allowed is in bits() and word()."""
    raise NotImplementedError('TODO: alu')

# ================================================================ part 3: the Beta (lectures 9-13)
# Byte addresses, 32-bit words, memory word-addressed by address >> 2 (the low two bits of an address are
# ignored). R31 always reads as zero and writes to it are discarded. The supervisor bit is left out.
# The assembler below is given: it encodes instructions exactly as the 6.004 ISA summary does.

OPC = {'LD': 0x18, 'ST': 0x19, 'JMP': 0x1B, 'BEQ': 0x1C, 'BNE': 0x1D, 'LDR': 0x1F,
       'ADD': 0x20, 'SUB': 0x21, 'MUL': 0x22, 'DIV': 0x23, 'CMPEQ': 0x24, 'CMPLT': 0x25, 'CMPLE': 0x26,
       'AND': 0x28, 'OR': 0x29, 'XOR': 0x2A, 'XNOR': 0x2B, 'SHL': 0x2C, 'SHR': 0x2D, 'SRA': 0x2E}
for _k in ('ADD', 'SUB', 'MUL', 'DIV', 'CMPEQ', 'CMPLT', 'CMPLE', 'AND', 'OR', 'XOR', 'XNOR', 'SHL', 'SHR', 'SRA'):
    OPC[_k + 'C'] = OPC[_k] + 0x10
OPNAME = {v: k for k, v in OPC.items()}
R31, XP, SP, LP, BP = 31, 30, 29, 28, 27
ILLOP = 0x4          # where an illegal instruction jumps; XP holds the address of the instruction after it

def enc_op(op, ra, rb, rc): return (OPC[op] << 26) | (rc << 21) | (ra << 16) | (rb << 11)
def enc_opc(op, ra, lit, rc):
    if not -32768 <= lit < 32768: raise ValueError(f'literal {lit} does not fit in 16 bits')
    return (OPC[op] << 26) | (rc << 21) | (ra << 16) | (lit & 0xFFFF)

class Asm:
    """A tiny UASM. Methods append instructions; label('x') marks the current address; a branch target may be a
    label name, resolved by assemble(). Macros as in 6.004's beta.uasm: BR, CMOVE, MOVE, PUSH, POP, ALLOCATE,
    DEALLOCATE, HALT."""
    def __init__(self, origin=0):
        self.origin = origin; self.items = []; self.labels = {}
    def here(self): return self.origin + 4 * len(self.items)
    def label(self, name): self.labels[name] = self.here(); return self
    def word(self, w): self.items.append(('word', w)); return self
    def op(self, name, ra, rb, rc): return self.word(enc_op(name, ra, rb, rc))
    def opc(self, name, ra, lit, rc): self.items.append(('opc', name, ra, lit, rc)); return self
    def __getattr__(self, name):
        if name.endswith('C') and name in OPC and name not in ('JMP',): return lambda ra, lit, rc: self.opc(name, ra, lit, rc)
        if name in OPC and name not in ('LD', 'ST', 'JMP', 'BEQ', 'BNE', 'LDR'): return lambda ra, rb, rc: self.op(name, ra, rb, rc)
        raise AttributeError(name)
    def LD(self, ra, lit, rc): return self.opc('LD', ra, lit, rc)
    def ST(self, rc, lit, ra): return self.opc('ST', ra, lit, rc)
    def JMP(self, ra, rc=R31): return self.op('JMP', ra, 0, rc)
    def BEQ(self, ra, target, rc=R31): self.items.append(('br', 'BEQ', ra, target, rc)); return self
    def BNE(self, ra, target, rc=R31): self.items.append(('br', 'BNE', ra, target, rc)); return self
    def LDR(self, target, rc): self.items.append(('br', 'LDR', 31, target, rc)); return self
    def BR(self, target, rc=R31): return self.BEQ(R31, target, rc)
    def CMOVE(self, c, rc): return self.ADDC(R31, c, rc)
    def MOVE(self, ra, rc): return self.ADD(ra, R31, rc)
    def PUSH(self, r): return self.ADDC(SP, 4, SP).ST(r, -4, SP)
    def POP(self, r): return self.LD(SP, -4, r).SUBC(SP, 4, SP)
    def ALLOCATE(self, k): return self.ADDC(SP, 4 * k, SP)
    def DEALLOCATE(self, k): return self.SUBC(SP, 4 * k, SP)
    def HALT(self): return self.word(0)
    def assemble(self):
        out = []
        for i, it in enumerate(self.items):
            pc = self.origin + 4 * i
            if it[0] == 'word': out.append(it[1] & 0xFFFFFFFF)
            elif it[0] == 'opc':
                _, name, ra, lit, rc = it
                out.append(enc_opc(name, ra, self.labels[lit] if isinstance(lit, str) else lit, rc))
            else:
                _, name, ra, t, rc = it
                addr = self.labels[t] if isinstance(t, str) else t
                out.append(enc_opc(name, ra, (addr - pc - 4) // 4, rc))
        return out

class Halt(Exception): pass

class Beta:
    """mem_words words of memory, all zero. on_access, if given, is called as on_access(kind, addr, write) for
    every memory access: kind 'i' for each instruction fetch, 'd' for each LD, ST and LDR, with the byte address
    (low two bits cleared) and whether it writes."""
    def __init__(self, mem_words=1 << 16, on_access=None):
        self.mem = [0] * mem_words; self.reg = [0] * 32; self.pc = 0; self.on_access = on_access; self.steps = 0
    def load(self, words, origin=0):
        for i, w in enumerate(words): self.mem[(origin >> 2) + i] = w & 0xFFFFFFFF
    def read(self, addr):  return self.mem[(addr & 0xFFFFFFFF) >> 2]
    def write(self, addr, v): self.mem[(addr & 0xFFFFFFFF) >> 2] = v & 0xFFFFFFFF
    def get(self, r): return 0 if r == 31 else self.reg[r]
    def set(self, r, v):
        if r != 31: self.reg[r] = v & 0xFFFFFFFF

    def step(self):
        """Fetch, decode and execute one instruction. A word of 0 is HALT: raise Halt without changing anything
        but the access record. Any other opcode not in OPC is illegal: set XP to PC + 4 and jump to ILLOP.
        DIV truncates toward zero, as C does. Shifts use the low five bits of the second operand."""
        raise NotImplementedError('TODO: Beta.step')

    def run(self, max_steps=10 ** 6):
        try:
            for _ in range(max_steps): self.step()
        except Halt:
            return self
        raise RuntimeError(f'no HALT within {max_steps} steps')

def fib_procedure(asm):
    """Append to asm a procedure labelled 'fib' that returns fib(n) in R0 (fib(0) = 0, fib(1) = 1) and calls
    itself recursively, following 6.004's calling convention exactly: the caller pushes the argument and calls
    with BR(fib, LP); fib saves LP and BP, sets BP to SP, reads its argument at BP - 12, saves every other
    register it uses and restores it, and returns with R0 holding the result and SP, BP and every register
    but R0 as it found them."""
    raise NotImplementedError('TODO: fib_procedure')

# ================================================================ part 4: caches (lecture 14)

class Cache:
    """A cache of total_words data words in blocks of block_words words, ways-way set-associative with LRU
    replacement (ways = 1 is direct-mapped; ways = total_words // block_words is fully associative). Addresses
    are 32-bit byte addresses. Writes allocate on a miss. With write_back, a write marks the line dirty and memory
    is written only when a dirty line is evicted or flushed; without it (write-through) every write goes to memory.
    Keep these counts: hits, misses, mem_writes (one per block written back, or one per write when writing
    through), fills (one per block brought in)."""
    def __init__(self, total_words, block_words, ways, write_back=True):
        self.total_words, self.block_words, self.ways, self.write_back = total_words, block_words, ways, write_back
        self.hits = self.misses = self.mem_writes = self.fills = 0

    def fields(self, addr):
        """Return (tag, index, offset) for a byte address: offset is the word within the block (byte offset
        dropped), index is the set, tag is the rest."""
        raise NotImplementedError('TODO: Cache.fields')

    def access(self, addr, write=False):
        """Look up addr, updating LRU state and the counts. Return True on a hit."""
        raise NotImplementedError('TODO: Cache.access')

    def flush(self):
        """Write back every dirty line and mark it clean. Return how many were written."""
        raise NotImplementedError('TODO: Cache.flush')
