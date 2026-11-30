---
slug: blueprints-and-the-app-factory
title: Blueprints and the app factory
section: Growing the app
minutes: 25
---

`app.py` is getting long: database code, helpers, routes and error handlers, all in one file. Add
students, courses and results, and it would be hundreds of lines. Real Flask projects split the
app into a **package** of small files, each with one job. Two Flask tools make that work:
**blueprints** and the **app factory**.

## The new layout

Make a folder called `notes_app` in your project, and move things into it:

```text
notes-api/
├── .venv/
└── notes_app/
    ├── __init__.py    the app factory: builds the app
    ├── db.py          everything about the database
    ├── notes.py       the notes routes (a blueprint)
    └── schema.sql
```

A folder with an `__init__.py` is a Python **package**: you can import from it. Delete the old
`app.py` and `notes.db` once the new files are in place.

## db.py: the database in one place

**notes_app/db.py**

```python
import sqlite3

from flask import current_app, g


def get_db():
    if "db" not in g:
        g.db = sqlite3.connect(current_app.config["DATABASE"])
        g.db.row_factory = sqlite3.Row
    return g.db


def close_db(error=None):
    db = g.pop("db", None)
    if db is not None:
        db.close()


def init_db():
    with current_app.open_resource("schema.sql") as f:
        get_db().executescript(f.read().decode())


def init_app(app):
    app.teardown_appcontext(close_db)

    @app.cli.command("init-db")
    def init_db_command():
        init_db()
        print("Created a fresh database.")
```

There's no `app` to import here, so this file uses **`current_app`**: whichever app is handling the
current request or command. The database file name now comes from the app's config, and
`open_resource` finds `schema.sql` next to the package's code, whichever folder you run from.

## notes.py: a blueprint

A **blueprint** is a group of routes that you register on an app later. It uses `@bp.get` where you
used `@app.get`:

**notes_app/notes.py**

```python
from flask import Blueprint, abort, request

from .db import get_db

bp = Blueprint("notes", __name__, url_prefix="/notes")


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


@bp.get("")
def list_notes():
    q = request.args.get("q", "")
    rows = get_db().execute(
        "SELECT * FROM notes WHERE title LIKE ? OR body LIKE ? ORDER BY id",
        (f"%{q}%", f"%{q}%"),
    ).fetchall()
    return [dict(row) for row in rows]


@bp.get("/<int:note_id>")
def get_note(note_id):
    return find_note(note_id)


@bp.post("")
def create_note():
    title, body = read_note()
    db = get_db()
    cursor = db.execute("INSERT INTO notes (title, body) VALUES (?, ?)", (title, body))
    db.commit()
    return find_note(cursor.lastrowid), 201


@bp.put("/<int:note_id>")
def update_note(note_id):
    find_note(note_id)
    title, body = read_note()
    db = get_db()
    db.execute("UPDATE notes SET title = ?, body = ? WHERE id = ?", (title, body, note_id))
    db.commit()
    return find_note(note_id)


@bp.delete("/<int:note_id>")
def delete_note(note_id):
    find_note(note_id)
    db = get_db()
    db.execute("DELETE FROM notes WHERE id = ?", (note_id,))
    db.commit()
    return "", 204
```

`url_prefix="/notes"` is added to every route in the blueprint, so `@bp.get("")` is `/notes` and
`@bp.get("/<int:note_id>")` is `/notes/<id>`. `from .db import get_db` means "from `db.py` in this
same package".

## \_\_init\_\_.py: the app factory

**notes_app/\_\_init\_\_.py**

```python
from flask import Flask

from . import db, notes


def create_app(test_config=None):
    app = Flask(__name__)
    app.config.from_mapping(DATABASE="notes.db")
    if test_config:
        app.config.update(test_config)

    db.init_app(app)
    app.register_blueprint(notes.bp)

    @app.errorhandler(400)
    @app.errorhandler(404)
    def client_error(error):
        return {"error": error.description}, error.code

    return app
```

Instead of one global `app`, a function **builds** the app and returns it. That's the **app
factory**. Flask finds `create_app` by itself. The `test_config` parameter lets tests build an app
with their own settings, like a separate database; lesson 22 uses it.

## Running it

Point `--app` at the package:

```bash
flask --app notes_app init-db
flask --app notes_app run --debug
```

`flask routes` lists every route the app knows. It's a quick way to check the blueprint was
registered:

```bash
flask --app notes_app routes
```

## Your turn

- [ ] Make the `notes_app` package with the four files, and delete the old `app.py`.
- [ ] Run `init-db`, then `flask --app notes_app routes`.
- [ ] Start the server, create `note1.json` and request `/notes/9`.
- [ ] Add a second blueprint, `notes_app/health.py`, with `url_prefix="/health"` and one route that
      returns `{"status": "ok", "notes": N}` (the number of notes). Register it in `create_app`.

**Expected output** of `flask --app notes_app routes` (with the health blueprint added):

```text
Endpoint           Methods  Rule
-----------------  -------  -----------------------
health.health      GET      /health
notes.create_note  POST     /notes
notes.delete_note  DELETE   /notes/<int:note_id>
notes.get_note     GET      /notes/<int:note_id>
notes.list_notes   GET      /notes
notes.update_note  PUT      /notes/<int:note_id>
static             GET      /static/<path:filename>
```

The `static` route comes with every Flask app, for serving files. And after creating one note:

```text
$ curl http://127.0.0.1:5000/health
{
  "notes": 1,
  "status": "ok"
}
```

## Stuck?

- **`ImportError: attempted relative import with no known parent package`**: you ran a file
  directly with `python notes.py`. Always start through `flask --app notes_app`.
- **`RuntimeError: Working outside of application context`**: `current_app` and `g` only work
  during a request or a `flask` command, not at the top of a file.
- **A blueprint's routes give 404**: check `app.register_blueprint(...)` is in `create_app`, and
  check `flask routes`.
