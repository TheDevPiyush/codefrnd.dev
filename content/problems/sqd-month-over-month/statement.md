For each month that had orders, show the `month`, its `revenue`, and the `change` from the previous
month that had orders (this month's revenue minus that one's). The first month has no previous
month, so its change is `NULL`. In order of month.

> This one needs a **window function**: `RANK()`, `DENSE_RANK()`, `SUM() OVER` or `LAG()` with an
> `OVER (...)` clause. They work out a value for each row from the rows around it, without grouping
> the rows away.

## Tables

```sql
CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT, city TEXT);
CREATE TABLE orders (id INTEGER PRIMARY KEY, customer_id INTEGER, order_date TEXT, amount INTEGER);
```

`orders.customer_id` is a `customers.id`. Dates are text like `2026-03-14`.
