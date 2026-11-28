"use client";

import {
  ArrowClockwiseIcon,
  ArrowSquareOutIcon,
  ArrowsInIcon,
  ArrowsOutIcon,
  BroomIcon,
} from "@phosphor-icons/react";
import {
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  type ComponentProps,
  type ReactNode,
  type Ref,
} from "react";
import { PanelTabs } from "@/components/practice/panel-tabs";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { formatArgs } from "@/lib/runners/workers/inspect";
import { cn } from "@/lib/utils";
import type { PreviewFile, PreviewMessage } from "@/lib/web-preview";

const REBUILD_DELAY_MS = 500;
const MAX_LOG_ENTRIES = 500;

export interface WebPreviewHandle {
  reload(): void;
}

/** What the IDE and a preview tab of the same project say to each other over a BroadcastChannel. */
export type PreviewSync = { type: "hello" } | { type: "files"; files: PreviewFile[] };

export const previewChannelName = (projectId: string) => `codefrnd-preview:${projectId}`;

interface LogEntry {
  id: number;
  level: PreviewMessage["level"];
  text: string;
}

const LEVEL_CLASS: Record<PreviewMessage["level"], string> = {
  log: "",
  info: "",
  debug: "text-muted-foreground",
  warn: "bg-warning/10 text-warning",
  error: "bg-destructive/10 text-destructive",
};

/**
 * A web project's live preview: rebuilt shortly after every edit, in a sandboxed iframe that
 * can't reach the app's origin, with its console output beside it.
 */
export function WebPreview({
  ref,
  files,
  onBuilt,
  newTabHref,
}: {
  ref?: Ref<WebPreviewHandle>;
  files: PreviewFile[];
  /** After every successful build. */
  onBuilt?: () => void;
  /** Shows an "Open in new tab" button linking here. */
  newTabHref?: string;
}) {
  const [tab, setTab] = useState<"preview" | "console">("preview");
  const [html, setHtml] = useState<string | null>(null);
  const [buildError, setBuildError] = useState<string | null>(null);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [reloads, setReloads] = useState(0);
  const iframe = useRef<HTMLIFrameElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const nextLogId = useRef(0);
  const onBuiltRef = useRef(onBuilt);
  const [fullscreen, setFullscreen] = useState(false);

  useImperativeHandle(ref, () => ({ reload: () => setReloads((n) => n + 1) }));

  useEffect(() => {
    onBuiltRef.current = onBuilt;
  }, [onBuilt]);

  useEffect(() => {
    const onChange = () => setFullscreen(document.fullscreenElement === root.current);
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);

  useEffect(() => {
    let cancelled = false;
    const timer = setTimeout(async () => {
      const { buildPreview } = await import("@/lib/web-preview");
      if (cancelled) return;
      const build = buildPreview(files);
      setLogs([]);
      if ("error" in build) {
        setBuildError(build.error);
        return;
      }
      setBuildError(null);
      setHtml(build.html);
      onBuiltRef.current?.();
    }, REBUILD_DELAY_MS);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [files, reloads]);

  useEffect(() => {
    function onMessage(event: MessageEvent<PreviewMessage>) {
      if (event.source !== iframe.current?.contentWindow || event.data?.codefrnd !== "preview") {
        return;
      }
      const { level, args } = event.data;
      setLogs((prev) =>
        [...prev, { id: nextLogId.current++, level, text: formatArgs(args) }].slice(
          -MAX_LOG_ENTRIES,
        ),
      );
    }
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  const errors = logs.filter((log) => log.level === "error").length;

  return (
    <div ref={root} className="flex h-full flex-col bg-background">
      <div className="flex h-10 shrink-0 items-center justify-between gap-3 border-b px-3">
        <PanelTabs
          value={tab}
          onChange={setTab}
          size="sm"
          tabs={[
            { value: "preview", label: "Preview" },
            {
              value: "console",
              label: (
                <>
                  Console
                  {logs.length > 0 && (
                    <span
                      className={cn(
                        "rounded-full px-1.5 text-xs",
                        errors
                          ? "bg-destructive/15 text-destructive"
                          : "bg-muted text-muted-foreground",
                      )}
                    >
                      {logs.length}
                    </span>
                  )}
                </>
              ),
            },
          ]}
        />
        {tab === "preview" ? (
          <div className="flex items-center gap-0.5">
            <ToolbarButton label="Reload preview" onClick={() => setReloads((n) => n + 1)}>
              <ArrowClockwiseIcon />
            </ToolbarButton>
            <ToolbarButton
              label={fullscreen ? "Exit full screen" : "Full screen"}
              onClick={() =>
                void (document.fullscreenElement
                  ? document.exitFullscreen()
                  : root.current?.requestFullscreen())
              }
            >
              {fullscreen ? <ArrowsInIcon /> : <ArrowsOutIcon />}
            </ToolbarButton>
            {newTabHref && (
              <ToolbarButton
                label="Open in new tab"
                nativeButton={false}
                render={<a href={newTabHref} target="_blank" rel="noopener" />}
              >
                <ArrowSquareOutIcon />
              </ToolbarButton>
            )}
          </div>
        ) : (
          <ToolbarButton label="Clear console" onClick={() => setLogs([])}>
            <BroomIcon />
          </ToolbarButton>
        )}
      </div>

      <div className="relative min-h-0 flex-1">
        {buildError && (
          <pre className="absolute inset-x-0 top-0 z-10 m-3 rounded-xl bg-destructive/10 p-3 font-mono text-xs whitespace-pre-wrap text-destructive">
            {buildError}
          </pre>
        )}
        {html !== null && (
          <iframe
            key={reloads}
            ref={iframe}
            title="Preview"
            srcDoc={html}
            // No allow-same-origin: the page runs on an opaque origin, away from the app's session.
            sandbox="allow-scripts allow-modals allow-forms allow-popups"
            className={cn("size-full bg-canvas", tab !== "preview" && "hidden")}
          />
        )}
        {tab === "console" && (
          <div className="absolute inset-0 overflow-auto font-mono text-xs">
            {logs.length === 0 ? (
              <p className="p-3 font-sans text-sm text-muted-foreground">
                <code className="font-mono">console.log</code> output from your page shows up here.
              </p>
            ) : (
              logs.map((log) => (
                <pre
                  key={log.id}
                  className={cn("border-b px-3 py-1.5 whitespace-pre-wrap", LEVEL_CLASS[log.level])}
                >
                  {log.text}
                </pre>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function ToolbarButton({
  label,
  children,
  ...props
}: { label: string; children: ReactNode } & ComponentProps<typeof Button>) {
  return (
    <Tooltip>
      <TooltipTrigger
        render={<Button variant="ghost" size="icon-sm" aria-label={label} {...props} />}
      >
        {children}
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
}
