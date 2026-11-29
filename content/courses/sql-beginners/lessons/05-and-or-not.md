---
slug: and-or-not
title: AND, OR, NOT
section: Filtering rows
minutes: 13
exercise: sql1-cheap-veg
---

One condition is often not enough. "Veg snacks", "students from Pune or Mumbai", "anything that
isn't a drink". `AND`, `OR` and `NOT` combine conditions.

## AND: both must be true

```sql
CREATE TABLE menu (item TEXT, category TEXT, price INTEGER, veg TEXT);
INSERT INTO menu VALUES
  ('Samosa', 'snack', 15, 'yes'), ('Masala Dosa', 'meal', 60, 'yes'),
  ('Chicken Roll', 'snack', 70, 'no'), ('Chai', 'drink', 12, 'yes'),
  ('Cold Coffee', 'drink', 45, 'yes'), ('Egg Puff', 'snack', 25, 'no');

SELECT item, price FROM menu WHERE category = 'snack' AND veg = 'yes';
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> ┌────────┬───────┐
> │  item  │ price │
> ├────────┼───────┤
> │ Samosa │ 15    │
> └────────┴───────┘
> ```

Only the Samosa is a snack **and** veg.

## OR: at least one must be true

```sql
CREATE TABLE menu (item TEXT, category TEXT, price INTEGER, veg TEXT);
INSERT INTO menu VALUES
  ('Samosa', 'snack', 15, 'yes'), ('Masala Dosa', 'meal', 60, 'yes'),
  ('Chicken Roll', 'snack', 70, 'no'), ('Chai', 'drink', 12, 'yes'),
  ('Cold Coffee', 'drink', 45, 'yes'), ('Egg Puff', 'snack', 25, 'no');

SELECT item, price FROM menu WHERE price < 20 OR category = 'meal';
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> ┌─────────────┬───────┐
> │    item     │ price │
> ├─────────────┼───────┤
> │ Samosa      │ 15    │
> │ Masala Dosa │ 60    │
> │ Chai        │ 12    │
> └─────────────┴───────┘
> ```

## NOT: the opposite

`NOT` flips a condition. `NOT category = 'drink'` means "anything that isn't a drink". It's the
same as `category <> 'drink'`, but `NOT` can flip a whole group of conditions at once.

```sql
CREATE TABLE menu (item TEXT, category TEXT, price INTEGER, veg TEXT);
INSERT INTO menu VALUES
  ('Samosa', 'snack', 15, 'yes'), ('Masala Dosa', 'meal', 60, 'yes'),
  ('Chicken Roll', 'snack', 70, 'no'), ('Chai', 'drink', 12, 'yes'),
  ('Cold Coffee', 'drink', 45, 'yes'), ('Egg Puff', 'snack', 25, 'no');

SELECT item FROM menu WHERE NOT (category = 'drink' OR veg = 'no');
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> ┌─────────────┐
> │    item     │
> ├─────────────┤
> │ Samosa      │
> │ Masala Dosa │
> └─────────────┘
> ```

Everything that is neither a drink nor non-veg: the veg food.

## Mixing AND with OR: use brackets

`AND` is worked out before `OR`, like `*` before `+` in maths. That can surprise you. Say you want
cheap items (under 50 rupees) that are snacks or drinks. Here's a try without brackets:

```sql
CREATE TABLE menu (item TEXT, category TEXT, price INTEGER, veg TEXT);
INSERT INTO menu VALUES
  ('Samosa', 'snack', 15, 'yes'), ('Masala Dosa', 'meal', 60, 'yes'),
  ('Chai', 'drink', 12, 'yes'), ('Mango Shake', 'drink', 80, 'yes');

SELECT item, price FROM menu
WHERE price < 50 AND category = 'snack' OR category = 'drink';
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> ┌─────────────┬───────┐
> │    item     │ price │
> ├─────────────┼───────┤
> │ Samosa      │ 15    │
> │ Chai        │ 12    │
> │ Mango Shake │ 80    │
> └─────────────┴───────┘
> ```

The Mango Shake costs 80, but it's there. SQL read the condition as
`(price < 50 AND category = 'snack') OR category = 'drink'`, so every drink got in, whatever its
price.

Brackets fix it, by saying which parts belong together:

```sql
CREATE TABLE menu (item TEXT, category TEXT, price INTEGER, veg TEXT);
INSERT INTO menu VALUES
  ('Samosa', 'snack', 15, 'yes'), ('Masala Dosa', 'meal', 60, 'yes'),
  ('Chai', 'drink', 12, 'yes'), ('Mango Shake', 'drink', 80, 'yes');

SELECT item, price FROM menu
WHERE price < 50 AND (category = 'snack' OR category = 'drink');
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> ┌────────┬───────┐
> │  item  │ price │
> ├────────┼───────┤
> │ Samosa │ 15    │
> │ Chai   │ 12    │
> └────────┴───────┘
> ```

The rule: whenever you mix `AND` and `OR`, add brackets, so there's no doubt about what you meant.

## Your turn

Now solve the exercise: find the veg items under 50 rupees, plus every drink whatever its price.
Think about the brackets.
