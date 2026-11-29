---
slug: sum-avg-min-max
title: SUM, AVG, MIN, MAX
section: Summarising data
minutes: 13
exercise: sql1-shop-summary
---

`COUNT` answers "how many". Four more aggregate functions answer "how much": `SUM` adds up,
`AVG` finds the average, `MIN` and `MAX` find the smallest and the largest.

## Adding up and averaging

```sql
CREATE TABLE students (id INTEGER, name TEXT, city TEXT, marks INTEGER);
INSERT INTO students VALUES
  (1, 'Asha', 'Pune', 91), (2, 'Rahul', 'Delhi', 64), (3, 'Priya', 'Mumbai', 78),
  (4, 'Arjun', 'Pune', 64), (5, 'Ananya', 'Nagpur', 82), (6, 'Kabir', 'Delhi', 91);

SELECT SUM(marks) AS total, AVG(marks) AS average FROM students;
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> ┌───────┬──────────────────┐
> │ total │     average      │
> ├───────┼──────────────────┤
> │ 470   │ 78.3333333333333 │
> └───────┴──────────────────┘
> ```

The marks are whole numbers, but the average isn't. `AVG` always gives a decimal, and it shows
every digit it has. That's ugly in a report, so round it.

## Rounding an average

Put `AVG` inside `ROUND`: the average is worked out first, then rounded.

```sql
CREATE TABLE students (id INTEGER, name TEXT, city TEXT, marks INTEGER);
INSERT INTO students VALUES
  (1, 'Asha', 'Pune', 91), (2, 'Rahul', 'Delhi', 64), (3, 'Priya', 'Mumbai', 78),
  (4, 'Arjun', 'Pune', 64), (5, 'Ananya', 'Nagpur', 82), (6, 'Kabir', 'Delhi', 91);

SELECT ROUND(AVG(marks), 2) AS average FROM students WHERE city = 'Pune';
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> ┌─────────┐
> │ average │
> ├─────────┤
> │ 77.5    │
> └─────────┘
> ```

## The smallest and the largest

`MIN` and `MAX` work on numbers and on text (where they use alphabetical order).

```sql
CREATE TABLE menu (item TEXT, category TEXT, price INTEGER, veg TEXT);
INSERT INTO menu VALUES
  ('Samosa', 'snack', 15, 'yes'), ('Masala Dosa', 'meal', 60, 'yes'),
  ('Chicken Roll', 'snack', 70, 'no'), ('Chai', 'drink', 12, 'yes'),
  ('Cold Coffee', 'drink', 45, 'yes'), ('Veg Thali', 'meal', 120, 'yes');

SELECT MIN(price) AS cheapest, MAX(price) AS dearest, MIN(item) AS first_item FROM menu;
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> ┌──────────┬─────────┬────────────┐
> │ cheapest │ dearest │ first_item │
> ├──────────┼─────────┼────────────┤
> │ 12       │ 120     │ Chai       │
> └──────────┴─────────┴────────────┘
> ```

Careful: `MAX(price)` tells you the highest price, not which item has it. To get the item too,
sort and use `LIMIT 1`, as in lesson 9.

## Maths inside the function

You can aggregate a calculated value. The money from each order is `qty * price`, so the total
money is the sum of that.

```sql
CREATE TABLE orders (id INTEGER, customer TEXT, item TEXT, qty INTEGER, price INTEGER);
INSERT INTO orders VALUES
  (1, 'Asha', 'Chai', 2, 12), (2, 'Rahul', 'Samosa', 4, 15), (3, 'Asha', 'Samosa', 1, 15),
  (4, 'Priya', 'Cold Coffee', 1, 45), (5, 'Rahul', 'Chai', 3, 12), (6, 'Asha', 'Veg Thali', 1, 120);

SELECT SUM(qty * price) AS revenue, SUM(qty) AS items_sold FROM orders;
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> ┌─────────┬────────────┐
> │ revenue │ items_sold │
> ├─────────┼────────────┤
> │ 300     │ 12         │
> └─────────┴────────────┘
> ```

## Your turn

Now solve the exercise: a one-row summary of the shop's orders: total revenue, average order value,
and the smallest and largest order.
