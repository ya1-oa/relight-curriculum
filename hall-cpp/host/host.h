// The borrowed host. It opens a console, reads keys and shows your frames, so you can SEE from day one.
// It is slow and simple on purpose. Cases 36 to 42 teach you to write a better one. Then delete this folder.
#pragma once
#include "hall.h"
struct Frame { int cols = 0, rows = 0; std::string chars; std::vector<hall::Vec3> colors; };   // colors may be empty
struct Input { double t = 0, dt = 0; int cols = 0, rows = 0; std::bitset<256> down, hit; };     // keys: 'W', 'A', 37 left, 38 up, 39 right, 40 down
void frame(Frame& out, const Input& in);   // yours, in src/main.cpp
