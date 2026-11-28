# codefrnd

Bun monorepo: `frontend` (Next.js 16), `backend` (Express 5 API, Prisma → Supabase Postgres),
`lab` (code-execution workers), `shared` (types, zod schemas, language registry).
Frontend conventions: `frontend/CLAUDE.md`. Plans for upcoming work: `docs/plans/`. Writing
courses and exercises: `docs/content-guide.md`.

## Code style

- Write readable code like a careful human engineer. Extract a function only when it is reused or
  genuinely complex; don't split every small block into its own helper.
- No comments on variables or obvious functions. Good names instead. Only where a flow is
  genuinely non-obvious, add a plain 1–2 line comment.
- Modules follow real boundaries (`backend/src/modules/<domain>`), not one file per function.

## Architecture

- Browser → Express directly with a Supabase Bearer token. Public pages are static; the product
  lives under `/app` and requires sign-in.
- Backend is a modular monolith: `modules/<domain>/{*.routes.ts,*.service.ts}`. Modules don't
  query each other's tables. The one shared read: `modules/practice` (problems) and
  `modules/learn` (courses, lessons) read content that `modules/content` publishes; content owns
  every write (and drops practice's cache key). The other way round, a problem's analytics come
  from `modules/practice` (its submissions and progress), served to staff under `/api/content`.
- Roles `USER | MOD | ADMIN` on `Profile`; permissions are defined once in
  `shared/src/permissions.ts` and enforced with `requirePermission()`. Admin/mod writes go to
  `AuditLog`.
- Content (problems, courses, lessons) is written through one API, `/api/content`
  (`modules/content`), by staff sessions and by API keys (`modules/integrations`, `cfk_…`, stored
  as a sha256 hash). `authenticateActor` resolves either into `req.actor`; keys are refused on
  every other route. State-dependent rules live in `content.policy.ts`. Every content write goes
  through its type's one save path, which records a `ContentRevision` (the undo) and an `AuditLog`
  row in the same transaction (`content.history.ts`). New content is always a DRAFT; a problem
  publishes once `validation = PASSED`, a lesson once its exercise is published. A lesson's
  exercise is a problem of kind EXERCISE: solving it completes the lesson. A course can also be
  imported whole from a spreadsheet (`shared/src/course-csv.ts` reads it in the browser for review;
  `POST /content/courses/import` saves the course and its lessons in one transaction through the
  same writes). Lessons are reordered
  all at once (`PUT /content/courses/:id/lessons/order`), one revision per lesson that moved.
  `bun run seed:content <admin>` (backend) adds sample problems and a course.
- Plans and cohorts (`modules/billing`, rules in `shared/src/plans.ts` and `shared/src/cohorts.ts`):
  tiers are a ladder, FREE < ZS (Zero to Syntax) < SS (Syntax to Server); the paid tiers are the
  two live cohort tracks. Courses, puzzles and drills carry `access` (a course also `freeLessons`,
  its open preview; an exercise follows its lesson), checked by learn and practice through
  `getEntitlement` (402 `PLAN_REQUIRED`). Each tier's `Plan` row (admin-edited) sets its perks, lab
  `RuntimeProfile` and `accessDaysAfterEnd`; an admin override on the profile wins. The only paid
  thing is a cohort (one ACTIVE per track, a partial unique index): learners apply, staff review
  (`canMoveTo`), the learner pays the cohort's fee through Razorpay, and the application becomes
  ENROLLED. Access is worked out on every read, never stored as dates: a tier lasts until its
  enrolled cohorts' `endsAt + accessDaysAfterEnd` (open-ended without an end date) or an admin
  grant (`MembershipTime`), whichever is later (`membership.ts`, unit tested); the cached result is
  dropped when any of those change. Cohorts live inside billing because enrolment and payment are
  one transaction. A payment is granted exactly once, whichever reports it first: Checkout's
  `/billing/verify`, the webhook (raw body, mounted before the JSON parser) or the reconcile job
  (BullMQ, every 10 min). Learners refund themselves until the cohort starts; the enrolment is
  cancelled when `refund.processed` arrives. Status emails go through a BullMQ `email` queue to
  Resend (`lib/email.ts`, templates in `cohort-emails.ts`); without `RESEND_API_KEY` they're
  logged and skipped.
- Forms (`modules/forms`, schemas in `shared/src/forms.ts`): admins build forms (questions as JSON
  on `Form.fields`) and share `/forms/<slug>`; anyone can answer, signed in or not (rate limited, a
  honeypot field drops bots). One `answersSchema(fields)` checks answers in the browser and the API.
  A submission stores each answer with the question's label, so later edits never garble it.
- Redis: BullMQ queues (lab runs, billing reconcile), cache-aside for read-heavy data (`backend/src/lib/cache.ts`,
  Postgres stays the source of truth), rate limiting.
- Ungraded runs of Python, JS/TS and SQL happen in the browser instead (`frontend/lib/runners/`,
  plan in `docs/plans/browser-execution.md`), falling back to the lab for what only it has (Bun
  APIs, npm packages, some Python modules); they report to `POST /api/activity/runs` for the
  streak. Graded results only ever come from the lab. Web projects (`"web"`, a project language but
  not a lab language; templates in `shared/src/web.ts`) never reach the lab: they preview in a
  sandboxed iframe (`frontend/lib/web-preview.ts`).
- Lab: one way to run code on the server. The API enqueues runs; the `lab` container (worker + isolate +
  toolchains, `lab/Dockerfile`) compiles and runs each in an isolate box (`lab/src/sandbox.ts`,
  commands per language in `lab/src/languages.ts`) and publishes events over Redis; the API streams
  them to the browser via SSE. Runs are interactive (live output, stdin from the IDE terminal).
  New features (lessons, drills, contests) reuse this pipeline rather than adding another.
  Grading is part of it: a run with `RunJob.grading` (tests built by the API from the database)
  compiles once, runs the program per test, compares output (`lab/src/judge.ts`) and emits a
  `test` event each; hidden tests' input and output never reach events. `RunJob.purpose` decides
  what the results consumer does with a finished run (a lab run, a problem's validation in
  `modules/content/content.validation.ts`, or a learner's submission in `modules/practice`).
  Learners' graded runs are charged and rate limited like any run.
  The API's results consumer is where a run becomes "finished": it saves the run, then emits the
  event. Streaks (`modules/activity`) are counted there from `ActivityDay`, in the user's time zone.
  Every kind of practice is listed in `ACTIVITY_KINDS` (`shared/src/activity.ts`, weakest first);
  a new one (puzzles, drills, lessons) adds its count to `ActivityDay` and to `getActivity`, and
  the streak and heatmap pick it up.
  The leaderboard is the same ledger: every first solve or lesson adds its points
  (`shared/src/leaderboard.ts`) to `ActivityDay.points`, and the boards are sums over a period,
  rebuilt from Postgres into Redis at most once a minute (`modules/activity/leaderboard.service.ts`).
