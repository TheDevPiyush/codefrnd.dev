---
slug: left-join
title: LEFT JOIN
section: Joining tables
minutes: 14
exercise: sql1-no-orders
---

`JOIN` drops rows that have no match. Usually that's what you want. But some questions are about
exactly those rows: "which customers have never ordered?", "which students haven't submitted?".
For these, you need `LEFT JOIN`.

## Keeping every row from the left table

`LEFT JOIN` keeps **every** row of the first (left) table. When there's a match in the second
table, it fills in those columns. When there isn't, it fills them with `NULL`.

```sql
CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT, city TEXT);
INSERT INTO customers VALUES
  (1, 'Asha', 'Pune'), (2, 'Rahul', 'Delhi'), (3, 'Priya', 'Mumbai'), (4, 'Kabir', 'Pune');

CREATE TABLE orders (id INTEGER PRIMARY KEY, customer_id INTEGER, item TEXT, qty INTEGER, price INTEGER);
INSERT INTO orders VALUES
  (1, 1, 'Chai', 2, 12), (2, 2, 'Samosa', 4, 15), (3, 1, 'Samosa', 1, 15),
  (4, 3, 'Cold Coffee', 1, 45), (5, 2, 'Chai', 3, 12), (6, 1, 'Veg Thali', 1, 120);

SELECT c.name, o.item
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id
ORDER BY c.name;
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> ┌───────┬─────────────┐
> │ name  │    item     │
> ├───────┼─────────────┤
> │ Asha  │ Chai        │
> │ Asha  │ Samosa      │
> │ Asha  │ Veg Thali   │
> │ Kabir │             │
> │ Priya │ Cold Coffee │
> │ Rahul │ Chai        │
> │ Rahul │ Samosa      │
> └───────┴─────────────┘
> ```

Kabir is here now, with an empty `item`. Change `LEFT JOIN` to `JOIN` and run it again: he
disappears.

Notice that `customers` comes first this time. The table you want to keep **all** of goes on the
left, right after `FROM`.

## Finding what's missing

The empty side is `NULL`, so `IS NULL` finds the rows that had no match.

```sql
CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT, city TEXT);
INSERT INTO customers VALUES
  (1, 'Asha', 'Pune'), (2, 'Rahul', 'Delhi'), (3, 'Priya', 'Mumbai'), (4, 'Kabir', 'Pune');

CREATE TABLE orders (id INTEGER PRIMARY KEY, customer_id INTEGER, item TEXT, qty INTEGER, price INTEGER);
INSERT INTO orders VALUES
  (1, 1, 'Chai', 2, 12), (2, 2, 'Samosa', 4, 15), (3, 1, 'Samosa', 1, 15),
  (4, 3, 'Cold Coffee', 1, 45), (5, 2, 'Chai', 3, 12), (6, 1, 'Veg Thali', 1, 120);

SELECT c.name
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id
WHERE o.id IS NULL;
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> ┌───────┐
> │ name  │
> ├───────┤
> │ Kabir │
> └───────┘
> ```

This pattern, `LEFT JOIN` then `WHERE ... IS NULL`, is the standard way to ask "who has none?".

## Counting with zeros

With a normal join, a customer with no orders doesn't appear in the counts at all. With
`LEFT JOIN` and `COUNT(o.id)`, they appear with 0. (`COUNT(o.id)` skips `NULL`, so it counts
only real orders. `COUNT(*)` would count Kabir's empty row as 1.)

```sql
CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT, city TEXT);
INSERT INTO customers VALUES
  (1, 'Asha', 'Pune'), (2, 'Rahul', 'Delhi'), (3, 'Priya', 'Mumbai'), (4, 'Kabir', 'Pune');

CREATE TABLE orders (id INTEGER PRIMARY KEY, customer_id INTEGER, item TEXT, qty INTEGER, price INTEGER);
INSERT INTO orders VALUES
  (1, 1, 'Chai', 2, 12), (2, 2, 'Samosa', 4, 15), (3, 1, 'Samosa', 1, 15),
  (4, 3, 'Cold Coffee', 1, 45), (5, 2, 'Chai', 3, 12), (6, 1, 'Veg Thali', 1, 120);

SELECT c.name, COUNT(o.id) AS orders
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id
GROUP BY c.name
ORDER BY orders DESC, c.name;
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> ┌───────┬────────┐
> │ name  │ orders │
> ├───────┼────────┤
> │ Asha  │ 3      │
> │ Rahul │ 2      │
> │ Priya │ 1      │
> │ Kabir │ 0      │
> └───────┴────────┘
> ```

Change `COUNT(o.id)` to `COUNT(*)` and see Kabir's count wrongly become 1.

## Your turn

Now solve the exercise: find the customers who have never placed an order.
