r"""fmtlab: formats that can change, and tables stored by column (module E2). Run `python3 check_fmtlab.py 1` (or 2, 3, 4, all).
Everything marked TODO is yours. Standard library only. All parts run in the browser."""
import collections, json, struct


# ---------------------------------------------------------------- given
def varint(n):
    out = bytearray()
    while n > 127: out.append(n & 127 | 128); n >>= 7
    out.append(n); return bytes(out)


def read_varint(data, at):
    """(number, place behind it). ValueError if the bytes end too early, or for more than 64 bits."""
    n = k = 0
    while True:
        if at >= len(data) or k > 63: raise ValueError("varint")
        b = data[at]; at += 1; n |= (b & 127) << k; k += 7
        if b < 128: break
    if n >> 64: raise ValueError("varint")
    return n, at


# ---------------------------------------------------------------- PART 1: fields with numbers (Protocol Buffers)
# type: "int32", "int64", "sint64", "bool", "double", "string", "bytes", or a Message.
Field = collections.namedtuple("Field", "number name type repeated", defaults=(False,))
class Message:
    def __init__(self, *fields): self.fields = fields
UNKNOWN = "?"


def encode(message, value):
    """value is a dict from field names to values. A repeated field has a list.
    Each field: varint of number * 8 + wire type, then the content. Fields in the order of their numbers. What isn't in the dict
    isn't written, and neither is an empty list.
    Wire type 0, a varint: int32 and int64 (a negative number n as 2**64 + n), bool (0 or 1), sint64 (0, -1, 1, -2, ... become
    0, 1, 2, 3, ...). Wire type 1, 8 bytes: double, little-endian. Wire type 2, a varint with the length, and the bytes: string
    (UTF-8), bytes, and a message inside this one.
    A repeated field: string, bytes and messages once for each element. All others "packed": one field of wire type 2, with
    the contents of all elements in a row.
    value.get(UNKNOWN) are the bytes of fields that decode didn't know. They come at the end, as they are."""
    return b""  # TODO


def decode(message, data):
    """The dict. It only has the fields that were there. ValueError if the bytes can't be right.
    - Fields may come in any order.
    - A field whose number isn't known, or whose wire type doesn't fit: append its bytes, with the number, to result[UNKNOWN].
      Wire type 5 has 4 bytes. 3, 4, 6 and 7 are errors, and so is the number 0.
    - A field that comes twice: the last one counts. Two messages for the same field are merged, by the same rules.
    - A repeated number may come packed, or one by one, or mixed.
    - int32: only the lower 32 bits count, with the highest of them as the sign. bool: anything but 0 is True."""
    return {}  # TODO


# ---------------------------------------------------------------- PART 2: two schemas (Avro)
# A schema: "null", "boolean", "int" (32 bits), "long" (64 bits), "double", "string", "bytes",
#   {"type": "array", "items": S}, {"type": "map", "values": S}, {"type": "enum", "name": N, "symbols": [...], "default": symbol or missing},
#   {"type": "record", "name": N, "fields": [{"name": n, "type": S, "default": value or missing, "aliases": [...] or missing}, ...]},
#   or a list of schemas, a union.
def fits(schema, value):
    """Given: can this value be written with this schema?"""
    if isinstance(schema, list): return any(fits(s, value) for s in schema)
    t = schema if isinstance(schema, str) else schema["type"]
    if t == "null": return value is None
    if t == "boolean": return isinstance(value, bool)
    if t in ("int", "long"): k = 31 if t == "int" else 63; return isinstance(value, int) and not isinstance(value, bool) and -2**k <= value < 2**k
    if t == "double": return isinstance(value, float)
    if t == "string": return isinstance(value, str)
    if t == "bytes": return isinstance(value, bytes)
    if t == "enum": return isinstance(value, str) and value in schema["symbols"]
    if t == "array": return isinstance(value, list) and all(fits(schema["items"], v) for v in value)
    if t == "map": return isinstance(value, dict) and all(isinstance(k, str) and fits(schema["values"], v) for k, v in value.items())
    return isinstance(value, dict) and set(value) == {f["name"] for f in schema["fields"]} and all(fits(f["type"], value[f["name"]]) for f in schema["fields"])


def write(schema, value):
    """Avro's binary form. No names and no types are in it.
    null: nothing. boolean: one byte. int, long: like sint64 in part 1. double: 8 bytes, little-endian. string, bytes: the length as
    a long, and the bytes. enum: the place of the symbol, as an int. record: the fields in their order. union: the place of the
    first schema that fits, as a long, and then the value.
    array, map: the number of elements as a long, the elements (map: key as a string, then value), and a 0 at the end. An empty
    one is only the 0."""
    return b""  # TODO


def read(writer, reader, data):
    """The value as the reader's schema wants it, from bytes of the writer's schema. ValueError if that isn't possible, or if the
    bytes are wrong or too many.
    - record: fields are matched by name, or by one of the aliases of the reader's field. A field that only the writer has is
      skipped. One that only the reader has gets its default, and without a default it is an error.
    - enum: a symbol that the reader doesn't have becomes the reader's default, if there is one.
    - records and enums match only if they have the same name.
    - int can become long or double, long can become double, string and bytes can become each other.
    - The writer has a union: only the schema that was really used counts. The reader has one: the first schema in it that matches
      the writer's is taken. Two schemas match here if they have the same type (records and enums: also the name) or if one of the
      changes in the line above applies. What is inside of them doesn't matter for this choice.
    - array and map may come in several blocks. If the number of a block is negative, its absolute value counts, and the length of
      the block in bytes follows as a long. The 0 ends them all."""
    return None  # TODO


def can_read(writer, reader):
    """True if read works for every value that can be written with writer. Without any data."""
    return True  # TODO


# ---------------------------------------------------------------- PART 3: one column (Parquet's ideas)
def pack(numbers, width):
    """Parquet's mixture of runs and packed bits. All numbers are below 2**width, and width is from 0 to 32.
    A run: varint of count * 2, and the number in (width + 7) // 8 bytes, little-endian.
    Packed: varint of groups * 2 + 1, and then groups of 8 numbers. Each group has width bytes: the first number takes the lowest
    bits of the first byte, and so on upwards. The very last group may be filled up with zeros.
    You choose. The result must not be longer than a run for each stretch of 8 or more equal numbers would make it (a stretch
    may lose its first numbers to the group before), with everything between them packed."""
    return b""  # TODO


def unpack(data, width, count): return []  # TODO  the first `count` numbers. ValueError if there aren't enough


def encode_column(type, values):
    """type is "int" (64 bits, signed) or "bytes". A value can also be None. The format is yours, with these conditions:
    None takes no place in the data. It is kept apart, as numbers 0 and 1 in pack. If few different values come often, each of
    them is stored once, in a dictionary, and pack holds their places in it. If that isn't shorter, the values stand as they
    are: 8 bytes for each int, and 4 bytes with the length before each bytes value."""
    return b""  # TODO


def decode_column(type, data): return []  # TODO


# ---------------------------------------------------------------- PART 4: a table, and questions to it
def write_table(schema, rows, group=1000):
    """The bytes of a file. schema: a list of (name, type). rows: a list of tuples. The rows are divided into groups. In each group,
    each column stands alone. The description of all of it comes at the end, so that a reader finds it: for each column in each
    group its place and length, and what a reader needs to skip it, such as the smallest and largest value.
    A bytes value can be long. Keep at most 16 bytes as a bound. It must still be a bound."""
    return b""  # TODO


class Reader:
    """Reads through read(place, length), which costs time. Opening takes at most 2 reads."""
    def __init__(self, read, size): self.schema = []  # TODO

    def select(self, columns, where=()):
        """A list of tuples with these columns, for the rows that satisfy all conditions, in the order of the rows.
        where: (column, operator, value), with the operators "=", "<", "<=", ">", ">=", and "is null" (whose value is ignored).
        None satisfies only "is null". Read as few bytes as you can:
        - no column that isn't in columns or where,
        - no group that can't have a match,
        - no column that is only in columns, for a group in which no row matches,
        - no column twice for one question."""
        return []  # TODO
