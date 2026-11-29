---
slug: count
title: COUNT
section: Summarising data
minutes: 13
exercise: sql1-order-stats
---

So far, every query gave back rows from the table. Now you'll ask questions about the table as a
whole: "how many orders today?", "what's the average marks?". The answer is one row, worked out from
many. Functions that do this are called **aggregate** functions. `COUNT` is the first.

## COUNT(*): how many rows

```sql
CREATE TABLE orders (id INTEGER, customer TEXT, item TEXT, qty INTEGER, price INTEGER);
INSERT INTO orders VALUES
  (1, 'Asha', 'Chai', 2, 12), (2, 'Rahul', 'Samosa', 4, 15), (3, 'Asha', 'Samosa', 1, 15),
  (4, 'Priya', 'Cold Coffee', 1, 45), (5, 'Rahul', 'Chai', 3, 12), (6, 'Asha', 'Veg Thali', 1, 120);

SELECT COUNT(*) AS orders FROM orders;
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> ┌────────┐
> │ orders │
> ├────────┤
> │ 6      │
> └────────┘
> ```

Six rows went in, one number came out.

## Counting with WHERE

`WHERE` filters first, then `COUNT` counts what's left.

```sql
CREATE TABLE orders (id INTEGER, customer TEXT, item TEXT, qty INTEGER, price INTEGER);
INSERT INTO orders VALUES
  (1, 'Asha', 'Chai', 2, 12), (2, 'Rahul', 'Samosa', 4, 15), (3, 'Asha', 'Samosa', 1, 15),
  (4, 'Priya', 'Cold Coffee', 1, 45), (5, 'Rahul', 'Chai', 3, 12), (6, 'Asha', 'Veg Thali', 1, 120);

SELECT COUNT(*) AS asha_orders FROM orders WHERE customer = 'Asha';
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> ┌─────────────┐
> │ asha_orders │
> ├─────────────┤
> │ 3           │
> └─────────────┘
> ```

## COUNT(column) skips NULL

`COUNT(*)` counts rows. `COUNT(column)` counts only the rows where that column isn't `NULL`.

```sql
CREATE TABLE customers (id INTEGER, name TEXT, phone TEXT);
INSERT INTO customers VALUES
  (1, 'Asha', '98765 43210'), (2, 'Rahul', NULL), (3, 'Priya', '91234 56789'), (4, 'Kabir', NULL);

SELECT COUNT(*) AS customers, COUNT(phone) AS with_phone FROM customers;
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> ┌───────────┬────────────┐
> │ customers │ with_phone │
> ├───────────┼────────────┤
> │ 4         │ 2          │
> └───────────┴────────────┘
> ```

## COUNT(DISTINCT column): how many different

Put `DISTINCT` inside the brackets to count different values, not rows.

```sql
CREATE TABLE orders (id INTEGER, customer TEXT, item TEXT, qty INTEGER, price INTEGER);
INSERT INTO orders VALUES
  (1, 'Asha', 'Chai', 2, 12), (2, 'Rahul', 'Samosa', 4, 15), (3, 'Asha', 'Samosa', 1, 15),
  (4, 'Priya', 'Cold Coffee', 1, 45), (5, 'Rahul', 'Chai', 3, 12), (6, 'Asha', 'Veg Thali', 1, 120);

SELECT COUNT(DISTINCT customer) AS customers, COUNT(DISTINCT item) AS items FROM orders;
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> ┌───────────┬───────┐
> │ customers │ items │
> ├───────────┼───────┤
> │ 3         │ 4     │
> └───────────┴───────┘
> ```

Six orders, but only three different customers and four different items.

## Your turn

Now solve the exercise: show how many orders there are and how many different customers placed
them, in one row.
