# seclab: the checks an API server makes, done exactly

Four parts following MIT 6.858 Computer Systems Security (Fall 2014). The Residency uses it in module B6.

| Part | Source | You write |
|---|---|---|
| 1 | Lecture 17 | Salted PBKDF2 password records, a verifier that refuses malformed and planted cheap records, and a per-account guess throttle |
| 2 | Lectures 9 and 13 | An unambiguous encoding of signed fields, HMAC tokens with the expiry inside the tag, and a Kerberos-style replay guard with bounded memory |
| 3 | Lab 3 and lecture 6 | A form-amount parser that never evals, zoobar's transfer with every rule, and an object-level fetch that answers missing and forbidden alike |
| 4 | Lecture 9 | An HTML escaper, a parameterised SQL lookup and a file-name check |

Standard library only. Nothing reads the clock: every time is passed in.

## How it is checked

Each rule is compared with an independent model of it. Password records are recomputed with `hashlib`. Token encodings are attacked with dicts that collide under the usual joins. The replay guard's memory is held to the nonces whose timestamps can still pass. The transfer runs every combination of three small accounts, unknown names and odd amounts against lab 3's two invariants: no coins from nothing, and none taken from someone who didn't ask. The escaper's output is parsed back with Python's own HTML parser, and the SQL lookup is attacked with the injection strings from lecture 9.

## Running it

```
python3 check_seclab.py 1          # or 2, 3, 4, all
python3 check_seclab.py all --seed 12345
```

Python 3.8 or later. 11 checks. The gate is ten passing runs in a row with fresh seeds.

The reference solution used to prove the checks is kept out of this repository. Every check fails on the starter and passes on the reference over 40 seeds, and all 40 deliberately broken variants (among them zoobar's two balance bugs, an eval of the amount, a fixed salt, an ambiguous encoding, an unsigned expiry and an f-string query) fail at least one check.
