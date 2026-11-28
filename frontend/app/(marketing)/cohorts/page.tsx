import type { PaidTier } from "@codefrnd/shared";
import type { Icon } from "@phosphor-icons/react";
import {
  ArrowDownIcon,
  BrainIcon,
  BriefcaseIcon,
  BrowserIcon,
  ChatCircleDotsIcon,
  ChatsCircleIcon,
  CheckCircleIcon,
  CircuitryIcon,
  CloudArrowUpIcon,
  CodeIcon,
  CpuIcon,
  DatabaseIcon,
  FileCodeIcon,
  FilmStripIcon,
  FingerprintIcon,
  GameControllerIcon,
  GitBranchIcon,
  GlobeIcon,
  HammerIcon,
  HandshakeIcon,
  HardDrivesIcon,
  LightningIcon,
  PackageIcon,
  PaperPlaneTiltIcon,
  QueueIcon,
  ReceiptIcon,
  RocketLaunchIcon,
  StackIcon,
  TerminalWindowIcon,
  TreeStructureIcon,
  VideoCameraIcon,
} from "@phosphor-icons/react/ssr";
import type { Metadata } from "next";
import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { ApplyButton, NextBatch } from "@/components/cohorts/next-batch";
import {
  BasicsGraphic,
  CacheGraphic,
  DsaGraphic,
  ServerGraphic,
  ShipGraphic,
} from "@/components/landing/learn-graphics";
import { QueryProvider } from "@/components/query-provider";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { pageMetadata } from "@/lib/seo/metadata";
import { site } from "@/lib/site";
import { cn } from "@/lib/utils";

export const metadata: Metadata = pageMetadata({
  title: "Live cohorts",
  description:
    "Learn live with Piyush in a small batch. Zero to Syntax takes you from your first line of code to solid basics and DSA. Syntax to Server takes you to real systems, one production project and deployment.",
  path: "/cohorts",
});

const stagger = (i: number) => ({ "--i": i }) as CSSProperties;

const TRACK_STYLE: Record<PaidTier, { text: string; soft: string; border: string }> = {
  zs: { text: "text-tier-zs", soft: "bg-tier-zs/10", border: "border-tier-zs/40" },
  ss: { text: "text-tier-ss", soft: "bg-tier-ss/10", border: "border-tier-ss/40" },
};

interface Topic {
  icon: Icon;
  title: string;
  body: string;
}

const TRACKS: {
  tier: PaidTier;
  name: string;
  icon: Icon;
  level: string;
  forYou: string;
  promise: string;
  points: string[];
}[] = [
  {
    tier: "zs",
    name: "Zero to Syntax",
    icon: CodeIcon,
    level: "Beginner · no experience needed",
    forYou: "You're starting coding from scratch, or the basics never really clicked.",
    promise:
      "Understand how computers and the internet work, and write real programs with confidence.",
    points: [
      "How computers, compilers and the internet work",
      "Coding fundamentals and logic building",
      "Basic DSA, step by step",
      "Mini projects to put it together",
    ],
  },
  {
    tier: "ss",
    name: "Syntax to Server",
    icon: RocketLaunchIcon,
    level: "Intermediate · you know the basics",
    forYou:
      "You can write code, and now you want to build and ship real products and crack interviews.",
    promise: "Build a production-grade app from zero and deploy it on a real server.",
    points: [
      "System design, caching and queues",
      "Docker, Linux, CI/CD and AWS",
      "Interview preparation",
      "One full production project per batch",
    ],
  },
];

const ZS_TOPICS: Topic[] = [
  {
    icon: CpuIcon,
    title: "How a computer runs your code",
    body: "Memory, the processor and what really happens when you press Run.",
  },
  {
    icon: FileCodeIcon,
    title: "Compilers and interpreters",
    body: "How the code you write turns into something a machine understands.",
  },
  {
    icon: GlobeIcon,
    title: "How the internet works",
    body: "What happens when you open a website: DNS, servers, HTTP and HTTPS.",
  },
  {
    icon: CodeIcon,
    title: "Coding fundamentals",
    body: "Variables, conditions, loops, functions, arrays and strings, explained simply.",
  },
  {
    icon: BrainIcon,
    title: "Logic building",
    body: "Break any problem into small steps before you write a single line.",
  },
  {
    icon: TreeStructureIcon,
    title: "Basic DSA",
    body: "Searching, sorting, recursion and Big-O, the foundation of every interview.",
  },
  {
    icon: CircuitryIcon,
    title: "Technology around you",
    body: "IoT, apps and websites: how devices talk to each other and to the internet.",
  },
  {
    icon: GitBranchIcon,
    title: "Git basics",
    body: "Save your work properly and share it, the way every developer does.",
  },
  {
    icon: BriefcaseIcon,
    title: "What tech jobs really do",
    body: "Frontend, backend, data and more, so you can pick your path with open eyes.",
  },
  {
    icon: HammerIcon,
    title: "Mini projects",
    body: "Small programs you build yourself, so the ideas stick.",
  },
];

const SS_TOPICS: Topic[] = [
  {
    icon: StackIcon,
    title: "System design",
    body: "How apps that serve millions are planned: the parts, and how they talk.",
  },
  {
    icon: BrowserIcon,
    title: "Frontend systems",
    body: "Real screens with React, talking to an API, fast on any phone.",
  },
  {
    icon: HardDrivesIcon,
    title: "Backend systems",
    body: "APIs, validation, errors and logs: the server behind every app.",
  },
  {
    icon: DatabaseIcon,
    title: "SQL and NoSQL",
    body: "Design tables and documents, and know which one fits the job.",
  },
  {
    icon: LightningIcon,
    title: "Caching",
    body: "Redis on the server and caching in the browser, so the app feels instant.",
  },
  {
    icon: FingerprintIcon,
    title: "Sign-in and OAuth",
    body: "“Sign in with Google”, sessions, tokens and keeping users' data safe.",
  },
  {
    icon: QueueIcon,
    title: "Queues, workers and cron",
    body: "Move slow work into the background, and run jobs on a timer.",
  },
  {
    icon: PackageIcon,
    title: "Docker and Linux",
    body: "Pack your app so it runs anywhere, and find your way around a server.",
  },
  {
    icon: TerminalWindowIcon,
    title: "Servers and SSH",
    body: "Log in to a real machine and run your app on it.",
  },
  {
    icon: RocketLaunchIcon,
    title: "CI/CD pipelines",
    body: "Every change checked and shipped automatically when you push.",
  },
  {
    icon: CloudArrowUpIcon,
    title: "AWS deployment",
    body: "Servers, domains and HTTPS: put your project on the internet for real.",
  },
  {
    icon: ChatsCircleIcon,
    title: "Interview preparation",
    body: "DSA and system design rounds, practised the way companies run them.",
  },
];

const PROJECTS: { icon: Icon; title: string; body: string; parts: string[] }[] = [
  {
    icon: ChatCircleDotsIcon,
    title: "A WhatsApp-style chat app",
    body: "Messages that arrive instantly, read receipts and group chats.",
    parts: ["Real-time messaging", "Sign-in", "Message storage", "Notifications"],
  },
  {
    icon: FilmStripIcon,
    title: "A Netflix-style streaming app",
    body: "Browse, search and stream videos that start playing fast.",
    parts: ["Video streaming", "Caching and CDN", "Search", "Watch history"],
  },
  {
    icon: GameControllerIcon,
    title: "A multiplayer mobile game",
    body: "Players on different phones, in the same game, at the same time.",
    parts: ["React Native", "Game server", "Live state sync", "Leaderboards"],
  },
];

const STEPS: { icon: Icon; title: string; body: string }[] = [
  {
    icon: PaperPlaneTiltIcon,
    title: "Apply",
    body: "Tell us a little about you. It takes two minutes and costs nothing.",
  },
  {
    icon: HandshakeIcon,
    title: "We get in touch",
    body: "We read every application and talk to you, to make sure the track fits.",
  },
  {
    icon: ReceiptIcon,
    title: "Pay to confirm",
    body: "Once reviewed, pay the fee once to confirm your seat. Full refund until it starts.",
  },
  {
    icon: VideoCameraIcon,
    title: "Learn live",
    body: "Join classes from your dashboard, and the track's premium practice opens for you.",
  },
];

const FAQ = [
  {
    q: "Which cohort should I pick?",
    a: "If you've never coded, or the basics still feel shaky, start with Zero to Syntax. If you can already write loops and functions without help and want to build real products, pick Syntax to Server. Not sure? Apply to the one you think fits, and we'll tell you honestly when we talk.",
  },
  {
    q: "How are the classes held?",
    a: "Live on a video call with Piyush, at the times shown for the batch. You join with one click from your dashboard, and you can ask questions as he goes.",
  },
  {
    q: "What do I need?",
    a: "A laptop or desktop with a browser and a steady internet connection. Everything you code runs in your browser, so there's nothing to install.",
  },
  {
    q: "What else do I get besides the classes?",
    a: "The track's premium courses, puzzles and drills, and more room to run your code, until the cohort ends and for some days after. Syntax to Server includes everything in Zero to Syntax.",
  },
  {
    q: "Can I get a refund?",
    a: "Yes. You can get the full fee back yourself, any time before the cohort starts, from Access & purchases in the app.",
  },
];

export default function CohortsPage() {
  return (
    <QueryProvider>
      <Hero />
      <HowItWorks />
      <TrackSection
        tier="zs"
        eyebrow="Track 1 · Beginner"
        title="Zero to Syntax"
        intro="A calm, clear start. You learn how technology actually works and how to think like a programmer, before you ever worry about frameworks."
        topics={ZS_TOPICS}
        highlights={[
          {
            graphic: <BasicsGraphic />,
            title: "The basics, without the confusion",
            body: "Every idea is explained in plain words, shown live, and practised right away in the editor, until it makes sense.",
          },
          {
            graphic: <DsaGraphic />,
            title: "Logic first, then DSA",
            body: "You learn to solve problems step by step, then the data structures and algorithms every interview starts with.",
          },
        ]}
      />
      <TrackSection
        tier="ss"
        eyebrow="Track 2 · Intermediate"
        title="Syntax to Server"
        intro="Real development, the way companies do it. You design systems, build the frontend and backend, and put the whole thing on a real server."
        topics={SS_TOPICS}
        highlights={[
          {
            graphic: <ShipGraphic />,
            title: "From your laptop to the internet",
            body: "Set up CI/CD so every push is checked and deployed to AWS automatically, like a real team.",
          },
          {
            graphic: <ServerGraphic />,
            title: "Servers stop being scary",
            body: "Linux, SSH and Docker, hands on. You'll run and fix your own app on a real machine.",
          },
          {
            graphic: <CacheGraphic />,
            title: "Built to be fast",
            body: "Caching, queues and good database design: what makes an app hold up when lots of people use it.",
          },
        ]}
      >
        <Projects />
      </TrackSection>
      <Mentor />
      <Faq />
    </QueryProvider>
  );
}

function Hero() {
  return (
    <section className="mx-auto w-full max-w-6xl px-4 pt-16 pb-16 sm:px-6 sm:pt-24">
      <div className="mx-auto max-w-3xl space-y-5 text-center">
        <span className="inline-flex items-center gap-2 rounded-full border bg-card px-3 py-1 text-sm text-muted-foreground">
          <span className="relative flex size-2">
            <span className="absolute inset-0 rounded-full bg-success motion-safe:animate-ping-soft" />
            <span className="relative size-2 rounded-full bg-success" />
          </span>
          Live cohorts with Piyush
        </span>
        <h1 className="font-heading text-4xl font-bold tracking-tight text-balance sm:text-5xl">
          Learn live, in a small batch, from your first line of code to a{" "}
          <span className="text-highlight">real server</span>.
        </h1>
        <p className="text-lg text-pretty text-muted-foreground">
          Two tracks, one after the other. Pick where you are today: we&apos;ll take you from there.
        </p>
      </div>

      <div className="mt-12 grid gap-5 md:grid-cols-2">
        {TRACKS.map((track, i) => {
          const style = TRACK_STYLE[track.tier];
          return (
            <article
              key={track.tier}
              className={cn(
                "reveal-stagger flex flex-col gap-5 rounded-3xl border bg-card p-6 sm:p-8",
                style.border,
              )}
              style={stagger(i)}
            >
              <div className="flex items-center gap-3">
                <span
                  className={cn("flex size-12 items-center justify-center rounded-2xl", style.soft)}
                >
                  <track.icon weight="fill" className={cn("size-6", style.text)} />
                </span>
                <div>
                  <h2 className="font-heading text-2xl font-bold tracking-tight">{track.name}</h2>
                  <p className="text-sm text-muted-foreground">{track.level}</p>
                </div>
              </div>
              <p className="text-pretty">
                <span className="font-medium">For you if: </span>
                <span className="text-muted-foreground">{track.forYou}</span>
              </p>
              <ul className="space-y-2.5">
                {track.points.map((point) => (
                  <li key={point} className="flex items-start gap-2.5">
                    <CheckCircleIcon
                      weight="fill"
                      className={cn("mt-0.5 size-5 shrink-0", style.text)}
                    />
                    {point}
                  </li>
                ))}
              </ul>
              <p className={cn("rounded-2xl px-4 py-3 text-sm font-medium", style.soft)}>
                {track.promise}
              </p>
              <div className="mt-auto flex flex-wrap gap-3">
                <ApplyButton tier={track.tier} />
                <a
                  href={`#${track.tier}`}
                  className="inline-flex items-center gap-1.5 self-center text-sm text-muted-foreground hover:text-foreground"
                >
                  What you&apos;ll learn
                  <ArrowDownIcon className="size-4" />
                </a>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

function HowItWorks() {
  return (
    <section className="border-y bg-muted/30 py-16">
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
        <h2 className="reveal mb-10 text-center font-heading text-2xl font-bold tracking-tight sm:text-3xl">
          How joining works
        </h2>
        <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map(({ icon: StepIcon, title, body }, i) => (
            <li
              key={title}
              className="reveal-stagger relative flex flex-col gap-3 rounded-3xl border bg-card p-6"
              style={stagger(i)}
            >
              <div className="flex items-center justify-between">
                <span className="flex size-11 items-center justify-center rounded-2xl bg-highlight/10 text-highlight">
                  <StepIcon className="size-5" />
                </span>
                <span className="font-mono text-xs text-muted-foreground">0{i + 1}</span>
              </div>
              <h3 className="font-heading text-lg font-semibold">{title}</h3>
              <p className="text-sm text-pretty text-muted-foreground">{body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function TrackSection({
  tier,
  eyebrow,
  title,
  intro,
  topics,
  highlights,
  children,
}: {
  tier: PaidTier;
  eyebrow: string;
  title: string;
  intro: string;
  topics: Topic[];
  highlights: { graphic: ReactNode; title: string; body: string }[];
  children?: ReactNode;
}) {
  const style = TRACK_STYLE[tier];
  return (
    <section id={tier} className="scroll-mt-16 border-t py-20 sm:py-28">
      <div className="mx-auto w-full max-w-6xl space-y-14 px-4 sm:px-6">
        <div className="reveal max-w-2xl space-y-3">
          <p className={cn("text-sm font-medium tracking-wide uppercase", style.text)}>{eyebrow}</p>
          <h2 className="font-heading text-3xl font-bold tracking-tight sm:text-4xl">{title}</h2>
          <p className="text-lg text-pretty text-muted-foreground">{intro}</p>
        </div>

        <NextBatch tier={tier} />

        <div className="space-y-6">
          <h3 className="reveal font-heading text-xl font-semibold">What you&apos;ll learn</h3>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {topics.map(({ icon: TopicIcon, title: name, body }, i) => (
              <li
                key={name}
                className="reveal-stagger flex gap-4 rounded-2xl border bg-card p-5 transition-colors hover:border-ring"
                style={stagger(i % 3)}
              >
                <span
                  className={cn(
                    "flex size-10 shrink-0 items-center justify-center rounded-xl",
                    style.soft,
                  )}
                >
                  <TopicIcon className={cn("size-5", style.text)} />
                </span>
                <span className="space-y-1">
                  <span className="block font-medium">{name}</span>
                  <span className="block text-sm text-pretty text-muted-foreground">{body}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>

        <ol className="space-y-16 sm:space-y-20">
          {highlights.map((highlight, i) => (
            <li key={highlight.title} className="grid items-center gap-8 md:grid-cols-2 md:gap-14">
              <div className={cn("reveal", i % 2 === 1 && "md:order-2")}>{highlight.graphic}</div>
              <div className="reveal space-y-3">
                <h3 className="font-heading text-2xl font-bold tracking-tight">
                  {highlight.title}
                </h3>
                <p className="max-w-md text-lg text-pretty text-muted-foreground">
                  {highlight.body}
                </p>
              </div>
            </li>
          ))}
        </ol>

        {children}
      </div>
    </section>
  );
}

function Projects() {
  return (
    <div className="space-y-6">
      <div className="reveal max-w-2xl space-y-2">
        <h3 className="font-heading text-2xl font-bold tracking-tight">
          One real project, from zero to deployed
        </h3>
        <p className="text-pretty text-muted-foreground">
          Each batch builds one of these together, production grade: designed, built, tested and
          running on a real server by the end. The next batch&apos;s project is shown above.
        </p>
      </div>
      <ul className="grid gap-4 md:grid-cols-3">
        {PROJECTS.map(({ icon: ProjectIcon, title, body, parts }, i) => (
          <li
            key={title}
            className="reveal-stagger flex flex-col gap-4 rounded-3xl border bg-card p-6"
            style={stagger(i)}
          >
            <span className="flex size-12 items-center justify-center rounded-2xl bg-tier-ss/10 text-tier-ss motion-safe:animate-float">
              <ProjectIcon weight="fill" className="size-6" />
            </span>
            <div className="space-y-1.5">
              <h4 className="font-heading text-lg font-semibold">{title}</h4>
              <p className="text-sm text-pretty text-muted-foreground">{body}</p>
            </div>
            <ul className="mt-auto flex flex-wrap gap-1.5">
              {parts.map((part) => (
                <li key={part} className="rounded-full border px-2.5 py-0.5 text-xs">
                  {part}
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Mentor() {
  return (
    <section className="border-t py-16">
      <div className="reveal mx-auto flex w-full max-w-4xl flex-col items-center gap-5 px-4 text-center sm:px-6">
        <span className="flex size-16 items-center justify-center rounded-2xl bg-primary font-heading text-2xl font-bold text-primary-foreground">
          PC
        </span>
        <h2 className="font-heading text-2xl font-bold tracking-tight sm:text-3xl">
          Taught live by Piyush Choudhary
        </h2>
        <p className="max-w-2xl text-lg text-pretty text-muted-foreground">
          The founder of {site.name}, with more than 4 years in tech building products for clients
          and startups. Every class is his, and so is every answer.
        </p>
        <Link href="/#mentor" className="text-sm font-medium text-highlight hover:underline">
          More about Piyush
        </Link>
      </div>
    </section>
  );
}

function Faq() {
  return (
    <section className="border-t py-20">
      <div className="mx-auto w-full max-w-3xl space-y-6 px-4 sm:px-6">
        <h2 className="font-heading text-2xl font-bold tracking-tight">Questions</h2>
        <Accordion>
          {FAQ.map(({ q, a }) => (
            <AccordionItem key={q} value={q}>
              <AccordionTrigger className="text-left text-base">{q}</AccordionTrigger>
              <AccordionContent className="text-pretty text-muted-foreground">{a}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}
