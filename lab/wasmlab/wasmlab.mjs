// wasmlab: a compiler from a small language to WebAssembly.
// Fill in the five functions. Then: node check_wasmlab.mjs 1   (then 2, 3, all)
//
// Every value is a 32-bit signed integer. A program is a list of functions: { name, params: ['a', 'b'], body: [statements] }.
//
// Statements                                     Expressions
//   ['let', name, expr]     a new variable         ['num', 7]
//   ['set', name, expr]     change one             ['var', name]
//   ['if', cond, then, else]   lists               ['neg', expr]
//   ['while', cond, body]                          ['bin', op, a, b]    op is + - * / < ==
//   ['return', expr]                               ['call', name, [args]]
//
// A condition is true if it isn't 0. < and == give 1 or 0. + - * wrap round at 32 bits; / drops the remainder and
// traps on 0. A function that reaches its end without a return gives 0. The parameters are variables too.
// The lists of an if and a while are blocks: a let inside one ends with it, and may hide an outer name.
// Functions may call each other, and themselves, in any order.
//
// Bytes you need (WebAssembly core specification, chapter 5):
//   preamble 00 61 73 6D 01 00 00 00    sections, in this order: 1 types, 3 functions, 7 exports, 10 code
//   function type 60, then a list of parameter types and a list of result types; i32 is 7F
//   export: name (length and UTF-8 bytes), 00 for a function, its index
//   code: for each function its size in bytes, then a list of (count, type) of extra locals, instructions, 0B
//   block 02 40, loop 03 40, if 04 40, else 05, end 0B, br 0C n, br_if 0D n, return 0F, call 10 f
//   local.get 20 i, local.set 21 i, i32.const 41 n (signed)
//   i32.eqz 45, eq 46, lt_s 48, add 6A, sub 6B, mul 6C, div_s 6D
// A list is its length, unsigned, then its items.

// Part 1: numbers and the file.
// n as unsigned LEB128, 0 <= n < 2^32: an array of bytes, seven bits in each, lowest first, no longer than needed.
export function uleb(n) {
  return [];
}
// n as signed LEB128, -2^31 <= n < 2^31.
export function sleb(n) {
  return [];
}
// A complete module. Each function: { name, params: how many, locals: how many more, code: bytes without the final 0B }.
// All take i32s, give one i32 and are exported by name. Returns a Uint8Array.
export function emitModule(funcs) {
  return new Uint8Array();
}

// Part 2: the compiler. Returns a Uint8Array that WebAssembly accepts.
// Throws an Error whose message contains the name if a variable or a function doesn't exist, if a call has the wrong
// number of arguments, or if a block declares one name twice (a function's parameters belong to its outermost block).
export function compile(program) {
  return new Uint8Array();
}

// Part 3: constant folding. An expression with the same meaning, in which no operation has two constant operands left,
// except a division that would trap. Calls stay, and stay in order. Doesn't change its argument.
export function fold(expr) {
  return expr;
}
