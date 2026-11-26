# Browser execution: ungraded runs in the browser, Submit on the lab

> Status (2026-11-26): steps 1, 2 and 4 done. Python, JS/TS and SQL run in the browser; web projects (HTML/CSS/JS, React, React + TS) preview live. Step 3 (Run examples in the browser) not started.
>
> Web projects changed from the design below: instead of a self-hosted Sandpack bundler on a subdomain, `frontend/lib/web-preview.ts` builds the project into one document for an iframe sandboxed without `allow-same-origin` (an opaque origin, so no subdomain is needed), compiling JSX/TS with sucrase and loading npm packages from esm.sh. Decisions behind it: Web is for Projects only (HTML/CSS/JS and React, npm packages allowed); graded results only ever come from the server lab.

## Context

Every run today goes through the server lab:

- **Path:** `runCode()` in `frontend/lib/lab.ts` → `POST /api/lab/runs` → BullMQ → the `lab` container (IOI isolate, `lab/src/sandbox.ts`) → SSE back to the terminal.
- **No third party:** we don't use Piston or Judge0.
- **Load:** beginners press **Run** / **Run examples** dozens of times per problem, and Projects are free-form playgrounds. All of it costs lab CPU and queue time, although none of it needs to be trusted.

Agreed direction:

- **In the browser** (no server, instant after the first load):
  - Free-form runs: Projects, lesson scratchpads, Run on problems.
  - Run examples on problems.
  - Languages: Python (Pyodide), JS/TS, SQL (sql.js).
  - New **Web projects** (HTML/CSS/JS and React, with npm packages) using a self-hosted Sandpack bundler.
- **Stays on the lab:**
  - **Submit:** the only source of points, solved state, leaderboard and analytics.
  - All C, C++ and Java runs.
- **Fallback:** a browser run that can't happen falls back to the lab automatically.
- **Time limits:** not a scoring concern (a beginner platform, not LeetCode). They stay only as protection, in the browser and on the lab.
- **Scope:**
  - No UI courses; Web is for Projects only.
  - Graded results only ever come from the lab.
  - The lab, its queue and grading are unchanged.

## Design

### One runner interface, two implementations (frontend)

Every run already goes through `useLabRun()` (`components/ide/use-lab-run.ts`), which the IDE (`components/ide/ide.tsx`), lesson scratchpads (`components/courses/lesson-workspace.tsx`) and problem Run (`components/practice/problem-session.tsx`) all use. So the switch lives below it, in new `frontend/lib/runners/`:

- **`runners/types.ts`:** `Runner.start(request, handlers) → { result: Promise<RunResult>, sendInput(line), endInput(), stop() }`.
  - Handlers are the existing `RunHandlers` (`onStatus`, `onOutput`, `onTest`).
  - Results are the existing `RunResult` / `TestOutcome` from `shared/src/lab.ts`.
  - The terminal, TestPanel and `outcomeNotice()` don't change.
- **`runners/server.ts`:** today's `runCode` / `sendStdin` / `stopRun` from `lib/lab.ts`, wrapped in that interface.
- **`runners/browser.ts`:** runs code in a dedicated Web Worker per language.
  - It maps what happened to `RunResult.outcome`:
    - `ok`
    - `runtime_error` (uncaught exception: traceback to stderr, exit code 1)
    - `timeout` (a generous wall clock)
    - `stopped`
    - `output_limit` (same byte cap as `LAB_LIMITS`)
  - Stop and timeout terminate the worker, and the next run starts a fresh one. The browser keeps the runtime files cached, so restarting is quick.
- **`runners/pick.ts`, `chooseRunner(request, { interactive })`:** uses the browser runner when all of these hold:
  - the language is python, javascript, typescript or sql;
  - WebAssembly is available;
  - for interactive runs, `crossOriginIsolated` is true (needed for live `input()`, see below).

  Otherwise it uses the server runner. If the browser runtime fails to load, the run is retried on the server, and the rest of the session stays on the server. The terminal notes where the run happened ("Running in your browser" / "Running on the server").

- `useLabRun()` keeps its API. It calls `chooseRunner(...).start(...)` instead of `runCode(...)`.

### Live input in the browser

- **The problem:** `input()` (Python), `prompt()` and `fs.readFileSync(0)` (JS) are synchronous, but the terminal delivers keystrokes asynchronously.
- **The mechanism:** the worker blocks on a `SharedArrayBuffer` with `Atomics.wait`, and the main thread writes typed lines into it.
- **What that requires:** cross-origin isolation:
  - `next.config.ts` `headers()`: `Cross-Origin-Opener-Policy: same-origin` and `Cross-Origin-Embedder-Policy: credentialless`, site-wide. Site-wide is needed because client-side navigation keeps the first document's isolation state.
  - Chrome and Firefox get isolation. Safari ignores `credentialless`, stays un-isolated, and interactive runs fall back to the server automatically.
- **Runs with known input need none of this:** Run examples, and programs that never read input, work without isolation. All their stdin is handed over at the start.
- **End of input:** add **Ctrl+D** to the terminal (`components/ide/terminal.tsx` already handles `\x03`). Without it, `readFileSync(0)` can't finish in an interactive run. Wire it to `endInput()` for the browser runner, and add a matching `POST /lab/runs/:id/stdin { eof: true }` for the server, since today a server run waiting on EOF just hangs.

### Language runtimes (Web Workers, self-hosted under `frontend/public/runtimes/`, versions pinned)

- **Python, Pyodide:**
  - Its current releases are on Python 3.13, like the lab's 3.13.5.
  - The project's files are written into Pyodide's virtual file system, so `import utils` works.
  - The entry file runs as `__main__`. User modules are cleared from `sys.modules` between runs.
  - stdout and stderr stream to the terminal; stdin uses the channel above.
  - Only the standard library, the same as the lab.
- **JS/TS:**
  - **sucrase** (small) strips TypeScript and turns ESM into CommonJS. A tiny `require` resolves the project's own files.
  - Shims:
    - `console.*` writes to stdout/stderr;
    - `require("fs").readFileSync(0 | "/dev/stdin")` reads the input (the seed problems use this);
    - `prompt()`;
    - `process.stdin` / `readline` cover line-by-line reading.
  - Bun-only APIs are unsupported; the server fallback covers anyone who needs them.
- **SQL, sql.js** (SQLite compiled to WebAssembly):
  - **Interactive runs:** print result sets as a box table, like `sqlite3 -box` does on the lab.
  - **Graded examples:** output rows as JSON, exactly as the lab's `test` toolchain does: setup SQL, then the test's input, then the query (`lab/src/languages.ts`).

### Run examples in the browser

- **One comparison rule:** move `outputsMatch` from `lab/src/judge.ts` to `shared/src/judge.ts`, next to `parseSqlRows` (already in `shared/src/practice.ts`). The lab imports it from `shared`, so the browser and the lab can't disagree.
- **`ProblemView` gains `setupSql`** (`shared/src/practice.ts`, `practice.service.ts` `loadView`). It's the schema and the visible data, not a secret. Sample inputs and expected outputs are already public in `samples`.
- **`gradeInBrowser()`** in `lib/practice.ts`, next to `gradeCode()`:
  - It runs each sample through the browser runner with its input.
  - It compares the output with `outputsMatch` under `problem.compare`.
  - It emits the same `onTest` outcomes and returns the same `GradingResult` shape, so `useProblemSession`'s `startGrading("samples")` and the TestPanel are unchanged.
- **Which path is used:** `startGrading("samples")` uses the browser when `chooseRunner` allows it (isolation isn't needed here), and otherwise the existing server path. **Submit (`mode: "all"`) always uses the server.**
- **Server time limit as protection only:** raise `DEFAULT_TEST_TIME_LIMIT_MS` in `shared/src/practice.ts` from 2000 to 5000 ms. Then slow but correct beginner Python isn't marked "Time limit exceeded".

### Streaks for browser runs

- **New endpoint:** `POST /api/activity/runs` in `modules/activity`, `requireProfile`, rate-limited at about 30/min. It calls the existing `recordRun()` (`activity.service.ts`), the same thing the lab's results consumer does for server runs.
- **Called:** after a browser run that actually executed, matching `countsTowardStreak()`.
- **Trust:** the endpoint can be faked, but that only affects your own streak, which we agreed is acceptable.
- **Quotas:** browser runs aren't charged against lab quotas.

### Web projects (Sandpack)

- **Data:**
  - `Workspace.language` accepts `"web"` through a new `PROJECT_LANGUAGES = [...LANGUAGE_IDS, "web"]` in `shared/src/languages.ts`. `LANGUAGE_IDS`, the lab toolchains and the content schemas stay unchanged.
  - The project schemas (`shared/src/schemas/workspace.ts`) and the projects service accept it.
  - Web projects never reach the lab: `lab.service` refuses `"web"`.
- **Templates:** HTML/CSS/JS (`index.html`, `styles.css`, `script.js`), React JS, React TS. The new-project dialog (`components/projects/new-project-dialog.tsx`) gets a "Web" choice with a template picker. Each template seeds its files and a `package.json`.
- **IDE layout:**
  - The same file tree and Monaco editor (`components/ide/ide.tsx`).
  - The terminal pane becomes **Preview** (an iframe) plus a **Console** panel (the preview's `console.*`).
  - It uses `@codesandbox/sandpack-client`, so we keep Monaco instead of Sandpack's own editor. Edits update the preview live.
  - Adding a package to `package.json` installs it, fetched from a public npm CDN as agreed.
- **Security (non-negotiable):**
  - The preview must run on **its own origin**, so learners' code can't read the app's Supabase session in localStorage.
  - We self-host the Sandpack bundler (static files) on a separate subdomain, for example `preview.<domain>`.
  - Under the site-wide COEP, the bundler is served with `Cross-Origin-Resource-Policy: cross-origin` and `Cross-Origin-Embedder-Policy: credentialless`.
- **Streak:** a Web project counts like a run: the activity ping fires on the first preview build of a session.

## Build order

1. **Foundation and Python** (the biggest win):
   - COOP/COEP headers, then a check that Monaco, Supabase sign-in (email code and GitHub), avatars and the landing page still work under them.
   - The runner interface, the server runner, `chooseRunner` with fallback, and `useLabRun` switched over.
   - The Pyodide worker with live input, plus Ctrl+D for both runners.
   - The streak endpoint.
2. **JS/TS and SQL:** the sucrase worker with stdin shims, and the sql.js worker (box output and JSON rows).
3. **Run examples in the browser:**
   - `outputsMatch` moved to `shared`.
   - `ProblemView.setupSql`.
   - `gradeInBrowser`.
   - The server time limit raised.
4. **Web projects:**
   - The self-hosted Sandpack bundler on its own subdomain.
   - The `"web"` project language and templates.
   - Preview + Console in the IDE, and npm packages.

Each step ships on its own. Whatever isn't moved yet keeps running on the lab.

## Critical files

- **New:**
  - `frontend/lib/runners/{types,server,browser,pick}.ts`
  - `frontend/lib/runners/workers/{python,javascript,sql}.worker.ts`
  - `frontend/public/runtimes/` (pinned Pyodide and sql.js files)
  - `shared/src/judge.ts`
- **Changed:**
  - `components/ide/use-lab-run.ts`
  - `components/ide/terminal.tsx` (Ctrl+D)
  - `components/ide/ide.tsx` (Web preview layout)
  - `lib/practice.ts`
  - `components/practice/problem-session.tsx`
  - `next.config.ts`
  - `shared/src/practice.ts`
  - `shared/src/languages.ts`
  - `backend/src/modules/practice/practice.service.ts`
  - `backend/src/modules/activity/*`
  - `backend/src/modules/lab/lab.service.ts` (EOF on stdin, refuse "web")
  - `lab/src/judge.ts` (re-exports from shared)
  - the projects schemas, service and new-project dialog
- **Reused:**
  - `RunResult`, `RunEvent`, `TestOutcome` and `GradingResult` (`shared/src/lab.ts`)
  - `outcomeNotice()` (`components/ide/terminal.tsx`)
  - `recordRun()` and `countsTowardStreak()` (`backend/src/modules/activity/activity.service.ts`)
  - `parseSqlRows()` (`shared/src/practice.ts`)
  - `LAB_LIMITS` for the output cap

## Verification

- **Runner parity:** scratchpad scripts send the same programs to both runners and compare the result:
  - hello world, a runtime error, an infinite loop (timeout), Stop, large output (output_limit);
  - interactive `input()` in Python, and `prompt()` / `readFileSync(0)` with Ctrl+D in JS;
  - multi-file imports in both.
- **Run examples parity:** for every seeded problem (Python, JS, SQL), browser grading of the samples equals the lab's `mode: "samples"` result, both for the reference solution and for a wrong one.
- **Fallback:**
  - With isolation off (or in Safari), interactive runs go to the server, and Run examples still run in the browser.
  - With the runtime URL blocked, runs fall back to the server and say so.
- **Trust:** Submit still goes to the lab only. Points, solved state and the leaderboard are unchanged (the existing `practice.ts`, `points.ts` and `leaderboard.ts` checks pass).
- **Streak:** a browser run bumps today's `ActivityDay.runs` once per run, and the rate limit holds.
- **Headers:** sign-in (email and GitHub), the landing page, avatars and Monaco all work, and `crossOriginIsolated === true` in Chrome and Firefox.
- **Web projects:**
  - The preview updates on edit, and an npm package installs.
  - `console.log` shows in Console.
  - The preview origin can't read the app's localStorage.
- **Everywhere:** typecheck, lint, prettier and `bun run build`, plus a manual pass with a throttled network (the first Pyodide load) and on a phone.
