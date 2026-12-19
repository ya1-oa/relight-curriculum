// Linux, macOS, WSL and Termux on a phone. These terminals report a key press but no release,
// so a key counts as held for a moment. That's why Windows has its own file.
#ifndef _WIN32
#include "shared.h"
#include <csignal>
#include <sys/ioctl.h>
#include <termios.h>
#include <unistd.h>
static termios old_; static volatile std::sig_atomic_t stop_ = 0;
static void onSignal(int) { stop_ = 1; }
static void put(const std::string& s) { std::size_t i = 0; while (i < s.size()) { auto n = write(1, s.data() + i, s.size() - i); if (n <= 0) return; i += (std::size_t)n; } }
static void restore() { put("\x1b[0m\x1b[?25h\x1b[?1049l"); tcsetattr(0, TCSANOW, &old_); }
int main(int argc, char** argv) {
  if (benchOrShot(argc, argv)) return 0;
  if (!isatty(0) || !isatty(1) || tcgetattr(0, &old_)) { std::puts("This needs a real terminal. Try --bench or --shot."); return 1; }
  termios raw = old_; raw.c_lflag &= ~(tcflag_t)(ICANON | ECHO); raw.c_cc[VMIN] = 0; raw.c_cc[VTIME] = 0; tcsetattr(0, TCSANOW, &raw);
  std::signal(SIGINT, onSignal); std::signal(SIGTERM, onSignal); put("\x1b[?1049h\x1b[?25l");
  Input in; Frame f; std::array<double, 256> until{}; double last = nowSeconds();
  while (!stop_) {
    double t = nowSeconds(); in.hit.reset(); char b[64]; auto n = read(0, b, sizeof b);
    for (int i = 0; i < n; i++) {
      int c = (unsigned char)b[i]; if (c >= 'a' && c <= 'z') c -= 32;
      if (c == 27 && i + 2 < n && b[i + 1] == '[') { const char* k = std::strchr("DACB", b[i + 2]); c = k ? 37 + (int)(k - "DACB") : 0; i += 2; }
      else if (c == 27 || c == 'Q') stop_ = 1;
      if (!in.down[c & 255]) in.hit[c & 255] = true;
      until[c & 255] = t + .16;
    }
    for (int i = 0; i < 256; i++) in.down[i] = until[i] > t;
    winsize w{}; ioctl(1, TIOCGWINSZ, &w); in.cols = w.ws_col ? w.ws_col : 80; in.rows = w.ws_row ? w.ws_row : 24;
    in.dt = t - last; in.t = t; last = t;
    try { frame(f, in); } catch (const std::exception& e) { restore(); std::printf("Stopped. Still to write, or it threw: %s\n", e.what()); return 1; }
    put(paintAll(f)); usleep(10000);
  }
  restore(); return 0;
}
#endif
