---
slug: token-auth-middleware
title: Token auth middleware
section: Middleware and structure
minutes: 20
---

Right now anyone who can reach your API can delete every note. Most APIs let anyone **read**, but
only allowed clients **change** things. The simplest way is a secret **token**: a long random string
that the client sends with every request that changes data. Checking it is a perfect job for
middleware.

## The Authorization header

By convention, the token goes in a header called `Authorization`, after the word `Bearer`:

```text
Authorization: Bearer change-me-123
```

"Bearer" means "whoever carries this token is allowed in". Treat it like a password.

## The middleware

**auth.js**

```js
import { createHash, timingSafeEqual } from "node:crypto";

function sameToken(a, b) {
  const hashA = createHash("sha256").update(a).digest();
  const hashB = createHash("sha256").update(b).digest();
  return timingSafeEqual(hashA, hashB);
}

export function requireTokenForChanges(req, res, next) {
  if (req.method === "GET" || req.method === "OPTIONS") {
    next();
    return;
  }
  const header = req.get("Authorization") ?? "";
  if (!header.startsWith("Bearer ")) {
    res.status(401).json({ error: "Send your token in the Authorization header" });
    return;
  }
  const expected = process.env.API_TOKEN;
  if (!expected || !sameToken(header.slice("Bearer ".length), expected)) {
    res.status(403).json({ error: "That token is not allowed" });
    return;
  }
  next();
}
```

Use it for every notes route by adding it to the router, right after the router is made:

**routes/notes.js** (the top of the file)

```js
import express from "express";
import { requireTokenForChanges } from "../auth.js";
import { HttpError } from "../errors.js";

const router = express.Router();
router.use(requireTokenForChanges);
```

## How it decides

- `GET` passes straight through: reading stays open. So does `OPTIONS`, which browsers send before
  some requests (lesson 20).
- **401 Unauthorized** means "you didn't say who you are": no token at all.
- **403 Forbidden** means "I know what you sent, and it's not allowed": a wrong token.
- If no `API_TOKEN` is configured, nothing is allowed. A forgotten setting should lock the door,
  not leave it open.

## Why not just ===?

A plain `===` stops comparing at the first different character. A patient attacker could time
thousands of requests and notice that tokens with the right first letter take a tiny bit longer,
then guess the token letter by letter. `timingSafeEqual` always takes the same time. It needs two
values of the same length, so `sameToken` compares the SHA-256 hashes of the two tokens, which are
always 32 bytes.

## What this protects, and what it doesn't

One shared token is fine for your own scripts or a small team's tools. It can't tell **which**
person is calling. Apps where each user logs in use per-user accounts, passwords stored as hashes,
and session tokens or JWTs. That's a bigger topic, and a natural next step after this course.

## Your turn

- [ ] Add `auth.js` and the `router.use` line, with `API_TOKEN=change-me-123` in `.env`. Restart
      with `npm run dev`.
- [ ] `POST` a note with no token, then with `Bearer wrong`, then with the right token. Use `-i` for
      the first two.
- [ ] Check that `GET /notes` still works with no token.
- [ ] Make a strong token (lesson 15), put it in `.env`, restart, and check the old `change-me-123`
      now gets 403.

**Expected output:**

```text
$ curl -i -X POST http://127.0.0.1:3000/notes -H "Content-Type: application/json" -d @note1.json
HTTP/1.1 401 Unauthorized
...
{
  "error": "Send your token in the Authorization header"
}

$ curl -i -X POST http://127.0.0.1:3000/notes -H "Content-Type: application/json" -H "Authorization: Bearer wrong" -d @note1.json
HTTP/1.1 403 Forbidden
...
{
  "error": "That token is not allowed"
}
```

With the right token you get `201` and the new note, as before. In Thunder Client, open the
**Auth** tab, choose **Bearer**, and paste the token.

## Stuck?

- **Always 403, even with the right token**: the server didn't read `.env`. Start it with
  `npm run dev`, and check the line is `API_TOKEN=...` with no spaces around `=`.
- **Always 401**: the header must be exactly `Authorization: Bearer <token>`, with one space after
  `Bearer`.
- **`GET` requests need a token too**: the method check at the top of the middleware is missing or
  misspelled. Methods are in capitals: `"GET"`.
