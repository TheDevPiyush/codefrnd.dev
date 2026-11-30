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

- **Python**: Python 3. Print with `print`, read with `input()`.
- **Java**: a full program, `public class Main` with `public static void main(String[] args)`, in
  `Main.java` (Java 17). Read with `Scanner`. Java runs only on the server (no browser runner), so a
  Run takes a second or two; don't make a lesson depend on running something many times.
- A Try it program must finish without an error. To show an error message, put it in a plain
  `text` block outside the Try it.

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

| Language | Entry file  | Read a number                                                             |
| -------- | ----------- | ------------------------------------------------------------------------- |
| python   | `main.py`   | `n = int(input())`                                                        |
| java     | `Main.java` | `Scanner sc = new Scanner(System.in);` then `int n = sc.nextInt();`       |
| c        | `main.c`    | `int n;` then `scanf("%d", &n);`                                         |
| cpp      | `main.cpp`  | `int n;` then `cin >> n;`                                                 |
| sql      | `main.sql`  | (none: the tables are made by `setupSql` and each test)                   |

Java starts a new JVM for every test, so keep Java problems to about 6 hidden tests.

**SQL exercises** work differently:

- `setupSql` creates the tables (no rows).
- Each test's `input` is the `INSERT` statements for that test.
- The learner writes one query; the starter is `-- Write your query here\nSELECT * FROM table;`.
- `compare` is `rows_ordered` when the question asks for an order (and says how to break ties),
  otherwise `rows_unordered`.
- The engine is SQLite: use what SQLite supports.

## The courses

Built in this order, one course at a time:

| Course                | Slug                  | language     | level  | access | freeLessons |
| --------------------- | --------------------- | ------------ | ------ | ------ | ----------- |
| Python for Beginners  | `python-beginners`    | `python`     | easy   | free   | 0           |
| SQL for Beginners     | `sql-beginners`       | `sql`        | easy   | free   | 0           |
| Java for Beginners    | `java-beginners`      | `java`       | easy   | free   | 0           |
| C for Beginners       | `c-beginners`         | `c`          | easy   | free   | 0           |
| C++ for Beginners     | `cpp-beginners`       | `cpp`        | easy   | free   | 0           |
| Backend with Flask    | `flask-backend`       | `python`     | medium | zs     | 4           |
| Backend with Express  | `express-backend`     | `javascript` | medium | zs     | 4           |
| Python, the Next Step | `python-intermediate` | `python`     | medium | zs     | 4           |
| SQL, the Next Step    | `sql-intermediate`    | `sql`        | medium | zs     | 4           |
| Java, the Next Step   | `java-intermediate`   | `java`       | medium | zs     | 4           |

`access` is `free`, `zs` (Zero to Syntax) or `ss` (Syntax to Server). Beginner courses are free:
they're how people find us. JavaScript and Go come later (Go needs adding to the lab first).

Titles are placeholders; change them if better ones come up. Exercise slugs start with the course
slug's short form so they never clash between courses: `py1-`, `py2-`, `sql1-`, `sql2-`, `java1-`,
`java2-`, `c1-`, `cpp1-` (for example `py1-even-or-odd`).

Beginner courses: about 20 to 30 lessons in 5 to 7 sections. Intermediate: about 20 to 30 lessons
in 5 to 7 sections. Start each course by writing its outline (sections, lesson titles, one line on
what each teaches and what its exercise asks) and get it approved before writing lessons.

Rough scope, to adjust in the outline:

- **Beginner (any language)**: what a program is, printing, values and variables, numbers and
  text, input, decisions, loops, lists/arrays, functions, small programs that put it together.
  Java beginners also need `int`/`double`/`boolean`/`char`/`String` and integer division early,
  and stop before objects and classes (`class Main` is explained just enough to get going). SQL
  beginners: tables and rows, `SELECT`, `WHERE`, `ORDER BY`, `LIMIT`, functions like
  `COUNT`/`SUM`/`AVG`, `GROUP BY`, a first simple `JOIN`.
- **Intermediate**: the gaps people usually have (scope, mutability, references, string
  handling), then dictionaries/maps/classes, sorting and searching, recursion, error handling,
  files or modules where they fit the language, and problem-solving patterns (counting,
  two pointers, prefix sums). SQL intermediate: joins of every kind, subqueries, `HAVING`,
  `CASE`, window functions, `NULL` traps, designing tables.
- The first 4 lessons of an intermediate course are the free preview, so make them strong and
  self-contained: they decide whether someone pays.

## Reading courses (backend and other own-computer topics)

Some topics can't run on the platform: servers, databases, deployment. Those courses are written as
**reading lessons** the learner follows on their own computer. A lesson with neither `exercise` nor
`code` is a reading lesson; nothing in it is run by `content:check`. Set `"editor": false` in
`course.json` (or turn off **Code editor beside lessons** in Admin), and those lessons show as a
page to read instead of beside a scratchpad.

- The first module sets up the learner's computer (installing the language, VS Code, a project
  folder) and ends with something running. For a paid course it's the free preview.
- Every lesson ends with `## Your turn`: steps as a `- [ ]` checklist, then **Expected output** in a
  code block, then `## Stuck?` with 2 to 4 common errors and what to do. `content:check` warns when
  the checklist or the output block is missing.
- Put the file name in bold above each code block (`**app.py**`), and terminal commands in `bash`
  blocks. Mention Windows where commands differ.
- Send JSON with `curl -d @file.json`, not inline quotes, which break in Windows terminals.
- Every listing and every expected output comes from actually running it. Write the code in a
  scratch folder, run it with curl, and paste the real output.

## Practice problems

Practice lives outside courses, on the Puzzles and Drills pages.

- **Puzzles** (`kind: "puzzle"`, slugs `pz-…`): short logic and pattern problems. Star and number
  patterns, digit tricks (sum, reverse, palindrome number), number logic (FizzBuzz, leap year,
  primes, GCD), small simulations. Mostly easy, some medium.
- **Drills** (`kind: "drill"`): DSA (slugs `dr-…`: arrays, strings, counting with dicts and maps,
  binary search, two pointers, prefix sums, stacks; easy to hard) and SQL (slugs `sqd-…`, on a few
  realistic schemas such as a college, a shop's orders, train bookings).
- Puzzles and DSA drills come in **Python and Java**, with a starter and a reference solution in
  each. SQL drills are SQL only. All are `access: "free"` for now.
- Tags use course topic names (`loops`, `lists`, `strings`, `functions`, `group-by`…) so a lesson
  can end with "More practice" links to two or three matching problems.
- Same statement voice, hints and test rules as exercises. Hard drills still say plainly what to do.

## Where content lives

Everything is written in the repo, under `content/`, and checked before it's sent:

```
content/
  courses/python-beginners/
    outline.md              the approved outline
    course.json             title, summary, description, language, level, access, freeLessons
    lessons/01-what-is-a-program.md
  problems/py1-even-or-odd/
    problem.json            kind, title, difficulty, access, tags, hints, compare, tests, timeLimitMs
    statement.md
    python/main.py          starter        python/solution.py    reference solution
    java/Main.java          starter        java/Solution.java    reference solution (class Main)
    sql/main.sql            starter        sql/solution.sql      (with setup.sql next to problem.json)
```

Lesson files are read in name order (`01-`, `02-`, …), which sets their order. Each starts with
frontmatter:

```markdown
---
slug: printing-and-variables
title: Printing and variables
section: Getting started
minutes: 12
exercise: py1-print-your-name # or, for a lesson without one: code: "print('hi')"
---
```

`bun run content:check [folder]` (from the repo root, no network) runs every Try it block and
compares its output with the lesson, runs every reference solution on every test (and makes sure
Python and Java agree), and flags the phrases and habits listed above. Nothing is pushed until it
passes.

## Getting it into the platform

Content goes to the production site as drafts. Learners never see drafts.

1. Admin → Integrations: make an API key with `content:read` and `content:draft`. Keep it out of
   git and chat logs; revoke it when the work is done.
2. `GET https://api.codefrnd.dev/api/content/schema` (header `Authorization: Bearer cfk_…`) returns
   the exact JSON schemas. Trust them over this guide if they differ.
3. `CODEFRND_API_KEY=cfk_… bun run content:push content/courses/python-beginners` sends the
   course's exercises (and waits for the lab to validate each), then the course and its lessons.
   Point it at a problem folder, or at `content/problems`, to send practice problems. It's safe to
   run again: everything is matched by slug and unchanged content is left alone.
4. Read it on the site as a learner would. Publish the exercises, then the lessons and the course
   (Admin). Puzzles and drills publish on their own.
5. Once something is published, changing it goes live at once, so a push that changes it needs a
   key with `content:publish` too.

The CSV import (Admin → Courses → **Import CSV**, template under **CSV template**) still works for
small courses made by hand.

## Before you hand a course over

- `bun run content:check` passes: every Try it runs as is and its output is exactly right.
- Every exercise validates and uses only what earlier lessons taught.
- Paragraphs are short, with space around every block. No robotic phrases (see the list above).
- Read one lesson out loud. If it sounds like a person talking, it's right.
