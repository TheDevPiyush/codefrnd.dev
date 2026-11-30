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

| Method   | Path         | Does                        | Answers             |
| -------- | ------------ | --------------------------- | ------------------- |
| `GET`    | `/notes`     | List all notes              | `200`, an array     |
| `GET`    | `/notes/:id` | One note                    | `200`, or `404`     |
| `POST`   | `/notes`     | Create a note               | `201`, or `400`     |
| `PUT`    | `/notes/:id` | Replace a note's title/body | `200`, `400`, `404` |
| `DELETE` | `/notes/:id` | Delete a note               | `204`, or `404`     |

A note looks like `{"id": 1, "title": "DBMS viva", "body": "Revise normal forms"}`. `title` is
required; `body` is optional.

Make a new project folder for it, `notes-api`, set up as in lesson 3 (`npm init -y`,
`npm pkg set type=module`, `npm install express`, `.gitignore`).

## The code

**index.js**

```js
import express from "express";

const app = express();
app.set("json spaces", 2);
app.use(express.json());

class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

const notes = new Map();
let nextId = 1;

function readNote(body) {
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    throw new HttpError(400, "Send the note as a JSON object");
  }
  if (typeof body.title !== "string" || body.title.trim() === "") {
    throw new HttpError(400, "title is required");
  }
  const text = body.body ?? "";
  if (typeof text !== "string") {
    throw new HttpError(400, "body must be text");
  }
  return { title: body.title.trim(), body: text };
}

function findNote(id) {
  const note = notes.get(Number(id));
  if (!note) {
    throw new HttpError(404, `No note with id ${id}`);
  }
  return note;
}

app.get("/notes", (req, res) => {
  res.json([...notes.values()]);
});

app.get("/notes/:id", (req, res) => {
  res.json(findNote(req.params.id));
});

app.post("/notes", (req, res) => {
  const note = { id: nextId, ...readNote(req.body) };
  notes.set(nextId, note);
  nextId += 1;
  res.status(201).json(note);
});

app.put("/notes/:id", (req, res) => {
  const note = findNote(req.params.id);
  Object.assign(note, readNote(req.body));
  res.json(note);
});

app.delete("/notes/:id", (req, res) => {
  const note = findNote(req.params.id);
  notes.delete(note.id);
  res.status(204).end();
});

app.use((req, res) => {
  res.status(404).json({ error: "Not found" });
});

app.use((err, req, res, next) => {
  if (err instanceof HttpError) {
    res.status(err.status).json({ error: err.message });
    return;
  }
  if (err.type === "entity.parse.failed") {
    res.status(400).json({ error: "The body is not valid JSON" });
    return;
  }
  console.error(err);
  res.status(500).json({ error: "Something went wrong on our side" });
});

app.listen(3000, (error) => {
  if (error) {
    throw error;
  }
  console.log("Server running at http://127.0.0.1:3000");
});
```

## What's new here

- **A `Map` keyed by id.** `notes.get(3)` finds note 3 straight away, without searching an array.
  The key is a number, so `findNote` turns the text id from the URL into a number first.
- **`nextId` counts up and never goes back.** Deleted ids aren't reused, so an old link to note 2
  can never show a different note.
- **`throw new HttpError(404, ...)`.** Instead of `res.status(...).json(...)` and `return` in every
  route, helpers **throw** an error that carries a status. Express catches anything thrown in a
  route and passes it to the error handler, which turns it into a JSON response. The routes stay
  short, and every check lives in one helper.
- **`...readNote(req.body)`** copies the checked `title` and `body` into the new note. In `PUT`,
  `Object.assign` copies them onto the existing note.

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

**Expected output** (the last steps):

```text
$ curl -i -X DELETE http://127.0.0.1:3000/notes/2
HTTP/1.1 204 No Content

$ curl http://127.0.0.1:3000/notes/2
{
  "error": "No note with id 2"
}

$ curl -X POST http://127.0.0.1:3000/notes -H "Content-Type: application/json" -d @bad.json
{
  "error": "title is required"
}
```

And search, after creating both notes again on a fresh server:

```text
$ curl "http://127.0.0.1:3000/notes?q=normal"
[
  {
    "id": 1,
    "title": "DBMS viva",
    "body": "Revise normal forms"
  }
]
```

## Stuck?

- **Every note gives 404**: `notes.get("1")` and `notes.get(1)` are different keys in a `Map`.
  Convert the id with `Number(...)`.
- **`PUT` gives 404 for a note you just made**: the notes are gone after every restart, and ids
  start again at 1. Create them again.
- **An `HttpError` comes back as a 500**: the error handler must check `err instanceof HttpError`
  before the 500 fallback.
