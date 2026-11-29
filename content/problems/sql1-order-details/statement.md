Show each order with the customer's name instead of their id: the order's `id`, the customer's
`name`, the `item` and the `qty`.

```sql
CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT, city TEXT);
CREATE TABLE orders (id INTEGER PRIMARY KEY, customer_id INTEGER, item TEXT, qty INTEGER, price INTEGER);
```

`orders.customer_id` holds a `customers.id`. Leave out any order whose customer doesn't exist. The
columns must be in the order above. The rows can come in any order.
