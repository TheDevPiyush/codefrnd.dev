---
slug: queries-from-flask
title: Queries from Flask
section: Storing data
minutes: 25
---

Your API can read the notes table. Now it will write to it. Along the way you'll meet the most
famous security hole in web apps, **SQL injection**, and the one habit that prevents it.

## Inserting from a request

Add a `POST` route to the `app.py` from the last lesson. Keep `get_db`, `close_db`, `init-db` and
the `GET /notes` route; this one goes below them. It needs `request` too:
`from flask import Flask, g, request`.

**app.py** (new route)

```python
@app.post("/notes")
def create_note():
    data = request.get_json()
    db = get_db()
    cursor = db.execute(
        "INSERT INTO notes (title, body) VALUES (?, ?)",
        (data["title"], data.get("body", "")),
    )
    db.commit()
    return {"id": cursor.lastrowid}, 201
```

- `db.execute(...)` returns a **cursor**, and `cursor.lastrowid` is the id SQLite just gave the new
  row.
- `db.commit()` saves it. Forget it, and the note vanishes when the request ends.

Validation is left out here to keep the focus on SQL; the project in the next lesson puts it back.

## Never build SQL with f-strings

Here's a route that searches by title, written the tempting way:

```python
@app.get("/unsafe-search")
def unsafe_search():
    title = request.args.get("title", "")
    rows = get_db().execute(f"SELECT * FROM notes WHERE title = '{title}'").fetchall()
    return [dict(row) for row in rows]
```

It works for a normal title. Now search for this title: `x' OR '1'='1`. The f-string builds this
SQL:

```sql
SELECT * FROM notes WHERE title = 'x' OR '1'='1'
```

The quote in the input **ended** the text early, and the rest became part of the query. `'1'='1'`
is always true, so it returns every note. A real attacker would read other people's data, or
delete tables, the same way. That's **SQL injection**.

curl's `--get --data-urlencode` puts awkward text safely into the query string:

```bash
curl --get http://127.0.0.1:5000/unsafe-search --data-urlencode "title=x' OR '1'='1"
```

It even breaks innocent input: a title like `Rahul's notes` makes the SQL invalid, and the server
crashes with `sqlite3.OperationalError: near "s": syntax error`.

## The fix: ? placeholders

Pass values separately, with `?` in the SQL:

```python
@app.get("/search")
def search():
    title = request.args.get("title", "")
    rows = get_db().execute("SELECT * FROM notes WHERE title = ?", (title,)).fetchall()
    return [dict(row) for row in rows]
```

Now SQLite treats the whole input as **one value**, never as SQL, whatever quotes it contains. The
attack just searches for a note literally titled `x' OR '1'='1`, and finds none.

The rule has no exceptions: **every value from a request goes in through `?`**. Note the comma in
`(title,)`: that makes a tuple with one item.

## Your turn

- [ ] Add `POST /notes`, `/unsafe-search` and `/search`. Run `init-db`, then create the two notes
      from lesson 12 (`note1.json`, `note2.json`).
- [ ] Search for `DBMS viva` with both routes.
- [ ] Send the attack `x' OR '1'='1` to both routes.
- [ ] Send `Rahul's notes` to `/unsafe-search` and read the error in the server's terminal.
- [ ] Delete `/unsafe-search` from your code. It has done its job.

**Expected output:**

```text
$ curl --get http://127.0.0.1:5000/unsafe-search --data-urlencode "title=x' OR '1'='1"
[
  {
    "body": "Revise normal forms",
    "id": 1,
    "title": "DBMS viva"
  },
  {
    "body": "",
    "id": 2,
    "title": "Buy lab record"
  }
]

$ curl --get http://127.0.0.1:5000/search --data-urlencode "title=x' OR '1'='1"
[]
```

## Stuck?

- **`sqlite3.ProgrammingError: Incorrect number of bindings supplied`**: the number of `?` marks
  must match the number of values, and one value still needs a tuple: `(title,)`.
- **The new note isn't there after a restart**: you forgot `db.commit()`.
- **`sqlite3.OperationalError: no such table: notes`**: run `flask --app app init-db` first.
