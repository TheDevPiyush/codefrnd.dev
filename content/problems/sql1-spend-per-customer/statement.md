Show how much each customer has spent in total: their `name` and `spent`, the sum of `qty * price`
over all their orders. Put the biggest spender first. If two customers spent the same, put them in
alphabetical order of name. Customers with no orders aren't shown.

```sql
CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT, city TEXT);
CREATE TABLE orders (id INTEGER PRIMARY KEY, customer_id INTEGER, item TEXT, qty INTEGER, price INTEGER);
```

The columns must be `name`, then `spent`, and the order of the rows matters.
