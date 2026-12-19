#pragma once
#include "host.h"
#include <chrono>
#include <cstdio>
#include <cstdlib>
#include <cstring>
inline double nowSeconds() { using C = std::chrono::steady_clock; static const auto t0 = C::now(); return std::chrono::duration<double>(C::now() - t0).count(); }
// The naive painter: every letter, every frame, with a colour code for each. Case 37 beats it by far.
inline std::string paintAll(const Frame& f) {
  std::string o = "\x1b[H";
  for (int r = 0; r < f.rows; r++) {
    if (r) o += "\r\n";
    for (int c = 0; c < f.cols; c++) {
      std::size_t i = (std::size_t)r * f.cols + c;
      if (i < f.colors.size()) { auto b = [](float v) { return v <= 0 ? 0 : v >= 1 ? 255 : (int)(v * 255 + .5f); }; char s[32]; std::snprintf(s, sizeof s, "\x1b[38;2;%d;%d;%dm", b(f.colors[i].x), b(f.colors[i].y), b(f.colors[i].z)); o += s; }
      char ch = i < f.chars.size() ? f.chars[i] : ' '; o += ch < ' ' || ch > '~' ? ' ' : ch;
    }
  }
  return o;
}
// hall --bench 100 : draws without a window and prints the cost. Use it before and after every change.
// hall --shot      : prints one frame and leaves.
inline bool benchOrShot(int argc, char** argv) {
  bool bench = argc > 1 && !std::strcmp(argv[1], "--bench"), shot = argc > 1 && !std::strcmp(argv[1], "--shot");
  if (!bench && !shot) return false;
  int n = bench ? (argc > 2 ? std::atoi(argv[2]) : 60) : 1; if (n < 1) n = 1;
  Input in; in.cols = 120; in.rows = 40; in.dt = 1 / 60.; Frame f; double worst = 0, sum = 0; std::size_t bytes = 0;
  for (int i = 0; i < n; i++) { in.t = i * in.dt; double a = nowSeconds(); frame(f, in); double d = nowSeconds() - a; sum += d; if (d > worst) worst = d; bytes += paintAll(f).size(); }
  if (shot) { for (int r = 0; r < f.rows; r++) std::printf("%s\n", f.chars.substr((std::size_t)r * f.cols, (std::size_t)f.cols).c_str()); return true; }
  std::printf("%d x %d, %d frames: %.2f ms on average, %.2f ms at worst, %zu KB to paint one\n", in.cols, in.rows, n, sum / n * 1000, worst * 1000, bytes / n / 1024);
  return true;
}
