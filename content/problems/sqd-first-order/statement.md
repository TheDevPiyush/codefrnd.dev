For every customer who has ordered, show their `name` and the date of their `first_order`. Sort by
that date, and by name when two customers share a first date.

## Tables

```sql
CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT, city TEXT);
CREATE TABLE orders (id INTEGER PRIMARY KEY, customer_id INTEGER, order_date TEXT, amount INTEGER);
```

`orders.customer_id` is a `customers.id`. Dates are text like `2026-03-14`.
