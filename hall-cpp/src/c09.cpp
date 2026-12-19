// Case 9: The wet platform (uses 3, 4)
// Contracts are in hall.h. Check with: tests 9
#include "hall.h"
#include "todo.h"

namespace hall {

Vec3 reflect(Vec3 d, Vec3 n) {
  TODO("reflect");
}

float fresnel(float cosine, float f0) {
  TODO("fresnel");
}

Bounce bounce(Vec3 p, Vec3 d, Vec3 n, const Scene& scene) {
  TODO("bounce");
}

}  // namespace hall
