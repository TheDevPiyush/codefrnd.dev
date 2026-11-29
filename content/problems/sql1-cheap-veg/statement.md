A student wants something cheap and veg to eat, or anything to drink. Show the `item` and `price` of:

- every veg item (`veg = 'yes'`) that costs **less than** 50, and
- every drink (`category = 'drink'`), whatever its price or veg value.

```sql
CREATE TABLE menu (item TEXT, category TEXT, price INTEGER, veg TEXT);
```

The columns must be `item`, then `price`. The rows can come in any order.
