---
slug: project-a-notes-api
title: "Project: a notes API"
section: Talking to your API
minutes: 25
---

Time to put everything together. You'll build a complete API for notes, the kind a study app uses:
list them, read one, create, change and delete. Doing all five on one kind of thing is called
**CRUD** (create, read, update, delete), and almost every backend is built from it.

## The plan

Write the plan before the code. Each line is one route:

| Method   | Path          | Does                        | Answers             |
| -------- | ------------- | --------------------------- | ------------------- |
| `GET`    | `/notes`      | List all notes              | `200`, a list       |
| `GET`    | `/notes/<id>` | One note                    | `200`, or `404`     |
| `POST`   | `/notes`      | Create a note               | `201`, or `400`     |
| `PUT`    | `/notes/<id>` | Replace a note's title/body | `200`, `400`, `404` |
| `DELETE` | `/notes/<id>` | Delete a note               | `204`, or `404`     |

A note looks like `{"id": 1, "title": "DBMS viva", "body": "Revise normal forms"}`. `title` is
required; `body` is optional.

Start a new folder for this project, next to `student-api`, with its own venv (lesson 3), or reuse
the same venv: either works.

## The code

**app.py**

```python
from flask import Flask, abort, request

app = Flask(__name__)

notes = {}
next_id = 1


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
    return {"title": title.strip(), "body": body}


def find_note(note_id):
    note = notes.get(note_id)
    if note is None:
        abort(404, f"No note with id {note_id}")
    return note


@app.get("/notes")
def list_notes():
    return list(notes.values())


@app.get("/notes/<int:note_id>")
def get_note(note_id):
    return find_note(note_id)


@app.post("/notes")
def create_note():
    global next_id
    note = {"id": next_id, **read_note()}
    notes[next_id] = note
    next_id += 1
    return note, 201


@app.put("/notes/<int:note_id>")
def update_note(note_id):
    note = find_note(note_id)
    note.update(read_note())
    return note


@app.delete("/notes/<int:note_id>")
def delete_note(note_id):
    find_note(note_id)
    del notes[note_id]
    return "", 204


@app.errorhandler(400)
@app.errorhandler(404)
def client_error(error):
    return {"error": error.description}, error.code
```

## What's new here

- **A dict keyed by id.** `notes[3]` finds note 3 straight away, without looping over a list.
- **`next_id` counts up and never goes back.** Deleted ids aren't reused, so an old link to note 2
  can never show a different note. `global next_id` lets the function change the variable outside
  it.
- **`abort(400, "message")`** sends an error with your message. The error handler reads it from
  `error.description`, and `error.code` is the status. One handler serves both 400 and 404.
- **Helpers shared by routes.** `read_note()` and `find_note()` are used by several routes, so the
  checks live in one place. Fix a check once, and every route gets it.

## Your turn

Make these JSON files, then send the requests in order:

**note1.json**

```json
{ "title": "DBMS viva", "body": "Revise normal forms" }
```

**note2.json**

```json
{ "title": "Buy lab record" }
```

**note1-edit.json**

```json
{ "title": "DBMS viva", "body": "Revise normal forms and joins" }
```

- [ ] `POST /notes` with `note1.json`, then with `note2.json`.
- [ ] `GET /notes`.
- [ ] `PUT /notes/1` with `note1-edit.json`.
- [ ] `DELETE /notes/2` with `-i`, then `GET /notes/2`.
- [ ] Make `bad.json` with `{"body": "no title"}` and `POST` it to `/notes`.
- [ ] Add search: `GET /notes?q=normal` returns only notes whose title or body contains `q`,
      ignoring capitals. With no `q`, it returns them all.

**Expected output** (the last three steps):

```text
$ curl -i -X DELETE http://127.0.0.1:5000/notes/2
HTTP/1.1 204 NO CONTENT

$ curl http://127.0.0.1:5000/notes/2
{
  "error": "No note with id 2"
}

$ curl -X POST http://127.0.0.1:5000/notes -H "Content-Type: application/json" -d @bad.json
{
  "error": "title is required"
}
```

And search, after creating both notes again on a fresh server:

```text
$ curl "http://127.0.0.1:5000/notes?q=normal"
[
  {
    "body": "Revise normal forms",
    "id": 1,
    "title": "DBMS viva"
  }
]
```

## Stuck?

- **`UnboundLocalError: cannot access local variable 'next_id'`**: you forgot `global next_id` in
  `create_note`.
- **`PUT` gives 404 for a note you just made**: ids start again at 1 every time the server
  restarts, and the notes are gone. Create them again after every restart.
- **Search finds nothing**: lower-case both sides, `q.lower()` and the title's `.lower()`, before
  comparing.
