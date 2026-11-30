---
slug: cors-and-a-web-page
title: CORS and a web page
section: Shipping it
minutes: 25
---

An API is usually used by a frontend: a web page that fetches data with JavaScript. Try it with
your notes API and the browser blocks it, with an error about **CORS**. This lesson shows why, and
how to allow your own page in.

## A small page that lists notes

Make a folder called `web` next to `notes_app`, with this file:

**web/index.html**

```html
<!doctype html>
<html>
  <head>
    <meta charset="utf-8" />
    <title>My notes</title>
  </head>
  <body>
    <h1>My notes</h1>
    <ul id="notes"></ul>
    <script>
      fetch("http://127.0.0.1:5000/notes")
        .then((response) => response.json())
        .then((notes) => {
          const list = document.getElementById("notes");
          for (const note of notes) {
            const item = document.createElement("li");
            item.textContent = note.title;
            list.appendChild(item);
          }
        })
        .catch((error) => console.error(error));
    </script>
  </body>
</html>
```

`fetch` sends a `GET` to your API from inside the page, and the `.then` steps turn the answer into
a list of titles.

Serve the page with Python's built-in web server, on port 8000, in a second terminal (your API
keeps running in the first):

```bash
python -m http.server 8000 --directory web
```

Open http://localhost:8000. The list stays empty. Press F12 and open the **Console** tab:

```text
Access to fetch at 'http://127.0.0.1:5000/notes' from origin 'http://localhost:8000' has been
blocked by CORS policy: No 'Access-Control-Allow-Origin' header is present on the requested resource.
```

## What CORS is

An **origin** is the scheme, host and port of a page: `http://localhost:8000` and
`http://127.0.0.1:5000` are different origins.

For your safety, a browser doesn't let a page read responses from another origin, unless that
server says it's allowed. Otherwise any website you visit could quietly read your email or bank
pages using your logged-in session. This rule is the **same-origin policy**, and **CORS**
(Cross-Origin Resource Sharing) is how a server allows chosen origins: it sends an
`Access-Control-Allow-Origin` header naming them.

Notice that curl never had this problem. CORS is enforced by **browsers** only. It protects the
browser's user, not your server. It's not a replacement for the token from lesson 19.

## Allowing your page with flask-cors

Install the extension:

```bash
pip install flask-cors
```

Then allow your page's origin in `create_app`:

**notes_app/\_\_init\_\_.py** (the new lines)

```python
from flask_cors import CORS
```

```python
    CORS(app, origins=["http://localhost:8000", "http://127.0.0.1:8000"])
```

Put the second line just before `db.init_app(app)`. List exact origins; never allow `*` (every
site) on an API that changes data.

Reload the page: your notes appear. With curl you can see the new header:

```bash
curl -i http://127.0.0.1:5000/notes -H "Origin: http://localhost:8000"
```

```text
HTTP/1.1 200 OK
Access-Control-Allow-Origin: http://localhost:8000
```

## Preflight, and your token check

For anything beyond a simple `GET`, like a `POST` with an `Authorization` header, the browser first
sends an **`OPTIONS`** request, called a **preflight**, asking "may I send this?". It carries no
token. Your `before_request` check from lesson 19 refuses it with 401, and the browser never sends
the real `POST`.

Let preflights through: they read nothing and change nothing.

**notes_app/notes.py** (in `require_token_for_changes`)

```python
    if request.method in ("GET", "OPTIONS"):
        return None
```

## Your turn

- [ ] Make `web/index.html`, serve it on port 8000, and see the CORS error in the console.
- [ ] Add flask-cors as shown, reload, and see your notes listed.
- [ ] Send the preflight yourself with curl, before and after the `OPTIONS` fix:

```bash
curl -i -X OPTIONS http://127.0.0.1:5000/notes -H "Origin: http://localhost:8000" -H "Access-Control-Request-Method: POST" -H "Access-Control-Request-Headers: authorization, content-type"
```

- [ ] Open the page at http://127.0.0.1:8000 instead of localhost. Does it still work? Why?

**Expected output** of the preflight after the fix:

```text
HTTP/1.1 200 OK
Access-Control-Allow-Origin: http://localhost:8000
Access-Control-Allow-Headers: authorization, content-type
Access-Control-Allow-Methods: DELETE, GET, HEAD, OPTIONS, PATCH, POST, PUT
```

Before the fix, the same request answers `HTTP/1.1 401 UNAUTHORIZED`. And the 127.0.0.1 page works
because both origins are in the list.

## Stuck?

- **Still blocked after adding CORS**: the origin must match exactly, including `http://` and the
  port. `localhost` and `127.0.0.1` count as different origins.
- **`ModuleNotFoundError: No module named 'flask_cors'`**: install it in the active venv. The
  import uses an underscore, the package name a dash.
- **Opening `index.html` by double-clicking it**: the page's origin becomes `null`, which isn't
  allowed. Serve it with `python -m http.server` as shown.
