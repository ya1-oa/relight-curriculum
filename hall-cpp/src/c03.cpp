// Case 3: The eye
// Contracts are in hall.h. Check with: tests 3
#include "hall.h"
#include "todo.h"

namespace hall {

Vec3 operator+(Vec3 a, Vec3 b) {
  TODO("operator+");
}

Vec3 operator-(Vec3 a, Vec3 b) {
  TODO("operator-");
}

Vec3 operator*(Vec3 a, float k) {
  TODO("operator*");
}

float dot(Vec3 a, Vec3 b) {
  TODO("dot");
}

Vec3 cross(Vec3 a, Vec3 b) {
  TODO("cross");
}

float length(Vec3 v) {
  TODO("length");
}

Vec3 unit(Vec3 v) {
  TODO("unit");
}

Axes axes(float yaw, float pitch) {
  TODO("axes");
}

Vec3 rayDir(float x, float y, float yaw, float pitch, float zoom) {
  TODO("rayDir");
}

}  // namespace hall
