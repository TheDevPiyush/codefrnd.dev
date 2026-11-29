The value of one order is `qty * price`. Show a one-row summary of all the orders:

1. `revenue`: the total value of all orders,
2. `average_order`: the average value of an order, rounded to 2 decimal places,
3. `smallest`: the value of the smallest order,
4. `largest`: the value of the largest order.

```sql
CREATE TABLE orders (id INTEGER, customer TEXT, item TEXT, qty INTEGER, price INTEGER);
```

There is always at least one order. The columns must be in that order.
