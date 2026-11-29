How many students are in each year? Show `year` and `students`, from year 1 upwards.

## Tables

```sql
CREATE TABLE students (id INTEGER PRIMARY KEY, name TEXT, dept TEXT, year INTEGER);
CREATE TABLE results (student_id INTEGER, subject TEXT, marks INTEGER);
```

`results.student_id` is a `students.id`. A student has one row in `results` per subject they took.
