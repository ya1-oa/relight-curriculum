// tests          runs everything
// tests 3        runs case 3
// tests 1-9      runs cases 1 to 9
#include "test.h"
#include <csignal>
#include <cstdlib>
#include <cstring>
std::vector<Test>& tests() { static std::vector<Test> t; return t; }
static const char* running = "";
static void crashed(int) { std::printf("\n  CRASH in: %s\n  Build with the sanitizers (README) and it will name the line.\n", running); std::fflush(stdout); std::_Exit(2); }

int main(int argc, char** argv) {
  int lo = 1, hi = 52;
  if (argc > 1) { lo = hi = std::atoi(argv[1]); if (const char* d = std::strchr(argv[1], '-')) hi = std::atoi(d + 1); }
  std::signal(SIGSEGV, crashed); std::signal(SIGFPE, crashed); std::signal(SIGABRT, crashed);
  int solved = 0, open = 0, wrong = 0;
  for (int c = lo; c <= hi; c++) {
    int pass = 0, all = 0, todo = 0; std::string report;
    for (auto& t : tests()) if (t.c == c) {
      all++; running = t.name;
      try { if (t.run()) pass++; else report += std::string("    not yet  ") + t.name + "\n"; }
      catch (const Todo& e) { todo++; if (report.empty() || todo == 1) report += std::string("    to write  ") + e.what() + "\n"; }
      catch (const std::exception& e) { report += std::string("    threw  ") + t.name + ": " + e.what() + "\n"; }
    }
    if (!all) continue;
    if (pass == all) solved++; else if (todo == all) open++; else wrong++;
    if (todo == all && lo != hi) continue;   // untouched: stay quiet
    std::printf("case %-2d  %d of %d%s\n%s", c, pass, all, pass == all ? "  solved" : "", report.c_str());
  }
  std::printf("\n%d solved, %d in progress, %d not started\n", solved, wrong, open);
  return wrong ? 1 : 0;
}
