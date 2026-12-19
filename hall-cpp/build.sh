#!/bin/sh
# ./build.sh        makes ./tests.out and ./hall.out
# ./build.sh 3      builds the tests with the sanitizers on and runs case 3
cd "$(dirname "$0")" || exit 1
CXX=${CXX:-c++}
W="-std=c++17 -Wall -Wextra -Wno-unused-parameter -I. -pthread"
if [ -n "$1" ]; then
  $CXX $W -O1 -g -fsanitize=address,undefined tests/*.cpp src/c*.cpp -o tests.out || exit 1
  exec ./tests.out "$1"
fi
$CXX $W -O2 tests/*.cpp src/c*.cpp -o tests.out && $CXX $W -O2 src/*.cpp host/host_posix.cpp -o hall.out && echo "Made ./tests.out and ./hall.out"
