Show the shop's revenue for each month that had orders: `month` (like `2026-03`) and `revenue` (the
sum of `amount`), in order of month.

## Tables

```sql
CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT, city TEXT);
CREATE TABLE orders (id INTEGER PRIMARY KEY, customer_id INTEGER, order_date TEXT, amount INTEGER);
```

`orders.customer_id` is a `customers.id`. Dates are text like `2026-03-14`.
