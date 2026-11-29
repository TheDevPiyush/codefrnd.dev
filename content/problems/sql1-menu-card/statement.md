The canteen wants a printed menu card. For every row in `menu`, show two columns:

1. `menu_line`: the item, then `- Rs`, then the price, as one piece of text, like
   `Samosa - Rs 15`.
2. `for_two`: the price of two plates.

The table:

```sql
CREATE TABLE menu (item TEXT, category TEXT, price INTEGER, veg TEXT);
```

The rows can come in any order.

For `('Samosa', 'snack', 15, 'yes')`, the result row is `Samosa - Rs 15` and `30`.
