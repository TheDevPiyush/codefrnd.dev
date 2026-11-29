The shop wants to send a discount to customers who have never ordered anything. Show the `id` and
`name` of every customer with no orders.

```sql
CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT, city TEXT);
CREATE TABLE orders (id INTEGER PRIMARY KEY, customer_id INTEGER, item TEXT, qty INTEGER, price INTEGER);
```

The columns must be `id`, then `name`. The rows can come in any order.
