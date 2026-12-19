// Case 13: Walking the platform (uses 3, 4)
// Contracts are in hall.h. Check with: tests 13
#include "hall.h"
#include "todo.h"

namespace hall {

Vec3 walk(const Keys& keys, float yaw, float speed, float dt) {
  TODO("walk");
}

Vec3 slide(Vec3 pos, Vec3 step, float radius, const Scene& scene) {
  TODO("slide");
}

int lookingAt(Vec3 pos, Vec3 dir, const std::vector<Vec3>& things, float reach) {
  TODO("lookingAt");
}

}  // namespace hall
