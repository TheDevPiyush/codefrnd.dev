# Python for Beginners: outline

For: college students who have written almost no code. 26 lessons in 7 sections, 10 to 15
minutes each (about 6 hours of lessons plus exercises). Every lesson ends with one exercise, apart
from the first. Exercises from lesson 6 onward read input, so their hidden tests can cover edge
cases.

Each idea is used only after it has been taught. Notes in _italics_ say where something is held
back on purpose.

## 1. Getting started

| #   | Lesson               | Teaches                                                                                                                                   | Exercise                                                                                |
| --- | -------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| 1   | Your first program   | What a program is, the editor and the **Run** button, `print("…")`, text goes in quotes, lines run top to bottom                          | none (editor starts with `print("Hello")`)                                              |
| 2   | Printing more        | Several values in one `print`, numbers without quotes, maths inside `print` (`+ - * /`), an empty `print()`                               | `py1-train-ticket`: print a three-line train ticket exactly as shown                    |
| 3   | When things go wrong | Errors are normal. Read the last line first, then the line number. `SyntaxError` (missing quote or bracket), `NameError` (`Print`, typos) | `py1-fix-the-bugs`: the starter has 3 small bugs; fix them so it prints the given lines |

## 2. Values and variables

| #   | Lesson             | Teaches                                                                                                                   | Exercise                                                                                        |
| --- | ------------------ | ------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| 4   | Variables          | A name for a value, `=` stores it, use and change it later, naming rules, why good names matter                           | `py1-battery-left`: battery starts at 80, apps use 35 and 12; print what's left using variables |
| 5   | Text               | Strings, joining with `+`, repeating with `*`, `len()`, f-strings (`f"Hi {name}"`) as the easy way to mix text and values | `py1-name-badge`: print a boxed name badge from three variables using f-strings                 |
| 6   | Reading input      | `input()`, a prompt, input is always text, `int()` and `float()` to turn it into numbers, the `ValueError` you'll see     | `py1-age-next-year`: read a name and an age, print "Asha will be 20 next year."                 |
| 7   | Maths with numbers | `//` and `%` (the two that confuse everyone), `**`, order of operations, `round()`, showing 2 decimals with `f"{x:.2f}"`  | `py1-minutes-to-hours`: read minutes, print hours and minutes ("125" → "2 h 5 min")             |

## 3. Making decisions

| #   | Lesson        | Teaches                                                                                      | Exercise                                                                                     |
| --- | ------------- | -------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| 8   | True or false | Comparisons (`== != < > <= >=`), `True`/`False`, the `=` versus `==` mistake, comparing text | `py1-can-vote`: read an age, print `True` if 18 or more, else `False`                        |
| 9   | if and else   | `if`/`else`, the colon and indentation, the `IndentationError` you'll see                    | `py1-even-or-odd`: read a number, print "even" or "odd" (zero and negatives in hidden tests) |
| 10  | elif          | Choosing between many cases, why the order of checks matters                                 | `py1-grade`: read marks (0–100), print the grade A/B/C/D/F                                   |
| 11  | and, or, not  | Combining conditions, nested `if` versus `and`, a common mix-up with `or`                    | `py1-leap-year`: read a year, print "leap" or "not leap" (1900, 2000, 2024 in tests)         |

## 4. Loops

| #   | Lesson               | Teaches                                                                                         | Exercise                                                                                             |
| --- | -------------------- | ----------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| 12  | while loops          | Repeat while a condition is true, a counter, what an endless loop looks like and how to stop it | `py1-countdown`: read n, print n down to 1, then "Go!"                                               |
| 13  | for and range        | `for i in range(…)` with one, two and three numbers, when to use `for` and when `while`         | `py1-times-table`: read n, print its table from 1 to 10 ("7 x 3 = 21")                               |
| 14  | Adding up with loops | Read N numbers in a loop, the running total, counting, keeping the biggest so far               | `py1-total-and-average`: read n, then n marks; print the total, average (2 decimals) and the highest |
| 15  | break and continue   | Leave a loop early, skip one round, `while True` with `break` for "read until…"                 | `py1-sum-until-zero`: read numbers until 0, print their sum, skipping negatives                      |
| 16  | Loops inside loops   | A loop in a loop, rows and columns, drawing with `print(…, end="")`                             | `py1-star-triangle`: read n, print a right-angled triangle of `*`                                    |

## 5. Lists and text

| #   | Lesson                 | Teaches                                                                                                                                                       | Exercise                                                                                              |
| --- | ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| 17  | Lists                  | Many values under one name, index from 0, negative index, `len()`, changing an item, the `IndexError`; reading a whole line of numbers with `input().split()` | `py1-first-and-last`: read numbers on one line, print the first, the last and how many                |
| 18  | Looping over lists     | `for x in list`, `append` to build a list, `sum()`, `max()`, `min()`                                                                                          | `py1-above-average`: read marks on one line, print how many are above the average                     |
| 19  | Sorting and searching  | `in`, `.count()`, `.index()`, `sorted()` and `.sort()`, `reverse=True`                                                                                        | `py1-top-three`: read marks, print the top three from high to low (fewer than three in a hidden test) |
| 20  | Text, letter by letter | A string is a sequence: indexing, slicing (`s[1:4]`, `s[::-1]`), looping over characters                                                                      | `py1-count-vowels`: read a line, print how many vowels it has (upper and lower case)                  |
| 21  | Handy string tools     | `.upper()`, `.lower()`, `.strip()`, `.replace()`, `.split()`, `" ".join(…)`, `.isdigit()`                                                                     | `py1-clean-name`: read a messy name (" aSHA kumar "), print it tidy ("Asha Kumar")                    |

## 6. Functions

| #   | Lesson                     | Teaches                                                                                        | Exercise                                                                                              |
| --- | -------------------------- | ---------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| 22  | Your own functions         | `def`, calling a function, why: name a piece of work and reuse it                              | `py1-box-a-word`: write `box(word)` that prints the word in a box of `*`; read two words and box both |
| 23  | Parameters and return      | Passing values in, `return` versus `print` (the most common confusion), using a returned value | `py1-price-with-gst`: write `with_gst(price, rate)`; read a price and a rate, print the final price   |
| 24  | Functions working together | Splitting a problem into small functions, variables inside a function stay inside              | `py1-count-primes`: write `is_prime(n)`, then read n and print how many primes are up to n            |

## 7. Putting it together

| #   | Lesson                         | Teaches                                                                                                                                             | Exercise                                                                                                                                         |
| --- | ------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| 25  | Project: plan before you code  | Plan input, output and steps on paper, then build a cricket scorecard in small steps, running after each one                                        | `py1-report-card`: read students' names and marks, print each with a grade, then the class average and the topper                                |
| 26  | Project: test your own program | Write a bill-sharing program, then break it on purpose: edge cases (zero, one, ties, big values), fixing with checks, retesting; what to learn next | `py1-split-the-bill`: read each friend's name and what they paid; print the fair share, then for each friend how much they get back or still owe |

_Held back for the intermediate course: dictionaries, tuples and sets, `try`/`except`, files,
modules, classes. Lesson 21 mentions that there's more to strings, without teaching it._
