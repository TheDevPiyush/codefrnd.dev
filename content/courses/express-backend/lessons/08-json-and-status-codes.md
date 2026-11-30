---
slug: json-and-status-codes
title: JSON and status codes
section: Routes and responses
minutes: 20
---

So far your routes answered with plain sentences. That's fine for people, but programs need
**JSON**: data with a structure they can read. In Express, that's `res.json` instead of `res.send`.

## res.json

Pass any object or array to `res.json`. Express turns it into JSON and sets the
`Content-Type: application/json` header:

**index.js**

```js
import express from "express";

const app = express();
app.set("json spaces", 2);

const students = [
  { roll: 21, name: "Asha", city: "Pune", year: 2 },
  { roll: 22, name: "Rahul", city: "Delhi", year: 1 },
  { roll: 23, name: "Priya", city: "Pune", year: 1 },
];

app.get("/students", (req, res) => {
  const { city } = req.query;
  if (typeof city !== "string") {
    res.json(students);
    return;
  }
  res.json(students.filter((s) => s.city.toLowerCase() === city.toLowerCase()));
});

app.get("/students/:roll", (req, res) => {
  const student = students.find((s) => s.roll === Number(req.params.roll));
  if (!student) {
    res.status(404).json({ error: `No student with roll number ${req.params.roll}` });
    return;
  }
  res.json(student);
});

app.get("/health", (req, res) => {
  res.json({ status: "ok", students: students.length });
});

app.listen(3000, (error) => {
  if (error) {
    throw error;
  }
  console.log("Server running at http://127.0.0.1:3000");
});
```

```bash
curl http://127.0.0.1:3000/students/21
```

```text
{
  "roll": 21,
  "name": "Asha",
  "city": "Pune",
  "year": 2
}
```

By default Express sends JSON on one line, to save bytes. `app.set("json spaces", 2)` adds spaces
and new lines, which makes it much easier to read while you learn. It's the same data either way.

## Status codes

`res.status(code)` sets the status before sending. It returns `res`, so you can chain it:
`res.status(404).json(...)`.

| Code  | When                                 |
| ----- | ------------------------------------ |
| `200` | the default, when you don't set one  |
| `201` | something was created (lesson 10)    |
| `400` | the client sent bad data (lesson 11) |
| `404` | the thing doesn't exist              |

Errors are JSON too, with a short message under a key like `"error"`. A program using your API can
check the status code, then show the message to the person.

## Seeing the whole response

`curl -i` shows the status line and headers before the body:

```bash
curl -i http://127.0.0.1:3000/students/99
```

```text
HTTP/1.1 404 Not Found
X-Powered-By: Express
Content-Type: application/json; charset=utf-8
Content-Length: 47
...

{
  "error": "No student with roll number 99"
}
```

## Your turn

- [ ] Use the code above. Request `/students`, `/students/21`, `/students/99` with `-i`, and
      `/health`.
- [ ] Add `/students/:roll/name` that returns just `{"name": "Asha"}`, or a 404 JSON error.
- [ ] Add `/stats` that returns how many students there are in each city.
- [ ] Make `/students?city=Mumbai` (no matches) answer `404` with
      `{"error": "No students in Mumbai"}` instead of an empty list.

**Expected output:**

```text
$ curl http://127.0.0.1:3000/students/23/name
{
  "name": "Priya"
}

$ curl http://127.0.0.1:3000/stats
{
  "Pune": 2,
  "Delhi": 1
}

$ curl -i "http://127.0.0.1:3000/students?city=Mumbai"
HTTP/1.1 404 Not Found
...
{
  "error": "No students in Mumbai"
}
```

The keys come out in the order they were first added. Unlike Python's Flask, Express doesn't sort
them.

## Stuck?

- **`Error [ERR_HTTP_HEADERS_SENT]`**: you sent two responses. Use `return` after each early answer.
- **The status is 200 even for errors**: call `res.status(...)` **before** `.json(...)`. Setting it
  after sending does nothing.
- **Your JSON is on one line**: add `app.set("json spaces", 2)` after `const app = express()`.
