---
slug: your-first-flask-app
title: Your first Flask app
section: Getting set up
minutes: 20
---

Time to run a real server on your computer. It will be tiny, but it's the same kind of program
that runs behind real websites: it waits for requests and answers them.

## app.py

In VS Code, make a new file called `app.py` in your `student-api` folder:

**app.py**

```python
from flask import Flask

app = Flask(__name__)


@app.route("/")
def home():
    return "Hello from Flask!"
```

Line by line:

- `from flask import Flask` brings in the `Flask` class.
- `app = Flask(__name__)` makes your app. `__name__` tells Flask where your code lives.
- `@app.route("/")` says: when a request comes for the path `/`, call the function below it. This
  line is a **decorator**; it attaches the route to the function.
- `home()` is the **view function**. What it returns is sent back as the response.

## Running the server

In the terminal (with the venv active), run:

```bash
flask --app app run --debug
```

`--app app` means "the app is in `app.py`", and `--debug` turns on debug mode: the server restarts
by itself when you save a change, and shows helpful error pages.

You'll see something like this:

```text
 * Serving Flask app 'app'
 * Debug mode: on
WARNING: This is a development server. Do not use it in a production deployment. Use a production WSGI server instead.
 * Running on http://127.0.0.1:5000
Press CTRL+C to quit
 * Restarting with stat
 * Debugger is active!
 * Debugger PIN: 180-350-880
```

The terminal now stays busy: the server is running and waiting. The warning is normal; lesson 23
covers running it properly on the internet.

`127.0.0.1` is a special address that always means "this computer", and `5000` is the **port**,
like a door number on it. You might also see it written as `localhost:5000`.

## Sending it a request

Open http://127.0.0.1:5000 in your browser. You'll see `Hello from Flask!`.

Look back at the terminal: the server printed a line for your request, with the method, the path
and the status code:

```text
127.0.0.1 - - [30/Nov/2026 17:36:20] "GET / HTTP/1.1" 200 -
```

You can also send requests from a second terminal with **curl**, a command-line tool that comes
with Windows 10+, macOS and Linux. Open another terminal (the first one is busy with the server):

```bash
curl http://127.0.0.1:5000/
```

To stop the server, click its terminal and press **Ctrl + C**.

## Changing it while it runs

Change the text in `home()` to `"Hello from the student API!"` and save. In debug mode, the server
notices and restarts by itself (you'll see `Restarting with stat` again). Reload the browser to see
the new text.

## Your turn

- [ ] Create `app.py` with the code above.
- [ ] Start the server with `flask --app app run --debug`.
- [ ] Open http://127.0.0.1:5000 in your browser.
- [ ] In a second terminal, run `curl http://127.0.0.1:5000/`.
- [ ] Open http://127.0.0.1:5000/students and look at the server's terminal. What status code did
      it print?
- [ ] Stop the server with Ctrl + C.

**Expected output** from curl:

```text
Hello from Flask!
```

And for `/students`, the server's terminal shows a `404`, because there's no route for that path
yet. That's the next lesson.

```text
127.0.0.1 - - [30/Nov/2026 17:40:02] "GET /students HTTP/1.1" 404 -
```

## Stuck?

- **`Address already in use` / `Port 5000 is in use by another program`**: something else is using
  port 5000 (on macOS, often AirPlay Receiver). Use another port:
  `flask --app app run --debug --port 5001`, and open `http://127.0.0.1:5001`.
- **`Error: Could not locate a Flask application`**: you're not in the `student-api` folder, or
  the file isn't called `app.py`. Check with `ls`.
- **`ModuleNotFoundError: No module named 'flask'`**: the venv isn't active in this terminal.
  Activate it (lesson 3) and run again.
- **The browser says "This site can't be reached"**: the server isn't running. Check its terminal
  for an error, and make sure you didn't press Ctrl + C.
- **curl prints `StatusCode : 200` and a table instead of the text** (Windows PowerShell): in older
  PowerShell, `curl` is a nickname for a different command. Type `curl.exe` instead of `curl`,
  everywhere in this course.
