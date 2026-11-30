---
slug: why-a-database
title: Why a database
section: Storing data
minutes: 20
---

Every time your server restarts, every student and note you added disappears. They lived in a
Python list or dict, in the computer's memory, and memory is wiped when the program stops. Real
apps keep data in a **database**: a program that stores data in files on disk, safely, and finds it
again quickly.

## SQLite

There are many databases: PostgreSQL, MySQL, MongoDB. You'll use **SQLite**, because:

- the whole database is one file, like `college.db`, in your project folder;
- there's nothing to install: Python comes with the `sqlite3` module built in;
- you talk to it with **SQL**, the same language every relational database uses.

SQLite is a real database, used inside phones, browsers and many apps. What you learn here carries
over to PostgreSQL almost unchanged.

If you've done the SQL for Beginners course, the queries will look familiar. If not, you only need
`CREATE TABLE`, `INSERT`, `SELECT`, `UPDATE` and `DELETE`, and each is explained when it appears.

## A first script, without Flask

Before mixing in Flask, try SQLite on its own. Make a new file in your project folder:

**db_demo.py**

```python
import sqlite3

db = sqlite3.connect("college.db")
db.execute(
    "CREATE TABLE IF NOT EXISTS students ("
    " roll INTEGER PRIMARY KEY,"
    " name TEXT NOT NULL,"
    " city TEXT NOT NULL)"
)
db.execute("INSERT INTO students (name, city) VALUES (?, ?)", ("Asha", "Pune"))
db.commit()

for row in db.execute("SELECT roll, name, city FROM students"):
    print(row)

db.close()
```

```bash
python db_demo.py
```

```text
(1, 'Asha', 'Pune')
```

## What each part does

- `sqlite3.connect("college.db")` opens the database file, and creates it if it doesn't exist.
- `CREATE TABLE IF NOT EXISTS` makes the table the first time, and does nothing after that.
- `roll INTEGER PRIMARY KEY` makes `roll` the row's unique id. SQLite fills it in for you: 1, 2,
  3, and so on.
- The `?` marks in the `INSERT` are **placeholders**. The values come separately, in the tuple
  after the SQL. Lesson 15 explains why this matters so much.
- `db.commit()` saves the changes to the file. Without it, the insert is thrown away when the
  program ends.
- Each row comes back as a tuple, like `(1, 'Asha', 'Pune')`.

## It's still there

Run the script again:

```text
(1, 'Asha', 'Pune')
(2, 'Asha', 'Pune')
```

The first Asha survived: the program ended, but the data was in `college.db` on disk. The script
inserted a second Asha, because it inserts every time it runs.

To look inside a database file, install the **SQLite Viewer** extension in VS Code and click
`college.db`, or use the free app **DB Browser for SQLite**.

## Your turn

- [ ] Delete `college.db`, so you start clean.
- [ ] Write `seed.py`: it creates the `students` table and inserts three students: Asha (Pune),
      Rahul (Delhi) and Priya (Pune), then commits. Run it once.
- [ ] Write `pune.py`: it prints the roll and name of every student whose city is `Pune`, using a
      `?` placeholder for the city.
- [ ] Open `college.db` in the SQLite Viewer and look at the table.

**Expected output** of `python pune.py`:

```text
(1, 'Asha')
(3, 'Priya')
```

## Stuck?

- **`sqlite3.OperationalError: no such table: students`**: the table was never created in this
  file. Check you're in the right folder, and that `seed.py` ran.
- **The data disappears**: you forgot `db.commit()` after inserting.
- **`sqlite3.IntegrityError: NOT NULL constraint failed`**: you inserted a row without a value for
  a `NOT NULL` column.
- **`(2, ...)` instead of `(3, ...)` for Priya**: the ids depend on the order you inserted; that's
  fine, as long as both Pune students are listed.
