---
slug: configuration-and-secrets
title: Configuration and secrets
section: Growing the app
minutes: 20
---

Some values change depending on where the app runs: the database file on your laptop isn't the
one on the server. Some values are **secrets**, like passwords and tokens, which must never be
written in your code, because code gets shared and pushed to GitHub. Both belong in
**configuration**, set from outside the code.

## app.config

`app.config` is a dictionary of settings. You already used it for `DATABASE`. The app factory sets
defaults, then lets the environment override them:

**notes_app/\_\_init\_\_.py** (the start of `create_app`)

```python
def create_app(test_config=None):
    app = Flask(__name__)
    app.config.from_mapping(DATABASE="notes.db", API_TOKEN=None)
    app.config.from_prefixed_env()
    if test_config:
        app.config.update(test_config)
```

`from_prefixed_env()` reads every **environment variable** whose name starts with `FLASK_`, drops
the prefix, and puts it in the config. So `FLASK_DATABASE` sets `DATABASE`, and `FLASK_API_TOKEN`
sets `API_TOKEN`. `API_TOKEN` is used in the next lesson; for now it's just stored.

## Environment variables

An **environment variable** is a named value the terminal hands to every program it starts. Your
code reads it without having it written inside. You can set one for a single command, on macOS and
Linux:

```bash
FLASK_DATABASE=other.db flask --app notes_app init-db
```

That's awkward to type every time, and it's different on Windows. A `.env` file is easier.

## A .env file

Install python-dotenv in your venv:

```bash
pip install python-dotenv
```

Now the `flask` command reads a file called `.env` in the project folder before it starts, and
treats each line as an environment variable:

**.env**

```text
FLASK_APP=notes_app
FLASK_DATABASE=college-notes.db
FLASK_API_TOKEN=change-me-123
```

`FLASK_APP` is new: it does what `--app notes_app` did, so from now on you can type just
`flask run --debug` and `flask init-db`.

A real environment variable wins over the same name in `.env`. That's how a server can use its own
values without changing your files.

## Keep secrets out of Git

`.env` holds secrets, so it must never be committed. Make a `.gitignore` file in the project
folder:

**.gitignore**

```text
.venv/
.env
*.db
__pycache__/
```

Git skips everything listed. To show others which settings exist, commit a `.env.example` with the
same names and fake values, like `FLASK_API_TOKEN=put-a-long-random-token-here`.

To make a strong random token, run this once and paste the result into `.env`:

```bash
python -c "import secrets; print(secrets.token_urlsafe(32))"
```

## Only the flask command reads .env

`.env` is loaded by the `flask` command. If you build the app from a plain Python script with
`create_app()`, the file isn't read, and you get the defaults: `API_TOKEN` stays `None`. That
surprises people, so remember it when something "works with flask run but not in my script".

## Your turn

- [ ] Change the start of `create_app` as shown, and install python-dotenv.
- [ ] Make `.env` and `.gitignore` as shown.
- [ ] Make the `init-db` command print the database it used:
      `print(f"Created a fresh database in {current_app.config['DATABASE']}.")`
- [ ] Run `flask init-db` (no `--app` now), and list the files in the folder.
- [ ] Start the server with `flask run --debug` and check `/notes` still works.

**Expected output:**

```text
$ flask init-db
Created a fresh database in college-notes.db.
```

And `ls` now shows `college-notes.db` next to the `notes_app` folder.

## Stuck?

- **`Error: Could not locate a Flask application`**: `.env` isn't being read. Check python-dotenv
  is installed in the active venv, that the file is called exactly `.env` (with the dot, no `.txt`
  at the end), and that you're in the project folder.
- **Windows hides the file extension**: in File Explorer, **View > Show > File name extensions**,
  then make sure the file isn't `.env.txt`.
- **A setting doesn't change**: an environment variable with the same name is already set in your
  terminal, and it wins. Open a new terminal.
