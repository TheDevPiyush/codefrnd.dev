---
slug: project-student-results-api
title: "Project: student results API"
section: Shipping it
minutes: 60
---

This is the last lesson, and the biggest exercise: a **student results API** for a college, built
by you from a spec, with the same structure as the notes API. This time you get the plan and a few
hints, not the full code. Take your time; an hour or two is normal.

## The spec

Students have a roll number and a name. Each student has marks in some subjects, from 0 to 100. A
student **passes** if they have at least one subject and every mark is 35 or more.

| Method | Path                               | Body               | Answers                                                                               |
| ------ | ---------------------------------- | ------------------ | ------------------------------------------------------------------------------------- |
| `GET`  | `/students`                        |                    | `200`, all students                                                                   |
| `POST` | `/students`                        | `{"name": "Asha"}` | `201`, the new student; `400` if no name                                              |
| `PUT`  | `/students/<roll>/marks/<subject>` | `{"marks": 91}`    | `200`, sets or replaces that subject's marks; `400` if not 0–100; `404` if no student |
| `GET`  | `/students/<roll>/report`          |                    | `200`, the report below; `404` if no student                                          |
| `GET`  | `/toppers?limit=3`                 |                    | `200`, the students with the highest totals, highest first                            |

A report looks like this:

```json
{
  "roll": 1,
  "name": "Asha",
  "marks": { "Maths": 91, "Physics": 82 },
  "total": 173,
  "percentage": 86.5,
  "result": "PASS"
}
```

`percentage` is the average of the marks, rounded to 2 decimal places. As in the notes API, `POST`
and `PUT` need the token, and every error is JSON.

## The structure

Copy the shape of your notes project into a new folder called `results-api`:

```text
results-api/
├── .env                  FLASK_APP=results_app and a token
├── results_app/
│   ├── __init__.py       create_app, error handlers (lesson 20)
│   ├── db.py             same as the notes project
│   ├── schema.sql
│   └── students.py       the blueprint with all five routes
└── tests/
    ├── conftest.py
    └── test_results.py
```

`db.py`, the error handlers and the token check carry over almost unchanged. That's the reward for
splitting the notes app up properly.

## The schema

Two tables. Each row in `marks` is one subject for one student:

**results_app/schema.sql**

```sql
CREATE TABLE IF NOT EXISTS students (
    roll INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS marks (
    roll INTEGER NOT NULL REFERENCES students (roll),
    subject TEXT NOT NULL,
    marks INTEGER NOT NULL,
    PRIMARY KEY (roll, subject)
);
```

`PRIMARY KEY (roll, subject)` means a student can't have the same subject twice.

## Two hints

**Setting marks.** `PUT` must create the row the first time and replace it after that. SQLite does
both in one statement, called an **upsert**:

```python
db.execute(
    "INSERT INTO marks (roll, subject, marks) VALUES (?, ?, ?)"
    " ON CONFLICT (roll, subject) DO UPDATE SET marks = excluded.marks",
    (roll, subject, marks),
)
```

`excluded.marks` means "the value you just tried to insert".

**Toppers.** Join the two tables, add up each student's marks with `GROUP BY`, sort and limit:

```sql
SELECT s.roll, s.name, SUM(m.marks) AS total
FROM students s JOIN marks m ON m.roll = s.roll
GROUP BY s.roll
ORDER BY total DESC, s.roll
LIMIT ?
```

`ORDER BY total DESC, s.roll` breaks ties by roll number, so the order never changes at random.

Build the report in Python: fetch the student's marks, turn them into a dict, and work out the
total, percentage and result.

## Steps

1. Make the folder, venv, `.env`, `schema.sql` and `db.py`. Run `flask init-db`.
2. `GET` and `POST /students`. Test them with Thunder Client.
3. `PUT` marks, with the 0–100 check. Remember that `true` counts as a number in Python:
   reject `bool` too.
4. The report. Then toppers.
5. Tests for every route, including the errors.

Use Thunder Client for this project, with the token in the **Auth** tab. Its JSON body box avoids
all the quoting trouble.

## Your turn

- [ ] Build all five routes, with the token check and JSON errors.
- [ ] Add Asha, Rahul and Priya. Give Asha Maths 91 and Physics 78, Rahul Maths 30 and Physics 88,
      and Priya Maths 84 and Physics 95.
- [ ] Change Asha's Physics to 82 with another `PUT`.
- [ ] Get the reports for Asha and Rahul, and the top 2.
- [ ] Try marks of `105`, and marks for roll number 9.
- [ ] Write at least 6 tests, and get them all passing with `python -m pytest`.
- [ ] Deploy it to Render, as in lesson 23.

**Expected output:**

```text
GET /students/1/report
{
  "marks": {
    "Maths": 91,
    "Physics": 82
  },
  "name": "Asha",
  "percentage": 86.5,
  "result": "PASS",
  "roll": 1,
  "total": 173
}

GET /students/2/report
{
  "marks": {
    "Maths": 30,
    "Physics": 88
  },
  "name": "Rahul",
  "percentage": 59.0,
  "result": "FAIL",
  "roll": 2,
  "total": 118
}

GET /toppers?limit=2
[
  {
    "name": "Priya",
    "roll": 3,
    "total": 179
  },
  {
    "name": "Asha",
    "roll": 1,
    "total": 173
  }
]

PUT /students/1/marks/Maths with {"marks": 105}
{
  "error": "marks must be a whole number from 0 to 100"
}

PUT /students/9/marks/Maths with {"marks": 50}
{
  "error": "No student with roll number 9"
}
```

Rahul fails because of Maths 30, even though his percentage is fine.

## Where to go from here

You can now build, test, secure and deploy a real API. Good next steps:

- **PostgreSQL** instead of SQLite, with **SQLAlchemy**, the most used database library in Python.
- **User accounts**: passwords stored as hashes, and a login that gives each user their own token.
- **FastAPI**, a newer Python framework built around type hints, or **Django**, a bigger framework
  with an admin panel and a database layer built in.
- A **frontend** that uses your API, so you've built both halves of an app.

## Stuck?

- **`sqlite3.OperationalError: near "ON": syntax error`**: your SQLite is very old. Python 3.10 and
  newer come with one that supports upserts.
- **The report's `marks` is empty after a `PUT`**: you forgot `db.commit()` in the `PUT` route.
- **Toppers lists a student twice**: the `GROUP BY s.roll` is missing.
- **`percentage` shows `86.50000001`**: round it with `round(value, 2)`.
