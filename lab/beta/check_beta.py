# Checker for beta. Put it next to beta.py and run:
#   python3 check_beta.py 1          (or 2, 3, 4, or all)
#   python3 check_beta.py all --seed 12345   (repeat a run exactly)
# Needs Python 3.8 or later. Read it after you pass, not before. The randomised checks draw new values, new
# programs and new address traces every run; the gate is ten passing runs in a row with new seeds.
import importlib.util, itertools, math, os, random, sys, time

path = os.environ.get('BETA_PATH', 'beta.py')
spec = importlib.util.spec_from_file_location('beta', os.path.abspath(path)); X = importlib.util.module_from_spec(spec); spec.loader.exec_module(X)
args = sys.argv[1:]; part = next((a for a in args if a in ('1', '2', '3', '4', 'all')), 'all')
SEED = int(args[args.index('--seed') + 1]) if '--seed' in args else int(time.time() * 1000) % 2147483647
print(f'seed {SEED}')
R = random.Random(SEED)
results = []
def check(p, name, fn):
    ok, why = False, ''
    try:
        r = fn(); ok = r is True; why = r if isinstance(r, str) else ''
    except Exception as e:
        why = f'{type(e).__name__}: {e}'
    results.append((p, ok)); print(f"{'pass' if ok else 'FAIL'}  [{p}] {name}" + (f'  -- {why[:220]}' if not ok and why else ''))
def want(p): return part in ('all', str(p))
M32 = 0xFFFFFFFF
def s32(x): x &= M32; return x - (1 << 32) if x >> 31 else x

# ---------------------------------------------------------------- part 1
if want(1):
    def t_entropy():
        for p, h in [({'a': 0.5, 'b': 0.5}, 1.0), ({i: 1 / 8 for i in range(8)}, 3.0), ({'a': 0.5, 'b': 0.25, 'c': 0.125, 'd': 0.125}, 1.75)]:
            if abs(X.entropy(p) - h) > 1e-9: return f'entropy of {p} should be {h}, got {X.entropy(p)}'
        for _ in range(50):
            n = R.randint(2, 12); w = [R.random() for _ in range(n)]; t = sum(w); p = {i: x / t for i, x in enumerate(w)}
            h = -sum(q * math.log(q, 2) for q in p.values())
            if abs(X.entropy(p) - h) > 1e-9: return f'entropy of a random {n}-symbol source is off: {X.entropy(p)} vs {h}'
        return True
    check(1, 'entropy: the worksheet’s cases and random sources', t_entropy)

    def optimal_length(p):
        # brute force over codeword-length vectors that satisfy Kraft's inequality
        syms = sorted(p, key=lambda s: -p[s]); n = len(syms); best = None
        def rec(i, lo, kraft, cost):
            nonlocal best
            if best is not None and cost >= best: return
            if i == n:
                best = cost; return
            for L in range(lo, n):
                k = kraft + 2.0 ** -L
                if k <= 1 + 1e-12: rec(i + 1, L, k, cost + p[syms[i]] * L)
        rec(0, 1, 0.0, 0.0); return best
    def t_huffman():
        cases = [{'A': 0.5, 'B': 0.3, 'C': 0.1, 'D': 0.1}, {'A': 0.6, 'B': 0.1, 'C': 0.1, 'D': 0.1, 'E': 0.1},
                 {'Fastball': 0.34, 'Change-up': 0.14, 'Curveball': 0.08, 'Slider': 0.28, 'Other': 0.16}]
        for _ in range(40):
            n = R.randint(2, 7); w = [R.choice([1, 1, 2, 3, 5, 8, 13]) + R.random() * 0.01 for _ in range(n)]; t = sum(w)
            cases.append({chr(65 + i): x / t for i, x in enumerate(w)})
        for p in cases:
            c = X.huffman(p)
            if set(c) != set(p): return f'the code must have one codeword per symbol: {p}'
            ws = list(c.values())
            if any(not w or set(w) - {'0', '1'} for w in ws): return f'codewords must be non-empty strings of 0 and 1: {c}'
            for a in ws:
                for b in ws:
                    if a is not b and b.startswith(a): return f'not prefix-free: {a} is a prefix of {b} in {c}'
            L = sum(p[s] * len(c[s]) for s in p); opt = optimal_length(p)
            if L > opt + 1e-9: return f'expected length {L:.4f} is above the optimum {opt:.4f} for {p}: that is not Huffman’s algorithm'
        return True
    check(1, 'huffman: prefix-free and as short as any code can be (checked by brute force)', t_huffman)

    def t_hd_twos():
        if X.hd_min(['00000', '11100', '11011', '10111']) != 2: return 'the worksheet’s 5-bit code has minimum distance 2 (11011 and 10111 differ in two places)'
        if X.detects_corrects(['00000', '11100', '11011', '10111']) != (1, 0): return 'distance 2 detects 1 error and corrects none'
        if X.detects_corrects(['000', '111']) != (2, 1) or X.detects_corrects(['00', '11']) != (1, 0): return 'parity and repetition codes'
        for _ in range(30):
            n = R.randint(3, 10); ws = list({''.join(R.choice('01') for _ in range(n)) for _ in range(R.randint(2, 8))})
            if len(ws) < 2: continue
            d = min(sum(x != y for x, y in zip(a, b)) for a, b in itertools.combinations(ws, 2))
            if X.hd_min(ws) != d: return f'hd_min{ws} should be {d}'
        for x, n, u in [(-21, 6, 0b101011), (-51, 8, 0xCD), (-128, 8, 0x80), (127, 8, 0x7F), (0, 1, 0), (-1, 1, 1)]:
            if X.to_twos(x, n) != u: return f'to_twos({x}, {n}) should be {u:#x}'
            if X.from_twos(u, n) != x: return f'from_twos({u:#x}, {n}) should be {x}'
        for x, n in [(128, 8), (-129, 8), (16, 5), (1, 1)]:
            try: X.to_twos(x, n); return f'to_twos({x}, {n}) should raise OverflowError'
            except OverflowError: pass
        if X.from_twos(0xD6, 8) != -42: return 'from_twos(0xD6, 8) is -42'
        for _ in range(200):
            n = R.randint(2, 40); x = R.randint(-(1 << (n - 1)), (1 << (n - 1)) - 1)
            if X.from_twos(X.to_twos(x, n), n) != x or not 0 <= X.to_twos(x, n) < (1 << n): return f'round trip failed for {x} in {n} bits'
        return True
    check(1, 'Hamming distance and two’s complement, including the worksheet’s values', t_hd_twos)

# ---------------------------------------------------------------- part 2
class Counting:
    def __init__(self): self.n = 0
    def __call__(self, a, b):
        self.n += 1; return 0 if a and b else 1
def counted(fn, *a):
    real = X.nand; c = Counting(); X.nand = c
    try: return fn(*a), c.n
    finally: X.nand = real
def broken(fn, *a):
    real = X.nand; X.nand = lambda a, b: 1
    try: return fn(*a)
    finally: X.nand = real

if want(2):
    def t_gates():
        spec = [('NOT', X.NOT, 1, 1, lambda a: 1 - a), ('AND', X.AND, 2, 2, lambda a, b: a & b), ('OR', X.OR, 2, 3, lambda a, b: a | b),
                ('XOR', X.XOR, 2, 4, lambda a, b: a ^ b), ('MUX', X.MUX, 3, 4, lambda s, a, b: b if s else a)]
        for name, fn, k, most, ref in spec:
            for ins in itertools.product((0, 1), repeat=k):
                out, n = counted(fn, *ins)
                if out != ref(*ins): return f'{name}{ins} should be {ref(*ins)}, got {out}'
                if n == 0: return f'{name} must be built from nand(); it called nand() 0 times'
                if n > most: return f'{name} used {n} NANDs; it can be done with {most}'
        for ins in itertools.product((0, 1), repeat=3):
            out, n = counted(X.full_adder, *ins)
            if tuple(out) != (sum(ins) & 1, sum(ins) >> 1): return f'full_adder{ins} should be {(sum(ins) & 1, sum(ins) >> 1)}, got {out}'
            if n == 0: return 'full_adder must be built from gates'
        return True
    check(2, 'NOT, AND, OR, XOR and MUX from NAND in 1, 2, 3, 4 and 4 gates; the full adder', t_gates)

    def t_add32():
        for _ in range(200):
            a, b, c = R.getrandbits(32), R.getrandbits(32), R.randint(0, 1)
            if R.random() < 0.2: a = R.choice([0, M32, 1 << 31, (1 << 31) - 1])
            (S, co), n = counted(X.add32, X.bits(a), X.bits(b), c)
            t = a + b + c
            if X.word(S) != t & M32 or co != t >> 32: return f'add32({a:#x}, {b:#x}, {c}) should be ({t & M32:#x}, {t >> 32})'
            if n < 32 * 5: return f'add32 used only {n} NANDs; a ripple-carry adder of 32 full adders needs far more'
        if broken(X.add32, X.bits(0x1234), X.bits(0x4321), 0) == (X.bits(0x5555), 0): return 'add32 still adds when nand() is broken: it is not built from gates'
        return True
    check(2, 'add32: a ripple-carry adder, built from the gates, on random and edge-case words', t_add32)

    def ref_alu(fn, a, b):
        sub = fn != 'ADD'; xb = (~b & M32) if sub else b; t = a + xb + (1 if sub else 0); s = t & M32
        z, n = int(s == 0), s >> 31; v = int((a >> 31) == (xb >> 31) and (s >> 31) != (a >> 31))
        sa, sb = s32(a), s32(b)
        r = {'ADD': s, 'SUB': s, 'CMPEQ': int(a == b), 'CMPLT': int(sa < sb), 'CMPLE': int(sa <= sb), 'AND': a & b, 'OR': a | b,
             'XOR': a ^ b, 'XNOR': ~(a ^ b) & M32, 'SHL': (a << (b & 31)) & M32, 'SHR': a >> (b & 31), 'SRA': (sa >> (b & 31)) & M32}[fn]
        return r, z, v, n
    EDGE = [0, 1, 2, M32, M32 - 1, 1 << 31, (1 << 31) - 1, (1 << 31) + 1, 0x7FFF, 0x8000, 0xFFFF8000]
    def operands(k):
        for _ in range(k):
            a = R.choice(EDGE) if R.random() < 0.3 else R.getrandbits(32)
            b = R.choice(EDGE) if R.random() < 0.3 else R.getrandbits(32)
            if R.random() < 0.15: b = a
            yield a, b
    def t_alu_arith():
        for fn in ('ADD', 'SUB', 'CMPEQ', 'CMPLT', 'CMPLE'):
            for a, b in operands(120):
                got = tuple(X.alu(fn, a, b)); exp = ref_alu(fn, a, b)
                if fn in ('ADD', 'SUB'):
                    if got != exp: return f'alu({fn}, {a:#x}, {b:#x}) should give (result, z, v, n) = {tuple(hex(e) if i == 0 else e for i, e in enumerate(exp))}, got {got}'
                elif got[0] != exp[0]: return f'alu({fn}, {a:#x}, {b:#x}) should be {exp[0]} (signed {s32(a)} vs {s32(b)}), got {got[0]}'
        if broken(X.alu, 'SUB', 7, 3)[0] == 4: return 'alu still subtracts when nand() is broken: it is not built from gates'
        _, n = counted(X.alu, 'CMPLT', 5, 9)
        if n < 32 * 5: return f'CMPLT used {n} NANDs; it must go through the adder'
        return True
    check(2, 'ALU arithmetic: ADD and SUB with Z, V and N; CMPEQ, CMPLT and CMPLE from the flags, overflow cases included', t_alu_arith)

    def t_alu_logic():
        for fn in ('AND', 'OR', 'XOR', 'XNOR', 'SHL', 'SHR', 'SRA'):
            for a, b in operands(60):
                if fn in ('SHL', 'SHR', 'SRA') and R.random() < 0.7: b = R.randint(0, 31) | (R.getrandbits(27) << 5 if R.random() < 0.3 else 0)
                got = X.alu(fn, a, b)[0]; exp = ref_alu(fn, a, b)[0]
                if got != exp: return f'alu({fn}, {a:#x}, {b:#x}) should be {exp:#x}, got {got:#x}'
        if broken(X.alu, 'SHL', 1, 4)[0] == 16: return 'the shifter still works when nand() is broken: build it from MUXes'
        _, n = counted(X.alu, 'SRA', 0x80000000, 3)
        if n < 5 * 32 * 4: return f'SRA used {n} NANDs; five stages of 32 MUXes use at least {5 * 32 * 4}'
        return True
    check(2, 'ALU logic and shifts: bitwise functions; SHL, SHR and SRA by the low five bits, through MUX stages', t_alu_logic)

# ---------------------------------------------------------------- part 3
ALUOPS = ('ADD', 'SUB', 'MUL', 'DIV', 'CMPEQ', 'CMPLT', 'CMPLE', 'AND', 'OR', 'XOR', 'XNOR', 'SHL', 'SHR', 'SRA')
def model(name, a, b):
    sa, sb = s32(a), s32(b)
    if name == 'DIV': return ((abs(sa) // abs(sb)) * (1 if (sa < 0) == (sb < 0) else -1)) & M32
    return {'ADD': a + b, 'SUB': a - b, 'MUL': sa * sb, 'CMPEQ': int(a == b), 'CMPLT': int(sa < sb), 'CMPLE': int(sa <= sb),
            'AND': a & b, 'OR': a | b, 'XOR': a ^ b, 'XNOR': ~(a ^ b), 'SHL': a << (b & 31), 'SHR': a >> (b & 31), 'SRA': sa >> (b & 31)}[name] & M32
def machine(asm, mem=1 << 14, hook=None):
    m = X.Beta(mem, hook); m.load(asm.assemble(), asm.origin); return m

if want(3):
    def t_alu_ins():
        for _ in range(12):
            a = X.Asm(); regs = [R.getrandbits(32) if R.random() < 0.7 else R.choice([0, 1, M32, 1 << 31, 7]) for _ in range(31)] + [0]
            m = X.Beta(1 << 12); m.reg[:31] = regs[:31]
            exp = list(regs)
            for _ in range(40):
                name = R.choice(ALUOPS); usec = R.random() < 0.5; ra, rb, rc = R.randrange(32), R.randrange(32), R.choice(list(range(32)) + [31] * 3)
                lit = R.choice([R.randint(-32768, 32767), R.randint(-40, 40)])
                bval = lit & M32 if usec else exp[rb]
                if name == 'DIV' and bval == 0: continue
                if usec: a.opc(name + 'C', ra, lit, rc)
                else: a.op(name, ra, rb, rc)
                v = model(name, exp[ra], bval)
                if rc != 31: exp[rc] = v
            a.HALT(); m.load(a.assemble()); m.run()
            got = [m.get(r) for r in range(32)]
            for r in range(32):
                if got[r] != exp[r]:
                    return f'after 40 random ALU instructions register R{r} is {got[r]:#x}, expected {exp[r]:#x} (constants are sign-extended; R31 stays 0)'
            if m.pc != 4 * (len(a.items) - 1): return f'HALT should leave PC on the HALT word at {4 * (len(a.items) - 1):#x}, got {m.pc:#x}'
        return True
    check(3, 'ALU instructions: every operation with registers and sign-extended constants; writes to R31 vanish', t_alu_ins)

    def t_mem_branch():
        a = X.Asm()
        a.CMOVE(0x100, 1).CMOVE(-5, 2).ST(2, 8, 1).LD(1, 8, 3).ST(3, -4, 1).LD(1, -4, 4).LDR('const', 5).LD(31, 0x108, 6)
        a.CMOVE(0, 7).BEQ(7, 'skip', 8).CMOVE(99, 9).label('skip').BNE(7, 'never', 10).CMOVE(3, 11)
        a.label('loop').SUBC(11, 1, 11).ADDC(12, 2, 12).BNE(11, 'loop').CMOVE(0, 13).BEQ(31, 'end', 31).CMOVE(77, 14).label('never').CMOVE(55, 15)
        a.label('end').HALT().label('const').word(0xDEADBEEF)
        m = machine(a); m.run()
        want_ = {3: s32(-5) & M32, 4: (-5) & M32, 5: 0xDEADBEEF, 6: (-5) & M32, 9: 0, 11: 0, 12: 6, 14: 0, 15: 0}
        for r, v in want_.items():
            if m.get(r) != v: return f'R{r} should be {v:#x}, got {m.get(r):#x} (stores, loads with negative offsets, LDR, BEQ/BNE and loops)'
        if m.read(0x108) != (-5) & M32 or m.read(0xFC) != (-5) & M32: return 'ST must write Mem[Reg[Ra] + SEXT(literal)]'
        if m.get(8) != 4 * 10 or m.get(10) != 4 * 12: return f'BEQ and BNE must put PC + 4 in Rc whether or not they branch: R8 = {m.get(8):#x}, R10 = {m.get(10):#x}'
        a = X.Asm(); a.CMOVE(0x20, 1).JMP(1, 2).CMOVE(1, 3).HALT()
        while a.here() < 0x20: a.word(0)
        a.CMOVE(9, 4).HALT()
        m = machine(a); m.run()
        if m.get(2) != 8 or m.get(4) != 9 or m.get(3) != 0: return 'JMP(Ra, Rc) must set Rc to PC + 4 and jump to Reg[Ra]'
        a = X.Asm(); a.CMOVE(0x20, 1).JMP(1, 1).HALT()
        while a.here() < 0x20: a.word(0)
        a.CMOVE(9, 4).HALT()
        m = machine(a); m.run()
        if m.get(4) != 9 or m.get(1) != 8: return 'JMP(R1, R1) must read the target before it writes the link'
        a = X.Asm(); a.CMOVE(0x23, 1).JMP(1, 31).HALT()
        while a.here() < 0x20: a.word(0)
        a.CMOVE(5, 4).HALT()
        m = machine(a); m.run()
        if m.get(4) != 5: return 'JMP clears the low two bits of the target address'
        a = X.Asm(); a.BR('go').CMOVE(42, 6).HALT().label('go').word(0x07FF_F800).CMOVE(2, 2).HALT()
        m = machine(a); m.run()
        if m.get(30) != 16 or m.get(6) != 42 or m.get(2) != 0: return f'an illegal opcode must set XP to PC + 4 and jump to ILLOP ({X.ILLOP:#x}); XP = {m.get(30):#x}'
        return True
    check(3, 'loads, stores, LDR, BEQ, BNE and JMP with link registers, and the illegal-instruction trap', t_mem_branch)

    def t_trace():
        trace = []
        a = X.Asm(); a.CMOVE(0x200, 1).CMOVE(3, 2).label('l').ST(2, 0, 1).LD(1, 0, 3).ADDC(1, 4, 1).SUBC(2, 1, 2).BNE(2, 'l').LDR('k', 4).HALT().label('k').word(5)
        m = machine(a, hook=lambda k, ad, w: trace.append((k, ad, w))); m.run()
        exp = [('i', 0, False), ('i', 4, False)]
        for i in range(3):
            exp += [('i', 8, False), ('d', 0x200 + 4 * i, True), ('i', 12, False), ('d', 0x200 + 4 * i, False), ('i', 16, False), ('i', 20, False), ('i', 24, False)]
        exp += [('i', 28, False), ('d', 36, False), ('i', 32, False)]
        if [(k, ad, bool(w)) for k, ad, w in trace] != exp:
            for i, (g, e) in enumerate(zip(trace, exp)):
                if (g[0], g[1], bool(g[2])) != e: return f'access {i} should be {e}, got {g} (every fetch, the HALT included, and every LD, ST and LDR, in order)'
            return f'expected {len(exp)} accesses, got {len(trace)}'
        return True
    check(3, 'the access record: every instruction fetch and data access, in order', t_trace)

    def t_fib():
        fibs = [0, 1]
        while len(fibs) < 20: fibs.append(fibs[-1] + fibs[-2])
        for n in [0, 1, 2, 5, R.randint(6, 12)]:
            a = X.Asm(); junk = [R.getrandbits(32) for _ in range(32)]
            a.CMOVE(0x2000, X.SP).CMOVE(0x1234, X.BP)
            for r in range(1, 27): a.LDR(f'j{r}', r)
            a.CMOVE(n, 0).PUSH(0).CMOVE(0, 0).BR('fib', X.LP).DEALLOCATE(1).HALT()
            for r in range(1, 27): a.label(f'j{r}').word(junk[r])
            X.fib_procedure(a)
            trace = []
            m = machine(a, hook=lambda k, ad, w: trace.append((k, ad)))
            m.run(2 * 10 ** 6)
            if m.get(0) != fibs[n]: return f'fib({n}) returned {m.get(0)} in R0, expected {fibs[n]}'
            if m.get(X.SP) != 0x2000: return f'after fib({n}) and DEALLOCATE(1), SP should be back at 0x2000, got {m.get(X.SP):#x}'
            if m.get(X.BP) != 0x1234: return f'fib must restore BP; got {m.get(X.BP):#x}'
            for r in range(1, 27):
                if m.get(r) != junk[r]: return f'fib({n}) changed R{r}; the convention saves and restores every register but R0'
            calls = trace.count(('i', a.labels['fib']))
            if calls < n: return f'fib({n}) entered fib {calls} times; it must call itself for n - 1 and n - 2'
        return True
    check(3, 'fib in Beta assembly: recursive, argument read from the stack, every register but R0 preserved', t_fib)

# ---------------------------------------------------------------- part 4
def oracle(trace, total, block, ways, wb=True):
    # Stack distance per set: an access hits iff fewer than `ways` distinct blocks of its set were touched since
    # this block was last touched. Writebacks: a block's life in the cache runs from one miss on it to the next;
    # each life with a write ends in a writeback unless the block is still cached at the end.
    nsets = total // (block * ways); last = {}; hist = {}; hits = []; lives = {}
    for i, (addr, w) in enumerate(trace):
        blk = (addr >> 2) // block; s = blk % nsets; h = hist.setdefault(s, [])
        if blk in last:
            distinct = len(set(h[last[blk] + 1:]))
            hit = distinct < ways
        else:
            hit = False
        hits.append(hit)
        if not hit: lives.setdefault(blk, []).append([False])
        if w: lives[blk][-1][0] = True
        last[blk] = len(h); h.append(blk)
    resident = set()
    for s, h in hist.items():
        seen = []
        for b in reversed(h):
            if b not in seen: seen.append(b)
            if len(seen) == ways: break
        resident |= set(seen)
    dirty_lives = sum(l[0] for ls in lives.values() for l in ls)
    dirty_resident = sum(1 for b in resident if lives[b][-1][0])
    writes = sum(1 for _, w in trace if w)
    return hits, (dirty_lives - dirty_resident if wb else writes), dirty_resident
def geometry():
    block = R.choice([1, 2, 4, 8]); ways = R.choice([1, 1, 2, 4]); sets = R.choice([1, 2, 4, 8, 16])
    return block * ways * sets, block, ways
def gen_trace(n, total, block):
    span = R.choice([2, 4, 8]) * total * 4; base = R.randrange(0, 1 << 20) * 4; t = []; a = base
    for _ in range(n):
        r = R.random()
        if r < 0.5: a = a + 4
        elif r < 0.8: a = base + R.randrange(span // 4) * 4
        else: a = R.getrandbits(32) & ~3
        t.append((a & M32, R.random() < 0.3))
    return t

if want(4):
    def t_fields():
        c = X.Cache(1024, 4, 2)
        for addr, f in [(0x0, (0, 0, 0)), (0x4, (0, 0, 1)), (0x10, (0, 1, 0)), (0x7F0, (0, 127, 0)), (0x800, (1, 0, 0)), (0x10008, (32, 0, 2))]:
            if tuple(c.fields(addr)) != f: return f'for a 2-way cache of 1024 words in 4-word blocks, fields({addr:#x}) should be {f}, got {c.fields(addr)}'
        c = X.Cache(64, 1, 1)
        if tuple(c.fields(0x1234 * 256 + 5 * 4)) != (0x1234, 5, 0): return 'direct-mapped, 64 one-word lines: tag 0x1234 in line 5 is address 0x123414'
        for _ in range(100):
            total, block, ways = geometry(); c = X.Cache(total, block, ways); a = R.getrandbits(32)
            w = a >> 2; sets = total // (block * ways)
            if tuple(c.fields(a)) != (w // block // sets, w // block % sets, w % block): return f'fields({a:#x}) wrong for {total} words, {block}-word blocks, {ways} ways'
        return True
    check(4, 'address fields: tag, index and offset for the worksheet’s geometries and random ones', t_fields)

    def t_lru():
        for _ in range(25):
            total, block, ways = geometry(); t = gen_trace(R.randint(50, 400), total, block)
            c = X.Cache(total, block, ways); exp, _, _ = oracle(t, total, block, ways)
            for i, ((a, w), e) in enumerate(zip(t, exp)):
                g = c.access(a, w)
                if bool(g) != e: return f'{total} words, {block}-word blocks, {ways}-way: access {i} to {a:#x} should be a {"hit" if e else "miss"}'
            if (c.hits, c.misses, c.fills) != (sum(exp), len(exp) - sum(exp), len(exp) - sum(exp)): return f'counts wrong: hits {c.hits}, misses {c.misses}, fills {c.fills}'
        return True
    check(4, 'LRU: every hit and miss on random traces matches an independent stack-distance model', t_lru)

    def t_writes():
        for _ in range(25):
            total, block, ways = geometry(); t = gen_trace(R.randint(50, 400), total, block); wb = R.random() < 0.6
            c = X.Cache(total, block, ways, write_back=wb); _, mw, dirty = oracle(t, total, block, ways, wb)
            for a, w in t: c.access(a, w)
            if c.mem_writes != mw: return f'{"write-back" if wb else "write-through"}, {total} words, {block}-word blocks, {ways}-way: {mw} memory writes expected, got {c.mem_writes}'
            n = c.flush()
            if n != (dirty if wb else 0): return f'flush should write back the {dirty if wb else 0} dirty lines, wrote {n}'
            if c.mem_writes != mw + n or c.flush() != 0: return 'flush must add to mem_writes and leave every line clean'
        return True
    check(4, 'writes: write-back writes a block only when a dirty line leaves; write-through writes every time; flush', t_writes)

    def t_bench():
        # The caches worksheet's benchmark (problem 2): sum a 16-word array in a loop, run on your Beta with your cache.
        for total, block, ways, base in [(1024, 4, 2, 0x1000), (1024, 4, 1, 0x1000), (64, 1, 1, 0x310), (R.choice([32, 64, 128]), R.choice([1, 2, 4]), R.choice([1, 2]), R.randrange(0x40, 0x800) * 16)]:
            a = X.Asm(); a.CMOVE(0, 0).CMOVE(0, 1).label('L').LD(0, base, 2).ADD(2, 1, 1).ADDC(0, 4, 0).CMPLTC(0, 64, 2).BNE(2, 'L').HALT()
            data = list(range(1, 17)); acc = []
            c = X.Cache(total, block, ways)
            m = machine(a, mem=1 << 14, hook=lambda k, ad, w: acc.append((k, ad, w)) or c.access(ad, w))
            m.load(data, base); m.run()
            if m.get(1) != 136: return f'the benchmark should sum 1..16 to 136, got {m.get(1)}'
            hits, _, _ = oracle([(ad, w) for _, ad, w in acc], total, block, ways)
            im = sum(1 for (k, _, _), h in zip(acc, hits) if k == 'i' and not h); dm = sum(1 for (k, _, _), h in zip(acc, hits) if k == 'd' and not h)
            if c.misses != im + dm: return f'{total} words, {block}-word blocks, {ways}-way, array at {base:#x}: expected {im} instruction misses and {dm} data misses, your cache counted {c.misses} misses'
        return True
    check(4, 'the worksheet’s benchmark, run on your Beta through your cache, misses where the model says', t_bench)

for p in sorted(set(p for p, _ in results)):
    rs = [ok for q, ok in results if q == p]; print(f'part {p}: {sum(rs)} of {len(rs)}')
print('all checks pass' if all(ok for _, ok in results) else 'some checks fail')
