"""vcslab: Git's object store (module N4). Run `python3 check_vcslab.py 1` (or 2, 3, 4, all).
Everything marked TODO is yours. Standard library only (hashlib, zlib, os, struct, urllib), and don't call git.
Parts 1 to 3 also run in the browser. Part 4 needs git on your own machine: it clones from a real server.

Ids are texts of 40 hex digits. Contents are bytes. Names of files are str; os.fsencode turns one into bytes, and
os.fsdecode turns it back. A mode is the text that stands in the tree: "100644" a file, "100755" a program,
"120000" a symbolic link, "40000" a directory."""
import hashlib, os, re, struct, urllib.request, zlib


# ---------------------------------------------------------------- PART 1: objects
def init(folder):
    """Make an empty repository in folder (which may not exist yet) and return its Repo.
    Git needs three things in folder/.git:  objects/   refs/heads/   and the file HEAD with
    "ref: refs/heads/main\\n"."""
    return Repo(folder)  # TODO


def tree_bytes(entries):
    """The content of a tree object. entries: a list of (mode, name, id), in any order.
    One entry after another:  <mode> <name>\\0<the 20 raw bytes of the id>
    Sorted by name as bytes, but a directory sorts as if its name ended in "/"."""
    return b""  # TODO


def tree_entries(data):
    """The opposite: the list of (mode, name, id), in the stored order. ValueError if the data ends too early."""
    return []  # TODO


class Repo:
    def __init__(self, folder):
        self.folder = folder
        self.git = os.path.join(folder, ".git")

    def write(self, kind, data):
        """Store an object and return its id. kind is "blob", "tree" or "commit" (or "tag").
        The id is the SHA-1 of  "<kind> <length>\\0" + data.  The file objects/ab/cdef... holds the same bytes,
        compressed with zlib. The first two digits are the directory.
        An object that exists already isn't written again. Write to another name first and rename at the end, so
        that a file with the final name is always complete."""
        return ""  # TODO

    def read(self, id):
        """(kind, data) of an object. KeyError if there is none. ValueError if the file is damaged: if it can't be
        decompressed, or if its content doesn't have the length or the id that it should."""
        return "", b""  # TODO

    # ------------------------------------------------------------ PART 2: snapshots
    def save(self, folder=None):
        """Store everything in a folder (at first self.folder) and return the id of its tree.
        A file becomes a blob, with mode 100755 if its owner may execute it. A symbolic link becomes a blob with the
        path it points to, and is never followed. A folder becomes a tree. Leave out everything named .git, and
        folders that contain nothing to store, except the outermost."""
        return ""  # TODO

    def commit(self, tree, parents, who, message):
        """Store a commit and return its id. who is like "Ada <ada@example.com> 1700000000 +0000". The lines:
        tree <id>  /  parent <id> for each parent  /  author <who>  /  committer <who>  /  an empty line  /
        the message, which gets a newline at the end if it has none."""
        return ""  # TODO

    def get_ref(self, name):
        """The id that a reference such as "HEAD" or "refs/heads/main" leads to, or None if it doesn't exist.
        The file .git/<name> holds an id, or "ref: <another name>". Then follow that."""
        return None  # TODO

    def set_ref(self, name, id):
        """Let a reference point to id. If it is of the form "ref: ...", change the one it leads to."""
        # TODO

    def history(self, id):
        """The ids of the commit and of everything before it: each one once, and never before one of its children.
        Long histories are normal, so don't use recursion."""
        return []  # TODO

    def checkout(self, tree, folder):
        """Write the files of a tree into an empty folder, with their modes. A tree may come from a stranger. Raise
        ValueError, before anything is written, if some name in it is empty, "." or "..", contains "/", is .git in
        any mixture of capitals, or appears twice in one directory."""
        # TODO


# ---------------------------------------------------------------- PART 3: packs
def apply_delta(base, delta):
    """Build an object from another one. delta: the size of base, the size of the result, then instructions.
    A size: 7 bits in each byte, the lowest first. The top bit says that another byte follows.
    Instruction byte with the top bit set: copy from base. Its bits 0-3 say which of the 4 bytes of the offset follow,
    bits 4-6 which of the 3 bytes of the length. The lowest is first, and missing ones are 0. Length 0 means 65536.
    Top bit clear: the byte is a number n from 1 to 127, and n new bytes follow. The byte 0 isn't allowed.
    ValueError if a size is wrong, a copy leaves base, or the delta ends too early."""
    return b""  # TODO


def read_pack(data, get=None):
    """All objects of a pack: {id: (kind, data)}.
    "PACK", version (4 bytes, 2), number of objects (4 bytes), the objects, SHA-1 of all before it (20 bytes).
    Numbers are big-endian. Each object begins with its type and size. First byte: top bit "more follow", 3 bits
    type, the lowest 4 bits of the size. Each further byte: top bit "more follow", and the next 7 bits.
    Types: 1 commit, 2 tree, 3 blob, 4 tag, then the content, compressed with zlib. The size is that of the content
    before compression (for 6 and 7, that of the delta).
      6  delta. Before the compressed part stands the distance back to the start of the base object in this pack:
         the highest 7 bits first, the top bit says "more follow", and 1 is added before each shift by 7.
      7  delta. Before the compressed part stand the 20 bytes of the base object's id. The base may come later in
         the pack. If it isn't in the pack, get(id) returns its (kind, data).
    A base can be a delta itself, thousands of times over, so don't use recursion.
    ValueError if the checksum, a size or a type is wrong, if data is left over or missing, or without a base."""
    return {}  # TODO


# ---------------------------------------------------------------- PART 4: clone
def pkt(payload):
    """One packet: 4 hex digits with the length of the whole packet, then the payload. None gives b"0000"."""
    return b""  # TODO


def read_pkt(data, at=0):
    """(payload, position after it) of the packet that begins at `at`. The payload of "0000" is None.
    ValueError for a length that is no number, is 1 to 3, or goes beyond the data."""
    return None, at  # TODO


def clone(url, folder):
    """Copy the repository at url into folder (which doesn't exist yet), and return its Repo.
    1. GET url/info/refs?service=git-upload-pack
       Packets: "# service=git-upload-pack", 0000, then "<id> <name>" for each reference, 0000. After the first
       name stand \\0 and a list of abilities, among them  symref=HEAD:refs/heads/main  for the present branch.
       Lines whose name ends in ^{} are to be skipped. An empty repository has one line, named capabilities^{}.
    2. POST url/git-upload-pack   with Content-Type: application/x-git-upload-pack-request
       "want <id>\\n" once for each different id, 0000, "done\\n". Ask for no abilities.
       The answer: the packet "NAK\\n", then a pack.
    3. Store all objects. Branches become refs/remotes/origin/<branch>, tags keep their names. HEAD points to the
       present branch, which also exists as refs/heads/<branch>. If there is no symref, HEAD holds the id itself.
    4. Check out the commit of HEAD into folder."""
    return Repo(folder)  # TODO


# ---------------------------------------------------------------- given
if __name__ == "__main__":
    import sys
    if sys.argv[1:2] == ["clone"] and len(sys.argv) == 4: clone(sys.argv[2], sys.argv[3])
    else: print("python3 vcslab.py clone URL FOLDER")
