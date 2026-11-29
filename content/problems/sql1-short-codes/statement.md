The billing machine needs a short code for every item: the first three letters of its name, in
capitals. Show the `item` and its `code`.

```sql
CREATE TABLE menu (item TEXT, category TEXT, price INTEGER, veg TEXT);
```

If a name is shorter than three letters, the code is the whole name in capitals. The columns must
be `item`, then `code`. The rows can come in any order.

For `'Samosa'`, the code is `SAM`.
