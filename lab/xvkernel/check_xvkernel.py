# Checker for xvkernel. Put it next to xvkernel.py and run:
#   python3 check_xvkernel.py 1          (or 2, 3, or all)
#   python3 check_xvkernel.py all --seed 12345   (repeat a run exactly)
# Needs Python 3.8 or later. Read it after you pass, not before. The randomised checks draw new programs, new
# mappings and new crash points every run; the gate is ten passing runs in a row with new seeds.
import importlib.util, os, random, sys, time

path = os.environ.get('XK_PATH', 'xvkernel.py')
spec = importlib.util.spec_from_file_location('xvkernel', os.path.abspath(path)); X = importlib.util.module_from_spec(spec); spec.loader.exec_module(X)
args = sys.argv[1:]; part = next((a for a in args if a in ('1', '2', '3', 'all')), 'all')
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

def shell():
    k = X.Kernel(); sh = k.newproc(); k.files['console'] = X.Inode()
    for _ in range(3): k.open(sh, 'console', 'rw')
    return k, sh

# ---------------------------------------------------------------- part 1
if want(1):
    def t_lowest():
        k, sh = shell()
        if sh.fds[0] is None or sh.fds[2] is None: return 'the shell’s three opens did not fill descriptors 0, 1 and 2'
        k.files['a'] = X.Inode(); fd = k.open(sh, 'a', 'r')
        if fd != 3: return f'the next open should get descriptor 3, got {fd}'
        k.close(sh, 0); fd = k.open(sh, 'a', 'r')
        if fd != 0: return f'after close(0), open should reuse descriptor 0 (the lowest free), got {fd}'
        d = k.dup(sh, 3)
        if d != 4 or sh.fds[4] is not sh.fds[3]: return 'dup should return the lowest free descriptor, for the same File'
        try: k.open(sh, 'missing', 'r'); return 'opening a missing file for reading should raise FileNotFoundError'
        except FileNotFoundError: pass
        return True
    check(1, 'descriptors: the lowest free one is always used; dup shares the File', t_lowest)

    def t_offsets():
        k, sh = shell(); fd = k.open(sh, 'out', 'w'); c = k.fork(sh)
        k.write(c, fd, b'hello '); k.exit(c); k.write(sh, fd, b'world\n')
        if bytes(k.files['out'].data) != b'hello world\n': return f'fork: expected the book’s "hello world", got {bytes(k.files["out"].data)!r} (parent and child must share one offset)'
        k, sh = shell(); fd = k.open(sh, 'out', 'w'); d = k.dup(sh, fd); k.write(sh, fd, b'hello '); k.write(sh, d, b'world\n')
        if bytes(k.files['out'].data) != b'hello world\n': return 'dup: the two descriptors must share an offset'
        k, sh = shell(); a = k.open(sh, 'out', 'w'); b = k.open(sh, 'out', 'rw'); k.write(sh, a, b'aaaa'); k.write(sh, b, b'bb')
        if bytes(k.files['out'].data) != b'bbaa': return 'two separate opens must have separate offsets (the second write overwrites the start)'
        t = k.open(sh, 'out', 'w')
        if bytes(k.files['out'].data) != b'': return "opening for 'w' must empty the file"
        k.write(sh, t, b'bbaa'); r = k.open(sh, 'out', 'r')
        if k.read(sh, r, 3) != b'bba' or k.read(sh, r, 9) != b'a' or k.read(sh, r, 9) != b'': return 'reads must advance the offset and return b"" at the end'
        return True
    check(1, 'offsets: shared after fork and dup, separate after two opens (the book’s examples)', t_offsets)

    def t_refs():
        k, sh = shell(); r, w = k.pipe(sh); c = k.fork(sh)
        f = sh.fds[w]
        if f.ref != 2: return f'after fork, the pipe’s write File should have ref 2, has {f.ref}'
        k.close(sh, w)
        if f.obj.writers != 1: return 'closing one of two descriptors must not close the pipe’s write end'
        k.write(c, w, b'x'); k.close(c, w)
        if f.obj.writers != 0: return 'closing the last descriptor must close the write end'
        if k.read(sh, r, 5) != b'x' or k.read(sh, r, 5) != b'': return 'after the data, a pipe whose writers are all closed reads as end of file'
        r2, w2 = k.pipe(sh)
        try: k.read(sh, r2, 1); return 'reading an empty pipe with an open write end must raise WouldBlock'
        except X.WouldBlock: pass
        k.close(sh, r2)
        try: k.write(sh, w2, b'y'); return 'writing to a pipe with no readers must raise BrokenPipeError'
        except BrokenPipeError: pass
        return True
    check(1, 'reference counts: a pipe end closes only with its last descriptor', t_refs)

    def t_redirect():
        k, sh = shell(); k.files['in.txt'] = X.Inode(); k.files['in.txt'].data = bytearray(b'one\ntwo\n')
        r = X.runcmd(k, sh, [('cat', [], 'in.txt', 'out.txt')])
        if r != 'done': return f'cat <in.txt >out.txt did not finish ({r})'
        if bytes(k.files.get('out.txt', X.Inode()).data) != b'one\ntwo\n': return 'cat <in.txt >out.txt wrote the wrong thing'
        if bytes(k.files['console'].data): return 'output went to the console instead of out.txt'
        return True
    check(1, 'the shell: cat <in.txt >out.txt by close-then-open', t_redirect)

    def t_pipeline():
        leaks = []
        def wrap(fn):
            def g(k, p, args):
                if any(f is not None for f in p.fds[3:]): leaks.append(fn.__name__)
                yield from fn(k, p, args)
            return g
        saved = dict(X.PROGS)
        for name in list(X.PROGS): X.PROGS[name] = wrap(saved[name])
        try:
            r = t_pipeline_inner()
        finally:
            X.PROGS.update(saved)
        if r is True and leaks: return f'a child started {leaks[0]} with descriptors open beyond 0, 1 and 2: close them before exec'
        return r
    def t_pipeline_inner():
        for trial in range(30):
            k, sh = shell(); words = [R.choice(['alpha', 'beta', 'gamma', 'x']) for _ in range(R.randint(1, 30))]
            text = ' '.join(words)
            stages = [('echo', [text], None, None)] + [('upper' if R.random() < 0.5 else 'cat', [], None, None) for _ in range(R.randint(0, 3))] + [('wc', [], None, 'out')]
            r = X.runcmd(k, sh, stages)
            if r != 'done': return f'trial {trial}: a {len(stages)}-stage pipeline got {r}; does the shell close its copies of the pipe ends, so the last reader sees end of file?'
            want_ = f'1 {len(words)} {len(text) + 1}\n'.encode()
            if bytes(k.files['out'].data) != want_: return f'trial {trial}: pipeline output {bytes(k.files["out"].data)!r}, expected {want_!r}'
            if any(f is not None for f in sh.fds[3:]): return f'trial {trial}: the shell left descriptors open after the pipeline'
        return True
    check(1, 'the shell: pipelines of up to five stages finish and give the right answer', t_pipeline)

# ---------------------------------------------------------------- part 2
if want(2):
    def newpg(m): return m.kalloc(table=True)
    def t_walk():
        for trial in range(50):
            m = X.Phys(2048); d = newpg(m); want_ = {}
            for _ in range(R.randint(1, 40)):
                va = R.randrange(0, X.KERNBASE // X.PGSIZE) * X.PGSIZE
                if va in want_: continue
                ppn = m.kalloc(); perm = R.choice([X.PTE_U, X.PTE_U | X.PTE_W, X.PTE_W, 0])
                X.mappages(m, d, va, X.PGSIZE, ppn, perm); want_[va] = (ppn, perm)
            for va, (ppn, perm) in want_.items():
                off = R.randrange(X.PGSIZE)
                if perm & X.PTE_U and X.translate(m, d, va + off, write=False, user=True) != (ppn, off): return f'trial {trial}: wrong translation for {va + off:#x}'
                if X.translate(m, d, va + off, write=False, user=False)[0] != ppn: return 'the kernel can read every mapped page'
                for wr, us, reason in [(True, True, None if (perm & X.PTE_U and perm & X.PTE_W) else ('not user' if not perm & X.PTE_U else 'not writable')), (False, True, None if perm & X.PTE_U else 'not user')]:
                    try: X.translate(m, d, va, write=wr, user=us); got = None
                    except X.Fault as f: got = f.reason
                    if got != reason: return f'trial {trial}: access (write={wr}, user={us}) to a page with flags {perm:#x} gave {got}, expected {reason}'
            va = next(v for v in (R.randrange(0, X.KERNBASE // X.PGSIZE) * X.PGSIZE for _ in range(99)) if v not in want_)
            try: X.translate(m, d, va); return 'an unmapped page translated'
            except X.Fault as f:
                if f.reason != 'not present': return f'an unmapped page gave {f.reason}'
            tables = sum(1 for i in range(1024) if m.pages[d][i] & X.PTE_P)
            if tables != len({X.PDX(v) for v in want_}): return f'trial {trial}: {tables} page-table pages for mappings in {len({X.PDX(v) for v in want_})} 4 MB regions: allocate table pages only where needed'
        try:
            m = X.Phys(64); d = newpg(m); X.mappages(m, d, 0x1000, 4096, m.kalloc(), X.PTE_U); X.mappages(m, d, 0x1000, 4096, m.kalloc(), X.PTE_U); return 'mapping a page twice should raise'
        except RuntimeError: pass
        return True
    check(2, 'walk, mappages and translate: two levels, flags enforced, tables only where needed', t_walk)

    def t_layout():
        # exec’s stack with a guard page below it: a user access to the guard faults, the kernel’s too
        m = X.Phys(256); d = newpg(m); text = m.kalloc(); X.mappages(m, d, 0, X.PGSIZE, text, X.PTE_U)
        guard = m.kalloc(); X.mappages(m, d, X.PGSIZE, X.PGSIZE, guard, X.PTE_W); stack = m.kalloc(); X.mappages(m, d, 2 * X.PGSIZE, X.PGSIZE, stack, X.PTE_U | X.PTE_W)
        try: X.translate(m, d, 2 * X.PGSIZE - 8, write=True, user=True); return 'a user write into the guard page below the stack must fault'
        except X.Fault as f:
            if f.reason != 'not user': return f'the guard page fault reason should be "not user", got {f.reason}'
        try: X.translate(m, d, 16, write=True, user=True); return 'writing user text mapped without PTE_W must fault'
        except X.Fault as f:
            if f.reason != 'not writable': return f'got {f.reason}'
        return True
    check(2, 'exec’s layout: read-only text, and a guard page under the stack', t_layout)

    def build(m, n):
        d = m.kalloc(table=True); vas = []
        for i in range(n):
            va = R.randrange(0, 512) * X.PGSIZE * R.choice([1, 1, 1024])
            if va in vas or va >= X.KERNBASE: continue
            p = m.kalloc(); m.pages[p][:8] = bytes([i % 256] * 8); X.mappages(m, d, va, X.PGSIZE, p, X.PTE_U | (X.PTE_W if R.random() < 0.8 else 0)); vas.append(va)
        return d, vas
    def wr(m, d, va, byte):
        ppn, off = X.translate(m, d, va, write=True, user=True); m.pages[ppn][off] = byte
    def rd(m, d, va):
        ppn, off = X.translate(m, d, va, write=False, user=True); return m.pages[ppn][off]

    def t_copy():
        for trial in range(30):
            m = X.Phys(4096); d, vas = build(m, R.randint(1, 20)); base = m.used(); c = X.copyuvm(m, d)
            if m.used() < base + len(vas) + 1: return f'trial {trial}: copyuvm allocated {m.used() - base} pages for {len(vas)} user pages; each needs its own copy'
            for va in vas:
                if rd(m, c, va) != rd(m, d, va): return 'the child’s copy has different bytes'
                try: wr(m, c, va, 77)
                except X.Fault: continue
                if rd(m, d, va) == 77: return 'a write in the child changed the parent: the pages are shared'
            X.freeuvm(m, c)
            if m.used() != base: return f'trial {trial}: freeing the child left {m.used() - base} pages allocated'
        return True
    check(2, 'fork by copying: private pages, and freeing returns every page', t_copy)

    def t_cow():
        for trial in range(40):
            m = X.Phys(4096); d, vas = build(m, R.randint(1, 20)); base = m.used(); c = X.cowfork(m, d)
            tables = m.used() - base
            if tables > len({X.PDX(v) for v in vas}) + 1: return f'trial {trial}: cowfork allocated {tables} pages; it should allocate only the page directory and table pages'
            writable = {va for va in vas if X.translate(m, d, va, user=True) and (m.pages[X.walk(m, d, va, False)[0]][X.walk(m, d, va, False)[1]] & (X.PTE_W | X.PTE_COW))}
            for va in vas:
                if rd(m, c, va) != rd(m, d, va): return 'the child sees different bytes'
            order = list(vas); R.shuffle(order)
            for va in order:
                who = R.choice([(c, 'child'), (d, 'parent')])
                try: wr(m, who[0], va, 99)
                except X.Fault as f:
                    if f.reason != 'not writable': return f'unexpected fault {f.reason}'
                    if va in writable: X.cowfault(m, who[0], va); wr(m, who[0], va, 99)
                    else:
                        try: X.cowfault(m, who[0], va); return 'cowfault must refuse a page that was never writable'
                        except X.Fault: continue
                other = d if who[0] is c else c
                if rd(m, other, va) == 99: return f'trial {trial}: a write by the {who[1]} showed up in the other process'
            X.freeuvm(m, c); X.freeuvm(m, d)
            if m.used() != 0: return f'trial {trial}: {m.used()} pages still allocated after both processes freed their memory'
            if m.refs: return f'trial {trial}: refs left over: {dict(list(m.refs.items())[:3])}'
        return True
    check(2, 'copy-on-write fork: pages shared until a write, then copied once; nothing leaks', t_cow)

    def t_cow_last():
        m = X.Phys(256); d = m.kalloc(table=True); p = m.kalloc(); X.mappages(m, d, 0, X.PGSIZE, p, X.PTE_U | X.PTE_W)
        c = X.cowfork(m, d); used = m.used(); X.cowfault(m, c, 0)
        if m.used() != used + 1: return 'the first write fault should copy the shared page'
        X.cowfault(m, d, 0)
        if m.used() != used + 1: return 'the last sharer of a page should get it back writable without a copy'
        if X.translate(m, d, 0, write=True)[0] != p: return 'the parent should keep its original page'
        return True
    check(2, 'copy-on-write: the last sharer takes the page back without copying', t_cow_last)

# ---------------------------------------------------------------- part 3
if want(3):
    def t_log_atomic():
        for trial in range(60):
            disk = X.Disk(64); home = list(range(20, 40)); state = {b: b'0' for b in home}
            for b in home: disk.blocks[b] = b'0'
            txs = []
            for t in range(R.randint(1, 5)):
                n = R.randint(1, X.LOGSIZE); blocks = R.sample(home, min(n, len(home))); txs.append([(b, f'{t}:{b}'.encode()) for b in blocks] + [(blocks[0], f'{t}:last'.encode())])
            # count writes in a clean run, then crash at every point
            total = 0; d0 = X.Disk(64); d0.blocks = list(disk.blocks); lg = X.Log(d0)
            for tx in txs:
                lg.begin_trans(); [lg.log_write(b, v) for b, v in tx]; lg.commit_trans()
            total = d0.writes
            for cut in range(total + 1):
                d = X.Disk(64); d.blocks = list(disk.blocks); d.crash_after = cut; lg = X.Log(d); done = 0
                try:
                    for tx in txs:
                        lg.begin_trans(); [lg.log_write(b, v) for b, v in tx]; lg.commit_trans(); done += 1
                except X.Crash: pass
                for again in range(R.randint(0, 2)):    # recovery may crash too
                    d.crash_after = d.writes + R.randint(0, 3)
                    try: X.Log(d).recover()
                    except X.Crash: pass
                d.crash_after = None; X.Log(d).recover()
                expect_lo = dict(state); expect_hi = dict(state)
                for tx in txs[:done]:
                    for b, v in tx: expect_lo[b] = v
                expect_hi = dict(expect_lo)
                if done < len(txs):
                    for b, v in txs[done]: expect_hi[b] = v
                now = {b: d.blocks[b] for b in home}
                if now != expect_lo and now != expect_hi: return f'trial {trial}: after a crash at write {cut} of {total} and recovery, the disk holds part of a transaction'
                if X.decode_header(d.blocks[X.LOGSTART]): return f'trial {trial}: recovery left a nonzero count in the log header'
        return True
    check(3, 'the log: a crash at every possible write, even during recovery, leaves each transaction all or nothing', t_log_atomic)

    def t_log_read():
        d = X.Disk(64); d.blocks[30] = b'old'; lg = X.Log(d); lg.begin_trans(); lg.log_write(30, b'new')
        if lg.read(30) != b'new': return 'inside the transaction, a read of a block it wrote must see the new contents'
        if d.blocks[30] != b'old': return 'log_write must not touch the home block before commit'
        lg.log_write(30, b'newer')
        if X.decode_header(d.blocks[X.LOGSTART]): return 'the header must not show a count before commit'
        lg.commit_trans()
        if d.blocks[30] != b'newer': return 'commit must install the newest copy'
        lg.begin_trans()
        for b in range(X.LOGSIZE): lg.log_write(40 + b % 3, b'x')
        lg.commit_trans()
        return True
    check(3, 'the log: reads see the transaction, homes untouched until commit, a block written twice logged once', t_log_read)

    def t_bmap():
        ip = X.FileInode(); ba = X.Balloc(); seen = {}
        bns = sorted(set([0, X.NDIRECT - 1, X.NDIRECT, X.NDIRECT + X.NINDIRECT - 1, X.NDIRECT + X.NINDIRECT, X.MAXFILE - 1] + [R.randrange(X.MAXFILE) for _ in range(300)]))
        for bn in bns:
            b = X.bmap(ip, bn, ba)
            if b in seen.values(): return f'logical blocks {bn} and {[k for k, v in seen.items() if v == b][0]} map to the same disk block'
            seen[bn] = b
        for bn in bns:
            if X.bmap(ip, bn, ba) != seen[bn]: return f'mapping logical block {bn} again gave a different block'
        try: X.bmap(ip, X.MAXFILE, ba); return f'block {X.MAXFILE} is beyond MAXFILE and must raise ValueError'
        except ValueError: pass
        ip2 = X.FileInode(); ba2 = X.Balloc()
        for bn in range(X.NDIRECT): X.bmap(ip2, bn, ba2)
        if ba2.count != X.NDIRECT: return 'direct blocks need no indirect block'
        X.bmap(ip2, X.NDIRECT, ba2)
        if ba2.count != X.NDIRECT + 2: return 'the first indirect block costs one data block and one indirect block'
        X.bmap(ip2, X.NDIRECT + X.NINDIRECT, ba2)
        if ba2.count != X.NDIRECT + 5: return 'the first doubly-indirect block costs a data block, a singly-indirect block and the doubly-indirect block'
        return True
    check(3, 'bmap: direct, indirect and doubly-indirect blocks, up to 16,523, allocated only as needed', t_bmap)

for p in sorted(set(p for p, _ in results)):
    rs = [ok for q, ok in results if q == p]; print(f'part {p}: {sum(rs)} of {len(rs)}')
print('all checks pass' if all(ok for _, ok in results) else 'some checks fail')
