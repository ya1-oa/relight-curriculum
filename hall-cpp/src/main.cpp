// Your game. The host calls frame() again and again. Fill out.chars with cols x rows letters.
// What's here is only a sign of life. Replace it with your lamp.
#include "host/host.h"

void frame(Frame& out, const Input& in) {
  out.cols = in.cols;
  out.rows = in.rows;
  out.chars.assign((std::size_t)out.cols * out.rows, ' ');
  out.colors.assign(out.chars.size(), {1, .7f, .3f});

  std::string sign = in.down['W'] ? "you are holding W" : "the lamp is out";
  int row = out.rows / 2, col = (out.cols - (int)sign.size()) / 2;
  if (col < 0 || row >= out.rows) return;
  bool lit = (int)(in.t * 2) % 2 == 0;
  for (std::size_t i = 0; i < sign.size(); i++)
    out.chars[(std::size_t)row * out.cols + col + i] = lit || sign[i] == ' ' ? sign[i] : '.';
}
