A student fails a subject with marks below 35. Show the `name` of every student who failed **at least
one** subject, each name once, in alphabetical order.

## Tables

```sql
CREATE TABLE students (id INTEGER PRIMARY KEY, name TEXT, dept TEXT, year INTEGER);
CREATE TABLE results (student_id INTEGER, subject TEXT, marks INTEGER);
```

`results.student_id` is a `students.id`. A student has one row in `results` per subject they took.
