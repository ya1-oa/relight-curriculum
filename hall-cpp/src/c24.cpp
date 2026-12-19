// Case 24: A body made of triangles (uses 3)
// Contracts are in hall.h. Check with: tests 24
#include "hall.h"
#include "todo.h"

namespace hall {

Mesh readObj(const std::string& text) {
  TODO("readObj");
}

std::vector<Vec3> vertexNormals(const Mesh& m) {
  TODO("vertexNormals");
}

bool isClosed(const std::vector<std::uint32_t>& idx) {
  TODO("isClosed");
}

Mesh tube(const std::vector<Ring>& rings, int sides) {
  TODO("tube");
}

}  // namespace hall
