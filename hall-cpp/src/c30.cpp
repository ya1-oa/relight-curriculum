// Case 30: Shadow people (uses 3)
// Contracts are in hall.h. Check with: tests 30
#include "hall.h"
#include "todo.h"

namespace hall {

std::vector<std::uint8_t> edges(const std::vector<int>& ids, const std::vector<float>& depth, int w, int h, float share) {
  TODO("edges");
}

char edgeLetter(int bits) {
  TODO("edgeLetter");
}

float luminance(Vec3 rgb) {
  TODO("luminance");
}

float contrast(float a, float b) {
  TODO("contrast");
}

float rimLight(Vec3 n, Vec3 toEye, Vec3 toLamp, float power) {
  TODO("rimLight");
}

}  // namespace hall
