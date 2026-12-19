// Case 28: A face
// Contracts are in hall.h. Check with: tests 28
#include "hall.h"
#include "todo.h"

namespace hall {

std::vector<Vec3> morph(std::vector<Vec3> base, const std::vector<Morph>& shapes, const std::vector<float>& weights) {
  TODO("morph");
}

Gaze gaze(Vec3 eye, Vec3 target, float maxYaw, float maxPitch) {
  TODO("gaze");
}

float wrapLight(float c, float w) {
  TODO("wrapLight");
}

float blinkAt(float t, float start) {
  TODO("blinkAt");
}

}  // namespace hall
