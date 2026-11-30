---
slug: project-notes-on-sqlite
title: "Project: notes on SQLite"
section: Storing data
minutes: 25
---

Time to finish the job: every notes route reads and writes the database. The routes and their
answers stay exactly the same as in lesson 12, so any app using your API wouldn't notice. The
difference is that the notes now survive a restart.

## The routes

Keep `db.js` from the last lesson, and `auth.js`, `errors.js`, `app.js` and `server.js` as they
are. Here's the complete router:

**routes/notes.js**

```js
import express from "express";
import { requireTokenForChanges } from "../auth.js";
import { db } from "../db.js";
import { HttpError } from "../errors.js";

const router = express.Router();
router.use(requireTokenForChanges);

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
  const note = db.prepare("SELECT * FROM notes WHERE id = ?").get(Number(id));
  if (!note) {
    throw new HttpError(404, `No note with id ${id}`);
  }
  return note;
}

router.get("/", (req, res) => {
  const q = typeof req.query.q === "string" ? req.query.q : "";
  const notes = db
    .prepare("SELECT * FROM notes WHERE title LIKE ? OR body LIKE ? ORDER BY id")
    .all(`%${q}%`, `%${q}%`);
  res.json(notes);
});

router.get("/:id", (req, res) => {
  res.json(findNote(req.params.id));
});

router.post("/", (req, res) => {
  const { title, body } = readNote(req.body);
  const result = db.prepare("INSERT INTO notes (title, body) VALUES (?, ?)").run(title, body);
  res.status(201).json(findNote(result.lastInsertRowid));
});

router.put("/:id", (req, res) => {
  findNote(req.params.id);
  const { title, body } = readNote(req.body);
  db.prepare("UPDATE notes SET title = ?, body = ? WHERE id = ?").run(
    title,
    body,
    Number(req.params.id),
  );
  res.json(findNote(req.params.id));
});

router.delete("/:id", (req, res) => {
  findNote(req.params.id);
  db.prepare("DELETE FROM notes WHERE id = ?").run(Number(req.params.id));
  res.status(204).end();
});

export default router;
```

## What changed from lesson 12

- `findNote` asks the database with `.get(...)`, which gives one row or `undefined`.
- Search moved into SQL: `LIKE ?` with `%` on both sides finds the text anywhere in the title or
  body, ignoring capitals for English letters. The `%` marks go **in the value**, so it's still
  safe.
- Create and update send back the saved note by reading it again with `findNote`, so the client sees
  exactly what's in the database.
- The `Map` and `nextId` are gone: the database picks the ids.

## Your turn

- [ ] Replace `routes/notes.js` and start the server with `npm run dev`.
- [ ] Create `note1.json` and `note2.json`, then `PUT /notes/1` with `note1-edit.json` (all with
      your token).
- [ ] **Stop the server, start it again**, and list the notes.
- [ ] Search with `/notes?q=lab`, delete note 2, and create `note2.json` again. Which id does it get?
- [ ] Add sorting: `GET /notes?sort=title` sorts by title, and `?sort=id` (the default) by id. Any
      other value answers 400 with `{"error": "sort must be id or title"}`.

**Expected output** after the restart:

```text
$ curl http://127.0.0.1:3000/notes
[
  {
    "id": 1,
    "title": "DBMS viva",
    "body": "Revise normal forms and joins"
  },
  {
    "id": 2,
    "title": "Buy lab record",
    "body": ""
  }
]
```

The re-created note gets **id 3**, not 2: `AUTOINCREMENT` never reuses an id.

On a fresh database with the two notes from `note1.json` and `note2.json`:

```text
$ curl "http://127.0.0.1:3000/notes?sort=title"
[
  {
    "id": 2,
    "title": "Buy lab record",
    "body": ""
  },
  {
    "id": 1,
    "title": "DBMS viva",
    "body": "Revise normal forms"
  }
]

$ curl "http://127.0.0.1:3000/notes?sort=name"
{
  "error": "sort must be id or title"
}
```

A tip for sorting: `?` placeholders work for **values**, not for column names. Check `sort` against
the allowed names first, then put the checked name into the SQL. Never put the raw input there.

To start over with an empty database, stop the server and delete `notes.db`.

## Stuck?

- **The notes are gone after a restart**: check `DATABASE_FILE` isn't set to a different file in
  `.env`, and that you're starting the server from the project folder.
- **`Error: no such column: name`**: your sort put unchecked input into the SQL. Check it against the
  allowed list first.
- **Search with `q` returns nothing**: the `%` signs must be in the value: `` `%${q}%` ``.
