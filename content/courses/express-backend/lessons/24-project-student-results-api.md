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

| Method | Path                             | Body               | Answers                                                                               |
| ------ | -------------------------------- | ------------------ | ------------------------------------------------------------------------------------- |
| `GET`  | `/students`                      |                    | `200`, all students                                                                   |
| `POST` | `/students`                      | `{"name": "Asha"}` | `201`, the new student; `400` if no name                                              |
| `PUT`  | `/students/:roll/marks/:subject` | `{"marks": 91}`    | `200`, sets or replaces that subject's marks; `400` if not 0–100; `404` if no student |
| `GET`  | `/students/:roll/report`         |                    | `200`, the report below; `404` if no student                                          |
| `GET`  | `/toppers?limit=3`               |                    | `200`, the students with the highest totals, highest first                            |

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

`percentage` is the average of the marks, rounded to 2 decimal places:
`Math.round(average * 100) / 100`. As in the notes API, `POST` and `PUT` need the token, and every
error is JSON.

## The structure

Copy the shape of your notes project into a new folder called `results-api`:

```text
results-api/
├── .env                 PORT and API_TOKEN
├── .env.test
├── package.json         dev, start and test scripts
├── server.js            same as the notes project
├── app.js
├── auth.js              same as the notes project
├── errors.js            same as the notes project
├── db.js
├── routes/
│   └── students.js      all five routes
└── test/
    └── students.test.js
```

`server.js`, `auth.js` and `errors.js` carry over unchanged. That's the reward for splitting the
notes app up properly.

## The schema

Two tables, created in `db.js`. Each row in `marks` is one subject for one student:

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

`PRIMARY KEY (roll, subject)` means a student can't have the same subject twice. `db.exec` can run
both statements in one call.

## Two hints

**Setting marks.** `PUT` must create the row the first time and replace it after that. SQLite does
both in one statement, called an **upsert**:

```js
db.prepare(
  "INSERT INTO marks (roll, subject, marks) VALUES (?, ?, ?)" +
    " ON CONFLICT (roll, subject) DO UPDATE SET marks = excluded.marks",
).run(roll, subject, marks);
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

Build the report in JavaScript: fetch the student's marks, turn the rows into an object with
`Object.fromEntries`, and work out the total, percentage and result.

## Steps

1. Make the folder, `package.json` (lesson 3), the npm scripts and `.env`. Copy the three unchanged
   files.
2. `db.js`, then `GET` and `POST /students`. Test them with Thunder Client.
3. `PUT` marks, with the 0–100 check: `Number.isInteger(marks)` and the range.
4. The report. Then toppers.
5. Tests for every route, including the errors.

Use Thunder Client for this project, with the token in the **Auth** tab. Its JSON body box avoids all
the quoting trouble.

## Your turn

- [ ] Build all five routes, with the token check and JSON errors.
- [ ] Add Asha, Rahul and Priya. Give Asha Maths 91 and Physics 78, Rahul Maths 30 and Physics 88,
      and Priya Maths 84 and Physics 95.
- [ ] Change Asha's Physics to 82 with another `PUT`.
- [ ] Get the reports for Asha and Rahul, and the top 2.
- [ ] Try marks of `105`, and marks for roll number 9.
- [ ] Write at least 6 tests, and get them all passing with `npm test`.
- [ ] Deploy it to Render, as in lesson 23.

**Expected output:**

```text
GET /students/1/report
{
  "roll": 1,
  "name": "Asha",
  "marks": {
    "Maths": 91,
    "Physics": 82
  },
  "total": 173,
  "percentage": 86.5,
  "result": "PASS"
}

GET /students/2/report
{
  "roll": 2,
  "name": "Rahul",
  "marks": {
    "Maths": 30,
    "Physics": 88
  },
  "total": 118,
  "percentage": 59,
  "result": "FAIL"
}

GET /toppers?limit=2
[
  {
    "roll": 3,
    "name": "Priya",
    "total": 179
  },
  {
    "roll": 1,
    "name": "Asha",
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

- **PostgreSQL** instead of SQLite, with a library like **Prisma** or **Drizzle**.
- **User accounts**: passwords stored as hashes, and a login that gives each user their own token.
- **TypeScript**, which catches many mistakes before your code runs, and is used in most Node
  backends today.
- A **frontend** with React that uses your API, so you've built both halves of an app.

## Stuck?

- **`Error: near "ON": syntax error`**: your SQLite is very old. Node 24 and newer come with one that
  supports upserts.
- **The report's `marks` is empty**: the `PUT` used a different roll, or the subject names differ in
  capitals: `Maths` and `maths` are different subjects.
- **Toppers lists a student twice**: the `GROUP BY s.roll` is missing.
- **`percentage` shows `86.50000001`**: round it with `Math.round(value * 100) / 100`.
