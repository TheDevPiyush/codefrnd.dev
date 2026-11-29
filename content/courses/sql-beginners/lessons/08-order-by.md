---
slug: order-by
title: ORDER BY
section: Sorting and shaping results
minutes: 12
exercise: sql1-merit-list
---

A merit list, the cheapest items first, the newest orders on top: most results are more useful in
some order. Without `ORDER BY`, a database is free to return rows in any order it likes. With
it, you decide.

## Sorting by one column

`ORDER BY` goes at the end of the query. `ASC` sorts smallest first (it's the default, so you can
leave it out). `DESC` sorts biggest first.

```sql
CREATE TABLE menu (item TEXT, category TEXT, price INTEGER, veg TEXT);
INSERT INTO menu VALUES
  ('Samosa', 'snack', 15, 'yes'), ('Masala Dosa', 'meal', 60, 'yes'),
  ('Chicken Roll', 'snack', 70, 'no'), ('Chai', 'drink', 12, 'yes'),
  ('Cold Coffee', 'drink', 45, 'yes'), ('Veg Thali', 'meal', 120, 'yes');

SELECT item, price FROM menu ORDER BY price;
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> ┌──────────────┬───────┐
> │     item     │ price │
> ├──────────────┼───────┤
> │ Chai         │ 12    │
> │ Samosa       │ 15    │
> │ Cold Coffee  │ 45    │
> │ Masala Dosa  │ 60    │
> │ Chicken Roll │ 70    │
> │ Veg Thali    │ 120   │
> └──────────────┴───────┘
> ```

Now add `DESC` after `price` and run it again. The Veg Thali jumps to the top.

## Sorting text

Text sorts in alphabetical order, A to Z with `ASC`, Z to A with `DESC`.

```sql
CREATE TABLE students (id INTEGER, name TEXT, city TEXT, marks INTEGER);
INSERT INTO students VALUES
  (1, 'Asha', 'Pune', 91), (2, 'Rahul', 'Delhi', 64), (3, 'Priya', 'Mumbai', 78),
  (4, 'Arjun', 'Pune', 64), (5, 'Ananya', 'Nagpur', 82), (6, 'Kabir', 'Delhi', 91);

SELECT name, city FROM students ORDER BY name;
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> ┌────────┬────────┐
> │  name  │  city  │
> ├────────┼────────┤
> │ Ananya │ Nagpur │
> │ Arjun  │ Pune   │
> │ Asha   │ Pune   │
> │ Kabir  │ Delhi  │
> │ Priya  │ Mumbai │
> │ Rahul  │ Delhi  │
> └────────┴────────┘
> ```

## Breaking ties with a second column

Asha and Kabir both have 91. Rahul and Arjun both have 64. Who comes first? Without a rule, it's
up to the database. Add a second column to `ORDER BY`: it's only used when the first one ties.

```sql
CREATE TABLE students (id INTEGER, name TEXT, city TEXT, marks INTEGER);
INSERT INTO students VALUES
  (1, 'Asha', 'Pune', 91), (2, 'Rahul', 'Delhi', 64), (3, 'Priya', 'Mumbai', 78),
  (4, 'Arjun', 'Pune', 64), (5, 'Ananya', 'Nagpur', 82), (6, 'Kabir', 'Delhi', 91);

SELECT name, marks FROM students ORDER BY marks DESC, name ASC;
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> ┌────────┬───────┐
> │  name  │ marks │
> ├────────┼───────┤
> │ Asha   │ 91    │
> │ Kabir  │ 91    │
> │ Ananya │ 82    │
> │ Priya  │ 78    │
> │ Arjun  │ 64    │
> │ Rahul  │ 64    │
> └────────┴───────┘
> ```

Highest marks first, and among equal marks, alphabetical. Each column in `ORDER BY` gets its own
`ASC` or `DESC`.

## WHERE and ORDER BY together

The parts of a query always go in the same order: `SELECT`, `FROM`, `WHERE`, then `ORDER BY`.
Filter first, then sort what's left.

```sql
CREATE TABLE students (id INTEGER, name TEXT, city TEXT, marks INTEGER);
INSERT INTO students VALUES
  (1, 'Asha', 'Pune', 91), (2, 'Rahul', 'Delhi', 64), (3, 'Priya', 'Mumbai', 78),
  (4, 'Arjun', 'Pune', 64), (5, 'Ananya', 'Nagpur', 82), (6, 'Kabir', 'Delhi', 91);

SELECT name, marks FROM students
WHERE city IN ('Pune', 'Delhi')
ORDER BY marks DESC, name;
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
> │ Kabir │ 91    │
> │ Arjun │ 64    │
> │ Rahul │ 64    │
> └───────┴───────┘
> ```

## Your turn

Now solve the exercise: make the class merit list, highest marks first, with ties broken by name.
