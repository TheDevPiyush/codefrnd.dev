---
slug: validation-and-errors
title: Validation and errors
section: Talking to your API
minutes: 25
---

Never trust data sent to your server. It can be missing fields, have the wrong types, or be plain
wrong, by mistake or on purpose. **Validation** means checking it before you use it, and answering
with a clear `400` error when it's bad, instead of crashing with a `500`. This lesson also makes
every error from your API come back as JSON.

## Checking the data yourself

Write one function that checks a student and returns an error message, or `null` when everything is
fine:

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

function validateStudent(body) {
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return "Send the student as a JSON object";
  }
  if (typeof body.name !== "string" || body.name.trim() === "") {
    return "name is required";
  }
  if (typeof body.city !== "string") {
    return "city is required";
  }
  if (!Number.isInteger(body.year) || body.year < 1 || body.year > 4) {
    return "year must be a whole number from 1 to 4";
  }
  return null;
}

app.get("/students", (req, res) => {
  res.json(students);
});

app.get("/students/:roll", (req, res) => {
  const student = students.find((s) => s.roll === Number(req.params.roll));
  if (!student) {
    res.status(404).json({ error: "Not found" });
    return;
  }
  res.json(student);
});

app.post("/students", (req, res) => {
  const error = validateStudent(req.body);
  if (error) {
    res.status(400).json({ error });
    return;
  }
  const student = {
    roll: Math.max(...students.map((s) => s.roll)) + 1,
    name: req.body.name.trim(),
    city: req.body.city,
    year: req.body.year,
  };
  students.push(student);
  res.status(201).json(student);
});

app.use((req, res) => {
  res.status(404).json({ error: "Not found" });
});

app.use((err, req, res, next) => {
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

- The first check covers `req.body` being `undefined` (no `Content-Type` header), so that request
  gets a clear 400 now, not a 500.
- `typeof` checks the type: JSON `"2"` is a string, `2` is a number. `Number.isInteger` rejects
  `2.5` too.
- `{ error }` is short for `{ error: error }`.

## A 404 for everything else

`app.use((req, res) => ...)` with no path runs for **every** request that reaches it. Because
Express checks from top to bottom, placed **after** all the routes it only sees requests that no
route answered. That replaces Express's HTML `Cannot GET` page with a JSON 404.

## Error-handling middleware

A function with **four** parameters, `(err, req, res, next)`, is special: Express calls it when
something goes wrong, instead of for normal requests. It must come last.

- When `express.json()` can't parse the body, it passes an error with `type` set to
  `"entity.parse.failed"`. You answer 400 in your own JSON shape.
- Anything else is a bug in your code: answer a polite 500, and log the details with
  `console.error` so **you** can see them in the terminal. Never send the error itself to the
  client; it shows how your code works.

Even if your handler doesn't use `next`, keep all four parameters. Express counts them to know it's
an error handler.

## Your turn

- [ ] Update `index.js` with the code above.
- [ ] Make `no-name.json` (`{"name": "", "city": "Pune", "year": 1}`), `bad-year.json`
      (`{"name": "Kiran", "city": "Goa", "year": 7}`) and `good.json`
      (`{"name": "Kiran", "city": "Goa", "year": 3}`), and send them. Use `-i` for the good one.
- [ ] Send `good.json` without the `Content-Type` header, and request `/nothing-here`.
- [ ] Improve the city check: a city of only spaces, like `"  "`, must give `city is required`.
- [ ] Add `DELETE /students/:roll`: it removes the student and answers `204` with no body
      (`res.status(204).end()`), or a JSON 404.

**Expected output:**

```text
$ curl -X POST http://127.0.0.1:3000/students -H "Content-Type: application/json" -d @no-name.json
{
  "error": "name is required"
}

$ curl -X POST http://127.0.0.1:3000/students -d @good.json
{
  "error": "Send the student as a JSON object"
}

$ curl -i -X DELETE http://127.0.0.1:3000/students/22
HTTP/1.1 204 No Content

$ curl -X DELETE http://127.0.0.1:3000/students/22
{
  "error": "Not found"
}
```

`204 No Content` means "done, and there's nothing to send back". Deleting the same student again
gives 404, because it's already gone.

## Stuck?

- **Still getting HTML errors**: the catch-all and the error handler must come **after** all the
  routes, and the error handler must have exactly four parameters.
- **`year` of `"3"` is rejected**: that's right. `"3"` is text in JSON; a client must send `3`.
- **Your new DELETE route gives the JSON 404 for everyone**: it's below the catch-all. Move it
  above.
