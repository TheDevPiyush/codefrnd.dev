The canteen is updating its menu. Write three statements, in this order:

1. Raise the price of every drink (`category = 'drink'`) by 5.
2. Remove every item that is sold out (`sold_out = 'yes'`).
3. Show the whole menu with `SELECT * FROM menu;`.

```sql
CREATE TABLE menu (item TEXT, category TEXT, price INTEGER, sold_out TEXT);
```

The rows can come in any order.
