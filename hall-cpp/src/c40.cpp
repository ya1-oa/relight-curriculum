// Case 40: Two cores and up
// Contracts are in hall.h. Check with: tests 40
#include "hall.h"
#include "todo.h"

namespace hall {

std::vector<std::pair<int, int>> splitRows(int rows, int workers) {
  TODO("splitRows");
}

void parallelRows(int rows, int workers, const std::function<void(int first, int last)>& work) {
  TODO("parallelRows");
}

}  // namespace hall
