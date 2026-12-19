@echo off
rem  build          makes tests.exe and hall.exe with whichever compiler it finds
rem  build 3        builds the tests and runs case 3
setlocal
cd /d "%~dp0"
if not exist out mkdir out
where cl >nul 2>nul && goto msvc
where g++ >nul 2>nul && goto gcc
echo No compiler found. Open "x64 Native Tools Command Prompt for VS", or put w64devkit's bin folder on your PATH.
exit /b 1
:msvc
cl /nologo /std:c++17 /O2 /EHsc /utf-8 /W4 /wd4100 /permissive- /MP /I. /Foout\ /Fe:tests.exe tests\*.cpp src\c*.cpp || exit /b 1
if not "%~1"=="" goto run
cl /nologo /std:c++17 /O2 /EHsc /utf-8 /W4 /wd4100 /permissive- /MP /I. /Foout\ /Fe:hall.exe src\*.cpp host\*.cpp || exit /b 1
goto run
:gcc
g++ -std=c++17 -O2 -Wall -Wextra -Wno-unused-parameter -I. -static -o tests.exe tests/main.cpp tests/t01_12.cpp tests/t13_21.cpp tests/t22_35.cpp tests/t36_42.cpp tests/t43_52.cpp src/c*.cpp || exit /b 1
if not "%~1"=="" goto run
g++ -std=c++17 -O2 -Wall -Wextra -Wno-unused-parameter -I. -static -o hall.exe src/*.cpp host/host_win.cpp || exit /b 1
:run
if not "%~1"=="" tests.exe %1
