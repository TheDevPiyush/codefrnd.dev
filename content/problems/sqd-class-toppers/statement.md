Find the student (or students, if there's a tie) with the highest **total** marks across all their
subjects. Show `name` and `total`, in alphabetical order of name.

## Tables

```sql
CREATE TABLE students (id INTEGER PRIMARY KEY, name TEXT, dept TEXT, year INTEGER);
CREATE TABLE results (student_id INTEGER, subject TEXT, marks INTEGER);
```

`results.student_id` is a `students.id`. A student has one row in `results` per subject they took.
