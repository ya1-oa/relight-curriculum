// Case 32: Posters
// Contracts are in hall.h. Check with: tests 32
#include "hall.h"
#include "todo.h"

namespace hall {

std::vector<Vec2> columns(float width, float margin, float gap, int n) {
  TODO("columns");
}

std::vector<float> typeScale(float base, float ratio, int n) {
  TODO("typeScale");
}

float fitSize(const std::string& text, float most, float start, const Measure& measure) {
  TODO("fitSize");
}

std::vector<std::string> wrapText(const std::string& text, std::size_t most) {
  TODO("wrapText");
}

Box hang(float wallX, int side, float z, float y, float h, float aspect) {
  TODO("hang");
}

float readableTo(float titleHeight, float zoom, int rows) {
  TODO("readableTo");
}

}  // namespace hall
