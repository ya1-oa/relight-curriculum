// Case 49: Floors, ceilings and sprites (uses 1, 3, 8)
// Contracts are in hall.h. Check with: tests 49
#include "hall.h"
#include "todo.h"

namespace hall {

Vec2 floorPoint(float sx, float sy, const Cam& c) {
  TODO("floorPoint");
}

std::optional<SpriteSpan> spriteSpan(Vec3 feet, float w, float h, const Cam& c, int cols, int rows, float cellW, float cellH) {
  TODO("spriteSpan");
}

std::vector<int> farToNear(const std::vector<Vec3>& spots, Vec3 eye) {
  TODO("farToNear");
}

}  // namespace hall
