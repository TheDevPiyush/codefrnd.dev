---
slug: in-between-like
title: IN, BETWEEN, LIKE
section: Filtering rows
minutes: 14
exercise: sql1-find-students
---

Some conditions come up so often that SQL has short ways to write them: "one of these values", "in
this range", and "looks like this pattern".

## IN: one of a list

Instead of `city = 'Pune' OR city = 'Mumbai' OR city = 'Nagpur'`, write the list once with `IN`.

```sql
CREATE TABLE students (id INTEGER, name TEXT, city TEXT, marks INTEGER);
INSERT INTO students VALUES
  (1, 'Asha', 'Pune', 91), (2, 'Rahul', 'Delhi', 34), (3, 'Priya', 'Mumbai', 78),
  (4, 'Arjun', 'Jaipur', 55), (5, 'Ananya', 'Nagpur', 82), (6, 'Kabir', 'Delhi', 67);

SELECT name, city FROM students WHERE city IN ('Pune', 'Mumbai', 'Nagpur');
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> ┌────────┬────────┐
> │  name  │  city  │
> ├────────┼────────┤
> │ Asha   │ Pune   │
> │ Priya  │ Mumbai │
> │ Ananya │ Nagpur │
> └────────┴────────┘
> ```

`NOT IN` gives the opposite: everyone whose city isn't in the list.

## BETWEEN: a range

`BETWEEN a AND b` keeps values from `a` to `b`, **including** both ends.

```sql
CREATE TABLE students (id INTEGER, name TEXT, city TEXT, marks INTEGER);
INSERT INTO students VALUES
  (1, 'Asha', 'Pune', 91), (2, 'Rahul', 'Delhi', 34), (3, 'Priya', 'Mumbai', 78),
  (4, 'Arjun', 'Jaipur', 55), (5, 'Ananya', 'Nagpur', 82), (6, 'Kabir', 'Delhi', 67);

SELECT name, marks FROM students WHERE marks BETWEEN 60 AND 82;
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> ┌────────┬───────┐
> │  name  │ marks │
> ├────────┼───────┤
> │ Priya  │ 78    │
> │ Ananya │ 82    │
> │ Kabir  │ 67    │
> └────────┴───────┘
> ```

Ananya has exactly 82, and she's in, because `BETWEEN` includes the ends. It's the same as
`marks >= 60 AND marks <= 82`.

## LIKE: matching a pattern

`LIKE` matches text against a pattern with two special characters:

- `%` means "any number of characters, even none".
- `_` means "exactly one character".

| Pattern   | Matches                 |
| --------- | ----------------------- |
| `'A%'`    | starts with A           |
| `'%a'`    | ends with a             |
| `'%ab%'`  | has `ab` anywhere in it |
| `'_____'` | exactly 5 characters    |

```sql
CREATE TABLE students (id INTEGER, name TEXT, city TEXT, marks INTEGER);
INSERT INTO students VALUES
  (1, 'Asha', 'Pune', 91), (2, 'Rahul', 'Delhi', 34), (3, 'Priya', 'Mumbai', 78),
  (4, 'Arjun', 'Jaipur', 55), (5, 'Ananya', 'Nagpur', 82), (6, 'Kabir', 'Delhi', 67);

SELECT name FROM students WHERE name LIKE 'A%';
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> ┌────────┐
> │  name  │
> ├────────┤
> │ Asha   │
> │ Arjun  │
> │ Ananya │
> └────────┘
> ```

Try `'%a'` (names ending in a), then `'_____'` (names with exactly 5 letters).

In SQLite, the database this course uses, `LIKE` ignores capital letters for English letters:
`'a%'` matches `Asha` too. Other databases can behave differently, so don't rely on it.

## Putting them together

These all work with `AND` and `OR`, like any other condition.

```sql
CREATE TABLE students (id INTEGER, name TEXT, city TEXT, marks INTEGER);
INSERT INTO students VALUES
  (1, 'Asha', 'Pune', 91), (2, 'Rahul', 'Delhi', 34), (3, 'Priya', 'Mumbai', 78),
  (4, 'Arjun', 'Jaipur', 55), (5, 'Ananya', 'Nagpur', 82), (6, 'Kabir', 'Delhi', 67);

SELECT name, city, marks FROM students
WHERE city NOT IN ('Delhi') AND marks BETWEEN 50 AND 80;
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> ┌───────┬────────┬───────┐
> │ name  │  city  │ marks │
> ├───────┼────────┼───────┤
> │ Priya │ Mumbai │ 78    │
> │ Arjun │ Jaipur │ 55    │
> └───────┴────────┴───────┘
> ```

## Your turn

Now solve the exercise: find students from a few given cities whose names start with A.
