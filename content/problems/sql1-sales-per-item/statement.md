For each item, show:

1. `item`,
2. `sold`: how many were sold in total (the sum of `qty`),
3. `revenue`: how much money it brought in (the sum of `qty * price`).

```sql
CREATE TABLE orders (id INTEGER, customer TEXT, item TEXT, qty INTEGER, price INTEGER);
```

The columns must be in that order. The rows can come in any order.
