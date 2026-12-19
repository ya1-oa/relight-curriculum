#pragma once
#include <stdexcept>
struct Todo : std::logic_error { using std::logic_error::logic_error; };
#define TODO(name) throw Todo(name)   // delete this line from a function when you write it
