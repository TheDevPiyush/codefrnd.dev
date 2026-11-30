---
slug: async-await-and-errors
title: async/await and errors
section: Shipping it
minutes: 20
---

Your routes so far finished straight away. Real backends often **wait**: for another API to
answer, for a slow database, for a file. In JavaScript, waiting is written with `async` and
`await`. This lesson shows how that fits into Express routes, and what happens when something goes
wrong while waiting.

## A route that waits

Here's a route that asks another API for data, then answers with part of it. Add it to `app.js`,
above `app.use("/notes", notesRouter)`, and import `HttpError` there too:
`import { HttpError, errorHandler, notFound } from "./errors.js";`

**app.js** (new route)

```js
app.get("/authors/:id", async (req, res) => {
  const response = await fetch(
    `https://jsonplaceholder.typicode.com/users/${Number(req.params.id)}`,
  );
  if (response.status === 404) {
    throw new HttpError(404, "No such author");
  }
  const user = await response.json();
  res.json({ name: user.name, city: user.address.city });
});
```

- `async` before the handler lets you use `await` inside it.
- `fetch(url)` sends a request from **your server** to another server, the same way a browser does.
  It's built into Node.
- `await` pauses **this** request until the answer arrives. Meanwhile Node keeps serving other
  requests, so one slow request doesn't block everyone.
- `response.json()` reads the body as JSON. It waits too, so it gets an `await`.

```bash
curl http://127.0.0.1:3000/authors/1
```

```text
{
  "name": "Leanne Graham",
  "city": "Gwenborough"
}
```

## Errors in async routes

Something can fail while waiting: the other server is down, or answers with something unexpected.
In an async handler, a thrown error becomes a **rejected promise**.

Express 5 handles this for you: if an async handler's promise is rejected, Express passes the error
to your error middleware, exactly like an error thrown in a normal handler. That's why
`throw new HttpError(404, ...)` works inside `async` too.

Express 4 didn't do this. A crash in an async route left the request hanging, so you'll see older
code wrapping every async handler in `try`/`catch`, or using helper packages. With Express 5 you
don't need them.

To see it, add a route that waits, then crashes:

```js
app.get("/slow-crash", async (req, res) => {
  await new Promise((resolve) => setTimeout(resolve, 200));
  throw new Error("Something broke after waiting");
});
```

```bash
curl -i http://127.0.0.1:3000/slow-crash
```

```text
HTTP/1.1 500 Internal Server Error
...
{
  "error": "Something went wrong on our side"
}
```

The client gets your polite JSON 500, and the terminal shows the real error and where it happened.

## Your turn

- [ ] Add `/authors/:id` and request authors `1`, `2` and `999`.
- [ ] Add `/slow-crash` and request it with `-i`. Read the error in the server's terminal, then
      delete the route.
- [ ] Turn off your Wi-Fi and request `/authors/1`. What does the client get, and what does the
      terminal say? Turn it back on.
- [ ] Change `/authors/:id` to also return the author's `email`.

**Expected output:**

```text
$ curl http://127.0.0.1:3000/authors/999
{
  "error": "No such author"
}
```

With no internet, `fetch` itself fails: the client gets the JSON 500, and the terminal shows
`TypeError: fetch failed`. Your server didn't crash, and the next request works as soon as you're
back online.

## Stuck?

- **`SyntaxError: await is only valid in async functions`**: add `async` before the handler's
  `(req, res)`.
- **The request hangs, then times out**: you're on Express 4, which doesn't catch async errors.
  Check `package.json`: Express should be `^5`.
- **`ReferenceError: HttpError is not defined`** in `app.js`: add it to the import from
  `./errors.js`.
