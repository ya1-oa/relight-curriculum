# xvthreads: locks, sleep and wakeup, in three parts, following MIT 6.828 (Fall 2012): the xv6 book's chapters 4
# (locking) and 5 (scheduling), and the in-class assignments on locking, barriers and user-level threads.
#
# Real threads interleave at the hardware's whim, so races are rare and impossible to repeat. Here every thread is a
# Python generator, and the machine below runs one atomic STEP of one thread at a time, choosing the thread at random
# from a seed. A step ends at each `yield`. Shared memory lives in Cells, which you may touch only through the
# primitives load, store, xchg and faa, each of which is one step. So a race in your code shows up as a wrong result
# under some seed, and the seed repeats it exactly.
#
# Write thread code as generator functions and call other generator functions with `yield from`. Provided code is
# marked PROVIDED; everything marked TODO is yours. Run `python3 check_xvthreads.py 1` (or 2, 3, all).

# ============================================================================ PROVIDED: the machine
import random

RUNNABLE, SLEEPING, DONE = 'RUNNABLE', 'SLEEPING', 'DONE'


class Cell:
    """A word of shared memory. Read and write it only with load, store, xchg or faa."""
    __slots__ = ('_v', 'name')
    def __init__(self, v=0, name=''): self._v = v; self.name = name
    @property
    def v(self): raise RuntimeError('touch shared memory only through load, store, xchg or faa')
    @v.setter
    def v(self, x): raise RuntimeError('touch shared memory only through load, store, xchg or faa')
    def peek(self): return self._v  # for checkers and debugging only


class Proc:
    def __init__(self, pid, name, gen): self.pid, self.name, self.gen, self.state, self.chan, self.result = pid, name, gen, RUNNABLE, None, None


class Machine:
    """Runs threads one atomic step at a time, choosing among the runnable ones with a seeded random generator."""
    current = None
    def __init__(self, seed):
        self.rng, self.procs, self.steps, self.log = random.Random(seed), [], 0, []
    def spawn(self, fn, *args, name=None):
        p = Proc(len(self.procs) + 1, name or f'T{len(self.procs) + 1}', None)
        self.procs.append(p)
        def body():
            p.result = yield from fn(*args)
        p.gen = body()
        return p
    def run(self, max_steps=200000):
        """Returns 'done' when every thread has finished, 'deadlock' when the unfinished ones are all asleep, or
        'timeout' after max_steps (usually threads spinning on a lock that is never released)."""
        Machine.current = self
        while True:
            live = [p for p in self.procs if p.state != DONE]
            if not live: return 'done'
            ready = [p for p in live if p.state == RUNNABLE]
            if not ready: return 'deadlock'
            if self.steps >= max_steps: return 'timeout'
            p = self.rng.choice(ready); self.cur = p; self.steps += 1
            try: next(p.gen)
            except StopIteration: p.state = DONE


def me():
    """The thread that is running now."""
    return Machine.current.cur

def procs():
    """Every thread, as Proc objects with .state ('RUNNABLE' or 'SLEEPING' or 'DONE') and .chan."""
    return Machine.current.procs

def load(c):
    """v = yield from load(c): one step that reads a Cell."""
    yield
    return c._v

def store(c, v):
    """yield from store(c, v): one step that writes a Cell."""
    yield
    c._v = v

def xchg(c, v):
    """old = yield from xchg(c, v): one atomic step that writes v and returns the old value (the x86 xchg)."""
    yield
    old, c._v = c._v, v
    return old

def faa(c, n=1):
    """old = yield from faa(c, n): one atomic step that adds n and returns the old value (fetch-and-add)."""
    yield
    old = c._v; c._v = old + n
    Machine.current.log.append(('faa', c.name, me().name, old))
    return old

def pause():
    """yield from pause(): one step that does nothing (a place where another thread may run)."""
    yield


# ============================================================================ PART 1: spinlocks (chapter 4)
class Spinlock:
    def __init__(self, name=''): self.locked = Cell(0, name)

def acquire(lk):
    """Spin until you hold lk, using xchg so that testing and setting are one atomic step (the book's acquire)."""
    # TODO (part 1)
    yield from pause()

def release(lk):
    """Release lk."""
    # TODO (part 1)
    yield from pause()

NBUCKET = 7
class HashTable:
    """The in-class locking assignment's hash table: NBUCKET chains, each chain a Cell holding a tuple of
    (key, value) pairs. Without locks, two threads putting into one bucket can lose a key (read the chain, then
    write it back with one pair added). Give each bucket its own lock, so puts to different buckets run in parallel."""
    def __init__(self):
        self.buckets = [Cell((), f'bucket{i}') for i in range(NBUCKET)]
        # TODO (part 1): locks

def put(t, key, value):
    """Add (key, value) to bucket key % NBUCKET. Keys are distinct ints."""
    # TODO (part 1): make this correct with your locks
    b = t.buckets[key % NBUCKET]
    chain = yield from load(b)
    yield from store(b, chain + ((key, value),))

def get(t, key):
    """Return the value for key, or None. (Gets after all puts have finished need no lock: why?)"""
    chain = yield from load(t.buckets[key % NBUCKET])
    for k, v in chain:
        if k == key: return v
    return None

def transfer(accounts, locks, a, b, amount):
    """Move amount from account a to account b (accounts and locks are lists indexed by account number). Hold both
    accounts' locks while you read and write the balances, and take the locks in the same global order every time
    (the book's lock ordering), so that two opposite transfers can't deadlock. a != b."""
    # TODO (part 1)
    yield from pause()


# ============================================================================ PART 2: sleep and wakeup (chapter 5)
ptable = Spinlock('ptable')

def sched():
    """PROVIDED: give up the CPU, as xv6's sched and scheduler do together. The caller must hold ptable and must
    already have set me().state to SLEEPING (or left it RUNNABLE to just yield). In one atomic step this releases
    ptable and stops running; once some thread sets the state back to RUNNABLE, it runs again, re-acquires ptable,
    and returns holding it, exactly as a process returns from sched in xv6."""
    if ptable.locked._v != 1: raise RuntimeError('sched called without holding ptable')
    ptable.locked._v = 0  # still inside the step in which the caller set its state: atomic with going to sleep
    yield                 # the machine won't pick a SLEEPING thread, so this waits for a wakeup
    yield from acquire(ptable)

def sleep(chan, lk):
    """Atomically release lk and sleep on chan; return holding lk again (the book's sleep). The danger is the lost
    wakeup: a wakeup(chan) that runs after the caller checked its condition but before it is asleep. Close that
    window as xv6 does, by taking ptable before letting go of lk. If lk is ptable itself, don't take it twice."""
    # TODO (part 2)
    yield from pause()

def wakeup(chan):
    """Make every thread sleeping on chan RUNNABLE. Hold ptable while you look at and change thread states.
    Compare channels with ==, since a channel such as (p, 'r') is built afresh by each caller."""
    # TODO (part 2)
    yield from pause()

PIPESIZE = 4
class Pipe:
    """The book's pipe: a lock, a circular buffer of PIPESIZE bytes, and counts nread and nwrite that only grow
    (buf[nread % PIPESIZE] is the next byte to read). Full when nwrite == nread + PIPESIZE; empty when equal.
    These fields are protected by lock, so plain attributes are fine here."""
    def __init__(self):
        self.lock = Spinlock('pipe'); self.buf = [None] * PIPESIZE; self.nread = 0; self.nwrite = 0; self.writeopen = True

def pipewrite(p, data):
    """Write every byte of data (a list). While the buffer is full, wake readers and sleep on the write count's
    channel (use the string 'w' paired with p: chan = (p, 'w')); after writing, wake readers (chan (p, 'r'))."""
    # TODO (part 2)
    yield from pause()

def pipeclose(p):
    """PROVIDED: the writer is done; readers waiting on an empty pipe must wake and see end of file."""
    yield from acquire(p.lock); p.writeopen = False; yield from wakeup((p, 'r')); yield from release(p.lock)

def piperead(p, n):
    """Return up to n bytes as a list: wait (sleep on (p, 'r')) while the pipe is empty and the writer still open;
    then take what is there, up to n, wake writers ((p, 'w')), and return. An empty list means end of file."""
    # TODO (part 2)
    yield from pause(); return []

class Barrier:
    """The in-class barriers assignment: n threads call barrier(b) repeatedly; nobody may leave round r until all n
    have entered it. b.round counts completed rounds. Beware the thread that leaves and races into the next round
    while others are still leaving this one."""
    def __init__(self, n):
        self.n = n; self.lock = Spinlock('barrier'); self.count = 0; self.round = 0

def barrier(b):
    # TODO (part 2)
    yield from pause()


# ============================================================================ PART 3: ticket locks and semaphores
class TicketLock:
    """The ticket lock from the spin-lock-alternatives homework: take a ticket with fetch-and-add on next_ticket,
    then spin until now_serving equals it; release by adding one to now_serving. Locks are granted in ticket order."""
    def __init__(self, name='t'): self.next_ticket = Cell(0, name + '.next'); self.now_serving = Cell(0, name + '.serving')

def ticket_acquire(t):
    # TODO (part 3)
    yield from pause()

def ticket_release(t):
    # TODO (part 3)
    yield from pause()

class Semaphore:
    """The book's semaphore (chapter 5, real world): an integer that never goes below zero. down waits (sleeps on
    the semaphore) while it is zero, then decrements; up increments and wakes sleepers. Use a Spinlock and
    sleep/wakeup; the count is a plain attribute protected by the lock."""
    def __init__(self, n):
        self.lock = Spinlock('sem'); self.count = n

def down(s):
    # TODO (part 3)
    yield from pause()

def up(s):
    # TODO (part 3)
    yield from pause()
