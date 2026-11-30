# C++ for Beginners: outline

For: college students who have written almost no code, often meeting C++ in the first year or
for DSA practice. 25 lessons in 7 sections, 10 to 15 minutes each. Every lesson ends with one
exercise, apart from the first.

Same skill ladder as the other beginner courses, built around modern C++ that beginners actually
need: `cout` / `cin`, `std::string` (not `char` arrays), `vector` (not raw arrays), range-based
`for`, `sort`, references for changing a value from a function. It doesn't assume the C course;
someone who did it will move fast through the first sections, but the exercises are new.

Programs write `using namespace std;` from lesson 1, explained in one line, and say what `std::`
means once. The course stops before classes, pointers and templates (the intermediate course).

## 1. Getting started

| #   | Lesson                 | Teaches                                                                                                   | Exercise                                                                   |
| --- | ---------------------- | --------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| 1   | Your first C++ program | What a program is, `#include <iostream>`, `using namespace std;`, `int main()`, `cout <<`, `endl`, Run    | none (editor starts with Hello)                                            |
| 2   | Printing               | Chaining `<<`, `"\n"` versus `endl`, numbers and maths in `cout`, the `5 / 2` surprise                    | `cpp1-match-card`: print a cricket scorecard exactly as shown              |
| 3   | Compile errors         | g++ checks the whole file first; reading `main.cpp:5:3: error:`; missing `;`, quote, brace; long messages | `cpp1-fix-the-bugs`: fix three mistakes so the program compiles and prints |

## 2. Values and types

| #   | Lesson              | Teaches                                                                                                              | Exercise                                                           |
| --- | ------------------- | -------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| 4   | Variables and types | `int`, `double`, `bool`, `char`, `string`; declaring, changing, `+=`, `const`, naming                                | `cpp1-phone-storage`: free space left after installing three apps  |
| 5   | Reading input       | `cin >>` for numbers and words, several values at once, `getline` for a whole line and the `cin` then `getline` trap | `cpp1-hello-college`: read a name and a college, print a sentence  |
| 6   | Maths with numbers  | `int` division, `%`, `static_cast<double>`, `<cmath>`, printing two decimals with `fixed` and `setprecision`         | `cpp1-split-bill`: a bill split between friends, with two decimals |

## 3. Making decisions

| #   | Lesson         | Teaches                                                                               | Exercise                                                                 |
| --- | -------------- | ------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| 7   | true and false | `bool`, comparisons, comparing `string`s with `==`, printing `bool`s with `boolalpha` | `cpp1-same-team`: are two players in the same team                       |
| 8   | if and else    | `if`, `else`, `else if` chains, blocks, order of checks, the `=` versus `==` trap     | `cpp1-data-pack`: the cheapest mobile data pack for the GB someone needs |
| 9   | &&, \|\| and ! | Combining conditions, ranges, short-circuiting in plain words                         | `cpp1-triangle-type`: can three sides make a triangle, and what kind     |
| 10  | switch         | `switch` on numbers and characters, `case`, `break`, `default`                        | `cpp1-month-days`: the number of days in a month, leap years included    |

## 4. Loops

| #   | Lesson             | Teaches                                                                               | Exercise                                                         |
| --- | ------------------ | ------------------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| 11  | while loops        | Repeat while true; start, check, step; digit by digit; reading until there's no input | `cpp1-count-digits`: how many digits a number has, and their sum |
| 12  | for loops          | `for (int i = 0; i < n; i++)`, counting up, down and in steps                         | `cpp1-table-of`: a multiplication table in lined-up columns      |
| 13  | Loop patterns      | Running total, count, smallest and largest so far, reading n values                   | `cpp1-runs-per-over`: total, best over and maidens from n overs  |
| 14  | break and continue | Leaving early, skipping a round, `while (true)` with `break`                          | `cpp1-first-prime`: the first prime number at or after n         |
| 15  | Loops inside loops | Rows and columns, patterns that depend on the row                                     | `cpp1-diamond`: a diamond of stars                               |

## 5. Vectors and strings

| #   | Lesson               | Teaches                                                                                                     | Exercise                                                              |
| --- | -------------------- | ----------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| 16  | Vectors              | `vector<int>`, `push_back`, `size()`, index from 0, `.at()` versus `[]`, reading n values into one          | `cpp1-reverse-list`: read n numbers, print them backwards             |
| 17  | Working with vectors | Range-based `for`, sum, max and count, `sort`, `reverse`, `find` from `<algorithm>`                         | `cpp1-second-highest`: the second highest score, ignoring repeats     |
| 18  | Strings              | `size()`, indexing, `+` and `+=`, `substr`, `find`, comparing; a `string` is a sequence of `char`s          | `cpp1-email-check`: split an email into user and domain, or "Invalid" |
| 19  | Characters           | Looping over a string, `isdigit`, `isalpha`, `toupper`, counting kinds of characters, building a new string | `cpp1-title-case`: every word of a line with a capital first letter   |

## 6. Functions

| #   | Lesson                     | Teaches                                                                                                   | Exercise                                                              |
| --- | -------------------------- | --------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| 20  | Your own functions         | `void` functions, parameters, calling them, declaring before use                                          | `cpp1-banner`: a function that prints a word in a border, used twice  |
| 21  | Returning values           | Return types, `return`, using the result, `bool` functions, returning versus printing                     | `cpp1-gst-price`: price with GST by category, from a function         |
| 22  | References                 | Why a function gets a copy, `&` to change the original, `const &` for big values like vectors and strings | `cpp1-apply-discount`: a function that lowers every price in a vector |
| 23  | Functions working together | Splitting a problem into functions, a function calling a function                                         | `cpp1-twin-primes`: every pair of twin primes up to n                 |

## 7. Putting it together

| #   | Lesson                         | Teaches                                                                                                      | Exercise                                                                     |
| --- | ------------------------------ | ------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------- |
| 24  | Project: plan before you code  | Input, output and steps on paper, then building a results sheet in small steps, running after each one       | `cpp1-results-sheet`: each student's total and result, then the class topper |
| 25  | Project: test your own program | Writing a parking fee calculator, then breaking it with edge cases, fixing and retesting; what to learn next | `cpp1-parking-fee`: hours parked to a fee by vehicle type, or "Invalid"      |

_Held back for the intermediate course: classes and objects, pointers and `new`, `map` and `set`,
recursion, templates, files._
