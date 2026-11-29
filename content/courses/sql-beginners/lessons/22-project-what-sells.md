---
slug: project-what-sells
title: "Project: what sells in the shop"
section: Putting it together
minutes: 20
exercise: sql1-best-sellers
---

The shop owner has a question: "Which city's customers spend the most, and how much do they spend
per order?" Let's answer it with the same steps as last time, then look at the mistakes that
quietly give wrong answers.

## Step 1: tables and the join

Cities are in `customers`, money is in `orders`. Join them and look at the wide table.

```sql
CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT, city TEXT);
INSERT INTO customers VALUES
  (1, 'Asha', 'Pune'), (2, 'Rahul', 'Delhi'), (3, 'Priya', 'Mumbai'), (4, 'Kabir', 'Pune');

CREATE TABLE orders (id INTEGER PRIMARY KEY, customer_id INTEGER, item TEXT, qty INTEGER, price INTEGER);
INSERT INTO orders VALUES
  (1, 1, 'Chai', 2, 12), (2, 2, 'Samosa', 4, 15), (3, 1, 'Samosa', 1, 15),
  (4, 3, 'Cold Coffee', 1, 45), (5, 2, 'Chai', 3, 12), (6, 1, 'Veg Thali', 1, 120);

SELECT c.name, c.city, o.item, o.qty * o.price AS amount
FROM orders o
JOIN customers c ON o.customer_id = c.id;
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> ┌───────┬────────┬─────────────┬────────┐
> │ name  │  city  │    item     │ amount │
> ├───────┼────────┼─────────────┼────────┤
> │ Asha  │ Pune   │ Chai        │ 24     │
> │ Rahul │ Delhi  │ Samosa      │ 60     │
> │ Asha  │ Pune   │ Samosa      │ 15     │
> │ Priya │ Mumbai │ Cold Coffee │ 45     │
> │ Rahul │ Delhi  │ Chai        │ 36     │
> │ Asha  │ Pune   │ Veg Thali   │ 120    │
> └───────┴────────┴─────────────┴────────┘
> ```

## Step 2: groups and numbers

"For each city" is the group. "Spend the most" is a total, `SUM`. "Per order" is an average,
`AVG`, rounded for people to read. "The most" first means sorting by the total, highest first.

```sql
CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT, city TEXT);
INSERT INTO customers VALUES
  (1, 'Asha', 'Pune'), (2, 'Rahul', 'Delhi'), (3, 'Priya', 'Mumbai'), (4, 'Kabir', 'Pune');

CREATE TABLE orders (id INTEGER PRIMARY KEY, customer_id INTEGER, item TEXT, qty INTEGER, price INTEGER);
INSERT INTO orders VALUES
  (1, 1, 'Chai', 2, 12), (2, 2, 'Samosa', 4, 15), (3, 1, 'Samosa', 1, 15),
  (4, 3, 'Cold Coffee', 1, 45), (5, 2, 'Chai', 3, 12), (6, 1, 'Veg Thali', 1, 120);

SELECT c.city,
       SUM(o.qty * o.price) AS total,
       ROUND(AVG(o.qty * o.price), 2) AS per_order
FROM orders o
JOIN customers c ON o.customer_id = c.id
GROUP BY c.city
ORDER BY total DESC;
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> ┌────────┬───────┬───────────┐
> │  city  │ total │ per_order │
> ├────────┼───────┼───────────┤
> │ Pune   │ 159   │ 53.0      │
> │ Delhi  │ 96    │ 48.0      │
> │ Mumbai │ 45    │ 45.0      │
> └────────┴───────┴───────────┘
> ```

Check Pune by hand: Asha's orders are 24, 15 and 120. That's 159 in total, and 159 / 3 = 53.0 per
order. It matches.

## Mistakes that don't cause errors

The worst mistakes are the ones where SQL happily gives you an answer. Look out for these:

- **A column in SELECT that isn't grouped.** `SELECT c.city, o.item, SUM(...) ... GROUP BY c.city`
  runs in SQLite, but `item` is just one random item from the group. It means nothing.
- **The wrong join condition.** `ON o.id = c.id` instead of `ON o.customer_id = c.id` still runs,
  but it matches order 1 with customer 1, order 2 with customer 2, and so on. Nonsense, with no
  error.
- **`WHERE` instead of `HAVING`, or the other way round.** Conditions on single rows go in
  `WHERE`. Conditions on totals and counts go in `HAVING`.
- **`COUNT(*)` with a `LEFT JOIN`.** It counts the empty match as 1. Use `COUNT(column)`.

The cure is always the same: look at the wide table first, and check one group by hand.

## Where to go from here

You can now answer real questions about real data: pick, filter, sort, count, group, join and
change it. That's most of what people use SQL for every day.

What comes next:

- **Practice.** The SQL drills use a college, a shop and a train booking system. A few a day will
  make all of this automatic.
- **SQL, the Next Step.** Queries inside queries, `CASE`, more kinds of joins, window functions for
  rankings and running totals, and how to design tables well.

## Your turn

Now solve the last exercise: find the shop's three best-selling items by the money they brought in.
