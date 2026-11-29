---
slug: update-and-delete
title: UPDATE and DELETE
section: Changing data
minutes: 14
exercise: sql1-price-rise
---

So far you've only read data. Now you'll change it: `UPDATE` changes values in existing rows, and
`DELETE` removes rows. One missing word here can change every row in a table, so this lesson also
shows you how to stay safe.

## UPDATE: changing values

`UPDATE table SET column = value WHERE condition` changes that column in every row that matches.

```sql
CREATE TABLE menu (item TEXT, category TEXT, price INTEGER);
INSERT INTO menu VALUES ('Samosa', 'snack', 15), ('Chai', 'drink', 12), ('Lassi', 'drink', 40);

UPDATE menu SET price = 20 WHERE item = 'Samosa';
SELECT * FROM menu;
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> ┌────────┬──────────┬───────┐
> │  item  │ category │ price │
> ├────────┼──────────┼───────┤
> │ Samosa │ snack    │ 20    │
> │ Chai   │ drink    │ 12    │
> │ Lassi  │ drink    │ 40    │
> └────────┴──────────┴───────┘
> ```

The new value can be worked out from the old one. Here every drink gets 5 rupees dearer:

```sql
CREATE TABLE menu (item TEXT, category TEXT, price INTEGER);
INSERT INTO menu VALUES ('Samosa', 'snack', 15), ('Chai', 'drink', 12), ('Lassi', 'drink', 40);

UPDATE menu SET price = price + 5 WHERE category = 'drink';
SELECT * FROM menu;
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> ┌────────┬──────────┬───────┐
> │  item  │ category │ price │
> ├────────┼──────────┼───────┤
> │ Samosa │ snack    │ 15    │
> │ Chai   │ drink    │ 17    │
> │ Lassi  │ drink    │ 45    │
> └────────┴──────────┴───────┘
> ```

## The missing WHERE

Without `WHERE`, `UPDATE` changes **every** row. `UPDATE menu SET price = 20` makes the whole
menu cost 20. There's no undo button. This is one of the most famous mistakes in programming, and
it happens in real companies.

A safe habit: write the `WHERE` as a `SELECT` first, and check that it finds exactly the rows you
mean. Then change `SELECT * FROM` into `UPDATE ... SET ...`, keeping the same `WHERE`.

## DELETE: removing rows

`DELETE FROM table WHERE condition` removes every row that matches. The same warning applies:
`DELETE FROM menu` with no `WHERE` empties the table.

```sql
CREATE TABLE menu (item TEXT, category TEXT, price INTEGER);
INSERT INTO menu VALUES ('Samosa', 'snack', 15), ('Chai', 'drink', 12), ('Lassi', 'drink', 40);

SELECT * FROM menu WHERE price > 30;
DELETE FROM menu WHERE price > 30;
SELECT * FROM menu;
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> ┌───────┬──────────┬───────┐
> │ item  │ category │ price │
> ├───────┼──────────┼───────┤
> │ Lassi │ drink    │ 40    │
> └───────┴──────────┴───────┘
> ┌────────┬──────────┬───────┐
> │  item  │ category │ price │
> ├────────┼──────────┼───────┤
> │ Samosa │ snack    │ 15    │
> │ Chai   │ drink    │ 12    │
> └────────┴──────────┴───────┘
> ```

The first `SELECT` shows what's about to go, using the same `WHERE`. The last one shows what's
left.

## Changing more than one column

`SET` can change several columns at once, separated by commas.

```sql
CREATE TABLE menu (item TEXT, category TEXT, price INTEGER);
INSERT INTO menu VALUES ('Samosa', 'snack', 15), ('Chai', 'drink', 12);

UPDATE menu SET item = 'Masala Chai', price = 15 WHERE item = 'Chai';
SELECT * FROM menu;
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> ┌─────────────┬──────────┬───────┐
> │    item     │ category │ price │
> ├─────────────┼──────────┼───────┤
> │ Samosa      │ snack    │ 15    │
> │ Masala Chai │ drink    │ 15    │
> └─────────────┴──────────┴───────┘
> ```

## Your turn

Now solve the exercise: raise the price of every drink, remove the items that are sold out, then
show the menu.
