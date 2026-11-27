# Writing courses for codefrnd

Read this before writing any course, lesson or exercise. It covers who we write for, how lessons
read, how exercises are built, and how the content gets into the platform.

## Who we write for

College students who are just starting out. Many of them are not strong in English.

- **Beginner courses**: they have written almost no code. Assume nothing. Explain what a
  variable is before using one.
- **Intermediate courses**: they have learned for 6 to 12 months from YouTube or college classes.
  They know the basics but have gaps, and they have rarely written programs on their own. Fill the
  gaps, then build real skill: breaking a problem down, reading errors, writing clean code.

## How it should sound

Write like a friendly senior explaining things to a junior at a desk, not like a textbook and not
like an AI.

- Plain, simple English. Short sentences. Common words. If a technical word is needed, explain it
  the first time in one simple line.
- Talk to the reader: "you", "let's". Contractions are fine (it's, you'll, don't).
- One idea at a time. Explain it, show it, let them try it, then move on.
- Use everyday examples students know: marks, phone battery, cricket scores, chai prices,
  attendance, train tickets, WhatsApp messages. Indian names are good (Asha, Rahul, Priya, Arjun).
- When something often goes wrong, say so plainly and show the error they'll see.

Avoid the things that make text sound machine-written:

- No "In this lesson, we will delve into…", "Let's dive in!", "It's important to note that",
  "In conclusion", "Mastering X is a crucial skill", "powerful", "seamless", "robust", "journey".
- No long introductions. Start with the point.
- No piles of bullet lists where a short sentence works. No bold on every other phrase.
- No emojis. No exclamation marks in every paragraph.
- Don't end every lesson with a summary that repeats the lesson. One or two lines of "what you can
  do now" is enough.

Bad: "Variables are a fundamental concept in programming that allow developers to store and
manipulate data efficiently."

Good: "A variable is a name for a value. You give the value a name, and later you use the name to
get the value back."

## How a lesson looks

Lessons are Markdown (GitHub flavoured; raw HTML is not shown). Keep the page airy:

- Paragraphs of 1 to 3 short sentences. A blank line between every paragraph and every block.
- `##` for each topic in the lesson, `###` rarely. Never `#` (the lesson title is already shown).
- 3 to 5 topics per lesson. Beginner lessons take about 10 to 15 minutes, intermediate about 15 to 25.
- Every topic ends with a **Try it** block: a small program, what to do with it, and the exact
  output. Students type it in the editor beside the lesson and press **Run**.

Use exactly this shape for a Try it block:

````markdown
## Printing more than one thing

You can give `print` several values. It puts a space between them.

```python
print("Total:", 40 + 2)
```

> **Try it:** Type this in the editor and press **Run**.
>
> You should see:
>
> ```text
> Total: 42
> ```

Now change `40 + 2` to `10 * 5` and run it again. What do you get?
````

Rules for Try it blocks:

- The code must run as is, with nothing else in the file, and print exactly the output shown.
  Run every one in your head carefully (or for real) before writing the output.
- If the program reads input, show what to type and the output after it:
  "Type `Asha` and press Enter. You should see: …".
- Often add one small change for them to make ("now change … to …"). This is where learning happens.
- **SQL**: the editor runs a fresh empty database every time. Every SQL Try it must include its own
  `CREATE TABLE` and `INSERT` lines before the query, and the output is shown as a box table:

  ```text
  ┌───────┬───────┐
  │ name  │ marks │
  ├───────┼───────┤
  │ Asha  │ 91    │
  └───────┴───────┘
  ```

- **C**: a full program with `#include <stdio.h>` and `int main(void)`. Compiled as C17 with gcc.
- **JavaScript**: plain JavaScript run by Bun (no browser, no DOM). Print with `console.log`.
- **Python**: Python 3. Print with `print`, read with `input()`.

The last part of every lesson points to the exercise in one or two lines ("Now solve the exercise:
…"). Don't explain the answer.

## Lessons and exercises

Every lesson has one exercise, checked automatically. Solving it completes the lesson. The very
first lesson of a beginner course (setting up, your first `print`) may skip the exercise; then the
lesson's `code` column holds what the editor starts with.

An exercise is a small problem that uses only what the lessons so far have taught. Beginner
exercises should feel doable in 5 to 10 minutes. The program reads its input from the keyboard
(stdin) and prints its answer (stdout); tests compare the output.

- Before the course has taught input, an exercise can take no input (each test's `input` is `""`).
- 2 sample tests (shown to the learner, each with a one-line `explanation`), plus 4 to 8 hidden
  tests that cover edge cases: zero, negatives, one item, biggest values, ties.
- Leave `expected` out of tests: validation runs the reference solution and fills it in.
- 1 to 3 hints, gentlest first. The last hint can nearly give the idea away, never the code.
- The statement is short Markdown: what to do, the input format, the output format, one example.
  Same voice as the lessons.
- `difficulty`: `easy` for beginner courses, `easy` or `medium` for intermediate.
- Each exercise is in exactly one language, the course's language.

Starter code for each language (the reading is done for them in beginner courses; intermediate
courses can leave more to the learner):

| Language   | Entry file  | Read a number                                                     |
| ---------- | ----------- | ----------------------------------------------------------------- |
| python     | `main.py`   | `n = int(input())`                                                |
| javascript | `index.js`  | `const n = Number(require("fs").readFileSync(0, "utf8").trim());` |
| c          | `main.c`    | `int n; scanf("%d", &n);`                                         |
| sql        | `query.sql` | (none: the tables are made by `setupSql` and each test)           |

JavaScript reads all of stdin at once. For several lines:
`const lines = require("fs").readFileSync(0, "utf8").trim().split("\n");`

**SQL exercises** work differently:

- `setupSql` creates the tables (no rows).
- Each test's `input` is the `INSERT` statements for that test.
- The learner writes one query; the starter is `-- Write your query here\nSELECT * FROM table;`.
- `compare` is `rows_ordered` when the question asks for an order (and says how to break ties),
  otherwise `rows_unordered`.
- The engine is SQLite: use what SQLite supports.

## The courses

| Course                    | Slug                  | language     | level  | access | free_lessons |
| ------------------------- | --------------------- | ------------ | ------ | ------ | ------------ |
| Python for Beginners      | `python-beginners`    | `python`     | easy   | free   | 0            |
| Python, the Next Step     | `python-intermediate` | `python`     | medium | gold   | 4            |
| JavaScript for Beginners  | `js-beginners`        | `javascript` | easy   | free   | 0            |
| JavaScript, the Next Step | `js-intermediate`     | `javascript` | medium | gold   | 4            |
| SQL for Beginners         | `sql-beginners`       | `sql`        | easy   | free   | 0            |
| SQL, the Next Step        | `sql-intermediate`    | `sql`        | medium | gold   | 4            |
| C for Beginners           | `c-beginners`         | `c`          | easy   | free   | 0            |
| C, the Next Step          | `c-intermediate`      | `c`          | medium | gold   | 4            |

Titles are placeholders; change them if better ones come up. Exercise slugs start with the course
slug's short form so they never clash between courses: `py1-`, `py2-`, `js1-`, `js2-`, `sql1-`,
`sql2-`, `c1-`, `c2-` (for example `py1-even-or-odd`).

Beginner courses: about 20 to 30 lessons in 5 to 7 sections. Intermediate: about 20 to 30 lessons
in 5 to 7 sections. Start each course by writing its outline (sections, lesson titles, one line on
what each teaches and what its exercise asks) and get it approved before writing lessons.

Rough scope, to adjust in the outline:

- **Beginner (any language)**: what a program is, printing, values and variables, numbers and
  text, input, decisions, loops, lists/arrays, functions, small programs that put it together.
  C beginners also need `int`/`float`/`char` and `printf` formats early, and stop before pointers
  get deep. SQL beginners: tables and rows, `SELECT`, `WHERE`, `ORDER BY`, `LIMIT`, functions like
  `COUNT`/`SUM`/`AVG`, `GROUP BY`, a first simple `JOIN`.
- **Intermediate**: the gaps people usually have (scope, mutability, references/pointers, string
  handling), then dictionaries/objects/structs, sorting and searching, recursion, error handling,
  files or modules where they fit the language, and problem-solving patterns (counting,
  two pointers, prefix sums). SQL intermediate: joins of every kind, subqueries, `HAVING`,
  `CASE`, window functions, `NULL` traps, designing tables.
- The first 4 lessons of an intermediate course are the free preview, so make them strong and
  self-contained: they decide whether someone pays.

## The CSV

Download the template from Admin → Courses → **CSV template**. Columns:
`type, slug, title, summary, description, language, level, access, free_lessons, section, body,
estimated_minutes, code, exercise`.

- One `course` row first (title, slug, summary up to 300 characters, description in Markdown,
  language, level, access, free_lessons). Then one `lesson` row per lesson, in order.
- Lesson rows: title, slug, section (write it on the first lesson of each section; the rows below
  keep it), body, estimated_minutes, code (only for a lesson without an exercise), exercise (the
  exercise's slug).
- Cells with commas, quotes or line breaks must be quoted, with `"` doubled inside. Write the CSV
  with a real CSV library rather than by hand.

## Getting it into the platform

Content goes to the production site as drafts. Learners never see drafts.

1. Admin → Integrations: make an API key with `content:read` and `content:draft`. Keep it out of
   git and chat logs; revoke it when the work is done.
2. `GET https://api.codefrnd.dev/api/content/schema` (header `Authorization: Bearer cfk_…`) returns
   the exact JSON schemas. Trust them over this guide if they differ.
3. Each exercise: `PUT /api/content/problems/by-slug/<slug>` with the problem JSON
   (`kind: "exercise"`). It creates or updates it. Then `POST /api/content/problems/<id>/validate`
   runs the reference solution on every test; fix anything that fails.
4. Write the course CSV, with each lesson's `exercise` set to its slug.
5. Admin → Courses → **Import CSV**: review the course, every lesson and the exercises, then
   **Import course**.
6. Read it on the site as a learner would. Publish the exercises, then the lessons and the course.

## Before you hand a course over

- Every Try it block runs as is and its output is exactly right.
- Every exercise validates and uses only what earlier lessons taught.
- Paragraphs are short, with space around every block. No robotic phrases (see the list above).
- Read one lesson out loud. If it sounds like a person talking, it's right.
