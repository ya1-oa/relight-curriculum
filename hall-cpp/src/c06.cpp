// Case 6: Relight (uses 3)
// Contracts are in hall.h. Check with: tests 6
#include "hall.h"
#include "todo.h"

namespace hall {

float facing(Vec3 n, Vec3 toLamp) {
  TODO("facing");
}

float fade(float dist, float reach) {
  TODO("fade");
}

float shine(Vec3 n, Vec3 toLamp, Vec3 toEye, float power) {
  TODO("shine");
}

std::vector<Vec3> relight(const Surface& buf, const Lamp& lamp, Vec3 eye, float ambient) {
  TODO("relight");
}

}  // namespace hall
