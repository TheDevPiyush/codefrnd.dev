---
slug: errors-and-logging
title: Errors and logging
section: Growing the app
minutes: 20
---

Two things make an API pleasant to use and easy to run: every error comes back in the same JSON
shape, and the server keeps a record of what happened, so you can find out why something broke.
That record is the **log**.

## One handler for every HTTP error

Your app handles 400 and 404, but a 405 (wrong method) still comes back as HTML. Instead of
listing every code, handle them all at once. Every HTTP error in Flask is an `HTTPException`, with
a `code` and a `description`:

**notes_app/\_\_init\_\_.py**

```python
import logging

from flask import Flask
from werkzeug.exceptions import HTTPException

from . import db, notes


def create_app(test_config=None):
    app = Flask(__name__)
    app.config.from_mapping(DATABASE="notes.db", API_TOKEN=None)
    app.config.from_prefixed_env()
    if test_config:
        app.config.update(test_config)
    app.logger.setLevel(logging.INFO)

    db.init_app(app)
    app.register_blueprint(notes.bp)

    @app.errorhandler(HTTPException)
    def http_error(error):
        return {"error": error.description}, error.code

    @app.errorhandler(Exception)
    def server_error(error):
        app.logger.exception("Unhandled error")
        return {"error": "Something went wrong on our side"}, 500

    return app
```

Now a 405, a 404 from a mistyped path and your own `abort(400, ...)` all answer in JSON, with a
sentence explaining them.

## Crashes: 500, without the details

`@app.errorhandler(Exception)` catches everything else: a bug in your code, a `KeyError`, a
database that's missing. The client gets a short, polite 500. It must **never** see the traceback:
it's useless to them and shows attackers how your code works.

The details still matter to **you**, so `app.logger.exception(...)` writes the full traceback to
the log. To try it, add a route that crashes on purpose, below the error handlers:

```python
    @app.get("/boom")
    def boom():
        return 1 / 0
```

```bash
curl -i http://127.0.0.1:5000/boom
```

```text
HTTP/1.1 500 INTERNAL SERVER ERROR
...
{
  "error": "Something went wrong on our side"
}
```

The server's terminal shows the real problem: `ZeroDivisionError: division by zero`, with the
file and line number.

## Logging what happens

`print` isn't enough on a real server. A **logger** adds the time and a **level** to each message,
and the server can decide which levels to keep:

| Level     | For                                                        |
| --------- | ---------------------------------------------------------- |
| `debug`   | Details only useful while developing                       |
| `info`    | Normal events worth a record: "created note 3"             |
| `warning` | Something odd that didn't break anything: a rejected token |
| `error`   | Something failed                                           |

`app.logger.setLevel(logging.INFO)` keeps `info` and above. Inside a blueprint, use
`current_app.logger`. In `notes.py`, log each new note and each rejected token:

**notes_app/notes.py** (two new lines)

```python
    current_app.logger.info("Created note %s", cursor.lastrowid)
```

```python
        current_app.logger.warning("Rejected a token from %s", request.remote_addr)
```

The first goes in `create_note`, just before its `return`. The second goes in
`require_token_for_changes`, just before `return {"error": "That token is not allowed"}, 403`.
Pass values after the message, with `%s` in it, instead of using an f-string. The logger only
builds the text if the message is actually kept.

Never log tokens, passwords or other secrets. Logs get read by many people and kept for a long
time.

## Your turn

- [ ] Update `create_app` as shown, add the `/boom` route, and add the two log lines to `notes.py`.
- [ ] Create a note with the right token, then try one with `Bearer nope`.
- [ ] Request `/boom` with `-i`, then `DELETE /notes` (a method that route doesn't allow), then
      `/nothing`.
- [ ] Read the server's terminal and find your two log messages and the traceback.
- [ ] Remove the `/boom` route.

**Expected output** in the server's terminal (times will differ):

```text
[2026-11-30 18:04:54,065] INFO in notes: Created note 1
127.0.0.1 - - [30/Nov/2026 18:04:54] "POST /notes HTTP/1.1" 201 -
[2026-11-30 18:04:54,073] WARNING in notes: Rejected a token from 127.0.0.1
127.0.0.1 - - [30/Nov/2026 18:04:54] "POST /notes HTTP/1.1" 403 -
[2026-11-30 18:04:54,081] ERROR in __init__: Unhandled error
Traceback (most recent call last):
  ...
ZeroDivisionError: division by zero
```

And `DELETE /notes` answers:

```text
{
  "error": "The method is not allowed for the requested URL."
}
```

## Stuck?

- **Your `info` messages don't appear**: the level wasn't set. Check `app.logger.setLevel(logging.INFO)`
  is in `create_app`, and that you imported `logging`.
- **404s now come back as 500**: the `Exception` handler is catching them. Make sure the
  `HTTPException` handler is there too; Flask picks the most specific one.
- **You still see the HTML debugger page**: an error happened before your handlers were
  registered, usually in `create_app` itself. Read the traceback in the terminal.
