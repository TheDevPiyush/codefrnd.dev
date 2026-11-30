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

Three things:

1. **The development server isn't for real traffic.** `flask run` printed a warning about this in
   lesson 4. Real servers use a production server like **gunicorn**, which handles many requests
   properly.
2. **The server needs a list of packages** to install, because it starts with an empty Python.
3. **Settings come from the host**, not from your `.env` file, which never leaves your computer.

## requirements.txt

`pip freeze` lists every package in your venv, with its exact version. Save it to a file:

```bash
pip install gunicorn
pip freeze > requirements.txt
```

The server will run `pip install -r requirements.txt` to get the same versions you tested with.
Run `pip freeze` again whenever you install something new.

## A schema that's safe to run every time

On the server, the database table must exist before the first request. The simplest way is to run
`init-db` every time the app starts. But your `schema.sql` starts with `DROP TABLE`, which would
wipe the notes at every start. Change it to create the table only when it's missing:

**notes_app/schema.sql**

```sql
CREATE TABLE IF NOT EXISTS notes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    body TEXT NOT NULL DEFAULT ''
);
```

And make the command's message match: `print(f"Database is ready in {current_app.config['DATABASE']}.")`.
To wipe your local database now, delete the `.db` file instead.

## Trying gunicorn locally (macOS and Linux)

```bash
gunicorn "notes_app:create_app()"
```

`notes_app:create_app()` means "call `create_app()` from the `notes_app` package to get the app".
gunicorn listens on port 8000, or on the port in the `PORT` environment variable if there is one.
Render sets `PORT` for you.

gunicorn doesn't read `.env`: only the `flask` command does. So locally it uses the defaults from
`create_app`, like `notes.db` with no token. On the server, you'll set the real values in Render's
dashboard.

gunicorn doesn't run on Windows. That's fine: you don't need it locally. Keep using `flask run`,
and gunicorn only runs on Render's Linux servers.

## Putting the code on GitHub

Render deploys from a GitHub repository. If you haven't used Git before:

1. Make a free account on https://github.com and create a new, empty repository.
2. In your project folder, check that `.gitignore` lists `.venv/`, `.env` and `*.db` (lesson 18).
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
   - **Language** (called **Runtime** on some screens): Python 3
   - **Build Command:** `pip install -r requirements.txt`
   - **Start Command:** `flask --app notes_app init-db && gunicorn "notes_app:create_app()"`
   - **Instance Type:** Free
4. Under **Environment Variables**, add `FLASK_API_TOKEN` with a new strong token (lesson 18), and
   `FLASK_DATABASE` with `notes.db`.
5. Click **Create Web Service**, and watch the log. When it shows gunicorn listening, your API is
   live at the address Render gives you, like `https://notes-api-xxxx.onrender.com`.

Two things to know about the free plan. It goes to sleep after some time without requests, so the
first request after a break can take up to a minute. And its disk is **temporary**: the SQLite file
is wiped whenever the service restarts or redeploys. That's fine for learning; real apps keep their
data in a database service like PostgreSQL, which Render also offers.

## Your turn

- [ ] Change `schema.sql` and the `init-db` message, install gunicorn, and write `requirements.txt`.
- [ ] Run `python -m pytest` to check nothing broke.
- [ ] Push the project to GitHub, checking that `.env` and the `.db` files are **not** in the
      repository.
- [ ] Deploy it on Render with the settings above.
- [ ] With curl, list the notes on your live address, then create one with your production token.

**Expected output:**

```text
$ curl https://notes-api-xxxx.onrender.com/notes
[]

$ curl -X POST https://notes-api-xxxx.onrender.com/notes -H "Content-Type: application/json" -H "Authorization: Bearer YOUR-TOKEN" -d @note1.json
{"body":"Revise normal forms","id":1,"title":"DBMS viva"}
```

Without debug mode, Flask sends JSON on one line: same data, fewer bytes.

## Stuck?

- **The build fails with `No matching distribution found`**: a package in `requirements.txt` needs
  a newer Python than Render's. Add an environment variable `PYTHON_VERSION` with your local
  version, like `3.13.1`.
- **`Error: Could not locate a Flask application`** in the Render log: the Start Command must
  include `--app notes_app`, because `.env` isn't on the server.
- **Every request gives 500 with `no such table: notes`**: `init-db` didn't run, or it used a
  different file than the app. Check the Start Command and the `FLASK_DATABASE` variable.
- **Your token gives 403 on the live API**: it's the one in Render's environment variables, not the
  one in your local `.env`.
