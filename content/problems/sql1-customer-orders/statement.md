Show the `id`, `item` and `qty` of every order placed by the customer whose id is **2**.

```sql
CREATE TABLE orders (id INTEGER PRIMARY KEY, customer_id INTEGER, item TEXT, qty INTEGER, price INTEGER);
```

The columns must be `id`, `item`, then `qty`. The rows can come in any order.
