---
slug: what-a-backend-is
title: What a backend is
section: Getting set up
minutes: 15
---

When you open an app like a food delivery app, the screen you see is the **frontend**. The menus,
prices and your past orders aren't stored on your phone. They come from a **backend**: a program
running on a server somewhere, which keeps the data and answers questions about it. In this course
you'll build backends.

## Client and server

Two programs talk to each other:

- The **client** asks for something. It's usually a browser or a phone app.
- The **server** answers. That's the program you'll write.

The client sends a **request** ("give me student 21"), and the server sends back a **response**
("here's student 21: Asha, CSE, second year"). Every click that loads data is one request and one
response. A server can answer thousands of clients, one request at a time.

## What a request looks like

A request has a few parts:

| Part        | Example                               | What it means                                    |
| ----------- | ------------------------------------- | ------------------------------------------------ |
| **Method**  | `GET`                                 | What you want to do: get, create, change, delete |
| **URL**     | `https://api.example.com/students/21` | Which server, and which thing on it              |
| **Headers** | `Accept: application/json`            | Extra details about the request                  |
| **Body**    | `{"name": "Asha"}`                    | Data you send, when creating or changing         |

The four methods you'll use most:

- `GET` reads something. Opening a page in a browser is a `GET`.
- `POST` creates something new, like submitting a form.
- `PUT` changes something that exists.
- `DELETE` removes something.

The part of the URL after the server name, like `/students/21`, is called the **path**. On your
server, each path you support is a **route**.

## What a response looks like

A response has a **status code**, headers and a body. The status code is a three-digit number that
says how it went:

| Code  | Means                                   |
| ----- | --------------------------------------- |
| `200` | OK, here's what you asked for           |
| `201` | Created, the new thing was saved        |
| `400` | Bad request: the data you sent is wrong |
| `401` | You need to log in first                |
| `404` | Not found: there's nothing at that path |
| `500` | Server error: the server's code crashed |

The rule of thumb: 2xx means it worked, 4xx means the client did something wrong, 5xx means the
server did.

## JSON

Backends usually answer in **JSON**, a text format for data. If you know Python, you can already
read it: it looks just like dictionaries and lists.

```json
{
  "id": 21,
  "name": "Asha",
  "branch": "CSE",
  "subjects": ["Maths", "Physics"],
  "hostel": true
}
```

The differences from Python are small: keys always use double quotes, `true`/`false` are lowercase,
and "nothing" is `null` instead of `None`. A backend that answers requests with JSON is often called
an **API** (application programming interface): a way for other programs to use your data.

## Your turn

You don't need to install anything yet. Let's look at a real API with your browser.

- [ ] Open this link in your browser: https://jsonplaceholder.typicode.com/users/1
- [ ] Find the `name`, the `email` and the `city` (it's inside `address`).
- [ ] Change the `1` at the end of the link to `2`, then to `999`. What changes?
- [ ] Write down, in one line each, the method, the path and the status code of the request you
      just made with `999`.

**Expected output** (the start of what your browser shows for user 1):

```text
{
  "id": 1,
  "name": "Leanne Graham",
  "username": "Bret",
  "email": "Sincere@april.biz",
  "address": {
    "street": "Kulas Light",
    "suite": "Apt. 556",
    "city": "Gwenborough",
```

With `999` you get an empty `{}`. That request was `GET`, the path was `/users/999`, and the status
code was `404`. Some browsers show a "Pretty print" option to make JSON easier to read.

## Stuck?

- **The page shows everything on one line.** That's still JSON, just without spaces. Look for a
  "Pretty print" checkbox at the top, or install a JSON viewer extension for your browser.
- **How do I see the status code?** Press F12 to open the developer tools, open the **Network**
  tab, and reload the page. Click the request to see its status code and headers.
