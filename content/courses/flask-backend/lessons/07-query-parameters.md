---
slug: query-parameters
title: Query parameters
section: Routes and responses
minutes: 15
---

Path parameters say **which** thing you want: `/students/21`. To filter or search a list, APIs use
**query parameters**: the part of the URL after a `?`, like `/students?city=Pune&year=1`.

## Reading the query

A query string is a list of `key=value` pairs, joined with `&`. In Flask, they're in
`request.args`, a dictionary-like object. You need `request` from `flask`:

**app.py**

```python
from flask import Flask, request

app = Flask(__name__)

STUDENTS = [
    {"roll": 21, "name": "Asha", "city": "Pune", "year": 2},
    {"roll": 22, "name": "Rahul", "city": "Delhi", "year": 1},
    {"roll": 23, "name": "Priya", "city": "Pune", "year": 1},
    {"roll": 24, "name": "Arjun", "city": "Chennai", "year": 2},
]


@app.route("/students")
def students():
    city = request.args.get("city")
    year = request.args.get("year", type=int)
    found = []
    for s in STUDENTS:
        if city is not None and s["city"].lower() != city.lower():
            continue
        if year is not None and s["year"] != year:
            continue
        found.append(s["name"])
    if not found:
        return "No students found"
    return ", ".join(found)
```

`request` always holds the request your function is answering right now: its path, its query, its
headers, its body.

## Optional by design

Query parameters are optional. `request.args.get("city")` gives `None` when there's no `city` in
the URL, so the same route answers all of these:

```text
$ curl http://127.0.0.1:5000/students
Asha, Rahul, Priya, Arjun

$ curl "http://127.0.0.1:5000/students?city=Pune"
Asha, Priya

$ curl "http://127.0.0.1:5000/students?city=pune&year=1"
Priya
```

Put the URL in quotes when it has `?` or `&`. Without quotes, the terminal treats `&` as a command
of its own.

`.lower()` on both sides makes the search ignore capitals, so `pune` finds `Pune`.

## Defaults and types

Everything in a query string arrives as text. `get` can convert it and give a default:

- `request.args.get("year", type=int)` gives the number `2` for `?year=2`. If the value isn't a
  number, like `?year=two`, it gives `None`, as if it wasn't sent.
- `request.args.get("limit", 10, type=int)` gives `10` when there's no `limit`.

Use `type=int` for anything you compare with numbers. Without it, `"2" != 2` and nothing would
ever match.

## Path or query?

A simple rule: if it **identifies** one thing, put it in the path (`/students/21`). If it
**filters, searches, sorts or pages** a list, put it in the query (`/students?city=Pune`).

## Your turn

- [ ] Use the code above and try the three requests shown.
- [ ] Try `?year=two`. Why does it list everyone?
- [ ] Add a `limit` query parameter (whole number, default 10) that returns at most that many names.
- [ ] Add a `/search` route with a parameter `q`: it returns the names that **contain** `q`,
      ignoring capitals.

**Expected output:**

```text
$ curl "http://127.0.0.1:5000/students?year=2"
Asha, Arjun

$ curl "http://127.0.0.1:5000/students?limit=2"
Asha, Rahul

$ curl "http://127.0.0.1:5000/search?q=ya"
Priya

$ curl "http://127.0.0.1:5000/search?q=A"
Asha, Rahul, Priya, Arjun
```

`?year=two` lists everyone because `type=int` couldn't read `two`, gave `None`, and the code treats
`None` as "no filter".

## Stuck?

- **`NameError: name 'request' is not defined`**: import it: `from flask import Flask, request`.
- **The filter never matches**: you compared a string from the query with a number. Use `type=int`.
- **Only part of the URL seems to arrive**: put the URL in double quotes in the terminal.
