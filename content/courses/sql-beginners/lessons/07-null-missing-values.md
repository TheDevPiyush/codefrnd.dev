---
slug: null-missing-values
title: "NULL: missing values"
section: Filtering rows
minutes: 14
exercise: sql1-missing-phone
---

Real data has gaps. A customer skips the phone number on a form. A student's marks aren't entered
yet. SQL marks a missing value with a special word: `NULL`. It trips up almost everyone at first,
so this lesson is all about it.

## What NULL is

`NULL` means "no value" or "unknown". It is **not** zero and **not** empty text. Zero is a number,
and `''` is text with nothing in it. `NULL` is the absence of anything.

```sql
CREATE TABLE customers (id INTEGER, name TEXT, phone TEXT);
INSERT INTO customers VALUES
  (1, 'Asha', '98765 43210'), (2, 'Rahul', NULL), (3, 'Priya', '91234 56789'), (4, 'Kabir', NULL);

SELECT * FROM customers;
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> ┌────┬───────┬─────────────┐
> │ id │ name  │    phone    │
> ├────┼───────┼─────────────┤
> │ 1  │ Asha  │ 98765 43210 │
> │ 2  │ Rahul │             │
> │ 3  │ Priya │ 91234 56789 │
> │ 4  │ Kabir │             │
> └────┴───────┴─────────────┘
> ```

Rahul and Kabir have no phone number, so that cell is blank.

## = NULL never matches

You'd expect this to find the customers with no phone. Run it:

```sql
CREATE TABLE customers (id INTEGER, name TEXT, phone TEXT);
INSERT INTO customers VALUES
  (1, 'Asha', '98765 43210'), (2, 'Rahul', NULL), (3, 'Priya', '91234 56789'), (4, 'Kabir', NULL);

SELECT name FROM customers WHERE phone = NULL;
SELECT 'done' AS status;
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> ┌────────┐
> │ status │
> ├────────┤
> │ done   │
> └────────┘
> ```

The first query shows nothing at all. (The second line is only there so you can see the query ran.)

Here's why. `NULL` means "unknown". Is an unknown phone equal to another unknown? SQL's answer is
"unknown", not "yes". And `WHERE` only keeps rows where the answer is a clear yes. So `= NULL`
never keeps anything. Neither does `<> NULL`.

## IS NULL and IS NOT NULL

To check for missing values, SQL has special words: `IS NULL` and `IS NOT NULL`.

```sql
CREATE TABLE customers (id INTEGER, name TEXT, phone TEXT);
INSERT INTO customers VALUES
  (1, 'Asha', '98765 43210'), (2, 'Rahul', NULL), (3, 'Priya', '91234 56789'), (4, 'Kabir', NULL);

SELECT name FROM customers WHERE phone IS NULL;
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> ┌───────┐
> │ name  │
> ├───────┤
> │ Rahul │
> │ Kabir │
> └───────┘
> ```

Change it to `IS NOT NULL` to get the customers who did give a phone number.

## IFNULL: a value to show instead

`IFNULL(column, other)` gives the column's value, or `other` when it's `NULL`. It's handy for
showing something friendlier than a blank.

```sql
CREATE TABLE customers (id INTEGER, name TEXT, phone TEXT);
INSERT INTO customers VALUES
  (1, 'Asha', '98765 43210'), (2, 'Rahul', NULL), (3, 'Priya', '91234 56789'), (4, 'Kabir', NULL);

SELECT name, IFNULL(phone, 'not given') AS phone FROM customers;
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> ┌───────┬─────────────┐
> │ name  │    phone    │
> ├───────┼─────────────┤
> │ Asha  │ 98765 43210 │
> │ Rahul │ not given   │
> │ Priya │ 91234 56789 │
> │ Kabir │ not given   │
> └───────┴─────────────┘
> ```

`NULL` also spreads through maths: `NULL + 5` is `NULL`, because "unknown plus 5" is still unknown.
Keep that in mind when a column can be empty.

## Your turn

Now solve the exercise: list the customers who didn't give a phone number, in the form the
exercise asks for.
