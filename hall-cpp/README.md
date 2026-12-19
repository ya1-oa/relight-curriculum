# The Hall engine, in C++

You write every function in `hall.h`. The tests tell you when each case is solved. No libraries: only the C++ standard library and, on Windows, the console itself.

## Start on Windows
1. Install **Visual Studio Build Tools** with "Desktop development with C++", or unzip **w64devkit** and put its `bin` folder on your PATH.
2. Open Windows Terminal. With Visual Studio, pick its "x64 Native Tools" profile.
3. In this folder, run `.\build 1`. It builds the tests and runs case 1. It says *to write: cellToScreen*.
4. Open `src\c01.cpp`. Delete the `TODO` line. Write the function. Run `.\build 1` again.
5. Run `.\build` to make everything, then `.\hall`. Escape leaves.

## Start on Linux, macOS, WSL or a phone
`./build.sh 1` and then `./build.sh && ./hall.out`. On Android, Termux with `pkg install clang` works the same way. On any phone, the field book can copy one case as a single file for an online compiler such as Compiler Explorer (godbolt.org).

## With CMake
`cmake -S . -B build` then `cmake --build build --config Release`. Add `-DSANITIZE=ON` to catch memory mistakes.

## What's here
| | |
|---|---|
| `hall.h` | The contracts: every type and every function |
| `src/c01.cpp` to `c52.cpp` | Yours. Each starts as a `TODO` |
| `src/main.cpp` | Yours: `frame()`, which draws the game |
| `tests/` | What "solved" means. Read them after you solve a case, not before |
| `host/` | A borrowed console. Slow on purpose. You replace it in cases 36 to 42, build a game on top in 43 to 52, then delete it |

## Measure
`hall --bench 100` draws 100 frames with no window and prints milliseconds. `hall --shot` prints one frame as text. Write the numbers down before and after each change.

## The order
1. Cases 1 to 9 and 11. Build the lamp in `main.cpp`.
2. Cases 36 to 39. Your own console, so the lamp stops flickering and the keys let go.
3. Case 40. Every core draws.
4. Cases 13 to 20. A platform you can walk.
5. Cases 43 to 51. The game: frame buffer, colour modes, WASD camera, maps, grid walls, ways to light, floors and sprites, walking, words on top.
6. Case 52 puts it together. Cases 22 to 35 as you need them.
7. Cases 41 and 42. Sound, and a build you can send to someone.

## When it goes wrong
- **It won't link:** you changed a name or a parameter. It must match `hall.h` exactly, and sit inside `namespace hall`.
- **CRASH:** build with the sanitizers (`./build.sh 19`, or CMake with `-DSANITIZE=ON`). They name the line.
- **The screen is left strange after a crash:** run `cls`, or close the tab. Case 36 is about this.
- **Red squiggles but it compiles:** tell your editor to use C++17 and this folder as an include path.

## The rule
Paper first. Never paste what you can't explain line by line. Credit what you learn from in `CREDITS.md`.
