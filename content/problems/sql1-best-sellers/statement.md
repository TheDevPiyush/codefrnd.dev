Find the shop's three best-selling items by money. For each, show:

1. `item`,
2. `sold`: how many were sold (the sum of `qty`),
3. `revenue`: the money it brought in (the sum of `qty * price`).

Put the highest revenue first, and show only the top three. If two items have the same revenue, put
them in alphabetical order of item. If fewer than three items have been sold, show them all.

```sql
CREATE TABLE orders (id INTEGER PRIMARY KEY, customer_id INTEGER, item TEXT, qty INTEGER, price INTEGER);
```

The columns must be in the order above, and the order of the rows matters.
