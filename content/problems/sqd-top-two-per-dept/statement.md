For each department, find the students whose total marks are among the **two highest different
totals** in that department. Several students can share a total, so a department can have more than
two rows.

Show `dept`, `name` and `total`, sorted by department, then total from high to low, then name.

> This one needs a **window function**: `RANK()`, `DENSE_RANK()`, `SUM() OVER` or `LAG()` with an
> `OVER (...)` clause. They work out a value for each row from the rows around it, without grouping
> the rows away.

## Tables

```sql
CREATE TABLE students (id INTEGER PRIMARY KEY, name TEXT, dept TEXT, year INTEGER);
CREATE TABLE results (student_id INTEGER, subject TEXT, marks INTEGER);
```

`results.student_id` is a `students.id`. A student has one row in `results` per subject they took.
