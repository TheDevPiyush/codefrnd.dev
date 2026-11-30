---
slug: post-and-request-bodies
title: POST and request bodies
section: Talking to your API
minutes: 20
---

Your API can read data. Now it will accept new data: a client sends a new student in the request
**body**, and the server adds it to the list.

## A route for POST

By default, a route only answers `GET`. Flask has a decorator for each method: `@app.get`,
`@app.post`, `@app.put` and `@app.delete`. Two functions can share the same path if they answer
different methods:

**app.py**

```python
from flask import Flask, request

app = Flask(__name__)

STUDENTS = [
    {"roll": 21, "name": "Asha", "city": "Pune", "year": 2},
    {"roll": 22, "name": "Rahul", "city": "Delhi", "year": 1},
]


@app.get("/students")
def list_students():
    return STUDENTS


@app.post("/students")
def add_student():
    data = request.get_json()
    student = {
        "roll": max(s["roll"] for s in STUDENTS) + 1,
        "name": data["name"],
        "city": data["city"],
        "year": data["year"],
    }
    STUDENTS.append(student)
    return student, 201
```

`@app.post("/students")` is short for `@app.route("/students", methods=["POST"])`. You'll see both
styles in other code.

## Reading the body

`request.get_json()` reads the body and turns the JSON into a Python dict, so `data["name"]` is
`"Meera"`. The server picks the roll number itself (one more than the highest), because the client
shouldn't decide IDs.

The answer is the new student with status `201 Created`. Sending back what was saved, including the
new roll number, lets the client show it straight away.

## Sending it

Use `new-student.json` from the last lesson:

```bash
curl -i -X POST http://127.0.0.1:5000/students -H "Content-Type: application/json" -d @new-student.json
```

```text
HTTP/1.1 201 CREATED
Server: Werkzeug/3.1.9 Python/3.14.8
Date: Mon, 30 Nov 2026 12:09:43 GMT
Content-Type: application/json
Content-Length: 69
Connection: close

{
  "city": "Mumbai",
  "name": "Meera",
  "roll": 23,
  "year": 1
}
```

Now `curl http://127.0.0.1:5000/students` lists three students.

## When the body is wrong

`get_json()` is strict, and that protects you:

- No `Content-Type: application/json` header: Flask answers `415 Unsupported Media Type` and your
  function stops.
- Broken JSON, like a missing `}`: Flask answers `400 Bad Request`.

But it can't know which **fields** you need. Send `{"name": "Kiran"}` with no city, and
`data["city"]` raises a `KeyError`: the server answers `500 Internal Server Error`, and in debug
mode you see the traceback. That's the next lesson: checking the data yourself.

## Data lives in memory, for now

Stop the server and start it again, then list the students: Meera is gone. `STUDENTS` is an
ordinary Python list, so it starts fresh every time the program starts. Lesson 13 fixes that with
a database.

## Your turn

- [ ] Add the `POST /students` route and send `new-student.json` with curl.
- [ ] Make `kabir.json` with `{"name": "Kabir", "city": "Jaipur", "year": 3}` and send it too.
- [ ] List all students.
- [ ] Send `new-student.json` again **without** the `Content-Type` header, with `-i`.
- [ ] Restart the server and list the students again.

**Expected output:** Meera gets roll 23 and Kabir roll 24:

```text
{
  "city": "Jaipur",
  "name": "Kabir",
  "roll": 24,
  "year": 3
}
```

Without the header:

```text
HTTP/1.1 415 UNSUPPORTED MEDIA TYPE
```

After the restart, only Asha and Rahul are listed.

## Stuck?

- **`415 Unsupported Media Type`**: add `-H "Content-Type: application/json"` (in Thunder Client,
  choose JSON in the Body tab).
- **`400 Bad Request`**: the JSON in your file is broken. Check every `"` and `}`, and that keys use
  double quotes.
- **`500` with `KeyError: 'city'`**: a field is missing from the body. The next lesson handles it
  properly.
