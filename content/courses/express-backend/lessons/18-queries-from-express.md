---
slug: queries-from-express
title: Queries from Express
section: Storing data
minutes: 25
---

Now let's connect the database to your notes API. You'll give the database its own module, query it
from the routes, and meet the most famous security hole in web apps, **SQL injection**, along with
the one habit that prevents it.

## db.js

The database is opened once, when the app starts, and shared by every route:

**db.js**

```js
import { DatabaseSync } from "node:sqlite";

export const db = new DatabaseSync(process.env.DATABASE_FILE ?? "notes.db");

db.exec(`
  CREATE TABLE IF NOT EXISTS notes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    body TEXT NOT NULL DEFAULT ''
  )
`);
```

- The file name comes from an environment variable, `DATABASE_FILE`, with `notes.db` as the
  default. Tests in lesson 22 use a different file.
- Creating the table with `IF NOT EXISTS` on every start means there's no separate setup step.
- `AUTOINCREMENT` makes sure an id is never reused, even after a note is deleted.
- Add `*.db` to `.gitignore`: data doesn't belong in Git.

## Reading and writing

In `routes/notes.js`, import `db` and use it in place of the `Map`. Listing and creating look like
this:

**routes/notes.js** (two routes)

```js
router.get("/", (req, res) => {
  res.json(db.prepare("SELECT * FROM notes ORDER BY id").all());
});

router.post("/", (req, res) => {
  const { title, body } = readNote(req.body);
  const result = db.prepare("INSERT INTO notes (title, body) VALUES (?, ?)").run(title, body);
  res.status(201).json({ id: result.lastInsertRowid, title, body });
});
```

`run` returns `{ changes, lastInsertRowid }`: how many rows changed, and the id SQLite gave the new
row. The import at the top of the file is `import { db } from "../db.js";`. The next lesson
converts the other routes.

## Never build SQL with template strings

Here's a route that searches by title, written the tempting way. (Routes like this must come
**before** `router.get("/:id")`, or Express would treat `unsafe-search` as an id.)

```js
router.get("/unsafe-search", (req, res) => {
  const title = typeof req.query.title === "string" ? req.query.title : "";
  res.json(db.prepare(`SELECT * FROM notes WHERE title = '${title}'`).all());
});
```

It works for a normal title. Now search for this title: `x' OR '1'='1`. The template string builds
this SQL:

```sql
SELECT * FROM notes WHERE title = 'x' OR '1'='1'
```

The quote in the input **ended** the text early, and the rest became part of the query. `'1'='1'` is
always true, so it returns every note. A real attacker would read other people's data, or delete
tables, the same way. That's **SQL injection**.

curl's `--get --data-urlencode` puts awkward text safely into the query string:

```bash
curl --get http://127.0.0.1:3000/notes/unsafe-search --data-urlencode "title=x' OR '1'='1"
```

It even breaks innocent input: a title like `Rahul's notes` makes the SQL invalid, and the terminal
shows `Error: near "s": syntax error`.

## The fix: ? placeholders

```js
router.get("/search", (req, res) => {
  const title = typeof req.query.title === "string" ? req.query.title : "";
  res.json(db.prepare("SELECT * FROM notes WHERE title = ?").all(title));
});
```

Now SQLite treats the whole input as **one value**, never as SQL, whatever quotes it contains. The
attack just searches for a note literally titled `x' OR '1'='1`, and finds none.

The rule has no exceptions: **every value from a request goes in through `?`**.

## Your turn

- [ ] Make `db.js`, and change the list and create routes to use the database.
- [ ] Add `/unsafe-search` and `/search` above `router.get("/:id")`.
- [ ] Start the server, create `note1.json` and `note2.json` (with your token), and stop and start
      the server: the notes are still there.
- [ ] Send the attack `x' OR '1'='1` to both search routes, and `Rahul's notes` to the unsafe one.
- [ ] Delete `/unsafe-search` from your code. It has done its job.

**Expected output:**

```text
$ curl --get http://127.0.0.1:3000/notes/unsafe-search --data-urlencode "title=x' OR '1'='1"
[
  {
    "id": 1,
    "title": "DBMS viva",
    "body": "Revise normal forms"
  },
  {
    "id": 2,
    "title": "Buy lab record",
    "body": ""
  }
]

$ curl --get http://127.0.0.1:3000/notes/search --data-urlencode "title=x' OR '1'='1"
[]

$ curl --get http://127.0.0.1:3000/notes/unsafe-search --data-urlencode "title=Rahul's notes"
{
  "error": "Something went wrong on our side"
}
```

The last one is your error middleware at work: the crash became a polite 500, and the details went
to the terminal.

## Stuck?

- **`/notes/search` gives `No note with id search`**: the search routes are below `/:id`. Move them
  up.
- **`Error: no such table: notes`**: `db.js` wasn't imported anywhere, so the table was never
  created. Import it in `routes/notes.js`.
- **`Error: column index out of range`**: you passed more values than there are `?` marks. Pass
  too few, and SQLite silently uses `NULL` for the rest, which often ends in
  `NOT NULL constraint failed`. Count the `?` marks and the values.
