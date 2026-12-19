// Case 19: Things that live here
// Contracts are in hall.h. Check with: tests 19
#include "hall.h"
#include "todo.h"

namespace hall {

std::uint32_t pressed(std::uint32_t now, std::uint32_t before) {
  TODO("pressed");
}

int add(World& w, Actor a) {
  TODO("add");
}

Actor* find(World& w, int id) {
  TODO("find");
}

void removeThing(World& w, int id) {
  TODO("removeThing");
}

void tick(World& w, float dt) {
  TODO("tick");
}

std::optional<std::string> nextLine(const Script& s, const std::string& at, std::size_t choice) {
  TODO("nextLine");
}

std::string freeze(const World& w) {
  TODO("freeze");
}

World thaw(const std::string& text, const Kinds& kinds) {
  TODO("thaw");
}

}  // namespace hall
