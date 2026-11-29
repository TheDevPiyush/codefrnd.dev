---
slug: what-a-database-is
title: What a database is
section: Getting started
minutes: 12
code: |
  CREATE TABLE students (id INTEGER, name TEXT, city TEXT, marks INTEGER);
  INSERT INTO students VALUES
    (1, 'Asha', 'Pune', 91),
    (2, 'Rahul', 'Delhi', 64),
    (3, 'Priya', 'Chennai', 78);

  SELECT * FROM students;
---

Every app you use keeps its data somewhere: your marks on the college portal, your orders on a
shopping app, your messages. Most of the time, that "somewhere" is a **database**. SQL is the
language you use to ask a database questions.

## Tables, rows and columns

A database keeps data in **tables**. A table looks like a sheet in Excel:

- Each **column** is one kind of information, like `name` or `marks`. It has a name.
- Each **row** is one thing, like one student, with a value for every column.

Here's a table called `students`, with 4 columns and 3 rows:

```text
┌────┬───────┬─────────┬───────┐
│ id │ name  │  city   │ marks │
├────┼───────┼─────────┼───────┤
│ 1  │ Asha  │ Pune    │ 91    │
│ 2  │ Rahul │ Delhi   │ 64    │
│ 3  │ Priya │ Chennai │ 78    │
└────┴───────┴─────────┴───────┘
```

## Your first query

A question you ask a database is called a **query**. The most basic query is: "show me
everything in this table".

```sql
CREATE TABLE students (id INTEGER, name TEXT, city TEXT, marks INTEGER);
INSERT INTO students VALUES
  (1, 'Asha', 'Pune', 91),
  (2, 'Rahul', 'Delhi', 64),
  (3, 'Priya', 'Chennai', 78);

SELECT * FROM students;
```

> **Try it:** This is already in the editor. Press **Run**.
>
> You should see:
>
> ```text
> ┌────┬───────┬─────────┬───────┐
> │ id │ name  │  city   │ marks │
> ├────┼───────┼─────────┼───────┤
> │ 1  │ Asha  │ Pune    │ 91    │
> │ 2  │ Rahul │ Delhi   │ 64    │
> │ 3  │ Priya │ Chennai │ 78    │
> └────┴───────┴─────────┴───────┘
> ```

The last line is the query. Read it as plain English: **select** everything (`*` means "all
columns") **from** the table `students`. The `;` marks the end of a statement, like a full stop.

## Why every example makes its own table

The first lines, `CREATE TABLE` and `INSERT INTO`, build the table and put the rows in it. You'll
learn them properly in lesson 3. For now, just know why they're there.

Every time you press **Run**, the editor starts with a brand new, empty database. So each example
first makes the table it needs, then asks its question. In a real job, the tables already exist,
full of data, and you'd only write the `SELECT` part.

When an example has these setup lines, you can read past them quickly. The interesting part is
always the query at the end.

## Capital letters and spaces

SQL doesn't care about capital letters in its own words: `SELECT`, `select` and `Select` all work.
People write SQL words in capitals so they stand out from table and column names.

Spaces and new lines don't matter either. A long query can be split over many lines to make it
easier to read.

```sql
CREATE TABLE students (id INTEGER, name TEXT, city TEXT, marks INTEGER);
INSERT INTO students VALUES (1, 'Asha', 'Pune', 91), (2, 'Rahul', 'Delhi', 64);

select *
from students;
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> ┌────┬───────┬───────┬───────┐
> │ id │ name  │ city  │ marks │
> ├────┼───────┼───────┼───────┤
> │ 1  │ Asha  │ Pune  │ 91    │
> │ 2  │ Rahul │ Delhi │ 64    │
> └────┴───────┴───────┴───────┘
> ```

Same table, same answer.

## What you can do now

You know what tables, rows and columns are, and you can show a whole table. In the next lesson,
you'll choose exactly which columns to show.
