For each month that had orders, show the `month` (like `2026-03`), that month's `revenue`, and the
`running_total`: all revenue from the first month up to and including this one. In order of month.

> This one needs a **window function**: `RANK()`, `DENSE_RANK()`, `SUM() OVER` or `LAG()` with an
> `OVER (...)` clause. They work out a value for each row from the rows around it, without grouping
> the rows away.

## Tables

```sql
CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT, city TEXT);
CREATE TABLE orders (id INTEGER PRIMARY KEY, customer_id INTEGER, order_date TEXT, amount INTEGER);
```

`orders.customer_id` is a `customers.id`. Dates are text like `2026-03-14`.
