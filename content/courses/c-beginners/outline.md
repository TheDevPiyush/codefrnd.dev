# C for Beginners: outline

For: college students who have written almost no code, many of whom meet C as their first
language in the first year. 26 lessons in 7 sections, 10 to 15 minutes each. Every lesson ends
with one exercise, apart from the first.

Same skill ladder as the other beginner courses (print, values, input, decisions, loops,
collections, functions, projects), built around what C does differently: `printf` format
specifiers, `scanf` and its `&`, integer division and casting, `=` versus `==`, conditions as
numbers, fixed-size arrays with no bounds check, text as `char` arrays ending in `'\0'`,
`string.h`, prototypes, and just enough pointers to change a variable from a function (which is
also when `scanf`'s `&` finally makes sense).

Exercise programs never print prompts: C's output is buffered when it isn't a terminal, so a
prompt would show up late anyway. The course stops before `malloc`, structs and files (the
intermediate course).

## 1. Getting started

| #   | Lesson               | Teaches                                                                                                        | Exercise                                                                 |
| --- | -------------------- | -------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| 1   | Your first C program | What a program is, `#include <stdio.h>`, `int main(void)`, `printf`, `\n`, `return 0;`, `;` and braces, Run    | none (editor starts with Hello)                                          |
| 2   | Printing             | Several `printf`s, `\n` and `\t`, printing numbers with `%d`, maths inside `printf`, `%%`                      | `c1-receipt`: print a shop receipt exactly as shown                      |
| 3   | Compile errors       | gcc checks the whole file first; reading `main.c:4:5: error:`; missing `;`, quote, brace; a missing `#include` | `c1-fix-the-bugs`: fix three mistakes so the program compiles and prints |

## 2. Values and types

| #   | Lesson              | Teaches                                                                                                       | Exercise                                                               |
| --- | ------------------- | ------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| 4   | Variables and types | Declaring with a type (`int`, `double`, `char`), changing a value, `+=`, naming, `%d` `%f` `%c` to print them | `c1-fuel-left`: a scooter's fuel left after three trips                |
| 5   | printf in detail    | `%.2f`, widths like `%5d` and `%-8s` for lined-up columns, `char` is a small number (`'A'` is 65)             | `c1-price-list`: a lined-up price list with two decimals               |
| 6   | Reading input       | `scanf("%d", &x)`, the `&` in one line ("where to put it"), several values, `%lf` for `double`, `" %c"`       | `c1-rectangle`: read length and width, print area and perimeter        |
| 7   | Maths with numbers  | `int` division, `%`, casting with `(double)`, `math.h`: `sqrt`, `pow`, `fabs`; what overflow looks like       | `c1-share-sweets`: sweets shared among children, and how many are left |

## 3. Making decisions

| #   | Lesson         | Teaches                                                                                  | Exercise                                                                   |
| --- | -------------- | ---------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| 8   | if and else    | Comparisons, `if` / `else`, blocks, the `=` versus `==` trap and the warning gcc gives   | `c1-fever-check`: a temperature reading as "Fever" or "Normal"             |
| 9   | else if        | Chains of checks, order matters, conditions are numbers (0 is false, anything else true) | `c1-grade`: marks out of 100 as a grade from A to F                        |
| 10  | &&, \|\| and ! | Combining conditions, ranges, short-circuiting in plain words                            | `c1-scholarship`: eligible or not from marks, family income and attendance |
| 11  | switch         | `switch` on numbers and characters, `case`, `break`, falling through, `default`          | `c1-calculator`: read `a op b`, print the answer, refuse division by zero  |

## 4. Loops

| #   | Lesson                       | Teaches                                                                                     | Exercise                                                              |
| --- | ---------------------------- | ------------------------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| 12  | while loops                  | Repeat while true; start, check, step; infinite loops; taking a number apart digit by digit | `c1-reverse-number`: a number's digits in reverse                     |
| 13  | for loops                    | `for (init; check; step)`, counting up, down and in steps, `i++`, declaring `i` in the loop | `c1-multiples`: the multiples of k up to n, on one line               |
| 14  | Loop patterns                | Reading n values in a loop; running total, count, smallest and largest so far               | `c1-temperature-stats`: the average, highest and lowest of n readings |
| 15  | break, continue and do-while | Leaving early, skipping a round, `do { } while` for "at least once"                         | `c1-pin-tries`: up to three PIN attempts, then "Card blocked"         |
| 16  | Loops inside loops           | Rows and columns, patterns that depend on the row number                                    | `c1-number-pyramid`: a pyramid of numbers n rows tall                 |

## 5. Arrays and text

| #   | Lesson                  | Teaches                                                                                             | Exercise                                                             |
| --- | ----------------------- | --------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| 17  | Arrays                  | `int marks[100]`, index from 0, reading into an array, C doesn't check the index (and what happens) | `c1-above-average`: how many marks are above the class average       |
| 18  | Working with arrays     | Sum, largest, searching for a value, counting matches, a simple swap-based sort                     | `c1-find-roll`: a roll number's position in the list, or "Not found" |
| 19  | Text is a char array    | `char name[50]`, the hidden `'\0'`, `%s`, `scanf("%49s")`, `fgets` for a whole line, `strlen`       | `c1-name-tag`: a name in a box sized to fit                          |
| 20  | string.h and characters | `strcmp`, `strcpy`, `strcat`, `ctype.h`: `toupper`, `isdigit`, `isalpha`; looping until `'\0'`      | `c1-password-check`: is a password strong enough, and if not, why    |

## 6. Functions

| #   | Lesson                | Teaches                                                                                                     | Exercise                                                                            |
| --- | --------------------- | ----------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| 21  | Your own functions    | `void` functions, parameters, calling them, prototypes above `main`; what `int main(void)` means now        | `c1-draw-line`: a function that prints a line of a character, used to frame a title |
| 22  | Returning values      | Return types, `return`, using the result, functions that answer yes or no, returning versus printing        | `c1-simple-interest`: interest and total from a function                            |
| 23  | Pointers: just enough | Addresses, `&` and `*`, why a function can't change your variable without them, `swap`, `scanf`'s `&` again | `c1-sort-three`: sort three numbers with a `swap` function                          |
| 24  | Arrays and functions  | Passing an array with its size, a function that changes an array, functions calling functions               | `c1-marks-report`: total, average and the topper's position                         |

## 7. Putting it together

| #   | Lesson                         | Teaches                                                                                                     | Exercise                                                        |
| --- | ------------------------------ | ----------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------- |
| 25  | Project: plan before you code  | Input, output and steps on paper, then building an attendance report in small steps, running after each one | `c1-canteen-bill`: item codes and quantities to a bill with GST |
| 26  | Project: test your own program | Writing a mobile data bill, then breaking it with edge cases, fixing and retesting; what to learn next      | `c1-library-fine`: days late to a fine by slab, or "Invalid"    |

_Held back for the intermediate course: structs, `malloc` and `free`, pointer arithmetic and
strings in depth, 2D arrays, recursion, files._
