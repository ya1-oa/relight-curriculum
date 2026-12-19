// Case 22: The cardboard crowd (uses 3)
// Contracts are in hall.h. Check with: tests 22
#include "hall.h"
#include "todo.h"

namespace hall {

Basis cardBasis(Vec3 pos, const Cam& cam, CardMode mode) {
  TODO("cardBasis");
}

bool facesLeft(Vec3 travel, Vec3 right) {
  TODO("facesLeft");
}

float walkPhase(float distance, float stride) {
  TODO("walkPhase");
}

float footSkate(float travelPerCycle, float reach) {
  TODO("footSkate");
}

std::vector<double> sumTable(const std::vector<float>& a, int w, int h) {
  TODO("sumTable");
}

float boxMean(const std::vector<double>& table, int w, int x0, int y0, int x1, int y1) {
  TODO("boxMean");
}

}  // namespace hall
