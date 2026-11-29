Show the `id` and `amount` of every order bigger than the **average** order amount. Biggest first,
and by `id` when amounts tie.

## Tables

```sql
CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT, city TEXT);
CREATE TABLE orders (id INTEGER PRIMARY KEY, customer_id INTEGER, order_date TEXT, amount INTEGER);
```

`orders.customer_id` is a `customers.id`. Dates are text like `2026-03-14`.
