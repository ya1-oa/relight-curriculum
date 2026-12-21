# seclab: the checks an API server makes, done exactly
#
# Four parts following MIT 6.858 Computer Systems Security (Fall 2014): lecture 17 (user authentication),
# lectures 9 and 13 (authenticated cookies, unambiguous encoding, Kerberos authenticators and replay), lab 3
# (the zoobar transfer bugs) with lecture 6 (the confused deputy), and lecture 9 (sanitization and SQL
# injection). The Residency uses it in B6.
# Fill in every function marked TODO. Run the checker next to this file:  python3 check_seclab.py 1   (or 2-4, all)
# Use only the standard library. Every time passed in is a number of seconds; nothing reads the clock.
import hashlib, hmac, os, sqlite3

# ================================================================ part 1: passwords (lecture 17)

MIN_ITERATIONS = 50_000

def hash_password(password, iterations=MIN_ITERATIONS):
    """Return a record 'pbkdf2_sha256$<iterations>$<salt hex>$<hash hex>' for the str password: PBKDF2-HMAC-SHA256
    over its UTF-8 bytes, a fresh random 16-byte salt from os.urandom, and a 32-byte derived key."""
    raise NotImplementedError('TODO: hash_password')

def verify_password(password, record):
    """True if password matches the record, else False. Return False, never raise, for a malformed record, a wrong
    scheme name, or a record whose iteration count is below MIN_ITERATIONS (someone may have planted a cheap one).
    Compare the derived keys in constant time."""
    raise NotImplementedError('TODO: verify_password')

class Throttle:
    """Limit password guesses per account. allow(user, now) is False while the account has `limit` or more failures
    in the last `window` seconds (a failure at time t counts while now - t < window). failure(user, now) records a
    failed guess; success(user) clears the account's failures. Keep memory per account bounded by `limit`."""
    def __init__(self, limit=5, window=300):
        raise NotImplementedError('TODO: Throttle')
    def allow(self, user, now):
        raise NotImplementedError('TODO: Throttle.allow')
    def failure(self, user, now):
        raise NotImplementedError('TODO: Throttle.failure')
    def success(self, user):
        raise NotImplementedError('TODO: Throttle.success')

# ================================================================ part 2: signed tokens and replay (lectures 9, 13)

def encode_fields(fields):
    """Encode a dict of str -> str as bytes so that two different dicts never give the same bytes, whatever
    characters the keys and values hold (lecture 9: the string to sign must parse unambiguously). Order the keys
    so the same dict always gives the same bytes."""
    raise NotImplementedError('TODO: encode_fields')

def sign_token(key, fields, expires):
    """Return a hex HMAC-SHA256 tag, under the bytes key, that covers the fields and the integer expiry time.
    'exp' is not allowed as a field name (raise ValueError), so the expiry can't be confused with a field."""
    raise NotImplementedError('TODO: sign_token')

def verify_token(key, fields, expires, tag, now):
    """True only if tag is sign_token(key, fields, expires) and now < expires. Compare in constant time. Return
    False, never raise, for a bad tag or a reserved field name."""
    raise NotImplementedError('TODO: verify_token')

class ReplayGuard:
    """Accept each (nonce, timestamp) at most once, like a Kerberos server checking authenticators. accept() is
    False if |now - ts| > skew or the nonce was already accepted, otherwise it records the nonce and returns True.
    Forget a nonce once it could no longer pass the time test, so memory holds only nonces whose timestamps are
    within skew of now. size() returns the number of nonces held."""
    def __init__(self, skew=300):
        raise NotImplementedError('TODO: ReplayGuard')
    def accept(self, nonce, ts, now):
        raise NotImplementedError('TODO: ReplayGuard.accept')
    def size(self):
        raise NotImplementedError('TODO: ReplayGuard.size')

# ================================================================ part 3: money and authority (lab 3, lecture 6)

def parse_amount(text):
    """Turn a form field into a whole number of coins, 1 to 1,000,000,000. Accept only ASCII digits with no sign,
    spaces or leading zero. Raise ValueError for anything else. Never eval anything."""
    raise NotImplementedError('TODO: parse_amount')

def transfer(balances, sender, recipient, amount):
    """Move amount coins between accounts in the dict balances (name -> int). Raise ValueError, changing nothing,
    if amount isn't an int (bool doesn't count) or is below 1, either account doesn't exist, sender == recipient,
    or sender can't cover it. Otherwise change exactly those two balances. (Lab 3's zoobar bank.transfer broke
    two of these rules; see the lesson.)"""
    raise NotImplementedError('TODO: transfer')

class NotFound(Exception):
    pass

def fetch(docs, principal, doc_id):
    """docs maps id -> {'owner': name, 'shared': set of names, 'public': bool, 'body': str}. Return the body if the
    principal may read it: the owner, anyone in shared, or anyone if public. Otherwise raise NotFound('no such
    document'), with exactly that message, whether the id is missing or the document belongs to someone else,
    so a caller can't learn which ids exist. The principal comes from the session, never from the request."""
    raise NotImplementedError('TODO: fetch')

# ================================================================ part 4: untrusted text (lecture 9)

def escape_html(s):
    """Escape s so it reads back as the same text both between tags and inside a quoted attribute value: replace
    & < > " and ' with entities. & must go first."""
    raise NotImplementedError('TODO: escape_html')

def find_users(conn, name):
    """conn is a sqlite3 connection with a table users(id INTEGER, name TEXT, email TEXT). Return the sorted list of
    ids whose name equals name exactly. Pass name as a query parameter; never build SQL from it."""
    raise NotImplementedError('TODO: find_users')

def safe_path(base, name):
    """Return os.path.join(base, name) for a plain file name. Raise ValueError if name is empty, is '.' or '..',
    or holds '/', '\\' or a NUL character, so nothing can reach outside base."""
    raise NotImplementedError('TODO: safe_path')
