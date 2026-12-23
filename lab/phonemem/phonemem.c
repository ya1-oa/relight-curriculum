/* phonemem.c: three ways to manage a small, fixed block of memory (module H1).
   The checker includes this file, so keep the names and signatures. No malloc, no static storage:
   everything you need lives in the struct or in the memory you are given.
   Read and write numbers inside the memory with memcpy: it may not be aligned for them. */
#include <stddef.h>
#include <stdint.h>
#include <string.h>

/* ---------- Part 1: a pool of equal blocks ----------
   A free block holds the index of the next free block in its own first two bytes. */
#define POOL_NONE 0xFFFFu
typedef struct { uint8_t *base; uint16_t block, count, head, used, peak; } Pool;

/* Divide mem into as many blocks of `block` bytes as fit (at most 65535). All start free.
   Returns the number of blocks, or 0 if block < 2. The first block handed out is block 0. */
int pool_init(Pool *p, void *mem, size_t bytes, uint16_t block) { (void)p; (void)mem; (void)bytes; (void)block; return 0; }
/* A free block, or NULL. Constant time. Keep `used` and `peak` (the most ever in use) up to date. */
void *pool_alloc(Pool *p) { (void)p; return NULL; }
/* 0 if ptr was freed. -1, changing nothing, if ptr isn't the start of a block of this pool
   or the block is already free. You may walk the free list to find out. */
int pool_free(Pool *p, void *ptr) { (void)p; (void)ptr; return -1; }

/* ---------- Part 2: a heap for any size ----------
   mem is 8-byte aligned and bytes is a multiple of 8, up to 1 MiB. At most 8 bytes of overhead
   per block after rounding the request up to 8, and at most 16 for the whole heap. */
typedef struct { uint8_t *base; uint32_t size; } Heap;

void heap_init(Heap *h, void *mem, uint32_t bytes) { h->base = mem; h->size = bytes; }
/* n bytes, 8-byte aligned, or NULL if no free block is big enough. n == 0 gives NULL. */
void *heap_alloc(Heap *h, uint32_t n) { (void)h; (void)n; return NULL; }
/* Free, and merge with a free neighbour on either side at once. NULL does nothing. */
void heap_free(Heap *h, void *ptr) { (void)h; (void)ptr; }
/* The largest n for which heap_alloc(h, n) would succeed now, or 0. */
uint32_t heap_largest(Heap *h) { (void)h; return 0; }

/* ---------- Part 3: handles, so blocks can move ----------
   Callers keep a number, not an address, and lock it to get an address. An unlocked block may
   move at any hh_alloc. Same alignment and overhead rules as part 2, plus 8 bytes per handle.
   Handles run from 1 to max; 0 means "none". Zero mem yourself if you rely on it. */
typedef uint16_t Handle;
typedef struct { uint8_t *base; uint32_t size, top; uint16_t max; uint32_t moved; } HHeap;

void hh_init(HHeap *h, void *mem, uint32_t bytes, uint16_t max) { h->base = mem; h->size = bytes; h->top = 0; h->max = max; h->moved = 0; }
/* A handle to n bytes, or 0. If the space exists only in pieces, slide unlocked blocks towards the
   start to join it, and add the bytes moved to h->moved. Don't move anything when there is no need. */
Handle hh_alloc(HHeap *h, uint32_t n) { (void)h; (void)n; return 0; }
/* The block's address; it stays there until every lock is undone. Locks nest. NULL for a bad handle. */
void *hh_lock(HHeap *h, Handle a) { (void)h; (void)a; return NULL; }
void hh_unlock(HHeap *h, Handle a) { (void)h; (void)a; }
void hh_free(HHeap *h, Handle a) { (void)h; (void)a; }
