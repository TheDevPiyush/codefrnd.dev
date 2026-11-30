---
slug: path-parameters
title: Path parameters
section: Routes and responses
minutes: 15
---

A college has thousands of students. You can't write a route for each one. Instead, part of the
path can be a **parameter**: a placeholder that matches anything, and gets passed to your function.

## A parameter in the path

Put the parameter's name in angle brackets. Flask passes it to the function as an argument with the
same name:

**app.py**

```python
from flask import Flask

app = Flask(__name__)

STUDENTS = {21: "Asha", 22: "Rahul", 23: "Priya"}


@app.route("/hello/<name>")
def hello(name):
    return f"Hello, {name}!"


@app.route("/students/<int:roll>")
def student(roll):
    name = STUDENTS.get(roll)
    if name is None:
        return f"No student with roll number {roll}", 404
    return f"Roll {roll}: {name}"
```

`/hello/Asha` calls `hello(name="Asha")`, and `/hello/Rahul` calls `hello(name="Rahul")`. One
route handles them all.

```bash
curl http://127.0.0.1:5000/hello/Asha
```

```text
Hello, Asha!
```

A space in a URL is written `%20`, so `/hello/Rahul%20Verma` gives `Hello, Rahul Verma!`. Flask
turns it back into a space for you.

## Converters: int and friends

By default a parameter is a string. Write `<int:roll>` and Flask does two things: it only matches
paths where that part is a whole number, and it hands you an `int`, not a string. That matters
here, because the keys of `STUDENTS` are numbers: `STUDENTS.get("22")` would find nothing.

| Converter      | Matches                              |
| -------------- | ------------------------------------ |
| `<name>`       | any text without a `/` (the default) |
| `<int:roll>`   | whole numbers, given as `int`        |
| `<float:cgpa>` | numbers with a point, like `8.5`     |
| `<path:file>`  | text that may contain `/`            |

`/students/abc` doesn't match `<int:roll>` at all, so Flask answers `404` before your function is
even called.

## Not found, on purpose

Look at the `return` when the roll number isn't in `STUDENTS`:

```python
return f"No student with roll number {roll}", 404
```

Returning two values, the body and a number, sets the **status code**. The path matched a route,
but the student doesn't exist, so a `404` is the honest answer. Lesson 8 covers status codes
properly.

## Your turn

- [ ] Use the code above and start the server.
- [ ] Request `/students/22`, `/students/99` and `/students/abc`. For the last two, add `-i` to see
      the status.
- [ ] Add a route `/square/<int:n>` that returns `The square of 7 is 49` (for 7).
- [ ] Add a route `/cgpa/<float:cgpa>` that returns `Distinction` if the CGPA is 8.5 or more, and
      `Keep going` otherwise.

**Expected output:**

```text
$ curl http://127.0.0.1:5000/students/22
Roll 22: Rahul

$ curl http://127.0.0.1:5000/students/99
No student with roll number 99

$ curl http://127.0.0.1:5000/square/7
The square of 7 is 49

$ curl http://127.0.0.1:5000/cgpa/9.1
Distinction

$ curl http://127.0.0.1:5000/cgpa/7.25
Keep going
```

`/students/99` and `/students/abc` both answer `404`, but for different reasons: the first ran your
code, the second never reached it. Notice that `/cgpa/9` gives a 404 too: `float` needs a point.

## Stuck?

- **`TypeError: student() got an unexpected keyword argument 'roll'`**: the name in the angle
  brackets must match the function's parameter name exactly.
- **Every roll number says "No student"**: you used `<roll>` instead of `<int:roll>`, so `roll` is
  the string `"22"`, not the number `22`.
- **`/square/-3` gives 404**: the `int` converter only matches numbers without a sign. That's fine
  for IDs, which are never negative.
