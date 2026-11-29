A scholarship is open to students from **Pune, Mumbai or Nagpur** whose names start with the letter
**A**. Show the `name` and `city` of every student who can apply.

```sql
CREATE TABLE students (id INTEGER, name TEXT, city TEXT, marks INTEGER);
```

The city must be exactly one of the three (so `Pune City` doesn't count). The columns must be
`name`, then `city`. The rows can come in any order.
