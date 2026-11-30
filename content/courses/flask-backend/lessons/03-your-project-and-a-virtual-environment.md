---
slug: your-project-and-a-virtual-environment
title: Your project and a virtual environment
section: Getting set up
minutes: 20
---

Every project gets its own folder, and its own set of installed packages. This lesson makes the
folder for your first project, and installs Flask into it. Later projects in the course get their
own folders, made the same way.

## A few terminal commands

You'll use the terminal a lot, but only a handful of commands:

| Command                               | Does                                        |
| ------------------------------------- | ------------------------------------------- |
| `cd folder`                           | Go into a folder (`cd ..` goes back up one) |
| `mkdir name`                          | Make a new folder                           |
| `ls` (`dir` on old Windows terminals) | List what's in the current folder           |
| `pwd`                                 | Show which folder you're in                 |

Make a folder for the course and go into it:

```bash
mkdir student-api
cd student-api
```

## What a virtual environment is

When you install a package like Flask with `pip`, it goes somewhere on your computer. If every
project installed into the same place, two projects that need different versions would clash.

A **virtual environment** (venv) is a private copy of Python inside your project folder, with its
own packages. Each project gets one. It lives in a folder usually called `.venv`.

Make one:

```bash
python -m venv .venv
```

## Activating it

Making the venv isn't enough: you have to **activate** it, so the terminal uses its Python and
`pip`. You do this every time you open a new terminal for this project.

**Windows (PowerShell):**

```bash
.venv\Scripts\Activate.ps1
```

**macOS and Linux:**

```bash
source .venv/bin/activate
```

When it works, your prompt starts with `(.venv)`. That's how you know you're inside it. To leave,
type `deactivate`.

## Installing Flask

With the venv active, install Flask:

```bash
pip install flask
```

`pip` downloads Flask and the few packages it needs, into `.venv`. Check it:

```bash
flask --version
```

Now open the folder in VS Code: **File > Open Folder**, pick `student-api`. If VS Code asks which
Python to use, pick the one in `.venv`. You can also choose it any time with Ctrl + Shift + P,
**Python: Select Interpreter**.

## Your turn

- [ ] Make the `student-api` folder and go into it.
- [ ] Make a venv with `python -m venv .venv` and activate it. Check that the prompt starts with
      `(.venv)`.
- [ ] Install Flask with `pip install flask`.
- [ ] Run `flask --version`.
- [ ] Open the folder in VS Code, open a new terminal there, and check that it's activated too.

**Expected output** of `flask --version` (versions may be newer):

```text
Python 3.14.8
Flask 3.1.3
Werkzeug 3.1.9
```

Werkzeug is the library Flask uses to handle the web details. It came along when you installed
Flask.

## Stuck?

- **`running scripts is disabled on this system`** (Windows, when activating): PowerShell blocks
  scripts by default. Run this once, then activate again:
  `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`
- **`flask: command not found`** or **`No module named flask`**: the venv isn't active in this
  terminal. Activate it and try again. New terminals always start without it.
- **`No module named venv`** (Linux): install it with `sudo apt install python3-venv`.
- **VS Code's terminal isn't activated**: pick the `.venv` interpreter (Ctrl + Shift + P,
  **Python: Select Interpreter**), then open a new terminal.
