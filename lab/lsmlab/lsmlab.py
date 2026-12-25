r"""lsmlab: a storage engine of sorted tables (module E1). Run `python3 check_lsmlab.py 1` (or 2, 3, 4, all).
Everything marked TODO is yours. Standard library only. All parts run in the browser: the disk is simulated.

An Entry is one version of a key. seq is a number that grows with every write. value is None if the key was deleted.
Order everywhere: keys ascending, and for one key the newest version (the largest seq) first."""
import bisect, collections, hashlib, heapq, random, struct, zlib

Entry = collections.namedtuple("Entry", "key seq value")
def order(e): return (e.key, -e.seq)


# ---------------------------------------------------------------- PART 1: one table
def varint(n):
    """A number from 0 to 2**64 - 1 in 7-bit pieces, the lowest first. Each byte but the last has its top bit set."""
    return b""  # TODO


def read_varint(data, at):
    """(number, place behind it). ValueError if the bytes end too early or the number needs more than 64 bits."""
    return 0, at  # TODO


RESTART = 16
def build_block(entries):
    """The bytes of a block. For each entry: varint of the number of bytes that its key shares with the key before it, varint
    of the number of other key bytes, varint seq, varint of 0 for a deletion and of the value's length + 1 otherwise, the other
    key bytes, the value.
    Every RESTART-th entry, beginning with the first, shares 0. After the entries: the places of those entries, their number,
    and zlib.crc32 of all bytes before it. These are 32-bit numbers, little-endian."""
    return b""  # TODO


def read_block(data):
    """The list of entries. ValueError if anything is wrong with the bytes."""
    return []  # TODO


def find(block, key, seq):
    """The first entry whose key is `key` and whose own seq is at most `seq`, or None. The block has been checked already.
    Use the places at the end: look at about log2(number of places) keys, and then at no more than 2 * RESTART entries."""
    return None  # TODO


def make_filter(keys, bits_per_key=10):
    """A Bloom filter. m = max(64, bits_per_key * number of different keys), rounded up to a multiple of 8. k = the whole part
    of 0.69 * bits_per_key, but at least 1. For each key: a, b = struct.unpack("<QQ", hashlib.blake2b(key,
    digest_size=16).digest()), and the bits (a + j * b) % m for j below k are set. Bit i is bit i % 8 of byte i // 8, counted from
    the lowest. The last byte is k."""
    return b""  # TODO


def may_contain(filter, key): return True  # TODO


FOOTER = struct.Struct("<QQQQI4s")  # place and length of the index block, of the filter, crc32 of these 32 bytes, b"LSM1"
def build_table(entries, block_bytes=4096):
    """A whole file. Data blocks: a block ends as soon as its entries have at least block_bytes bytes (without the places and
    what follows them). Then the filter with its crc32 behind it, which counts in its length. Then an index block, in the
    same format: for each data block, an entry with the key and seq of its last entry, and as its value varint(place) +
    varint(length). Then the footer."""
    return b""  # TODO


class Table:
    """Reads such a file through read(place, length), which costs time. Opening needs at most 3 reads. The index and the filter
    stay in memory, and data blocks don't. Anything wrong, at opening or later: ValueError."""
    def __init__(self, read, size): pass  # TODO

    def get(self, key, seq):
        """The newest entry of the key with a seq of at most `seq`, or None. One read, or none if the filter excludes it."""
        return None  # TODO

    def entries(self, start=b""):
        """All entries with keys from start on, in order. Reads a block only when it is needed."""
        return iter(())  # TODO


# ---------------------------------------------------------------- PART 2: merging
def merge(runs):
    """One ordered sequence from several. Keep only one entry of each run in memory: a run may be endless."""
    return iter(())  # TODO


def compact(runs, snapshots, below):
    """The merged entries without those that nobody can see any more.
    snapshots: seqs. A reader with snapshot s sees, for each key, the newest version whose seq is at most s. Readers without a
    snapshot see the newest version. All of them must see the same as before.
    below(key): True if tables that are older than all these runs might contain the key. Then a deletion that somebody sees has
    to stay, since it hides what is there. If it is False, a deletion must go if you keep nothing older of its key.
    Keep no version that no reader sees."""
    return iter(())  # TODO


# ---------------------------------------------------------------- given: a disk that loses what isn't synced
class Disk:
    """append, read, size, rename and delete work at once for the running program. After a power cut (crash) this is left:
    - of each file, the bytes that were there at its last sync. Of what was appended later, any part may be there, damaged or not.
    - of the names, what they were at the last sync_names. Each creation, renaming and deletion since then may have happened or not."""
    def __init__(self, rng=None): self.live = {}; self.safe = {}; self.pending = []; self.rng = rng or random.Random(0)
    def append(self, name, data):
        if name not in self.live: f = [bytearray(), 0]; self.live[name] = f; self.pending.append([(name, f)])
        self.live[name][0] += data
    def sync(self, name): self.live[name][1] = len(self.live[name][0])
    def read(self, name, place, length): return bytes(self.live[name][0][place:place + length])
    def size(self, name): return len(self.live[name][0])
    def rename(self, old, new): f = self.live.pop(old); self.live[new] = f; self.pending.append([(old, None), (new, f)])
    def delete(self, name): del self.live[name]; self.pending.append([(name, None)])
    def names(self): return sorted(self.live)
    def sync_names(self): self.safe = dict(self.live); self.pending = []
    def crash(self):
        r = self.rng
        for changes in self.pending:
            if r.random() < .5: self.safe.update(changes)
        self.live = {n: f for n, f in self.safe.items() if f}
        for f in self.live.values():
            tail = f[0][f[1]:]; tail = tail[:r.choice([0, r.randint(0, len(tail)), len(tail)])]
            if tail and r.random() < .5: tail[r.randrange(len(tail))] ^= 1 << r.randrange(8)
            f[0] = f[0][:f[1]] + tail; f[1] = len(f[0])
        self.safe = dict(self.live); self.pending = []


# ---------------------------------------------------------------- PARTS 3 and 4: the store
class Store:
    """Keys and values that survive a power cut. Keys and values are bytes.
    A write goes into a log and into memory. When the keys and values in memory have at least `memory` bytes, they become a table
    in level 0, and the log can go. Names: logs end in .log, tables in .sst. How you keep the list of the tables is up to you.

    Part 3. When write() returns, its changes survive a crash. If it crashes in the middle, all its changes are there or none.
    One write needs one sync, apart from the times when a table is made. Opening a store, also after a crash, brings everything
    back and deletes files that aren't needed. A crash during that must do no harm either.

    Part 4, policy "leveled". Tables in level 0 may overlap. In each other level they don't. When level 0 has 4 tables, merge
    them, and the tables of level 1 that overlap with them, into new tables of level 1. A table has about table_bytes bytes. When
    level n (from 1) has more than table_bytes * fanout ** n bytes, take one table, going round through the keys, and merge it
    with those of level n + 1 that overlap with it. A table that overlaps with nothing below moves down without being
    rewritten. Go on until every level is within its limit.
    Policy "tiered". Each table is a run of any size. When a level has `fanout` runs, merge them into one run of the next level.
    In both: delete old tables as soon as nobody needs them. A scan that has begun still needs its tables."""
    def __init__(self, disk, memory=4096, table_bytes=4096, block_bytes=512, fanout=4, policy="leveled"): pass  # TODO

    def write(self, changes): pass  # TODO  a list of (key, value or None). If a key comes twice, the last one counts
    def put(self, key, value): self.write([(key, value)])
    def delete(self, key): self.write([(key, None)])
    def get(self, key, snapshot=None): return None  # TODO  the value, or None
    def scan(self, start=b"", end=None, snapshot=None):
        """(key, value) in order, from start up to but without end. As the store was when scan was called, whatever is written
        in the meantime. Reads blocks only as they are needed."""
        return iter(())  # TODO
    def snapshot(self): return 0  # TODO  something to give to get and scan. It is over when the store is closed or crashes
    def release(self, snapshot): pass  # TODO
    def levels(self): return []  # TODO  for each level a list of (first key, last key, bytes), one for each table
