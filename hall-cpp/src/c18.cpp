// Case 18: Worlds as data
// Contracts are in hall.h. Check with: tests 18
#include "hall.h"
#include "todo.h"

namespace hall {

std::optional<Hit> hitBox(Vec3 o, Vec3 d, Vec3 lo, Vec3 hi) {
  TODO("hitBox");
}

std::optional<Hit> hitWorld(Vec3 o, Vec3 d, const std::vector<Box>& boxes) {
  TODO("hitWorld");
}

Level readMap(const std::vector<std::string>& rows, float size, float height) {
  TODO("readMap");
}

std::unordered_map<int, std::vector<int>> bucket(const std::vector<Box>& boxes, float size) {
  TODO("bucket");
}

float ease(float x) {
  TODO("ease");
}

}  // namespace hall
