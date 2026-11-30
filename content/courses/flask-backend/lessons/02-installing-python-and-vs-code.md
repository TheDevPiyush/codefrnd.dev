---
slug: installing-python-and-vs-code
title: Installing Python and VS Code
section: Getting set up
minutes: 20
---

A backend runs on a computer, so from now on you'll work on yours. This lesson installs two
things: **Python**, to run your code, and **VS Code**, an editor to write it in. You only do this
once.

## Installing Python

You need Python 3.10 or newer. If you already have it, skip to "Checking it works".

**Windows**

1. Go to https://www.python.org/downloads/ and download the latest Python 3.
2. Run the installer. On the first screen, **tick "Add python.exe to PATH"**. This matters: without
   it, the terminal can't find Python.
3. Click **Install Now** and wait for it to finish.

**macOS**

1. Go to https://www.python.org/downloads/ and download the latest Python 3 for macOS.
2. Open the `.pkg` file and click through the installer.

**Linux (Ubuntu or Debian)**

Python 3 is usually there already. You need the `venv` module too:

```bash
sudo apt update
sudo apt install python3 python3-venv python3-pip
```

## Checking it works

Open a **terminal**: a window where you type commands.

- **Windows:** press the Windows key, type `PowerShell`, and open it.
- **macOS:** press Cmd + Space, type `Terminal`, and open it.
- **Linux:** press Ctrl + Alt + T.

Then type this and press Enter:

```bash
python --version
```

On macOS and Linux, the command is often `python3` instead of `python`:

```bash
python3 --version
```

You should see a version number starting with 3. In this course, when you see `python`, use
`python3` if that's the one that works for you.

## Installing VS Code

VS Code is a free code editor that most developers use.

1. Go to https://code.visualstudio.com/ and download it for your system.
2. Install it with the default options. On Windows, tick **"Add to PATH"** if you're asked.
3. Open VS Code, click the **Extensions** icon on the left (four small squares), search for
   **Python**, and install the one by Microsoft. It gives you colours, suggestions and error
   underlines for Python code.

VS Code also has a terminal built in: **Terminal > New Terminal** in the menu. It opens at the
bottom of the window, and it's the one you'll use most.

## Your turn

- [ ] Install Python 3.10 or newer.
- [ ] Open a terminal and run `python --version` (or `python3 --version`).
- [ ] Install VS Code and its Python extension.
- [ ] In VS Code, open **Terminal > New Terminal** and run the version command again there.

**Expected output** (your numbers may be different, as long as it starts with `Python 3.` and the
middle number is 10 or more):

```text
Python 3.14.8
```

## Stuck?

- **`'python' is not recognized as an internal or external command`** (Windows): Python wasn't
  added to PATH. Run the installer again, choose **Modify**, and tick "Add Python to environment
  variables". Then close and reopen the terminal.
- **Typing `python` opens the Microsoft Store** (Windows): Windows has a shortcut that pretends to
  be Python. Search the Start menu for **Manage app execution aliases** and turn off the two
  "python" entries.
- **`Python 2.7.x`**: that's an old Python that some systems keep. Use `python3` instead.
- **`command not found: python3`** (Linux): run the `sudo apt install` command above.
