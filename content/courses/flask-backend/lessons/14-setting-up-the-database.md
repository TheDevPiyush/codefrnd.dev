---
slug: setting-up-the-database
title: Setting up the database
section: Storing data
minutes: 20
---

Now let's connect the database to Flask. A server handles many requests, so you need a tidy way
to open the database for a request, use it, and close it again. Flask has the pieces for that.
You'll build it for the notes API from lesson 12.

## The schema in its own file

The table definitions are called the **schema**. Keep them in a file of their own:

**schema.sql**

```sql
DROP TABLE IF EXISTS notes;

CREATE TABLE notes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    body TEXT NOT NULL DEFAULT ''
);
```

`DROP TABLE IF EXISTS` deletes the old table first, so running this file always gives a fresh,
empty database. `AUTOINCREMENT` makes sure an id is never reused, even after a note is deleted.

## One connection per request

**app.py**

```python
import sqlite3

from flask import Flask, g

app = Flask(__name__)
DATABASE = "notes.db"


def get_db():
    if "db" not in g:
        g.db = sqlite3.connect(DATABASE)
        g.db.row_factory = sqlite3.Row
    return g.db


@app.teardown_appcontext
def close_db(error):
    db = g.pop("db", None)
    if db is not None:
        db.close()


@app.cli.command("init-db")
def init_db():
    db = get_db()
    with open("schema.sql") as f:
        db.executescript(f.read())
    print("Created a fresh database.")


@app.get("/notes")
def list_notes():
    rows = get_db().execute("SELECT * FROM notes ORDER BY id").fetchall()
    return [dict(row) for row in rows]
```

Here's what's new:

- **`g`** is a place to keep things for the current request only. `get_db()` opens the database
  the first time a request needs it, and keeps it in `g.db`, so later calls in the same request
  reuse it.
- **`@app.teardown_appcontext`** runs after every request, even one that crashed. `close_db` closes
  the connection, so they never pile up.
- **`row_factory = sqlite3.Row`** makes rows behave like dictionaries: `row["title"]`. And
  `dict(row)` turns one into a real dict, which Flask can send as JSON.

## A command of your own

`@app.cli.command("init-db")` adds a new command to `flask`. Run it once to create the database:

```bash
flask --app app init-db
```

```text
Created a fresh database.
```

A `notes.db` file appears in your folder. Run it again any time you want to start over; it deletes
everything.

Now start the server and ask for the notes:

```bash
curl http://127.0.0.1:5000/notes
```

```text
[]
```

An empty list: the table exists, and has no rows yet. The next lesson adds them.

## Your turn

- [ ] Make `schema.sql` and the new `app.py`, then run `flask --app app init-db`.
- [ ] Start the server and request `/notes`.
- [ ] Add a second command, `seed-db`, that inserts two notes, `DBMS viva` (body
      `Revise normal forms`) and `Buy lab record` (empty body), commits, and prints
      `Added 2 sample notes.` Run it with `flask --app app seed-db`.
- [ ] Add `GET /notes/count` that returns `{"count": N}`, using `SELECT COUNT(*) FROM notes`.

**Expected output:**

```text
$ flask --app app seed-db
Added 2 sample notes.

$ curl http://127.0.0.1:5000/notes/count
{
  "count": 2
}
```

And `/notes` now lists both notes, with ids 1 and 2.

## Stuck?

- **`Error: No such command 'init-db'`**: the command must be in the file `--app` points to, and the
  function needs the `@app.cli.command("init-db")` line above it.
- **`FileNotFoundError: schema.sql`**: run the command from the project folder, where `schema.sql`
  is.
- **`TypeError: Object of type Row is not JSON serializable`**: turn rows into dicts first:
  `[dict(row) for row in rows]`.
- **`/notes/count` returns `[2]` or a strange object**: `fetchone()` gives a row; read the number
  with `row[0]`.
