/* Checker for phonemem.c. Put both files in one folder, then:
     gcc -std=c11 -g -fsanitize=address,undefined -fno-sanitize-recover=all -Wall -Wextra check_phonemem.c -o check && ./check 1
   Parts: 1, 2, 3 or all. Needs Linux, macOS, WSL or Termux (it uses fork, so a crash fails one check only).
   If your compiler has no sanitizers, leave out both sanitize options. Random checks use a new seed each
   run; to repeat one: SEED=123 ./check 2 */
#define _POSIX_C_SOURCE 200809L
#include "phonemem.c"
#include <stdio.h>
#include <stdlib.h>
#include <stdarg.h>
#include <time.h>
#include <unistd.h>
#include <sys/wait.h>

static char why[300];
static int no(const char *f, ...) { va_list a; va_start(a, f); vsnprintf(why, sizeof why, f, a); va_end(a); return 0; }
static uint32_t rs;
static uint32_t rnd(uint32_t n) { rs ^= rs << 13; rs ^= rs >> 17; rs ^= rs << 5; return rs % n; }
#define NEED(c, ...) do { if (!(c)) return no(__VA_ARGS__); } while (0)
static _Alignas(16) uint8_t raw[(1 << 20) + 256];
#define GUARD 64
/* An arena with guard bytes on both sides, filled with junk: real memory doesn't start at zero.
   The guard alternates, so a header read past the end looks used one time and free the next. */
static uint8_t g = 0xA5;
static uint8_t *arena(uint32_t bytes) { g ^= 0xFF; for (uint32_t i = 0; i < bytes + 2 * GUARD; i++) raw[i] = (uint8_t)(i < GUARD || i >= bytes + GUARD ? g : 0xE7 ^ i); return raw + GUARD; }
static int guards(uint32_t bytes) { for (int i = 0; i < GUARD; i++) if (raw[i] != g || raw[bytes + GUARD + i] != g) return 0; return 1; }
static void fill(uint8_t *p, uint32_t n, uint32_t tag) { for (uint32_t i = 0; i < n; i++) p[i] = (uint8_t)(tag * 31 + i * 7); }
static int same(const uint8_t *p, uint32_t n, uint32_t tag) { for (uint32_t i = 0; i < n; i++) if (p[i] != (uint8_t)(tag * 31 + i * 7)) return 0; return 1; }

/* ---- part 1 ---- */
static int p1_blocks(void) {
  Pool p; uint8_t *m = arena(1000);
  int c = pool_init(&p, m, 1000, 48); NEED(c == 20, "1000 bytes hold 20 blocks of 48, pool_init said %d", c);
  uint8_t *a[20];
  for (int i = 0; i < 20; i++) {
    a[i] = pool_alloc(&p); NEED(a[i], "block %d of 20 was refused", i + 1);
    NEED(a[i] >= m && a[i] + 48 <= m + 960 && (a[i] - m) % 48 == 0, "block %d is not on a block boundary", i);
    for (int j = 0; j < i; j++) NEED(a[j] != a[i], "blocks %d and %d are the same", j, i);
    fill(a[i], 48, (uint32_t)i); }
  NEED(a[0] == m, "the first block handed out should be block 0");
  NEED(pool_alloc(&p) == NULL, "a full pool must return NULL");
  for (int i = 0; i < 20; i++) NEED(same(a[i], 48, (uint32_t)i), "block %d lost its contents", i);
  NEED(guards(1000), "wrote outside the pool's memory"); return 1; }
static int p1_odd(void) {
  Pool p; uint8_t *m = arena(601) + 1;                       /* odd address, odd block size */
  NEED(pool_init(&p, m, 600, 7) == 85, "600 bytes hold 85 blocks of 7");
  NEED(pool_init(&p, m, 600, 1) == 0, "a 1-byte block can't hold a link, so pool_init must return 0");
  NEED(pool_init(&p, m, 1, 7) == 0 && pool_alloc(&p) == NULL, "a pool with no room holds 0 blocks and gives NULL");
  pool_init(&p, m, 600, 7); int n = 0; while (n < 100 && pool_alloc(&p)) n++;
  NEED(n == 85, "85 blocks were promised, %d arrived", n); return 1; }
static int p1_bad(void) {
  Pool p; uint8_t *m = arena(320); pool_init(&p, m, 320, 32); uint8_t *a = pool_alloc(&p), *b = pool_alloc(&p); int x = 0;
  NEED(a && b, "pool_alloc gave NULL");
  NEED(pool_free(&p, a + 1) == -1, "a pointer into the middle of a block was accepted");
  NEED(pool_free(&p, &x) == -1 && pool_free(&p, NULL) == -1, "a pointer from outside the pool was accepted");
  NEED(pool_free(&p, m + 320) == -1, "the address just past the last block was accepted");
  NEED(p.used == 2, "a refused free changed `used` to %d", p.used);
  NEED(pool_free(&p, a) == 0, "a correct free was refused"); NEED(pool_free(&p, a) == -1, "freeing twice was accepted");
  NEED(pool_free(&p, b) == 0, "a correct free was refused"); NEED(pool_free(&p, a) == -1, "freeing twice was accepted, with another free in between");
  NEED(p.used == 0 && p.peak == 2, "used is %d and peak %d; expected 0 and 2", p.used, p.peak); return 1; }
static int p1_random(void) {
  Pool p; uint8_t *m = arena(2048), *live[64]; uint32_t tag[64]; int n = 0, peak = 0; pool_init(&p, m, 2048, 32);
  for (uint32_t s = 0; s < 20000; s++) {
    if (rnd(2)) { uint8_t *q = pool_alloc(&p); NEED((q != NULL) == (n < 64), "%d of 64 blocks in use and pool_alloc gave %s", n, q ? "a block" : "NULL");
      if (q) { for (int i = 0; i < n; i++) NEED(live[i] != q, "a block in use was handed out again"); fill(q, 32, s); live[n] = q; tag[n++] = s; if (n > peak) peak = n; } }
    else if (n) { int i = (int)rnd((uint32_t)n); NEED(same(live[i], 32, tag[i]), "a block's contents changed while it was in use"); NEED(pool_free(&p, live[i]) == 0, "a correct free was refused"); live[i] = live[--n]; tag[i] = tag[n]; }
    NEED(p.used == n && p.peak == peak, "used %d, peak %d; expected %d and %d", p.used, p.peak, n, peak); }
  NEED(guards(2048), "wrote outside the pool's memory"); return 1; }

/* ---- part 2 ---- */
static int h2_basic(void) {
  Heap h; uint8_t *m = arena(4096); heap_init(&h, m, 4096);
  NEED(heap_alloc(&h, 0) == NULL, "0 bytes must give NULL"); NEED(heap_alloc(&h, 5000) == NULL, "5000 bytes can't fit in 4096");
  NEED(heap_alloc(&h, 0xFFFFFFFFu) == NULL && heap_alloc(&h, 0xFFFFFFF9u) == NULL, "a huge request must give NULL: does rounding it up overflow?");
  uint8_t *a = heap_alloc(&h, 1), *b = heap_alloc(&h, 13), *c = heap_alloc(&h, 100);
  NEED(a && b && c, "small requests were refused in an empty heap");
  NEED((a - m) % 8 == 0 && (b - m) % 8 == 0 && (c - m) % 8 == 0, "blocks must be 8-byte aligned");
  fill(a, 1, 1); fill(b, 13, 2); fill(c, 100, 3); NEED(same(a, 1, 1) && same(b, 13, 2) && same(c, 100, 3), "blocks overlap");
  heap_free(&h, NULL); NEED(guards(4096), "wrote outside the arena"); return 1; }
static int h2_overhead(void) {
  Heap h; heap_init(&h, arena(4096), 4096); int n = 0; while (n < 1000 && heap_alloc(&h, 8)) n++;
  NEED(n >= 255, "4096 bytes should hold at least 255 requests of 8 bytes at 8 bytes of overhead each; %d fitted", n); NEED(n <= 512, "%d blocks of 8 bytes can't fit in 4096", n);
  heap_init(&h, arena(4096), 4096); uint32_t l = heap_largest(&h); NEED(l >= 4096 - 24 && l <= 4096, "an empty 4096-byte heap should offer at least 4072 bytes at once, heap_largest says %u", l);
  NEED(heap_alloc(&h, l), "heap_largest promised %u and heap_alloc refused it", l); NEED(heap_largest(&h) == 0 && !heap_alloc(&h, 1), "a full heap still offers memory"); return 1; }
static int h2_merge(void) {
  static const int ord[6][3] = {{0,1,2},{0,2,1},{1,0,2},{1,2,0},{2,0,1},{2,1,0}};
  for (int o = 0; o < 6; o++) { Heap h; heap_init(&h, arena(1024), 1024); uint32_t whole = heap_largest(&h); void *p[3];
    for (int i = 0; i < 3; i++) { p[i] = heap_alloc(&h, 200); NEED(p[i], "200 bytes were refused in a 1024-byte heap"); }
    for (int i = 0; i < 3; i++) heap_free(&h, p[ord[o][i]]);
    NEED(heap_largest(&h) == whole && whole, "freed in the order %d %d %d, the largest block is %u, but it was %u at the start", ord[o][0], ord[o][1], ord[o][2], heap_largest(&h), whole); }
  for (int o = 0; o < 4; o++) { Heap h; heap_init(&h, arena(1024), 1024); uint32_t whole = heap_largest(&h); void *a = heap_alloc(&h, 200), *b = heap_alloc(&h, heap_largest(&h)); NEED(a && b, "two blocks that fill the heap were refused");
    heap_free(&h, o & 1 ? a : b); heap_free(&h, o & 1 ? b : a); NEED(heap_largest(&h) == whole && guards(1024), "after freeing two blocks that filled the heap, the largest block is %u, but it was %u at the start", heap_largest(&h), whole); }
  return 1; }
static int h2_holes(void) {
  Heap h; heap_init(&h, arena(8192), 8192); void *p[200]; int n = 0; while (n < 200 && (p[n] = heap_alloc(&h, 56))) n++;
  NEED(n >= 100 && n < 200, "%d blocks of 56 bytes fitted in 8192", n); while (heap_largest(&h) && heap_alloc(&h, heap_largest(&h))) {}
  for (int i = 0; i < n; i += 2) heap_free(&h, p[i]);
  NEED(heap_largest(&h) >= 56 && heap_largest(&h) < 112, "with every other block free, the largest request should be about 56 bytes, not %u", heap_largest(&h));
  NEED(!heap_alloc(&h, 112), "112 bytes were found where no hole is that big");
  heap_free(&h, p[1]); NEED(heap_largest(&h) >= 168, "freeing the block between two holes should join all three; the largest is %u", heap_largest(&h)); return 1; }
static int h2_random(void) {
  uint32_t size = 16384; Heap h; uint8_t *m = arena(size), *live[600]; uint32_t len[600], tag[600]; int n = 0; heap_init(&h, m, size); uint32_t whole = heap_largest(&h);
  NEED(whole, "an empty heap offers nothing");
  for (uint32_t s = 0; s < 30000; s++) {
    if (n < 600 && rnd(100) < 55) { uint32_t want = 1 + (rnd(10) ? rnd(120) : rnd(3000)), big = heap_largest(&h); uint8_t *q = heap_alloc(&h, want);
      NEED((q != NULL) == (want <= big), "heap_largest said %u, and a request for %u %s", big, want, q ? "succeeded" : "failed");
      if (q) { NEED(q >= m && q + want <= m + size && (q - m) % 8 == 0, "a block lies outside the arena or is misaligned");
        for (int i = 0; i < n; i++) NEED(q + want <= live[i] || live[i] + len[i] <= q, "two blocks in use overlap");
        fill(q, want, s); live[n] = q; len[n] = want; tag[n++] = s; } }
    else if (n) { int i = (int)rnd((uint32_t)n); NEED(same(live[i], len[i], tag[i]), "a block's contents changed while it was in use"); heap_free(&h, live[i]); n--; live[i] = live[n]; len[i] = len[n]; tag[i] = tag[n]; } }
  while (n) heap_free(&h, live[--n]);
  NEED(heap_largest(&h) == whole, "everything is free, but the largest block is %u of %u", heap_largest(&h), whole); NEED(guards(size), "wrote outside the arena"); return 1; }

/* ---- part 3 ---- */
static int h3_basic(void) {
  HHeap h; hh_init(&h, arena(4096), 4096, 32); Handle a = hh_alloc(&h, 10), b = hh_alloc(&h, 20); NEED(a && b && a != b, "two allocations should give two different handles");
  NEED(a <= 32 && b <= 32, "handles run from 1 to max"); uint8_t *p = hh_lock(&h, a), *q = hh_lock(&h, b); NEED(p && q, "hh_lock gave NULL");
  NEED((p - raw) % 8 == 0 && (q - raw) % 8 == 0, "blocks must be 8-byte aligned"); fill(p, 10, 1); fill(q, 20, 2); NEED(same(p, 10, 1) && same(q, 20, 2), "blocks overlap");
  NEED(!hh_lock(&h, 0) && !hh_lock(&h, 33) && !hh_lock(&h, 31), "locking a handle that isn't in use must give NULL"); hh_unlock(&h, a); hh_unlock(&h, b); hh_free(&h, a); NEED(!hh_lock(&h, a), "a freed handle can still be locked");
  NEED(!hh_alloc(&h, 0) && !hh_alloc(&h, 5000) && !hh_alloc(&h, 0xFFFFFFFCu), "0, 5000 and huge requests must give 0");
  hh_init(&h, arena(4096), 4096, 3); NEED(hh_alloc(&h, 8) && hh_alloc(&h, 8) && (a = hh_alloc(&h, 8)) && !hh_alloc(&h, 8), "with max = 3, the fourth handle must be refused"); hh_free(&h, a); NEED(hh_alloc(&h, 8), "a freed handle should be usable again");
  NEED(guards(4096), "wrote outside the arena"); return 1; }
static int h3_compact(void) {
  HHeap h; Handle a[200]; int n = 0; hh_init(&h, arena(8192), 8192, 200); while (n < 200 && (a[n] = hh_alloc(&h, 56))) { uint8_t *p = hh_lock(&h, a[n]); NEED(p, "hh_lock gave NULL"); fill(p, 56, (uint32_t)n); hh_unlock(&h, a[n]); n++; }
  NEED(n >= 100, "only %d blocks of 56 bytes fitted beside 200 handles in 8192 bytes", n); NEED(h.moved == 0, "blocks were moved before there was any need");
  hh_free(&h, a[1]); a[1] = hh_alloc(&h, 56); NEED(a[1], "a block that fits the hole it left was refused"); NEED(h.moved == 0, "a request that fits a hole moved %u bytes", h.moved); { uint8_t *p = hh_lock(&h, a[1]); NEED(p, "hh_lock gave NULL"); fill(p, 56, 1); hh_unlock(&h, a[1]); }
  for (int i = 0; i < n; i += 2) hh_free(&h, a[i]);
  uint32_t want = (uint32_t)((n + 1) / 2) * 56; Handle big = hh_alloc(&h, want); NEED(big, "%u bytes are free in pieces and nothing is locked, but hh_alloc refused %u", want, want); NEED(h.moved > 0, "h->moved was not updated");
  uint8_t *p = hh_lock(&h, big); NEED(p, "hh_lock gave NULL"); fill(p, want, 999);
  for (int i = 1; i < n; i += 2) { uint8_t *q = hh_lock(&h, a[i]); NEED(q && same(q, 56, (uint32_t)i), "block %d lost its contents in the move", i); NEED(q + 56 <= p || p + want <= q, "block %d overlaps the new one", i); }
  NEED(guards(8192), "wrote outside the arena"); return 1; }
static int h3_lock(void) {
  HHeap h; Handle a[8]; hh_init(&h, arena(1024), 1024, 8); for (int i = 0; i < 8; i++) { a[i] = hh_alloc(&h, 96); NEED(a[i], "eight blocks of 96 bytes should fit beside 8 handles in 1024 bytes"); }
  uint8_t *p = hh_lock(&h, a[4]); hh_lock(&h, a[4]); hh_unlock(&h, a[4]); NEED(p, "hh_lock gave NULL"); fill(p, 96, 7);
  hh_free(&h, a[1]); hh_free(&h, a[3]); hh_free(&h, a[6]); Handle b = hh_alloc(&h, 192);
  NEED(b, "two free blocks below a locked one should join when the unlocked block between them slides down");
  NEED(hh_lock(&h, a[4]) == p, "a locked block moved: locks nest, and one of the two is still held"); NEED(same(p, 96, 7), "a locked block's contents changed");
  hh_unlock(&h, a[4]); hh_unlock(&h, a[4]); hh_free(&h, a[2]); hh_free(&h, a[7]); hh_free(&h, b);
  NEED(hh_alloc(&h, 480), "once unlocked, the block should slide and leave 480 bytes together"); NEED(guards(1024), "wrote outside the arena"); return 1; }
static int h3_random(void) {
  uint32_t size = 16384; HHeap h; uint8_t *m = arena(size), *at[100]; Handle a[100]; uint32_t len[100], tag[100]; int lk[100], n = 0, locked = 0; hh_init(&h, m, size, 100); uint32_t inuse = 0;
  for (uint32_t s = 0; s < 20000; s++) { uint32_t r = rnd(100);
    if (r < 45) { uint32_t want = 1 + (rnd(8) ? rnd(150) : rnd(4000)), need = (want + 7) / 8 * 8 + 8; Handle x = hh_alloc(&h, want);
      if (!locked && n < 100) NEED(x || inuse + need + 100 * 8 + 16 > size, "%u bytes were refused with nothing locked and %u in use, overhead included", want, inuse);
      if (x) { NEED(n < 100, "a 101st handle was given out"); for (int i = 0; i < n; i++) NEED(a[i] != x, "a handle in use was given out again"); uint8_t *p = hh_lock(&h, x); NEED(p && p >= m && p + want <= m + size && (p - m) % 8 == 0, "a block lies outside the arena or is misaligned"); fill(p, want, s); hh_unlock(&h, x); a[n] = x; len[n] = want; tag[n] = s; lk[n++] = 0; inuse += need; } }
    else if (n) { int i = (int)rnd((uint32_t)n);
      if (r < 60 && locked < 4 && !lk[i]) { at[i] = hh_lock(&h, a[i]); lk[i] = 1; locked++; NEED(at[i] && same(at[i], len[i], tag[i]), "a block's contents changed"); }
      else if (lk[i]) { NEED(same(at[i], len[i], tag[i]), "a locked block's contents changed or it moved"); hh_unlock(&h, a[i]); lk[i] = 0; locked--; }
      else { uint8_t *p = hh_lock(&h, a[i]); NEED(p && same(p, len[i], tag[i]), "a block's contents changed"); hh_unlock(&h, a[i]); hh_free(&h, a[i]); inuse -= (len[i] + 7) / 8 * 8 + 8; n--; a[i] = a[n]; at[i] = at[n]; len[i] = len[n]; tag[i] = tag[n]; lk[i] = lk[n]; } } }
  NEED(guards(size), "wrote outside the arena"); return 1; }

static const struct { int part; const char *name; int (*f)(void); } T[] = {
  {1, "pool: whole blocks, block 0 first, NULL when full", p1_blocks}, {1, "pool: odd sizes and odd addresses", p1_odd}, {1, "pool: bad and repeated frees are refused", p1_bad}, {1, "pool: 20,000 random steps, with used and peak", p1_random},
  {2, "heap: alignment, zero and huge requests", h2_basic}, {2, "heap: at most 8 bytes of overhead a block", h2_overhead}, {2, "heap: neighbours merge in every order", h2_merge}, {2, "heap: fragmentation, and one free that cures it", h2_holes}, {2, "heap: 30,000 random steps against heap_largest", h2_random},
  {3, "handles: lock, free, reuse and limits", h3_basic}, {3, "handles: compaction joins the pieces", h3_compact}, {3, "handles: locked blocks stay put", h3_lock}, {3, "handles: 20,000 random steps", h3_random}};
int main(int argc, char **argv) {
  const char *want = argc > 1 ? argv[1] : "all", *e = getenv("SEED"); uint32_t seed = e ? (uint32_t)strtoul(e, NULL, 10) : ((uint32_t)time(NULL) ^ (uint32_t)getpid() * 2654435761u) | 1; int ok = 0, n = 0;
  for (size_t i = 0; i < sizeof T / sizeof *T; i++) { if (strcmp(want, "all") && atoi(want) != T[i].part) continue; n++; fflush(stdout); int fd[2]; if (pipe(fd)) return 2;
    pid_t c = fork(); if (!c) { alarm(20); rs = seed | 1; int r = T[i].f(); if (!r && write(fd[1], why, strlen(why) + 1) < 0) _exit(3); _exit(r ? 0 : 1); }
    int st; close(fd[1]); waitpid(c, &st, 0); char msg[300] = ""; if (read(fd[0], msg, sizeof msg - 1) < 0) msg[0] = 0; close(fd[0]);
    if (WIFEXITED(st) && WEXITSTATUS(st) == 0) { ok++; printf("pass  %s\n", T[i].name); }
    else if (msg[0]) printf("FAIL  %s: %s\n", T[i].name, msg);
    else if (WIFSIGNALED(st) && WTERMSIG(st) == 14) printf("FAIL  %s: still running after 20 seconds\n", T[i].name);
    else printf("FAIL  %s: it crashed (see the sanitizer's report above)\n", T[i].name); }
  printf("%d of %d checks pass (seed %u)\n", ok, n, seed); return ok != n; }
