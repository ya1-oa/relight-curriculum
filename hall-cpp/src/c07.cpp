// Case 7: What the lamp can't reach (uses 3)
// Contracts are in hall.h. Check with: tests 7
#include "hall.h"
#include "todo.h"

namespace hall {

float shadow(Vec3 p, Vec3 n, Vec3 lamp, const Scene& scene) {
  TODO("shadow");
}

float softShadow(Vec3 p, Vec3 n, Vec3 lamp, const Scene& scene, float hardness) {
  TODO("softShadow");
}

}  // namespace hall
