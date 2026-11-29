Rank the students inside their own department by total marks. Show `dept`, `name`, `total` and
`rank`, where rank 1 is the highest total in that department. Students with equal totals share a
rank, and the next rank is skipped (like 1, 1, 3).

Sort by department, then rank, then name. Students with no results aren't ranked.

> This one needs a **window function**: `RANK()`, `DENSE_RANK()`, `SUM() OVER` or `LAG()` with an
> `OVER (...)` clause. They work out a value for each row from the rows around it, without grouping
> the rows away.

## Tables

```sql
CREATE TABLE students (id INTEGER PRIMARY KEY, name TEXT, dept TEXT, year INTEGER);
CREATE TABLE results (student_id INTEGER, subject TEXT, marks INTEGER);
```

`results.student_id` is a `students.id`. A student has one row in `results` per subject they took.
