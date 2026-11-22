# codefrnd

A browser-based coding platform: projects in 8 languages with a real IDE, a code-execution
"lab", and (next) problems, roadmaps, streaks and XP. Bun monorepo:

| Package    | Path        | What                                                                             |
| ---------- | ----------- | -------------------------------------------------------------------------------- |
| `frontend` | `frontend/` | Next.js 16 + shadcn. Marketing site at `/`, the product at `/app`, port **3000** |
| `backend`  | `backend/`  | Express 5 API (modular monolith) + Prisma 7, port **4000**                       |
| `lab`      | `lab/`      | Code-execution workers (BullMQ consumers driving a local Piston)                 |
| `shared`   | `shared/`   | Types, zod schemas, permissions, language registry, lab contract                 |

Architecture and code style: `CLAUDE.md`. Frontend conventions: `frontend/CLAUDE.md`.

## How it fits together

```
Browser ──► Next.js (static marketing + /app shell)
   └──────► Express API ──► Supabase Postgres (Prisma), Supabase Auth (JWT verify)
                │  ▲  live output + status (Redis log + pub/sub → SSE); stdin/stop back
                ▼  │
              Redis: lab-runs-<pool> / lab-results queues, cache, rate limits
                │
                ▼
          lab workers (N VMs) ──► Piston on the same VM (sandboxed, no network)
```

- **Runs are interactive:** `POST /api/lab/runs` enqueues a job. A lab worker runs it over Piston's
  WebSocket API and appends every event (status, output chunks, result) to a numbered Redis log
  while publishing it live. `GET /api/lab/runs/:id/events` (SSE) replays the log and then follows it,
  so late or reconnecting clients (`?after=<seq>`) miss nothing. The IDE terminal sends typed lines
  to `POST /runs/:id/stdin` and Ctrl+C/Stop to `POST /runs/:id/stop`; the API relays both to the
  worker over Redis. Workers send finished runs back on `lab-results`; the API stores them
  (`LabRun`). Workers never get database credentials.
- **Limits:** every run gets a _runtime profile_ (admin → Runtime profiles): CPU time (stops busy
  loops), session time (wall clock, including waiting for input), compile time, memory, runs per
  minute, runs at once, daily CPU time, worker pool and queue priority. A user's
  limits are their assigned profile, or the default (`free`) one. If the project has a profile too
  (the hook for labs), the most generous value of the two wins for each field. The API enforces the
  quotas (Redis) and sends the time and memory caps to Piston with each run. The Piston env in
  `docker-compose.yml` is the hard ceiling and must be ≥ every profile (`LAB_LIMIT_CEILING` in
  `shared/src/lab.ts`). The container's `mem_limit`/`cpus`/`pids_limit` protect the VM itself.
- **Pools:** profiles pick a pool (`standard` or `heavy`), and each pool is its own queue. A worker
  serves the pools in `LAB_POOLS`, so heavy runs only reach machines sized for them.
- **Scaling:** add lab worker VMs (each with its own Piston) and API instances; all coordinate
  through Redis. `/api/health` reports DB, Redis and whether any lab worker is online.
- **Roles:** `USER | MOD | ADMIN` with permissions in `shared/src/permissions.ts`; admin panel at
  `/app/admin`, every admin change is written to the audit log.

## Requirements

- Bun **1.4+**
- Docker + Docker Compose (Redis + Piston)
- A Supabase project (database connection strings + URL + publishable key)

## Setup

```bash
bun install                                  # also runs `prisma generate`
cp backend/.env.example backend/.env         # add Supabase DATABASE_URL, DIRECT_URL, URL + key
cp frontend/.env.example frontend/.env.local # add Supabase URL + publishable key
cp lab/.env.example lab/.env

docker compose up -d                         # Redis (127.0.0.1:6380) + Piston (127.0.0.1:2000)
bun run db:migrate                           # apply Prisma migrations
bun run piston:install                       # language runtimes (one-time, several minutes)
bun run dev                                  # web + api + lab worker
bun run admin:set-role <username> ADMIN      # after you sign in once: make yourself admin
```

Open http://localhost:3000 and sign in; the app is at http://localhost:3000/app.

### Piston runtimes

`bun run piston:install` installs the latest Piston package for each language in
`shared/src/languages.ts` (python, node, typescript, gcc for C/C++, java, go, rust) into the
`piston-packages` volume. It retries failed downloads, and Piston itself restarts if a download
crashes it. Re-run with only the missing ones: `bun run piston:install java go`.

Piston is built from `lab/piston/` (the upstream 3.1.1 image pinned by digest plus
`interactive.patch`). The patch fixes its interactive mode: stop requests reach the program, a
dropped connection kills it, the output cap applies, the exit event carries the sandbox verdict and
usage, and Python/C stdout is line-buffered so output streams as it is printed. `docker compose up`
builds it; rebuild with `docker compose build piston` after changing the patch.

Piston runs `privileged` (its isolate sandbox needs cgroups) and, like Redis, is bound to
`127.0.0.1`: neither has auth, so never expose them publicly.

## Environment variables

**backend/.env**

| Var                        | Default                  | Notes                                                                    |
| -------------------------- | ------------------------ | ------------------------------------------------------------------------ |
| `NODE_ENV`                 | `development`            |                                                                          |
| `PORT`                     | `4000`                   |                                                                          |
| `LOG_LEVEL`                | `info`                   | pino level                                                               |
| `DATABASE_URL`             | —                        | required. Supabase transaction pooler (port 6543), used at runtime       |
| `DIRECT_URL`               | —                        | Supabase session pooler (port 5432), used by Prisma CLI for migrations   |
| `REDIS_URL`                | `redis://127.0.0.1:6380` | queues, cache, rate limits                                               |
| `CORS_ORIGINS`             | `http://localhost:3000`  | comma-separated                                                          |
| `TRUST_PROXY`              | `1`                      | proxy hops in front of Express                                           |
| `SUPABASE_URL`             | —                        | required. Same project URL as the frontend; used to verify access tokens |
| `SUPABASE_PUBLISHABLE_KEY` | —                        | required. Same publishable key as the frontend                           |

**lab/.env**

| Var               | Default                  | Notes                                                   |
| ----------------- | ------------------------ | ------------------------------------------------------- |
| `REDIS_URL`       | `redis://127.0.0.1:6380` | same Redis as the API                                   |
| `PISTON_URL`      | `http://127.0.0.1:2000`  | the Piston on this machine                              |
| `LAB_CONCURRENCY` | `8`                      | parallel runs per pool (≤ Piston `MAX_CONCURRENT_JOBS`) |
| `LAB_POOLS`       | `standard`               | queues to serve, e.g. `heavy,standard` on a big machine |

**frontend/.env.local**

| Var                                    | Default                 | Notes                                                               |
| -------------------------------------- | ----------------------- | ------------------------------------------------------------------- |
| `NEXT_PUBLIC_SITE_URL`                 | `https://codefrnd.dev`  | canonical origin for SEO (canonical URLs, sitemap, social previews) |
| `NEXT_PUBLIC_API_URL`                  | `http://localhost:4000` | Express API origin                                                  |
| `NEXT_PUBLIC_SUPABASE_URL`             | —                       | Supabase project URL                                                |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | —                       | Supabase publishable (anon) key                                     |

## Scripts (from the repo root)

| Command                                                | What                                   |
| ------------------------------------------------------ | -------------------------------------- |
| `bun run dev`                                          | web + api + lab worker with hot reload |
| `bun run dev:web` / `dev:server` / `dev:lab`           | one part only                          |
| `bun run build`                                        | production builds                      |
| `bun run typecheck` / `bun run lint`                   | all packages                           |
| `bun run format` / `bun run format:check`              | Prettier                               |
| `bun run db:migrate` / `bun run db:studio`             | Prisma                                 |
| `bun run piston:install [pkg…]`                        | install Piston runtimes                |
| `bun run admin:set-role <username> <USER\|MOD\|ADMIN>` | change a role from the command line    |

## Supabase Auth setup (dashboard, one-time)

Sign-in is **email code / magic link** and **GitHub**, in a modal; new users then pick a username.

1. **Authentication → URL Configuration**: Site URL `http://localhost:3000`; Redirect URLs
   `http://localhost:3000/**` (add the production domain later). If a redirect URL isn't
   allow-listed, Supabase falls back to the Site URL; `proxy.ts` catches that (`/?code=…`) and
   still returns the user to where they started.
2. **Authentication → Providers → Email**: enabled. Email OTP length = 6 (or change `OTP_LENGTH`
   in `frontend/components/auth/auth-dialog.tsx`).
3. **Authentication → Emails → Magic Link** template: add the code so users can type it, e.g.
   `<p>Your code: <strong>{{ .Token }}</strong></p>` above the existing
   `{{ .ConfirmationURL }}` link.
4. **Authentication → Providers → GitHub**: enable with a GitHub OAuth app whose callback URL is
   `https://<project-ref>.supabase.co/auth/v1/callback`.
5. Supabase's built-in email sender is heavily rate-limited; add custom SMTP before launch.

## Going live on codefrnd.dev

- Frontend env: `NEXT_PUBLIC_SITE_URL=https://codefrnd.dev` (also the default), `NEXT_PUBLIC_API_URL`
  = the deployed API origin.
- Backend env: add `https://codefrnd.dev` to `CORS_ORIGINS`.
- Supabase → Authentication → URL Configuration: Site URL `https://codefrnd.dev`, Redirect URLs
  `https://codefrnd.dev/**` (keep the localhost entry for development).
- Register the site in Google Search Console and Bing Webmaster Tools and submit
  `https://codefrnd.dev/sitemap.xml`.
- SEO is built in: static HTML for every public page, per-page canonical + Open Graph/Twitter tags,
  generated social image (`/opengraph-image`), favicon/app icons, `robots.txt`, `sitemap.xml`,
  web manifest and schema.org JSON-LD (Organization, WebSite, WebApplication, FAQPage).

## How to make a feature login-only

Everything is public by default. Pick per page / section / action:

**Frontend** (client components)

```tsx
// A "Sign in" button anywhere. After GitHub / magic-link sign-in the user comes back to the
// page they clicked it on (path + query + hash), unless you pass returnTo.
<SignInButton />
<SignInButton variant="outline" returnTo="/app">Get started</SignInButton>

// Gate one action: runs now if signed in, otherwise after sign-in (incl. username) completes
const { guard } = useRequireAuth();
<Button onClick={guard(saveProject)}>Save</Button>

// Gate a section: children for signed-in users, a sign-in card for everyone else
<RequireAuth><ProjectsList /></RequireAuth>

// Read auth state / open the modal yourself
const { status, profile, user, openSignIn, signOut } = useAuth();
// status: "loading" | "anonymous" | "needs-profile" | "authenticated"

// Call the API as the current user (Bearer token attached, refreshed on expiry)
const me = await apiFetch<MeResponse>("/me");
```

Server-side: `await getServerUser()` from `lib/auth/server.ts`
returns `{ id, email } | null` (verifies the session cookie locally, no API call).

**Backend**

```ts
router.get("/", requireAuth, handler); // 401 unless signed in (req.auth)
router.post("/", requireProfile, handler); // + has a username (req.profile), else 403 PROFILE_REQUIRED
// optionalAuth runs on every /api route, so req.auth is set whenever a valid Bearer token is sent.
```
