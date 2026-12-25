r"""timelab: before, after, and what a database may show (module E4). Run `python3 check_timelab.py 1` (or 2, 3, 4, all).
Everything marked TODO is yours. Standard library only. All parts run in the browser: time and network are simulated."""
import collections, random


# ---------------------------------------------------------------- PART 1: order without a clock
def before(trace):
    """trace: a dict from the name of a process to its events, in their order. An event is ("do", id), ("send", id, message) or
    ("get", id, message). Each message is sent once, and received at most once.
    The set of all pairs (a, b) of ids for which a happened before b: a comes earlier in the same process, or a sent what b got, or
    there is a chain of such steps from a to b."""
    return set()  # TODO


class Clock:
    """Lamport's clock. A stamp is (number, name). If a happened before b, the stamp of a must be smaller."""
    def __init__(self, name): self.name = name  # TODO
    def tick(self): return (0, self.name)  # TODO  the stamp of a new event here. A message is sent with the stamp of its sending
    def get(self, stamp): return (0, self.name)  # TODO  the stamp of the event of receiving a message that carries this stamp


class Mutex:
    """A lock without a server that hands it out, after section "Ordering the events totally" of Lamport's paper. Each process keeps a
    queue of all requests that it knows. It holds the lock if its own request is the smallest in its queue, and it has got
    something from every other process with a larger stamp than its request.
    send(name, message): messages between two processes arrive in the order in which they were sent, and none is lost.
    A message is a tuple. Its first element is its stamp."""
    def __init__(self, name, others, send): self.name, self.others, self.send = name, list(others), send  # TODO
    def request(self): pass  # TODO  not called again before release
    def release(self): pass  # TODO  only called while holds() is True
    def receive(self, sender, message): pass  # TODO
    def holds(self): return False  # TODO


# ---------------------------------------------------------------- PART 2: is this history possible?
# One operation, as its client saw it. It began at start, and the answer came at end. If no answer came, end and result are None: then
# nobody knows whether it took effect, and it may have done so at any time after start, or never.
Op = collections.namedtuple("Op", "client start end key action arg result")


def apply(state, action, arg):
    """Given: what one key does, if there were only one copy and one operation at a time. (new state, result). A new key is None."""
    if action == "read": return state, state
    if action == "write": return arg, None
    if action == "cas": return (arg[1], True) if state == arg[0] else (state, False)
    if action == "add": n = (state or 0) + arg; return n, n
    raise ValueError(action)


def linearizable(history):
    """Is there an order of the operations in which each has the result that it had, and an operation that ended before another
    began comes before it? If so, the list of their places in history, in such an order. If not, None.
    Operations without an answer may be left out. Each key is a matter of its own.
    A history with 1,000 operations of 5 clients must take a few seconds at most. So don't try the same thing twice: what matters is
    only which operations are done, and the state."""
    return None  # TODO


def sequential(history):
    """The same, but time doesn't count, only the order within each client: an operation that ended before the same client began
    another one comes before it. All keys together this time: there must be one order for everything."""
    return None  # TODO


# ---------------------------------------------------------------- PART 3: promises to one user
class Replica:
    """Given. A copy that follows the log of a leader, and may be behind. position: how many entries it has applied."""
    def __init__(self): self.position = 0; self.data = {}; self.reads = 0
    def follow(self, leader, upto):
        for k, v in leader.log[self.position:upto]: self.data[k] = v
        self.position = max(self.position, min(upto, len(leader.log)))
    def read(self, key): self.reads += 1; return self.data.get(key)


class Leader(Replica):
    """Given. All writes go through it."""
    def __init__(self): super().__init__(); self.log = []
    def write(self, key, value): self.log.append((key, value)); self.follow(self, len(self.log)); return self.position


class Session:
    """What one user sees, whichever copy answers:
    - his own writes, from the moment at which they are confirmed,
    - and never anything older than what he has seen before.
    Ask the leader only if no replica is far enough. Which replica is asked shouldn't always be the same.
    token() is something small that can be given to a new Session, for example on another device, which then promises the same."""
    def __init__(self, leader, replicas, token=0, rng=random): self.leader, self.replicas = leader, replicas  # TODO
    def write(self, key, value): pass  # TODO
    def read(self, key): return None  # TODO
    def token(self): return 0  # TODO


def complaints(steps):
    """What one user saw, in order: ("write", key, version) or ("read", key, version). Versions of a key grow with each write to it, by
    whomever, and 0 means that nothing was there.
    A set of (place in steps, "own write") for each read that is older than an own write before it, and (place, "backwards") for each
    read that is older than an earlier read of the same key. Both can hold for one read."""
    return set()  # TODO


# ---------------------------------------------------------------- PART 4: time that is only nearly right
class Locks:
    """A server that lends out one lock for `length` seconds of its own clock. now is always its clock.
    Every time the lock is lent anew, the number (the token) is larger than all before."""
    def __init__(self, length): self.length = length  # TODO
    def acquire(self, client, now): return None  # TODO  a token, or None while somebody else has it. The holder himself gets his token
    #                                              again, and the time begins anew. At exactly now == end, the time is over
    def renew(self, token, now): return False  # TODO  True, and the time begins anew, if this token still has the lock
    def release(self, token): pass  # TODO  ignored if this token no longer has the lock


class Holder:
    """The client's side. Its clock shows another time than the server's, and may run a little slower: while it shows x seconds, at most
    x * (1 + drift) pass on the server's. The answer of the server may have been on its way for long."""
    def __init__(self, length, drift): self.length, self.drift = length, drift  # TODO
    def asking(self, now): pass  # TODO  called when it sends the question
    def got(self, token): pass  # TODO  the answer to that question: a token, or None
    def may_work(self, now): return False  # TODO  True only if nobody else can have the lock at this moment, whatever the clocks did


class Store:
    """What the lock protects. Even a client that is wrong about its lock must do no harm: once a write with some token was accepted, no
    write with a smaller one is."""
    def __init__(self): self.data = {}  # TODO
    def write(self, key, value, token): return False  # TODO


WAIT = "wait"
class Shard:
    """One part of a database, with a clock of its own that knows how wrong it may be: clock() is (earliest, latest), two whole numbers,
    and the true time is between them. This is Spanner's TrueTime. All shards promise together: if one write is finished before
    another begins, anywhere, then its time is smaller. And the time of a write is a true time between its begin and its end.
    - begin(writes): writes is a dict. Returns a ticket. Choose the time of the write: a whole number that can't lie in the past, and
      is larger than all times that this shard has given to writes or answered reads for.
    - finished(ticket): the time of the write, once that time is surely over. Until then None.
    - read(key, time): the value at that time, from the latest write whose time isn't larger. None if there is none. WAIT, if
      one of its writes with such a time isn't finished yet. After an answer, no new write may get a time up to this one."""
    def __init__(self, clock): self.clock = clock  # TODO
    def begin(self, writes): return None  # TODO
    def finished(self, ticket): return None  # TODO
    def read(self, key, time): return None  # TODO


def now_for_reading(clock): return 0  # TODO  a time for a read on many shards that sees every write that is finished by now
