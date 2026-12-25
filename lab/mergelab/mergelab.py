r"""mergelab: copies that are changed without asking each other (module E3). Run `python3 check_mergelab.py 1` (or 2, 3, 4, all).
Everything marked TODO is yours. Standard library only. All parts run in the browser: the network is simulated.

A vector is a dict from names of servers to numbers above 0. {"a": 3} means: the events 1, 2 and 3 of server a, and nothing
else. A name that is missing counts as 0. A dot is one single event: ("a", 3).
No function may change what it is given."""
import collections, hashlib, random


# ---------------------------------------------------------------- PART 1: which value is newer?
def compare(a, b):
    """"=" if both vectors contain the same events, "<" if b has all events of a and more, ">" the other way round, and "|" if each
    has an event that the other doesn't have."""
    return "="  # TODO


def join(a, b): return {}  # TODO  the vector with the events of both


# What a server keeps for one key. context: a vector, all events that this copy has heard of. values: a dict from dots to values. Each
# dot is the event that wrote the value. A dot that is in the context but not in values belongs to a value that was replaced.
Cell = collections.namedtuple("Cell", "context values")
EMPTY = Cell({}, {})


def read(cell):
    """Given. What a client gets: all values that stand side by side, and the context, which it sends back when it writes."""
    return [cell.values[d] for d in sorted(cell.values)], dict(cell.context)


def write(cell, server, value, context):
    """The cell after a client has written value at this server. context is what the client got from its last read, perhaps at another
    server, or {} if it never read.
    The new value replaces exactly those that the client had seen. Others stay beside it. Its dot is an event of this server
    that has never been used."""
    return cell  # TODO


def delete(cell, context): return cell  # TODO  remove the values that the client had seen. No new event


def merge(a, b):
    """One cell from two copies. A value stays unless one of the copies had it once and has it no longer."""
    return a  # TODO


def digest(cell):
    """Given: 16 hex digits that are equal if two cells are."""
    return hashlib.sha256(repr((sorted(cell.context.items()), sorted(cell.values))).encode()).hexdigest()[:16]


# ---------------------------------------------------------------- PART 2: data that merges by itself
# Each copy is an object with the name of its server. x.merge(y) takes over what y knows, and leaves y as it is. In whatever order, and
# however often, copies are merged: if they have heard of the same changes, value() is the same.
class Counter:
    def __init__(self, server): self.server = server  # TODO
    def add(self, n): pass  # TODO  n may be negative
    def value(self): return 0  # TODO
    def merge(self, other): pass  # TODO


class Latest:
    """One value. The write with the latest time wins, and for equal times the one of the server with the larger name.
    Clocks may be wrong. But who writes after having seen another write must win over that one."""
    def __init__(self, server): self.server = server  # TODO
    def set(self, value, now): pass  # TODO  now: a whole number, from this server's clock
    def value(self): return None  # TODO
    def merge(self, other): pass  # TODO


class Set:
    """An element is in the set if somebody has added it, and nobody who had seen that has removed it. So if one adds and another
    removes it at the same time, it stays. An element that was removed can be added again.
    What is no longer in the set must leave nothing behind that grows with every removed element. The idea is that of Cell, with one
    context for the whole set."""
    def __init__(self, server): self.server = server  # TODO
    def add(self, element): pass  # TODO
    def remove(self, element): pass  # TODO
    def value(self): return set()  # TODO
    def merge(self, other): pass  # TODO
    def size(self): return 0  # TODO  how many numbers you store: entries of the context, plus dots


class Stock:
    """A number that must never fall below 0, whatever the others do in the meantime. Each server has a share, and only takes from that.
    value() is what is left as far as this copy knows, and share() is what this server may still take."""
    def __init__(self, server): self.server = server  # TODO
    def add(self, n): pass  # TODO  n new pieces, for the share of this server
    def take(self, n): return False  # TODO  True, and n fewer, if the share is enough. Otherwise False, and nothing changes
    def give(self, n, server): return False  # TODO  move n from this share to another's. False if the share isn't enough
    def share(self): return 0  # TODO
    def value(self): return 0  # TODO
    def merge(self, other): pass  # TODO


# ---------------------------------------------------------------- PART 3: finding the difference
FANOUT, DEPTH = 16, 4
def path(key): return hashlib.sha256(key.encode()).hexdigest()[:DEPTH]  # given: the leaf in which a key lives


class Tree:
    """A hash tree over keys and their digests. A path is a string of 0 to DEPTH hex digits, and "" is the root. A leaf is a path of
    DEPTH digits. Its hash comes from the keys in it and their digests, in the order of the keys. The hash of an inner path comes from
    the hashes of its 16 children. An empty leaf, and an inner path without any key below, has the hash ""."""
    def __init__(self): pass  # TODO
    def set(self, key, digest): pass  # TODO  add or change one key. Compute only the hashes on the way from its leaf to the root
    def hash(self, path): return ""  # TODO


def begin(tree): return {"hashes": {"": tree.hash("")}, "leaves": {}}  # given: the first message


def step(tree, message):
    """What one side does with a message from the other. Returns (reply or None, keys).
    message["hashes"]: paths with the other side's hashes. message["leaves"]: paths of leaves, each with a dict of all its keys and
    their digests on the other side.
    For a hash that is different here: if it is an inner path, the reply has the hashes of its 16 children, also those that are "". If
    it is a leaf, the reply has this side's content of the leaf.
    keys: a set with the keys that are different, or missing on one side, in the leaves that arrived. Such a leaf needs no reply: the
    side that knows the keys can act.
    None if there is nothing to say."""
    return None, set()  # TODO


# ---------------------------------------------------------------- PART 4: a store on several servers
class Node:
    """One server. Everything goes through messages, which may be lost, late, or come twice. Nobody waits: each method returns at once.

    order(key): given, the names of all servers in the order of preference for this key. The first N are its homes.
    send(server, message): a message is anything made of numbers, strings, None, tuples, lists, dicts and Cells.
    tick(now) is called about every 0.1 seconds, on all servers that are up.
    cells: what this server keeps of its own, by key. hints: what it keeps for others: {server: {key: cell}}. Both survive a crash.
    restart() is called after one, and everything else is lost.

    put and get are called at a home of the key. done is called exactly once, with None if it didn't work within `timeout`.
    put: write here, and send the new cell to the other homes. When W servers have it, this one included: done(context), with the
      context of the new cell. value None deletes.
    get: ask the homes. When R cells are there, this server's included: done(what read says about all of them merged).
    None from done says nothing about what happened. A put may still take effect.

    sloppy: if a home hasn't answered after timeout / 3, the next server in the order that isn't a home takes its place, and counts
      for W and R. For a put it keeps the cell in hints, for that home. For a get it answers with what it has in hints for it, or
      EMPTY. Whoever has hints sends them to their owner about once a second, and drops one when the owner has confirmed it.
    Read repair: when all homes have answered, or at the timeout, send the merged cell to each home that answered with another one.
    Comparing: about once a second, choose another server by chance, and compare the keys for which both are homes, with a Tree
      for each other server. Exchange the cells that are different. The rest of the data must not be sent."""
    def __init__(self, name, order, send, N=3, R=2, W=2, timeout=1.0, sloppy=True, rng=random):
        self.name = name; self.cells = {}; self.hints = {}  # TODO

    def put(self, key, value, context, now, done): pass  # TODO
    def get(self, key, now, done): pass  # TODO
    def receive(self, sender, message, now): pass  # TODO
    def tick(self, now): pass  # TODO
    def restart(self): pass  # TODO
