---
slug: project-notes-on-sqlite
title: "Project: notes on SQLite"
section: Storing data
minutes: 25
---

Time to finish the job: the notes API from lesson 12, with every route reading and writing the
database. The routes and their answers stay exactly the same, so any app using your API wouldn't
notice. The difference is that the notes now survive a restart.

## The code

Use `schema.sql` from lesson 14. Here's the complete `app.py`:

**app.py**

```python
import sqlite3

from flask import Flask, abort, g, request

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


def read_note():
    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        abort(400, "Send the note as a JSON object")
    title = data.get("title")
    if not isinstance(title, str) or not title.strip():
        abort(400, "title is required")
    body = data.get("body", "")
    if not isinstance(body, str):
        abort(400, "body must be text")
    return title.strip(), body


def find_note(note_id):
    row = get_db().execute("SELECT * FROM notes WHERE id = ?", (note_id,)).fetchone()
    if row is None:
        abort(404, f"No note with id {note_id}")
    return dict(row)


@app.get("/notes")
def list_notes():
    q = request.args.get("q", "")
    rows = get_db().execute(
        "SELECT * FROM notes WHERE title LIKE ? OR body LIKE ? ORDER BY id",
        (f"%{q}%", f"%{q}%"),
    ).fetchall()
    return [dict(row) for row in rows]


@app.get("/notes/<int:note_id>")
def get_note(note_id):
    return find_note(note_id)


@app.post("/notes")
def create_note():
    title, body = read_note()
    db = get_db()
    cursor = db.execute("INSERT INTO notes (title, body) VALUES (?, ?)", (title, body))
    db.commit()
    return find_note(cursor.lastrowid), 201


@app.put("/notes/<int:note_id>")
def update_note(note_id):
    find_note(note_id)
    title, body = read_note()
    db = get_db()
    db.execute("UPDATE notes SET title = ?, body = ? WHERE id = ?", (title, body, note_id))
    db.commit()
    return find_note(note_id)


@app.delete("/notes/<int:note_id>")
def delete_note(note_id):
    find_note(note_id)
    db = get_db()
    db.execute("DELETE FROM notes WHERE id = ?", (note_id,))
    db.commit()
    return "", 204


@app.errorhandler(400)
@app.errorhandler(404)
def client_error(error):
    return {"error": error.description}, error.code
```

## What changed from lesson 12

- `find_note` asks the database with `SELECT ... WHERE id = ?` and `fetchone()`, which gives one
  row or `None`.
- Search moved into SQL: `LIKE ?` with `%` on both sides finds the text anywhere in the title or
  body. SQLite's `LIKE` ignores capitals for English letters. The `%` marks go **in the value**,
  not in the SQL, so it's still safe.
- Create and update each send back the saved note by reading it again with `find_note`. That way
  the client sees exactly what's in the database.
- `next_id` and `global` are gone: the database picks the ids.

## Your turn

- [ ] Run `flask --app app init-db`, then start the server.
- [ ] Create `note1.json` and `note2.json`, then `PUT /notes/1` with `note1-edit.json`.
- [ ] **Stop the server, start it again**, and list the notes.
- [ ] Search with `/notes?q=lab`, delete note 2, and create `note2.json` again. Which id does it get?
- [ ] Add sorting: `GET /notes?sort=title` sorts by title, and `?sort=id` (the default) by id. Any
      other value answers 400 with `{"error": "sort must be id or title"}`.

**Expected output** after the restart:

```text
$ curl http://127.0.0.1:5000/notes
[
  {
    "body": "Revise normal forms and joins",
    "id": 1,
    "title": "DBMS viva"
  },
  {
    "body": "",
    "id": 2,
    "title": "Buy lab record"
  }
]
```

The re-created note gets **id 3**, not 2: `AUTOINCREMENT` never reuses an id.

```text
$ curl "http://127.0.0.1:5000/notes?sort=title"
[
  {
    "body": "",
    "id": 3,
    "title": "Buy lab record"
  },
  {
    "body": "Revise normal forms and joins",
    "id": 1,
    "title": "DBMS viva"
  }
]

$ curl "http://127.0.0.1:5000/notes?sort=name"
{
  "error": "sort must be id or title"
}
```

A tip for sorting: `?` placeholders work for **values**, not for column names. Check `sort` against
a fixed list of allowed names first, then put the checked name into the SQL. Never put the raw
input there.

## Stuck?

- **The notes are gone after a restart**: you ran `init-db` again (it starts fresh), or a write
  route is missing `db.commit()`.
- **`sqlite3.OperationalError: no such column: name`**: your sort put unchecked input into the SQL.
  Check it against the allowed list first.
- **Search with `q` returns nothing**: the `%` signs must be in the value: `f"%{q}%"`.
