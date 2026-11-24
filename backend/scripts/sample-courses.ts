import type { CourseInput, LessonInput, ProblemInput } from "@codefrnd/shared";

// A sample course for a fresh environment. Its exercises are problems of kind "exercise", seeded
// and validated like any problem before the lessons that use them are published.

type Exercise = ProblemInput & { slug: string };

const pythonExercise = (
  slug: string,
  title: string,
  statement: string,
  starter: string,
  solution: string,
  tests: ProblemInput["tests"],
  hints: string[],
): Exercise => ({
  slug,
  kind: "exercise",
  title,
  difficulty: "easy",
  statement,
  hints,
  languages: [
    {
      language: "python",
      entryPath: "main.py",
      starterFiles: [{ path: "main.py", content: starter }],
      solutionFiles: [{ path: "main.py", content: solution }],
    },
  ],
  tests,
});

export const SAMPLE_EXERCISES: Exercise[] = [
  pythonExercise(
    "even-or-odd",
    "Even or Odd",
    "Read a whole number `n` and print `even` if it is even, or `odd` if it isn't.\n\nZero is even, and so are negative numbers like `-8`.",
    "n = int(input())\n\n# Print even or odd\n",
    'n = int(input())\nprint("even" if n % 2 == 0 else "odd")\n',
    [
      { input: "4", sample: true },
      { input: "7", sample: true },
      { input: "0" },
      { input: "-3" },
      { input: "-8" },
      { input: "1000000001" },
    ],
    ["A number is even when dividing it by 2 leaves no remainder: `n % 2 == 0`."],
  ),
  pythonExercise(
    "sum-to-n",
    "Add Up to n",
    "Read a whole number `n` and print the sum `1 + 2 + … + n`.\n\nUse a `for` loop: keep a running total and add each number to it.\n\n`1 ≤ n ≤ 10000`",
    "n = int(input())\ntotal = 0\n\n# Add 1, 2, ... n to total, then print it\n",
    "n = int(input())\ntotal = 0\nfor i in range(1, n + 1):\n    total += i\nprint(total)\n",
    [
      { input: "3", sample: true, explanation: "1 + 2 + 3 = 6" },
      { input: "1", sample: true },
      { input: "10" },
      { input: "100" },
      { input: "10000" },
    ],
    [
      "`range(1, n + 1)` gives 1, 2, … n: the end of a range is left out.",
      "Print the total once, after the loop, not inside it.",
    ],
  ),
  pythonExercise(
    "right-triangle",
    "Right Triangle",
    "Read a whole number `n` and print a right triangle of `n` rows: row 1 has one `*`, row 2 has two, and so on.\n\n`1 ≤ n ≤ 30`",
    "n = int(input())\n\n# Print the triangle\n",
    'n = int(input())\nfor row in range(1, n + 1):\n    print("*" * row)\n',
    [{ input: "3", sample: true }, { input: "1", sample: true }, { input: "5" }, { input: "30" }],
    [
      "One loop for the rows. How many stars does row number `row` need?",
      'You can print the stars of a row with a second loop, or with `"*" * row`.',
    ],
  ),
];

type SampleLesson = LessonInput & { slug: string };

const lessons: SampleLesson[] = [
  {
    slug: "printing-and-variables",
    section: "Getting started",
    position: 1,
    title: "Printing and variables",
    estimatedMinutes: 6,
    body: `Every program you write here talks to you through **output**. In Python, \`print\` shows a value:

\`\`\`python
print("Hello!")
print(2 + 3)
\`\`\`

## Variables

A **variable** is a name for a value. You create one with \`=\`:

\`\`\`python
name = "Ada"
age = 36
print(name, "is", age)
\`\`\`

\`print\` puts a space between the values you give it. The name on the left of \`=\` now refers to the value on the right, until you give it a new one:

\`\`\`python
score = 10
score = score + 5
print(score)  # 15
\`\`\`

## Reading input

\`input()\` waits for a line typed by the user and gives it to you as **text**. To do maths with it, turn it into a number with \`int\`:

\`\`\`python
n = int(input())
print(n * 2)
\`\`\`

> **Try it:** run the code in the editor, type a number in the terminal and press Enter. Then change it to print the number squared.

When you're happy with how printing and variables work, mark this lesson complete.`,
    code: 'name = "friend"\nprint("Hello,", name)\n\nn = int(input("Pick a number: "))\nprint("Twice that is", n * 2)\n',
  },
  {
    slug: "making-decisions",
    section: "Getting started",
    position: 2,
    title: "Making decisions",
    estimatedMinutes: 8,
    body: `Programs become interesting when they **choose** what to do. \`if\` runs a block of code only when a condition is true:

\`\`\`python
temperature = 31
if temperature > 30:
    print("It's hot")
\`\`\`

The indented lines belong to the \`if\`. Python uses indentation, not brackets, to group code.

## else and elif

\`else\` runs when the condition is false. \`elif\` ("else if") tries another condition:

\`\`\`python
if temperature > 30:
    print("hot")
elif temperature > 15:
    print("mild")
else:
    print("cold")
\`\`\`

Only the first branch whose condition is true runs.

## Remainders

\`%\` gives the remainder of a division. \`7 % 2\` is \`1\`, and \`8 % 2\` is \`0\`. That makes it the tool for questions like "is this divisible by…?":

\`\`\`python
if n % 3 == 0:
    print("divisible by 3")
\`\`\`

Note the **two** equals signs: \`==\` compares, while \`=\` assigns.

## Your turn

Solve the exercise: decide whether a number is even or odd. **Run examples** checks your code against the examples, and **Submit** checks it against every test. Solving it completes this lesson.`,
    exercise: "even-or-odd",
  },
  {
    slug: "repeating-with-for",
    section: "Loops",
    position: 3,
    title: "Repeating with for",
    estimatedMinutes: 10,
    body: `A **loop** runs the same code many times. A \`for\` loop goes through a sequence, one item at a time:

\`\`\`python
for fruit in ["apple", "pear", "fig"]:
    print(fruit)
\`\`\`

## Counting with range

\`range\` makes a sequence of numbers. \`range(1, 6)\` is 1, 2, 3, 4, 5: it starts at the first number and stops **before** the second.

\`\`\`python
for i in range(1, 6):
    print(i * i)
\`\`\`

## Keeping a running total

A common pattern: start a variable before the loop, and update it each time round.

\`\`\`python
total = 0
for price in [3, 5, 2]:
    total = total + price
print(total)  # 10
\`\`\`

\`total += price\` is a shorter way to write \`total = total + price\`.

## Your turn

Add up every number from 1 to \`n\` with a loop. (There is a formula for it, but the point here is the loop.)`,
    exercise: "sum-to-n",
  },
  {
    slug: "loops-inside-loops",
    section: "Loops",
    position: 4,
    title: "Loops inside loops",
    estimatedMinutes: 10,
    body: `A loop can contain another loop. The inner loop runs **completely**, every time the outer loop goes round once:

\`\`\`python
for row in range(1, 4):
    for col in range(1, 4):
        print(row * col, end=" ")
    print()
\`\`\`

This prints a small multiplication table:

\`\`\`
1 2 3
2 4 6
3 6 9
\`\`\`

\`end=" "\` tells \`print\` to end with a space instead of a new line, and the empty \`print()\` finishes each row.

## Thinking in rows and columns

Patterns made of characters are easiest to think about one row at a time. For each row, ask: **how many characters does this row need, and what are they?** Often the answer depends on the row number.

Strings can also be repeated with \`*\`, which saves an inner loop:

\`\`\`python
print("-" * 10)  # ----------
\`\`\`

## Your turn

Print a right triangle of stars. Once it works, try the **Hollow Diamond** puzzle in Practice: it's the same idea with a twist.`,
    exercise: "right-triangle",
  },
];

export const SAMPLE_COURSES: { slug: string; course: CourseInput; lessons: SampleLesson[] }[] = [
  {
    slug: "thinking-in-python",
    course: {
      title: "Thinking in Python",
      summary:
        "Your first steps in programming: printing, variables, decisions and loops, with an exercise in every lesson.",
      description: `A short course for complete beginners. You'll write real programs from the first lesson, in the editor right beside the text.

## What you'll learn

- Printing output and reading input
- Storing values in variables
- Making decisions with \`if\`, \`elif\` and \`else\`
- Repeating work with \`for\` loops, and loops inside loops

Each lesson ends with a small exercise, checked automatically. Solve it to complete the lesson.`,
      language: "python",
      level: "easy",
    },
    lessons,
  },
];
