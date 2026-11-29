---
slug: making-your-own-tables
title: Making your own tables
section: Getting started
minutes: 14
exercise: sql1-add-students
---

So far you've read past the `CREATE TABLE` and `INSERT` lines. Now let's understand them, so you
can make any table you like and fill it with your own data.

## CREATE TABLE

`CREATE TABLE` makes a new, empty table. Inside the brackets, list the columns: a name and a
**type** for each, separated by commas.

```sql
CREATE TABLE friends (name TEXT, age INTEGER, height REAL);
INSERT INTO friends VALUES ('Arjun', 20, 5.9);

SELECT * FROM friends;
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> ┌───────┬─────┬────────┐
> │ name  │ age │ height │
> ├───────┼─────┼────────┤
> │ Arjun │ 20  │ 5.9    │
> └───────┴─────┴────────┘
> ```

The three types you'll use most:

| Type      | Holds                 | Example         |
| --------- | --------------------- | --------------- |
| `INTEGER` | whole numbers         | `20`, `-3`, `0` |
| `REAL`    | numbers with decimals | `5.9`, `99.5`   |
| `TEXT`    | text                  | `'Arjun'`       |

## INSERT INTO: adding rows

`INSERT INTO table VALUES (...)` adds one row. The values go in the same order as the columns in
`CREATE TABLE`. Text goes in single quotes, numbers don't.

```sql
CREATE TABLE friends (name TEXT, age INTEGER, city TEXT);
INSERT INTO friends VALUES ('Arjun', 20, 'Jaipur');
INSERT INTO friends VALUES ('Meera', 19, 'Kochi');

SELECT * FROM friends;
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> ┌───────┬─────┬────────┐
> │ name  │ age │  city  │
> ├───────┼─────┼────────┤
> │ Arjun │ 20  │ Jaipur │
> │ Meera │ 19  │ Kochi  │
> └───────┴─────┴────────┘
> ```

If you give the wrong number of values, the whole statement fails with an error like
`table friends has 3 columns but 2 values were supplied`.

## Many rows at once

You can add many rows in one `INSERT`: put each row in brackets, with commas between them. This is
what the examples in this course do.

```sql
CREATE TABLE friends (name TEXT, age INTEGER, city TEXT);
INSERT INTO friends VALUES
  ('Arjun', 20, 'Jaipur'),
  ('Meera', 19, 'Kochi'),
  ('Kabir', 21, 'Indore');

SELECT name, city FROM friends;
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> ┌───────┬────────┐
> │ name  │  city  │
> ├───────┼────────┤
> │ Arjun │ Jaipur │
> │ Meera │ Kochi  │
> │ Kabir │ Indore │
> └───────┴────────┘
> ```

## Naming the columns you fill

You can also name the columns you're filling, in any order you like. Columns you leave out get no
value (you'll meet this "no value" properly in lesson 7).

```sql
CREATE TABLE friends (name TEXT, age INTEGER, city TEXT);
INSERT INTO friends (city, name) VALUES ('Patna', 'Dev');

SELECT * FROM friends;
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> ┌──────┬─────┬───────┐
> │ name │ age │ city  │
> ├──────┼─────┼───────┤
> │ Dev  │     │ Patna │
> └──────┴─────┴───────┘
> ```

`age` is empty, because the `INSERT` didn't give it a value. Naming the columns is also safer: if
someone later adds a column to the table, your `INSERT` still works.

## Your turn

Now solve the exercise: the `students` table already has some rows. Add two new students with
`INSERT`, then show the whole table.
