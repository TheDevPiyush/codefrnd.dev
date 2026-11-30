---
slug: sqlite-from-node
title: SQLite from Node
section: Storing data
minutes: 20
---

Every time your server restarts, every note you added disappears. They lived in a `Map`, in the
computer's memory, and memory is wiped when the program stops. Real apps keep data in a
**database**: a program that stores data in files on disk, safely, and finds it again quickly.

## SQLite, built into Node

There are many databases: PostgreSQL, MySQL, MongoDB. You'll use **SQLite**, because:

- the whole database is one file, like `college.db`, in your project folder;
- there's nothing to install: Node comes with it, as the `node:sqlite` module;
- you talk to it with **SQL**, the same language every relational database uses.

What you learn here carries over to PostgreSQL almost unchanged. If you've done the SQL for
Beginners course, the queries will look familiar; if not, you only need `CREATE TABLE`, `INSERT`,
`SELECT`, `UPDATE` and `DELETE`, and each is explained when it appears.

## A first script, without Express

Before mixing in Express, try SQLite on its own. Make a new file in your project folder:

**db-demo.js**

```js
import { DatabaseSync } from "node:sqlite";

const db = new DatabaseSync("college.db");
db.exec(`
  CREATE TABLE IF NOT EXISTS students (
    roll INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    city TEXT NOT NULL
  )
`);

const insert = db.prepare("INSERT INTO students (name, city) VALUES (?, ?)");
insert.run("Asha", "Pune");

for (const row of db.prepare("SELECT roll, name, city FROM students").all()) {
  console.log(row.roll, row.name, row.city);
}

db.close();
```

```bash
node db-demo.js
```

```text
1 Asha Pune
```

## What each part does

- `new DatabaseSync("college.db")` opens the database file, and creates it if it doesn't exist.
  "Sync" means each call finishes before the next line runs, which keeps the code simple.
- `db.exec(...)` runs SQL that returns nothing. `CREATE TABLE IF NOT EXISTS` makes the table the
  first time, and does nothing after that.
- `roll INTEGER PRIMARY KEY` makes `roll` the row's unique id. SQLite fills it in: 1, 2, 3...
- `db.prepare(sql)` gets a statement ready. Then:
  - `.run(...)` runs it for a change (insert, update, delete);
  - `.get(...)` returns the first row, or `undefined` if there's none;
  - `.all(...)` returns every row as an array of objects.
- The `?` marks are **placeholders**. The values go in separately, as arguments to `run`, `get` or
  `all`. The next lesson explains why that matters so much.

Each change is saved to the file straight away.

## It's still there

Run the script again:

```text
1 Asha Pune
2 Asha Pune
```

The first Asha survived: the program ended, but the data was in `college.db` on disk. The script
inserted a second Asha, because it inserts every time it runs.

To look inside a database file, install the **SQLite Viewer** extension in VS Code and click
`college.db`, or use the free app **DB Browser for SQLite**.

## Your turn

- [ ] Delete `college.db`, so you start clean.
- [ ] Write `seed.js`: it creates the `students` table and inserts three students: Asha (Pune),
      Rahul (Delhi) and Priya (Pune). Run it once.
- [ ] Write `pune.js`: it prints the roll and name of every student whose city is `Pune`, with a `?`
      placeholder for the city.
- [ ] Open `college.db` in the SQLite Viewer and look at the table.

**Expected output** of `node pune.js`:

```text
1 Asha
3 Priya
```

## Stuck?

- **`Error: no such table: students`**: the table was never created in this file. Check you're in
  the right folder, and that `seed.js` ran.
- **`Error: No such built-in module: node:sqlite`**: your Node is too old. Install the LTS version
  (lesson 2).
- **`console.log(row)` shows `[Object: null prototype]`**: that's Node's way of printing a row
  object. The data is all there; print the fields you need, as above.
