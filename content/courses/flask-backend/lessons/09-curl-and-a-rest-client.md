---
slug: curl-and-a-rest-client
title: curl and a REST client
section: Talking to your API
minutes: 15
---

A browser can only send `GET` requests from its address bar. To create, change or delete data,
you need a tool that can send any request. You'll use two: **curl** in the terminal, and a **REST
client** with buttons and forms inside VS Code.

## curl's useful options

Start the server from lesson 8, then try these in a second terminal:

| Option             | Does                                                               |
| ------------------ | ------------------------------------------------------------------ |
| `-i`               | Show the status line and headers, not just the body                |
| `-X POST`          | Use another method (`POST`, `PUT`, `DELETE`); `GET` is the default |
| `-H "Name: value"` | Add a header                                                       |
| `-d @file.json`    | Send the contents of a file as the body                            |

Send a `POST` to a route that only knows `GET`:

```bash
curl -i -X POST http://127.0.0.1:5000/students
```

```text
HTTP/1.1 405 METHOD NOT ALLOWED
Server: Werkzeug/3.1.9 Python/3.14.8
Date: Mon, 30 Nov 2026 12:09:43 GMT
Content-Type: text/html; charset=utf-8
Allow: OPTIONS, HEAD, GET
Content-Length: 153
Connection: close
```

`405 Method Not Allowed` means "this path exists, but not with that method". The `Allow` header
lists the methods it does accept. Flask added `HEAD` and `OPTIONS` itself; they come free with
every `GET` route.

## Sending JSON from a file

To send data, put it in a file and pass it with `-d @`. A file avoids a lot of trouble with quotes,
which every terminal handles differently, especially on Windows.

**new-student.json**

```json
{ "name": "Meera", "city": "Mumbai", "year": 1 }
```

```bash
curl -X POST http://127.0.0.1:5000/students -H "Content-Type: application/json" -d @new-student.json
```

`Content-Type: application/json` tells the server "the body is JSON". Without it, Flask won't read
the body as JSON. You'll use this exact command shape in the next lesson, once the route accepts
`POST`.

## A REST client in VS Code

Typing long commands gets tiring. A REST client is an app with a form for the method, URL,
headers and body, and a panel that shows the response with its status code. **Thunder Client** is
one that runs inside VS Code:

1. Open the Extensions panel, search for **Thunder Client**, and install it.
2. Click its icon (a lightning bolt) on the left, then **New Request**.
3. Pick the method, type the URL `http://127.0.0.1:5000/students/21`, and click **Send**.
4. For a body, open the **Body** tab, choose **JSON**, and type or paste it. Thunder Client sets
   `Content-Type: application/json` for you.

**Postman** is a popular standalone app that works the same way, if you prefer it. Use whichever
you like; this course shows curl commands because they fit on one line.

## Your turn

- [ ] Start the lesson 8 server.
- [ ] With curl, send `POST` to `/students` and `DELETE` to `/health`, both with `-i`.
- [ ] Install Thunder Client and send `GET http://127.0.0.1:5000/students/21` from it.
- [ ] In Thunder Client, send `GET /students/99` and find the status code in the response panel.
- [ ] Make the file `new-student.json` shown above in your project folder.

**Expected output:** both curl requests answer `405`:

```text
HTTP/1.1 405 METHOD NOT ALLOWED
```

In Thunder Client, `/students/21` shows status 200 and Asha's JSON, and `/students/99` shows status
404 with the error message.

## Stuck?

- **`Warning: Couldn't read data from file "new-student.json"`**: curl looks for the file in the
  folder the terminal is in. Run `ls` to check, or `cd` into your project folder.
- **`curl: (7) Failed to connect`**: the server isn't running, or it's on another port.
- **PowerShell shows `Invoke-WebRequest` errors**: type `curl.exe`, not `curl`.
