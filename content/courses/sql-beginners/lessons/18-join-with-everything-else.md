---
slug: join-with-everything-else
title: JOIN with everything else
section: Joining tables
minutes: 15
exercise: sql1-spend-per-customer
---

A join gives you a new, wider table to work with. Everything you've learned still works on it:
`WHERE`, `GROUP BY`, `HAVING`, `ORDER BY` and `LIMIT`. That's when SQL gets really useful.

## JOIN with WHERE

"What did customers from Pune order?" The city is in `customers`, the items are in `orders`. Join
them, then filter.

```sql
CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT, city TEXT);
INSERT INTO customers VALUES
  (1, 'Asha', 'Pune'), (2, 'Rahul', 'Delhi'), (3, 'Priya', 'Mumbai'), (4, 'Kabir', 'Pune');

CREATE TABLE orders (id INTEGER PRIMARY KEY, customer_id INTEGER, item TEXT, qty INTEGER, price INTEGER);
INSERT INTO orders VALUES
  (1, 1, 'Chai', 2, 12), (2, 2, 'Samosa', 4, 15), (3, 1, 'Samosa', 1, 15),
  (4, 3, 'Cold Coffee', 1, 45), (5, 2, 'Chai', 3, 12), (6, 1, 'Veg Thali', 1, 120);

SELECT c.name, o.item, o.qty
FROM orders o
JOIN customers c ON o.customer_id = c.id
WHERE c.city = 'Pune'
ORDER BY c.name, o.item;
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> ┌──────┬───────────┬─────┐
> │ name │   item    │ qty │
> ├──────┼───────────┼─────┤
> │ Asha │ Chai      │ 2   │
> │ Asha │ Samosa    │ 1   │
> │ Asha │ Veg Thali │ 1   │
> └──────┴───────────┴─────┘
> ```

Kabir is also from Pune, but he has no orders, so the join had nothing to show for him.

## JOIN with GROUP BY

"How many orders has each customer placed?" Join to get the names, then group by name.

```sql
CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT, city TEXT);
INSERT INTO customers VALUES
  (1, 'Asha', 'Pune'), (2, 'Rahul', 'Delhi'), (3, 'Priya', 'Mumbai'), (4, 'Kabir', 'Pune');

CREATE TABLE orders (id INTEGER PRIMARY KEY, customer_id INTEGER, item TEXT, qty INTEGER, price INTEGER);
INSERT INTO orders VALUES
  (1, 1, 'Chai', 2, 12), (2, 2, 'Samosa', 4, 15), (3, 1, 'Samosa', 1, 15),
  (4, 3, 'Cold Coffee', 1, 45), (5, 2, 'Chai', 3, 12), (6, 1, 'Veg Thali', 1, 120);

SELECT c.name, COUNT(*) AS orders, SUM(o.qty * o.price) AS spent
FROM orders o
JOIN customers c ON o.customer_id = c.id
GROUP BY c.name
ORDER BY spent DESC;
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> ┌───────┬────────┬───────┐
> │ name  │ orders │ spent │
> ├───────┼────────┼───────┤
> │ Asha  │ 3      │ 159   │
> │ Rahul │ 2      │ 96    │
> │ Priya │ 1      │ 45    │
> └───────┴────────┴───────┘
> ```

## Grouping by city

You can group by any column the join gives you, from either table. Here's the money spent per
city:

```sql
CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT, city TEXT);
INSERT INTO customers VALUES
  (1, 'Asha', 'Pune'), (2, 'Rahul', 'Delhi'), (3, 'Priya', 'Mumbai'), (4, 'Kabir', 'Pune');

CREATE TABLE orders (id INTEGER PRIMARY KEY, customer_id INTEGER, item TEXT, qty INTEGER, price INTEGER);
INSERT INTO orders VALUES
  (1, 1, 'Chai', 2, 12), (2, 2, 'Samosa', 4, 15), (3, 1, 'Samosa', 1, 15),
  (4, 3, 'Cold Coffee', 1, 45), (5, 2, 'Chai', 3, 12), (6, 1, 'Veg Thali', 1, 120);

SELECT c.city, SUM(o.qty * o.price) AS spent
FROM orders o
JOIN customers c ON o.customer_id = c.id
GROUP BY c.city
ORDER BY spent DESC;
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> ┌────────┬───────┐
> │  city  │ spent │
> ├────────┼───────┤
> │ Pune   │ 159   │
> │ Delhi  │ 96    │
> │ Mumbai │ 45    │
> └────────┴───────┘
> ```

## Reading a bigger query

When a query has many parts, read it in the order SQL works through it (from lesson 15): `FROM`
and `JOIN` build one wide table, `WHERE` drops rows, `GROUP BY` makes piles, `HAVING` drops
piles, `SELECT` picks the columns, `ORDER BY` sorts, and `LIMIT` cuts.

If a joined result looks wrong, run it with `SELECT *` and no grouping first. Seeing the wide table
the join built usually shows the problem straight away.

## Your turn

Now solve the exercise: show how much each customer has spent in total, biggest spender first.
