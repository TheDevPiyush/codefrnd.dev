---
slug: routes-and-urls
title: Routes and URLs
section: Routes and responses
minutes: 15
---

Your server answers one path, `/`. A real API answers many: `/students`, `/courses`,
`/students/21`. Each path you support is a **route**, and each route is one view function.

## Several routes

Add more functions, each with its own `@app.route`:

**app.py**

```python
from flask import Flask

app = Flask(__name__)


@app.route("/")
def home():
    return "Welcome to the student API"


@app.route("/about")
def about():
    return "A small API for our college, built with Flask."


@app.route("/courses/")
def courses():
    return "Courses: CSE, ECE, Mechanical"
```

When a request comes in, Flask looks at its path, finds the route that matches, and calls that
function. The function names don't matter to the client; only the paths do. Each function needs a
different name, though, or Flask stops with an error.

```bash
curl http://127.0.0.1:5000/about
```

```text
A small API for our college, built with Flask.
```

## Paths that don't exist: 404

Ask for a path with no route, and Flask answers with status `404 Not Found` and a small HTML page.
Your code never runs. You saw this in the last lesson with `/students`.

A 404 is not a crash. It's the server politely saying "there's nothing here". Your server keeps
running and answers the next request normally.

## The trailing slash

Look closely: `/about` has no slash at the end, but `/courses/` does. Flask treats them
differently:

- A route **with** a trailing slash, like `/courses/`, works like a folder. Ask for `/courses`
  (without it), and Flask **redirects** the client to `/courses/`.
- A route **without** one, like `/about`, works like a file. Ask for `/about/`, and you get a 404.

`curl -i` shows the status line and headers, so you can see the redirect happen:

```bash
curl -i http://127.0.0.1:5000/courses
```

```text
HTTP/1.1 308 PERMANENT REDIRECT
Server: Werkzeug/3.1.9 Python/3.14.8
Date: Mon, 30 Nov 2026 12:08:00 GMT
Content-Type: text/html; charset=utf-8
```

A browser follows redirects by itself. curl only does if you add `-L`. For APIs, most people leave
the trailing slash off, so that's what this course does from now on.

## Your turn

- [ ] Replace your `app.py` with the code above and start the server.
- [ ] Add a route `/contact` that returns `Email us at office@college.edu`.
- [ ] Add a route `/timings/` (with the slash) that returns `Classes run 9 AM to 4 PM`.
- [ ] With curl, request `/contact`, `/timings` (no slash) with `-L`, and `/about/` (with a slash)
      with `-i`.

**Expected output:**

```text
$ curl http://127.0.0.1:5000/contact
Email us at office@college.edu

$ curl -L http://127.0.0.1:5000/timings
Classes run 9 AM to 4 PM

$ curl -i http://127.0.0.1:5000/about/
HTTP/1.1 404 NOT FOUND
```

(The `$` lines are what you type; don't type the `$` itself.)

## Stuck?

- **`AssertionError: View function mapping is overwriting an existing endpoint function`**: two
  view functions have the same name. Give each one its own name.
- **Your new route gives 404**: check the server restarted after you saved (debug mode prints
  `Restarting with stat`). If you started it without `--debug`, stop it and start it again.
- **curl prints nothing for `/timings`**: without `-L`, curl shows the redirect's empty body
  instead of following it.
