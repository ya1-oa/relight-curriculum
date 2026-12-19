// Case 21: The mirror platform (uses 3, 9)
// Contracts are in hall.h. Check with: tests 21
#include "hall.h"
#include "todo.h"

namespace hall {

Vec3 mirrorPoint(Vec3 p, Vec3 q, Vec3 n) {
  TODO("mirrorPoint");
}

std::optional<Vec3> touchPoint(Vec3 lamp, Vec3 eye, Vec3 q, Vec3 n) {
  TODO("touchPoint");
}

float lightTime(const std::vector<Vec3>& points) {
  TODO("lightTime");
}

Vec3 follow(Vec3 o, Vec3 d, const Look& look, int bounces) {
  TODO("follow");
}

Vec3 roughen(Vec3 r, Vec3 n, float amount, float r1, float r2) {
  TODO("roughen");
}

}  // namespace hall
