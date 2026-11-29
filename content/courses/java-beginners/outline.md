# Java for Beginners: outline

For: college students who have written almost no code. 25 lessons in 7 sections, 10 to 15 minutes
each. Every lesson ends with one exercise, apart from the first.

Same skill ladder as Python for Beginners (print, values, input, decisions, loops, collections,
functions, projects), but built around what Java does differently: types, compile errors before
anything runs, `.equals()` for text, `switch`, fixed-size arrays, `StringBuilder` and static
methods. Exercises use new scenarios, so someone who did the Python course isn't repeating
problems.

Every program is a full `public class Main` with `main`, because that's what runs. Lesson 1
explains the parts just enough; methods in section 6 explain the rest. The course stops before
objects and classes (the intermediate course).

## 1. Getting started

| #   | Lesson                  | Teaches                                                                                                       | Exercise                                                                             |
| --- | ----------------------- | ------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| 1   | Your first Java program | What a program is, `class Main` and `main` in plain words, `System.out.println`, `;` and braces, Run          | none (editor starts with Hello)                                                      |
| 2   | Printing                | `println` versus `print`, joining with `+`, numbers and maths, the `"Total: " + 2 + 3` surprise, `\n`         | `java1-bus-pass`: print a bus pass exactly as shown                                  |
| 3   | Compile errors          | Java checks the whole program first; reading `Main.java:4: error:`; missing `;`, quote, brace; wrong capitals | `java1-fix-the-bugs`: fix three mistakes so the program compiles and prints the bill |

## 2. Values and types

| #   | Lesson              | Teaches                                                                                                              | Exercise                                                                   |
| --- | ------------------- | -------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| 4   | Variables and types | Declaring with a type (`int`, `double`, `boolean`), changing a value, `+=`, why a variable can't change type, naming | `java1-water-tank`: a tank's water level after three uses, with a variable |
| 5   | Text and characters | `String`, `+` with numbers, `.length()`, `char` in single quotes, `final` for values that never change               | `java1-greeting-card`: a framed greeting built from variables              |
| 6   | Reading input       | `Scanner`, `nextInt`, `nextDouble`, `next`, `nextLine`, the `nextInt` then `nextLine` trap, no prompts in exercises  | `java1-hello-city`: read a name and a city, print a sentence               |
| 7   | Maths with numbers  | `int` division, `%`, `double` maths, casting `(double)`, `Math.max`, `Math.abs`, `Math.pow`, `printf("%.2f")`        | `java1-seconds-to-time`: seconds as hours, minutes and seconds             |

## 3. Making decisions

| #   | Lesson                 | Teaches                                                                                        | Exercise                                                                             |
| --- | ---------------------- | ---------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| 8   | true, false and equals | `boolean`, comparisons, why `==` doesn't compare text and `.equals()` does, `equalsIgnoreCase` | `java1-same-word`: read two words, print whether they're the same, ignoring capitals |
| 9   | if and else            | `if`, `else`, `else if` chains, braces and blocks, order of checks                             | `java1-ticket-price`: a cinema ticket price from age and day                         |
| 10  | &&, \|\| and !         | Combining conditions, ranges, short-circuiting in plain words                                  | `java1-triangle`: can three lengths make a triangle, and what kind                   |
| 11  | switch                 | `switch` with `case ->` on numbers and text, `default`, when `switch` reads better than `if`   | `java1-day-name`: day number to name, or "Invalid day"                               |

## 4. Loops

| #   | Lesson             | Teaches                                                                                     | Exercise                                                                                 |
| --- | ------------------ | ------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| 12  | while loops        | Repeat while true; start, check, step; infinite loops; taking a number apart digit by digit | `java1-digit-sum`: the sum of a number's digits                                          |
| 13  | for loops          | `for (init; check; step)`, counting up, down and in steps, `i++`, scope of `i`              | `java1-odd-numbers`: the odd numbers from 1 to n on one line                             |
| 14  | Loop patterns      | Reading n values in a loop; running total, count, smallest and largest so far               | `java1-class-stats`: total, average and lowest of n marks                                |
| 15  | break and continue | Leaving early, skipping a round, `while (true)` with `break` for "until"                    | `java1-guess-check`: compare guesses with a secret, say higher or lower, count the tries |
| 16  | Loops inside loops | Rows and columns, `print` versus `println`, patterns that depend on the row                 | `java1-hollow-square`: a square of stars that's empty inside                             |

## 5. Arrays and text

| #   | Lesson                  | Teaches                                                                                                    | Exercise                                                                 |
| --- | ----------------------- | ---------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| 17  | Arrays                  | `int[]`, `new int[n]`, index from 0, `.length`, the out-of-bounds error, reading input into an array       | `java1-reverse-order`: read n numbers, print them backwards              |
| 18  | Working with arrays     | for-each loops, sum, max and count over an array, `Arrays.sort`, `Arrays.toString`                         | `java1-rainfall`: a week's rainfall: the wettest day and the dry days    |
| 19  | String methods          | `charAt`, `substring`, `indexOf`, `toUpperCase`, `trim`, `split`, `contains`, strings never change         | `java1-initials`: a full name as initials ("Asha Kumari Rao" → "A.K.R.") |
| 20  | Characters and builders | Looping over characters, `Character.isDigit` / `isLetter`, `StringBuilder` for building and reversing text | `java1-palindrome`: is a word the same backwards, ignoring capitals      |

## 6. Methods

| #   | Lesson                   | Teaches                                                                                              | Exercise                                                                |
| --- | ------------------------ | ---------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| 21  | Your own methods         | `static void` methods, calling them, parameters with types; what `public static void main` means now | `java1-banner`: a method that prints a word inside a border, used twice |
| 22  | Returning values         | Return types, `return`, using the result, `boolean` methods, `return` versus printing                | `java1-electricity-bill`: a method that works out a slab-rate bill      |
| 23  | Methods working together | Splitting a problem into methods, local variables, a method calling a method                         | `java1-perfect-numbers`: every perfect number up to n                   |

## 7. Putting it together

| #   | Lesson                         | Teaches                                                                                                                  | Exercise                                                                                            |
| --- | ------------------------------ | ------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------- |
| 24  | Project: plan before you code  | Input, output and steps on paper, then building an attendance tracker in small steps, running after each one             | `java1-marksheet`: each student's total, percentage and result over three subjects, then the topper |
| 25  | Project: test your own program | Writing an ATM withdrawal program, then breaking it on purpose with edge cases, fixing and retesting; what to learn next | `java1-atm-notes`: the fewest notes for an amount, or "Invalid amount"                              |

_Held back for the intermediate course: classes and objects, `ArrayList` and `HashMap`, exceptions
with `try`/`catch`, files, recursion._
