---
slug: where
title: WHERE
section: Filtering rows
minutes: 13
exercise: sql1-passed
---

A college has thousands of students. "Show me everyone" is rarely the question. "Show me the
students who failed" or "the students from Pune" is. `WHERE` keeps only the rows you ask for.

## Keeping only some rows

`WHERE` goes after `FROM`. It's followed by a condition, and only rows where the condition is true
are kept.

```sql
CREATE TABLE students (id INTEGER, name TEXT, city TEXT, marks INTEGER);
INSERT INTO students VALUES
  (1, 'Asha', 'Pune', 91), (2, 'Rahul', 'Delhi', 34),
  (3, 'Priya', 'Pune', 78), (4, 'Arjun', 'Jaipur', 55);

SELECT name, marks FROM students WHERE marks >= 60;
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> ┌───────┬───────┐
> │ name  │ marks │
> ├───────┼───────┤
> │ Asha  │ 91    │
> │ Priya │ 78    │
> └───────┴───────┘
> ```

Change `60` to `40` and run it again. Arjun appears too.

## The comparison signs

| Sign | Means                    |
| ---- | ------------------------ |
| `=`  | is equal to              |
| `<>` | is not equal to          |
| `<`  | is less than             |
| `>`  | is greater than          |
| `<=` | is less than or equal to |
| `>=` | is greater than or equal |

Note that SQL uses a single `=` to compare. (Many other languages use `==`. SQL also accepts `!=`
for "not equal", but `<>` is the standard one.)

## Matching text

To compare with text, put the text in single quotes.

```sql
CREATE TABLE students (id INTEGER, name TEXT, city TEXT, marks INTEGER);
INSERT INTO students VALUES
  (1, 'Asha', 'Pune', 91), (2, 'Rahul', 'Delhi', 34),
  (3, 'Priya', 'Pune', 78), (4, 'Arjun', 'Jaipur', 55);

SELECT name FROM students WHERE city = 'Pune';
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> ┌───────┐
> │ name  │
> ├───────┤
> │ Asha  │
> │ Priya │
> └───────┘
> ```

`=` on text is exact. `'pune'` with a small `p` matches nothing here, and neither does `'Pune '`
with a space at the end.

Without quotes, SQL thinks `Pune` is a column name and says `no such column: Pune`.

## Everyone except

`<>` keeps every row that doesn't match.

```sql
CREATE TABLE students (id INTEGER, name TEXT, city TEXT, marks INTEGER);
INSERT INTO students VALUES
  (1, 'Asha', 'Pune', 91), (2, 'Rahul', 'Delhi', 34),
  (3, 'Priya', 'Pune', 78), (4, 'Arjun', 'Jaipur', 55);

SELECT name, city FROM students WHERE city <> 'Pune';
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> ┌───────┬────────┐
> │ name  │  city  │
> ├───────┼────────┤
> │ Rahul │ Delhi  │
> │ Arjun │ Jaipur │
> └───────┴────────┘
> ```

If no row matches, the result is simply empty, and nothing is shown. That's not an error.

## Your turn

Now solve the exercise: show the names and marks of the students who passed.
