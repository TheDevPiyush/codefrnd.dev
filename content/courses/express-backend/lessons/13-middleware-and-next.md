---
slug: middleware-and-next
title: Middleware and next
section: Middleware and structure
minutes: 20
---

You've already used middleware three times: `express.json()`, the 404 catch-all and the error
handler. **Middleware** is the core idea of Express, so it's worth understanding properly: it's how
you add logging, security checks and much more, without touching every route.

## A chain of functions

When a request arrives, Express passes it through a **chain** of functions, in the order you added
them with `app.use` and `app.get`. Each one can:

1. look at the request, or change it (`express.json()` adds `req.body`);
2. answer the request with `res.json(...)`, which ends the chain; or
3. call **`next()`** to hand the request to the next function in the chain.

A route handler is just the last link: it answers, and doesn't call `next`.

## A request logger

Here's middleware you'll keep in every project: it prints one line per request. Add it to your
notes API from lesson 12, right after `app.use(express.json())`:

**index.js** (new middleware)

```js
app.use((req, res, next) => {
  const start = Date.now();
  res.on("finish", () => {
    console.log(`${req.method} ${req.originalUrl} ${res.statusCode} ${Date.now() - start}ms`);
  });
  next();
});
```

- It runs for **every** request, because `app.use` without a path matches everything.
- `res.on("finish", ...)` runs a function later, once the response has been sent. Only then is the
  status code known.
- `next()` passes the request along. Forget it, and the request hangs forever: nothing answers, and
  curl just waits.

Send a few requests, then look at the server's terminal:

```text
POST /notes 201 3ms
GET /notes 200 1ms
GET /notes/9 404 0ms
GET /nope 404 1ms
```

Times will differ on your computer.

## Order matters

Express runs middleware in the order you add it:

- `express.json()` must come **before** the routes that read `req.body`.
- The logger should come **early**, so it sees every request, even ones that end in a 404.
- The 404 catch-all and the error handler come **last**, after all the routes.

Middleware can also be limited to a path: `app.use("/notes", fn)` runs `fn` only for paths that
start with `/notes`. You'll use that in the next lesson.

## Your turn

- [ ] Add the logger to your notes API and send a few requests, including one to a path that
      doesn't exist.
- [ ] Move the logger to just **before** the 404 catch-all, send the same requests, and see which
      lines disappear. Then move it back.
- [ ] Add a second middleware that counts every request in a variable, and a route `GET /stats`
      that returns `{"requests": N}`. Put both above the notes routes.
- [ ] Restart the server, then create a note, list the notes, and request `/stats`.

**Expected output:**

```text
$ curl http://127.0.0.1:3000/stats
{
  "requests": 3
}
```

Three, because the count includes the `/stats` request itself.

When the logger sits near the end, only the request that falls through to the 404 is logged: the
routes before it answered without calling `next()`, so the logger never ran for them.

## Stuck?

- **Requests hang and curl never finishes**: a middleware didn't call `next()` and didn't answer
  either.
- **`req.body` is `undefined` in a route**: `express.json()` is below that route. Move it up.
- **The logger prints `undefined` for the status**: you logged straight away instead of inside
  `res.on("finish", ...)`.
