#include "test.h"
using namespace hall;
TEST(13, "walking diagonally isn't faster") { Keys f, d; f.forward = d.forward = d.right = true; return near_(walk(f, 0, 4, .02f), {0, 0, .08f}) && near_(len_(walk(d, 1, 4, .02f)), .08f) && near_(len_(walk(Keys{}, 1, 4, .02f)), 0); }
TEST(13, "a long pause can't throw you through a wall") { Keys f; f.forward = true; return near_(walk(f, PI / 2, 1, 9), {.1f, 0, 0}); }
static Scene corner = [](Vec3 p) { return std::min(5 - p.x, 5 - p.z); };
TEST(13, "you slide along walls and never enter them") { Vec3 p{0, 0, 0}; for (int i = 0; i < 400; i++) { p = slide(p, {.06f, 0, .02f}, .5f, corner); if (corner(p) < .499f) return false; } return near_(p.x, 4.5f, .01f) && near_(p.z, 4.5f, .01f); }
TEST(13, "looking picks what's nearest the middle, within reach") { std::vector<Vec3> t{{1, 0, 3}, {.1f, 0, 3}, {0, 0, 30}}; return lookingAt({0, 0, 0}, {0, 0, 1}, t, 5) == 1 && lookingAt({0, 0, 0}, {0, 0, -1}, t, 5) == -1; }

TEST(14, "plain letters, with rows joined by newlines") { return toAnsi("abcdef", nullptr, 3, 2) == "abc\ndef"; }
TEST(14, "only ASCII leaves the building") { return toAnsi(std::string("a\xe2\x07z"), nullptr, 4, 1) == "a  z"; }
TEST(14, "a colour code only when it changes") { std::vector<Vec3> c{{1, .5f, 0}, {1, .5f, 0}, {9, 9, 9}, {0, 0, 1}}; return toAnsi("ab c", &c, 4, 1) == "\x1b[38;2;255;128;0mab \x1b[38;2;0;0;255mc\x1b[0m"; }
TEST(14, "a blank screen sends no codes") { std::vector<Vec3> c(4); return toAnsi("    ", &c, 2, 2) == "  \n  "; }

TEST(15, "pictures stand upright and read left to right on every wall") { Vec3 a{0, 0, 2}, b{6, 4, 6}; return near_(faceUV({6, 3, 5}, {1, 0, 0}, a, b), {.75f, .25f}) && near_(faceUV({0, 3, 5}, {-1, 0, 0}, a, b), {.25f, .25f}) && near_(faceUV({1.5f, 1, 2}, {0, 0, -1}, a, b), {.25f, .75f}) && near_(faceUV({1.5f, 1, 6}, {0, 0, 1}, a, b), {.75f, .75f}); }
TEST(15, "wrap stays under 1, below zero too") { return near_(wrap(-.4f, 1), .6f) && near_(wrap(.75f, 2), .5f) && wrap(1, 1) == 0 && wrap(-1e-9f, 1) < 1; }
TEST(15, "sampling blends between texels and holds at the border") { Texture t; t.w = 2; t.h = 1; t.d = {0, 0, 0, 255, 200, 200, 200, 255}; return near_(sample(t, .625f, .5f).x, 150 / 255.f) && near_(sample(t, 0, 0).x, 0) && near_(sample(t, 1, 1).x, 200 / 255.f); }
TEST(15, "tiles have grout, and odd rows shift") { return tiles(.05f, .5f, 1, 1, .1f) == 0 && tiles(.5f, .5f, 1, 1, .1f) == 1 && tiles(.55f, 1.5f, 1, 1, .1f) == 0 && tiles(.05f, 1.5f, 1, 1, .1f) == 1 && tiles(.5f, -.5f, 1, 1, .1f) == 0; }

static Vec3 norm_(Vec3 v) { float l = len_(v); return {v.x / l, v.y / l, v.z / l}; }
static Mask half{2, 2, {255, 0, 255, 0}};
TEST(16, "a card turns flat to face you") { Upright u = billboard({0, 0, 6}, {0, 9, 0}); return near_(u.normal, {0, 0, -1}) && near_(u.right, {1, 0, 0}); }
TEST(16, "rays stop at the solid half and pass the empty one") { Sprite s; s.feet = {0, 0, 6}; s.w = 2; s.h = 2; s.mask = &half; auto a = hitSprite({0, 1, 0}, norm_({-.5f, 0, 6}), s), b = hitSprite({0, 1, 0}, norm_({.5f, 0, 6}), s); s.flip = true; auto c = hitSprite({0, 1, 0}, norm_({.5f, 0, 6}), s); return a && near_(a->u, .25f) && !b && c && near_(c->u, .75f); }
TEST(16, "nothing is hit behind you") { Sprite s; s.feet = {0, 0, -6}; s.w = 2; s.h = 2; s.mask = &half; return !hitSprite({0, 1, 0}, {0, 0, 1}, s); }
TEST(16, "frames loop, even before zero") { return frameAt(.8f, 8, 4) == 2 && frameAt(-.1f, 8, 4) == 3; }
TEST(16, "a sign is as wide as its word, and unknown letters are blank") { Glyphs g{"AB", 2, 1, {{1, 0}, {0, 1}}}; Texture t = signText("B?A", g); return t.w == 6 && t.h == 1 && t.d.size() == 24 && t.d[0] == 0 && t.d[4] == 255 && t.d[8] == 0 && t.d[16] == 255 && t.d[3] == 255; }

TEST(17, "fog closes with distance, and INF is all fog") { return near_(fog(5, .2f), .6321f) && fog(0, 1) == 0 && fog(INF, .1f) == 1; }
TEST(17, "mixing colours") { return near_(mixColor({.8f, 0, 1}, {.1f, 1, 1}, .5f), {.45f, .5f, 1}); }
TEST(17, "haze matches adding up 1/r² by hand") { Vec3 o{0, 0, 0}, L{1, 0, 3}; for (float D : {2.f, 8.f}) { double s = 0; for (int i = 0; i < 20000; i++) { double z = D * (i + .5) / 20000; s += D / 20000 / (1 + (z - 3) * (z - 3)); } if (std::fabs(haze(o, {0, 0, 1}, D, L) - s) > 1e-3) return false; } return haze(o, {0, 0, 1}, 5, {1, 0, -3}) > 0 && std::isfinite(haze(o, {0, 0, 1}, 5, {0, 0, 3})); }
TEST(17, "only what's over the limit glows") { auto b = bright({{.5f, 1, 2}}, .8f); return near_(b[0], {0, .2f, 1.2f}); }
TEST(17, "blur averages what's on the screen and nothing else") { std::vector<Vec3> a(9, {1, 2, 3}); for (Vec3 v : blur(a, 3, 3, 1)) if (!near_(v, {1, 2, 3})) return false; std::vector<Vec3> c(9); c[0] = {18, 0, 0}; auto o = blur(c, 3, 3, 1); return near_(o[0].x, 4.5f) && near_(o[4].x, 2) && o[8].x == 0; }

TEST(18, "a ray meets the near face, with its normal") { auto h = hitBox({0, 0, 0}, {0, 0, 1}, {-1, -1, 4}, {1, 1, 7}); return h && near_(h->t, 4) && near_(h->n, {0, 0, -1}); }
TEST(18, "from inside, behind or beside there's no hit") { return !hitBox({0, 0, 5}, {0, 0, 1}, {-1, -1, 4}, {1, 1, 7}) && !hitBox({0, 0, 9}, {0, 0, 1}, {-1, -1, 4}, {1, 1, 7}) && !hitBox({5, 0, 0}, {0, 0, 1}, {-1, -1, 4}, {1, 1, 7}); }
TEST(18, "zeros in the direction give no NaN: sliding along a face is fine") { auto h = hitBox({1, 0, 0}, {0, 0, 1}, {-1, -1, 4}, {1, 1, 7}); return !h || (std::isfinite(h->t) && near_(h->t, 4)); }
TEST(18, "the nearest box wins, whatever the order") { std::vector<Box> b{{{-1, -1, 8}, {1, 1, 9}}, {{-1, -1, 4}, {1, 1, 5}}, {{-1, -1, 6}, {1, 1, 7}}}; auto h = hitWorld({0, 0, 0}, {0, 0, 1}, b); return h && h->i == 1 && near_(h->t, 4) && !hitWorld({0, 0, 0}, {0, 1, 0}, b); }
TEST(18, "a map becomes joined walls and placed things") { Level l = readMap({"##.###.#", "#..K...#"}, 2, 3); return l.boxes.size() == 5 && l.things.size() == 1 && l.things[0].kind == 'K' && near_(l.things[0].x, 7) && near_(l.things[0].z, 1) && near_(l.boxes[0].hi, {4, 3, 4}) && near_(l.boxes[0].lo, {0, 0, 2}); }
TEST(18, "long boxes go into every chunk they cross") { auto b = bucket({{{0, 0, -3}, {1, 1, 9}}, {{0, 0, 8}, {1, 1, 9}}}, 8); return b.size() == 3 && b[-1].size() == 1 && b[0].size() == 1 && b[1].size() == 2; }
TEST(18, "ease starts and stops gently") { return ease(-1) == 0 && ease(2) == 1 && near_(ease(.5f), .5f) && ease(.1f) < .05f; }

TEST(19, "pressed means now and not before") { return pressed(0b1011u, 0b0110u) == 0b1001u; }
TEST(19, "ids are never used twice") { World w; int a = add(w, {}), b = add(w, {}); removeThing(w, b); int c = add(w, {}); return a != b && c != b && c != a && find(w, a) && !find(w, b) && find(w, c)->id == c; }
TEST(19, "pointers from find survive later adds") { World w; int a = add(w, {}); Actor* p = find(w, a); for (int i = 0; i < 500; i++) add(w, {}); p->kind = 'K'; return find(w, a) == p && find(w, a)->kind == 'K'; }
static int ran;
TEST(19, "things born in a tick wait, and things removed don't run") { ran = 0; World w; Actor a; a.update = [](Actor&, World& world, float) { ran++; Actor n; n.update = [](Actor&, World&, float) { ran += 100; }; add(world, n); removeThing(world, 2); }; Actor b; b.update = [](Actor&, World&, float) { ran += 1000; }; add(w, a); add(w, b); tick(w, .1f); return ran == 1 && w.things.size() == 2; }
TEST(19, "an actor may remove itself and still finish its sentence") { World w; Actor a; std::string words = "the last train has gone and so have I"; a.update = [words](Actor& me, World& world, float) { removeThing(world, me.id); ran = (int)words.size(); }; int id = add(w, a); ran = 0; tick(w, .1f); return ran == (int)words.size() && !find(w, id) && w.things.empty(); }
TEST(19, "dialogue moves on, or politely doesn't") { Script s{{"hello", {"Mind the gap.", {{"Why?", "gap"}, {"Goodbye", "end"}}}}}; return nextLine(s, "hello", 1) == std::optional<std::string>("end") && !nextLine(s, "hello", 2) && !nextLine(s, "nowhere", 0); }
TEST(19, "saving and loading gives the same world, and it runs") { World w; Actor a; a.kind = 'K'; a.pos = {1.25f, -2, .1f}; int id = add(w, a); add(w, {}); ran = 0; World v = thaw(freeze(w), {{'K', [](Actor&, World&, float) { ran++; }}}); tick(v, .1f); Actor* k = find(v, id); return v.things.size() == 2 && v.next == w.next && k && k->kind == 'K' && k->pos.x == 1.25f && k->pos.z == .1f && ran == 1; }

TEST(20, "average, worst and the 95th percentile") { std::vector<float> t{10, 50, 10, 10}; Stats s = frameStats(t); std::vector<float> u; for (int i = 100; i > 0; i--) u.push_back((float)i); return near_(s.average, 20) && s.worst == 50 && s.p95 == 50 && frameStats(u).p95 == 95 && t[1] == 50; }
TEST(20, "remember calls only when the key changes") { int calls = 0; auto f = remember([&](int x) { calls++; return x * x; }); int a = f("k", 3), b = f("k", 9), c = f("j", 4), d = f("", 5); return a == 9 && b == 9 && c == 16 && d == 25 && calls == 3; }
TEST(20, "shares cover everything once") { std::vector<int> n(10); for (int f = 5; f < 9; f++) for (int i : share(10, f, 4)) n.at(i)++; for (int v : n) if (v != 1) return false; return true; }
TEST(20, "columns fall fast and rise slowly") { return chooseColumns(80, 64, 16) == 40 && chooseColumns(160, 32, 16) == 112 && chooseColumns(100, 2, 16) == 108 && chooseColumns(156, 2, 16) == 160 && chooseColumns(100, 12, 16) == 100; }

TEST(21, "a ghost is as deep as the thing is high") { return near_(mirrorPoint({3, 4, 2}, {9, 1, 9}, {0, 1, 0}), {3, -2, 2}); }
TEST(21, "the touch point makes equal angles") { auto t = touchPoint({6, 1, 0}, {0, 2, 0}, {0, 0, 0}, {0, 1, 0}); return t && near_(*t, {4, 0, 0}) && !touchPoint({6, -1, 0}, {0, 2, 0}, {0, 0, 0}, {0, 1, 0}); }
TEST(21, "light takes about 3.34 ns a metre") { return near_(lightTime({{0, 0, 0}, {3, 4, 0}, {3, 4, 5}}), 33.356f, .01f) && lightTime({{1, 1, 1}}) == 0; }
TEST(21, "light loses a share at every mirror, and stops") { int n = 0; Look hall = [&](Vec3, Vec3 d) { n++; return std::optional<Seen>(Seen{{0, 0, 0}, {0, 0, d.z > 0 ? -1.f : 1.f}, {1, 1, 1}, .5f}); }; Vec3 a = follow({0, 0, -1}, {0, 0, 1}, hall, 2); int m = n; n = 0; follow({0, 0, -1}, {0, 0, 1}, hall, 500); return near_(a.x, .875f) && m == 3 && n < 12; }
TEST(21, "rough reflections never go below the surface") { for (float a = 0; a < 1; a += .13f) for (float b = 0; b < 1; b += .13f) { Vec3 v = roughen({.99f, .141f, 0}, {0, 1, 0}, .8f, a, b); if (v.y < -1e-4f || !near_(len_(v), 1)) return false; } return near_(roughen({.6f, .8f, 0}, {0, 1, 0}, 0, .3f, .7f), {.6f, .8f, 0}); }
