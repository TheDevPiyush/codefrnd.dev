---
slug: post-and-request-bodies
title: POST and request bodies
section: Talking to your API
minutes: 20
---

Your API can read data. Now it will accept new data: a client sends a new student in the request
**body**, and the server adds it to the list.

## Reading JSON bodies

Express doesn't read request bodies by itself. One line turns it on for JSON:

```js
app.use(express.json());
```

After that, for any request with `Content-Type: application/json`, the parsed body is in
`req.body` as a normal JavaScript object. (`app.use` adds **middleware**: code that runs for every
request. Lesson 13 explains it properly.)

## A route for POST

There's a method for each HTTP method: `app.get`, `app.post`, `app.put` and `app.delete`. Two routes
can share a path if they answer different methods:

**index.js**

```js
import express from "express";

const app = express();
app.set("json spaces", 2);
app.use(express.json());

const students = [
  { roll: 21, name: "Asha", city: "Pune", year: 2 },
  { roll: 22, name: "Rahul", city: "Delhi", year: 1 },
];

app.get("/students", (req, res) => {
  res.json(students);
});

app.post("/students", (req, res) => {
  const student = {
    roll: Math.max(...students.map((s) => s.roll)) + 1,
    name: req.body.name,
    city: req.body.city,
    year: req.body.year,
  };
  students.push(student);
  res.status(201).json(student);
});

app.listen(3000, (error) => {
  if (error) {
    throw error;
  }
  console.log("Server running at http://127.0.0.1:3000");
});
```

The server picks the roll number itself (one more than the highest), because the client shouldn't
decide IDs. The answer is the new student with status **201 Created**, so the client sees the new
roll number straight away.

## Sending it

```bash
curl -i -X POST http://127.0.0.1:3000/students -H "Content-Type: application/json" -d @new-student.json
```

```text
HTTP/1.1 201 Created
...

{
  "roll": 23,
  "name": "Meera",
  "city": "Mumbai",
  "year": 1
}
```

Now `curl http://127.0.0.1:3000/students` lists three students.

## When the body is wrong

- **No `Content-Type` header:** `express.json()` skips the body, so `req.body` is `undefined`, and
  `req.body.name` crashes: `500 Internal Server Error`, with
  `TypeError: Cannot read properties of undefined (reading 'name')` in the terminal.
- **Broken JSON**, like a missing `}`: `express.json()` answers `400 Bad Request` itself.
- **Missing fields**, like no city: no error at all. The student is saved with `city` missing.

All three need checking. That's the next lesson.

## Data lives in memory, for now

Stop the server and start it again, then list the students: Meera is gone. `students` is an ordinary
array, so it starts fresh every time the program starts. Lesson 17 fixes that with a database.

## Your turn

- [ ] Add `app.use(express.json())` and the `POST /students` route, and send `new-student.json`.
- [ ] Make `kabir.json` with `{"name": "Kabir", "city": "Jaipur", "year": 3}` and send it too.
- [ ] List all students.
- [ ] Send `new-student.json` again **without** the `Content-Type` header, with `-i`.
- [ ] Restart the server and list the students again.

**Expected output:** Meera gets roll 23 and Kabir roll 24:

```text
{
  "roll": 24,
  "name": "Kabir",
  "city": "Jaipur",
  "year": 3
}
```

Without the header:

```text
HTTP/1.1 500 Internal Server Error
```

After the restart, only Asha and Rahul are listed.

## Stuck?

- **`req.body` is `undefined`**: either `app.use(express.json())` is missing, or it comes **after**
  your routes, or the request has no `Content-Type: application/json` header.
- **`400 Bad Request` with `SyntaxError ... in JSON`**: the JSON in your file is broken. Check every
  `"` and `}`, and that keys use double quotes.
- **New students get roll `-Infinity`**: `Math.max()` of an empty list. That only happens if you
  emptied the array; start from the two students shown.
