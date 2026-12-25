r"""dnslab: names, zones, a resolver and a DNS server (module N9). Run `python3 check_dnslab.py 1` (or 2, 3, 4, all).
Everything marked TODO is yours. Standard library only, and not socket.getaddrinfo or its relatives.
Parts 1 to 3 have no sockets and run in the browser. Part 4 uses ports on your own machine (127.0.0.1) only.

A name is a tuple of labels, each of them bytes, without the root at the end: www.Example.com is
(b"www", b"Example", b"com"), and the root is (). Large and small letters A-Z count alike when names are compared,
and are kept as they are when names are passed on."""
import collections, os, secrets, socket, struct, threading, time

A, NS, CNAME, SOA, MX, TXT, AAAA, OPT = 1, 2, 5, 6, 15, 16, 28, 41
IN = 1
OK, FORMERR, SERVFAIL, NXDOMAIN, NOTIMP, REFUSED = 0, 1, 2, 3, 4, 5

# data, by type:  A, AAAA: 4 or 16 bytes.  NS, CNAME: a name.  MX: (preference, name).
# SOA: (mname, rname, serial, refresh, retry, expire, minimum).  TXT: a tuple of bytes.  Others: the bytes as they are.
Record = collections.namedtuple("Record", "name type cls ttl data")
Question = collections.namedtuple("Question", "name type cls")


class Message:
    """flags: a set of "qr" (it is a response), "aa" (authoritative), "tc" (cut short), "rd" (recursion desired), "ra"."""
    def __init__(self, id=0, flags=(), opcode=0, rcode=OK, questions=(), answers=(), authority=(), additional=()):
        self.id, self.flags, self.opcode, self.rcode = id, set(flags), opcode, rcode
        self.questions, self.answers, self.authority, self.additional = map(list, (questions, answers, authority, additional))
    def __repr__(self): return f"Message(id={self.id}, flags={sorted(self.flags)}, opcode={self.opcode}, rcode={self.rcode}, questions={self.questions}, answers={self.answers}, authority={self.authority}, additional={self.additional})"
    def __eq__(self, o): return repr(self) == repr(o)


def name(text): return tuple(x.encode() for x in text.strip(".").split(".") if x)
def text(n): return ".".join(x.decode("latin-1") for x in n) + "."
def low(n): return tuple(x.lower() for x in n)  # for comparing


# ---------------------------------------------------------------- PART 1: bytes
def parse(data):
    r"""The Message in some bytes. ValueError if they aren't one.
    Header, 12 bytes: id | 16 bits: QR 1, opcode 4, AA 1, TC 1, RD 1, RA 1, 3 that are ignored, rcode 4 | the numbers of
    questions, answers, authority and additional records, 16 bits each. All numbers are big-endian.
    Question: name, type, class. Record: name, type, class, ttl (32 bits; with the top bit set, it counts as 0, except
    for OPT), length of the data, data.
    Name: labels, each a length byte from 1 to 63 and that many bytes, and 0 at the end. If the top two bits of the length
    byte are 11, the lower 14 bits of two bytes are a position in the message, and the name goes on there. This may happen
    several times. Such a position must lie before the place where the present piece of the name began.
    01 and 10 at the top are errors. A whole name has at most 255 bytes, with all length bytes and the final 0.
    Names in the data of NS, CNAME, MX and SOA may use positions too. The data must have exactly the length that is given.
    Bytes left over at the end are an error."""
    return Message()  # TODO


def build(m, limit=65535):
    """The bytes of a Message. Every name (of questions, records, and in the data of NS, CNAME, MX and SOA) is written with a
    position as soon as the rest of it already stands in the message, letter for letter, at a place below 16384. (Standards
    would allow large for small. But then the reader would see other letters than you were given.)
    If the result has more than limit bytes: leave out whole records, from the end, until it fits, and set "tc" if one of
    them was an answer or authority record. An OPT record is always kept, even if records before it are dropped.
    ValueError if a label is empty or longer than 63 bytes, or a name longer than 255."""
    return b""  # TODO


# ---------------------------------------------------------------- PART 2: a server that owns zones
class Zone:
    """origin: the name of the zone. records: all its records, with a SOA and NS records at the origin.
    NS records below the origin mark a delegation: from that name on, others are responsible. Address records there and
    below are only a help for finding them ("glue")."""
    def __init__(self, origin, records): self.origin, self.records = origin, list(records)


def answer(query, zones):
    """The response of a server that owns these zones. The same id, opcode and questions, "qr", and "rd" if it was there.
    1. A response is not answered: None. An opcode other than 0: NOTIMP. Not exactly one question: FORMERR. A class other than
       IN, or no zone that contains the name: REFUSED. If several zones contain it, the one with the longest origin counts.
    2. If there is a delegation at the name or above it, inside the zone: a referral. NOERROR without "aa", its NS records in
       authority, and in additional the A and AAAA records that the zone has for their names. The one nearest to the origin
       counts. Everything below is ignored.
    3. Otherwise "aa" is set. If the name exists, answers are its records of that type. If it has a CNAME, and CNAME wasn't
       asked for: that record, and then go on with the name it points to, from step 2, as long as it is in the same zone. Stop if
       a name comes up again, with SERVFAIL and no answers. If this leads to a delegation, add the NS records and glue as in 2,
       and keep "aa" for what was found.
    4. A name exists also if only something below it has records. If the name doesn't exist: look at the nearest name above it that
       exists. If that has a child *, use the records of * under the name that was asked for. A * never covers a name that
       exists, or something below an existing name that isn't its own parent.
    5. Nothing of this type: no answers, NOERROR. No such name: NXDOMAIN, also after a CNAME. In both cases the SOA in authority,
       with the smaller of its own ttl and its minimum as ttl.
    6. EDNS. If the query has one OPT record, the response has one: root name, class 1232 (the size that we accept), ttl 0, data
       b"". Two of them: FORMERR."""
    return None  # TODO


def room(query, tcp=False):
    """How many bytes the response may have. TCP: 65535. UDP: 512, or with OPT the class of that record, but at least 512
    and at most 1232."""
    return 512  # TODO


# ---------------------------------------------------------------- PART 3: a resolver that asks others
class Resolver:
    r"""Finds answers by starting at the root and following the referrals.
    roots: a list of (name of the server, its address as 4 bytes).
    send(address, data, tcp): asks a server. Returns the bytes of its response, or None after a time without one.
    now(): the time in seconds.

    resolve(name, type) returns (rcode, records). For an alias, the records are the CNAMEs in their order, and then what
    was asked for.
    - Each question goes out with a new random id (secrets), one question, and no "rd". Without response or with SERVFAIL,
      REFUSED or something senseless, ask the next server of the same zone. If none is left: (SERVFAIL, []).
    - Believe a response only if it is one, with the same id and question (compare names with low).
    - "tc" set: ask the same server again with tcp=True.
    - Referral: NS records for a name that is below the zone whose servers you ask now, and equal to or above the name that you
      look for. A referral that leads nowhere nearer is senseless.
    - Believe only records whose name lies inside the zone of the servers you ask. So take an address from the additional
      section only if it is for one of the NS names, and inside that zone. Otherwise look that name up, as a question of its own.
    - From the answers, take the chain of CNAMEs that begins at the name that was asked for, and the records at its end. Ignore
      everything else. If the chain leaves the zone, or ends without the records, go on with the last name, from the start.
    - At most 100 calls of send for one resolve. Then (SERVFAIL, []). Aliases in a circle: also SERVFAIL.

    Memory. Keep what you learned, and use it as long as its ttl lasts:
    - Records of a name and type: until ttl seconds have passed. They are returned with the time that is left. ttl 0: don't keep.
      If the records of one name and type have different ttls, the smallest counts for all.
    - Delegations and the addresses of their servers. Begin with the nearest zone that you know, not always at the root. A zone
      whose servers all lie inside it, and have no address that you know, can't be the beginning. An address from an additional
      section must never become an answer to somebody's question.
    - "No such name" for the name and every type, and "nothing of this type" for name and type. For how long: the smaller of
      ttl and minimum of the SOA in the response. Without SOA, don't keep it.
    - Don't remember SERVFAIL."""
    def __init__(self, roots, send, now=time.monotonic):
        self.roots, self.send, self.now = roots, send, now
        # TODO

    def resolve(self, name, type): return SERVFAIL, []  # TODO


# ---------------------------------------------------------------- PART 4: sockets
class Server:
    """Listens on 127.0.0.1, on UDP and TCP with the same port. handler(message) gives a Message or None.
    - The bytes of each response fit into room(query, tcp). On TCP, each message has two bytes with its length before it. One
      connection may carry several questions, in pieces of any kind.
    - Bytes that aren't a message: if there are at least 12, they aren't a response, and the id can be read: FORMERR with that id
      and no question. Otherwise silence. On TCP, close then.
    - An exception in handler: SERVFAIL with the question.
    - One slow handler or client doesn't hold up the others. A TCP client that sends nothing for `idle` seconds is closed."""
    def __init__(self, handler, port=0, idle=5.0): self.port = port  # TODO
    def start(self): pass  # TODO  return at once. port is the real one now
    def stop(self): pass  # TODO


class Forwarder:
    """Passes questions on to one other server, as a handler for Server.
    upstream: (host, port). timeout: seconds for one attempt. tries: attempts for each question.
    - Each attempt uses a new socket with a port that the system chooses, and a new random id. Never the client's id.
    - Until the time is over, ignore everything that doesn't come from upstream, or whose id or question doesn't fit.
    - "tc" in the response: ask again over TCP.
    - If the same question is asked by several clients at the same time, send it only once, and give all of them the result.
    - The client gets its own id and its own spelling of the question. No response after all tries: SERVFAIL.
    - An OPT record is a matter between two neighbours: don't pass on the client's or the other server's. Send none, and give
      one back if the client sent one (as in part 2)."""
    def __init__(self, upstream, timeout=1.0, tries=2): self.upstream, self.timeout, self.tries = upstream, timeout, tries  # TODO

    def __call__(self, query): return None  # TODO


# ---------------------------------------------------------------- given
if __name__ == "__main__":
    import sys
    up = sys.argv[1] if len(sys.argv) > 1 else "9.9.9.9"
    s = Server(Forwarder((up, 53)), port=2053); s.start(); print(f"dig @127.0.0.1 -p {s.port} example.com   passes questions on to {up}. Ctrl-C ends it")
    try:
        while True: time.sleep(1)
    except KeyboardInterrupt: s.stop()
