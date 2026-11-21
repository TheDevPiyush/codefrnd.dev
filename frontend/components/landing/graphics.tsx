/**
 * Small illustrative graphics for the landing page. Server components built from theme tokens and
 * CSS animations only (no JS): looping effects use `motion-safe:animate-*`, one-shot effects use
 * the scroll-driven `.reveal-*` classes from globals.css.
 */
import { LANGUAGE_LIST } from "@codefrnd/shared";
import {
  BrowserIcon,
  CheckCircleIcon,
  CircleIcon,
  CloudCheckIcon,
  CodeIcon,
  DesktopIcon,
  DeviceTabletIcon,
  FileCodeIcon,
  FileTextIcon,
  FolderOpenIcon,
  LaptopIcon,
  PlayIcon,
  ShieldCheckIcon,
  TerminalWindowIcon,
  TrophyIcon,
  XIcon,
} from "@phosphor-icons/react/ssr";
import type { CSSProperties, ReactNode } from "react";
import { LanguageIcon } from "@/components/language-icon";
import { cn } from "@/lib/utils";

/** `--i` drives the stagger offset of `.reveal-stagger` / `.reveal-grow-*`. */
const stagger = (i: number) => ({ "--i": i }) as CSSProperties;

/** The panel a graphic sits in, at the top of a card. */
export function GraphicFrame({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      aria-hidden
      className={cn(
        "relative flex h-52 items-center justify-center overflow-hidden border-b bg-muted/40 p-6",
        className,
      )}
    >
      {children}
    </div>
  );
}

/* ------------------------------------------------------------------------------------------ */
/* Features                                                                                    */
/* ------------------------------------------------------------------------------------------ */

const SETUP_STEPS = ["download installer", "edit PATH variables", "install IDE + plugins"];

/** Install steps get struck through, then "open CodeFrnd" appears. */
export function ZeroSetupGraphic() {
  return (
    <GraphicFrame>
      <div className="w-full max-w-60 space-y-2 font-mono text-xs">
        {SETUP_STEPS.map((step, i) => (
          <div key={step} className="flex items-center gap-2 text-muted-foreground">
            <XIcon className="size-3.5 text-destructive" />
            <span className="relative">
              {step}
              <span
                className="reveal-grow-x absolute inset-x-0 top-1/2 h-px bg-muted-foreground"
                style={stagger(i)}
              />
            </span>
          </div>
        ))}
        <div
          className="reveal-stagger flex items-center gap-2 pt-1 text-foreground"
          style={stagger(4)}
        >
          <CheckCircleIcon weight="fill" className="size-3.5 text-success" />
          open CodeFrnd
          <span className="h-3.5 w-1.5 bg-foreground motion-safe:animate-blink" />
        </div>
      </div>
    </GraphicFrame>
  );
}

function FlowNode({ icon, label, accent }: { icon: ReactNode; label: string; accent?: boolean }) {
  return (
    <div className="flex flex-col items-center gap-2">
      <div
        className={cn(
          "flex size-11 items-center justify-center rounded-2xl border bg-background",
          accent && "border-highlight/40 text-highlight",
        )}
      >
        {icon}
      </div>
      <span className="text-[11px] text-muted-foreground">{label}</span>
    </div>
  );
}

/** A dot travelling along a dashed line. */
function FlowLine({ delay = "0s" }: { delay?: string }) {
  return (
    <div className="@container relative mb-6 h-px flex-1 border-t border-dashed border-border">
      <span
        className="absolute -top-[3px] left-0 size-1.5 rounded-full bg-highlight opacity-0 motion-safe:animate-travel"
        style={{ animationDelay: delay }}
      />
    </div>
  );
}

/** Code → sandbox → output. */
export function SandboxGraphic() {
  return (
    <GraphicFrame>
      <div className="flex w-full max-w-72 items-center gap-2">
        <FlowNode icon={<CodeIcon className="size-5" />} label="your code" />
        <FlowLine />
        <FlowNode
          icon={<ShieldCheckIcon weight="fill" className="size-5" />}
          label="sandbox"
          accent
        />
        <FlowLine delay="1.4s" />
        <FlowNode icon={<TerminalWindowIcon className="size-5" />} label="output" />
      </div>
    </GraphicFrame>
  );
}

const PROBLEMS = [
  { title: "Reverse a string", level: "Easy", done: true },
  { title: "FizzBuzz", level: "Easy", done: true },
  { title: "Two sum", level: "Medium", done: false },
];

/** A short problem list with a progress bar that fills on scroll. */
export function PracticeGraphic() {
  return (
    <GraphicFrame>
      <div className="w-full max-w-64 space-y-2.5 text-xs">
        {PROBLEMS.map((problem, i) => (
          <div
            key={problem.title}
            className="reveal-stagger flex items-center gap-2 rounded-xl border bg-background px-3 py-2"
            style={stagger(i)}
          >
            {problem.done ? (
              <CheckCircleIcon weight="fill" className="size-4 text-success" />
            ) : (
              <CircleIcon className="size-4 text-muted-foreground" />
            )}
            <span className="flex-1 truncate">{problem.title}</span>
            <span
              className={cn(
                "rounded-full px-2 py-0.5 text-[10px] font-medium",
                problem.level === "Easy"
                  ? "bg-success/15 text-success"
                  : "bg-warning/15 text-warning",
              )}
            >
              {problem.level}
            </span>
          </div>
        ))}
        <div className="flex items-center gap-2 pt-1 text-[11px] text-muted-foreground">
          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
            <div
              className="reveal-grow-x h-full w-2/3 rounded-full bg-highlight"
              style={stagger(3)}
            />
          </div>
          2 / 3 solved
        </div>
      </div>
    </GraphicFrame>
  );
}

const TREE: { name: string; depth: number; kind: "folder" | "code" | "text"; active?: boolean }[] =
  [
    { name: "my-project", depth: 0, kind: "folder" },
    { name: "src", depth: 1, kind: "folder" },
    { name: "main.py", depth: 2, kind: "code", active: true },
    { name: "utils.py", depth: 2, kind: "code" },
    { name: "README.md", depth: 1, kind: "text" },
  ];

/** A file tree that unfolds item by item. */
export function FilesGraphic() {
  return (
    <GraphicFrame>
      <div className="w-full max-w-56 rounded-2xl border bg-background p-2 font-mono text-xs">
        {TREE.map((node, i) => {
          const Icon =
            node.kind === "folder"
              ? FolderOpenIcon
              : node.kind === "code"
                ? FileCodeIcon
                : FileTextIcon;
          return (
            <div
              key={node.name}
              className={cn(
                "reveal-stagger flex items-center gap-1.5 rounded-lg px-2 py-1",
                node.active ? "bg-secondary text-secondary-foreground" : "text-muted-foreground",
              )}
              style={{ ...stagger(i), paddingLeft: `${0.5 + node.depth * 0.875}rem` }}
            >
              <Icon
                weight={node.kind === "folder" ? "fill" : "regular"}
                className={cn("size-3.5", node.kind === "folder" && "text-highlight")}
              />
              {node.name}
              {node.active && (
                <span className="ml-auto h-3 w-1 bg-foreground motion-safe:animate-blink" />
              )}
            </div>
          );
        })}
      </div>
    </GraphicFrame>
  );
}

const DEVICES = [
  { Icon: LaptopIcon, label: "Laptop", delay: "0s" },
  { Icon: DesktopIcon, label: "Lab PC", delay: "0.6s" },
  { Icon: DeviceTabletIcon, label: "Tablet", delay: "1.2s" },
];

/** Different devices, one browser. */
export function DevicesGraphic() {
  return (
    <GraphicFrame>
      <div className="flex flex-col items-center gap-4">
        <div className="flex items-end gap-6">
          {DEVICES.map(({ Icon, label, delay }) => (
            <div key={label} className="flex flex-col items-center gap-1.5">
              <Icon
                className="size-9 text-foreground motion-safe:animate-float"
                style={{ animationDelay: delay }}
              />
              <span className="text-[11px] text-muted-foreground">{label}</span>
            </div>
          ))}
        </div>
        <div className="flex items-center gap-2 rounded-full border bg-background px-3 py-1 text-[11px] text-muted-foreground">
          <BrowserIcon className="size-3.5 text-highlight" />
          Just a modern browser
        </div>
      </div>
    </GraphicFrame>
  );
}

/** A "saved" status card with a live dot. */
export function SyncGraphic() {
  return (
    <GraphicFrame>
      <div className="flex flex-col items-center gap-3">
        <CloudCheckIcon weight="fill" className="size-9 text-highlight motion-safe:animate-float" />
        <div className="w-60 space-y-2 rounded-2xl border bg-background p-3 text-xs">
          <div className="flex items-center gap-2">
            <FileCodeIcon className="size-4 text-muted-foreground" />
            <span className="flex-1 font-mono">main.py</span>
            <span className="flex items-center gap-1.5 text-success">
              <span className="relative flex size-1.5">
                <span className="absolute inset-0 rounded-full bg-success motion-safe:animate-ping-soft" />
                <span className="relative size-1.5 rounded-full bg-success" />
              </span>
              Saved
            </span>
          </div>
          <div className="text-[11px] text-muted-foreground">
            Last edited on your laptop · just now
          </div>
        </div>
      </div>
    </GraphicFrame>
  );
}

/* ------------------------------------------------------------------------------------------ */
/* How it works                                                                                */
/* ------------------------------------------------------------------------------------------ */

/** Step 1: the language grid with one selected. */
export function PickLanguageGraphic() {
  return (
    <GraphicFrame>
      <div className="grid grid-cols-4 gap-2">
        {LANGUAGE_LIST.map((lang, i) => (
          <div
            key={lang.id}
            className={cn(
              "reveal-stagger flex size-11 items-center justify-center rounded-xl border bg-background text-muted-foreground",
              i === 0 && "border-highlight/50 text-highlight ring-3 ring-highlight/15",
            )}
            style={stagger(i)}
          >
            <LanguageIcon language={lang.id} />
          </div>
        ))}
      </div>
    </GraphicFrame>
  );
}

/** Step 2: code lines, Run, output. */
export function WriteRunGraphic() {
  const lines = ["w-3/4", "w-1/2", "w-2/3"];
  return (
    <GraphicFrame>
      <div className="w-full max-w-60 overflow-hidden rounded-2xl border bg-background text-xs">
        <div className="flex items-center justify-between border-b px-3 py-2">
          <span className="font-mono text-[11px] text-muted-foreground">main.py</span>
          <span className="flex items-center gap-1 rounded-full bg-primary px-2 py-0.5 text-[10px] font-medium text-primary-foreground">
            <PlayIcon weight="fill" className="size-2.5" />
            Run
          </span>
        </div>
        <div className="space-y-1.5 px-3 py-2.5">
          {lines.map((width, i) => (
            <div
              key={i}
              className={cn("reveal-grow-x h-1.5 rounded-full bg-muted-foreground/30", width)}
              style={stagger(i)}
            />
          ))}
        </div>
        <div className="flex items-center gap-1.5 border-t bg-muted/50 px-3 py-2 font-mono text-[11px]">
          <span className="text-success">›</span>
          Hello, world!
          <span className="h-3 w-1 bg-foreground motion-safe:animate-blink" />
        </div>
      </div>
    </GraphicFrame>
  );
}

const LEVELS = ["h-6", "h-10", "h-14", "h-20", "h-24"];

/** Step 3: rising bars from beginner to intermediate. */
export function LevelUpGraphic() {
  return (
    <GraphicFrame>
      <div className="flex w-full max-w-56 flex-col gap-2">
        <div className="flex items-end justify-between gap-2">
          {LEVELS.map((height, i) => (
            <div
              key={height}
              className={cn(
                "reveal-grow-y flex-1 rounded-t-lg",
                height,
                i === LEVELS.length - 1 ? "bg-highlight" : "bg-highlight/25",
              )}
              style={stagger(i)}
            />
          ))}
          <TrophyIcon
            weight="fill"
            className="mb-1 size-6 shrink-0 text-warning motion-safe:animate-float"
          />
        </div>
        <div className="flex justify-between text-[11px] text-muted-foreground">
          <span>Beginner</span>
          <span>Intermediate</span>
        </div>
      </div>
    </GraphicFrame>
  );
}
