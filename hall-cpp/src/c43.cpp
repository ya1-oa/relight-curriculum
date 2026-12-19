// Case 43: The frame buffer (uses 37)
// Contracts are in hall.h. Check with: tests 43
#include "hall.h"
#include "todo.h"

namespace hall {

Buffer makeBuffer(int cols, int rows) {
  TODO("makeBuffer");
}

void clearBuffer(Buffer& b, char c, Vec3 color) {
  TODO("clearBuffer");
}

bool plot(Buffer& b, int x, int y, float z, char c, Vec3 color) {
  TODO("plot");
}

void blit(Buffer& dst, const Buffer& src, int x, int y) {
  TODO("blit");
}

std::vector<Cell> toCells(const Buffer& b) {
  TODO("toCells");
}

}  // namespace hall
