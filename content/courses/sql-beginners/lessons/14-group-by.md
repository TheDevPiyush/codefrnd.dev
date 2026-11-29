---
slug: group-by
title: GROUP BY
section: Summarising data
minutes: 15
exercise: sql1-sales-per-item
---

`COUNT` and `SUM` gave you one number for the whole table. But the more useful question is
usually "**for each** something": orders for each customer, average marks for each city, sales for
each item. That's `GROUP BY`.

## One row per group

`GROUP BY customer` puts the rows into piles, one pile per customer. Then the aggregate runs once
per pile.

```sql
CREATE TABLE orders (id INTEGER, customer TEXT, item TEXT, qty INTEGER, price INTEGER);
INSERT INTO orders VALUES
  (1, 'Asha', 'Chai', 2, 12), (2, 'Rahul', 'Samosa', 4, 15), (3, 'Asha', 'Samosa', 1, 15),
  (4, 'Priya', 'Cold Coffee', 1, 45), (5, 'Rahul', 'Chai', 3, 12), (6, 'Asha', 'Veg Thali', 1, 120);

SELECT customer, COUNT(*) AS orders FROM orders GROUP BY customer;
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
> │ Priya    │ 1      │
> │ Rahul    │ 2      │
> └──────────┴────────┘
> ```

Asha has 3 rows in the table, so her pile has 3. Rahul's has 2, and Priya's has 1.

## Several aggregates per group

You can work out as many things per group as you like.

```sql
CREATE TABLE orders (id INTEGER, customer TEXT, item TEXT, qty INTEGER, price INTEGER);
INSERT INTO orders VALUES
  (1, 'Asha', 'Chai', 2, 12), (2, 'Rahul', 'Samosa', 4, 15), (3, 'Asha', 'Samosa', 1, 15),
  (4, 'Priya', 'Cold Coffee', 1, 45), (5, 'Rahul', 'Chai', 3, 12), (6, 'Asha', 'Veg Thali', 1, 120);

SELECT customer, SUM(qty * price) AS spent, MAX(qty * price) AS biggest_order
FROM orders
GROUP BY customer;
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> ┌──────────┬───────┬───────────────┐
> │ customer │ spent │ biggest_order │
> ├──────────┼───────┼───────────────┤
> │ Asha     │ 159   │ 120           │
> │ Priya    │ 45    │ 45            │
> │ Rahul    │ 96    │ 60            │
> └──────────┴───────┴───────────────┘
> ```

## What can go next to a group

Each group becomes **one** row. So in `SELECT`, you can only show things that have one value per
group: the column you grouped by, or an aggregate.

`SELECT customer, item, COUNT(*) ... GROUP BY customer` makes no sense: Asha ordered three
different items, so which one should her single row show? Some databases refuse this with an error.
SQLite quietly picks one of them, which is worse, because the answer looks fine but means nothing.
The rule: everything in `SELECT` is either in `GROUP BY` or inside an aggregate.

## Grouping, then sorting

`ORDER BY` comes after `GROUP BY`, and can sort by an aggregate.

```sql
CREATE TABLE students (id INTEGER, name TEXT, city TEXT, marks INTEGER);
INSERT INTO students VALUES
  (1, 'Asha', 'Pune', 91), (2, 'Rahul', 'Delhi', 64), (3, 'Priya', 'Mumbai', 78),
  (4, 'Arjun', 'Pune', 64), (5, 'Ananya', 'Nagpur', 82), (6, 'Kabir', 'Delhi', 91);

SELECT city, COUNT(*) AS students, ROUND(AVG(marks), 1) AS average
FROM students
GROUP BY city
ORDER BY average DESC, city;
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> ┌────────┬──────────┬─────────┐
> │  city  │ students │ average │
> ├────────┼──────────┼─────────┤
> │ Nagpur │ 1        │ 82.0    │
> │ Mumbai │ 1        │ 78.0    │
> │ Delhi  │ 2        │ 77.5    │
> │ Pune   │ 2        │ 77.5    │
> └────────┴──────────┴─────────┘
> ```

Pune and Delhi tie on 77.5, so the second sort column, `city`, decides their order.

You can group by more than one column too: `GROUP BY customer, item` makes one pile per
customer-and-item pair.

## Your turn

Now solve the exercise: for each item, show how many were sold and how much money they brought in.
