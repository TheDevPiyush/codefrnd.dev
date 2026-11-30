---
slug: npm-and-your-project
title: npm and your project
section: Getting set up
minutes: 20
---

Every Node project lives in its own folder, with a file that describes it and the libraries it
uses. This lesson makes the folder for your first project, and installs Express into it.

## A few terminal commands

You'll use only a handful:

| Command      | Does                                        |
| ------------ | ------------------------------------------- |
| `cd folder`  | Go into a folder (`cd ..` goes back up one) |
| `mkdir name` | Make a new folder                           |
| `ls`         | List what's in the current folder           |
| `pwd`        | Show which folder you're in                 |

Make a folder for the project and go into it:

```bash
mkdir student-api
cd student-api
```

## package.json

`npm init` creates **`package.json`**, the file that describes your project: its name, version,
the libraries it needs and the commands it has. `-y` accepts all the default answers:

```bash
npm init -y
```

Node can load code in two styles: the older `require(...)` and the modern `import ... from ...`
(**ES modules**). This course uses `import`, the style used in browsers too. Tell Node so:

```bash
npm pkg set type=module
```

That sets `"type": "module"` in `package.json`.

## Installing Express

```bash
npm install express
```

```text
added 65 packages, and audited 66 packages in 873ms
```

Three things changed in your folder:

- **`node_modules/`** holds Express and the 60-odd small libraries it uses. Never edit it.
- **`package-lock.json`** records the exact version of every one of them, so everyone who installs
  your project gets the same code.
- **`package.json`** gained a `dependencies` section with Express.

Anyone with your project can run `npm install` to get the whole `node_modules` folder back from
`package.json`. So `node_modules` is never shared or put on GitHub.

## .gitignore

Make a file called `.gitignore` in the project folder, so Git skips `node_modules` later:

**.gitignore**

```text
node_modules/
```

Then open the folder in VS Code with **File > Open Folder**.

## Your turn

- [ ] Make the `student-api` folder and go into it.
- [ ] Run `npm init -y` and `npm pkg set type=module`.
- [ ] Run `npm install express`.
- [ ] Make `.gitignore` with `node_modules/` in it.
- [ ] Open `package.json` in VS Code and check it.

**Expected output:** your `package.json` looks like this (the version numbers may be newer):

```json
{
  "name": "student-api",
  "version": "1.0.0",
  "description": "",
  "main": "index.js",
  "scripts": {
    "test": "echo \"Error: no test specified\" && exit 1"
  },
  "keywords": [],
  "type": "module",
  "dependencies": {
    "express": "^5.3.0"
  }
}
```

The `^` in `^5.3.0` means "5.3.0 or any newer 5.x version".

## Stuck?

- **`npm ERR! code ENOENT ... package.json`**: you ran `npm install` outside the project folder. Use
  `pwd` to check, and `cd student-api`.
- **`"type": "commonjs"` in package.json**: you skipped `npm pkg set type=module`. Run it now.
- **`EACCES: permission denied`** (macOS or Linux): don't use `sudo` with npm. Make sure the project
  folder is inside your home folder.
