---
slug: project-college-report
title: "Project: a college report"
section: Putting it together
minutes: 20
exercise: sql1-dept-report
---

The principal asks: "For each block of the college, how many students are there, and what's the
best mark?" Nobody tells you which tables to use or which SQL words you need. That's the real job.
This lesson shows a way to get from a question in English to a working query, one step at a time.

## The data

```sql
CREATE TABLE departments (id INTEGER PRIMARY KEY, name TEXT, block TEXT);
INSERT INTO departments VALUES (1, 'Computer Science', 'A'), (2, 'Mechanical', 'B'), (3, 'Civil', 'B');

CREATE TABLE students (id INTEGER PRIMARY KEY, name TEXT, dept_id INTEGER, marks INTEGER);
INSERT INTO students VALUES
  (1, 'Asha', 1, 91), (2, 'Rahul', 2, 64), (3, 'Priya', 1, 78),
  (4, 'Arjun', 3, 55), (5, 'Ananya', 2, 82), (6, 'Kabir', 1, 38);

SELECT * FROM departments;
SELECT * FROM students;
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> ┌────┬──────────────────┬───────┐
> │ id │       name       │ block │
> ├────┼──────────────────┼───────┤
> │ 1  │ Computer Science │ A     │
> │ 2  │ Mechanical       │ B     │
> │ 3  │ Civil            │ B     │
> └────┴──────────────────┴───────┘
> ┌────┬────────┬─────────┬───────┐
> │ id │  name  │ dept_id │ marks │
> ├────┼────────┼─────────┼───────┤
> │ 1  │ Asha   │ 1       │ 91    │
> │ 2  │ Rahul  │ 2       │ 64    │
> │ 3  │ Priya  │ 1       │ 78    │
> │ 4  │ Arjun  │ 3       │ 55    │
> │ 5  │ Ananya │ 2       │ 82    │
> │ 6  │ Kabir  │ 1       │ 38    │
> └────┴────────┴─────────┴───────┘
> ```

Always look at the data first. Notice where everything lives: blocks are in `departments`, marks are
in `students`, and `students.dept_id` points to `departments.id`.

## Step 1: which tables, and how do they join?

The question needs blocks and marks, so it needs both tables. Start by joining them and showing
everything, with no grouping yet.

```sql
CREATE TABLE departments (id INTEGER PRIMARY KEY, name TEXT, block TEXT);
INSERT INTO departments VALUES (1, 'Computer Science', 'A'), (2, 'Mechanical', 'B'), (3, 'Civil', 'B');

CREATE TABLE students (id INTEGER PRIMARY KEY, name TEXT, dept_id INTEGER, marks INTEGER);
INSERT INTO students VALUES
  (1, 'Asha', 1, 91), (2, 'Rahul', 2, 64), (3, 'Priya', 1, 78),
  (4, 'Arjun', 3, 55), (5, 'Ananya', 2, 82), (6, 'Kabir', 1, 38);

SELECT s.name, s.marks, d.name AS dept, d.block
FROM students s
JOIN departments d ON s.dept_id = d.id;
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> ┌────────┬───────┬──────────────────┬───────┐
> │  name  │ marks │       dept       │ block │
> ├────────┼───────┼──────────────────┼───────┤
> │ Asha   │ 91    │ Computer Science │ A     │
> │ Rahul  │ 64    │ Mechanical       │ B     │
> │ Priya  │ 78    │ Computer Science │ A     │
> │ Arjun  │ 55    │ Civil            │ B     │
> │ Ananya │ 82    │ Mechanical       │ B     │
> │ Kabir  │ 38    │ Computer Science │ A     │
> └────────┴───────┴──────────────────┴───────┘
> ```

Six students in, six rows out. Every student found their department. If you got more rows than
students, or fewer, the `ON` would be the first place to look.

## Step 2: which groups?

"For each block" means one row per block: `GROUP BY d.block`. Then the two numbers the principal
asked for: how many students, and the best mark.

```sql
CREATE TABLE departments (id INTEGER PRIMARY KEY, name TEXT, block TEXT);
INSERT INTO departments VALUES (1, 'Computer Science', 'A'), (2, 'Mechanical', 'B'), (3, 'Civil', 'B');

CREATE TABLE students (id INTEGER PRIMARY KEY, name TEXT, dept_id INTEGER, marks INTEGER);
INSERT INTO students VALUES
  (1, 'Asha', 1, 91), (2, 'Rahul', 2, 64), (3, 'Priya', 1, 78),
  (4, 'Arjun', 3, 55), (5, 'Ananya', 2, 82), (6, 'Kabir', 1, 38);

SELECT d.block, COUNT(*) AS students, MAX(s.marks) AS best
FROM students s
JOIN departments d ON s.dept_id = d.id
GROUP BY d.block
ORDER BY d.block;
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> ┌───────┬──────────┬──────┐
> │ block │ students │ best │
> ├───────┼──────────┼──────┤
> │ A     │ 3        │ 91   │
> │ B     │ 3        │ 82   │
> └───────┴──────────┴──────┘
> ```

## Step 3: check it by hand

Never trust a query just because it ran. Go back to the step 1 table and check one group yourself.

Block A has only Computer Science: Asha (91), Priya (78) and Kabir (38). That's 3 students, best 91. It matches. Block B has Mechanical and Civil: Rahul, Ananya and Arjun, best 82. That matches
too.

Checking one or two groups by hand catches most mistakes, like a join on the wrong column or a
`COUNT` of the wrong thing.

## Step 4: answer the follow-up

The principal now says: "Only count students who passed (40 or more), and show the best block
first." Each new condition slots into its own part of the query.

```sql
CREATE TABLE departments (id INTEGER PRIMARY KEY, name TEXT, block TEXT);
INSERT INTO departments VALUES (1, 'Computer Science', 'A'), (2, 'Mechanical', 'B'), (3, 'Civil', 'B');

CREATE TABLE students (id INTEGER PRIMARY KEY, name TEXT, dept_id INTEGER, marks INTEGER);
INSERT INTO students VALUES
  (1, 'Asha', 1, 91), (2, 'Rahul', 2, 64), (3, 'Priya', 1, 78),
  (4, 'Arjun', 3, 55), (5, 'Ananya', 2, 82), (6, 'Kabir', 1, 38);

SELECT d.block, COUNT(*) AS passed, MAX(s.marks) AS best
FROM students s
JOIN departments d ON s.dept_id = d.id
WHERE s.marks >= 40
GROUP BY d.block
ORDER BY best DESC;
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> ┌───────┬────────┬──────┐
> │ block │ passed │ best │
> ├───────┼────────┼──────┤
> │ A     │ 2      │ 91   │
> │ B     │ 3      │ 82   │
> └───────┴────────┴──────┘
> ```

"Only students who passed" is about single rows, so it goes in `WHERE`. "Best block first" is
`ORDER BY`. Kabir has 38, so block A drops from 3 students to 2. The best mark doesn't change,
because Kabir didn't have it.

## Your turn

Now solve the exercise: a report per department. Use the same four steps: tables and join, groups,
check by hand, then the extra conditions.
