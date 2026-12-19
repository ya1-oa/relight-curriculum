// Windows Terminal cases. A tiny terminal lives here, so your output is judged by what it would show.
#include "test.h"
#include <atomic>
#include <mutex>
#include <set>
#include <thread>
using namespace hall;

struct Tiny {   // understands cursor moves, 24-bit colour and printable letters. Anything else is an error.
  int C, R, x = 0, y = 0; bool wrapNext = false, ok = true; Cell pen{}; std::vector<Cell> s;
  Tiny(int c, int r) : C(c), R(r), s((std::size_t)c * r) {}
  void feed(const std::string& o) {
    for (std::size_t i = 0; i < o.size(); i++) {
      unsigned char c = (unsigned char)o[i];
      if (c == 27) {
        if (++i >= o.size() || o[i] != '[') { ok = false; return; }
        std::vector<int> p(1); std::size_t j = i + 1;
        for (; j < o.size() && (std::isdigit((unsigned char)o[j]) || o[j] == ';'); j++) if (o[j] == ';') p.push_back(0); else p.back() = p.back() * 10 + (o[j] - '0');
        if (j >= o.size()) { ok = false; return; }
        auto n = [&](std::size_t k) { return k < p.size() && p[k] ? p[k] : 1; };
        if (o[j] == 'H') { y = n(0) - 1; x = n(1) - 1; } else if (o[j] == 'C') x += n(0); else if (o[j] == 'D') x -= n(0); else if (o[j] == 'A') y -= n(0); else if (o[j] == 'B') y += n(0);
        else if (o[j] == 'm') { if (p.size() == 5 && p[0] == 38 && p[1] == 2) { pen.r = (std::uint8_t)p[2]; pen.g = (std::uint8_t)p[3]; pen.b = (std::uint8_t)p[4]; } else if (!(p.size() == 1 && p[0] == 0)) ok = false; } else ok = false;
        wrapNext = false; if (x < 0 || y < 0 || x >= C || y >= R) { ok = false; return; } i = j;
      } else if (c == '\r') { x = 0; wrapNext = false; }
      else if (c == '\n') { if (++y >= R) { ok = false; return; } x = 0; wrapNext = false; }
      else if (c < 32 || c > 126) { ok = false; return; }
      else { if (wrapNext) { x = 0; if (++y >= R) { ok = false; return; } wrapNext = false; } pen.c = (char)c; s[(std::size_t)y * C + x] = pen; if (x == C - 1) wrapNext = true; else x++; }
    }
  }
};
static bool same(const std::vector<Cell>& a, const std::vector<Cell>& b) { if (a.size() != b.size()) return false; for (std::size_t i = 0; i < a.size(); i++) if (a[i].c != b[i].c || (a[i].c != ' ' && (a[i].r != b[i].r || a[i].g != b[i].g || a[i].b != b[i].b))) return false; return true; }
static std::vector<Cell> noise(int n, unsigned k, int change, std::vector<Cell> from = {}) { if (from.empty()) from.resize(n); for (auto& c : from) { k = k * 1664525u + 1013904223u; if ((int)(k >> 16) % 100 < change) { c.c = (char)(32 + (k >> 8) % 95); c.r = (std::uint8_t)((k >> 20) % 3 * 100); c.g = 200; c.b = 0; } } return from; }

TEST(36, "enter: alternate screen, then hide the cursor") { std::string s = enterScreen(); auto a = s.find("\x1b[?1049h"), c = s.find("\x1b[?25l"); return a != std::string::npos && c != std::string::npos; }
TEST(36, "leave: reset colour and cursor, and the main screen comes last") { std::string s = leaveScreen(); auto m = s.find("\x1b[0m"), c = s.find("\x1b[?25h"), a = s.find("\x1b[?1049l"); return m != std::string::npos && c != std::string::npos && a != std::string::npos && a > m && a > c; }

TEST(37, "the first frame paints the whole screen, without scrolling it") { auto f = noise(240, 7, 100); Tiny t(20, 12); t.s = noise(240, 99, 100); t.feed(paintDiff(f, {}, 20, 12)); return t.ok && same(t.s, f); }
TEST(37, "later frames send only what changed, and the screen still matches") { Tiny t(31, 9); std::vector<Cell> was; for (unsigned k = 1; k < 60; k++) { auto f = noise(279, k * 77, k % 3 ? 8 : 60, was); std::string o = paintDiff(f, was, 31, 9); t.feed(o); if (!t.ok || !same(t.s, f)) return false; was = f; } return true; }
TEST(37, "no change sends nothing, and one letter sends very little") { auto a = noise(1600, 5, 100), b = a; std::string none = paintDiff(a, a, 80, 20); b[777].c = b[777].c == '#' ? '@' : '#'; b[777].r = 9; return none.empty() && paintDiff(b, a, 80, 20).size() < 40; }
TEST(37, "a colour isn't repeated for every letter") { std::vector<Cell> f(800, Cell{'#', 255, 180, 0}); return paintDiff(f, {}, 80, 10).size() < 1200; }
TEST(37, "spaces have no colour, and a new size repaints everything") { Cell a{' ', 1, 2, 3}, b{' ', 9, 9, 9}; auto f = noise(60, 3, 100); Tiny t(10, 6); t.feed(paintDiff(f, noise(48, 3, 100), 10, 6)); return a == b && !(Cell{'a', 1, 2, 3} == Cell{'a', 1, 2, 4}) && t.ok && same(t.s, f); }
TEST(37, "synced wraps a frame, and nothing stays nothing") { return synced("abc") == "\x1b[?2026habc\x1b[?2026l" && synced("").empty(); }

TEST(38, "holding a key is one press, however often Windows repeats it") { Held k; int hits = 0; for (int i = 0; i < 5; i++) { newFrame(k); keyEvent(k, 'W', true); hits += k.hit['W']; } return hits == 1 && k.down['W']; }
TEST(38, "a tap inside one frame still counts") { Held k; newFrame(k); keyEvent(k, 'E', true); keyEvent(k, 'E', false); bool a = k.hit['E'] && !k.down['E']; newFrame(k); return a && !k.hit['E']; }
TEST(38, "two keys at once, and alt-tab lets go of everything") { Held k; newFrame(k); keyEvent(k, 'W', true); keyEvent(k, 'D', true); bool both = k.down['W'] && k.down['D']; lostFocus(k); keyEvent(k, 9999, true); keyEvent(k, -1, true); return both && k.down.none(); }

TEST(39, "the same world at any frame rate") { for (double f : {1 / 30., 1 / 60., 1 / 144., 1 / 37.}) { Clock c; int n = 0; for (double t = 0; t < 10 - 1e-9; t += f) n += stepsDue(c, f, 1 / 120., 100); if (std::abs(n - 1200) > 4) return false; } return true; }
TEST(39, "a long pause is dropped, not owed") { Clock c; int a = stepsDue(c, 5, .01, 8), b = stepsDue(c, .01, .01, 8); return a == 8 && b <= 2; }
TEST(39, "what's left over is a share of a step") { Clock c; int n = stepsDue(c, .025, .01, 8); return n == 2 && std::fabs(between(c, .01) - .5) < 1e-6; }
TEST(39, "sleep short, never long") { return std::fabs(napFor(.016, .002) - .014) < 1e-9 && napFor(.001, .002) == 0 && napFor(-1, .002) == 0; }

TEST(40, "rows are shared out evenly, with none lost") { for (int r : {1, 7, 46, 100}) for (int w : {1, 2, 3, 8, 64}) { auto s = splitRows(r, w); int at = 0, lo = 1 << 30, hi = 0; for (auto& p : s) { if (p.first != at || p.second <= p.first) return false; at = p.second; lo = std::min(lo, p.second - p.first); hi = std::max(hi, p.second - p.first); } if (at != r || hi - lo > 1 || (int)s.size() > w) return false; } return splitRows(0, 4).empty(); }
TEST(40, "every row is drawn exactly once, and all work is finished on return") { std::vector<std::atomic<int>> n(97); for (auto& v : n) v = 0; std::set<std::thread::id> who; std::mutex m; parallelRows(97, 4, [&](int a, int b) { { std::lock_guard<std::mutex> l(m); who.insert(std::this_thread::get_id()); } for (int i = a; i < b; i++) { std::this_thread::sleep_for(std::chrono::microseconds(50)); n[i]++; } }); for (auto& v : n) if (v != 1) return false; return who.size() > 1; }
TEST(40, "an error in a worker reaches you") { bool caught = false; try { parallelRows(8, 4, [](int a, int) { if (a == 4) throw std::runtime_error("row"); }); } catch (const std::runtime_error&) { caught = true; } return caught; }

TEST(41, "voices add up, pan and end") { auto p = std::make_shared<std::vector<float>>(std::vector<float>{.5f, .25f, .125f}); std::vector<Playing> v{{p, 0, {1, .5f}}, {p, 2, {1, 1}}}; std::vector<float> o(4); mixInto(o, v); bool a = near_(o[0], .625f) && near_(o[1], .375f) && near_(o[2], .25f) && v.size() == 1 && v[0].at == 2; std::vector<float> q(8); mixInto(q, v); return a && near_(q[0], .125f) && q[2] == 0 && v.empty(); }
TEST(41, "samples are held at the limits, never wrapped round") { auto s = toPcm16({0, 1, -1, 3, -3, .5f}); return s.size() == 6 && s[1] == 32767 && s[2] == -32767 && s[3] == 32767 && s[4] <= -32767 && std::abs(s[5] - 16384) <= 1; }

TEST(42, "reads the terminal's answer about mode 2026") { return hasSync("\x1b[?2026;2$y") && hasSync("xx\x1b[?2026;1$y") && !hasSync("\x1b[?2026;0$y") && !hasSync("\x1b[?2026;4$y") && !hasSync("") && !hasSync("\x1b[?2026;") && !hasSync("\x1b[?25;2$y"); }
TEST(42, "a huge window is brought under the budget, with its shape kept") { Grid g = fitWindow({400, 100}, 10000), s = fitWindow({80, 24}, 10000); return g.cols * g.rows <= 10000 && g.cols * g.rows > 9000 && std::abs(g.cols - 4 * g.rows) <= 4 && s.cols == 80 && s.rows == 24; }
