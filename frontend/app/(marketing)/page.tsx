import { LANGUAGE_LIST } from "@codefrnd/shared";
import type { Icon, IconWeight } from "@phosphor-icons/react";
import {
  AlarmIcon,
  ArrowRightIcon,
  ArrowUpIcon,
  BrowserIcon,
  BriefcaseIcon,
  ChatCircleDotsIcon,
  CheckCircleIcon,
  CloudArrowUpIcon,
  CodeIcon,
  CookingPotIcon,
  DatabaseIcon,
  DeviceMobileIcon,
  DevicesIcon,
  DownloadSimpleIcon,
  GitBranchIcon,
  HammerIcon,
  KeyIcon,
  LifebuoyIcon,
  LightningIcon,
  LockSimpleIcon,
  MinusCircleIcon,
  PlayCircleIcon,
  QuestionIcon,
  QueueIcon,
  RocketLaunchIcon,
  SignInIcon,
  StudentIcon,
  TagIcon,
  TerminalWindowIcon,
  TranslateIcon,
  VideoCameraIcon,
  BrainIcon,
  FingerprintIcon,
  GithubLogoIcon,
  LinkedinLogoIcon,
  PlugsConnectedIcon,
  ChalkboardTeacherIcon,
  BarbellIcon,
  RobotIcon,
} from "@phosphor-icons/react/ssr";
import type { Metadata } from "next";
import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import {
  siAndroid,
  siApple,
  siC,
  siCss,
  siDocker,
  siGit,
  siGithub,
  siHtml5,
  siJavascript,
  siLinux,
  siMongodb,
  siMysql,
  siNodedotjs,
  siOpenjdk,
  siPostgresql,
  siPython,
  siReact,
  siRedis,
  type SimpleIcon,
} from "simple-icons";
import {
  BackendGraphic,
  BasicsGraphic,
  CacheGraphic,
  DatabaseGraphic,
  DsaGraphic,
  FrontendGraphic,
  MentorGraphic,
  MobileGraphic,
  ServerGraphic,
  ShipGraphic,
  SignInGraphic,
  WorkersGraphic,
} from "@/components/landing/learn-graphics";
import { ExercisePreview } from "@/components/landing/exercise-preview";
import {
  DevicesGraphic,
  PracticeGraphic,
  SandboxGraphic,
  SyncGraphic,
  TestsGraphic,
  ZeroSetupGraphic,
} from "@/components/landing/graphics";
import { StartCodingButton } from "@/components/landing/hero-actions";
import { NextBatchLine } from "@/components/cohorts/next-batch";
import { LanguageIcon } from "@/components/language-icon";
import { QueryProvider } from "@/components/query-provider";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { COHORTS_HREF } from "@/lib/billing";
import { JsonLd } from "@/lib/seo/json-ld";
import { pageMetadata } from "@/lib/seo/metadata";
import { absoluteUrl, site } from "@/lib/site";
import { cn } from "@/lib/utils";

/** `--i` drives the stagger offset of the scroll-driven `.reveal-*` classes. */
const stagger = (i: number) => ({ "--i": i }) as CSSProperties;

export const metadata: Metadata = pageMetadata({ description: site.description, path: "/" });

export default function LandingPage() {
  return (
    <>
      <JsonLd data={structuredData()} />
      <Hero />
      <Topics />
      <Difference />
      <Cohorts />
      <Teach />
      <Mentor />
      <LiveClasses />
      <Practice />
      <Audience />
      <Faq />
      <FinalCta />
    </>
  );
}

/* ----------------------------------------------------------------------------------------- */

/** Hero copy fades up on load, staggered. Disabled for reduced motion. */
const enter =
  "motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-4 motion-safe:duration-700 motion-safe:fill-mode-both";

const OFFERS: { icon: Icon; text: string }[] = [
  { icon: BrainIcon, text: "Logic building, from beginner to intermediate" },
  { icon: CodeIcon, text: "Real syntax understanding, even in the AI era" },
  {
    icon: TerminalWindowIcon,
    text: "A free, live coding environment in your browser, for all major languages",
  },
  { icon: BarbellIcon, text: "Key drills and DSA, free to learn and practise right here" },
  { icon: RobotIcon, text: "How to use AI to your advantage, without getting replaced" },
];

function Hero() {
  return (
    <section className="mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-12 px-4 pt-16 pb-20 sm:px-6 sm:pt-24 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-16 lg:pb-28">
      <div className="flex min-w-0 flex-col gap-6">
        <span
          className={cn(
            enter,
            "w-fit rounded-full border bg-card px-3 py-1 text-sm text-muted-foreground",
          )}
        >
          Coding, and how real apps are built
        </span>
        <h1
          className={cn(
            enter,
            "font-heading text-4xl font-bold tracking-tight text-balance sm:text-5xl lg:text-6xl",
          )}
        >
          Learn to code the way <span className="text-highlight">real apps</span> are built.
        </h1>
        <ul className="grid gap-2.5">
          {OFFERS.map(({ icon: OfferIcon, text }, i) => (
            <li
              key={text}
              className={cn(enter, "flex items-center gap-3 font-medium")}
              style={{ animationDelay: `${100 + i * 60}ms` }}
            >
              <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-highlight/10 text-highlight">
                <OfferIcon className="size-4.5" />
              </span>
              {text}
            </li>
          ))}
        </ul>
        <div className={cn(enter, "flex flex-wrap gap-3 motion-safe:delay-200")}>
          <StartCodingButton label="Start learning free" />
          <Button size="lg" variant="outline" nativeButton={false} render={<a href="#learn" />}>
            See what you&apos;ll learn
          </Button>
        </div>
        <ul
          className={cn(
            enter,
            "flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted-foreground motion-safe:delay-300",
          )}
        >
          {["Beginner courses are free", "Live cohorts with Piyush"].map((item) => (
            <li key={item} className="flex items-center gap-1.5">
              <CheckCircleIcon weight="fill" className="size-4 text-success" />
              {item}
            </li>
          ))}
        </ul>
      </div>

      <div
        className={cn(
          enter,
          "min-w-0 motion-safe:delay-300 motion-safe:duration-1000 motion-safe:slide-in-from-bottom-8",
        )}
      >
        <ExercisePreview />
      </div>
    </section>
  );
}

const TOPICS: { label: string; mark: SimpleIcon | Icon }[] = [
  { label: "Python", mark: siPython },
  { label: "JavaScript", mark: siJavascript },
  { label: "Node.js", mark: siNodedotjs },
  { label: "Java", mark: siOpenjdk },
  { label: "C", mark: siC },
  { label: "SQL", mark: DatabaseIcon },
  { label: "HTML", mark: siHtml5 },
  { label: "CSS", mark: siCss },
  { label: "React", mark: siReact },
  { label: "APIs", mark: PlugsConnectedIcon },
  { label: "OAuth", mark: FingerprintIcon },
  { label: "PostgreSQL", mark: siPostgresql },
  { label: "MySQL", mark: siMysql },
  { label: "MongoDB", mark: siMongodb },
  { label: "Redis", mark: siRedis },
  { label: "Queues", mark: QueueIcon },
  { label: "Cron jobs", mark: AlarmIcon },
  { label: "Linux", mark: siLinux },
  { label: "SSH", mark: KeyIcon },
  { label: "Docker", mark: siDocker },
  { label: "Git", mark: siGit },
  { label: "GitHub", mark: siGithub },
  { label: "CI/CD", mark: RocketLaunchIcon },
  { label: "AWS", mark: CloudArrowUpIcon },
  { label: "React Native", mark: DeviceMobileIcon },
  { label: "Android", mark: siAndroid },
  { label: "iPhone", mark: siApple },
];

function TopicMark({ mark }: { mark: SimpleIcon | Icon }) {
  if ("path" in mark) {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className="size-6" aria-hidden>
        <path d={mark.path} />
      </svg>
    );
  }
  const MarkIcon = mark;
  return <MarkIcon className="size-6" />;
}

function Topics() {
  return (
    <section aria-label="What you'll learn" className="border-y bg-muted/30 py-8">
      <p className="mx-auto mb-5 w-full max-w-6xl px-4 text-sm text-muted-foreground sm:px-6">
        From your first line of code to a live app
      </p>
      <div className="overflow-hidden fade-x">
        <ul className="flex w-max gap-3 hover:[animation-play-state:paused] motion-safe:animate-marquee">
          {[...TOPICS, ...TOPICS].map(({ label, mark }, i) => (
            <li
              key={i}
              aria-hidden={i >= TOPICS.length}
              className="group flex size-28 shrink-0 flex-col items-center justify-center gap-3 rounded-2xl border bg-background p-3 text-center transition-colors hover:border-highlight/40"
            >
              <span className="text-foreground/80 transition-colors group-hover:text-highlight">
                <TopicMark mark={mark} />
              </span>
              <span className="text-xs leading-tight font-medium">{label}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ----------------------------------------------------------------------------------------- */

function Section({
  id,
  eyebrow,
  title,
  intro,
  children,
  className,
}: {
  id?: string;
  eyebrow?: string;
  title: string;
  intro?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section id={id} className={cn("scroll-mt-16 py-20 sm:py-28", className)}>
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
        <div className="reveal mb-12 max-w-2xl space-y-3">
          {eyebrow && (
            <p className="text-sm font-medium tracking-wide text-highlight uppercase">{eyebrow}</p>
          )}
          <h2 className="font-heading text-3xl font-bold tracking-tight text-balance sm:text-4xl">
            {title}
          </h2>
          {intro && <p className="text-lg text-pretty text-muted-foreground">{intro}</p>}
        </div>
        {children}
      </div>
    </section>
  );
}

function IconBadge({
  icon: BadgeIcon,
  className,
  weight,
}: {
  icon: Icon;
  className?: string;
  weight?: IconWeight;
}) {
  return (
    <div
      className={cn(
        "flex size-11 shrink-0 items-center justify-center rounded-2xl bg-secondary text-secondary-foreground",
        className,
      )}
    >
      <BadgeIcon weight={weight} className="size-5" />
    </div>
  );
}

/* What makes it different ------------------------------------------------------------------- */

const USUAL = [
  "Variables, loops and functions",
  "Theory to pass the exam",
  "Small programs in a single file",
  "Code that only runs on your own laptop",
  "Barely a word about AI, or how to use it well",
  "Code written in notebooks and on boards",
];

const OURS = [
  "All of that, explained in simple words",
  "How a real app is put together: sign-in, databases, caching and background jobs",
  "The tools teams use every day: Git, Linux, SSH and Docker",
  "Putting your app online with CI/CD and AWS, for anyone to use",
  "How to use AI smartly and efficiently for coding",
  "A real coding environment in your browser, with content to test your code on",
];

function Difference() {
  return (
    <Section
      eyebrow="Why CodeFrnd"
      title="College teaches you the syntax. Companies ask you to build."
      intro="Knowing loops is a good start. But companies want people who can build something that works, keep it safe, and put it online. That middle part is what most people never get taught."
    >
      <div className="grid gap-4 md:grid-cols-2">
        <div className="reveal rounded-3xl border bg-card p-6 sm:p-8">
          <h3 className="mb-6 font-heading text-2xl font-bold tracking-tight text-muted-foreground sm:text-[1.75rem]">
            What most courses cover
          </h3>
          <ul className="space-y-4">
            {USUAL.map((item, i) => (
              <li
                key={item}
                className="reveal-stagger flex items-start gap-3 text-muted-foreground"
                style={stagger(i)}
              >
                <MinusCircleIcon className="mt-0.5 size-5 shrink-0" />
                {item}
              </li>
            ))}
          </ul>
        </div>
        <div className="reveal rounded-3xl border border-highlight/30 bg-card p-6 sm:p-8">
          <h3 className="mb-6 font-heading text-2xl font-bold tracking-tight sm:text-[1.75rem]">
            What you learn on {site.name}
          </h3>
          <ul className="space-y-4">
            {OURS.map((item, i) => (
              <li
                key={item}
                className="reveal-stagger flex items-start gap-3 font-semibold"
                style={stagger(i)}
              >
                <CheckCircleIcon weight="fill" className="mt-0.5 size-5 shrink-0 text-success" />
                {item}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Section>
  );
}

/* The live cohorts --------------------------------------------------------------------------- */

const COHORT_CARDS: {
  tier: "zs" | "ss";
  name: string;
  icon: Icon;
  level: string;
  forYou: string;
  points: string[];
  style: { text: string; soft: string; border: string; button: string };
}[] = [
  {
    tier: "zs",
    name: "Zero to Syntax",
    icon: CodeIcon,
    level: "Beginner · no experience needed",
    forYou: "You're starting from scratch, or the basics never really clicked.",
    points: [
      "How computers, compilers and the internet work",
      "Coding fundamentals and logic building",
      "Basic DSA, step by step",
      "Mini projects to put it together",
    ],
    style: {
      text: "text-tier-zs",
      soft: "bg-tier-zs/10",
      border: "border-tier-zs/40 hover:border-tier-zs",
      button: "bg-tier-zs text-background hover:bg-tier-zs/90",
    },
  },
  {
    tier: "ss",
    name: "Syntax to Server",
    icon: RocketLaunchIcon,
    level: "Intermediate · you know the basics",
    forYou: "You can write code, and now you want to build real products and crack interviews.",
    points: [
      "System design, caching and queues",
      "Docker, Linux, CI/CD and AWS",
      "Interview preparation",
      "One production project, deployed on a real server",
    ],
    style: {
      text: "text-tier-ss",
      soft: "bg-tier-ss/10",
      border: "border-tier-ss/40 hover:border-tier-ss",
      button: "bg-tier-ss text-background hover:bg-tier-ss/90",
    },
  },
];

function Cohorts() {
  return (
    <Section
      id="cohorts"
      eyebrow="Live cohorts with Piyush"
      title="Learn live, in a small batch"
      intro="Two cohorts, one after the other. Join live video classes, ask anything as you go, and build real things with a mentor beside you."
      className="border-t"
    >
      <QueryProvider>
        <div className="grid gap-5 md:grid-cols-2">
          {COHORT_CARDS.map(({ tier, name, icon: CardIcon, level, forYou, points, style }, i) => (
            // A full page load: see COHORTS_HREF.
            <a
              key={tier}
              href={`${COHORTS_HREF}#${tier}`}
              className={cn(
                "reveal-stagger group flex flex-col gap-5 rounded-3xl border bg-card p-6 transition-[border-color,translate] duration-300 hover:-translate-y-1 sm:p-8",
                style.border,
              )}
              style={stagger(i)}
            >
              <div className="flex items-center gap-3">
                <span
                  className={cn("flex size-12 items-center justify-center rounded-2xl", style.soft)}
                >
                  <CardIcon weight="fill" className={cn("size-6", style.text)} />
                </span>
                <div>
                  <h3 className="font-heading text-2xl font-bold tracking-tight">{name}</h3>
                  <p className="text-sm text-muted-foreground">{level}</p>
                </div>
              </div>
              <p className="text-pretty">
                <span className="font-medium">For you if: </span>
                <span className="text-muted-foreground">{forYou}</span>
              </p>
              <ul className="space-y-2.5">
                {points.map((point) => (
                  <li key={point} className="flex items-start gap-2.5">
                    <CheckCircleIcon
                      weight="fill"
                      className={cn("mt-0.5 size-5 shrink-0", style.text)}
                    />
                    {point}
                  </li>
                ))}
              </ul>
              <div className="mt-auto space-y-4 border-t pt-5">
                <NextBatchLine tier={tier} />
                <span
                  className={cn(
                    "inline-flex h-10 items-center gap-2 rounded-xl px-4 text-sm font-medium transition-colors",
                    style.button,
                  )}
                >
                  Explore {name}
                  <ArrowRightIcon className="size-4 transition-transform group-hover:translate-x-0.5" />
                </span>
              </div>
            </a>
          ))}
        </div>
      </QueryProvider>
      <p className="reveal mt-6 text-center text-sm text-muted-foreground">
        Not sure which one fits? {/* A full page load: see COHORTS_HREF. */}
        <a href={COHORTS_HREF} className={linkClass}>
          Compare both cohorts
        </a>
      </p>
    </Section>
  );
}

/* What CodeFrnd teaches --------------------------------------------------------------------- */

const LEVELS = ["Beginner", "Building apps", "Going pro"] as const;

const MODULES: {
  level: (typeof LEVELS)[number];
  icon: Icon;
  title: string;
  short: string;
  body: string;
  topics: string[];
  outcome: string;
  graphic: ReactNode;
}[] = [
  {
    level: "Beginner",
    icon: CodeIcon,
    title: "Programming basics",
    short: "Basics",
    body: "The building blocks every programmer uses, explained simply, in Python, JavaScript with Node.js, Java or C.",
    topics: [
      "Variables",
      "Conditions",
      "Loops",
      "Functions",
      "Lists and objects",
      "Network requests",
    ],
    outcome: "Write small programs that solve real problems",
    graphic: <BasicsGraphic />,
  },
  {
    level: "Beginner",
    icon: BrainIcon,
    title: "Problem solving and DSA",
    short: "DSA",
    body: "Break a problem into small steps, and pick the right way to store, sort and search your data.",
    topics: ["Arrays", "Strings", "Sorting", "Searching", "Recursion", "Big-O"],
    outcome: "Crack the questions asked in placement tests",
    graphic: <DsaGraphic />,
  },
  {
    level: "Building apps",
    icon: BrowserIcon,
    title: "Frontend",
    short: "Frontend",
    body: "Build the screens people see and tap, and make them look right on any phone or laptop.",
    topics: ["HTML", "CSS", "JavaScript", "React", "Forms", "Frontend caching"],
    outcome: "Make a real, working website",
    graphic: <FrontendGraphic />,
  },
  {
    level: "Building apps",
    icon: CookingPotIcon,
    title: "Backend and APIs",
    short: "Backend",
    body: "Write the server that takes requests, follows the rules and sends back answers.",
    topics: ["Node.js", "REST APIs", "Validation", "Rate limits", "Errors and logs"],
    outcome: "Build the API behind an app",
    graphic: <BackendGraphic />,
  },
  {
    level: "Building apps",
    icon: SignInIcon,
    title: "Sign-in and security",
    short: "Sign-in",
    body: "Let people sign in safely, with a password or with Google, and keep everyone's data their own.",
    topics: ["OAuth", "Sessions", "Tokens (JWT)", "Roles", "Password safety"],
    outcome: "Add “Sign in with Google” to your app",
    graphic: <SignInGraphic />,
  },
  {
    level: "Building apps",
    icon: DatabaseIcon,
    title: "SQL and NoSQL databases",
    short: "Databases",
    body: "Store data so it stays safe, and find it fast, even when there are millions of rows.",
    topics: ["SQL", "PostgreSQL", "MySQL", "MongoDB", "Indexes", "Transactions"],
    outcome: "Design the tables for a real app",
    graphic: <DatabaseGraphic />,
  },
  {
    level: "Building apps",
    icon: LightningIcon,
    title: "Caching",
    short: "Caching",
    body: "Keep popular answers ready, in memory on the server and in the browser, so the app feels instant.",
    topics: ["Redis", "Backend caching", "Frontend caching", "When to refresh"],
    outcome: "Make a slow page load in a blink",
    graphic: <CacheGraphic />,
  },
  {
    level: "Building apps",
    icon: QueueIcon,
    title: "Background jobs",
    short: "Jobs",
    body: "Move slow work out of the way with queues and workers, and run jobs on a timer with cron.",
    topics: ["Queues", "Workers", "Cron jobs", "Retries"],
    outcome: "Send emails and reports without slowing anything down",
    graphic: <WorkersGraphic />,
  },
  {
    level: "Going pro",
    icon: TerminalWindowIcon,
    title: "Linux, SSH and Docker",
    short: "Linux",
    body: "The everyday tools of every developer team, which almost no college teaches.",
    topics: ["Linux commands", "SSH", "Docker", "Environment variables"],
    outcome: "Log in to a server and run your app on it",
    graphic: <ServerGraphic />,
  },
  {
    level: "Going pro",
    icon: GitBranchIcon,
    title: "Git, CI/CD and AWS",
    short: "Shipping",
    body: "Save every version with Git, then ship each change to the internet automatically.",
    topics: ["Git", "GitHub", "Pull requests", "CI/CD", "AWS", "Domains and HTTPS"],
    outcome: "Put your app online for anyone to use",
    graphic: <ShipGraphic />,
  },
  {
    level: "Going pro",
    icon: DeviceMobileIcon,
    title: "Mobile apps with React Native",
    short: "Mobile",
    body: "Use everything you've learned to build one app for both Android and iPhone.",
    topics: ["React Native", "Phone features", "App stores"],
    outcome: "Install your own app on your own phone",
    graphic: <MobileGraphic />,
  },
];

const moduleId = (i: number) => `module-${i + 1}`;

/** All the modules at a glance, grouped by level, with a light running along the track. */
function Journey() {
  return (
    <div className="reveal mb-20 [scrollbar-width:none] overflow-x-auto rounded-3xl border bg-card p-5 sm:p-6">
      <div className="flex min-w-max gap-6 lg:min-w-0">
        {LEVELS.map((level) => (
          <div
            key={level}
            className="basis-0 space-y-3"
            style={{ flexGrow: MODULES.filter((module) => module.level === level).length }}
          >
            <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
              {level}
            </p>
            <div className="@container relative">
              <div className="absolute inset-x-0 top-5 h-px bg-border" />
              <span className="absolute top-[calc(1.25rem-2px)] left-0 size-1.5 rounded-full bg-highlight opacity-0 motion-safe:animate-travel" />
              <ol className="relative flex justify-between gap-3">
                {MODULES.map((module, i) =>
                  module.level === level ? (
                    <li key={module.title}>
                      <a
                        href={`#${moduleId(i)}`}
                        className="group flex w-16 flex-col items-center gap-2 text-center"
                      >
                        <span className="flex size-10 items-center justify-center rounded-full border bg-background text-muted-foreground transition-colors group-hover:border-highlight group-hover:text-highlight">
                          <module.icon className="size-5" />
                        </span>
                        <span className="text-[11px] leading-tight text-muted-foreground group-hover:text-foreground">
                          {module.short}
                        </span>
                      </a>
                    </li>
                  ) : null,
                )}
              </ol>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function Teach() {
  return (
    <Section
      id="learn"
      eyebrow="What you'll learn"
      title={`What ${site.name} will teach you`}
      intro="Start with the basics every programmer needs. Then, one step at a time, learn the things real companies use to build their apps."
      className="border-t"
    >
      <Journey />
      <ol className="space-y-20 sm:space-y-28">
        {MODULES.map(({ level, icon, title, body, topics, outcome, graphic }, i) => (
          <li
            key={title}
            id={moduleId(i)}
            className="grid scroll-mt-24 items-center gap-8 md:grid-cols-2 md:gap-14"
          >
            <div className={cn("reveal", i % 2 === 1 && "md:order-2")}>{graphic}</div>
            <div className="reveal space-y-5">
              <div className="flex items-center gap-3">
                <IconBadge icon={icon} className="bg-highlight/10 text-highlight" />
                <span className="font-mono text-sm text-muted-foreground">
                  Module {String(i + 1).padStart(2, "0")}
                </span>
                <span className="rounded-full border px-2.5 py-0.5 text-xs text-muted-foreground">
                  {level}
                </span>
              </div>
              <div className="space-y-2">
                <h3 className="font-heading text-2xl font-bold tracking-tight sm:text-3xl">
                  {title}
                </h3>
                <p className="max-w-md text-lg text-pretty text-muted-foreground">{body}</p>
              </div>
              <ul className="flex max-w-md flex-wrap gap-1.5">
                {topics.map((topic) => (
                  <li key={topic} className="rounded-full border bg-card px-3 py-1 text-sm">
                    {topic}
                  </li>
                ))}
              </ul>
              <p className="flex items-center gap-2 font-medium">
                <CheckCircleIcon weight="fill" className="size-5 shrink-0 text-success" />
                {outcome}
              </p>
            </div>
          </li>
        ))}
      </ol>
      <div className="reveal mx-auto mt-24 flex max-w-xl flex-col items-center gap-4 text-center">
        <span className="flex size-14 items-center justify-center rounded-2xl bg-highlight text-primary-foreground motion-safe:animate-float">
          <RocketLaunchIcon weight="fill" className="size-7" />
        </span>
        <p className="font-heading text-2xl font-bold tracking-tight text-balance">
          By the end, you can build a real app, from the first screen to going live.
        </p>
      </div>
    </Section>
  );
}

/* The mentor -------------------------------------------------------------------------------- */

const MENTOR = {
  name: "Piyush Choudhary",
  github: "https://github.com/thedevpiyush",
  linkedin: "https://linkedin.com/in/thedevpiyush",
};

const MENTOR_FACTS = [
  { value: "22", label: "years old" },
  { value: "4+", label: "years in tech" },
  { value: "Many", label: "client projects and startups" },
];

function Mentor() {
  return (
    <section id="mentor" className="scroll-mt-16 border-t py-20 sm:py-28">
      <div className="mx-auto grid w-full max-w-6xl items-center gap-10 px-4 sm:px-6 md:grid-cols-2 md:gap-14">
        <div className="reveal">
          <MentorGraphic />
        </div>
        <div className="reveal space-y-6">
          <div className="space-y-3">
            <p className="text-sm font-medium tracking-wide text-highlight uppercase">
              Meet your mentor
            </p>
            <h2 className="font-heading text-3xl font-bold tracking-tight text-balance sm:text-4xl">
              {MENTOR.name}
            </h2>
            <p className="font-medium">
              The founder of {site.name}, and the person who teaches you
            </p>
          </div>
          <div className="space-y-3 text-lg text-pretty text-muted-foreground">
            <p>
              Piyush is 22 and has been working in tech for more than 4 years. He has built
              freelance projects for clients and worked with several organisations and startups,
              shipping real products for real people.
            </p>
            <p>
              He built {site.name} himself, and he teaches every course and live class. What you
              learn here is what he uses at work every day.
            </p>
          </div>
          <dl className="grid grid-cols-3 gap-3">
            {MENTOR_FACTS.map(({ value, label }, i) => (
              <div
                key={label}
                className="reveal-stagger rounded-2xl border bg-card p-4"
                style={stagger(i)}
              >
                <dd className="font-heading text-2xl font-bold">{value}</dd>
                <dt className="text-xs text-muted-foreground">{label}</dt>
              </div>
            ))}
          </dl>
          <div className="space-y-3">
            <p className="text-muted-foreground">
              Want to see his work? His GitHub and LinkedIn show the code he writes and the teams he
              has worked with. Give him a follow.
            </p>
            <div className="flex flex-wrap gap-3">
              <Button
                size="lg"
                nativeButton={false}
                render={<a href={MENTOR.github} target="_blank" rel="noopener noreferrer" />}
              >
                <GithubLogoIcon weight="fill" />
                Follow on GitHub
              </Button>
              <Button
                size="lg"
                variant="outline"
                nativeButton={false}
                render={<a href={MENTOR.linkedin} target="_blank" rel="noopener noreferrer" />}
              >
                <LinkedinLogoIcon weight="fill" />
                Connect on LinkedIn
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* Live classes ------------------------------------------------------------------------------ */

const LIVE: { icon: Icon; title: string; body: string }[] = [
  {
    icon: VideoCameraIcon,
    title: "Live classes",
    body: "Join a video call from your laptop or phone and watch real code being written, step by step.",
  },
  {
    icon: ChatCircleDotsIcon,
    title: "Ask anything",
    body: "Stuck on something? Ask right there in the class. No question is too small.",
  },
  {
    icon: HammerIcon,
    title: "Practise after class",
    body: `Then try what you learned with exercises on ${site.name}, so it really sticks.`,
  },
];

function LiveClasses() {
  return (
    <Section
      id="live-classes"
      eyebrow="Learn with a mentor"
      title="Learn live, not just from videos"
      intro="Two live cohorts, Zero to Syntax and Syntax to Server, on video call with Piyush. He builds real things in front of you, and you can stop him anytime to ask."
      className="border-t"
    >
      <div className="grid gap-4 md:grid-cols-3">
        {LIVE.map(({ icon, title, body }, i) => (
          <div
            key={title}
            className="reveal-stagger flex flex-col gap-4 rounded-3xl border bg-card p-6"
            style={stagger(i)}
          >
            <IconBadge icon={icon} className="bg-highlight/10 text-highlight" />
            <div className="space-y-1.5">
              <h3 className="font-heading text-lg font-semibold">{title}</h3>
              <p className="text-pretty text-muted-foreground">{body}</p>
            </div>
          </div>
        ))}
      </div>
      <div className="reveal mt-8">
        {/* A full page load: see COHORTS_HREF. */}
        <Button variant="outline" size="lg" nativeButton={false} render={<a href={COHORTS_HREF} />}>
          See the cohorts
          <ArrowRightIcon data-icon="inline-end" />
        </Button>
      </div>
    </Section>
  );
}

/* Practice in the browser ------------------------------------------------------------------- */

const PRACTICE: { graphic: ReactNode; title: string; body: string }[] = [
  {
    graphic: <ZeroSetupGraphic />,
    title: "Nothing to install",
    body: "No downloads and no settings to fix. Open a lesson and start solving in seconds.",
  },
  {
    graphic: <PracticeGraphic />,
    title: "Puzzles and drills",
    body: "Small logic puzzles to train your thinking, and coding questions like the ones in placement tests.",
  },
  {
    graphic: <TestsGraphic />,
    title: "Know right away",
    body: "Run your answer and watch the tests pass one by one. If one fails, you see exactly why.",
  },
  {
    graphic: <SandboxGraphic />,
    title: "Real code, real output",
    body: "Your answer really runs. You see the real output and the real errors, nothing is faked.",
  },
  {
    graphic: <DevicesGraphic />,
    title: "Works on any computer",
    body: "College lab, an old laptop or a Chromebook. If it has a browser, it works.",
  },
  {
    graphic: <SyncGraphic />,
    title: "Your progress is saved",
    body: "Sign in once, and your lessons, solved problems and streak follow you to any computer.",
  },
];

function Practice() {
  return (
    <Section
      id="features"
      eyebrow="Practise every day"
      title="Practise right where you learn"
      intro="Every lesson, puzzle and drill opens with an editor right beside it. Read a little, try it, check your answer."
      className="border-t"
    >
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {PRACTICE.map(({ graphic, title, body }) => (
          <div
            key={title}
            className="reveal flex w-full flex-col overflow-hidden rounded-3xl border bg-card transition-colors hover:border-ring"
          >
            {graphic}
            <div className="flex flex-col gap-2 p-6">
              <h3 className="font-heading text-lg font-semibold">{title}</h3>
              <p className="text-pretty text-muted-foreground">{body}</p>
            </div>
          </div>
        ))}
      </div>
    </Section>
  );
}

/* Audience ---------------------------------------------------------------------------------- */

const AUDIENCE: { icon: Icon; title: string; body: string }[] = [
  {
    icon: StudentIcon,
    title: "First-year college students",
    body: "Never written code before? Start from zero. Everything is explained in simple words.",
  },
  {
    icon: PlayCircleIcon,
    title: "Learned from videos but feel stuck",
    body: "You know the basics but can't build anything on your own yet. We fill in those gaps.",
  },
  {
    icon: BriefcaseIcon,
    title: "Getting ready for placements",
    body: "Practise the questions companies ask, and learn the tools they expect you to know.",
  },
  {
    icon: RocketLaunchIcon,
    title: "Anyone with an app idea",
    body: "Learn how to build it properly, then put it out for real people to use.",
  },
];

function Audience() {
  return (
    <Section eyebrow="Who it's for" title="Made for people starting out" className="border-t">
      <div className="grid gap-4 sm:grid-cols-2">
        {AUDIENCE.map(({ icon, title, body }, i) => (
          <div
            key={title}
            className="reveal-stagger flex gap-4 rounded-3xl border bg-card p-6 transition-colors hover:border-ring"
            style={stagger(i)}
          >
            <IconBadge icon={icon} />
            <div className="space-y-1.5">
              <h3 className="font-heading text-lg font-semibold">{title}</h3>
              <p className="text-pretty text-muted-foreground">{body}</p>
            </div>
          </div>
        ))}
      </div>
    </Section>
  );
}

/* FAQ --------------------------------------------------------------------------------------- */

const linkClass = "text-foreground underline underline-offset-4";

/** `text` is the plain-text answer for structured data when `a` contains links. */
const FAQ: { icon: Icon; q: string; a: ReactNode; text?: string }[] = [
  {
    icon: StudentIcon,
    q: "I've never written code. Can I still join?",
    a: "Yes. The beginner courses start from zero and use simple English. They're free.",
  },
  {
    icon: QuestionIcon,
    q: "How is this different from my college syllabus?",
    a: "College covers the basics and the theory. We cover those too, then show you how real apps are built: frontend, backend and APIs, OAuth sign-in, SQL and NoSQL databases, caching, workers and cron jobs, Git, Linux, SSH, Docker, and going live with CI/CD on AWS.",
  },
  {
    icon: TagIcon,
    q: "What's free and what's paid?",
    text: "Almost everything is free: the beginner courses, most practice, and the first lessons of every course. The paid part is the live cohorts, each with its own fee, which also open that track's premium content. See the cohorts page for dates and fees.",
    a: (
      <>
        Almost everything is free: the beginner courses, most practice, and the first lessons of
        every course. The paid part is the live cohorts, each with its own fee, which also open that
        track&apos;s premium content. See the{" "}
        <a href={COHORTS_HREF} className={linkClass}>
          cohorts
        </a>{" "}
        for dates and fees.
      </>
    ),
  },
  {
    icon: VideoCameraIcon,
    q: "How do the live cohorts work?",
    a: "You apply for Zero to Syntax or Syntax to Server, we review it and talk to you, and once you pay you join live video classes with Piyush, who builds things in front of you and answers your questions as you go.",
  },
  {
    icon: DownloadSimpleIcon,
    q: "Do I need to install anything?",
    a: "No. Every lesson, puzzle and drill comes with an editor right in your browser, so you can try your answer straight away. No compiler, no setup, no plugins.",
  },
  {
    icon: TranslateIcon,
    q: "Which languages can I learn?",
    a: "The basics are taught in Python, JavaScript with Node.js, Java and C, starting from zero, and databases with SQL.",
  },
  {
    icon: ChalkboardTeacherIcon,
    q: "Who teaches the courses?",
    a: `${MENTOR.name}, the founder of ${site.name}. He has been working in tech for more than 4 years, on client projects and at startups, and he teaches every course and live class.`,
  },
  {
    icon: DevicesIcon,
    q: "Which devices does it work on?",
    a: "Any computer with an up-to-date browser such as Chrome, Edge, Firefox or Safari, including Chromebooks. Phones work too, but a keyboard makes coding much easier.",
  },
  {
    icon: LockSimpleIcon,
    q: "Is my code private?",
    text: "Your answers are private, and code runs in an isolated sandbox. See the privacy policy for details.",
    a: (
      <>
        Your answers are private, and code runs in an isolated sandbox. Read the{" "}
        <Link href="/privacy-policy" className={linkClass}>
          privacy policy
        </Link>{" "}
        for the details.
      </>
    ),
  },
  {
    icon: LifebuoyIcon,
    q: "How do I get help or delete my account?",
    text: `Email ${site.supportEmail} or visit the account support page, which also explains how to delete your account.`,
    a: (
      <>
        Email{" "}
        <a href={`mailto:${site.supportEmail}`} className={linkClass}>
          {site.supportEmail}
        </a>{" "}
        or visit{" "}
        <Link href="/account-support" className={linkClass}>
          account support
        </Link>
        , which also explains how to{" "}
        <Link href="/account-support#delete-account" className={linkClass}>
          delete your account
        </Link>
        .
      </>
    ),
  },
];

function Faq() {
  return (
    <Section id="faq" eyebrow="Questions" title="Things people ask us" className="border-t">
      <Accordion className="reveal max-w-3xl">
        {FAQ.map(({ icon: FaqIcon, q, a }) => (
          <AccordionItem key={q} value={q}>
            <AccordionTrigger className="text-left text-base">
              <span className="flex items-center gap-3">
                <FaqIcon className="size-5 shrink-0 text-muted-foreground" />
                {q}
              </span>
            </AccordionTrigger>
            <AccordionContent className="pl-8 text-pretty text-muted-foreground">
              {a}
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </Section>
  );
}

/* Final CTA --------------------------------------------------------------------------------- */

function FinalCta() {
  return (
    <section className="border-t">
      <div className="reveal mx-auto flex w-full max-w-6xl flex-col items-start gap-8 px-4 py-20 sm:px-6 sm:py-28 md:flex-row md:items-center md:justify-between">
        <div className="max-w-xl space-y-4">
          <div aria-hidden className="flex -space-x-2">
            {LANGUAGE_LIST.filter((lang) => ["python", "javascript", "c", "sql"].includes(lang.id))
              .map((lang) => (
                <div
                  key={lang.id}
                  className="flex size-10 items-center justify-center rounded-full border-2 border-background bg-secondary text-secondary-foreground"
                >
                  <LanguageIcon language={lang.id} className="size-5" />
                </div>
              ))
              .concat(
                [GitBranchIcon, CloudArrowUpIcon, DeviceMobileIcon].map((StackIcon, i) => (
                  <div
                    key={i}
                    className="flex size-10 items-center justify-center rounded-full border-2 border-background bg-highlight/10 text-highlight"
                  >
                    <StackIcon className="size-5" />
                  </div>
                )),
              )}
          </div>
          <h2 className="font-heading text-3xl font-bold tracking-tight text-balance sm:text-4xl">
            Don&apos;t stop at loops. Build something real.
          </h2>
          <p className="text-lg text-muted-foreground">
            Start with a free beginner course today. Nothing to install.
          </p>
        </div>
        <div className="flex flex-col items-start gap-3">
          <StartCodingButton label="Start learning free" />
          <a
            href="#learn"
            className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
          >
            <ArrowUpIcon className="size-4" />
            See what you&apos;ll learn
          </a>
        </div>
      </div>
    </section>
  );
}

/* Structured data ---------------------------------------------------------------------------- */

/** schema.org graph for the home page: organization, website, the web app itself, and the FAQ. */
function structuredData(): Record<string, unknown> {
  const orgId = absoluteUrl("/#organization");
  const personId = absoluteUrl("/#mentor");
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": orgId,
        name: site.name,
        url: absoluteUrl("/"),
        founder: { "@id": personId },
        logo: absoluteUrl("/icon"),
        email: site.supportEmail,
      },
      {
        "@type": "Person",
        "@id": personId,
        name: MENTOR.name,
        jobTitle: `Founder of ${site.name}`,
        sameAs: [MENTOR.github, MENTOR.linkedin],
      },
      {
        "@type": "WebSite",
        "@id": absoluteUrl("/#website"),
        name: site.name,
        url: absoluteUrl("/"),
        description: site.description,
        inLanguage: "en",
        publisher: { "@id": orgId },
      },
      {
        "@type": "WebApplication",
        name: site.name,
        url: absoluteUrl("/"),
        description: site.description,
        applicationCategory: "EducationalApplication",
        operatingSystem: "Any (runs in a modern web browser)",
        browserRequirements: "Requires JavaScript and a modern web browser.",
        featureList: [
          "Free beginner courses in Python, JavaScript, C and SQL",
          "Learn frontend, backend and APIs, OAuth sign-in, SQL and NoSQL databases",
          "Caching with Redis, background workers, queues and cron jobs",
          "Git and GitHub, Linux basics, SSH and Docker",
          "Going live with CI/CD on AWS, and mobile apps with React Native",
          "Live cohorts with a mentor: Zero to Syntax and Syntax to Server",
          "Every lesson, puzzle and drill comes with an editor in the browser, nothing to install",
          "Logic puzzles and coding drills, checked automatically",
        ],
        publisher: { "@id": orgId },
      },
      {
        "@type": "FAQPage",
        mainEntity: FAQ.map((item) => ({
          "@type": "Question",
          name: item.q,
          acceptedAnswer: {
            "@type": "Answer",
            text: typeof item.a === "string" ? item.a : (item.text ?? ""),
          },
        })),
      },
    ],
  };
}
