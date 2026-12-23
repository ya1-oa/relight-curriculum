// loxlab: an interpreter for Lox, the language of Robert Nystrom's "Crafting Interpreters" (craftinginterpreters.com).
// Fill in the two functions. Then: node check_loxlab.mjs 1   (then 2, 3, 4, all)
// You will want more functions, for the parser, the resolver and the evaluator. Add them here.
//
// GRAMMAR (appendix I of the book)
//   program     declaration* end
//   declaration "class" NAME ( "<" NAME )? "{" function* "}"  |  "fun" function  |  "var" NAME ( "=" expression )? ";"  |  statement
//   function    NAME "(" ( NAME ( "," NAME )* )? ")" block
//   statement   expression ";"  |  "print" expression ";"  |  "return" expression? ";"  |  block
//               "if" "(" expression ")" statement ( "else" statement )?  |  "while" "(" expression ")" statement
//               "for" "(" ( var declaration | expression ";" | ";" ) expression? ";" expression? ")" statement
//   block       "{" declaration* "}"
//   expression  ( call "." )? NAME "=" expression  |  or
//   or          and ( "or" and )*                    and         equality ( "and" equality )*
//   equality    comparison ( ( "!=" | "==" ) comparison )*
//   comparison  term ( ( ">" | ">=" | "<" | "<=" ) term )*
//   term        factor ( ( "-" | "+" ) factor )*     factor      unary ( ( "/" | "*" ) unary )*
//   unary       ( "!" | "-" ) unary  |  call
//   call        primary ( "(" ( expression ( "," expression )* )? ")" | "." NAME )*
//   primary     NUMBER | STRING | "true" | "false" | "nil" | NAME | "(" expression ")" | "this" | "super" "." NAME
//
// MEANING
//   Only nil and false count as false. "and" and "or" give one of their operands, and may skip the right one.
//   == compares any two values without converting. + adds two numbers or joins two strings. - * / < <= > >= and the
//   minus sign need numbers. Anything else is an error while running.
//   A function without a return gives nil. Calling with the wrong number of arguments, or calling something that
//   isn't a function or a class, is an error while running. So is using a global variable that doesn't exist.
//   Printing: numbers as JavaScript prints them, but minus zero is -0; nil; <fn name>; a class prints its name, and
//   an object its class's name followed by " instance".

// Part 1. Cuts the text into tokens.
// Returns { tokens, errors }. A token is { type, text, line }, and numbers and strings also have value.
//   type: the symbol itself, such as "(" or "<="; the word itself for the reserved words
//         and class else false for fun if nil or print return super this true var while
//         "name", "number", "string"; and at the very end one token of type "end" with text "".
//   text: exactly the characters of the source, so a string's text has its quotation marks.
//   line: counted from 1. A string can contain line breaks, and its line is the one where it ends.
// Two slashes begin a comment, to the end of the line. "12." is a number and then a dot. There are no escapes in strings.
// errors: a list of { line }. For a character that can't begin a token, note it and go on with the next.
//         For a string that never ends, note the last line.
export function scan(src) {
  throw new Error('scan is not written yet');
}

// Parts 2 to 4. Runs a program. Returns { out, error }.
//   out: the printed lines, in order.
//   error: null, or { when: 'before', line } if the text was refused, so that nothing ran,
//          or { when: 'running', line } if it stopped while running. What was printed before that stays in out.
//   For a fault found by the parser, line is that of the token it couldn't use, and only the first fault counts.
//   For a wrong target of "=", such as a + b = 1, it is the line of the "=".
//   While running, line is that of the operator, of the name, or of the ")" of a call.
// Part 2: everything except classes.
// Part 3: which variable a name means is decided by the text, before running. These are refused 'before' as well:
//   two variables with one name in the same block (parameters belong to the body's block; globals may be repeated),
//   a local variable used in its own first value, and a return outside a function.
// Part 4: classes. A field is made by assigning to it. A method taken from an object remembers the object.
//   init runs when an object is made, and calling a class always gives the object. A subclass inherits all methods.
//   super.name takes the method from the class above the one in which the word super is written.
//   Refused 'before': this or super outside a class, super in a class without a superclass, a class that inherits
//   from itself, and return with a value in init.
export function run(src) {
  throw new Error('run is not written yet');
}
