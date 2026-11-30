# Backend with Flask: outline

For: learners who finished a Python beginner course and want to build web APIs. 24 lessons in 6
sections, 15 to 25 minutes each. Intermediate, ZS track, first 4 lessons free (the setup module).

This is a **reading course**: the learner follows along on their own computer. Lessons have no
graded exercise; each one ends with **Your turn** (steps as a checklist) and the **Expected output**,
then **Stuck?** (common errors). The running example is a small API for a college: students, then
a notes API, then a student results API as the final project.

Versions used while writing: Python 3.14, Flask 3.1, pytest 9. Everything works on Python 3.10+.

## 1. Getting set up (free preview)

| #   | Lesson                                 | Teaches                                                                           |
| --- | -------------------------------------- | --------------------------------------------------------------------------------- |
| 1   | What a backend is                      | Client and server, requests and responses, URLs, methods, status codes, JSON      |
| 2   | Installing Python and VS Code          | Installing on Windows, macOS and Linux, checking versions, the Python extension   |
| 3   | Your project and a virtual environment | Terminal basics, a project folder, `venv`, activating it, `pip install flask`     |
| 4   | Your first Flask app                   | `app.py`, one route, `flask run --debug`, opening it in the browser and with curl |

## 2. Routes and responses

| #   | Lesson                | Teaches                                                           |
| --- | --------------------- | ----------------------------------------------------------------- |
| 5   | Routes and URLs       | Several routes, what a 404 is, trailing slashes                   |
| 6   | Path parameters       | `<name>`, `<int:id>`, converters, using them to look things up    |
| 7   | Query parameters      | `request.args`, defaults, `type=int`, filtering a list            |
| 8   | JSON and status codes | Returning dicts and lists, `jsonify`, `(body, status)`, `curl -i` |

## 3. Talking to your API

| #   | Lesson                  | Teaches                                                             |
| --- | ----------------------- | ------------------------------------------------------------------- |
| 9   | curl and a REST client  | `curl -i -X -H -d`, Thunder Client in VS Code, reading a response   |
| 10  | POST and request bodies | `methods=`, `request.get_json()`, 201 Created, adding to a list     |
| 11  | Validation and errors   | Checking input, 400 with a JSON error, `abort`, `@app.errorhandler` |
| 12  | Project: a notes API    | Full CRUD in memory: list, get, create, update, delete              |

## 4. Storing data

| #   | Lesson                   | Teaches                                                           |
| --- | ------------------------ | ----------------------------------------------------------------- |
| 13  | Why a database           | Data lost on restart, SQLite, `sqlite3` in a plain Python script  |
| 14  | Setting up the database  | `schema.sql`, `get_db` with `g`, closing it, an `init-db` command |
| 15  | Queries from Flask       | Reading and writing rows, `?` parameters, what SQL injection is   |
| 16  | Project: notes on SQLite | The notes API from lesson 12, now saved in a database             |

## 5. Growing the app

| #   | Lesson                         | Teaches                                                                      |
| --- | ------------------------------ | ---------------------------------------------------------------------------- |
| 17  | Blueprints and the app factory | A package, `create_app`, a blueprint per area, `flask --app notes_app`       |
| 18  | Configuration and secrets      | `app.config`, `.env` with python-dotenv, environment variables, `.gitignore` |
| 19  | Simple token auth              | The `Authorization` header, `before_request`, 401 and 403                    |
| 20  | Errors and logging             | JSON for every error, `app.logger`, log levels                               |

## 6. Shipping it

| #   | Lesson                       | Teaches                                                                         |
| --- | ---------------------------- | ------------------------------------------------------------------------------- |
| 21  | CORS and a web page          | Calling the API with `fetch` from a page, the CORS error, `flask-cors`          |
| 22  | Testing with pytest          | `test_client`, fixtures, a test database, `pytest` output                       |
| 23  | Deploying to a free host     | `requirements.txt`, gunicorn, Render, environment variables in production       |
| 24  | Project: student results API | A spec, building it step by step, a checklist of edge cases, what to learn next |
