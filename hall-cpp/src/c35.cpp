// Case 35: Sound you made
// Contracts are in hall.h. Check with: tests 35
#include "hall.h"
#include "todo.h"

namespace hall {

float adsr(float t, float a, float d, float s, float r, float held) {
  TODO("adsr");
}

float toLevel(float dB) {
  TODO("toLevel");
}

float speedFor(float semitones) {
  TODO("speedFor");
}

std::vector<float> normalise(std::vector<float> samples, float dB) {
  TODO("normalise");
}

std::vector<float> seamless(const std::vector<float>& samples, std::size_t n) {
  TODO("seamless");
}

std::vector<std::uint8_t> wavBytes(const std::vector<float>& samples, std::uint32_t rate) {
  TODO("wavBytes");
}

}  // namespace hall
