Make a report with one row per department:

1. `department`: the department's name,
2. `students`: how many students it has,
3. `average`: their average marks, rounded to 2 decimal places.

Leave out departments with fewer than 2 students. Put the highest average first. If two
departments have the same average, put them in alphabetical order of name.

```sql
CREATE TABLE departments (id INTEGER PRIMARY KEY, name TEXT, block TEXT);
CREATE TABLE students (id INTEGER PRIMARY KEY, name TEXT, dept_id INTEGER, marks INTEGER);
```

`students.dept_id` holds a `departments.id`. The columns must be in the order above, and the order
of the rows matters.
