Two new students joined the class. Add them to the `students` table, then show the whole table.

| id  | name  | city  | marks |
| --- | ----- | ----- | ----- |
| 6   | Meera | Kochi | 88    |
| 7   | Dev   | Patna | 72    |

The table:

```sql
CREATE TABLE students (id INTEGER, name TEXT, city TEXT, marks INTEGER);
```

It may already have some students in it. Your answer is two statements: an `INSERT`, then
`SELECT * FROM students;`. The rows can come in any order.
