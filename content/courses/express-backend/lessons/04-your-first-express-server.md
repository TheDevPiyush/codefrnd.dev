---
slug: your-first-express-server
title: Your first Express server
section: Getting set up
minutes: 20
---

Time to run a real server on your computer. It will be tiny, but it's the same kind of program
that runs behind real websites: it waits for requests and answers them.

## index.js

In VS Code, make a new file called `index.js` in your `student-api` folder:

**index.js**

```js
import express from "express";

const app = express();

app.get("/", (req, res) => {
  res.send("Hello from Express!");
});

app.listen(3000, (error) => {
  if (error) {
    throw error;
  }
  console.log("Server running at http://127.0.0.1:3000");
});
```

Line by line:

- `import express from "express"` loads Express from `node_modules`.
- `const app = express()` makes your app.
- `app.get("/", ...)` says: when a `GET` request comes for the path `/`, run this function. It's
  called a **route handler**.
- The handler gets two objects: `req`, the **request** (what the client sent), and `res`, the
  **response** (what you'll send back). `res.send(...)` sends the text and ends the response.
- `app.listen(3000, ...)` starts the server on **port** 3000, then runs the function. If starting
  failed, for example because the port is busy, the function gets the `error`, and `throw error`
  stops the program with the reason. Without that check, Express 5 would print "Server running"
  and then quietly exit.

## Running the server

In the terminal:

```bash
node --watch index.js
```

```text
Server running at http://127.0.0.1:3000
```

`--watch` restarts the server by itself whenever you save a file, so you don't have to stop and
start it after every change. The terminal stays busy: the server is running and waiting.

`127.0.0.1` is a special address that always means "this computer", and `3000` is the **port**, like
a door number on it. You might also see it written as `localhost:3000`.

## Sending it a request

Open http://127.0.0.1:3000 in your browser. You'll see `Hello from Express!`.

You can also send requests with **curl**, a command-line tool that comes with Windows 10+, macOS
and Linux. Open a second terminal (the first one is busy with the server):

```bash
curl http://127.0.0.1:3000/
```

To stop the server, click its terminal and press **Ctrl + C**.

## Changing it while it runs

Change the text to `"Hello from the student API!"` and save. `node --watch` restarts the server.
Reload the browser to see the new text.

## Your turn

- [ ] Create `index.js` with the code above.
- [ ] Start the server with `node --watch index.js`.
- [ ] Open http://127.0.0.1:3000 in your browser.
- [ ] In a second terminal, run `curl http://127.0.0.1:3000/`.
- [ ] Run `curl -i http://127.0.0.1:3000/students`. What status code comes back, and what does the
      body say?
- [ ] Stop the server with Ctrl + C.

**Expected output** from the first curl:

```text
Hello from Express!
```

And for `/students`, there's no route yet, so Express answers with a 404 and a small HTML page:

```text
HTTP/1.1 404 Not Found
X-Powered-By: Express
...

<pre>Cannot GET /students</pre>
```

`Cannot GET /students` is Express's way of saying "no route for this method and path".

## Stuck?

- **`Error: listen EADDRINUSE: address already in use :::3000`**: another program, maybe an old
  copy of this server, is using port 3000. Close the other terminal, or use another port like
  `3001` in `app.listen`.
- **`SyntaxError: Cannot use import statement outside a module`**: `package.json` is missing
  `"type": "module"`. Run `npm pkg set type=module`.
- **`Error [ERR_MODULE_NOT_FOUND]: Cannot find package 'express'`**: run `npm install express` in
  the project folder.
- **curl prints `StatusCode : 200` and a table instead of the text** (Windows PowerShell): in older
  PowerShell, `curl` is a nickname for a different command. Type `curl.exe` instead of `curl`,
  everywhere in this course.
