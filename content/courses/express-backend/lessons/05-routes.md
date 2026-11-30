---
slug: routes
title: Routes
section: Routes and responses
minutes: 15
---

Your server answers one path, `/`. A real API answers many: `/students`, `/courses`,
`/students/21`. Each method and path you support is a **route**, with its own handler function.

## Several routes

Add more `app.get` calls, one per path:

**index.js**

```js
import express from "express";

const app = express();

app.get("/", (req, res) => {
  res.send("Welcome to the student API");
});

app.get("/about", (req, res) => {
  res.send("A small API for our college, built with Express.");
});

app.get("/courses", (req, res) => {
  res.send("Courses: CSE, ECE, Mechanical");
});

app.listen(3000, (error) => {
  if (error) {
    throw error;
  }
  console.log("Server running at http://127.0.0.1:3000");
});
```

When a request comes in, Express checks the routes **from top to bottom** and runs the first one
whose method and path match.

```bash
curl http://127.0.0.1:3000/about
```

```text
A small API for our college, built with Express.
```

## Paths that don't exist: 404

Ask for a path with no route, and Express answers `404 Not Found` with the page `Cannot GET /path`.
Your code never runs. A 404 is not a crash: the server keeps running and answers the next request
normally.

## Express is relaxed about paths

By default, Express ignores two differences in paths:

- **A slash at the end:** `/about/` matches the `/about` route.
- **Capital letters:** `/ABOUT` and `/About` match it too.

Many other frameworks treat those as different paths, so don't rely on this when you design an API:
pick one spelling, all lowercase, without a trailing slash, and use it everywhere. This course does.

## Your turn

- [ ] Replace your `index.js` with the code above. (`node --watch` restarts by itself.)
- [ ] Add a route `/contact` that sends `Email us at office@college.edu`.
- [ ] Add a route `/timings` that sends `Classes run 9 AM to 4 PM`.
- [ ] With curl, request `/contact`, `/timings/` (with a slash) and `/ABOUT` (in capitals).

**Expected output:**

```text
$ curl http://127.0.0.1:3000/contact
Email us at office@college.edu

$ curl http://127.0.0.1:3000/timings/
Classes run 9 AM to 4 PM

$ curl http://127.0.0.1:3000/ABOUT
A small API for our college, built with Express.
```

(The `$` lines are what you type; don't type the `$` itself.)

## Stuck?

- **Your new route gives `Cannot GET`**: check you saved the file, and that the terminal shows the
  server restarted. If you started it without `--watch`, stop it and start it again.
- **`SyntaxError: missing ) after argument list`**: a bracket or quote is missing. Each route ends
  with `});`. The line number in the error shows where to look.
- **The new route never runs**: if two routes have the same method and path, only the first one
  runs.
