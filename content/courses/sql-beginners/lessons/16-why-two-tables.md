---
slug: why-two-tables
title: Why two tables
section: Joining tables
minutes: 14
exercise: sql1-customer-orders
---

Until now, every question used one table. Real databases have many tables that point to each
other. Before you learn to combine them, it helps to see why the data is split up in the first
place.

## The problem with one big table

Here's a shop that keeps everything in one table. Every order repeats the customer's name and city:

```sql
CREATE TABLE orders (id INTEGER, name TEXT, city TEXT, item TEXT, qty INTEGER);
INSERT INTO orders VALUES
  (1, 'Asha', 'Pune', 'Chai', 2), (2, 'Rahul', 'Delhi', 'Samosa', 4),
  (3, 'Asha', 'Pune', 'Samosa', 1), (4, 'Asha', 'Pune', 'Veg Thali', 1);

SELECT * FROM orders;
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> ┌────┬───────┬───────┬───────────┬─────┐
> │ id │ name  │ city  │   item    │ qty │
> ├────┼───────┼───────┼───────────┼─────┤
> │ 1  │ Asha  │ Pune  │ Chai      │ 2   │
> │ 2  │ Rahul │ Delhi │ Samosa    │ 4   │
> │ 3  │ Asha  │ Pune  │ Samosa    │ 1   │
> │ 4  │ Asha  │ Pune  │ Veg Thali │ 1   │
> └────┴───────┴───────┴───────────┴─────┘
> ```

It works, but think about what happens next:

- Asha moves to Mumbai. Now you must change her city in every one of her orders. Miss one, and the
  data disagrees with itself.
- Someone types `Asha` once and `asha` another time. Is that one customer or two?
- A customer with no orders yet can't be stored anywhere.

## Splitting it: customers and orders

The fix is to store each thing once. Customers go in their own table, each with an `id`. Orders
store only the customer's `id`, not their name and city.

```sql
CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT, city TEXT);
INSERT INTO customers VALUES
  (1, 'Asha', 'Pune'), (2, 'Rahul', 'Delhi'), (3, 'Priya', 'Mumbai'), (4, 'Kabir', 'Pune');

CREATE TABLE orders (id INTEGER PRIMARY KEY, customer_id INTEGER, item TEXT, qty INTEGER, price INTEGER);
INSERT INTO orders VALUES
  (1, 1, 'Chai', 2, 12), (2, 2, 'Samosa', 4, 15), (3, 1, 'Samosa', 1, 15),
  (4, 3, 'Cold Coffee', 1, 45), (5, 2, 'Chai', 3, 12), (6, 1, 'Veg Thali', 1, 120);

SELECT * FROM customers;
SELECT * FROM orders;
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> ┌────┬───────┬────────┐
> │ id │ name  │  city  │
> ├────┼───────┼────────┤
> │ 1  │ Asha  │ Pune   │
> │ 2  │ Rahul │ Delhi  │
> │ 3  │ Priya │ Mumbai │
> │ 4  │ Kabir │ Pune   │
> └────┴───────┴────────┘
> ┌────┬─────────────┬─────────────┬─────┬───────┐
> │ id │ customer_id │    item     │ qty │ price │
> ├────┼─────────────┼─────────────┼─────┼───────┤
> │ 1  │ 1           │ Chai        │ 2   │ 12    │
> │ 2  │ 2           │ Samosa      │ 4   │ 15    │
> │ 3  │ 1           │ Samosa      │ 1   │ 15    │
> │ 4  │ 3           │ Cold Coffee │ 1   │ 45    │
> │ 5  │ 2           │ Chai        │ 3   │ 12    │
> │ 6  │ 1           │ Veg Thali   │ 1   │ 120   │
> └────┴─────────────┴─────────────┴─────┴───────┘
> ```

Asha's name and city are stored once, in `customers`. If she moves, you change one row. Kabir has
no orders, and that's fine.

## Keys: how tables point to each other

Two words you'll hear a lot:

- A **primary key** is a column that's different for every row, so it identifies the row. Here it's
  `customers.id` (and `orders.id`). `INTEGER PRIMARY KEY` in `CREATE TABLE` tells the database
  to keep it unique.
- A **foreign key** is a column that holds another table's primary key. `orders.customer_id` is a
  foreign key: `customer_id = 1` means "this order belongs to customer 1", who is Asha.

## Following a key by hand

To see Asha's orders, look up her `id`, then find the orders with that `customer_id`.

```sql
CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT, city TEXT);
INSERT INTO customers VALUES
  (1, 'Asha', 'Pune'), (2, 'Rahul', 'Delhi'), (3, 'Priya', 'Mumbai'), (4, 'Kabir', 'Pune');

CREATE TABLE orders (id INTEGER PRIMARY KEY, customer_id INTEGER, item TEXT, qty INTEGER, price INTEGER);
INSERT INTO orders VALUES
  (1, 1, 'Chai', 2, 12), (2, 2, 'Samosa', 4, 15), (3, 1, 'Samosa', 1, 15),
  (4, 3, 'Cold Coffee', 1, 45), (5, 2, 'Chai', 3, 12), (6, 1, 'Veg Thali', 1, 120);

SELECT id FROM customers WHERE name = 'Asha';
SELECT item, qty FROM orders WHERE customer_id = 1;
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> ┌────┐
> │ id │
> ├────┤
> │ 1  │
> └────┘
> ┌───────────┬─────┐
> │   item    │ qty │
> ├───────────┼─────┤
> │ Chai      │ 2   │
> │ Samosa    │ 1   │
> │ Veg Thali │ 1   │
> └───────────┴─────┘
> ```

Two steps, and you had to read the `1` yourself and type it into the second query. In the next
lesson, `JOIN` does both steps in one query.

## Your turn

Now solve the exercise: show every order that belongs to the customer with id 2.
