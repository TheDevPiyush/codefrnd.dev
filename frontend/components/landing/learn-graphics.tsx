/**
 * Infographics for "What CodeFrnd will teach you", one per module, and the mentor card. Same
 * rules as graphics.tsx: theme tokens and CSS only, loops behind `motion-safe:`, one-shots via
 * `.reveal-*`.
 */
import {
  AndroidLogoIcon,
  AppleLogoIcon,
  CheckCircleIcon,
  CloudArrowUpIcon,
  DeviceMobileIcon,
  EnvelopeIcon,
  GearSixIcon,
  GitBranchIcon,
  GlobeIcon,
  ImageIcon,
  LightningIcon,
  PackageIcon,
  ReceiptIcon,
  ShieldCheckIcon,
  UserCircleIcon,
} from "@phosphor-icons/react/ssr";
import type { CSSProperties, ReactNode } from "react";
import { FlowLine, FlowNode } from "@/components/landing/graphics";
import { cn } from "@/lib/utils";

const stagger = (i: number) => ({ "--i": i }) as CSSProperties;

/** The stage every graphic sits on: a dotted grid with a slow glow in one corner. */
export function Panel({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      aria-hidden
      className={cn(
        "relative flex h-72 items-center justify-center overflow-hidden rounded-3xl border bg-muted/40 p-6 sm:h-80",
        className,
      )}
    >
      <div className="absolute inset-0 bg-dots opacity-70" />
      <div className="absolute -top-20 -right-20 size-56 rounded-full bg-highlight/15 blur-3xl motion-safe:animate-pulse-soft" />
      <div className="relative flex w-full justify-center">{children}</div>
    </div>
  );
}

function Chip({
  children,
  className,
  i = 0,
}: {
  children: ReactNode;
  className?: string;
  i?: number;
}) {
  return (
    <div
      className={cn(
        "reveal-stagger flex items-center gap-2 rounded-xl border bg-background px-3 py-2 font-mono text-xs shadow-xs",
        className,
      )}
      style={stagger(i)}
    >
      {children}
    </div>
  );
}

const BASICS = [
  { code: "let marks = 91;", tag: "variable" },
  { code: "if (marks >= 40) pass();", tag: "condition" },
  { code: "for (const s of students)", tag: "loop" },
  { code: "function grade(m) { … }", tag: "function" },
  { code: 'await fetch("/api/results")', tag: "network request" },
];

/** A short program, lit up line by line, each line named for what it teaches. */
export function BasicsGraphic() {
  return (
    <Panel>
      <div className="w-full max-w-96 overflow-hidden rounded-2xl border bg-background shadow-sm">
        <div className="flex items-center gap-1.5 border-b px-3 py-2">
          {[0, 1, 2].map((dot) => (
            <span key={dot} className="size-2 rounded-full bg-muted-foreground/30" />
          ))}
          <span className="ml-2 font-mono text-[11px] text-muted-foreground">basics.js</span>
        </div>
        <ol className="space-y-0.5 p-2 font-mono text-xs">
          {BASICS.map(({ code, tag }, i) => (
            <li
              key={tag}
              className="flex items-center gap-3 rounded-lg px-2 py-1.5 motion-safe:animate-line-focus"
              style={{ animationDelay: `${i * 2}s` }}
            >
              <span className="w-3 shrink-0 text-right text-muted-foreground/60">{i + 1}</span>
              <span className="min-w-0 flex-1 truncate">{code}</span>
              <span
                className="shrink-0 rounded-full bg-highlight/15 px-2 py-0.5 font-sans text-[10px] font-medium text-highlight opacity-35 motion-safe:animate-tag-focus"
                style={{ animationDelay: `${i * 2}s` }}
              >
                {tag}
              </span>
            </li>
          ))}
        </ol>
      </div>
    </Panel>
  );
}

const BARS = [
  [60, 15],
  [25, 25],
  [85, 40],
  [40, 50],
  [70, 60],
  [15, 70],
  [50, 85],
];

/** Bars that sort themselves, then shuffle and sort again. */
export function DsaGraphic() {
  return (
    <Panel>
      <div className="flex w-full max-w-80 flex-col gap-4">
        <div className="flex h-40 items-end justify-center gap-2.5 border-b pb-px">
          {BARS.map(([from, to], i) => (
            <div
              key={i}
              className="w-7 rounded-t-lg bg-highlight motion-safe:animate-sort"
              style={
                {
                  height: `${to}%`,
                  opacity: 0.45 + i * 0.09,
                  "--from": `${from}%`,
                  "--to": `${to}%`,
                } as CSSProperties
              }
            />
          ))}
        </div>
        <div className="flex items-center justify-between text-xs">
          <span className="font-medium">Sorting 7 numbers</span>
          <span className="rounded-full border bg-background px-2 py-0.5 font-mono text-muted-foreground">
            O(n log n)
          </span>
        </div>
      </div>
    </Panel>
  );
}

/** A phone with a sign-up form and a finger tapping its button. */
export function FrontendGraphic() {
  return (
    <Panel>
      <div className="flex h-60 w-36 flex-col gap-2.5 rounded-[1.75rem] border-2 bg-background p-3 shadow-md motion-safe:animate-float">
        <div className="mx-auto h-1 w-10 rounded-full bg-muted" />
        <p className="pt-2 text-center text-xs font-semibold">Create account</p>
        {["Name", "Email"].map((label, i) => (
          <div key={label} className="reveal-stagger space-y-1" style={stagger(i)}>
            <p className="text-[10px] text-muted-foreground">{label}</p>
            <div className="h-6 rounded-md border bg-muted/40" />
          </div>
        ))}
        <div className="relative mt-auto">
          <div className="flex h-7 items-center justify-center rounded-md bg-primary text-[10px] font-medium text-primary-foreground">
            Sign up
          </div>
          <span className="absolute top-1/2 right-5 flex size-4 -translate-y-1/2">
            <span className="absolute inset-0 rounded-full bg-highlight/60 motion-safe:animate-ping-soft" />
            <span className="relative size-4 rounded-full border-2 border-background bg-highlight" />
          </span>
        </div>
      </div>
    </Panel>
  );
}

/** A request goes in, the server works on it, a response comes back. */
export function BackendGraphic() {
  return (
    <Panel>
      <div className="flex w-full max-w-72 flex-col items-center gap-3">
        <Chip i={0} className="self-start">
          <span className="rounded bg-highlight/15 px-1.5 text-highlight">POST</span>
          /orders
        </Chip>
        <div className="relative flex size-16 items-center justify-center rounded-2xl border bg-background shadow-sm">
          <span className="absolute inset-0 rounded-2xl border border-highlight/40 motion-safe:animate-ping-soft" />
          <GearSixIcon className="size-8 text-highlight motion-safe:animate-spin-slow" />
        </div>
        <Chip i={2} className="self-end">
          <span className="rounded bg-success/15 px-1.5 text-success">201</span>
          Order placed
        </Chip>
      </div>
    </Panel>
  );
}

/** You → the sign-in provider vouches for you → the app lets you in. */
export function SignInGraphic() {
  return (
    <Panel>
      <div className="flex w-full max-w-80 flex-col items-center gap-6">
        <div className="flex w-full items-center gap-2">
          <FlowNode icon={<UserCircleIcon className="size-5" />} label="you" />
          <FlowLine />
          <FlowNode
            icon={<ShieldCheckIcon weight="fill" className="size-5" />}
            label="Google"
            accent
          />
          <FlowLine delay="1.4s" />
          <FlowNode icon={<DeviceMobileIcon className="size-5" />} label="your app" />
        </div>
        <Chip i={2} className="font-sans text-sm">
          <CheckCircleIcon weight="fill" className="size-4 text-success" />
          Signed in as Asha
        </Chip>
      </div>
    </Panel>
  );
}

const ROWS = [
  ["Asha", "91"],
  ["Rahul", "78"],
  ["Priya", "85"],
];

/** The same data as a SQL table and as a NoSQL document. */
export function DatabaseGraphic() {
  return (
    <Panel>
      <div className="grid w-full max-w-96 grid-cols-2 gap-3 text-xs">
        <div className="space-y-1.5">
          <p className="text-[11px] font-medium text-muted-foreground">SQL</p>
          <div className="overflow-hidden rounded-xl border bg-background font-mono shadow-xs">
            <div className="grid grid-cols-2 border-b bg-muted/60 px-2.5 py-1.5 text-muted-foreground">
              <span>name</span>
              <span>marks</span>
            </div>
            {ROWS.map(([name, marks], i) => (
              <div
                key={name}
                className="grid grid-cols-2 border-b px-2.5 py-1.5 last:border-0 motion-safe:animate-line-focus"
                style={{ animationDelay: `${i * 2}s` }}
              >
                <span>{name}</span>
                <span>{marks}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="space-y-1.5">
          <p className="text-[11px] font-medium text-muted-foreground">NoSQL</p>
          <pre className="rounded-xl border bg-background px-2.5 py-2 font-mono leading-relaxed shadow-xs">
            {["{", '  name: "Asha",', "  marks: 91,", '  clubs: ["music"]', "}"].map((line, i) => (
              <span key={i} className="reveal-stagger block" style={stagger(i)}>
                {line}
              </span>
            ))}
          </pre>
        </div>
      </div>
    </Panel>
  );
}

/** The same page loading from the database and from the cache, over and over. */
export function CacheGraphic() {
  return (
    <Panel>
      <div className="w-full max-w-80 space-y-5 text-xs">
        <div className="space-y-1.5">
          <div className="flex justify-between text-muted-foreground">
            <span>From the database</span>
            <span className="font-mono">120 ms</span>
          </div>
          <div className="h-3 overflow-hidden rounded-full bg-muted">
            <div className="h-full origin-left rounded-full bg-muted-foreground/50 motion-safe:animate-fill-slow" />
          </div>
        </div>
        <div className="space-y-1.5">
          <div className="flex justify-between">
            <span className="flex items-center gap-1 font-medium">
              <LightningIcon weight="fill" className="size-3.5 text-highlight" />
              From the cache
            </span>
            <span className="font-mono">2 ms</span>
          </div>
          <div className="h-3 overflow-hidden rounded-full bg-muted">
            <div className="h-full origin-left rounded-full bg-highlight motion-safe:animate-fill-fast" />
          </div>
        </div>
        <p className="reveal-stagger text-center text-sm font-semibold" style={stagger(2)}>
          60× faster, same answer
        </p>
      </div>
    </Panel>
  );
}

const JOBS = [
  { icon: EnvelopeIcon, label: "email" },
  { icon: ReceiptIcon, label: "invoice" },
  { icon: ImageIcon, label: "photo" },
];

/** Jobs riding a line into a worker that keeps turning. */
export function WorkersGraphic() {
  return (
    <Panel>
      <div className="flex w-full max-w-80 flex-col gap-5">
        <div className="flex items-center gap-3">
          <div className="@container relative h-10 flex-1 rounded-xl border border-dashed bg-background/60">
            {JOBS.map(({ icon: JobIcon, label }, i) => (
              <span
                key={label}
                className="absolute top-1/2 left-0 flex -translate-y-1/2 items-center gap-1 rounded-lg border bg-background px-2 py-1 text-[11px] opacity-0 shadow-xs motion-safe:animate-travel"
                style={{ animationDelay: `${i * 0.93}s` }}
              >
                <JobIcon className="size-3.5 text-highlight" />
                {label}
              </span>
            ))}
          </div>
          <FlowNode
            icon={<GearSixIcon className="size-5 motion-safe:animate-spin-slow" />}
            label="worker"
            accent
          />
        </div>
        <div className="flex justify-between text-[11px] text-muted-foreground">
          <span>queue</span>
          <span className="flex items-center gap-1 text-success">
            <CheckCircleIcon weight="fill" className="size-3.5" />
            128 jobs done today
          </span>
        </div>
      </div>
    </Panel>
  );
}

const TERMINAL = [
  { prompt: true, text: "ssh asha@server" },
  { prompt: false, text: "Connected. Linux, 2 CPUs." },
  { prompt: true, text: "docker run my-app" },
  { prompt: false, text: "my-app is running ✓" },
];

/** Logging in to a server over SSH and starting the app in Docker. */
export function ServerGraphic() {
  return (
    <Panel>
      <div className="w-full max-w-80 overflow-hidden rounded-2xl border bg-background font-mono text-xs shadow-sm">
        <div className="flex items-center gap-1.5 border-b px-3 py-2">
          {[0, 1, 2].map((dot) => (
            <span key={dot} className="size-2 rounded-full bg-muted-foreground/30" />
          ))}
          <span className="ml-2 text-[11px] text-muted-foreground">terminal</span>
        </div>
        <div className="space-y-1.5 p-3">
          {TERMINAL.map(({ prompt, text }, i) => (
            <p
              key={text}
              className={cn("reveal-stagger", !prompt && "text-muted-foreground")}
              style={stagger(i)}
            >
              {prompt && <span className="text-highlight">$ </span>}
              {text}
            </p>
          ))}
          <p>
            <span className="text-highlight">$ </span>
            <span className="inline-block h-3.5 w-1.5 translate-y-0.5 bg-foreground motion-safe:animate-blink" />
          </p>
        </div>
      </div>
    </Panel>
  );
}

/** Push → checks → build → AWS → live. */
export function ShipGraphic() {
  return (
    <Panel>
      <div className="flex w-full max-w-96 flex-col items-center gap-6">
        <div className="flex w-full items-center gap-1.5">
          <FlowNode icon={<GitBranchIcon className="size-5" />} label="push" />
          <FlowLine />
          <FlowNode icon={<CheckCircleIcon className="size-5" />} label="checks" />
          <FlowLine delay="0.7s" />
          <FlowNode icon={<PackageIcon className="size-5" />} label="build" />
          <FlowLine delay="1.4s" />
          <FlowNode icon={<CloudArrowUpIcon className="size-5" />} label="AWS" accent />
        </div>
        <Chip i={2} className="font-sans text-sm">
          <GlobeIcon className="size-4 text-highlight" />
          yourapp.com is live
          <span className="relative flex size-2">
            <span className="absolute inset-0 rounded-full bg-success motion-safe:animate-ping-soft" />
            <span className="relative size-2 rounded-full bg-success" />
          </span>
        </Chip>
      </div>
    </Panel>
  );
}

function MiniPhone({ icon, label, delay }: { icon: ReactNode; label: string; delay: string }) {
  return (
    <div className="flex flex-col items-center gap-2">
      <div
        className="flex h-44 w-24 flex-col gap-1.5 rounded-[1.25rem] border-2 bg-background p-2 shadow-md motion-safe:animate-float"
        style={{ animationDelay: delay }}
      >
        <div className="mx-auto h-1 w-6 rounded-full bg-muted" />
        <div className="mt-1 h-10 rounded-lg bg-highlight/15" />
        {[0, 1, 2].map((row) => (
          <div key={row} className="flex items-center gap-1.5">
            <span className="size-4 shrink-0 rounded-full bg-muted" />
            <span className="h-1.5 flex-1 rounded-full bg-muted" />
          </div>
        ))}
        <div className="mt-auto h-4 rounded-md bg-primary" />
      </div>
      <span className="flex items-center gap-1 text-[11px] text-muted-foreground">
        {icon}
        {label}
      </span>
    </div>
  );
}

/** One set of code, the same app on two phones. */
export function MobileGraphic() {
  return (
    <Panel>
      <div className="flex items-center gap-4">
        <MiniPhone icon={<AndroidLogoIcon className="size-3.5" />} label="Android" delay="0s" />
        <div className="reveal-stagger flex flex-col items-center gap-1" style={stagger(1)}>
          <span className="rounded-xl border bg-background px-2.5 py-1.5 font-mono text-[11px] shadow-xs">
            App.tsx
          </span>
          <span className="text-[10px] text-muted-foreground">one codebase</span>
        </div>
        <MiniPhone icon={<AppleLogoIcon className="size-3.5" />} label="iPhone" delay="1.2s" />
      </div>
    </Panel>
  );
}

const WEEKS = 18;
const DAYS = 7;
const LEVELS = [
  "bg-muted",
  "bg-highlight/20",
  "bg-highlight/40",
  "bg-highlight/70",
  "bg-highlight",
];

/** A profile card over a year of code, the busiest days glowing. */
export function MentorGraphic() {
  return (
    <Panel className="h-auto min-h-80 sm:h-96">
      <div className="w-full max-w-sm space-y-5 rounded-3xl border bg-background p-5 shadow-md">
        <div className="flex items-center gap-4">
          <span className="relative flex size-16 shrink-0 items-center justify-center rounded-2xl bg-primary font-heading text-2xl font-bold text-primary-foreground">
            PC
            <span className="absolute -right-1 -bottom-1 flex size-5 items-center justify-center rounded-full border-2 border-background bg-success">
              <span className="size-1.5 rounded-full bg-background motion-safe:animate-pulse-soft" />
            </span>
          </span>
          <div className="min-w-0">
            <p className="font-heading text-lg font-semibold">Piyush Choudhary</p>
            <p className="font-mono text-xs text-muted-foreground">@thedevpiyush</p>
          </div>
        </div>
        <div
          className="grid grid-flow-col gap-1"
          style={{ gridTemplateRows: `repeat(${DAYS}, minmax(0, 1fr))` }}
        >
          {Array.from({ length: WEEKS * DAYS }, (_, cell) => {
            const week = Math.floor(cell / DAYS);
            const level = (cell * 7 + week * 3 + (cell % 5)) % LEVELS.length;
            const busiest = level === LEVELS.length - 1;
            return (
              <span
                key={cell}
                className={cn(
                  "aspect-square rounded-[3px]",
                  LEVELS[level],
                  busiest ? "motion-safe:animate-pulse-soft" : "reveal-stagger",
                )}
                style={busiest ? { animationDelay: `${(cell % 9) * 0.3}s` } : stagger(week % 8)}
              />
            );
          })}
        </div>
        <p className="flex items-center justify-between text-xs text-muted-foreground">
          <span>4+ years of shipping code</span>
          <span className="flex items-center gap-1">
            Less
            {LEVELS.map((level) => (
              <span key={level} className={cn("size-2.5 rounded-[2px]", level)} />
            ))}
            More
          </span>
        </p>
      </div>
    </Panel>
  );
}
