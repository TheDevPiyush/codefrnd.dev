# Backend with Express: outline

For: learners who know JavaScript basics and want to build web APIs. 24 lessons in 6 sections, 15
to 25 minutes each. Intermediate, ZS track, first 4 lessons free (the setup module).

This is a **reading course**, like Backend with Flask: the learner follows along on their own
computer. Lessons have no graded exercise; each one ends with **Your turn** (steps as a checklist)
and the **Expected output**, then **Stuck?**. The running example is the same college API: students,
a notes API, then a student results API as the final project.

Versions used while writing: Node.js 26, npm 12, Express 5.3, supertest 7. The code uses ES modules
(`import`), `node --watch`, `--env-file` and the built-in `node:sqlite`, so it needs Node 24 or newer.

## 1. Getting set up (free preview)

| #   | Lesson                         | Teaches                                                                                      |
| --- | ------------------------------ | -------------------------------------------------------------------------------------------- |
| 1   | What a backend is              | Client and server, requests and responses, URLs, methods, status codes, JSON                 |
| 2   | Installing Node.js and VS Code | Node.js LTS on Windows, macOS and Linux, `node -v`, `npm -v`, VS Code                        |
| 3   | npm and your project           | Terminal basics, `npm init`, `package.json`, ES modules, `npm install express`, `.gitignore` |
| 4   | Your first Express server      | `index.js`, one route, `listen`, `node --watch`, opening it in the browser and curl          |

## 2. Routes and responses

| #   | Lesson                | Teaches                                                                  |
| --- | --------------------- | ------------------------------------------------------------------------ |
| 5   | Routes                | Several routes, 404s, Express's relaxed matching of slashes and capitals |
| 6   | Route parameters      | `:name`, `req.params`, turning text into numbers, 400 for bad input      |
| 7   | Query parameters      | `req.query`, everything is text, repeated keys, filtering a list         |
| 8   | JSON and status codes | `res.json`, `res.status`, `json spaces`, `curl -i`                       |

## 3. Talking to your API

| #   | Lesson                  | Teaches                                                                     |
| --- | ----------------------- | --------------------------------------------------------------------------- |
| 9   | curl and a REST client  | `curl -i -X -H -d @file`, Thunder Client, wrong methods give 404 in Express |
| 10  | POST and request bodies | `express.json()`, `req.body`, 201 Created                                   |
| 11  | Validation and errors   | Checking input, 400 errors, a 404 catch-all, error-handling middleware      |
| 12  | Project: a notes API    | Full CRUD in memory with a `Map`                                            |

## 4. Middleware and structure

| #   | Lesson                | Teaches                                                    |
| --- | --------------------- | ---------------------------------------------------------- |
| 13  | Middleware and next   | What middleware is, order, `next()`, a request logger      |
| 14  | Routers across files  | `express.Router`, modules, `app.js` and `server.js`        |
| 15  | Config and secrets    | `process.env`, `--env-file`, npm scripts, `.gitignore`     |
| 16  | Token auth middleware | The `Authorization` header, `timingSafeEqual`, 401 and 403 |

## 5. Storing data

| #   | Lesson                   | Teaches                                                       |
| --- | ------------------------ | ------------------------------------------------------------- |
| 17  | SQLite from Node         | Why a database, `node:sqlite`, `prepare`, `run`, `get`, `all` |
| 18  | Queries from Express     | A `db.js` module, `?` parameters, SQL injection               |
| 19  | Project: notes on SQLite | The notes API from lesson 12, saved in a database             |

## 6. Shipping it

| #   | Lesson                       | Teaches                                                                     |
| --- | ---------------------------- | --------------------------------------------------------------------------- |
| 20  | CORS and a web page          | `fetch` from a page, the CORS error, the `cors` package, preflights         |
| 21  | async/await and errors       | Async routes, Express 5 catching rejected promises, a JSON 500              |
| 22  | Testing with node:test       | `node --test`, supertest, a test database                                   |
| 23  | Deploying to a free host     | `npm start`, `PORT`, `engines`, Render, environment variables in production |
| 24  | Project: student results API | A spec, building it step by step, edge cases, what to learn next            |
