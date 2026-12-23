/* Checker for screenlab.c. Put both files in one folder, then:
     gcc -std=c11 -g -fsanitize=address,undefined -fno-sanitize-recover=all -Wall -Wextra check_screenlab.c -o check && ./check 1
   Parts: 1, 2 or all. ./check show draws a picture in your terminal through your driver.
   Needs Linux, macOS, WSL or Termux. No sanitizers? Leave out both options. SEED=123 ./check 2 repeats a run. */
#define _POSIX_C_SOURCE 200809L
#include "screenlab.c"
#include <stdio.h>
#include <stdlib.h>
#include <stdarg.h>
#include <time.h>
#include <unistd.h>
#include <sys/wait.h>
static char why[300];
static int no(const char *f, ...) { va_list a; va_start(a, f); vsnprintf(why, sizeof why, f, a); va_end(a); return 0; }
#define NEED(c, ...) do { if (!(c)) return no(__VA_ARGS__); } while (0)
static uint32_t rs; static uint32_t rnd(uint32_t n) { rs ^= rs << 13; rs ^= rs >> 17; rs ^= rs << 5; return rs % n; }

/* ---- the controller ---- */
typedef struct { uint8_t ram[BYTES]; int x, y, pd, v, h, mode, vop, bias, sent, dirty_on; char bad[120]; } Lcd;
static void lcd_reset(Lcd *l) { memset(l, 0, sizeof *l); for (int i = 0; i < BYTES; i++) l->ram[i] = (uint8_t)rnd(256) | 1; l->x = (int)rnd(84); l->y = (int)rnd(6); l->pd = 1; l->v = 1; l->h = (int)rnd(2); l->vop = l->bias = -1; }
static void lcd(void *p, int dc, uint8_t b) {
  Lcd *l = p; l->sent++;
  if (dc) { l->ram[l->y * W + l->x] = b; if (!l->v) { if (++l->x == W) { l->x = 0; if (++l->y == 6) l->y = 0; } } else if (++l->y == 6) { l->y = 0; if (++l->x == W) l->x = 0; } return; }
  if ((b & 0xF8) == 0x20) { l->pd = b >> 2 & 1; l->v = b >> 1 & 1; l->h = b & 1; }
  else if (l->h) { if (b & 0x80) l->vop = b & 0x7F; else if ((b & 0xF8) == 0x10) l->bias = b & 7; else if ((b & 0xFC) != 0x04 && b) snprintf(l->bad, sizeof l->bad, "0x%02X is not an extended command", b); }
  else if (b & 0x80) { if ((b & 0x7F) >= W) snprintf(l->bad, sizeof l->bad, "column %d is out of range", b & 0x7F); else l->x = b & 0x7F; }
  else if ((b & 0xF8) == 0x40) { if ((b & 7) > 5) snprintf(l->bad, sizeof l->bad, "bank %d is out of range", b & 7); else l->y = b & 7; }
  else if ((b & 0xFA) == 0x08) { l->mode = b & 5; if (l->mode == 4) for (int i = 0; i < BYTES; i++) if (l->ram[i]) l->dirty_on = 1; }
  else if (b) snprintf(l->bad, sizeof l->bad, "0x%02X is not a command", b); }
static void none(void *p, int dc, uint8_t b) { (void)dc; (void)b; *(int *)p += 1; }
static int px(const uint8_t *b, int x, int y) { return b[x + W * (y / 8)] >> (y % 8) & 1; }

/* ---- part 1 ---- */
static int p_set(void) {
  Screen s; int calls = 0; memset(&s, 0, sizeof s); s.send = none; s.ctx = &calls; screen_set(&s, 0, 0, 1); NEED(s.now[0] == 1, "pixel (0, 0) should be bit 0 of byte 0; byte 0 is 0x%02X", s.now[0]);
  screen_set(&s, 83, 47, 1); NEED(s.now[503] == 0x80, "pixel (83, 47) should be bit 7 of byte 503; it is 0x%02X", s.now[503]); screen_set(&s, 0, 0, 0); NEED(!s.now[0], "turning a pixel off left it on"); screen_set(&s, 0, 0, 2); NEED(s.now[0] == 1, "any value but 0 means on");
  static uint8_t want[H][W]; memset(want, 0, sizeof want); memset(s.now, 0, BYTES);
  for (int i = 0; i < 20000; i++) { int x = (int)rnd(124) - 20, y = (int)rnd(88) - 20, on = (int)rnd(2); screen_set(&s, x, y, on); if (x >= 0 && x < W && y >= 0 && y < H) want[y][x] = (uint8_t)on; }
  for (int y = 0; y < H; y++) for (int x = 0; x < W; x++) NEED(px(s.now, x, y) == want[y][x], "pixel (%d, %d) is %d and should be %d", x, y, px(s.now, x, y), want[y][x]);
  for (int i = 0; i < BYTES; i++) NEED(!s.shown[i], "drawing changed `shown`, which belongs to the controller");
  NEED(!calls, "drawing sent %d bytes", calls); return 1; }
static int p_blit(void) {
  for (int t = 0; t < 400; t++) { Screen s; int calls = 0; memset(&s, 0, sizeof s); s.send = none; s.ctx = &calls; for (int i = 0; i < BYTES; i++) s.now[i] = (uint8_t)rnd(256);
    uint8_t was[BYTES]; memcpy(was, s.now, BYTES); int w = 1 + (int)rnd(20), x = (int)rnd(124) - 20, y = t < 40 ? 8 * (int)rnd(6) : (int)rnd(70) - 11; uint8_t *c = malloc((size_t)w); for (int i = 0; i < w; i++) c[i] = (uint8_t)rnd(256);
    screen_blit(&s, x, y, c, w);
    for (int j = 0; j < H; j++) for (int i = 0; i < W; i++) { int in = i >= x && i < x + w && j >= y && j < y + 8, want = in ? c[i - x] >> (j - y) & 1 : px(was, i, j); if (px(s.now, i, j) != want) { free(c); return no("a picture %d wide at (%d, %d): pixel (%d, %d) is %d and should be %d%s", w, x, y, i, j, !want, want, in ? "" : " (it is outside the picture)"); } }
    free(c); NEED(!calls, "drawing sent %d bytes", calls); } return 1; }
static int p_dither(void) {
  Screen s; int calls = 0; memset(&s, 0xFF, sizeof s); s.send = none; s.ctx = &calls; static uint8_t g[W * H];
  int lv[] = {0, 7, 8, 128, 247, 248, 255}, dark[] = {4032, 4032, 3780, 2016, 252, 0, 0};
  for (int k = 0; k < 7; k++) { memset(g, lv[k], sizeof g); screen_dither(&s, g); int n = 0; for (int y = 0; y < H; y++) for (int x = 0; x < W; x++) n += px(s.now, x, y); NEED(n == dark[k], "a flat grey of %d should leave %d of 4032 pixels dark, not %d", lv[k], dark[k], n); }
  for (int i = 0; i < W * H; i++) g[i] = (uint8_t)rnd(256);
  screen_dither(&s, g); for (int y = 0; y < H; y++) for (int x = 0; x < W; x++) NEED(px(s.now, x, y) == (g[y * W + x] < PATTERN[y % 4][x % 4] * 16 + 8), "pixel (%d, %d) with grey %d is wrong", x, y, g[y * W + x]); return 1; }

/* ---- part 2 ---- */
static int start(Screen *s, Lcd *l) {
  lcd_reset(l); uint8_t v = (uint8_t)(20 + rnd(80)); screen_init(s, lcd, l, v); NEED(!l->bad[0], "%s", l->bad); NEED(!l->pd, "the controller is still powered down"); NEED(!l->v, "the controller is not in horizontal addressing"); NEED(!l->h, "extended commands are still selected");
  NEED(l->vop == v, "contrast is %d and should be %d (it needs H = 1)", l->vop, v); NEED(l->bias == 4, "bias is %d and should be 4", l->bias); NEED(l->mode == 4, "the display is not in normal mode"); NEED(!l->dirty_on, "the display was turned on while its memory still held noise");
  for (int i = 0; i < BYTES; i++) NEED(!l->ram[i], "byte %d of the controller's memory was not cleared", i);
  return 1; }
static int agree(Screen *s, Lcd *l, const char *when) { NEED(!l->bad[0], "%s", l->bad); for (int i = 0; i < BYTES; i++) NEED(l->ram[i] == s->now[i], "%s, byte %d of the controller is 0x%02X and the picture has 0x%02X", when, i, l->ram[i], s->now[i]); return 1; }
/* The fewest bytes in increasing order: between two changed bytes, either send what lies between or jump. */
static int best(const uint8_t *a, const uint8_t *b, int at) { int n = 0; for (int i = 0; i < BYTES; i++) if (a[i] != b[i]) { int jump = (i / W != at / W) + (i % W != at % W), gap = i >= at ? i - at : BYTES; n += (gap < jump ? gap : jump) + 1; at = (i + 1) % BYTES; } return n; }
static int p_init(void) { for (int t = 0; t < 20; t++) { Screen s; Lcd l; if (!start(&s, &l)) return 0; l.sent = 0; int n = screen_flush(&s); NEED(!n && !l.sent, "nothing was drawn, but a flush sent %d bytes", l.sent);
    s.now[0] = 0x81; s.now[1] = 0x42; screen_flush(&s); if (!agree(&s, &l, "after the first change at the top left")) return 0; } return 1; }
static int p_small(void) {
  Screen s; Lcd l; if (!start(&s, &l)) return 0;
  int at[] = {10, 83, 84, 300, 503, 0}; for (int k = 0; k < 6; k++) { int w = best(s.now, s.now, 0), pos = l.y * W + l.x; s.now[at[k]] ^= 0x5A; w = best(s.now, l.ram, pos); l.sent = 0; int n = screen_flush(&s); NEED(n == l.sent, "flush returned %d and sent %d bytes", n, l.sent); if (!agree(&s, &l, "after a one-byte change")) return 0; NEED(l.sent <= w, "changing byte %d took %d bytes; %d are enough from address %d", at[k], l.sent, w, pos); }
  l.sent = 0; screen_flush(&s); NEED(!l.sent, "a second flush sent %d bytes with nothing changed", l.sent); return 1; }
static int p_gaps(void) {
  Screen s; Lcd l; if (!start(&s, &l)) return 0;
  for (int gap = 1; gap < 6; gap++) { int pos = l.y * W + l.x; s.now[100] ^= 1; s.now[100 + gap] ^= 1; int w = best(s.now, l.ram, pos); l.sent = 0; screen_flush(&s); if (!agree(&s, &l, "after two changes")) return 0; NEED(l.sent <= w, "two changes %d bytes apart took %d bytes; %d are enough", gap, l.sent, w); }
  for (int x = 81; x < 84; x++) { int pos = l.y * W + l.x; s.now[W + x] ^= 2; s.now[2 * W] ^= 2; int w = best(s.now, l.ram, pos); l.sent = 0; screen_flush(&s); if (!agree(&s, &l, "after changes on both sides of a bank's end")) return 0; NEED(l.sent <= w, "a change at column %d and one at the start of the next bank took %d bytes; %d are enough, because the address wraps by itself", x, l.sent, w); } return 1; }
static int p_random(void) {
  Screen s; Lcd l; if (!start(&s, &l)) return 0;
  for (int t = 0; t < 3000; t++) { int kind = (int)rnd(4), n = kind == 0 ? 1 : kind == 1 ? (int)rnd(12) : kind == 2 ? (int)rnd(200) : 0; for (int i = 0; i < n; i++) s.now[rnd(BYTES)] ^= (uint8_t)rnd(256); if (kind == 3) { int a = (int)rnd(BYTES), b = (int)rnd(60); for (int i = a; i < a + b && i < BYTES; i++) s.now[i] = (uint8_t)rnd(256); }
    int pos = l.y * W + l.x, w = best(s.now, l.ram, pos); l.sent = 0; int r = screen_flush(&s); if (!agree(&s, &l, "after a random change")) return 0; NEED(r == l.sent, "flush returned %d and sent %d bytes", r, l.sent); NEED(l.sent <= w, "a flush took %d bytes; %d are enough", l.sent, w); } return 1; }

static void show(void) {
  Screen s; Lcd l; rs = 77; if (!start(&s, &l)) { printf("screen_init is not finished: %s\n", why); return; } static uint8_t g[W * H];
  for (int y = 0; y < H; y++) for (int x = 0; x < W; x++) { int dx = x - 42, dy = y - 24, r2 = 400 - dx * dx - dy * dy, v = 235 - y; if (r2 > 0) { int z = 0; while ((z + 1) * (z + 1) <= r2) z++; v = (z * 6 - dx * 5 - dy * 7) * 255 / 210; } g[y * W + x] = (uint8_t)(v < 0 ? 0 : v > 255 ? 255 : v); }
  screen_dither(&s, g); int n = screen_flush(&s); static const char *q[] = {" ", "\u2580", "\u2584", "\u2588"};
  for (int y = 0; y < H; y += 2) { for (int x = 0; x < W; x++) fputs(q[px(l.ram, x, y) | px(l.ram, x, y + 1) << 1], stdout); putchar('\n'); } printf("%d bytes on the wire, %.2f ms at 4 Mbit/s\n", n, n * 8 / 4000.0); }
static const struct { int part; const char *name; int (*f)(void); } T[] = {
  {1, "pixels: byte, bit and edges", p_set}, {1, "blit: any position, clipped, 400 random pictures", p_blit}, {1, "dither: counts of dark pixels and the exact pattern", p_dither},
  {2, "init: from noise to a clear, normal display", p_init}, {2, "flush: one byte, and nothing", p_small}, {2, "flush: short gaps and the wrap between banks", p_gaps}, {2, "flush: 3,000 random changes in the fewest bytes", p_random}};
int main(int argc, char **argv) {
  const char *want = argc > 1 ? argv[1] : "all", *e = getenv("SEED"); if (!strcmp(want, "show")) { show(); return 0; } uint32_t seed = e ? (uint32_t)strtoul(e, NULL, 10) : ((uint32_t)time(NULL) ^ (uint32_t)getpid() * 2654435761u) | 1; int ok = 0, n = 0;
  for (size_t i = 0; i < sizeof T / sizeof *T; i++) { if (strcmp(want, "all") && atoi(want) != T[i].part) continue; n++; fflush(stdout); int fd[2]; if (pipe(fd)) return 2;
    pid_t c = fork(); if (!c) { alarm(20); rs = seed | 1; int r = T[i].f(); if (!r && write(fd[1], why, strlen(why) + 1) < 0) _exit(3); _exit(r ? 0 : 1); }
    int st; close(fd[1]); waitpid(c, &st, 0); char msg[300] = ""; if (read(fd[0], msg, sizeof msg - 1) < 0) msg[0] = 0; close(fd[0]);
    if (WIFEXITED(st) && WEXITSTATUS(st) == 0) { ok++; printf("pass  %s\n", T[i].name); }
    else if (msg[0]) printf("FAIL  %s: %s\n", T[i].name, msg);
    else if (WIFSIGNALED(st) && WTERMSIG(st) == 14) printf("FAIL  %s: still running after 20 seconds\n", T[i].name);
    else printf("FAIL  %s: it crashed (see the sanitizer's report above)\n", T[i].name); }
  printf("%d of %d checks pass (seed %u)\n", ok, n, seed); return ok != n; }
