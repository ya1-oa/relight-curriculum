// Case 17: Fog, haze and glow
// Contracts are in hall.h. Check with: tests 17
#include "hall.h"
#include "todo.h"

namespace hall {

float fog(float distance, float k) {
  TODO("fog");
}

Vec3 mixColor(Vec3 a, Vec3 b, float t) {
  TODO("mixColor");
}

float haze(Vec3 o, Vec3 d, float distance, Vec3 lamp) {
  TODO("haze");
}

std::vector<Vec3> bright(const std::vector<Vec3>& list, float threshold) {
  TODO("bright");
}

std::vector<Vec3> blur(const std::vector<Vec3>& list, int cols, int rows, int radius) {
  TODO("blur");
}

}  // namespace hall
