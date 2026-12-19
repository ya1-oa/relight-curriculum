// Windows Terminal and the classic console. Escape or Ctrl+C leaves.
#ifdef _WIN32
#define WIN32_LEAN_AND_MEAN
#define NOMINMAX
#include <windows.h>
#include "shared.h"
#ifndef ENABLE_VIRTUAL_TERMINAL_PROCESSING
#define ENABLE_VIRTUAL_TERMINAL_PROCESSING 0x0004
#endif
static HANDLE OUT_, IN_; static DWORD oldOut, oldIn;
static void put(const std::string& s) { DWORD n; std::size_t i = 0; while (i < s.size()) { if (!WriteFile(OUT_, s.data() + i, (DWORD)(s.size() - i), &n, nullptr) || !n) return; i += n; } }
static void restore() { put("\x1b[0m\x1b[?25h\x1b[?1049l"); SetConsoleMode(OUT_, oldOut); SetConsoleMode(IN_, oldIn); }
static BOOL WINAPI onClose(DWORD) { restore(); return FALSE; }
int main(int argc, char** argv) {
  if (benchOrShot(argc, argv)) return 0;
  OUT_ = GetStdHandle(STD_OUTPUT_HANDLE); IN_ = GetStdHandle(STD_INPUT_HANDLE);
  if (!GetConsoleMode(OUT_, &oldOut) || !GetConsoleMode(IN_, &oldIn)) { std::puts("This needs a real console window. Try --bench or --shot."); return 1; }
  if (!SetConsoleMode(OUT_, oldOut | ENABLE_PROCESSED_OUTPUT | ENABLE_VIRTUAL_TERMINAL_PROCESSING)) { std::puts("This console doesn't know escape sequences. Use Windows 10 or later."); return 1; }
  SetConsoleMode(IN_, ENABLE_WINDOW_INPUT | ENABLE_EXTENDED_FLAGS);   // no echo, no line editing, no quick-edit freeze
  SetConsoleCtrlHandler(onClose, TRUE);
  put("\x1b[?1049h\x1b[?25l");
  Input in; Frame f; double last = nowSeconds(); bool run = true;
  while (run) {
    in.hit.reset(); DWORD n = 0;
    while (GetNumberOfConsoleInputEvents(IN_, &n) && n) {
      INPUT_RECORD r[64]; if (!ReadConsoleInputW(IN_, r, 64, &n)) break;
      for (DWORD i = 0; i < n; i++) {
        if (r[i].EventType == FOCUS_EVENT && !r[i].Event.FocusEvent.bSetFocus) in.down.reset();
        if (r[i].EventType != KEY_EVENT) continue;
        const auto& k = r[i].Event.KeyEvent; int c = k.wVirtualKeyCode & 255;
        if (k.bKeyDown && !in.down[c]) in.hit[c] = true;
        in.down[c] = k.bKeyDown != 0;
        if (k.bKeyDown && (c == VK_ESCAPE || (c == 'C' && (k.dwControlKeyState & (LEFT_CTRL_PRESSED | RIGHT_CTRL_PRESSED))))) run = false;
      }
    }
    CONSOLE_SCREEN_BUFFER_INFO b; GetConsoleScreenBufferInfo(OUT_, &b);
    in.cols = b.srWindow.Right - b.srWindow.Left + 1; in.rows = b.srWindow.Bottom - b.srWindow.Top + 1;
    double t = nowSeconds(); in.dt = t - last; in.t = t; last = t;
    try { frame(f, in); } catch (const std::exception& e) { restore(); std::printf("Stopped. Still to write, or it threw: %s\n", e.what()); return 1; }
    double drawn = nowSeconds(); put(paintAll(f)); double shown = nowSeconds();
    char s[120]; std::snprintf(s, sizeof s, "\x1b]0;the hall  %dx%d  draw %.1f ms  paint %.1f ms\x07", f.cols, f.rows, (drawn - t) * 1000, (shown - drawn) * 1000); put(s);
    Sleep(1);
  }
  restore(); return 0;
}
#endif
