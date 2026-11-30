---
slug: json-and-status-codes
title: JSON and status codes
section: Routes and responses
minutes: 20
---

So far your routes answered with plain sentences. That's fine for people, but programs need
**JSON**: data with a structure they can read. In Flask, returning JSON is easier than returning
text.

## Return a dict or a list

Return a Python dictionary or list from a view, and Flask turns it into JSON and sets the
`Content-Type: application/json` header for you:

**app.py**

```python
from flask import Flask, request

app = Flask(__name__)

STUDENTS = [
    {"roll": 21, "name": "Asha", "city": "Pune", "year": 2},
    {"roll": 22, "name": "Rahul", "city": "Delhi", "year": 1},
    {"roll": 23, "name": "Priya", "city": "Pune", "year": 1},
]


@app.route("/students")
def students():
    city = request.args.get("city")
    if city is None:
        return STUDENTS
    return [s for s in STUDENTS if s["city"].lower() == city.lower()]


@app.route("/students/<int:roll>")
def student(roll):
    for s in STUDENTS:
        if s["roll"] == roll:
            return s
    return {"error": f"No student with roll number {roll}"}, 404


@app.route("/health")
def health():
    return {"status": "ok", "students": len(STUDENTS)}
```

```bash
curl http://127.0.0.1:5000/students/21
```

```text
{
  "city": "Pune",
  "name": "Asha",
  "roll": 21,
  "year": 2
}
```

Two things to notice. Flask sorts the keys alphabetically. And in debug mode it adds spaces and new
lines to make JSON easy to read; without debug, it sends it on one line. Both are the same data.

You might see `jsonify(...)` in older tutorials. It does the same job; returning a dict or list
directly has worked since Flask 2.2.

## Status codes

When you return a second value, it's the status code:

| Return                         | Status                        |
| ------------------------------ | ----------------------------- |
| `return s`                     | `200 OK` (the default)        |
| `return {"error": "..."}, 404` | `404 Not Found`               |
| `return new_student, 201`      | `201 Created` (lesson 10)     |
| `return {"error": "..."}, 400` | `400 Bad Request` (lesson 11) |

Errors are JSON too, with a short message under a key like `"error"`. A program using your API can
check the status code, then show the message to the person.

## Seeing the whole response

`curl -i` shows the status line and headers before the body:

```bash
curl -i http://127.0.0.1:5000/students/99
```

```text
HTTP/1.1 404 NOT FOUND
Server: Werkzeug/3.1.9 Python/3.14.8
Date: Mon, 30 Nov 2026 12:08:07 GMT
Content-Type: application/json
Content-Length: 48
Connection: close

{
  "error": "No student with roll number 99"
}
```

`Content-Type: application/json` tells the client "the body is JSON". The browser and tools like
Thunder Client use it to show the data nicely.

## Your turn

- [ ] Use the code above. Request `/students`, `/students/21`, `/students/99` with `-i`, and
      `/health`.
- [ ] Add `/students/<int:roll>/name` that returns just `{"name": "Asha"}`, or a 404 JSON error.
- [ ] Add `/stats` that returns how many students there are in each city.
- [ ] Make `/students?city=Mumbai` (no matches) answer `404` with
      `{"error": "No students in Mumbai"}` instead of an empty list.

**Expected output:**

```text
$ curl http://127.0.0.1:5000/students/23/name
{
  "name": "Priya"
}

$ curl http://127.0.0.1:5000/stats
{
  "Delhi": 1,
  "Pune": 2
}

$ curl -i "http://127.0.0.1:5000/students?city=Mumbai"
HTTP/1.1 404 NOT FOUND
...
{
  "error": "No students in Mumbai"
}
```

## Stuck?

- **`TypeError: The view function did not return a valid response`**: your function returned
  `None`, usually because no `return` was reached. Make sure every path through it returns
  something.
- **`TypeError: Object of type set is not JSON serializable`**: JSON has lists, not sets. Use a
  list, or `sorted(your_set)`.
- **Your JSON is all on one line**: you're not in debug mode. It's the same data; add `--debug` if
  you want it spaced out.
