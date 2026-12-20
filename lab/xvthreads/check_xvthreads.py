# Checker for xvthreads. Put it next to xvthreads.py and run:
#   python3 check_xvthreads.py 1          (or 2, 3, or all)
#   python3 check_xvthreads.py all --seed 12345   (repeat a run exactly)
# Needs Python 3.8 or later. Read it after you pass, not before. Every check runs your code under many random
# interleavings; the gate is ten passing runs in a row with new seeds.
import importlib.util, os, random, sys, time

path = os.environ.get('XV_PATH', 'xvthreads.py')
spec = importlib.util.spec_from_file_location('xvthreads', os.path.abspath(path)); X = importlib.util.module_from_spec(spec); spec.loader.exec_module(X)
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
def fresh():
    X.ptable.locked._v = 0
    return X.Machine(R.randrange(1 << 30))

# ---------------------------------------------------------------- part 1
if want(1):
    def t_mutex():
        for trial in range(300):
            m = fresh(); lk = X.Spinlock('L'); inside = X.Cell(0, 'inside'); bad = []
            def worker(k):
                for _ in range(k):
                    yield from X.acquire(lk)
                    n = yield from X.load(inside); yield from X.store(inside, n + 1)
                    if n != 0: bad.append(1)
                    yield from X.pause()
                    n = yield from X.load(inside); yield from X.store(inside, n - 1)
                    yield from X.release(lk)
            for i in range(R.randint(2, 4)): m.spawn(worker, R.randint(1, 5))
            r = m.run(50000)
            if r != 'done': return f'trial {trial}: {r} (does release really release?)'
            if bad: return f'trial {trial}: two threads were inside the critical section at once'
        if lk.locked.peek() != 0: return 'the lock is still held at the end'
        return True
    check(1, 'acquire and release give mutual exclusion under 300 random interleavings', t_mutex)


    def t_hash():
        for trial in range(60):
            m = fresh(); t = X.HashTable(); nthreads = R.randint(2, 4); keys = list(range(R.randint(30, 80))); R.shuffle(keys)
            parts = [keys[i::nthreads] for i in range(nthreads)]
            def putter(ks):
                for k in ks: yield from X.put(t, k, k * 10)
            for ks in parts: m.spawn(putter, ks)
            if m.run(200000) != 'done': return f'trial {trial}: the putters did not finish'
            got = {}
            for b in t.buckets:
                for k, v in b.peek(): got[k] = v
            missing = [k for k in keys if got.get(k) != k * 10]
            if missing: return f'trial {trial}: {len(missing)} keys missing after {nthreads} threads put {len(keys)} keys'
        return True
    check(1, 'the hash table loses no keys with 2 to 4 threads putting at once', t_hash)

    def t_parallel():
        # two threads putting to different buckets must be able to be inside put at the same time
        overlap = 0
        for trial in range(100):
            m = fresh(); t = X.HashTable(); inside = {}
            orig_store = X.store
            def putter(ks, name):
                for k in ks:
                    inside[name] = k % X.NBUCKET
                    yield from X.put(t, k, 1)
                    inside.pop(name, None)
            seen = []
            def watch():
                for _ in range(400):
                    if len(inside) == 2 and len(set(inside.values())) == 2:
                        a, b = list(inside.values())
                        if t.locks[a].locked.peek() and t.locks[b].locked.peek(): seen.append(1)
                    yield from X.pause()
            if not hasattr(t, 'locks') or len(t.locks) != X.NBUCKET or len(set(map(id, t.locks))) != X.NBUCKET:
                return 'HashTable needs a list `locks` with a separate Spinlock for each bucket'
            m.spawn(putter, [0, 7, 14, 21, 28], 'A'); m.spawn(putter, [1, 8, 15, 22, 29], 'B'); m.spawn(watch)
            m.run(100000); overlap += len(seen)
        return True if overlap > 0 else 'two puts to different buckets never held their locks at the same time: is there one lock for the whole table?'
    check(1, 'puts to different buckets run in parallel (one lock per bucket)', t_parallel)

    def t_transfer():
        for trial in range(200):
            m = fresh(); n = R.randint(2, 4); acc = [X.Cell(100, f'acc{i}') for i in range(n)]; locks = [X.Spinlock(f'a{i}') for i in range(n)]
            def mover(jobs):
                for a, b, amt in jobs: yield from X.transfer(acc, locks, a, b, amt)
            want_bal = [100] * n
            for _ in range(R.randint(2, 4)):
                jobs = []
                for _ in range(R.randint(1, 6)):
                    a = R.randrange(n); b = R.choice([i for i in range(n) if i != a]); amt = R.randint(1, 30); jobs.append((a, b, amt)); want_bal[a] -= amt; want_bal[b] += amt
                m.spawn(mover, jobs)
            r = m.run(100000)
            if r != 'done': return f'trial {trial}: {r}; with transfers in both directions, a fixed lock order is what prevents deadlock'
            if sum(c.peek() for c in acc) != 100 * n: return f'trial {trial}: money was created or destroyed ({sum(c.peek() for c in acc)} instead of {100 * n})'
            if [c.peek() for c in acc] != want_bal: return f'trial {trial}: balances {[c.peek() for c in acc]}, expected {want_bal} (a transfer was lost)'
        return True
    check(1, 'transfers in both directions: no deadlock, and the total is conserved', t_transfer)

# ---------------------------------------------------------------- part 2
if want(2):
    def t_queue():
        # the book's one-slot queue, built on your sleep and wakeup
        slept = []
        for trial in range(300):
            m = fresh(); lk = X.Spinlock('q'); slot = {'p': None}; got = []
            def send(vals):
                for v in vals:
                    yield from X.acquire(lk)
                    while slot['p'] is not None: yield from X.sleep(slot, lk)
                    slot['p'] = v; yield from X.wakeup(slot); yield from X.release(lk)
            def recv(n):
                for _ in range(n):
                    yield from X.acquire(lk)
                    while slot['p'] is None: yield from X.sleep(slot, lk)
                    got.append(slot['p']); slot['p'] = None; yield from X.wakeup(slot); yield from X.release(lk)
            k = R.randint(1, 8); m.spawn(send, list(range(k))); m.spawn(recv, k)
            def watch():
                while any(q.state != 'DONE' for q in m.procs[:2]):
                    if any(q.state == 'SLEEPING' for q in m.procs[:2]): slept.append(1)
                    yield from X.pause()
            m.spawn(watch)
            r = m.run(100000)
            if r != 'done': return f'trial {trial}: {r} after {len(got)} of {k} values: a lost wakeup?'
            if got != list(range(k)): return f'trial {trial}: received {got}'
        return True if slept else 'no thread ever slept: sleep must put the thread to sleep, not spin'
    check(2, 'sleep and wakeup: the book’s one-slot queue never loses a wakeup (300 interleavings)', t_queue)

    def t_sleeping():
        m = fresh(); lk = X.Spinlock('x'); ch = object(); states = []
        def sleeper():
            yield from X.acquire(lk); yield from X.sleep(ch, lk); yield from X.release(lk)
        def watcher():
            for _ in range(200): yield from X.pause()
            states.append(m.procs[0].state)
            yield from X.wakeup(ch)
        m.spawn(sleeper); m.spawn(watcher); r = m.run(100000)
        if states != ['SLEEPING']: return f'a thread waiting in sleep should be SLEEPING (not spinning); it was {states}'
        if r != 'done': return f'wakeup did not wake the sleeper ({r})'
        return True if X.ptable.locked.peek() == 0 and lk.locked.peek() == 0 else 'a lock was left held'
    check(2, 'a sleeping thread really sleeps, and wakeup wakes it', t_sleeping)

    def t_pipe():
        for trial in range(150):
            m = fresh(); p = X.Pipe(); nw = R.randint(1, 2); nr = R.randint(1, 3) if nw == 1 else 1
            data = [[w * 1000 + i for i in range(R.randint(0, 25))] for w in range(nw)]; chunks = []; closed = []
            def writer(d):
                pos = 0
                while pos < len(d):
                    k = R.randint(1, 6); yield from X.pipewrite(p, d[pos:pos + k]); pos += k
                closed.append(1)
                if len(closed) == nw: yield from X.pipeclose(p)
            early = []
            def reader():
                while True:
                    c = yield from X.piperead(p, R.randint(1, 5))
                    if not c:
                        if p.writeopen: early.append(1)
                        return
                    chunks.append(c)
            for d in data: m.spawn(writer, d)
            for _ in range(nr): m.spawn(reader)
            r = m.run(300000)
            if r != 'done': return f'trial {trial}: {r} with {nw} writer(s) and {nr} reader(s) (lost wakeup, or a reader that never sees end of file?)'
            if early: return f'trial {trial}: piperead returned end of file (an empty list) while the writer was still open: sleep in a loop that rechecks the condition'
            allb = [x for c in chunks for x in c]
            if sorted(allb) != sorted(x for d in data for x in d): return f'trial {trial}: bytes lost or duplicated'
            for w, d in enumerate(data):
                mine = [x for x in allb if x // 1000 == w]
                if nr == 1 and mine != d: return f'trial {trial}: writer {w}’s bytes arrived out of order'
            if nw == 1 and nr > 1:
                for c in chunks:
                    if any(c[i + 1] != c[i] + 1 for i in range(len(c) - 1)): return f'trial {trial}: a read returned bytes that were not consecutive'
        return True
    check(2, 'pipes: several writers or readers, a buffer of 4, every byte once and in order', t_pipe)

    def t_barrier():
        for trial in range(150):
            m = fresh(); n = R.randint(1, 4); b = X.Barrier(n); rounds = R.randint(1, 6); pos = [0] * n; bad = []
            def worker(i):
                for r in range(rounds):
                    for _ in range(R.randint(0, 4)): yield from X.pause()
                    pos[i] = r
                    yield from X.barrier(b)
                    if min(pos) < r: bad.append((i, r, list(pos)))
            for i in range(n): m.spawn(worker, i)
            r = m.run(300000)
            if r != 'done': return f'trial {trial}: {r} with {n} threads and {rounds} rounds'
            if bad: return f'trial {trial}: thread {bad[0][0]} left round {bad[0][1]} while others were still at {bad[0][2]}'
            if b.round != rounds: return f'trial {trial}: b.round is {b.round}, expected {rounds}'
        return True
    check(2, 'barriers: nobody leaves a round early, across many rounds', t_barrier)

# ---------------------------------------------------------------- part 3
if want(3):
    def t_ticket():
        for trial in range(150):
            m = fresh(); t = X.TicketLock('t'); inside = []; both = []; grants = []
            def worker(k):
                for _ in range(k):
                    yield from X.ticket_acquire(t); grants.append(X.me().name); inside.append(1)
                    if len(inside) > 1: both.append(1)
                    yield from X.pause(); inside.pop(); yield from X.ticket_release(t)
            for _ in range(R.randint(2, 4)): m.spawn(worker, R.randint(1, 4))
            r = m.run(200000)
            if r != 'done': return f'trial {trial}: {r}'
            if both: return f'trial {trial}: two threads held the ticket lock at once'
            order = [who for (op, cell, who, old) in sorted((e for e in m.log if e[0] == 'faa' and e[1] == 't.next'), key=lambda e: e[3])]
            if order != grants: return f'trial {trial}: the lock was granted in the order {grants[:6]}…, not in ticket order {order[:6]}…'
        return True
    check(3, 'ticket locks: mutual exclusion, granted strictly in ticket order', t_ticket)

    def t_sem():
        for trial in range(200):
            m = fresh(); k = R.randint(1, 3); s = X.Semaphore(k); inside = []; peak = []
            def worker(j):
                for _ in range(j):
                    yield from X.down(s); inside.append(1); peak.append(len(inside))
                    for _ in range(R.randint(0, 3)): yield from X.pause()
                    inside.pop(); yield from X.up(s)
            for _ in range(R.randint(2, 5)): m.spawn(worker, R.randint(1, 4))
            r = m.run(300000)
            if r != 'done': return f'trial {trial}: {r} (a lost wakeup in down or up?)'
            if max(peak) > k: return f'trial {trial}: {max(peak)} threads passed down() on a semaphore of {k}'
            if s.count != k: return f'trial {trial}: count ended at {s.count}, expected {k}'
        return True
    check(3, 'semaphores: never more than n inside, no lost wakeups', t_sem)

    def t_sem_queue():
        # a bounded buffer from two semaphores and a lock, as the book's real-world section suggests
        for trial in range(150):
            m = fresh(); size = R.randint(1, 3); empty = X.Semaphore(size); full = X.Semaphore(0); lk = X.Spinlock('b'); buf = []; out = []; over = []
            def prod(vals):
                for v in vals:
                    yield from X.down(empty); yield from X.acquire(lk); buf.append(v)
                    if len(buf) > size: over.append(1)
                    yield from X.release(lk); yield from X.up(full)
            def cons(n):
                for _ in range(n):
                    yield from X.down(full); yield from X.acquire(lk); out.append(buf.pop(0)); yield from X.release(lk); yield from X.up(empty)
            n = R.randint(1, 15); m.spawn(prod, list(range(n))); m.spawn(cons, n)
            r = m.run(300000)
            if r != 'done' or out != list(range(n)) or over: return f'trial {trial}: {r}, received {out[:8]}, overflow {bool(over)}'
        return True
    check(3, 'a bounded buffer from two semaphores', t_sem_queue)

for p in sorted(set(p for p, _ in results)):
    rs = [ok for q, ok in results if q == p]; print(f'part {p}: {sum(rs)} of {len(rs)}')
print('all checks pass' if all(ok for _, ok in results) else 'some checks fail')
