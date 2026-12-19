// A very small test runner. Read it: it's forty lines, and you could write your own.
#pragma once
#include "hall.h"
#include <algorithm>
#include <chrono>
#include <cctype>
#include <cstdio>
#include <stdexcept>

#include "src/todo.h"
struct Test { int c; const char* name; bool (*run)(); };
std::vector<Test>& tests();
struct Add { Add(int c, const char* name, bool (*run)()) { tests().push_back({c, name, run}); } };
#define JOIN2(a, b) a##b
#define JOIN(a, b) JOIN2(a, b)
#define TEST(c, name) static bool JOIN(t_, __LINE__)(); static Add JOIN(a_, __LINE__)(c, name, JOIN(t_, __LINE__)); static bool JOIN(t_, __LINE__)()

inline bool near_(float a, float b, float e = 1e-3f) { return std::fabs(a - b) <= e; }
inline bool near_(hall::Vec3 a, hall::Vec3 b, float e = 1e-3f) { return near_(a.x, b.x, e) && near_(a.y, b.y, e) && near_(a.z, b.z, e); }
inline bool near_(hall::Vec2 a, hall::Vec2 b, float e = 1e-3f) { return near_(a.x, b.x, e) && near_(a.y, b.y, e); }
inline float len_(hall::Vec3 v) { return std::sqrt(v.x * v.x + v.y * v.y + v.z * v.z); }
inline float dot_(hall::Vec3 a, hall::Vec3 b) { return a.x * b.x + a.y * b.y + a.z * b.z; }
