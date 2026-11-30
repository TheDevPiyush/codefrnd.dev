---
slug: deploying-to-a-free-host
title: Deploying to a free host
section: Shipping it
minutes: 30
---

Your API only works on your computer. **Deploying** puts it on a server on the internet, with a
public address anyone can use. You'll use **Render**, which has a free plan and deploys straight
from GitHub.

## What has to change for a real server

Less than you might think, because you prepared for it:

1. **The port comes from the host.** `server.js` already reads `process.env.PORT` (lesson 15), and
   Render sets it.
2. **Settings come from the host**, not from your `.env` file, which never leaves your computer.
   That's why `npm start` is plain `node server.js`, with no `--env-file`.
3. **The server must know which Node to use.** Add it to `package.json`:

```bash
npm pkg set engines.node=">=24"
```

The database table is created by `db.js` on every start (`CREATE TABLE IF NOT EXISTS`), so there's
no setup step to remember.

Try the production start locally, the way the server will run it, with the settings given on the
command line (macOS and Linux):

```bash
PORT=10000 API_TOKEN=x npm start
```

Then `curl http://127.0.0.1:10000/notes` answers as usual. On Windows, skip this check: you'll see
it work on Render.

## Putting the code on GitHub

Render deploys from a GitHub repository. If you haven't used Git before:

1. Make a free account on https://github.com and create a new, empty repository.
2. Check that `.gitignore` lists `node_modules/`, `.env` and `*.db`. `.env.test` holds only test
   settings, so it's fine to commit.
3. Run these, using the address GitHub shows for your new repository:

```bash
git init
git add .
git commit -m "Notes API"
git branch -M main
git remote add origin https://github.com/YOUR-NAME/notes-api.git
git push -u origin main
```

## Deploying on Render

1. Make a free account on https://render.com and connect your GitHub account.
2. Choose **New > Web Service**, and pick your `notes-api` repository.
3. Fill in:
   - **Language** (called **Runtime** on some screens): Node
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Instance Type:** Free
4. Under **Environment Variables**, add `API_TOKEN` with a new strong token (lesson 15). Don't add
   `PORT`; Render sets it.
5. Click **Create Web Service**, and watch the log. When it shows `Server running`, your API is live
   at the address Render gives you, like `https://notes-api-xxxx.onrender.com`.

Two things to know about the free plan. It goes to sleep after some time without requests, so the
first request after a break can take up to a minute. And its disk is **temporary**: the SQLite file
is wiped whenever the service restarts or redeploys. That's fine for learning; real apps keep their
data in a database service like PostgreSQL, which Render also offers.

## Your turn

- [ ] Add `engines` to `package.json`, and run `npm test` to check nothing broke.
- [ ] Push the project to GitHub, checking that `.env`, `node_modules` and `.db` files are **not** in
      the repository.
- [ ] Deploy it on Render with the settings above.
- [ ] With curl, list the notes on your live address, then create one with your production token.

**Expected output:**

```text
$ curl https://notes-api-xxxx.onrender.com/notes
[]

$ curl -X POST https://notes-api-xxxx.onrender.com/notes -H "Content-Type: application/json" -H "Authorization: Bearer YOUR-TOKEN" -d @note1.json
{
  "id": 1,
  "title": "DBMS viva",
  "body": "Revise normal forms"
}
```

## Stuck?

- **The deploy log shows `Error: No such built-in module: node:sqlite`**: Render used an old Node.
  Check `engines` in `package.json`, or add an environment variable `NODE_VERSION` with your local
  version, like `26.11.1`.
- **`Cannot find package 'express'`** in the log: the Build Command must be `npm install`.
- **Every POST gives 403 on the live API**: the token is the one in Render's environment variables,
  not the one in your local `.env`.
- **The first request takes a long time**: the free service was asleep. Later requests are fast.
