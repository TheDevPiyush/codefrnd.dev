---
slug: route-parameters
title: Route parameters
section: Routes and responses
minutes: 15
---

A college has thousands of students. You can't write a route for each one. Instead, part of the
path can be a **parameter**: a placeholder that matches anything, which your handler can read.

## A parameter in the path

Start a path segment with `:` to make it a parameter. Express puts its value in `req.params`:

**index.js**

```js
import express from "express";

const app = express();

const students = { 21: "Asha", 22: "Rahul", 23: "Priya" };

app.get("/hello/:name", (req, res) => {
  res.send(`Hello, ${req.params.name}!`);
});

app.get("/students/:roll", (req, res) => {
  const roll = Number(req.params.roll);
  const name = students[roll];
  if (!Number.isInteger(roll) || name === undefined) {
    res.status(404).send(`No student with roll number ${req.params.roll}`);
    return;
  }
  res.send(`Roll ${roll}: ${name}`);
});

app.listen(3000, (error) => {
  if (error) {
    throw error;
  }
  console.log("Server running at http://127.0.0.1:3000");
});
```

`/hello/Asha` gives `req.params.name === "Asha"`, and `/hello/Rahul` gives `"Rahul"`. One route
handles them all. A space in a URL is written `%20`, so `/hello/Rahul%20Verma` gives
`Hello, Rahul Verma!`.

## Parameters are always text

`req.params.roll` is the **string** `"22"`, never the number `22`. `Number(...)` turns it into a
number. If the text isn't a number, like `"abc"`, you get `NaN` ("not a number"), and
`Number.isInteger(NaN)` is `false`. So the check handles both cases: not a whole number, or no such
student.

This matters, because comparing a string with a number is a classic bug: `"22" === 22` is `false`.

## Stopping after an answer

```js
res.status(404).send(`No student with roll number ${req.params.roll}`);
return;
```

`res.status(404)` sets the **status code** before sending. Then `return` ends the handler. Without
it, the code would carry on to the second `res.send`, and Express would complain that you tried to
answer twice. Lesson 8 covers status codes properly.

## Your turn

- [ ] Use the code above and request `/students/22`, `/students/99` and `/students/abc`. Use `-i` on
      the last two to see the status.
- [ ] Add `/square/:n` that sends `The square of 7 is 49` (for 7), and answers `400` with
      `n must be a whole number` when `n` isn't one.
- [ ] Add `/cgpa/:cgpa` that sends `Distinction` if the CGPA is 8.5 or more, and `Keep going`
      otherwise.

**Expected output:**

```text
$ curl http://127.0.0.1:3000/students/22
Roll 22: Rahul

$ curl http://127.0.0.1:3000/students/99
No student with roll number 99

$ curl http://127.0.0.1:3000/square/7
The square of 7 is 49

$ curl -i http://127.0.0.1:3000/square/abc
HTTP/1.1 400 Bad Request
...
n must be a whole number

$ curl http://127.0.0.1:3000/cgpa/9.1
Distinction

$ curl http://127.0.0.1:3000/cgpa/7.25
Keep going
```

`400 Bad Request` means "what you sent is wrong", which fits `abc` better than a 404.

## Stuck?

- **Every roll number says "No student"**: check you turned the parameter into a number before
  looking it up or comparing it.
- **`Error [ERR_HTTP_HEADERS_SENT]: Cannot set headers after they are sent to the client`**: your
  handler answered twice. Add `return` after the first `res.send`.
- **`req.params.name` is `undefined`**: the name after `:` in the path must match exactly, including
  capitals.
