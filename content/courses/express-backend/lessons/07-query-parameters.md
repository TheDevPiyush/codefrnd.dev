---
slug: query-parameters
title: Query parameters
section: Routes and responses
minutes: 15
---

Route parameters say **which** thing you want: `/students/21`. To filter or search a list, APIs use
**query parameters**: the part of the URL after a `?`, like `/students?city=Pune&year=1`.

## Reading the query

A query string is a list of `key=value` pairs, joined with `&`. Express puts them in `req.query`, an
object:

**index.js**

```js
import express from "express";

const app = express();

const students = [
  { roll: 21, name: "Asha", city: "Pune", year: 2 },
  { roll: 22, name: "Rahul", city: "Delhi", year: 1 },
  { roll: 23, name: "Priya", city: "Pune", year: 1 },
  { roll: 24, name: "Arjun", city: "Chennai", year: 2 },
];

app.get("/students", (req, res) => {
  const { city } = req.query;
  const year = Number(req.query.year);
  let found = students;
  if (typeof city === "string") {
    found = found.filter((s) => s.city.toLowerCase() === city.toLowerCase());
  }
  if (Number.isInteger(year)) {
    found = found.filter((s) => s.year === year);
  }
  if (found.length === 0) {
    res.send("No students found");
    return;
  }
  res.send(found.map((s) => s.name).join(", "));
});

app.listen(3000, (error) => {
  if (error) {
    throw error;
  }
  console.log("Server running at http://127.0.0.1:3000");
});
```

## Optional by design

Query parameters are optional. When there's no `city` in the URL, `req.query.city` is `undefined`,
so the same route answers all of these:

```text
$ curl http://127.0.0.1:3000/students
Asha, Rahul, Priya, Arjun

$ curl "http://127.0.0.1:3000/students?city=Pune"
Asha, Priya

$ curl "http://127.0.0.1:3000/students?city=pune&year=1"
Priya
```

Put the URL in quotes when it has `?` or `&`. Without quotes, the terminal treats `&` as something
of its own.

## Everything is text, or worse

Like route parameters, query values are strings: `?year=2` gives `"2"`. `Number(...)` converts it,
and a missing or wrong value like `?year=two` gives `NaN`, which the `Number.isInteger` check skips.

There's one more surprise. Send the same key twice, `?city=Pune&city=Delhi`, and `req.query.city` is
an **array**: `["Pune", "Delhi"]`. Calling `.toLowerCase()` on an array crashes the handler. That's
why the code checks `typeof city === "string"` instead of just "is it there". Never assume the
client sent what you expect.

## Path or query?

A simple rule: if it **identifies** one thing, put it in the path (`/students/21`). If it
**filters, searches, sorts or pages** a list, put it in the query (`/students?city=Pune`).

## Your turn

- [ ] Use the code above and try the three requests shown, then `?year=two` and
      `?city=Pune&city=Delhi`.
- [ ] Add a `limit` query parameter (default 10) that returns at most that many names.
- [ ] Add a `/search` route with a parameter `q`: it returns the names that **contain** `q`,
      ignoring capitals.

**Expected output:**

```text
$ curl "http://127.0.0.1:3000/students?year=2"
Asha, Arjun

$ curl "http://127.0.0.1:3000/students?limit=2"
Asha, Rahul

$ curl "http://127.0.0.1:3000/search?q=ya"
Priya

$ curl "http://127.0.0.1:3000/search?q=A"
Asha, Rahul, Priya, Arjun
```

`?year=two` and `?city=Pune&city=Delhi` both list everyone: the bad values are ignored, as if they
weren't sent.

## Stuck?

- **`TypeError: city.toLowerCase is not a function`**: the key was sent twice, so it's an array.
  Check `typeof city === "string"` first.
- **The year filter never matches**: you compared the string `"2"` with the number `2`. Convert it
  with `Number(...)`.
- **Only part of the URL seems to arrive**: put the URL in double quotes in the terminal.
