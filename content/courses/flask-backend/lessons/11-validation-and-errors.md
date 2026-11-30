---
slug: validation-and-errors
title: Validation and errors
section: Talking to your API
minutes: 20
---

Never trust data sent to your server. It can be missing fields, have the wrong types, or be plain
wrong, by mistake or on purpose. **Validation** means checking it before you use it, and answering
with a clear `400` error when it's bad, instead of crashing with a `500`.

## Checking the data yourself

Write one function that checks a student and returns an error message, or `None` when everything
is fine:

**app.py**

```python
from flask import Flask, abort, request

app = Flask(__name__)

STUDENTS = [
    {"roll": 21, "name": "Asha", "city": "Pune", "year": 2},
    {"roll": 22, "name": "Rahul", "city": "Delhi", "year": 1},
]


def validate_student(data):
    if not isinstance(data, dict):
        return "Send the student as a JSON object"
    name = data.get("name")
    if not isinstance(name, str) or not name.strip():
        return "name is required"
    if not isinstance(data.get("city"), str):
        return "city is required"
    year = data.get("year")
    if not isinstance(year, int) or not 1 <= year <= 4:
        return "year must be a whole number from 1 to 4"
    return None


@app.get("/students")
def list_students():
    return STUDENTS


@app.get("/students/<int:roll>")
def get_student(roll):
    for s in STUDENTS:
        if s["roll"] == roll:
            return s
    abort(404)


@app.post("/students")
def add_student():
    data = request.get_json(silent=True)
    error = validate_student(data)
    if error:
        return {"error": error}, 400
    student = {
        "roll": max(s["roll"] for s in STUDENTS) + 1,
        "name": data["name"].strip(),
        "city": data["city"],
        "year": data["year"],
    }
    STUDENTS.append(student)
    return student, 201


@app.errorhandler(404)
def not_found(error):
    return {"error": "Not found"}, 404


@app.errorhandler(405)
def method_not_allowed(error):
    return {"error": "Method not allowed"}, 405
```

- `data.get("name")` gives `None` for a missing key, instead of crashing like `data["name"]`.
- `isinstance(year, int)` checks the type: JSON `"2"` is a string, `2` is a number.
- `get_json(silent=True)` gives `None` instead of answering `415` or `400` itself, so **your**
  check sends the error message, in the same JSON shape as every other error.

## abort and error handlers

`abort(404)` stops the view right there and makes Flask send a 404, like raising an exception. It
saves you writing the error response in every view.

Flask's own error pages are HTML, which is wrong for an API. `@app.errorhandler(404)` replaces
them: whenever a 404 happens, for an unknown path or from `abort(404)`, Flask calls your function
and sends what it returns. Now every error from your API is JSON.

## Trying the errors

Make a file for each bad case and send them:

**bad-year.json**

```json
{ "name": "Kiran", "city": "Goa", "year": 7 }
```

```bash
curl -X POST http://127.0.0.1:5000/students -H "Content-Type: application/json" -d @bad-year.json
```

```text
{
  "error": "year must be a whole number from 1 to 4"
}
```

And `curl http://127.0.0.1:5000/nothing-here` gives `{"error": "Not found"}`, in JSON now.

## Your turn

- [ ] Update `app.py` with the code above.
- [ ] Make `no-name.json` with `{"name": "", "city": "Pune", "year": 1}` and send it.
- [ ] Send `bad-year.json`, then `good.json` with `{"name": "Kiran", "city": "Goa", "year": 3}`,
      using `-i` for the good one.
- [ ] Improve the city check: a city of only spaces, like `"  "`, must give `city is required`.
- [ ] Add `DELETE /students/<int:roll>`: it removes the student and answers `204` with an empty
      body, or a JSON 404 if there's no such student.

**Expected output:**

```text
$ curl -X POST http://127.0.0.1:5000/students -H "Content-Type: application/json" -d @no-name.json
{
  "error": "name is required"
}

$ curl -i -X POST http://127.0.0.1:5000/students -H "Content-Type: application/json" -d @good.json
HTTP/1.1 201 CREATED

$ curl -i -X DELETE http://127.0.0.1:5000/students/22
HTTP/1.1 204 NO CONTENT

$ curl -X DELETE http://127.0.0.1:5000/students/22
{
  "error": "Not found"
}
```

`204 No Content` means "done, and there's nothing to send back". Deleting the same student again
gives 404, because it's already gone.

## Stuck?

- **Still getting HTML errors**: the error handler's function must be decorated with
  `@app.errorhandler(404)`, and it must return a dict and the status code.
- **`year` of `"3"` is rejected**: that's right. `"3"` is text in JSON; a client must send `3`.
- **`TypeError: The view function ... did not return a valid response`** for DELETE: return
  `"", 204`, not just `204`.
