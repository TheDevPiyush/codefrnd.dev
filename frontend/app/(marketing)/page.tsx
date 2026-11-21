import { LANGUAGE_LIST } from "@codefrnd/shared";
import type { Icon } from "@phosphor-icons/react";
import {
  ArrowRightIcon,
  BrowserIcon,
  BugIcon,
  ChalkboardTeacherIcon,
  CheckCircleIcon,
  CodeIcon,
  DevicesIcon,
  DownloadSimpleIcon,
  GearSixIcon,
  LifebuoyIcon,
  LockSimpleIcon,
  PlayIcon,
  PuzzlePieceIcon,
  StudentIcon,
  TargetIcon,
  TerminalWindowIcon,
  TranslateIcon,
  UserCircleIcon,
  WrenchIcon,
  XCircleIcon,
} from "@phosphor-icons/react/ssr";
import type { Metadata } from "next";
import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { CodePreview } from "@/components/landing/code-preview";
import {
  DevicesGraphic,
  FilesGraphic,
  LevelUpGraphic,
  PickLanguageGraphic,
  PracticeGraphic,
  SandboxGraphic,
  SyncGraphic,
  WriteRunGraphic,
  ZeroSetupGraphic,
} from "@/components/landing/graphics";
import { StartCodingButton } from "@/components/landing/hero-actions";
import { LanguageIcon } from "@/components/language-icon";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { JsonLd } from "@/lib/seo/json-ld";
import { pageMetadata } from "@/lib/seo/metadata";
import { absoluteUrl, site } from "@/lib/site";
import { cn } from "@/lib/utils";

const LANGUAGE_COUNT = LANGUAGE_LIST.length;
const LANGUAGE_NAMES = new Intl.ListFormat("en", { type: "conjunction" }).format(
  LANGUAGE_LIST.map((lang) => lang.label),
);

/** `--i` drives the stagger offset of the scroll-driven `.reveal-*` classes. */
const stagger = (i: number) => ({ "--i": i }) as CSSProperties;

export const metadata: Metadata = pageMetadata({ description: site.description, path: "/" });

export default function LandingPage() {
  return (
    <>
      <JsonLd data={structuredData()} />
      <Hero />
      <Stats />
      <SkipTheSetup />
      <Features />
      <Languages />
      <HowItWorks />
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

function Hero() {
  return (
    <section className="mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-12 px-4 pt-16 pb-20 sm:px-6 sm:pt-24 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-16 lg:pb-28">
      <div className="flex min-w-0 flex-col gap-6">
        <h1
          className={cn(
            enter,
            "font-heading text-4xl font-bold tracking-tight text-balance sm:text-5xl lg:text-6xl",
          )}
        >
          <span className="text-highlight">Practice coding</span> in your browser. Nothing to
          install.
        </h1>
        <p
          className={cn(
            enter,
            "max-w-xl text-lg text-pretty text-muted-foreground motion-safe:delay-100",
          )}
        >
          Write and run code in {LANGUAGE_COUNT} mainstream languages, then solve beginner to
          intermediate problems, all from a single browser tab. No compilers, no setup, no waiting.
        </p>
        <div className={cn(enter, "flex flex-wrap gap-3 motion-safe:delay-200")}>
          <StartCodingButton />
          <Button size="lg" variant="outline" nativeButton={false} render={<a href="#languages" />}>
            See languages
          </Button>
        </div>
        <ul
          className={cn(
            enter,
            "flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted-foreground motion-safe:delay-300",
          )}
        >
          {["No installation", "Runs on any modern browser", "Sign in with GitHub or email"].map(
            (item) => (
              <li key={item} className="flex items-center gap-1.5">
                <CheckCircleIcon weight="fill" className="size-4 text-success" />
                {item}
              </li>
            ),
          )}
        </ul>
      </div>

      <div
        className={cn(
          enter,
          "min-w-0 motion-safe:delay-300 motion-safe:duration-1000 motion-safe:slide-in-from-bottom-8",
        )}
      >
        <CodePreview />
      </div>
    </section>
  );
}

function Stats() {
  const stats: { icon: Icon; value: string; label: string }[] = [
    { icon: TranslateIcon, value: String(LANGUAGE_COUNT), label: "languages ready to run" },
    { icon: DownloadSimpleIcon, value: "0", label: "things to install" },
    { icon: BrowserIcon, value: "1", label: "browser tab is all it takes" },
  ];
  return (
    <section aria-label="At a glance" className="border-y">
      <dl className="mx-auto grid w-full max-w-6xl divide-y px-4 sm:grid-cols-3 sm:divide-x sm:divide-y-0 sm:px-6">
        {stats.map(({ icon: StatIcon, value, label }, i) => (
          <div
            key={label}
            className="reveal-stagger flex items-center gap-4 py-8 sm:px-8 sm:first:pl-0"
            style={stagger(i)}
          >
            <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-secondary text-secondary-foreground">
              <StatIcon className="size-6" />
            </div>
            <div className="flex flex-col">
              <dt className="order-2 text-sm text-muted-foreground">{label}</dt>
              <dd className="order-1 font-heading text-4xl font-bold tracking-tight">{value}</dd>
            </div>
          </div>
        ))}
      </dl>
    </section>
  );
}

/* ----------------------------------------------------------------------------------------- */

function Section({
  id,
  title,
  intro,
  children,
  className,
}: {
  id?: string;
  title: string;
  intro?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section id={id} className={cn("py-20 sm:py-28", className)}>
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
        <div className="reveal mb-12 max-w-2xl space-y-3">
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

function IconBadge({ icon: BadgeIcon, className }: { icon: Icon; className?: string }) {
  return (
    <div
      className={cn(
        "flex size-10 shrink-0 items-center justify-center rounded-2xl bg-secondary text-secondary-foreground",
        className,
      )}
    >
      <BadgeIcon className="size-5" />
    </div>
  );
}

/* Skip the setup: local setup vs CodeFrnd ------------------------------------------------- */

const LOCAL_STEPS: { icon: Icon; label: string }[] = [
  { icon: DownloadSimpleIcon, label: "Download and install the compiler or interpreter" },
  { icon: GearSixIcon, label: "Configure PATH and environment variables" },
  { icon: CodeIcon, label: "Install an editor or IDE" },
  { icon: PuzzlePieceIcon, label: "Add language extensions and plugins" },
  { icon: BugIcon, label: "Debug version conflicts and errors" },
  { icon: WrenchIcon, label: "Repeat for every new language" },
];

const CODEFRND_STEPS: { icon: Icon; label: string }[] = [
  { icon: BrowserIcon, label: "Open CodeFrnd in your browser" },
  { icon: CodeIcon, label: "Write your code" },
  { icon: PlayIcon, label: "Hit Run" },
];

function SkipTheSetup() {
  return (
    <Section
      title="Skip the setup. Start with the code."
      intro="Getting a language running on your own machine can take longer than writing your first program. CodeFrnd removes that whole step."
    >
      <div className="grid gap-4 md:grid-cols-2">
        {/* Local setup */}
        <div className="reveal flex flex-col rounded-3xl border bg-card p-6 sm:p-8">
          <div className="mb-6 flex items-center justify-between gap-3">
            <h3 className="font-heading text-lg font-semibold">Setting up locally</h3>
            <span className="rounded-full bg-muted px-2.5 py-1 text-xs text-muted-foreground">
              {LOCAL_STEPS.length} steps
            </span>
          </div>
          <ol className="flex-1 space-y-3">
            {LOCAL_STEPS.map(({ icon: StepIcon, label }, i) => (
              <li
                key={label}
                className="reveal-stagger flex items-center gap-3 text-sm text-muted-foreground"
                style={stagger(i)}
              >
                <StepIcon className="size-4 shrink-0" />
                <span className="flex-1">{label}</span>
                <XCircleIcon weight="fill" className="size-4 shrink-0 text-destructive/70" />
              </li>
            ))}
          </ol>
          <StepBar steps={LOCAL_STEPS.length} total={LOCAL_STEPS.length} muted />
        </div>

        {/* CodeFrnd */}
        <div className="reveal flex flex-col rounded-3xl border border-highlight/30 bg-card p-6 sm:p-8">
          <div className="mb-6 flex items-center justify-between gap-3">
            <h3 className="font-heading text-lg font-semibold">With {site.name}</h3>
            <span className="rounded-full bg-highlight/10 px-2.5 py-1 text-xs text-highlight">
              Ready in seconds
            </span>
          </div>
          <ol className="flex-1 space-y-3">
            {CODEFRND_STEPS.map(({ icon: StepIcon, label }, i) => (
              <li
                key={label}
                className="reveal-stagger flex items-center gap-3 text-sm"
                style={stagger(i)}
              >
                <StepIcon className="size-4 shrink-0 text-highlight" />
                <span className="flex-1">{label}</span>
                <CheckCircleIcon weight="fill" className="size-4 shrink-0 text-success" />
              </li>
            ))}
          </ol>
          <StepBar
            steps={1}
            total={LOCAL_STEPS.length}
            label="1 step before your first line of code"
          />
        </div>
      </div>
    </Section>
  );
}

/** Horizontal bar comparing "steps before you can code". */
function StepBar({
  steps,
  total,
  muted,
  label = `${steps} steps before your first line of code`,
}: {
  steps: number;
  total: number;
  muted?: boolean;
  label?: string;
}) {
  return (
    <div className="mt-8 space-y-2">
      <div className="flex gap-1">
        {Array.from({ length: total }, (_, i) => (
          <div
            key={i}
            className={cn(
              "reveal-grow-x h-2 flex-1 rounded-full",
              i < steps ? (muted ? "bg-muted-foreground/40" : "bg-highlight") : "bg-muted",
            )}
            style={stagger(i)}
          />
        ))}
      </div>
      <p className="text-xs text-muted-foreground">{label}</p>
    </div>
  );
}

/* Features ---------------------------------------------------------------------------------- */

const FEATURES: { graphic: ReactNode; title: string; body: string }[] = [
  {
    graphic: <ZeroSetupGraphic />,
    title: "Zero setup",
    body: "No compilers, SDKs or PATH variables to fight with. Open CodeFrnd and you're writing code in seconds.",
  },
  {
    graphic: <SandboxGraphic />,
    title: "Real runtimes, safely sandboxed",
    body: "Your code runs on the real language runtimes in an isolated sandbox. Real output, real errors, nothing simulated.",
  },
  {
    graphic: <PracticeGraphic />,
    title: "Practice problems",
    body: "Work through beginner to intermediate coding questions and build problem-solving skills one step at a time.",
  },
  {
    graphic: <FilesGraphic />,
    title: "Projects with real files",
    body: "Organise code into files and folders like a real project, not just a single scratch box.",
  },
  {
    graphic: <DevicesGraphic />,
    title: "Works on any computer",
    body: "Chromebook, school lab or a borrowed laptop: if it has a modern browser, it can run CodeFrnd.",
  },
  {
    graphic: <SyncGraphic />,
    title: "Pick up where you left off",
    body: "Sign in with GitHub or a one-time email code. Your work stays with your account, not one machine.",
  },
];

function GraphicCard({
  graphic,
  title,
  children,
  eyebrow,
}: {
  graphic: ReactNode;
  title: string;
  children: ReactNode;
  eyebrow?: string;
}) {
  return (
    <div className="reveal flex w-full flex-col overflow-hidden rounded-3xl border bg-card transition-colors hover:border-ring">
      {graphic}
      <div className="flex flex-col gap-2 p-6">
        {eyebrow && <span className="font-mono text-xs text-muted-foreground">{eyebrow}</span>}
        <h3 className="font-heading text-lg font-semibold">{title}</h3>
        <p className="text-pretty text-muted-foreground">{children}</p>
      </div>
    </div>
  );
}

function Features() {
  return (
    <Section
      id="features"
      title="Everything you need to start coding"
      intro="CodeFrnd takes care of the setup so you can spend your time on the part that matters: writing code and getting better at it."
      className="border-t"
    >
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {FEATURES.map((feature) => (
          <GraphicCard key={feature.title} graphic={feature.graphic} title={feature.title}>
            {feature.body}
          </GraphicCard>
        ))}
      </div>
    </Section>
  );
}

/* Languages --------------------------------------------------------------------------------- */

function Languages() {
  return (
    <Section
      id="languages"
      title={`${LANGUAGE_COUNT} languages, ready when you are`}
      intro="The mainstream languages used in classrooms, interviews and real projects. More environments are on the way."
      className="border-t"
    >
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {LANGUAGE_LIST.map((lang, i) => (
          <li
            key={lang.id}
            className="reveal-stagger group flex flex-col gap-4 rounded-2xl border bg-card p-5 transition-[border-color,translate] duration-300 hover:-translate-y-0.5 hover:border-ring"
            style={stagger(i)}
          >
            <div className="flex size-11 items-center justify-center rounded-xl bg-secondary text-secondary-foreground transition-colors duration-300 group-hover:bg-primary group-hover:text-primary-foreground">
              <LanguageIcon language={lang.id} className="size-6" />
            </div>
            <div className="flex flex-col gap-1">
              <span className="font-heading text-lg font-semibold">{lang.label}</span>
              <span className="font-mono text-xs text-muted-foreground">
                {lang.extensions.map((ext) => `.${ext}`).join(" ")}
              </span>
            </div>
          </li>
        ))}
        <li
          className="reveal-stagger flex flex-col gap-4 rounded-2xl border border-dashed p-5 text-muted-foreground"
          style={stagger(LANGUAGE_COUNT)}
        >
          <div className="flex size-11 items-center justify-center rounded-xl border border-dashed">
            <span className="text-xl leading-none">+</span>
          </div>
          <div className="flex flex-col gap-1">
            <span className="font-heading text-lg font-semibold">More soon</span>
            <span className="text-xs">New environments are added regularly</span>
          </div>
        </li>
      </ul>
    </Section>
  );
}

/* How it works ------------------------------------------------------------------------------ */

const STEPS: { graphic: ReactNode; title: string; body: string }[] = [
  {
    graphic: <PickLanguageGraphic />,
    title: "Pick a language",
    body: `Choose from ${LANGUAGE_NAMES}. A ready-to-run starter file opens instantly.`,
  },
  {
    graphic: <WriteRunGraphic />,
    title: "Write and run",
    body: "Edit in a proper code editor and hit Run. Output and errors show up right next to your code.",
  },
  {
    graphic: <LevelUpGraphic />,
    title: "Practice and level up",
    body: "Take on beginner to intermediate problems and keep sharpening your skills as you go.",
  },
];

function HowItWorks() {
  return (
    <Section
      id="how-it-works"
      title="From zero to running code in under a minute"
      className="border-t"
    >
      <ol className="grid gap-4 md:grid-cols-3">
        {STEPS.map((step, i) => (
          <li key={step.title} className="relative flex">
            <GraphicCard
              graphic={step.graphic}
              title={step.title}
              eyebrow={`Step ${String(i + 1).padStart(2, "0")}`}
            >
              {step.body}
            </GraphicCard>
            {/* Arrow to the next step on wide screens. */}
            {i < STEPS.length - 1 && (
              <div
                aria-hidden
                className="absolute top-26 -right-2 z-10 hidden size-8 translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border bg-background text-muted-foreground md:flex"
              >
                <ArrowRightIcon className="size-4" />
              </div>
            )}
          </li>
        ))}
      </ol>
    </Section>
  );
}

/* Audience ---------------------------------------------------------------------------------- */

const AUDIENCE: { icon: Icon; title: string; body: string }[] = [
  {
    icon: StudentIcon,
    title: "Students and beginners",
    body: "Learn your first language without getting stuck on installation. Focus on concepts, not configuration.",
  },
  {
    icon: ChalkboardTeacherIcon,
    title: "Teachers and classrooms",
    body: "Every student gets the same working environment on any lab machine, with nothing for IT to install.",
  },
  {
    icon: TargetIcon,
    title: "Self-learners and interview prep",
    body: "Keep your problem-solving sharp with regular practice, in whichever language you're preparing in.",
  },
  {
    icon: TerminalWindowIcon,
    title: "Anyone switching languages",
    body: "Curious about Go or Rust? Try it right now instead of spending an evening setting up a toolchain.",
  },
];

function Audience() {
  return (
    <Section title="Built for people learning to code" className="border-t">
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
    icon: DownloadSimpleIcon,
    q: "Do I need to install anything?",
    a: "No. Everything runs in your browser and on our servers. You don't need a compiler, an interpreter, an IDE or any plugins.",
  },
  {
    icon: TranslateIcon,
    q: "Which languages are supported?",
    a: `Right now: ${LANGUAGE_NAMES}. We're adding more environments regularly.`,
  },
  {
    icon: TargetIcon,
    q: "What level are the practice problems?",
    a: "Beginner to intermediate. They're designed to build fundamentals first (loops, strings, arrays, functions) and then grow into classic problem-solving questions.",
  },
  {
    icon: UserCircleIcon,
    q: "Do I need an account?",
    a: "You can look around without one. Sign in with GitHub or with a one-time code sent to your email (no password to remember) to save your work and track your progress.",
  },
  {
    icon: LockSimpleIcon,
    q: "Is my code private?",
    text: "Your projects are private by default, and code runs in an isolated sandbox. See the privacy policy for details.",
    a: (
      <>
        Your projects are private by default, and code runs in an isolated sandbox. Read the{" "}
        <Link href="/privacy-policy" className={linkClass}>
          privacy policy
        </Link>{" "}
        for the details.
      </>
    ),
  },
  {
    icon: DevicesIcon,
    q: "Which devices does it work on?",
    a: "Any computer with an up-to-date browser such as Chrome, Edge, Firefox or Safari, including Chromebooks. Phones and tablets can open it too, but a keyboard makes coding much nicer.",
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
    <Section id="faq" title="Frequently asked questions" className="border-t">
      <Accordion className="reveal max-w-3xl">
        {FAQ.map(({ icon: QuestionIcon, q, a }) => (
          <AccordionItem key={q} value={q}>
            <AccordionTrigger className="text-left text-base">
              <span className="flex items-center gap-3">
                <QuestionIcon className="size-5 shrink-0 text-muted-foreground" />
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
            {LANGUAGE_LIST.slice(0, 5).map((lang) => (
              <div
                key={lang.id}
                className="flex size-10 items-center justify-center rounded-full border-2 border-background bg-secondary text-secondary-foreground"
              >
                <LanguageIcon language={lang.id} className="size-5" />
              </div>
            ))}
            <div className="flex size-10 items-center justify-center rounded-full border-2 border-background bg-muted text-xs font-medium text-muted-foreground">
              +{LANGUAGE_COUNT - 5}
            </div>
          </div>
          <h2 className="font-heading text-3xl font-bold tracking-tight text-balance sm:text-4xl">
            Your next line of code is one tab away.
          </h2>
          <p className="text-lg text-muted-foreground">
            No downloads, no setup. Just open {site.name} and start.
          </p>
        </div>
        <StartCodingButton label="Start coding now" />
      </div>
    </section>
  );
}

/* Structured data ---------------------------------------------------------------------------- */

/** schema.org graph for the home page: organization, website, the web app itself, and the FAQ. */
function structuredData(): Record<string, unknown> {
  const orgId = absoluteUrl("/#organization");
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": orgId,
        name: site.name,
        url: absoluteUrl("/"),
        logo: absoluteUrl("/icon"),
        email: site.supportEmail,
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
          `Run code in ${LANGUAGE_NAMES} without installing anything`,
          "Beginner to intermediate coding practice problems",
          "Projects with multiple files and folders",
          "Sign in with GitHub or a one-time email code",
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
