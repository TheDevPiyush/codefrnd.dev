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

Make a folder called `web` in your project, with this file:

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
      fetch("http://127.0.0.1:3000/notes")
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

Serve the page on port 8000 from a second terminal (your API keeps running in the first). `npx`
runs a small web server package without installing it into your project:

```bash
npx serve web -l 8000
```

Type `y` if npx asks to install `serve`. Open http://localhost:8000. The list stays empty. Press
F12 and open the **Console** tab:

```text
Access to fetch at 'http://127.0.0.1:3000/notes' from origin 'http://localhost:8000' has been
blocked by CORS policy: No 'Access-Control-Allow-Origin' header is present on the requested resource.
```

## What CORS is

An **origin** is the scheme, host and port of a page: `http://localhost:8000` and
`http://127.0.0.1:3000` are different origins.

For your safety, a browser doesn't let a page read responses from another origin unless that server
says it's allowed. Otherwise any website you visit could quietly read your email or bank pages using
your logged-in session. This rule is the **same-origin policy**, and **CORS** (Cross-Origin Resource
Sharing) is how a server allows chosen origins: it sends an `Access-Control-Allow-Origin` header
naming them.

curl never had this problem. CORS is enforced by **browsers** only. It protects the browser's user,
not your server, and it's not a replacement for your token.

## Allowing your page with the cors package

```bash
npm install cors
```

Add it in `app.js`, **before** the routers:

**app.js** (the new lines)

```js
import cors from "cors";
```

```js
app.use(cors({ origin: ["http://localhost:8000", "http://127.0.0.1:8000"] }));
```

Put the second line just before `app.use(express.json())`. List exact origins; never allow every
site (`*`) on an API that changes data.

Reload the page: your notes appear. With curl you can see the new header:

```bash
curl -i http://127.0.0.1:3000/notes -H "Origin: http://localhost:8000"
```

```text
HTTP/1.1 200 OK
...
Access-Control-Allow-Origin: http://localhost:8000
```

## Preflight requests

For anything beyond a simple `GET`, like a `POST` with an `Authorization` header, the browser first
sends an **`OPTIONS`** request, called a **preflight**, asking "may I send this?". It carries no
token.

Because `cors` comes before your routers, it answers the preflight itself, with `204 No Content`
and the allowed methods and headers, and the request never reaches your token check. (Your
`requireTokenForChanges` also lets `OPTIONS` through, so it's safe either way.)

## Your turn

- [ ] Make `web/index.html`, serve it on port 8000, and see the CORS error in the console.
- [ ] Install and add `cors` as shown, reload, and see your notes listed.
- [ ] Send a preflight yourself with curl:

```bash
curl -i -X OPTIONS http://127.0.0.1:3000/notes -H "Origin: http://localhost:8000" -H "Access-Control-Request-Method: POST" -H "Access-Control-Request-Headers: authorization, content-type"
```

- [ ] Send a `GET` with `-H "Origin: http://evil.example"` and `-i`. Which header is missing?

**Expected output** of the preflight:

```text
HTTP/1.1 204 No Content
...
Access-Control-Allow-Origin: http://localhost:8000
Vary: Origin, Access-Control-Request-Headers
Access-Control-Allow-Methods: GET,HEAD,PUT,PATCH,POST,DELETE
Access-Control-Allow-Headers: authorization, content-type
```

For `http://evil.example`, the response is still `200 OK` with the notes, but there's **no**
`Access-Control-Allow-Origin` header. A browser on that site would refuse to give the data to its
page.

## Stuck?

- **Still blocked after adding cors**: the origin must match exactly, including `http://` and the
  port. `localhost` and `127.0.0.1` count as different origins.
- **`Cannot find package 'cors'`**: run `npm install cors` in the project folder.
- **Opening `index.html` by double-clicking it**: the page's origin becomes `null`, which isn't in
  the list. Serve it with `npx serve` as shown.
