---
slug: testing-with-pytest
title: Testing with pytest
section: Shipping it
minutes: 25
---

So far you checked your API by hand with curl, after every change. That gets slow, and you forget
things. **Automated tests** are small functions that send requests and check the answers. Write
them once, and run all of them in a second, every time you change something.

## Setting up

Install pytest in your venv:

```bash
pip install pytest
```

Flask can send fake requests straight to your app, without starting a server: that's the **test
client**. Tests go in a `tests` folder next to `notes_app`.

## Fixtures: a fresh app for every test

A **fixture** is a function that prepares something a test needs. pytest finds fixtures in a file
called `conftest.py`:

**tests/conftest.py**

```python
import pytest

from notes_app import create_app
from notes_app.db import init_db

TOKEN = "test-token"


@pytest.fixture
def app(tmp_path):
    app = create_app({"TESTING": True, "DATABASE": str(tmp_path / "test.db"), "API_TOKEN": TOKEN})
    with app.app_context():
        init_db()
    return app


@pytest.fixture
def client(app):
    return app.test_client()


@pytest.fixture
def auth():
    return {"Authorization": f"Bearer {TOKEN}"}
```

- `tmp_path` is a fixture pytest provides: an empty temporary folder, different for every test.
  So each test gets its **own database**, and tests never affect each other or your real data.
- This is why the app factory takes `test_config`: tests build an app with their own settings.
- `app.app_context()` lets `init_db` use `current_app` outside a request.

A test asks for a fixture just by naming it as a parameter.

## Writing tests

**tests/test_notes.py**

```python
def test_list_starts_empty(client):
    response = client.get("/notes")
    assert response.status_code == 200
    assert response.json == []


def test_create_needs_a_token(client):
    response = client.post("/notes", json={"title": "DBMS viva"})
    assert response.status_code == 401


def test_create_and_read(client, auth):
    response = client.post("/notes", json={"title": "DBMS viva"}, headers=auth)
    assert response.status_code == 201
    note = response.json
    assert note["title"] == "DBMS viva"

    response = client.get(f"/notes/{note['id']}")
    assert response.json == note


def test_title_is_required(client, auth):
    response = client.post("/notes", json={"body": "no title"}, headers=auth)
    assert response.status_code == 400
    assert response.json == {"error": "title is required"}


def test_missing_note_is_404(client):
    response = client.get("/notes/99")
    assert response.status_code == 404
```

- Every test function's name starts with `test_`, so pytest finds it.
- `client.post(..., json=...)` sends JSON and sets the `Content-Type` header for you.
- `response.json` is the body, already turned into Python.
- `assert` checks something is true. If it isn't, the test fails and pytest shows both values.

## Running them

From the project folder, with the venv active:

```bash
python -m pytest
```

```text
============================= test session starts ==============================
platform linux -- Python 3.14.8, pytest-9.2.0, pluggy-1.7.0
rootdir: /home/asha/notes-api
collected 5 items

tests/test_notes.py .....                                                [100%]

============================== 5 passed in 0.04s ===============================
```

Each dot is a passing test. A failing one shows an `F`, followed by exactly which `assert` failed
and the values on both sides.

## Your turn

- [ ] Make `tests/conftest.py` and `tests/test_notes.py`, and run `python -m pytest`.
- [ ] Break something on purpose: change the 401 in `require_token_for_changes` to 402, run the
      tests, read the failure, then change it back.
- [ ] Add `test_update`: create a note, `PUT` a new title, and check the response has it.
- [ ] Add `test_delete`: create a note, delete it (expect 204), then `GET` it (expect 404).
- [ ] Run the tests again.

**Expected output** with your two new tests:

```text
tests/test_notes.py .......                                              [100%]

============================== 7 passed in 0.05s ===============================
```

The time will be a little different on your computer.

## Stuck?

- **`ModuleNotFoundError: No module named 'notes_app'`**: you ran `pytest` on its own. Use
  `python -m pytest` from the project folder; it lets the tests import your package.
- **`collected 0 items`**: test files must be named `test_*.py`, and test functions must start
  with `test_`.
- **A test passes alone but fails with the others**: it depends on data another test made. Every
  test should create what it needs; the fixtures give each one a fresh database.
