---
slug: routers-across-files
title: Routers across files
section: Middleware and structure
minutes: 25
---

`index.js` is getting long: error classes, helpers, middleware, every route. Add students, courses
and results, and it would be hundreds of lines. Real Express projects split the app into small
files, each with one job. The main tool is the **router**.

## The new layout

```text
notes-api/
├── package.json
├── server.js         starts the server
├── app.js            builds the app: middleware, routers, error handling
├── errors.js         HttpError and the two error middlewares
└── routes/
    └── notes.js      the notes routes (a router)
```

Delete `index.js` once the new files are in place.

## Modules: export and import

Each file is a **module**. Anything a module wants to share, it marks with `export`; other files
take it with `import`. Paths to your own files start with `./` or `../` and include `.js`.

**errors.js**

```js
export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export function notFound(req, res) {
  res.status(404).json({ error: "Not found" });
}

export function errorHandler(err, req, res, next) {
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
}
```

## A router

A **router** is a mini app with its own routes, which you attach to the main app at a path. Its
routes are written **relative** to that path:

**routes/notes.js**

```js
import express from "express";
import { HttpError } from "../errors.js";

const router = express.Router();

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

router.get("/", (req, res) => {
  res.json([...notes.values()]);
});

router.get("/:id", (req, res) => {
  res.json(findNote(req.params.id));
});

router.post("/", (req, res) => {
  const note = { id: nextId, ...readNote(req.body) };
  notes.set(nextId, note);
  nextId += 1;
  res.status(201).json(note);
});

router.put("/:id", (req, res) => {
  const note = findNote(req.params.id);
  Object.assign(note, readNote(req.body));
  res.json(note);
});

router.delete("/:id", (req, res) => {
  const note = findNote(req.params.id);
  notes.delete(note.id);
  res.status(204).end();
});

export default router;
```

`export default router` makes the router the file's main export, so others can import it under any
name.

## app.js and server.js

**app.js**

```js
import express from "express";
import { errorHandler, notFound } from "./errors.js";
import notesRouter from "./routes/notes.js";

const app = express();
app.set("json spaces", 2);
app.use(express.json());

app.use((req, res, next) => {
  const start = Date.now();
  res.on("finish", () => {
    console.log(`${req.method} ${req.originalUrl} ${res.statusCode} ${Date.now() - start}ms`);
  });
  next();
});

app.use("/notes", notesRouter);

app.use(notFound);
app.use(errorHandler);

export default app;
```

`app.use("/notes", notesRouter)` attaches the router at `/notes`, so its `"/"` is `/notes` and its
`"/:id"` is `/notes/:id`.

**server.js**

```js
import app from "./app.js";

app.listen(3000, (error) => {
  if (error) {
    throw error;
  }
  console.log("Server running at http://127.0.0.1:3000");
});
```

Why separate `app.js` from `server.js`? `app.js` **builds** the app without starting it. Tests in
lesson 22 import `app.js` and send it requests without opening a real port; only `server.js`
listens.

Start it the same way as before, with the new file name:

```bash
node --watch server.js
```

## Your turn

- [ ] Make the four files and delete `index.js`. Start the server with `node --watch server.js`.
- [ ] Create `note1.json` and request `/notes/9`.
- [ ] Add a second router, `routes/health.js`, with one route that returns `{"status": "ok"}`, and
      attach it at `/health` in `app.js`.

**Expected output:**

```text
$ curl http://127.0.0.1:3000/notes/9
{
  "error": "No note with id 9"
}

$ curl http://127.0.0.1:3000/health
{
  "status": "ok"
}
```

## Stuck?

- **`Error [ERR_MODULE_NOT_FOUND]: Cannot find module '.../errors'`**: imports of your own files
  need the `.js` at the end: `"./errors.js"`.
- **`SyntaxError: The requested module './errors.js' does not provide an export named 'HttpError'`**:
  add `export` before the class in `errors.js`, and check the spelling.
- **`/health` gives the JSON 404**: attach the router **before** `app.use(notFound)`.
