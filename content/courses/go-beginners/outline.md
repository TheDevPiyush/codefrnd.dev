# Go for Beginners: outline

For: college students who have written almost no code, or who know a little Python or Java and
want a second language that's simple and in demand for backend work. 24 lessons in 7 sections,
10 to 15 minutes each. Every lesson ends with one exercise, apart from the first.

Same skill ladder as the other beginner courses, built around what Go does differently: unused
variables and imports are compile errors, `:=`, types that never mix without a conversion, one
loop (`for`) in three shapes, slices and `append`, `range`, maps, functions that return two
values, and errors as ordinary values (`strconv.Atoi`).

Programs read input with `bufio` and `fmt.Fscan`, set up for them in the starter code and
explained just enough in lesson 6. The course stops before structs, methods, interfaces and
goroutines (the intermediate course).

**Needs the platform first:** Go isn't a lab language yet. It has to be added to the language
registry and the lab image (and the lab redeployed) before these exercises can be validated.

## 1. Getting started

| #   | Lesson                | Teaches                                                                                                              | Exercise                                                       |
| --- | --------------------- | -------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------- |
| 1   | Your first Go program | What a program is, `package main`, `import "fmt"`, `func main()`, `fmt.Println`, braces, Run                         | none (editor starts with Hello)                                |
| 2   | Printing              | `Println` with several values, `Print`, `Printf` with `%d`, `%s`, `%v`, `\n`, maths inside a print                   | `go1-metro-card`: print a metro card exactly as shown          |
| 3   | Compile errors        | Go checks the whole file first; `./main.go:6:2:`; missing quote or brace; "declared and not used" and unused imports | `go1-fix-the-bugs`: fix three mistakes so the program compiles |

## 2. Values and types

| #   | Lesson             | Teaches                                                                                                        | Exercise                                                                  |
| --- | ------------------ | -------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| 4   | Variables          | `var` with a type, `:=`, changing a value, `+=`, zero values, `const`, naming                                  | `go1-data-left`: mobile data left after three days of use                 |
| 5   | Types don't mix    | `int`, `float64`, `string`, `bool`; why `int + float64` is an error; converting with `float64(x)` and `int(x)` | `go1-average-of-three`: the average of three whole numbers, with decimals |
| 6   | Reading input      | `fmt.Fscan(reader, &x)` in the starter, the `&` in one line, several values, words versus whole lines          | `go1-hello-city`: read a name and a city, print a sentence                |
| 7   | Maths with numbers | `int` division, `%`, `math.Sqrt`, `math.Max`, `Printf("%.2f")`, `Sprintf` to build text                        | `go1-minutes-to-hours`: minutes as hours and minutes                      |

## 3. Making decisions

| #   | Lesson         | Teaches                                                                                        | Exercise                                                         |
| --- | -------------- | ---------------------------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| 8   | if and else    | Comparisons, `bool`, `if` / `else if` / `else`, no brackets but always braces, order of checks | `go1-electricity-slab`: units used to a bill by slab             |
| 9   | &&, \|\| and ! | Combining conditions, ranges, short-circuiting in plain words                                  | `go1-can-board`: can a passenger board, from ticket, ID and time |
| 10  | switch         | `switch` on a value, several values in one `case`, `switch` with no value, no `break` needed   | `go1-day-type`: weekday, weekend or invalid, from a day name     |

## 4. Loops

| #   | Lesson             | Teaches                                                                                                | Exercise                                                                     |
| --- | ------------------ | ------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------- |
| 11  | for, the only loop | The three shapes: `for i := 0; i < n; i++`, `for condition`, `for { }`; counting up, down and in steps | `go1-even-numbers`: the even numbers from 1 to n on one line                 |
| 12  | Loop patterns      | Reading n values; running total, count, smallest and largest so far                                    | `go1-step-counter`: a week of step counts: total, best day, days over 10,000 |
| 13  | break and continue | Leaving early, skipping a round, `for { }` with `break` for "until"                                    | `go1-sum-until-zero`: add numbers until a 0 arrives                          |
| 14  | Loops inside loops | Rows and columns, patterns that depend on the row, `strings.Repeat`                                    | `go1-right-triangle`: a right-angled triangle of numbers                     |

## 5. Slices, strings and maps

| #   | Lesson               | Teaches                                                                                               | Exercise                                                                  |
| --- | -------------------- | ----------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| 15  | Slices               | `[]int`, `make`, `append`, `len`, index from 0, the "index out of range" panic                        | `go1-reverse-order`: read n numbers, print them backwards                 |
| 16  | range and sort       | `for i, v := range`, `_` for values you don't need, `sort.Ints`, `slices.Contains`                    | `go1-median-marks`: the median of n marks                                 |
| 17  | Strings              | `len`, indexing gives bytes, `strings` package: `ToUpper`, `Contains`, `Split`, `Fields`, `TrimSpace` | `go1-initials`: a full name as initials ("Asha Kumari Rao" → "A.K.R.")    |
| 18  | Runes and characters | Ranging over a string gives runes, `unicode.IsDigit` / `IsLetter`, `strings.Builder`                  | `go1-count-kinds`: count letters, digits and spaces in a line             |
| 19  | Maps                 | `map[string]int`, adding, reading, the "comma ok" check, `delete`, counting with a map, sorted keys   | `go1-word-count`: how many times each word appears, in alphabetical order |

## 6. Functions and errors

| #   | Lesson             | Teaches                                                                                       | Exercise                                                                   |
| --- | ------------------ | --------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| 20  | Your own functions | `func`, parameters with types, return types, calling them, returning versus printing          | `go1-bmi`: a function that works out BMI and one that names its range      |
| 21  | Two return values  | Returning two values, `q, r := divide(a, b)`, `_`, functions calling functions                | `go1-time-split`: seconds to hours, minutes and seconds from one function  |
| 22  | Errors are values  | `strconv.Atoi` returns a value and an error, `if err != nil`, returning your own `errors.New` | `go1-safe-sum`: add up the numbers in a line, skipping what isn't a number |

## 7. Putting it together

| #   | Lesson                         | Teaches                                                                                                         | Exercise                                                            |
| --- | ------------------------------ | --------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------- |
| 23  | Project: plan before you code  | Input, output and steps on paper, then building an attendance tracker in small steps, running after each one    | `go1-attendance`: each student's attendance %, and who is below 75% |
| 24  | Project: test your own program | Writing a train ticket fare program, then breaking it with edge cases, fixing and retesting; what to learn next | `go1-train-fare`: distance and class to a fare, or an error message |

_Held back for the intermediate course: structs and methods, pointers in depth, interfaces,
packages and modules, goroutines and channels, files._
