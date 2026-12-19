// hall.h - the contracts. Every function here is yours to write, in src/.
// Cases 1 to 35 match the Relight field book, where each idea is explained.
// Cases 36 to 52 are for Windows Terminal: first the machine, then a whole game.
// World: x right, y up, z forward. Angles in radians. Sizes in metres.
#pragma once
#include <array>
#include <bitset>
#include <cmath>
#include <cstddef>
#include <cstdint>
#include <functional>
#include <map>
#include <memory>
#include <optional>
#include <string>
#include <unordered_map>
#include <utility>
#include <vector>

namespace hall {

constexpr float INF = INFINITY;
constexpr float PI = 3.14159265358979f;

struct Vec2 { float x = 0, y = 0; };
struct Vec3 { float x = 0, y = 0, z = 0; };
struct Cam { Vec3 pos; float yaw = 0, pitch = 0, zoom = 1; };

// ==== 1 The egg-shaped lamp
Vec2 cellToScreen(int col, int row, int cols, int rows, float cellW, float cellH);

// ==== 2 Letters have shapes
using Shape = std::array<float, 6>;   // zones: 2 across, 3 down, row by row
Shape glyphShape(const std::vector<float>& ink, int w, int h);
std::vector<Shape> normaliseShapes(const std::vector<Shape>& shapes);
int pickGlyph(const std::vector<Shape>& shapes, const Shape& want);

// ==== 3 The eye
Vec3 operator+(Vec3 a, Vec3 b);
Vec3 operator-(Vec3 a, Vec3 b);
Vec3 operator*(Vec3 a, float k);
float dot(Vec3 a, Vec3 b);
Vec3 cross(Vec3 a, Vec3 b);
float length(Vec3 v);
Vec3 unit(Vec3 v);   // a zero arrow comes back as zero, never as NaN
struct Axes { Vec3 right, up, forward; };
Axes axes(float yaw, float pitch);
Vec3 rayDir(float x, float y, float yaw, float pitch, float zoom);

// ==== 4 First solid
using Scene = std::function<float(Vec3)>;
float ball(Vec3 p, Vec3 c, float r);
float box(Vec3 p, Vec3 c, Vec3 half);
float ring(Vec3 p, Vec3 c, float R, float r);
float march(Vec3 o, Vec3 d, const Scene& scene);   // INF for a miss. Give up beyond 60
Vec3 slope(Vec3 p, const Scene& scene);

// ==== 5 The memory of a surface (uses 1, 3, 4)
struct Surface { int cols = 0, rows = 0; std::vector<float> depth; std::vector<Vec3> point, normal, color; };
using Paint = std::function<Vec3(Vec3 point, Vec3 normal)>;
Surface surfaces(int cols, int rows, float cellW, float cellH, const Cam& cam, const Scene& scene, const Paint& paint);

// ==== 6 Relight (uses 3)
struct Lamp { Vec3 pos, color{1, 1, 1}; float power = 1, reach = 1; };
float facing(Vec3 n, Vec3 toLamp);
float fade(float dist, float reach);
float shine(Vec3 n, Vec3 toLamp, Vec3 toEye, float power);
std::vector<Vec3> relight(const Surface& buf, const Lamp& lamp, Vec3 eye, float ambient);

// ==== 7 What the lamp can't reach (uses 3)
float shadow(Vec3 p, Vec3 n, Vec3 lamp, const Scene& scene);   // 1 lit, 0 blocked
float softShadow(Vec3 p, Vec3 n, Vec3 lamp, const Scene& scene, float hardness);

// ==== 8 Triangles (uses 1, 3)
std::optional<Vec3> project(Vec3 p, const Cam& cam);   // screen x, screen y, depth. Nothing under 0.05
float edge(float ax, float ay, float bx, float by, float px, float py);
using Put = std::function<void(int col, int row, float depth, float wa, float wb, float wc)>;
void fillTriangle(Vec3 a, Vec3 b, Vec3 c, int cols, int rows, float cellW, float cellH, const Put& put);

// ==== 9 The wet platform (uses 3, 4)
Vec3 reflect(Vec3 d, Vec3 n);
float fresnel(float cosine, float f0);
struct Bounce { Vec3 dir; float t = INF; };
Bounce bounce(Vec3 p, Vec3 d, Vec3 n, const Scene& scene);

// ==== 10 Light that bounces (uses 3)
Vec3 hemisphere(Vec3 n, float r1, float r2);   // cosine-weighted
float blend(float old, float sample, int count);   // count includes this sample

// ==== 11 Higher resolution, still letters
std::vector<Vec2> subCells(int n);
float toneMap(float v);
float encode(float v);   // gamma 2.2
struct Ink { float ink = 0; Vec3 color; };
Ink splitColor(Vec3 rgb);

// ==== 12 The sound of the room
struct Ears { float left = 0, right = 0; };
struct Echo { float distance = 0, delay = 0; };   // metres, seconds at 343 m/s
float loudness(float d, float nearest);
float bearing(Vec3 ear, float yaw, Vec3 source);
Ears pan(float angle);
Echo echo(Vec3 ear, Vec3 source, float wallX);

// ==== 13 Walking the platform (uses 3, 4)
struct Keys { bool forward = false, back = false, left = false, right = false; };
Vec3 walk(const Keys& keys, float yaw, float speed, float dt);   // dt capped at 0.1
Vec3 slide(Vec3 pos, Vec3 step, float radius, const Scene& scene);
int lookingAt(Vec3 pos, Vec3 dir, const std::vector<Vec3>& things, float reach);   // -1 for none

// ==== 14 Home, twice
// colors may be null. Letters outside codes 32 to 126 become spaces. A colour code only when it changes.
std::string toAnsi(const std::string& chars, const std::vector<Vec3>* colors, int cols, int rows);

// ==== 15 Pictures on the walls
struct Texture { int w = 0, h = 0; std::vector<std::uint8_t> d; };   // r, g, b, a per texel
Vec2 faceUV(Vec3 p, Vec3 n, Vec3 lo, Vec3 hi);
float wrap(float u, float copies);
Vec3 sample(const Texture& tex, float u, float v);
int tiles(float x, float y, float w, float h, float gap);

// ==== 16 People and signs
struct Mask { int w = 0, h = 0; std::vector<std::uint8_t> a; };   // 128 and up is solid
struct Sprite { Vec3 feet; float w = 1, h = 1; const Mask* mask = nullptr; bool flip = false; };
struct Upright { Vec3 right, normal; };
struct SpriteHit { float t = 0, u = 0, v = 0; };
struct Glyphs { std::string chars; int w = 0, h = 0; std::vector<std::vector<float>> ink; };
Upright billboard(Vec3 pos, Vec3 eye);
std::optional<SpriteHit> hitSprite(Vec3 o, Vec3 d, const Sprite& s);
int frameAt(float t, float perSecond, int count);
Texture signText(const std::string& word, const Glyphs& glyphs);

// ==== 17 Fog, haze and glow
float fog(float distance, float k);
Vec3 mixColor(Vec3 a, Vec3 b, float t);
float haze(Vec3 o, Vec3 d, float distance, Vec3 lamp);
std::vector<Vec3> bright(const std::vector<Vec3>& list, float threshold);
std::vector<Vec3> blur(const std::vector<Vec3>& list, int cols, int rows, int radius);

// ==== 18 Worlds as data
struct Box { Vec3 lo, hi; };
struct Hit { float t = INF; Vec3 n; int i = -1; };
struct Thing { char kind = '?'; float x = 0, z = 0; };
struct Level { std::vector<Box> boxes; std::vector<Thing> things; };
std::optional<Hit> hitBox(Vec3 o, Vec3 d, Vec3 lo, Vec3 hi);   // starting inside is a miss
std::optional<Hit> hitWorld(Vec3 o, Vec3 d, const std::vector<Box>& boxes);
Level readMap(const std::vector<std::string>& rows, float size, float height);
std::unordered_map<int, std::vector<int>> bucket(const std::vector<Box>& boxes, float size);
float ease(float x);

// ==== 19 Things that live here
struct World;
struct Actor { int id = 0; char kind = '?'; Vec3 pos; std::function<void(Actor&, World&, float)> update; };
struct World { std::vector<std::unique_ptr<Actor>> things; int next = 1; };
struct Line { std::string text; std::vector<std::pair<std::string, std::string>> choices; };   // answer, next stop
using Script = std::map<std::string, Line>;
using Kinds = std::map<char, std::function<void(Actor&, World&, float)>>;
std::uint32_t pressed(std::uint32_t now, std::uint32_t before);   // one bit per key
int add(World& w, Actor a);
Actor* find(World& w, int id);
void removeThing(World& w, int id);
void tick(World& w, float dt);   // actors may add or remove anything, themselves included
std::optional<std::string> nextLine(const Script& s, const std::string& at, std::size_t choice);
std::string freeze(const World& w);
World thaw(const std::string& text, const Kinds& kinds);

// ==== 20 Fast enough, and home
struct Stats { float average = 0, worst = 0, p95 = 0; };
Stats frameStats(const std::vector<float>& times);
std::function<int(const std::string&, int)> remember(std::function<int(int)> make);
std::vector<int> share(int total, int frame, int parts);
int chooseColumns(int cols, float ms, float budget);

// ==== 21 The mirror platform (uses 3, 9)
struct Seen { Vec3 p, n, color; float mirror = 0; };
using Look = std::function<std::optional<Seen>(Vec3 o, Vec3 d)>;
Vec3 mirrorPoint(Vec3 p, Vec3 q, Vec3 n);
std::optional<Vec3> touchPoint(Vec3 lamp, Vec3 eye, Vec3 q, Vec3 n);
float lightTime(const std::vector<Vec3>& points);   // nanoseconds
Vec3 follow(Vec3 o, Vec3 d, const Look& look, int bounces);
Vec3 roughen(Vec3 r, Vec3 n, float amount, float r1, float r2);

// ==== 22 The cardboard crowd (uses 3)
struct Basis { Vec3 right, up, normal; };
enum class CardMode { Eye, Screen, Full };
Basis cardBasis(Vec3 pos, const Cam& cam, CardMode mode);
bool facesLeft(Vec3 travel, Vec3 right);
float walkPhase(float distance, float stride);
float footSkate(float travelPerCycle, float reach);
std::vector<double> sumTable(const std::vector<float>& a, int w, int h);
float boxMean(const std::vector<double>& table, int w, int x0, int y0, int x1, int y1);

// ==== 23 Cards with depth (uses 3)
std::vector<float> edgeDistance(const std::vector<std::uint8_t>& mask, int w, int h);
float puff(float d, float round);
Vec3 cardNormal(const std::vector<float>& heights, int w, int h, int x, int y);
Vec3 toWorld(Vec3 n, const Basis& b);
int viewIndex(Vec3 facing, Vec3 toEye, int count);

// ==== 24 A body made of triangles (uses 3)
struct Mesh { std::vector<Vec3> pos; std::vector<std::uint32_t> idx; };
struct Ring { float y = 0, r = 1; };
Mesh readObj(const std::string& text);
std::vector<Vec3> vertexNormals(const Mesh& m);
bool isClosed(const std::vector<std::uint32_t>& idx);
Mesh tube(const std::vector<Ring>& rings, int sides);

// ==== 25 Bones (uses 3)
struct Quat { float x = 0, y = 0, z = 0, w = 1; };
struct Pose { Quat q; Vec3 t; };
using Mat4 = std::array<float, 16>;   // row by row, used with column vectors
Mat4 mul4(const Mat4& a, const Mat4& b);
Quat quatMul(Quat a, Quat b);   // b turns first
Vec3 quatRotate(Quat q, Vec3 v);
Mat4 quatToMat(Quat q, Vec3 t);
Quat slerp(Quat a, Quat b, float t);
std::vector<Mat4> globalPoses(const std::vector<int>& parents, const std::vector<Pose>& pose);

// ==== 26 Skin (uses 3, 25)
using Weights = std::vector<std::pair<int, float>>;   // joint, weight
Mat4 inverseRigid(const Mat4& m);
std::vector<Mat4> palette(const std::vector<Mat4>& bind, const std::vector<Mat4>& current);
Vec3 skinPoint(Vec3 p, const std::vector<Mat4>& pal, const Weights& w);
Vec3 skinNormal(Vec3 n, const std::vector<Mat4>& pal, const Weights& w);
Weights tidyWeights(Weights pairs, std::size_t most);

// ==== 27 The walk (uses 3, 25)
struct Key { float t = 0, v = 0; };
struct Leg { Vec3 knee, foot; };
float sampleTrack(const std::vector<Key>& keys, float t, float length);   // loops
std::vector<Pose> blendPoses(const std::vector<Pose>& a, const std::vector<Pose>& b, float w);
Leg twoBone(Vec3 hip, Vec3 target, Vec3 pole, float a, float b);
float damp(float x, float target, float rate, float dt);

// ==== 28 A face
struct Morph { std::vector<int> i; std::vector<Vec3> d; };
struct Gaze { float yaw = 0, pitch = 0; };
std::vector<Vec3> morph(std::vector<Vec3> base, const std::vector<Morph>& shapes, const std::vector<float>& weights);
Gaze gaze(Vec3 eye, Vec3 target, float maxYaw, float maxPitch);
float wrapLight(float c, float w);
float blinkAt(float t, float start);

// ==== 29 A crowd on a phone (uses 3)
struct Person { float distance = 0; int lod = 0; };
float lettersTall(float height, float distance, float zoom, int rows);
int pickLod(float size, int now, const std::vector<float>& limits, float slack);
bool inView(Vec3 centre, float radius, const Cam& cam, float aspect);
std::vector<int> fitBudget(const std::vector<Person>& people, const std::vector<float>& costs, float limit);

// ==== 30 Shadow people (uses 3)
std::vector<std::uint8_t> edges(const std::vector<int>& ids, const std::vector<float>& depth, int w, int h, float share);
char edgeLetter(int bits);   // 1 left, 2 right, 4 above, 8 below
float luminance(Vec3 rgb);
float contrast(float a, float b);
float rimLight(Vec3 n, Vec3 toEye, Vec3 toLamp, float power);

// ==== 31 Press E
enum class Mode { Walk, Focus, Talk, Cut };
enum class Event { UseBoard, UsePerson, Back, Move, CutStart, CutEnd };
struct Board { Vec3 c, n; float w = 1, h = 1; };
struct Stand { Vec3 pos; float yaw = 0; };
int spotAt(const std::vector<Vec2>& spots, float u, float v, float width, float height, float most);
Mode nextMode(Mode mode, Event event);
float shortTurn(float from, float to);
Stand stepUp(const Board& board, float zoom, float aspect);
int holdTarget(int found, int old, float lostFor, float keep);   // -1 for none

// ==== 32 Posters
using Measure = std::function<float(const std::string& text, float size)>;
std::vector<Vec2> columns(float width, float margin, float gap, int n);   // left, right
std::vector<float> typeScale(float base, float ratio, int n);
float fitSize(const std::string& text, float most, float start, const Measure& measure);
std::vector<std::string> wrapText(const std::string& text, std::size_t most);   // one unit per letter
Box hang(float wallX, int side, float z, float y, float h, float aspect);
float readableTo(float titleHeight, float zoom, int rows);

// ==== 33 WILTED
struct Shot { int i = 0; float local = 0, part = 0; };
float part(float t, float start, float length);
float stagger(int i, float t, float start, float each, float gap);
float held(float t, float fps, int hold);
Shot shotAt(const std::vector<float>& shots, float t);
std::function<float()> seeded(std::uint32_t n);

// ==== 34 Resolution as a style
struct Grid { int cols = 0, rows = 0; };
Grid gridFor(float width, float height, float letter);
float posterise(float v, int n);
float bayer(int x, int y);
float dither(float v, int n, int x, int y);
Vec3 snapColor(Vec3 rgb, const std::vector<Vec3>& palette);

// ==== 35 Sound you made
float adsr(float t, float a, float d, float s, float r, float held);
float toLevel(float dB);
float speedFor(float semitones);
std::vector<float> normalise(std::vector<float> samples, float dB);
std::vector<float> seamless(const std::vector<float>& samples, std::size_t n);
std::vector<std::uint8_t> wavBytes(const std::vector<float>& samples, std::uint32_t rate);

// ==== 36 A console you own
std::string enterScreen();   // alternate screen, cursor hidden, home
std::string leaveScreen();   // colours reset, cursor shown, main screen back

// ==== 37 One write
struct Cell { char c = ' '; std::uint8_t r = 0, g = 0, b = 0; };
bool operator==(const Cell& a, const Cell& b);   // two spaces are equal whatever their colour
std::string paintDiff(const std::vector<Cell>& now, const std::vector<Cell>& before, int cols, int rows);
std::string synced(const std::string& frame);   // wrapped in mode 2026. Nothing stays nothing

// ==== 38 Keys that let go
struct Held { std::bitset<256> down, hit; };
void newFrame(Held& k);
void keyEvent(Held& k, int code, bool isDown);   // Windows repeats "down" while you hold
void lostFocus(Held& k);

// ==== 39 Time
struct Clock { double left = 0; };
int stepsDue(Clock& c, double frame, double step, int most);
double between(const Clock& c, double step);   // 0 to 1, for drawing between two steps
double napFor(double untilDue, double slack);   // how long it's safe to sleep

// ==== 40 Two cores and up
std::vector<std::pair<int, int>> splitRows(int rows, int workers);   // first, one past last
void parallelRows(int rows, int workers, const std::function<void(int first, int last)>& work);

// ==== 41 Sound that never stalls
struct Playing { std::shared_ptr<const std::vector<float>> pcm; std::size_t at = 0; Ears gain{1, 1}; };
void mixInto(std::vector<float>& stereo, std::vector<Playing>& voices);   // left, right, left, right
std::vector<std::int16_t> toPcm16(const std::vector<float>& samples);

// ==== 42 Ship it
bool hasSync(const std::string& reply);   // the terminal's answer to ESC[?2026$p
Grid fitWindow(Grid window, int mostCells);   // same shape, no more cells than that

// ==== 43 The frame buffer (uses 37)
struct Buffer { int cols = 0, rows = 0; std::vector<char> ch; std::vector<Vec3> fg; std::vector<float> depth; };
Buffer makeBuffer(int cols, int rows);   // spaces, black, depth INF
void clearBuffer(Buffer& b, char c, Vec3 color);   // depth goes back to INF too
bool plot(Buffer& b, int x, int y, float z, char c, Vec3 color);   // only inside and strictly nearer. true if written
void blit(Buffer& dst, const Buffer& src, int x, int y);   // src's top left at x, y. Clipped. Spaces are see-through. Depth untouched
std::vector<Cell> toCells(const Buffer& b);   // colour 0..1 becomes 0..255, rounded, held in range

// ==== 44 Colour on a terminal (uses 30)
enum class ColorMode { Mono, Gray, Ansi16, Xterm256, TrueColor };
// Windows Terminal's default 16 colours ("Campbell"). Players can change them, which is the weakness of this mode.
constexpr std::uint8_t CAMPBELL[16][3] = {{12, 12, 12}, {197, 15, 31}, {19, 161, 14}, {193, 156, 0}, {0, 55, 218}, {136, 23, 152}, {58, 150, 221}, {204, 204, 204},
                                          {118, 118, 118}, {231, 72, 86}, {22, 198, 12}, {249, 241, 165}, {59, 120, 255}, {180, 0, 158}, {97, 214, 214}, {242, 242, 242}};
char rampChar(float v, const std::string& ramp);   // v held in 0..1, then the nearest of the ramp's letters
int nearest16(Vec3 rgb);   // index into CAMPBELL, by squared distance in 0..255. First wins a tie
int xterm256(Vec3 rgb);    // 16..231 colour cube or 232..255 greys, whichever is nearer
std::string sgr(ColorMode mode, Vec3 rgb);   // the code that sets this letter colour in this mode

// ==== 45 The camera you drive (uses 3, 13, 38)
struct Pad { bool forward = false, back = false, left = false, right = false, turnLeft = false, turnRight = false, lookUp = false, lookDown = false, run = false; };
struct Drive { float speed = 3, runBoost = 2, turnRate = 2.5f, lookRate = 1.5f, maxPitch = 1.4f; };
Pad padFrom(const Held& k);   // W S A D move, Q E and left right arrows turn, up down arrows look, Shift (16) runs
void drive(Cam& cam, const Pad& p, float dt, const Drive& d);   // dt capped at 0.1
float zoomFor(float fovDegrees);   // the zoom that shows this vertical field of view
float headBob(float travelled, float stride, float amount);   // 0 at each footfall, amount half way

// ==== 46 Maps (uses 18)
struct Tile { char glyph = '.'; bool solid = false; float height = 0; Vec3 color{1, 1, 1}; float light = 0; };
struct Map { int w = 0, h = 0; std::vector<Tile> tiles; std::vector<Thing> things; std::string error; };
using Legend = std::map<char, Tile>;
// The top line is the far end (largest z). Tile (x, z) is tiles[z * w + x]. Letters in thingChars become things
// standing on legend['.']. Errors name the line and column, counted from 1, and leave w = h = 0.
Map parseMap(const std::string& text, const Legend& legend, const std::string& thingChars);
const Tile* tileAt(const Map& m, int x, int z);   // null outside

// ==== 47 The grid raycaster (uses 46)
struct GridHit { float t = INF; int x = -1, z = -1, side = 0; float u = 0; };   // side 0: an x face, 1: a z face
GridHit castGrid(const Map& m, float ox, float oz, float dx, float dz, float most);   // t in lengths of (dx, dz). Starting inside a wall is a hit at 0
struct Span { int top = 0, bottom = -1; };
Span wallSpan(float t, float height, float eye, int rows, float zoom);   // rows whose centres fall on the wall, held on screen

// ==== 48 Ways to light a grid (uses 6, 46)
struct GridLamp { float x = 0, z = 0, power = 1, reach = 3; };
std::vector<float> floodLight(const Map& m, float step);   // tile.light spreads, losing step a tile. Walls stay 0
bool lineOfSight(const Map& m, int x0, int z0, int x1, int z1);   // no solid tile strictly between
float lampLight(const Map& m, float x, float z, const std::vector<GridLamp>& lamps);
std::vector<float> bake(const Map& m, const std::vector<GridLamp>& lamps);   // lampLight at every tile centre. Walls 0

// ==== 49 Floors, ceilings and sprites (uses 1, 3, 8)
struct SpriteSpan { int left = 0, right = -1, top = 0, bottom = -1; float depth = INF; };
Vec2 floorPoint(float sx, float sy, const Cam& c);   // x, z of the floor at that screen point. Pitch is 0. INF above the horizon
std::optional<SpriteSpan> spriteSpan(Vec3 feet, float w, float h, const Cam& c, int cols, int rows, float cellW, float cellH);
std::vector<int> farToNear(const std::vector<Vec3>& spots, Vec3 eye);   // indices, farthest first. Ties keep their order

// ==== 50 Walking a grid (uses 46)
Vec2 moveInGrid(const Map& m, Vec2 pos, Vec2 step, float radius);   // x, z. Never ends overlapping a solid tile

// ==== 51 Words on top (uses 43)
void drawText(Buffer& b, int x, int y, const std::string& text, Vec3 color);   // clipped; always on top
void drawBox(Buffer& b, int x, int y, int w, int h, Vec3 color);   // + corners, - and | sides, empty inside; always on top
int menuStep(int at, int count, int delta);   // wraps round

// ==== 52 The whole game (uses 43)
std::uint64_t frameHash(const Buffer& b);   // FNV-1a over letters and colours as 0..255

}  // namespace hall
