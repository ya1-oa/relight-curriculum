#include "test.h"
using namespace hall;
static Scene oneBall = [](Vec3 p) { return len_({p.x, p.y, p.z - 5}) - 1; };
static Scene flatFloor = [](Vec3 p) { return p.y; };

TEST(1, "the middle of the screen is 0, 0") { Vec2 a = cellToScreen(0, 0, 2, 2, 1, 1), b = cellToScreen(1, 1, 2, 2, 1, 1); return near_(a.x, -b.x) && near_(a.y, -b.y) && a.x < 0 && a.y > 0; }
TEST(1, "up is positive, and y runs from just under 1") { return near_(cellToScreen(0, 0, 10, 20, 3, 5).y, .95f) && near_(cellToScreen(0, 19, 10, 20, 3, 5).y, -.95f); }
TEST(1, "a circle stays a circle: one cell across and one down keep the cell's shape") { Vec2 a = cellToScreen(3, 4, 64, 36, 3, 5), b = cellToScreen(4, 5, 64, 36, 3, 5); return near_((b.x - a.x) / (a.y - b.y), .6f, 1e-3f); }

TEST(2, "a solid cell gives six ones") { for (float v : glyphShape(std::vector<float>(24, 1.f), 4, 6)) if (!near_(v, 1)) return false; return true; }
TEST(2, "each zone reads only its own pixels") { std::vector<float> k(54); for (int y = 3; y < 6; y++) for (int x = 3; x < 6; x++) k[y * 6 + x] = 1; Shape s = glyphShape(k, 6, 9); for (int i = 0; i < 6; i++) if (!near_(s[i], i == 3 ? 1.f : 0.f)) return false; return true; }
TEST(2, "normalising is per zone, and an empty zone stays 0") { auto o = normaliseShapes({{.2f, 0, .5f, 1, 1, 1}, {.4f, 0, .25f, 1, .5f, 1}}); return near_(o[0][0], .5f) && near_(o[1][0], 1) && o[0][1] == 0 && near_(o[1][2], .5f) && near_(o[1][4], .5f); }
TEST(2, "the nearest shape wins, and the first on a tie") { std::vector<Shape> s{{0, 0, 0, 0, 0, 0}, {1, 1, 1, 1, 1, 1}, {1, 1, 1, 1, 1, 1}}; return pickGlyph(s, {.9f, 1, 1, 1, 1, .8f}) == 1 && pickGlyph(s, {.1f, 0, 0, 0, 0, 0}) == 0; }

TEST(3, "operators work by parts") { Vec3 a{1, 2, 3}, b{4, 5, 6}; return near_(a + b, {5, 7, 9}) && near_(b - a, {3, 3, 3}) && near_(a * 2, {2, 4, 6}); }
TEST(3, "dot and cross") { Vec3 a{1, 2, 3}, b{-2, .5f, 4}, c = cross(a, b); return near_(dot(a, b), 11) && near_(dot_(c, a), 0) && near_(dot_(c, b), 0) && near_(cross({0, 1, 0}, {0, 0, 1}), {1, 0, 0}); }
TEST(3, "unit has length 1, and zero stays zero") { Vec3 z = unit({0, 0, 0}); return near_(length({3, 4, 0}), 5) && near_(unit({0, 3, 4}), {0, .6f, .8f}) && z.x == 0 && z.y == 0 && z.z == 0; }
TEST(3, "axes are square to each other, and yaw turns right") { for (float y = -3; y < 3; y += .7f) for (float p = -1.4f; p < 1.4f; p += .4f) { Axes a = axes(y, p); if (!near_(len_(a.up), 1) || !near_(dot_(a.up, a.forward), 0) || !near_(dot_(a.right, a.forward), 0) || !near_(dot_(a.right, a.up), 0)) return false; } return near_(axes(PI / 2, 0).forward, {1, 0, 0}) && near_(axes(0, 0).right, {1, 0, 0}) && axes(0, .5f).forward.y > 0; }
TEST(3, "rays are unit length, and zoom narrows them") { Vec3 a = rayDir(1, 0, 0, 0, 1), b = rayDir(1, 0, 0, 0, 4); return near_(len_(a), 1) && near_(a.x, .7071f) && b.x < a.x && b.x > 0; }

TEST(4, "distances to each solid") { return near_(ball({3, 0, 0}, {0, 0, 0}, 1), 2) && near_(box({3, 4, 0}, {0, 0, 0}, {0, 0, 0}), 5) && near_(box({0, 0, 0}, {0, 0, 0}, {1, 2, 3}), -1) && near_(ring({2, 0, 0}, {0, 0, 0}, 2, .5f), -.5f) && near_(ring({0, 0, 0}, {0, 0, 0}, 2, .5f), 1.5f); }
TEST(4, "a ray finds the near side of the ball") { return near_(march({0, 0, 0}, {0, 0, 1}, oneBall), 4, 5e-3f); }
TEST(4, "a miss is INF, and it doesn't take for ever") { int n = 0; float t = march({0, 0, 0}, {0, 1, 0}, [&](Vec3 p) { n++; return oneBall(p); }); return t == INF && n < 2000; }
TEST(4, "slope points straight out") { return near_(slope({0, 0, 4}, oneBall), {0, 0, -1}, .02f) && near_(slope({.7071f, 0, 5.7071f}, oneBall), {.7071f, 0, .7071f}, .02f); }

TEST(5, "the store has one entry per cell, and misses are INF") { Cam c; auto s = surfaces(21, 15, 3, 5, c, oneBall, [](Vec3, Vec3) { return Vec3{.2f, .4f, .6f}; }); std::size_t mid = 7 * 21 + 10; return s.depth.size() == 315 && s.point.size() == 315 && s.normal.size() == 315 && s.color.size() == 315 && s.depth[0] == INF && near_(s.depth[mid], 4, .01f) && near_(s.color[mid], {.2f, .4f, .6f}); }
TEST(5, "points lie on the surface") { Cam c; c.zoom = 2; auto s = surfaces(30, 20, 3, 5, c, oneBall, [](Vec3, Vec3) { return Vec3{1, 1, 1}; }); int hits = 0; for (std::size_t i = 0; i < s.depth.size(); i++) if (s.depth[i] != INF) { hits++; if (std::fabs(oneBall(s.point[i])) > .01f || !near_(len_(s.normal[i]), 1)) return false; } return hits > 20; }

TEST(6, "facing, fade and shine") { return near_(facing({0, 1, 0}, {0, 1, 0}), 1) && facing({0, 1, 0}, {0, -1, 0}) == 0 && near_(fade(4, 2), .2f) && near_(shine({0, 1, 0}, {0, 1, 0}, {0, 1, 0}, 32), 1) && shine({0, 1, 0}, {0, -1, 0}, {0, 1, 0}, 2) == 0; }
static Surface twoCells() { Surface s; s.cols = 2; s.rows = 1; s.depth = {1, INF}; s.point.resize(2); s.normal = {{0, 1, 0}, {}}; s.color = {{.5f, .5f, .5f}, {1, 1, 1}}; return s; }
TEST(6, "one cell by hand: ambient, diffuse and shine") { Lamp l; l.pos = {0, 2, 0}; l.reach = 2; auto o = relight(twoCells(), l, {0, 3, 0}, .1f); return near_(o[0].x, .5f * (.1f + .5f) + .25f); }
TEST(6, "misses stay black, and lamp colour tints") { Lamp l; l.pos = {0, 2, 0}; l.color = {1, 0, 0}; auto o = relight(twoCells(), l, {0, 3, 0}, 0); return o.size() == 2 && near_(o[1], {0, 0, 0}) && o[0].x > 0 && o[0].y == 0; }

static Scene ballOverFloor = [](Vec3 p) { return std::min(p.y, len_({p.x, p.y - 1, p.z}) - .5f); };
TEST(7, "under the ball is dark, and away from it is lit") { return shadow({0, 0, 0}, {0, 1, 0}, {0, 3, 0}, ballOverFloor) == 0 && shadow({3, 0, 0}, {0, 1, 0}, {3, 3, 0}, ballOverFloor) == 1; }
TEST(7, "nothing beyond the lamp casts a shadow") { return shadow({0, 0, 0}, {0, 1, 0}, {0, .3f, 0}, ballOverFloor) == 1; }
TEST(7, "the edge of a soft shadow rises smoothly") { float last = -1; for (float x = .6f; x < 2.5f; x += .1f) { float v = softShadow({x, 0, 0}, {0, 1, 0}, {0, 3, 0}, ballOverFloor, 8); if (v < last - .03f || v < 0 || v > 1) return false; last = v; } return last > .9f && softShadow({.1f, 0, 0}, {0, 1, 0}, {0, 3, 0}, ballOverFloor, 8) == 0; }

TEST(8, "project agrees with rayDir") { Cam c; c.pos = {1, 2, 3}; c.yaw = .4f; c.pitch = -.2f; c.zoom = 1.5f; Vec3 d = rayDir(.3f, -.2f, c.yaw, c.pitch, c.zoom); auto q = project({1 + d.x * 5, 2 + d.y * 5, 3 + d.z * 5}, c); return q && near_(q->x, .3f) && near_(q->y, -.2f); }
TEST(8, "behind the eye gives nothing") { return !project({0, 0, -1}, Cam{}) && !project({0, 0, .01f}, Cam{}); }
TEST(8, "edge is twice the area, and signed") { return near_(edge(0, 0, 4, 0, 0, 3), 12) && near_(edge(0, 0, 0, 3, 4, 0), -12); }
TEST(8, "weights add to 1, and depth is right half way") { bool ok = true; int n = 0; fillTriangle({-1, -1, 2}, {1, -1, 6}, {0, 1, 4}, 21, 21, 1, 1, [&](int c, int r, float z, float a, float b, float d) { n++; if (!near_(a + b + d, 1) || !near_(1 / z, a / 2 + b / 6 + d / 4)) ok = false; if (c < 0 || r < 0 || c > 20 || r > 20) ok = false; }); return ok && n > 150; }
static bool onceEach(const std::vector<Vec3>& rim, Vec3 m, int n) { std::vector<int> hit((std::size_t)n * n); auto put = [&](int c, int r, float, float, float, float) { hit[(std::size_t)r * n + c]++; }; std::size_t k = rim.size(); for (std::size_t i = 0; i < k; i++) { Vec3 a = rim[i], b = rim[(i + 1) % k]; if (i % 2) fillTriangle(m, a, b, n, n, 1, 1, put); else fillTriangle(b, a, m, n, n, 1, 1, put); } for (int v : hit) if (v != 1) return false; return true; }
TEST(8, "neighbours never both claim a cell, or both skip it") { for (int turn = 0; turn < 12; turn++) { std::vector<Vec3> p; for (int i = 0; i < 6; i++) p.push_back({1.9f * std::cos(turn * .13f + i * PI / 3), 1.9f * std::sin(turn * .13f + i * PI / 3), 1}); if (!onceEach(p, {.013f, .021f, 1}, 24)) return false; } return true; }
TEST(8, "even when an edge or a corner lands exactly on a cell's centre") { std::vector<Vec3> q{{-2, -2, 1}, {2, -2, 1}, {2, 2, 1}, {-2, 2, 1}}; return onceEach(q, {0, 0, 1}, 16) && onceEach(q, {.0625f, .0625f, 1}, 16) && onceEach(q, {.1875f, -.4375f, 1}, 16); }

TEST(9, "reflect mirrors, and keeps length") { Vec3 r = reflect({.8f, -.6f, 0}, {0, 1, 0}); return near_(r, {.8f, .6f, 0}) && near_(len_(r), 1); }
TEST(9, "fresnel runs from f0 to 1") { return near_(fresnel(1, .04f), .04f) && near_(fresnel(0, .04f), 1) && near_(fresnel(.5f, .04f), .07f); }
TEST(9, "a bounce leaves its own floor") { float h = .70710678f; Bounce b = bounce({0, 0, 0}, {h, -h, 0}, {0, 1, 0}, flatFloor); Bounce c = bounce({0, 0, 3}, {0, -1, 0}, {0, 0, 1}, [](Vec3 p) { return 10 - p.y; }); return near_(b.dir, {h, h, 0}) && b.t == INF && (c.t == INF || c.t > 9); }

TEST(10, "every direction is unit length and above the surface") { for (float a = .02f; a < 1; a += .07f) for (float b = 0; b < 1; b += .09f) { Vec3 v = hemisphere({.6f, .8f, 0}, a, b); if (!near_(len_(v), 1) || dot_(v, {.6f, .8f, 0}) < -1e-3f) return false; } return true; }
TEST(10, "the spread is cosine-weighted: the average cosine is 2/3") { double s = 0; int n = 0; for (int i = 0; i < 100; i++) for (int j = 0; j < 100; j++, n++) s += dot_(hemisphere({0, 1, 0}, (i + .5f) / 100, (j + .5f) / 100), {0, 1, 0}); return std::fabs(s / n - 2. / 3) < .01; }
TEST(10, "blend keeps a running average") { return near_(blend(6, 10, 4), 7) && near_(blend(99, 3, 1), 3); }

TEST(11, "sub-cells are the middles of small boxes, row by row") { auto s = subCells(2); return s.size() == 4 && near_(s[1], {.75f, .25f}) && near_(s[2], {.25f, .75f}); }
TEST(11, "tone map and gamma") { return near_(toneMap(4), .8f) && toneMap(0) == 0 && near_(encode(.5f), .7297f) && near_(encode(1), 1); }
TEST(11, "colour splits into ink and hue, and black is safe") { Ink a = splitColor({.2f, .4f, .1f}), b = splitColor({0, 0, 0}); return near_(a.ink, .4f) && near_(a.color, {.5f, 1, .25f}) && b.ink == 0 && b.color.x == 0; }

TEST(12, "loudness halves each time distance doubles") { return loudness(1, 2) == 1 && near_(loudness(4, 2), .5f) && near_(loudness(8, 2), .25f); }
TEST(12, "bearing is positive to the right") { return near_(bearing({0, 0, 0}, 0, {1, 5, 1}), PI / 4) && near_(bearing({0, 0, 0}, PI / 2, {1, 0, 0}), 0) && bearing({0, 0, 0}, 0, {-1, 0, 1}) < 0; }
TEST(12, "pan keeps the power the same everywhere") { for (float a = -PI / 2; a <= PI / 2; a += .1f) { Ears e = pan(a); if (!near_(e.left * e.left + e.right * e.right, 1)) return false; } return near_(pan(-PI / 2).left, 1) && near_(pan(0).left, .7071f); }
TEST(12, "an echo travels by way of the wall") { Echo e = echo({1, 0, 0}, {3, 0, 0}, 4); return near_(e.distance, 4) && near_(e.delay, 4 / 343.f, 1e-5f); }
