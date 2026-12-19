// Case 26: Skin (uses 3, 25)
// Contracts are in hall.h. Check with: tests 26
#include "hall.h"
#include "todo.h"

namespace hall {

Mat4 inverseRigid(const Mat4& m) {
  TODO("inverseRigid");
}

std::vector<Mat4> palette(const std::vector<Mat4>& bind, const std::vector<Mat4>& current) {
  TODO("palette");
}

Vec3 skinPoint(Vec3 p, const std::vector<Mat4>& pal, const Weights& w) {
  TODO("skinPoint");
}

Vec3 skinNormal(Vec3 n, const std::vector<Mat4>& pal, const Weights& w) {
  TODO("skinNormal");
}

Weights tidyWeights(Weights pairs, std::size_t most) {
  TODO("tidyWeights");
}

}  // namespace hall
