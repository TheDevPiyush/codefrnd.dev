Show two numbers in one row:

1. `orders`: how many orders there are,
2. `customers`: how many **different** customers placed them.

```sql
CREATE TABLE orders (id INTEGER, customer TEXT, item TEXT, qty INTEGER, price INTEGER);
```

The columns must be in that order. When there are no orders, both are 0.
