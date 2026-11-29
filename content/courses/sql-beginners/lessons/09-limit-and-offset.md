---
slug: limit-and-offset
title: LIMIT and OFFSET
section: Sorting and shaping results
minutes: 11
exercise: sql1-top-three
---

A shopping site doesn't show you all ten thousand products at once. It shows the first 20, and a
"next page" button. `LIMIT` and `OFFSET` are how that works.

## LIMIT: only the first few rows

`LIMIT n` keeps only the first `n` rows of the result. It goes at the very end.

```sql
CREATE TABLE menu (item TEXT, category TEXT, price INTEGER, veg TEXT);
INSERT INTO menu VALUES
  ('Samosa', 'snack', 15, 'yes'), ('Masala Dosa', 'meal', 60, 'yes'),
  ('Chicken Roll', 'snack', 70, 'no'), ('Chai', 'drink', 12, 'yes'),
  ('Cold Coffee', 'drink', 45, 'yes'), ('Veg Thali', 'meal', 120, 'yes');

SELECT item, price FROM menu ORDER BY price DESC LIMIT 2;
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> ┌──────────────┬───────┐
> │     item     │ price │
> ├──────────────┼───────┤
> │ Veg Thali    │ 120   │
> │ Chicken Roll │ 70    │
> └──────────────┴───────┘
> ```

The two most expensive items. Change it to `LIMIT 1` to get only the most expensive.

## LIMIT needs ORDER BY

"The first 2 rows" only means something if the rows are in an order you chose. Without
`ORDER BY`, `LIMIT 2` gives you some 2 rows, and they might change as the table grows. So for
"top" and "bottom" questions, always sort first.

```sql
CREATE TABLE menu (item TEXT, category TEXT, price INTEGER, veg TEXT);
INSERT INTO menu VALUES
  ('Samosa', 'snack', 15, 'yes'), ('Masala Dosa', 'meal', 60, 'yes'),
  ('Chicken Roll', 'snack', 70, 'no'), ('Chai', 'drink', 12, 'yes'),
  ('Cold Coffee', 'drink', 45, 'yes'), ('Veg Thali', 'meal', 120, 'yes');

SELECT item, price FROM menu ORDER BY price LIMIT 3;
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> ┌─────────────┬───────┐
> │    item     │ price │
> ├─────────────┼───────┤
> │ Chai        │ 12    │
> │ Samosa      │ 15    │
> │ Cold Coffee │ 45    │
> └─────────────┴───────┘
> ```

Same table, sorted the other way: now `LIMIT 3` gives the three cheapest.

## OFFSET: skip some rows first

`OFFSET n` skips the first `n` rows, then `LIMIT` takes the next ones. With 2 items per page,
page 1 is `LIMIT 2 OFFSET 0`, page 2 is `LIMIT 2 OFFSET 2`, page 3 is `LIMIT 2 OFFSET 4`.

```sql
CREATE TABLE menu (item TEXT, category TEXT, price INTEGER, veg TEXT);
INSERT INTO menu VALUES
  ('Samosa', 'snack', 15, 'yes'), ('Masala Dosa', 'meal', 60, 'yes'),
  ('Chicken Roll', 'snack', 70, 'no'), ('Chai', 'drink', 12, 'yes'),
  ('Cold Coffee', 'drink', 45, 'yes'), ('Veg Thali', 'meal', 120, 'yes');

SELECT item, price FROM menu ORDER BY price LIMIT 2 OFFSET 2;
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> ┌─────────────┬───────┐
> │    item     │ price │
> ├─────────────┼───────┤
> │ Cold Coffee │ 45    │
> │ Masala Dosa │ 60    │
> └─────────────┴───────┘
> ```

That's page 2: the 3rd and 4th cheapest items. Try `OFFSET 4` for page 3.

## The full order of a query

You now know five parts. They always come in this order, and each one is optional except
`SELECT` and `FROM`:

```sql
CREATE TABLE students (id INTEGER, name TEXT, city TEXT, marks INTEGER);
INSERT INTO students VALUES
  (1, 'Asha', 'Pune', 91), (2, 'Rahul', 'Delhi', 64), (3, 'Priya', 'Mumbai', 78),
  (4, 'Arjun', 'Pune', 64), (5, 'Ananya', 'Nagpur', 82), (6, 'Kabir', 'Delhi', 91);

SELECT name, marks
FROM students
WHERE marks < 90
ORDER BY marks DESC
LIMIT 1;
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> ┌────────┬───────┐
> │  name  │ marks │
> ├────────┼───────┤
> │ Ananya │ 82    │
> └────────┴───────┘
> ```

The highest mark below 90. Read the query out loud from top to bottom: it says exactly that.

## Your turn

Now solve the exercise: show the three most expensive items on the menu.
