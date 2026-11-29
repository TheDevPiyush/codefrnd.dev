---
slug: having
title: HAVING
section: Summarising data
minutes: 13
exercise: sql1-regulars
---

"Which customers ordered 3 or more times?" You can count orders per customer with `GROUP BY`. But
how do you keep only some of the groups? Not with `WHERE`, as you'll see. You need `HAVING`.

## WHERE can't see groups

`WHERE` runs **before** grouping. It looks at single rows, so it can't ask about `COUNT(*)`,
which only exists after the rows are grouped. Try it and SQL stops you:

```text
misuse of aggregate: COUNT()
```

## HAVING filters groups

`HAVING` works like `WHERE`, but **after** grouping, on the groups. It goes right after
`GROUP BY`.

```sql
CREATE TABLE orders (id INTEGER, customer TEXT, item TEXT, qty INTEGER, price INTEGER);
INSERT INTO orders VALUES
  (1, 'Asha', 'Chai', 2, 12), (2, 'Rahul', 'Samosa', 4, 15), (3, 'Asha', 'Samosa', 1, 15),
  (4, 'Priya', 'Cold Coffee', 1, 45), (5, 'Rahul', 'Chai', 3, 12), (6, 'Asha', 'Veg Thali', 1, 120);

SELECT customer, COUNT(*) AS orders
FROM orders
GROUP BY customer
HAVING COUNT(*) >= 2;
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> ┌──────────┬────────┐
> │ customer │ orders │
> ├──────────┼────────┤
> │ Asha     │ 3      │
> │ Rahul    │ 2      │
> └──────────┴────────┘
> ```

Priya had only one order, so her group was dropped.

## WHERE and HAVING together

They do different jobs, so you often use both. `WHERE` throws away rows before grouping, `HAVING`
throws away groups after.

```sql
CREATE TABLE orders (id INTEGER, customer TEXT, item TEXT, qty INTEGER, price INTEGER);
INSERT INTO orders VALUES
  (1, 'Asha', 'Chai', 2, 12), (2, 'Rahul', 'Samosa', 4, 15), (3, 'Asha', 'Samosa', 1, 15),
  (4, 'Priya', 'Cold Coffee', 1, 45), (5, 'Rahul', 'Chai', 3, 12), (6, 'Asha', 'Veg Thali', 1, 120);

SELECT customer, SUM(qty * price) AS spent_on_snacks
FROM orders
WHERE item IN ('Samosa', 'Chai')
GROUP BY customer
HAVING SUM(qty * price) > 30;
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> ┌──────────┬─────────────────┐
> │ customer │ spent_on_snacks │
> ├──────────┼─────────────────┤
> │ Asha     │ 39              │
> │ Rahul    │ 96              │
> └──────────┴─────────────────┘
> ```

Step by step: `WHERE` keeps only Samosa and Chai orders. `GROUP BY` makes a pile per customer.
`HAVING` keeps the customers who spent more than 30 on them. Asha spent 2 x 12 + 15 = 39, Rahul
4 x 15 + 3 x 12 = 96.

## The order SQL works in

You write a query in one order, but SQL works through it in another:

1. `FROM`: which table
2. `WHERE`: which rows
3. `GROUP BY`: which piles
4. `HAVING`: which piles to keep
5. `SELECT`: which columns to show
6. `ORDER BY`: in what order
7. `LIMIT`: how many

When a query gives a strange answer, walk through it in this order, and the mistake usually shows
itself.

## Your turn

Now solve the exercise: find the shop's regulars, the customers with 3 or more orders.
