---
slug: installing-node-and-vs-code
title: Installing Node.js and VS Code
section: Getting set up
minutes: 20
---

A backend runs on a computer, so from now on you'll work on yours. This lesson installs two things:
**Node.js**, to run your JavaScript, and **VS Code**, an editor to write it in. You only do this
once.

## Installing Node.js

Node.js comes with **npm**, a tool that installs libraries like Express. You need Node 24 or newer.
Always pick the **LTS** version ("long-term support"): it's the stable one.

**Windows and macOS**

1. Go to https://nodejs.org/ and download the **LTS** installer for your system.
2. Run it and click through with the default options. On Windows, leave "Add to PATH" ticked.

**Linux**

The Node in most distributions' package lists is old. The download page at
https://nodejs.org/en/download shows commands to install the LTS version with **nvm**, a small tool
that installs and switches Node versions. Copy them from there, then close and reopen the terminal.

## Checking it works

Open a **terminal**: a window where you type commands.

- **Windows:** press the Windows key, type `PowerShell`, and open it.
- **macOS:** press Cmd + Space, type `Terminal`, and open it.
- **Linux:** press Ctrl + Alt + T.

Then type these, pressing Enter after each:

```bash
node -v
npm -v
```

The first shows Node's version, the second npm's.

## Installing VS Code

VS Code is a free code editor that most developers use, and it understands JavaScript out of the
box.

1. Go to https://code.visualstudio.com/ and download it for your system.
2. Install it with the default options. On Windows, tick **"Add to PATH"** if you're asked.
3. Open it. VS Code has a terminal built in: **Terminal > New Terminal** in the menu. It opens at
   the bottom of the window, and it's the one you'll use most.

## Your turn

- [ ] Install Node.js LTS.
- [ ] Open a terminal and run `node -v` and `npm -v`.
- [ ] Install VS Code.
- [ ] In VS Code, open **Terminal > New Terminal** and run `node -v` again there.
- [ ] Run JavaScript without a browser: `node -e "console.log(2 + 3)"`.

**Expected output** (your version numbers may be different, as long as Node's starts with `v24` or
higher):

```text
$ node -v
v26.11.1

$ npm -v
12.2.0

$ node -e "console.log(2 + 3)"
5
```

## Stuck?

- **`'node' is not recognized as an internal or external command`** (Windows): close every terminal
  and VS Code window, then open them again. A terminal only sees programs installed before it was
  opened.
- **`npm : File ... cannot be loaded because running scripts is disabled`** (Windows PowerShell):
  run this once, then try again: `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`
- **`node -v` shows `v12` or `v18`**: that's an old Node, often from your system's package manager.
  Install the LTS with the installer (or nvm on Linux) and open a new terminal.
