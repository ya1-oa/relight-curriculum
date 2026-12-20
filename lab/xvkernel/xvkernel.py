# xvkernel: three pieces of a Unix kernel, following MIT 6.828 (Fall 2012) and its xv6 book (revision 7): file
# descriptors, fork and pipes as the shell uses them (chapter 0); two-level page tables, with copy-on-write fork added
# (chapter 2); and the file system's crash-safe log and its file block map (chapter 6, and the in-class assignment
# that makes files bigger).
#
# Provided code is marked PROVIDED; everything marked TODO is yours. Keep the names and signatures.
# Run `python3 check_xvkernel.py 1` (or 2, 3, all).

# ============================================================================ PART 1: file descriptors (chapter 0)
NOFILE = 16

class Inode:
    """PROVIDED. A file's contents."""
    def __init__(self): self.data = bytearray()

class Pipe:
    """PROVIDED. A pipe's buffer, and how many open File objects refer to each end."""
    def __init__(self): self.buf = bytearray(); self.readers = 0; self.writers = 0

class File:
    """PROVIDED. An open file, shared by every descriptor derived from one open (or pipe) by fork and dup.
    kind is 'inode', 'pipe_r' or 'pipe_w'. ref counts the descriptors, in any process, that refer to it."""
    def __init__(self, kind, obj, readable, writable):
        self.kind, self.obj, self.readable, self.writable, self.ref, self.off = kind, obj, readable, writable, 0, 0

class Proc:
    """PROVIDED. A process: its id and its descriptor table (NOFILE slots, each None or a File)."""
    def __init__(self, pid): self.pid = pid; self.fds = [None] * NOFILE; self.prog = None

class WouldBlock(Exception):
    """PROVIDED. Raised by read on an empty pipe whose write end is still open: the caller must wait."""

class Kernel:
    def __init__(self):
        self.files = {}         # file name -> Inode
        self.procs = []
        self.nextpid = 1

    def newproc(self):
        """PROVIDED."""
        p = Proc(self.nextpid); self.nextpid += 1; self.procs.append(p); return p

    def _install(self, p, f):
        """Put File f in p's lowest free descriptor slot (the book's rule), add one to f.ref, and return the
        descriptor number. Raise OSError if every slot is taken."""
        # TODO (part 1)
        raise OSError('not implemented')

    def open(self, p, name, mode):
        """mode is 'r', 'w' or 'rw'; 'w' and 'rw' create the file if it doesn't exist, and 'w' also empties it.
        Each open makes a new File with its own offset, starting at 0. Opening a missing file for 'r' raises
        FileNotFoundError."""
        # TODO (part 1)
        raise OSError('not implemented')

    def close(self, p, fd):
        """Free the descriptor. When a File's last descriptor goes, it is closed: for a pipe end, subtract one
        from the pipe's readers or writers."""
        # TODO (part 1)
        p.fds[fd] = None

    def dup(self, p, fd):
        """A new descriptor (the lowest free one) for the same File, so the two share one offset."""
        # TODO (part 1)
        return fd

    def pipe(self, p):
        """Make a pipe and return (read descriptor, write descriptor): two Files, one per end, each counted in
        the pipe's readers or writers."""
        # TODO (part 1)
        return (0, 1)

    def fork(self, p):
        """A new process whose descriptor table is a copy of p's: the same File objects (one more ref each),
        so parent and child share offsets, as the book's hello-world example shows."""
        # TODO (part 1)
        return self.newproc()

    def read(self, p, fd, n):
        """Up to n bytes. A file: from the File's offset, which advances; b'' at the end. A pipe: whatever is
        buffered, up to n; if the buffer is empty, raise WouldBlock while any write end is open, else return b''."""
        # TODO (part 1)
        return b''

    def write(self, p, fd, data):
        """Write all of data and return its length. A file: at the File's offset (growing the file as needed),
        which advances. A pipe: append to its buffer; if no read end is open, raise BrokenPipeError."""
        # TODO (part 1)
        return len(data)

    def exit(self, p):
        """PROVIDED: close every descriptor and finish."""
        for fd in range(NOFILE):
            if p.fds[fd] is not None: self.close(p, fd)
        p.prog = None
        if p in self.procs: self.procs.remove(p)

    def exec(self, p, prog, args):
        """PROVIDED: replace p's program with prog(k, p, args), a generator, keeping its descriptor table."""
        p.prog = prog(self, p, args)

    def run(self, max_rounds=10000):
        """PROVIDED: run every process with a program, round robin, until all exit. A program yields whenever a
        read raised WouldBlock. Returns 'done', or 'stuck' if everyone left is waiting on a pipe that never fills."""
        for _ in range(max_rounds):
            live = [p for p in self.procs if p.prog is not None]
            if not live: return 'done'
            progressed = False
            for p in live:
                try:
                    r = next(p.prog)
                    if r != 'blocked': progressed = True
                except StopIteration:
                    self.exit(p); progressed = True
            if not progressed: return 'stuck'
        return 'stuck'

# PROVIDED: programs. Each is a generator over (kernel, proc, args) using descriptors 0 and 1.
def _readall(k, p, fd):
    while True:
        try:
            b = k.read(p, fd, 64)
        except WouldBlock:
            yield 'blocked'; continue
        if not b: return
        yield b

def prog_cat(k, p, args):
    for b in _readall(k, p, 0):
        if b == 'blocked': yield b
        else: k.write(p, 1, b); yield
def prog_echo(k, p, args):
    k.write(p, 1, (' '.join(args) + '\n').encode()); yield
def prog_wc(k, p, args):
    data = bytearray()
    for b in _readall(k, p, 0):
        if b == 'blocked': yield b
        else: data.extend(b); yield
    s = data.decode(); k.write(p, 1, f'{s.count(chr(10))} {len(s.split())} {len(data)}\n'.encode()); yield
def prog_upper(k, p, args):
    for b in _readall(k, p, 0):
        if b == 'blocked': yield b
        else: k.write(p, 1, b.upper()); yield
PROGS = {'cat': prog_cat, 'echo': prog_echo, 'wc': prog_wc, 'upper': prog_upper}

def runcmd(k, sh, cmds):
    """The shell's part, as the book's shell does it. sh is the shell's process, with descriptors 0, 1 and 2
    open. cmds is a pipeline: a list of (name, args, infile, outfile), where infile and outfile are file names or
    None, and each command's output goes to the next one's input through a pipe. For each command, fork a child
    of sh, set up the child's descriptors 0 and 1 (close then open for a redirection; a pipe end with close and
    dup), close in the child every descriptor it doesn't need, and exec PROGS[name]. The shell itself must close
    its copies of every pipe end, or the last reader never sees end of file. Then return k.run()."""
    # TODO (part 1)
    return k.run()


# ============================================================================ PART 2: page tables (chapter 2)
PGSIZE = 4096
PTE_P, PTE_W, PTE_U, PTE_COW = 0x1, 0x2, 0x4, 0x200   # PTE_COW uses a bit the hardware leaves to software
KERNBASE = 0x80000000

class Fault(Exception):
    """PROVIDED. A page fault: .va and .reason ('not present', 'not user', 'not writable')."""
    def __init__(self, va, reason): super().__init__(f'{reason} at {va:#x}'); self.va, self.reason = va, reason

class Phys:
    """PROVIDED. Physical memory as numbered 4096-byte pages. A page used as a page directory or page table holds
    a list of 1024 ints (entries); a data page holds a bytearray. kalloc returns a free page number, or raises
    MemoryError; kfree gives it back. `refs` counts users of shared pages for copy-on-write (you manage it)."""
    def __init__(self, npages=512):
        self.free = list(range(npages - 1, 0, -1)); self.pages = {}; self.refs = {}; self.npages = npages
    def kalloc(self, table=False):
        if not self.free: raise MemoryError('out of physical pages')
        n = self.free.pop(); self.pages[n] = [0] * 1024 if table else bytearray(PGSIZE); return n
    def kfree(self, n):
        if n not in self.pages: raise RuntimeError(f'freeing page {n} twice')
        del self.pages[n]; self.refs.pop(n, None); self.free.append(n)
    def used(self): return len(self.pages)

def PDX(va): return (va >> 22) & 0x3FF
def PTX(va): return (va >> 12) & 0x3FF
def PTE_ADDR(e): return e >> 12           # in this model an entry holds the page NUMBER in its top bits
def MAKE(ppn, flags): return (ppn << 12) | flags

def walk(m, pgdir, va, alloc):
    """The book's walkpgdir: find the entry for va. pgdir is the page number of a page directory. Use the top 10
    bits to pick the directory entry; if it isn't present, return None, unless alloc: then allocate a page table
    page (m.kalloc(table=True)) and install it with PTE_P | PTE_W | PTE_U. Return (table page number, index) for
    the next 10 bits."""
    # TODO (part 2)
    return None

def mappages(m, pgdir, va, size, ppn, perm):
    """The book's mappages: map the pages covering [va, va + size) to consecutive physical pages starting at ppn,
    with perm | PTE_P. va is page aligned. Raise RuntimeError('remap') if an entry is already present."""
    # TODO (part 2)
    pass

def translate(m, pgdir, va, write=False, user=True):
    """What the hardware does: return (physical page number, offset) for va, or raise Fault with reason
    'not present' (directory or table entry missing), 'not user' (PTE_U clear on a user access), or
    'not writable' (PTE_W clear on a write)."""
    # TODO (part 2)
    return (0, va % PGSIZE)

def uvm_pages(m, pgdir):
    """PROVIDED: every present user mapping below KERNBASE, as {va: (table page, index)}."""
    out = {}
    d = m.pages[pgdir]
    for i in range(1024):
        if d[i] & PTE_P and (i << 22) < KERNBASE:
            t = PTE_ADDR(d[i])
            for j in range(1024):
                if m.pages[t][j] & PTE_P: out[(i << 22) | (j << 12)] = (t, j)
    return out

def copyuvm(m, pgdir):
    """xv6's fork: a new page directory with a private copy of every user page (same flags, new physical pages,
    same bytes). Return the new directory's page number."""
    # TODO (part 2)
    return m.kalloc(table=True)

def cowfork(m, pgdir):
    """Copy-on-write fork, which the book lists among what xv6 lacks: the child shares every user page with the
    parent. For each writable page, clear PTE_W and set PTE_COW in both parent's and child's entries; read-only
    pages are shared as they are. Count sharers in m.refs[ppn] (a page with no entry in m.refs has one user).
    Return the child's directory page number. Allocate no data pages."""
    # TODO (part 2)
    return copyuvm(m, pgdir)

def cowfault(m, pgdir, va):
    """Handle a write fault at va. If the entry is present, user and PTE_COW: if the page has other users, copy it
    to a new page, point this entry at the copy with PTE_W set and PTE_COW clear, and drop one from the old
    page's count; if this is the last user, just make the entry writable again (no copy). Otherwise raise
    Fault(va, 'not writable')."""
    # TODO (part 2)
    raise Fault(va, 'not writable')

def freeuvm(m, pgdir):
    """Free a process's user memory: each user data page (only once its last sharer is gone; use m.refs), every
    page table page, and the directory."""
    # TODO (part 2)
    m.kfree(pgdir)


# ============================================================================ PART 3: the log and the block map (chapter 6)
class Crash(Exception):
    """PROVIDED. The disk lost power."""

class Disk:
    """PROVIDED. Blocks of bytes. write() may raise Crash, after which nothing more reaches the disk until reboot.
    A write that raises Crash did not happen."""
    def __init__(self, nblocks):
        self.blocks = [b''] * nblocks; self.crash_after = None; self.writes = 0
    def read(self, b): return self.blocks[b]
    def write(self, b, data):
        if self.crash_after is not None and self.writes >= self.crash_after: raise Crash()
        self.writes += 1; self.blocks[b] = bytes(data)

LOGSTART, LOGSIZE = 1, 10   # block LOGSTART is the log header; blocks LOGSTART+1 .. LOGSTART+LOGSIZE hold logged blocks

def encode_header(sectors):
    """PROVIDED: the header block: the count, then the home block numbers."""
    return (' '.join(str(x) for x in [len(sectors)] + list(sectors))).encode()
def decode_header(b):
    """PROVIDED."""
    if not b: return []
    xs = [int(x) for x in b.decode().split()]; return xs[1:1 + xs[0]]

class Log:
    """The book's logging layer. A transaction is begin_trans(), any number of log_write(block, data), then
    commit_trans(). log_write writes the new contents into the next free log block (or over the copy already
    logged for the same block) and remembers the home block number; nothing is written to the home block yet.
    commit_trans writes the header with the count and the home block numbers (the commit point), then installs
    every logged block at its home, then writes a header with count 0. recover() runs at boot: if the header's
    count is nonzero, install the logged blocks and clear the header. Recovery may itself crash and run again."""
    def __init__(self, disk):
        self.disk = disk
        # TODO (part 3): in-memory state
    def begin_trans(self):
        # TODO (part 3)
        pass
    def log_write(self, b, data):
        # TODO (part 3)
        self.disk.write(b, data)
    def read(self, b):
        """Read block b as this transaction sees it: the logged copy if b was written in it, else the disk's."""
        # TODO (part 3)
        return self.disk.read(b)
    def commit_trans(self):
        # TODO (part 3)
        pass
    def recover(self):
        # TODO (part 3)
        pass

NDIRECT, NINDIRECT = 11, 128
MAXFILE = NDIRECT + NINDIRECT + NINDIRECT * NINDIRECT   # 16523 blocks, the in-class assignment's target

class FileInode:
    """PROVIDED. addrs has NDIRECT + 2 entries: direct block numbers, then the singly-indirect block, then the
    doubly-indirect block. 0 means not allocated. An indirect block's contents are a list of NINDIRECT block
    numbers, stored in `blocks`, a dict standing for the disk: block number -> list of ints."""
    def __init__(self): self.addrs = [0] * (NDIRECT + 2)

class Balloc:
    """PROVIDED. Hands out block numbers, counting them."""
    def __init__(self): self.next = 100; self.count = 0; self.blocks = {}
    def alloc(self, indirect=False):
        b = self.next; self.next += 1; self.count += 1
        if indirect: self.blocks[b] = [0] * NINDIRECT
        return b

def bmap(ip, bn, ba):
    """The in-class assignment's bmap: the disk block holding the file's logical block bn, allocating it (and any
    indirect blocks on the way) with ba.alloc() if it doesn't exist yet. Blocks 0..NDIRECT-1 are direct; the next
    NINDIRECT go through addrs[NDIRECT]; the next NINDIRECT * NINDIRECT through addrs[NDIRECT + 1], whose block
    lists singly-indirect blocks. Allocate indirect blocks with ba.alloc(indirect=True), and only when needed.
    Raise ValueError for bn >= MAXFILE."""
    # TODO (part 3)
    return 0
