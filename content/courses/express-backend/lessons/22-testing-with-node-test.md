---
slug: testing-with-node-test
title: Testing with node:test
section: Shipping it
minutes: 25
---

So far you checked your API by hand with curl, after every change. That gets slow, and you forget
things. **Automated tests** are small functions that send requests and check the answers. Write them
once, and run all of them in a second, every time you change something.

## Two tools

- **`node:test`** is Node's built-in test runner: nothing to install.
- **supertest** sends requests to your Express app **without starting a server**. That's why
  `app.js` and `server.js` are separate files: tests import `app.js`, and no port is opened.

```bash
npm install --save-dev supertest
```

`--save-dev` marks it as a **dev dependency**: needed while developing, not on the server.

## A test database

Tests must not touch your real notes, and every test should start from a known state. Give tests
their own settings in a file:

**.env.test**

```text
DATABASE_FILE=:memory:
API_TOKEN=test-token
```

`:memory:` is a special SQLite name: a database that lives only in memory and vanishes when the
tests end. Add a `test` script that loads this file:

```bash
npm pkg set scripts.test="node --env-file=.env.test --test"
```

`node --test` finds files named like `*.test.js` and runs them.

## Writing tests

**test/notes.test.js**

```js
import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";
import request from "supertest";
import app from "../app.js";
import { db } from "../db.js";

const auth = { Authorization: "Bearer test-token" };

beforeEach(() => {
  db.exec("DELETE FROM notes");
});

test("the list starts empty", async () => {
  const response = await request(app).get("/notes");
  assert.equal(response.status, 200);
  assert.deepEqual(response.body, []);
});

test("creating needs a token", async () => {
  const response = await request(app).post("/notes").send({ title: "DBMS viva" });
  assert.equal(response.status, 401);
});

test("create, then read it back", async () => {
  const created = await request(app).post("/notes").set(auth).send({ title: "DBMS viva" });
  assert.equal(created.status, 201);
  assert.equal(created.body.title, "DBMS viva");

  const fetched = await request(app).get(`/notes/${created.body.id}`);
  assert.deepEqual(fetched.body, created.body);
});

test("title is required", async () => {
  const response = await request(app).post("/notes").set(auth).send({ body: "no title" });
  assert.equal(response.status, 400);
  assert.deepEqual(response.body, { error: "title is required" });
});

test("a missing note is 404", async () => {
  const response = await request(app).get("/notes/99");
  assert.equal(response.status, 404);
});
```

- `beforeEach` empties the notes table before every test, so no test depends on another.
- `request(app).post("/notes").set(auth).send({...})` sends a POST with headers and a JSON body.
  `response.body` is the parsed JSON.
- `assert.equal` checks two simple values; `assert.deepEqual` compares objects and arrays by their
  contents. If a check fails, the test fails and shows both values.

## Running them

```bash
npm test
```

```text
GET /notes 200 4ms
✔ the list starts empty (24.514984ms)
POST /notes 401 0ms
✔ creating needs a token (10.550993ms)
POST /notes 201 1ms
GET /notes/1 200 1ms
✔ create, then read it back (7.168121ms)
POST /notes 400 1ms
✔ title is required (4.113328ms)
GET /notes/99 404 0ms
✔ a missing note is 404 (3.405765ms)
ℹ tests 5
ℹ suites 0
ℹ pass 5
ℹ fail 0
...
```

Your request logger prints between the results; that's fine. Times will differ.

## Your turn

- [ ] Install supertest, make `.env.test`, add the `test` script, and write the test file.
- [ ] Run `npm test`.
- [ ] Break something on purpose: in `auth.js`, change the 401 to 402. Run the tests, read the
      failure, then change it back.
- [ ] Add a test that updates a note with `PUT` and checks the new title, and one that deletes a
      note (expect 204) and then gets it (expect 404).
- [ ] Run the tests again.

**Expected output** with your two new tests:

```text
ℹ tests 7
ℹ suites 0
ℹ pass 7
ℹ fail 0
```

And while the 402 is in place, the failing test shows something like:

```text
✖ creating needs a token (7.622807ms)
  AssertionError [ERR_ASSERTION]: Expected values to be strictly equal:

402 !== 401
```

## Stuck?

- **Tests change your real `notes.db`**: the test script must load `.env.test`. Run tests with
  `npm test`, not `node --test` on its own.
- **The summary says `tests 0`**: test files must end in `.test.js`.
- **A test passes alone but fails with the others**: it depends on data another test made. Each test
  should create what it needs; `beforeEach` clears the table between them.
