/* screenlab.c: an 84 x 48 one-bit screen behind a PCD8544-style controller (module H2).
   The checker includes this file and plays the controller. Keep the names and signatures; no malloc.

   The controller's memory is 504 bytes: 6 banks of 84 columns. One byte is 8 pixels in a column, and
   bit 0 is the top one. Pixel (x, y) is bit y % 8 of byte x + 84 * (y / 8). 1 is dark.
   send(ctx, dc, byte) clocks one byte out: dc 0 for a command, 1 for data.

   Commands      0x20 | PD<<2 | V<<1 | H   function set (PD 1: power down; V 0: horizontal; H 1: extended)
   when H = 0    0x08 blank, 0x0C normal, 0x09 all dark, 0x0D inverse
                 0x40 | bank (0-5)         0x80 | column (0-83)
   when H = 1    0x04 | t temperature      0x10 | b bias      0x80 | v contrast (0-127)
   With V = 0 the column goes up by one after each data byte; after 83 it returns to 0 and the bank goes
   up by one; after the last byte of bank 5 the address returns to bank 0, column 0. */
#include <stdint.h>
#include <string.h>
#define W 84
#define H 48
#define BYTES (W * H / 8)

typedef struct {
  uint8_t now[BYTES];                       /* what the program has drawn */
  uint8_t shown[BYTES];                     /* what the controller's memory holds */
  int at;                                   /* where the controller's address points, 0 to 503 */
  void (*send)(void *ctx, int dc, uint8_t byte);
  void *ctx;
} Screen;

/* Part 1: drawing into memory. Nothing here may call send. Anything off the screen is ignored. */
void screen_set(Screen *s, int x, int y, int on) { (void)s; (void)x; (void)y; (void)on; }
/* Copy a picture 8 pixels high and w columns wide, one byte a column, bit 0 at the top, with its top left
   corner at (x, y). It replaces what was there. x and y may be negative, and y need not divide by 8. */
void screen_blit(Screen *s, int x, int y, const uint8_t *cols, int w) { (void)s; (void)x; (void)y; (void)cols; (void)w; }
/* Draw 84 x 48 grey levels (0 black, 255 white, row by row) with the 4 x 4 pattern below:
   the pixel is dark when grey < PATTERN[y % 4][x % 4] * 16 + 8. */
static const uint8_t PATTERN[4][4] = {{0, 8, 2, 10}, {12, 4, 14, 6}, {3, 11, 1, 9}, {15, 7, 13, 5}};
void screen_dither(Screen *s, const uint8_t *grey) { (void)s; (void)grey; (void)PATTERN; }

/* Part 2: the wire. */
/* Set send and ctx and clear both buffers. The controller wakes up in an unknown state with random memory:
   choose horizontal addressing, set contrast (0-127) and bias 4, clear all 504 bytes, then show the
   normal display. Its memory must be clear before the display is turned on. */
void screen_init(Screen *s, void (*send)(void *, int, uint8_t), void *ctx, uint8_t contrast) { memset(s, 0, sizeof *s); s->send = send; s->ctx = ctx; (void)contrast; }
/* Make the controller match `now`. Returns the number of bytes sent, commands included, which must be the
   fewest possible when the changed bytes are visited in increasing address order. Unchanged: send nothing. */
int screen_flush(Screen *s) { (void)s; return 0; }
