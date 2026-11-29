Show each `subject` and its `average` marks, rounded to 2 decimal places, with the highest average
first. Ties go in alphabetical order of subject.

## Tables

```sql
CREATE TABLE students (id INTEGER PRIMARY KEY, name TEXT, dept TEXT, year INTEGER);
CREATE TABLE results (student_id INTEGER, subject TEXT, marks INTEGER);
```

`results.student_id` is a `students.id`. A student has one row in `results` per subject they took.
