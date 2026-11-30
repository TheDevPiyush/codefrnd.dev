---
slug: config-and-secrets
title: Config and secrets
section: Middleware and structure
minutes: 20
---

Some values change depending on where the app runs: the port on your laptop isn't the one on the
server. Some values are **secrets**, like passwords and tokens, which must never be written in your
code, because code gets shared and pushed to GitHub. Both belong in **configuration**, set from
outside the code.

## Environment variables

An **environment variable** is a named value that the terminal hands to every program it starts. In
Node, they're all in `process.env`, as strings:

**server.js**

```js
import app from "./app.js";

const port = Number(process.env.PORT ?? 3000);

app.listen(port, (error) => {
  if (error) {
    throw error;
  }
  console.log(`Server running at http://127.0.0.1:${port}`);
});
```

`process.env.PORT ?? 3000` means "the `PORT` variable if it's set, otherwise 3000". Hosting
services set `PORT` for you, which is why this line matters later.

## A .env file

Typing variables before every command is tedious. Instead, put them in a file called `.env` in the
project folder:

**.env**

```text
PORT=3000
APP_NAME=College Notes
API_TOKEN=change-me-123
```

Node reads it when you start it with `--env-file`:

```bash
node --watch --env-file=.env server.js
```

`API_TOKEN` is used in the next lesson. To see `APP_NAME` in action, add a route to `app.js`, just
above `app.use("/notes", notesRouter)`:

**app.js** (new route)

```js
app.get("/", (req, res) => {
  res.json({ app: process.env.APP_NAME ?? "Notes API" });
});
```

## npm scripts

That start command is long. `package.json` can store commands under `scripts`:

```bash
npm pkg set scripts.dev="node --watch --env-file=.env server.js" scripts.start="node server.js"
```

Now `npm run dev` starts your development server, with `.env` and watching. `npm start` is the plain
start a hosting service uses; it has no `--env-file`, because there the variables come from the
host (lesson 23).

## Keep secrets out of Git

`.env` holds secrets, so it must never be committed. Add it to `.gitignore`:

**.gitignore**

```text
node_modules/
.env
```

To show others which settings exist, commit a `.env.example` with the same names and fake values,
like `API_TOKEN=put-a-long-random-token-here`.

To make a strong random token, run this once and paste the result into `.env`:

```bash
node -e "console.log(require('node:crypto').randomBytes(32).toString('base64url'))"
```

## Your turn

- [ ] Update `server.js`, make `.env` and the new `/` route, and add the two npm scripts.
- [ ] Add `.env` to `.gitignore`.
- [ ] Start the server with `npm run dev` and request `/`.
- [ ] Change `APP_NAME` in `.env` to your college's name, and `PORT` to `4000`. Restart, and request
      `/` on the new port.

**Expected output:**

```text
$ curl http://127.0.0.1:3000/
{
  "app": "College Notes"
}
```

And after the change, `curl http://127.0.0.1:4000/` shows your college's name.

With `--watch`, recent versions of Node also restart when `.env` changes; the terminal shows
`Change detected in '.../.env'`. If yours doesn't, stop the server with Ctrl + C and run
`npm run dev` again.

## Stuck?

- **`node: .env: not found`**: there's no `.env` in the folder you ran the command from. Check its
  name: exactly `.env`, not `.env.txt` (on Windows, turn on **View > Show > File name extensions**
  in File Explorer).
- **`process.env.APP_NAME` is `undefined`**: you started the server without `--env-file=.env`. Use
  `npm run dev`.
- **`npm error Missing script: "dev"`**: the `scripts` weren't added. Check `package.json`.
