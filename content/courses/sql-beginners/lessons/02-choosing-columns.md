---
slug: choosing-columns
title: Choosing columns
section: Getting started
minutes: 13
exercise: sql1-menu-card
---

Real tables often have 20 or 30 columns. You rarely want all of them. Instead of `*`, you can
list exactly the columns you need, in the order you want.

## Picking columns

Here's the college canteen's menu. Let's show only the item names and their prices.

```sql
CREATE TABLE menu (item TEXT, category TEXT, price INTEGER, veg TEXT);
INSERT INTO menu VALUES
  ('Samosa', 'snack', 15, 'yes'),
  ('Masala Dosa', 'meal', 60, 'yes'),
  ('Chicken Roll', 'snack', 70, 'no'),
  ('Chai', 'drink', 12, 'yes');

SELECT item, price FROM menu;
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> ┌──────────────┬───────┐
> │     item     │ price │
> ├──────────────┼───────┤
> │ Samosa       │ 15    │
> │ Masala Dosa  │ 60    │
> │ Chicken Roll │ 70    │
> │ Chai         │ 12    │
> └──────────────┴───────┘
> ```

Separate the column names with commas. They come out in the order you write them. Swap them to
`SELECT price, item` and run it again.

If you misspell a column, you'll see an error like `no such column: prise`. Check the spelling
against the `CREATE TABLE` line.

## Renaming a column with AS

`AS` gives a column a new name in the result. The table itself doesn't change.

```sql
CREATE TABLE menu (item TEXT, category TEXT, price INTEGER, veg TEXT);
INSERT INTO menu VALUES ('Samosa', 'snack', 15, 'yes'), ('Chai', 'drink', 12, 'yes');

SELECT item AS dish, price AS rupees FROM menu;
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> ┌────────┬────────┐
> │  dish  │ rupees │
> ├────────┼────────┤
> │ Samosa │ 15     │
> │ Chai   │ 12     │
> └────────┴────────┘
> ```

## Maths in a column

A column in the result doesn't have to exist in the table. You can work it out with `+`, `-`, `*`
and `/`. Here's the price of 3 of each item:

```sql
CREATE TABLE menu (item TEXT, category TEXT, price INTEGER, veg TEXT);
INSERT INTO menu VALUES ('Samosa', 'snack', 15, 'yes'), ('Chai', 'drink', 12, 'yes');

SELECT item, price, price * 3 AS for_three FROM menu;
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> ┌────────┬───────┬───────────┐
> │  item  │ price │ for_three │
> ├────────┼───────┼───────────┤
> │ Samosa │ 15    │ 45        │
> │ Chai   │ 12    │ 36        │
> └────────┴───────┴───────────┘
> ```

Without `AS`, the column would be called `price * 3`. A short, clear name is easier to read.

One thing to watch: dividing two whole numbers gives a whole number in SQL. `7 / 2` is `3`, not
`3.5`. To get decimals, make one side a decimal: `7 / 2.0` is `3.5`.

## Joining text with ||

`||` joins two pieces of text into one. Text values go in single quotes.

```sql
CREATE TABLE menu (item TEXT, category TEXT, price INTEGER, veg TEXT);
INSERT INTO menu VALUES ('Samosa', 'snack', 15, 'yes'), ('Chai', 'drink', 12, 'yes');

SELECT item || ' (' || category || ')' AS label FROM menu;
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> ┌────────────────┐
> │     label      │
> ├────────────────┤
> │ Samosa (snack) │
> │ Chai (drink)   │
> └────────────────┘
> ```

## Your turn

Now solve the exercise: turn the menu into a printed menu card, with a line of text for each item
and the price for two plates.
