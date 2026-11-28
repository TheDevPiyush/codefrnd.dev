/**
 * Small illustrative graphics for the landing page. Server components built from theme tokens and
 * CSS animations only (no JS): looping effects use `motion-safe:animate-*`, one-shot effects use
 * the scroll-driven `.reveal-*` classes from globals.css.
 */
import {
  BrowserIcon,
  CheckCircleIcon,
  CircleIcon,
  CloudCheckIcon,
  CodeIcon,
  DesktopIcon,
  DeviceTabletIcon,
  FileCodeIcon,
  LaptopIcon,
  ShieldCheckIcon,
  TerminalWindowIcon,
  XIcon,
} from "@phosphor-icons/react/ssr";
import type { CSSProperties, ReactNode } from "react";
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

export function FlowNode({
  icon,
  label,
  accent,
}: {
  icon: ReactNode;
  label: string;
  accent?: boolean;
}) {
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
export function FlowLine({ delay = "0s" }: { delay?: string }) {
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

const CHECKS = ["4 → Even", "7 → Odd", "0 → Even"];

/** An answer's tests turning green one after another. */
export function TestsGraphic() {
  return (
    <GraphicFrame>
      <div className="w-full max-w-56 space-y-2 font-mono text-xs">
        {CHECKS.map((check, i) => (
          <div
            key={check}
            className="reveal-stagger flex items-center gap-2 rounded-xl border bg-background px-3 py-2"
            style={stagger(i)}
          >
            <CheckCircleIcon weight="fill" className="size-4 text-success" />
            <span className="flex-1">Test {i + 1}</span>
            <span className="text-muted-foreground">{check}</span>
          </div>
        ))}
        <div
          className="reveal-stagger flex items-center justify-center gap-1.5 pt-1 font-sans text-[11px] font-medium text-success"
          style={stagger(3)}
        >
          <CheckCircleIcon weight="fill" className="size-3.5" />
          Lesson complete
        </div>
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
            <span className="flex-1 font-mono">Even or odd</span>
            <span className="flex items-center gap-1.5 text-success">
              <span className="relative flex size-1.5">
                <span className="absolute inset-0 rounded-full bg-success motion-safe:animate-ping-soft" />
                <span className="relative size-1.5 rounded-full bg-success" />
              </span>
              Solved
            </span>
          </div>
          <div className="text-[11px] text-muted-foreground">Solved on your laptop · just now</div>
        </div>
      </div>
    </GraphicFrame>
  );
}
