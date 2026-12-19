// Case 25: Bones (uses 3)
// Contracts are in hall.h. Check with: tests 25
#include "hall.h"
#include "todo.h"

namespace hall {

Mat4 mul4(const Mat4& a, const Mat4& b) {
  TODO("mul4");
}

Quat quatMul(Quat a, Quat b) {
  TODO("quatMul");
}

Vec3 quatRotate(Quat q, Vec3 v) {
  TODO("quatRotate");
}

Mat4 quatToMat(Quat q, Vec3 t) {
  TODO("quatToMat");
}

Quat slerp(Quat a, Quat b, float t) {
  TODO("slerp");
}

std::vector<Mat4> globalPoses(const std::vector<int>& parents, const std::vector<Pose>& pose) {
  TODO("globalPoses");
}

}  // namespace hall
