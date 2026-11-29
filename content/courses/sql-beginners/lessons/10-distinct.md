---
slug: distinct
title: DISTINCT
section: Sorting and shaping results
minutes: 10
exercise: sql1-cities
---

"Which cities do our students come from?" If you just select the `city` column, Pune shows up
once for every student from Pune. `DISTINCT` removes the repeats.

## Removing repeated rows

```sql
CREATE TABLE students (id INTEGER, name TEXT, city TEXT, marks INTEGER);
INSERT INTO students VALUES
  (1, 'Asha', 'Pune', 91), (2, 'Rahul', 'Delhi', 64), (3, 'Priya', 'Mumbai', 78),
  (4, 'Arjun', 'Pune', 64), (5, 'Ananya', 'Nagpur', 82), (6, 'Kabir', 'Delhi', 91);

SELECT city FROM students;
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> ┌────────┐
> │  city  │
> ├────────┤
> │ Pune   │
> │ Delhi  │
> │ Mumbai │
> │ Pune   │
> │ Nagpur │
> │ Delhi  │
> └────────┘
> ```

Pune and Delhi appear twice each. Now add `DISTINCT` right after `SELECT`:

```sql
CREATE TABLE students (id INTEGER, name TEXT, city TEXT, marks INTEGER);
INSERT INTO students VALUES
  (1, 'Asha', 'Pune', 91), (2, 'Rahul', 'Delhi', 64), (3, 'Priya', 'Mumbai', 78),
  (4, 'Arjun', 'Pune', 64), (5, 'Ananya', 'Nagpur', 82), (6, 'Kabir', 'Delhi', 91);

SELECT DISTINCT city FROM students ORDER BY city;
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> ┌────────┐
> │  city  │
> ├────────┤
> │ Delhi  │
> │ Mumbai │
> │ Nagpur │
> │ Pune   │
> └────────┘
> ```

Each city once. `DISTINCT` works on the result rows, so you can still sort them with `ORDER BY`.

## DISTINCT on more than one column

With several columns, `DISTINCT` removes rows where **all** the columns repeat together. Rahul
ordered Chai twice here:

```sql
CREATE TABLE orders (id INTEGER, customer TEXT, item TEXT, qty INTEGER, price INTEGER);
INSERT INTO orders VALUES
  (1, 'Asha', 'Chai', 2, 12), (2, 'Rahul', 'Samosa', 4, 15), (3, 'Asha', 'Samosa', 1, 15),
  (4, 'Rahul', 'Chai', 3, 12), (5, 'Rahul', 'Chai', 1, 12);

SELECT DISTINCT customer, item FROM orders ORDER BY customer, item;
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> ┌──────────┬────────┐
> │ customer │  item  │
> ├──────────┼────────┤
> │ Asha     │ Chai   │
> │ Asha     │ Samosa │
> │ Rahul    │ Chai   │
> │ Rahul    │ Samosa │
> └──────────┴────────┘
> ```

Rahul and Chai show up once, even though there are two such orders. But Asha still appears twice,
because her two rows are different pairs: Asha with Chai, and Asha with Samosa.

Change the query to `SELECT DISTINCT customer FROM orders` and run it: now each customer appears
once.

## Your turn

Now solve the exercise: list every city the shop's customers come from, each once, in
alphabetical order.
