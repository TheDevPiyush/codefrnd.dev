@AGENTS.md

# Frontend conventions

- **Runtime / package manager: Bun.** Use `bun add`, `bunx --bun`, `bun run`. Never npm/pnpm/yarn.
- **Components: shadcn** (Base UI primitives, `base-luma` style, Phosphor icons). Add with
  `bunx --bun shadcn@latest add <name>`. Generated files live in `components/ui/` — don't hand-edit
  them beyond what's necessary; compose them in `components/`. Base UI uses the `render` prop
  (not Radix's `asChild`), e.g. `<DropdownMenuTrigger render={<Button />}>`.
- **No hardcoded colors.** Use semantic token classes only: `bg-background`, `text-foreground`,
  `bg-card`, `text-muted-foreground`, `bg-primary`, `border-border`, `text-destructive`,
  `text-success`, `text-warning`, `text-highlight` (brand accent for icons/lines/graphics; `primary` is for fills), etc. No `text-red-600`, hex, `oklch()` or `style={{ color }}` in
  components. New colors go into `app/globals.css` as a token in **both** `:root` and `.dark`, then
  get mapped in `@theme inline`.
- **Dark mode** is `next-themes` toggling the `.dark` class on `<html>` (`components/theme-provider.tsx`,
  default `light`; the toggle can switch to dark or `system`). Use `dark:` variants only when a token can't express it.
- **Fonts:** Hellix (`font-sans`, the default everywhere) and Geist Mono (`font-mono`) are defined
  once in `app/fonts.ts`. Never set `font-family` anywhere else.
- **Supabase:** `lib/supabase/client.ts` (Client Components), `lib/supabase/server.ts` (server,
  one client per request), `proxy.ts` refreshes the session cookie. Env vars are read via `lib/env.ts`.
- **Calling the API:** the browser calls Express directly via `apiFetch` (`lib/api.ts`), which
  attaches the Supabase access token. No Next.js route handlers / rewrites as an API proxy.
- **Auth:** public by default. Use `<SignInButton>`, `useAuth()`, `useRequireAuth().guard()`,
  `<RequireAuth>` (`components/auth/`). There is one sign-in modal (`AuthDialog`, mounted by
  `AuthProvider`) — never build another login page/form. Post-sign-in redirects must go through
  `safeReturnTo` (`lib/return-to.ts`).
- **Routes:** public pages live in the `app/(marketing)/` route group (header + footer layout);
  the product lives under `/app` (own shell, sign-in required via `proxy.ts`). Brand/contact constants: `lib/site.ts`.
- **Animation:** subtle only. Add `reveal` to fade elements up on scroll (pure CSS, see
  `globals.css`); use `motion-safe:` variants with tw-animate-css for on-load effects.
- shadcn components that import Phosphor icons must be client components (`"use client"`), or
  server rendering breaks; in Server Components import icons from `@phosphor-icons/react/ssr`.
- **SEO:** public pages stay statically rendered (no request-time APIs in `(marketing)`). Every
  page exports `metadata = pageMetadata({ title, description, path })` (`lib/seo/metadata.ts`) for
  its canonical URL + Open Graph/Twitter tags, and new public pages get added to `app/sitemap.ts`.
  One `<h1>` per page. Structured data goes through `<JsonLd>` (`lib/seo/json-ld.tsx`).
- **App data:** inside `/app`, server data goes through TanStack Query (`QueryProvider` in the app
  shell) on top of `apiFetch`. Gate admin UI with `<RequirePermission>` (anyone without access is
  sent to `/app`, so admin pages never announce themselves) / `can(role, …)`; the API
  enforces the same permissions.
- **IDE:** `components/ide/` (Monaco editor and xterm terminal themed from our tokens via
  `lib/theme-color.ts`, file tree). Runs go through `useLabRun()` → `startRun()`
  (`lib/runners/pick.ts`), which runs in the browser (`lib/runners/browser.ts`, a Web Worker per
  language, e.g. Pyodide) when the language and browser allow it, and otherwise on the lab
  (`lib/runners/server.ts` → `lib/lab.ts`, POST + SSE). Runtime files are copied into
  `public/runtimes/` by `scripts/copy-runtimes.ts` before `dev`/`build`. Web projects show
  `components/ide/web-preview.tsx` instead of the terminal: `lib/web-preview.ts` builds them into a
  sandboxed iframe (no `allow-same-origin`, so the page can't reach the app's session). The same
  preview opens full window at `/preview/<id>` (outside the app shell), loading the saved files and
  then following the open IDE's live edits over a `BroadcastChannel`.
- **Editor intelligence:** `lib/editor/monaco.ts`. Monaco is self-hosted (`public/runtimes/monaco`),
  its workers started by `MonacoEnvironment.getWorker`. Every project file is a Monaco model
  (`CodeEditor`'s `files`), all JS/TS share one TypeScript service (Bundler resolution), types for
  imported packages come from jsDelivr via `@typescript/ata`, and our completion provider asks the
  TS worker (extended with `customWorkerPath`) for auto-imports. Python completions, hovers and
  signatures come from Jedi in Pyodide (`lib/editor/python.ts`).
- **Plans and cohorts:** tier chips (`TierBadge`, ZS / SS), the 402 paywall
  (`PlanRequired`/`requiredTier`, pointing at the track's cohort) and `/app/purchases` (access, cohort fees, self-serve refunds)
  live in `components/billing/`, helpers in `lib/billing.ts`. Cohorts: the public `/cohorts` page,
  the learner's `/app/cohorts` (apply, status, Join class) and the payment page
  `/cohorts/pay/<application>` live in `components/cohorts/`; admin in
  `components/admin/cohorts/`. `/cohorts` is served without COOP/COEP (Razorpay breaks under
  them), so every link to it, and back into `/app` from it, is a plain `<a>` (a full page load).
  There's no pricing page: `/pricing` redirects to `/cohorts`.
- **Course import:** `/app/admin/courses/import` (`components/admin/courses/course-import.tsx`)
  reads a CSV in the browser, shows the course, a lessons table and each lesson for review, lets
  staff pick exercises per lesson, and saves nothing until "Import course". The courses list has
  the template download.
- **Forms:** the public form (`components/forms/public-form.tsx`, also the admin preview) is served
  at `/forms/<slug>` from a static shell; admin list, editor and responses inbox live in
  `components/admin/forms/` (`/app/admin/forms`).
- **Phones** get a bottom dock (`components/mobile-dock.tsx`): `SiteDock` on public pages, `AppDock`
  in the app shell (Menu opens the sidebar drawer; hidden in coding sessions). Leave room with
  `pb-dock` / `h-dock` and float things above it with `above-dock` (utilities in `globals.css`).
- **Coding sessions** (IDE, problem, lesson) call `useSessionSidebar()` (`components/app/app-shell.tsx`):
  the app sidebar tucks itself away once the session loads and comes back on main pages, unless the
  learner toggled it themselves.
