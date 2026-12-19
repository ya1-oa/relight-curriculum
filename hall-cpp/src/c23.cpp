// Case 23: Cards with depth (uses 3)
// Contracts are in hall.h. Check with: tests 23
#include "hall.h"
#include "todo.h"

namespace hall {

std::vector<float> edgeDistance(const std::vector<std::uint8_t>& mask, int w, int h) {
  TODO("edgeDistance");
}

float puff(float d, float round) {
  TODO("puff");
}

Vec3 cardNormal(const std::vector<float>& heights, int w, int h, int x, int y) {
  TODO("cardNormal");
}

Vec3 toWorld(Vec3 n, const Basis& b) {
  TODO("toWorld");
}

int viewIndex(Vec3 facing, Vec3 toEye, int count) {
  TODO("viewIndex");
}

}  // namespace hall
