---
slug: functions-on-values
title: Functions on values
section: Sorting and shaping results
minutes: 14
exercise: sql1-short-codes
---

SQL has built-in **functions** that change a value: make text capital, cut a piece out of it,
round a number. You give them a value in brackets, and they give back a new one, row by row.

## Changing text

`UPPER` and `LOWER` change capital letters. `LENGTH` counts characters.

```sql
CREATE TABLE students (id INTEGER, name TEXT, city TEXT, marks INTEGER);
INSERT INTO students VALUES
  (1, 'Asha', 'Pune', 91), (2, 'Rahul', 'Delhi', 64), (3, 'Priya', 'Mumbai', 78),
  (4, 'Arjun', 'Pune', 64), (5, 'Ananya', 'Nagpur', 82), (6, 'Kabir', 'Delhi', 91);

SELECT UPPER(name) AS loud, LOWER(city) AS quiet, LENGTH(name) AS letters
FROM students
WHERE city = 'Pune';
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> ┌───────┬───────┬─────────┐
> │ loud  │ quiet │ letters │
> ├───────┼───────┼─────────┤
> │ ASHA  │ pune  │ 4       │
> │ ARJUN │ pune  │ 5       │
> └───────┴───────┴─────────┘
> ```

## Cutting out a piece: SUBSTR

`SUBSTR(text, start, length)` gives `length` characters, starting at position `start`. In SQL,
positions start at **1**, not 0.

```sql
CREATE TABLE students (roll TEXT, name TEXT);
INSERT INTO students VALUES ('2024CS017', 'Asha'), ('2023ME104', 'Rahul');

SELECT name, SUBSTR(roll, 1, 4) AS year, SUBSTR(roll, 5, 2) AS branch FROM students;
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> ┌───────┬──────┬────────┐
> │ name  │ year │ branch │
> ├───────┼──────┼────────┤
> │ Asha  │ 2024 │ CS     │
> │ Rahul │ 2023 │ ME     │
> └───────┴──────┴────────┘
> ```

## Rounding numbers

`ROUND(number, places)` rounds to that many decimal places. `ABS` removes the minus sign.

```sql
CREATE TABLE readings (city TEXT, temp REAL);
INSERT INTO readings VALUES ('Leh', -8.46), ('Pune', 31.25), ('Shimla', 4.5);

SELECT city, ROUND(temp, 1) AS temp, ABS(temp) AS distance_from_zero FROM readings;
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> ┌────────┬──────┬────────────────────┐
> │  city  │ temp │ distance_from_zero │
> ├────────┼──────┼────────────────────┤
> │ Leh    │ -8.5 │ 8.46               │
> │ Pune   │ 31.3 │ 31.25              │
> │ Shimla │ 4.5  │ 4.5                │
> └────────┴──────┴────────────────────┘
> ```

## Functions anywhere

A function works anywhere a value does: in `SELECT`, in `WHERE` and in `ORDER BY`.

```sql
CREATE TABLE students (id INTEGER, name TEXT, city TEXT, marks INTEGER);
INSERT INTO students VALUES
  (1, 'Asha', 'Pune', 91), (2, 'Rahul', 'Delhi', 64), (3, 'Priya', 'Mumbai', 78),
  (4, 'Arjun', 'Pune', 64), (5, 'Ananya', 'Nagpur', 82), (6, 'Kabir', 'Delhi', 91);

SELECT name FROM students
WHERE LENGTH(name) <= 5
ORDER BY LENGTH(name), name;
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
> │ Arjun │
> │ Kabir │
> │ Priya │
> │ Rahul │
> └───────┘
> ```

Short names only, shortest first. You can also put functions inside each other:
`UPPER(SUBSTR(name, 1, 3))` gives the first three letters in capitals.

## Your turn

Now solve the exercise: make a short code for each menu item from the first three letters of its
name, in capitals.
