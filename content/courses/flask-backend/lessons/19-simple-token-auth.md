---
slug: simple-token-auth
title: Simple token auth
section: Growing the app
minutes: 20
---

Right now anyone who can reach your API can delete every note. Most APIs let anyone **read**, but
only allowed clients **change** things. The simplest way is a secret **token**: a long random
string that the client sends with every request that changes data.

## The Authorization header

By convention, the token goes in a header called `Authorization`, after the word `Bearer`:

```text
Authorization: Bearer change-me-123
```

"Bearer" means "whoever carries this token is allowed in". Treat it like a password.

## Checking every request in one place

A blueprint can run a function **before every request** to its routes. If that function returns a
response, Flask sends it and the route never runs. If it returns `None`, the request carries on:

**notes_app/notes.py** (the top of the file)

```python
import hmac

from flask import Blueprint, abort, current_app, request

from .db import get_db

bp = Blueprint("notes", __name__, url_prefix="/notes")


@bp.before_request
def require_token_for_changes():
    if request.method == "GET":
        return None
    header = request.headers.get("Authorization", "")
    if not header.startswith("Bearer "):
        return {"error": "Send your token in the Authorization header"}, 401
    token = header.removeprefix("Bearer ")
    expected = current_app.config["API_TOKEN"]
    if not expected or not hmac.compare_digest(token, expected):
        return {"error": "That token is not allowed"}, 403
    return None
```

The rest of `notes.py` stays as it was.

- `GET` requests pass straight through: reading stays open.
- **401 Unauthorized** means "you didn't say who you are": no token at all.
- **403 Forbidden** means "I know what you sent, and it's not allowed": a wrong token.
- `hmac.compare_digest` compares the two strings in a way that takes the same time whether the
  first letter or the last one is wrong. A plain `==` stops at the first difference, and a patient
  attacker could measure that to guess the token letter by letter.
- If no `API_TOKEN` is configured, nothing is allowed. A forgotten setting should lock the door,
  not leave it open.

## Sending the token

```bash
curl -X POST http://127.0.0.1:5000/notes -H "Content-Type: application/json" -H "Authorization: Bearer change-me-123" -d @note1.json
```

In Thunder Client, open the **Auth** tab, choose **Bearer**, and paste the token.

## What this protects, and what it doesn't

One shared token is fine for your own scripts, or a small team's tools. It can't tell **which**
person is calling. Apps where each user logs in use per-user accounts, passwords stored as hashes,
and session tokens or JWTs. That's a bigger topic, and a natural next step after this course.

## Your turn

- [ ] Add the `before_request` function to `notes.py`, with `FLASK_API_TOKEN=change-me-123` in
      `.env`, then restart the server.
- [ ] `POST` a note with no token, then with `Bearer wrong`, then with the right token. Use `-i` to
      see the status codes.
- [ ] Check that `GET /notes` still works with no token.
- [ ] Make a strong token with `secrets.token_urlsafe(32)` (lesson 18), put it in `.env`, restart,
      and check the old `change-me-123` now gets 403.

**Expected output:**

```text
$ curl -i -X POST http://127.0.0.1:5000/notes -H "Content-Type: application/json" -d @note1.json
HTTP/1.1 401 UNAUTHORIZED
...
{
  "error": "Send your token in the Authorization header"
}

$ curl -i -X POST http://127.0.0.1:5000/notes -H "Content-Type: application/json" -H "Authorization: Bearer wrong" -d @note1.json
HTTP/1.1 403 FORBIDDEN
...
{
  "error": "That token is not allowed"
}
```

With the right token you get `201` and the new note, as before.

## Stuck?

- **Always 403, even with the right token**: the server didn't pick up `.env`. Restart it, and
  check the line is `FLASK_API_TOKEN=...` with no spaces around `=`.
- **Always 401**: the header must be exactly `Authorization: Bearer <token>`, with one space after
  `Bearer`.
- **`AttributeError: 'str' object has no attribute 'removeprefix'`**: your Python is older than
  3.9. Use `header[len("Bearer "):]` instead, or better, install a newer Python.
