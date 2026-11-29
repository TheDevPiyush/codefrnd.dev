---
slug: inner-join
title: INNER JOIN
section: Joining tables
minutes: 15
exercise: sql1-order-details
---

`JOIN` puts two tables side by side, matching rows through their keys. It's how you get "each
order with the customer's name", even though names and orders live in different tables.

## Your first join

```sql
CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT, city TEXT);
INSERT INTO customers VALUES
  (1, 'Asha', 'Pune'), (2, 'Rahul', 'Delhi'), (3, 'Priya', 'Mumbai'), (4, 'Kabir', 'Pune');

CREATE TABLE orders (id INTEGER PRIMARY KEY, customer_id INTEGER, item TEXT, qty INTEGER, price INTEGER);
INSERT INTO orders VALUES
  (1, 1, 'Chai', 2, 12), (2, 2, 'Samosa', 4, 15), (3, 1, 'Samosa', 1, 15),
  (4, 3, 'Cold Coffee', 1, 45), (5, 2, 'Chai', 3, 12), (6, 1, 'Veg Thali', 1, 120);

SELECT orders.id, customers.name, orders.item
FROM orders
JOIN customers ON orders.customer_id = customers.id;
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> ┌────┬───────┬─────────────┐
> │ id │ name  │    item     │
> ├────┼───────┼─────────────┤
> │ 1  │ Asha  │ Chai        │
> │ 2  │ Rahul │ Samosa      │
> │ 3  │ Asha  │ Samosa      │
> │ 4  │ Priya │ Cold Coffee │
> │ 5  │ Rahul │ Chai        │
> │ 6  │ Asha  │ Veg Thali   │
> └────┴───────┴─────────────┘
> ```

Read it as: take `orders`, and for each order, find the row in `customers` where
`orders.customer_id = customers.id`. Glue the two rows together. Then pick the columns you want.

The `ON` part is the matching rule. It almost always says "this foreign key equals that primary
key".

## table.column

Both tables have a column called `id`. If you just write `id`, SQL doesn't know which one you
mean and says `ambiguous column name: id`. Writing `orders.id` or `customers.id` makes it clear.

For columns that exist in only one table, like `item`, the table name is optional. Many people
write it anyway, so the reader knows where each column comes from.

## Short names for tables

Typing `customers.` again and again gets long. Give each table a short name right after it, and
use that instead.

```sql
CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT, city TEXT);
INSERT INTO customers VALUES
  (1, 'Asha', 'Pune'), (2, 'Rahul', 'Delhi'), (3, 'Priya', 'Mumbai'), (4, 'Kabir', 'Pune');

CREATE TABLE orders (id INTEGER PRIMARY KEY, customer_id INTEGER, item TEXT, qty INTEGER, price INTEGER);
INSERT INTO orders VALUES
  (1, 1, 'Chai', 2, 12), (2, 2, 'Samosa', 4, 15), (3, 1, 'Samosa', 1, 15),
  (4, 3, 'Cold Coffee', 1, 45), (5, 2, 'Chai', 3, 12), (6, 1, 'Veg Thali', 1, 120);

SELECT o.id, c.name, c.city, o.item, o.qty * o.price AS total
FROM orders o
JOIN customers c ON o.customer_id = c.id;
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> ┌────┬───────┬────────┬─────────────┬───────┐
> │ id │ name  │  city  │    item     │ total │
> ├────┼───────┼────────┼─────────────┼───────┤
> │ 1  │ Asha  │ Pune   │ Chai        │ 24    │
> │ 2  │ Rahul │ Delhi  │ Samosa      │ 60    │
> │ 3  │ Asha  │ Pune   │ Samosa      │ 15    │
> │ 4  │ Priya │ Mumbai │ Cold Coffee │ 45    │
> │ 5  │ Rahul │ Delhi  │ Chai        │ 36    │
> │ 6  │ Asha  │ Pune   │ Veg Thali   │ 120   │
> └────┴───────┴────────┴─────────────┴───────┘
> ```

`orders o` means "call `orders` just `o` in this query". It's the same idea as `AS` for columns.

## Rows without a match disappear

Kabir has no orders, so no order row matches him, and he isn't in the result. And if an order
pointed to a customer id that doesn't exist, that order would vanish too. Let's see it:

```sql
CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT, city TEXT);
INSERT INTO customers VALUES
  (1, 'Asha', 'Pune'), (2, 'Rahul', 'Delhi'), (3, 'Priya', 'Mumbai'), (4, 'Kabir', 'Pune');

CREATE TABLE orders (id INTEGER PRIMARY KEY, customer_id INTEGER, item TEXT, qty INTEGER, price INTEGER);
INSERT INTO orders VALUES
  (1, 1, 'Chai', 2, 12), (2, 2, 'Samosa', 4, 15), (3, 1, 'Samosa', 1, 15),
  (4, 3, 'Cold Coffee', 1, 45), (5, 2, 'Chai', 3, 12), (6, 1, 'Veg Thali', 1, 120);
INSERT INTO orders VALUES (7, 99, 'Lassi', 1, 40);

SELECT o.id, c.name, o.item
FROM orders o
JOIN customers c ON o.customer_id = c.id;
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> ┌────┬───────┬─────────────┐
> │ id │ name  │    item     │
> ├────┼───────┼─────────────┤
> │ 1  │ Asha  │ Chai        │
> │ 2  │ Rahul │ Samosa      │
> │ 3  │ Asha  │ Samosa      │
> │ 4  │ Priya │ Cold Coffee │
> │ 5  │ Rahul │ Chai        │
> │ 6  │ Asha  │ Veg Thali   │
> └────┴───────┴─────────────┘
> ```

Order 7 points to customer 99, who doesn't exist, so it's missing from the result. This kind of
join keeps only rows that match on **both** sides. Its full name is `INNER JOIN`. Plain `JOIN`
means the same thing. In lesson 19 you'll meet a join that keeps the unmatched rows.

## Your turn

Now solve the exercise: show each order with the customer's name instead of their id.
