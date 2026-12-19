// Case 45: The camera you drive (uses 3, 13, 38)
// Contracts are in hall.h. Check with: tests 45
#include "hall.h"
#include "todo.h"

namespace hall {

Pad padFrom(const Held& k) {
  TODO("padFrom");
}

void drive(Cam& cam, const Pad& p, float dt, const Drive& d) {
  TODO("drive");
}

float zoomFor(float fovDegrees) {
  TODO("zoomFor");
}

float headBob(float travelled, float stride, float amount) {
  TODO("headBob");
}

}  // namespace hall
