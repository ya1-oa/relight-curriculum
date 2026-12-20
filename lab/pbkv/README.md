# pbkv: a view server, primary-backup replication, a secure channel and a signed log

Three parts following MIT 6.033 (Spring 2018), lectures 19, 22 and 24. The Residency uses it in module R4.

| Part | 6.033 lecture | You write |
|---|---|---|
| 1 | 19 | `ViewServer`: numbered views, failure detection from missed pings, and when a new view is allowed |
| 2 | 19 | `PBServer`: a primary that forwards every operation to its backup before answering, a backup that refuses anyone but its view's primary, state transfer to a new backup, and deduplicated retries |
| 3 | 22, 24 | A secure channel (AES-CTR, then HMAC over sequence number and ciphertext; one key pair per direction), Diffie-Hellman, and a hash-chained log of Ed25519-signed transfers that refuses forgeries and double spends |

The simulator, the lossy partitionable network and the client are provided.

## What is not from the lecture

Lecture 19 describes the view server and the partition case but not every rule a working one needs. The choices made here, all stated in the code's comments:

- The view server moves to view n + 1 only after the primary of view n has pinged with n. A primary acknowledges a view only after its new backup has confirmed the state transfer, so a backup is never promoted without the data. The cost: if the primary dies before acknowledging, the service stops until an operator steps in. The checker treats that as correct.
- A ping with viewnum 0 from a server that has pinged a higher number means it restarted with empty state.
- A server that was neither primary nor backup refuses a view that names it primary (except view 1).
- Reads are forwarded to the backup like writes. This is what stops a primary cut off from the view server from answering with stale data, the lecture's partition case.
- What happens when the view server itself fails is left to Raft, as the lecture leaves it to its recitation.

## Running it

```
node check_pbkv.mjs 1          # or 2, 3, all
node check_pbkv.mjs all --seed 12345
```

Node 18 or later. 23 checks. Every client history is checked for single-copy consistency: appends carry unique tokens, and all replies for a key must be prefixes of one history, with every acknowledged write visible to every later operation. The randomised checks draw new failures and partitions on every run; the gate is ten passing runs in a row with fresh seeds.

The reference solution used to prove the checks is kept out of this repository. Every check fails on the starter and passes on the reference over 40 seeds, and each of 20 deliberately broken variants fails at least one check.
