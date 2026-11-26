"use client";

import { isSameOrDescendant, type ProjectDetail } from "@codefrnd/shared";
import {
  ArrowClockwiseIcon,
  ArrowLeftIcon,
  PlayIcon,
  SquareIcon,
  XIcon,
} from "@phosphor-icons/react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { toast } from "sonner";
import { useSessionSidebar } from "@/components/app/app-shell";
import { CodeEditor } from "@/components/ide/code-editor";
import { FileTree } from "@/components/ide/file-tree";
import { TerminalPanel, type TerminalHandle } from "@/components/ide/terminal";
import { useLabRun } from "@/components/ide/use-lab-run";
import {
  previewChannelName,
  WebPreview,
  type PreviewSync,
  type WebPreviewHandle,
} from "@/components/ide/web-preview";
import { LanguageIcon } from "@/components/language-icon";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@/components/ui/resizable";
import { Skeleton } from "@/components/ui/skeleton";
import { apiFetch, ApiError } from "@/lib/api";
import { activityQuery, projectsQuery } from "@/lib/queries";
import { cn } from "@/lib/utils";

const SAVE_DELAY_MS = 800;

interface FileState {
  content: string;
  saved: string;
}

export function Ide({ projectId }: { projectId: string }) {
  const project = useQuery({
    queryKey: ["project", projectId],
    queryFn: () => apiFetch<ProjectDetail>(`/projects/${projectId}`),
    staleTime: Infinity,
    gcTime: 0,
  });

  if (project.isPending) {
    return (
      <div className="space-y-3">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-[60svh] w-full rounded-3xl" />
      </div>
    );
  }
  if (project.isError) {
    const notFound = project.error instanceof ApiError && project.error.status === 404;
    return (
      <div className="mx-auto max-w-md space-y-4 py-16 text-center">
        <p className="font-heading text-xl font-semibold">
          {notFound ? "Project not found" : "Couldn't open this project"}
        </p>
        <Button variant="outline" nativeButton={false} render={<Link href="/app/projects" />}>
          Back to projects
        </Button>
      </div>
    );
  }
  return <Workspace project={project.data} />;
}

function Workspace({ project }: { project: ProjectDetail }) {
  useSessionSidebar();
  const queryClient = useQueryClient();
  const [files, setFiles] = useState(
    () =>
      new Map<string, FileState>(
        project.files
          .filter((file) => file.type === "FILE")
          .map((file) => [file.path, { content: file.content ?? "", saved: file.content ?? "" }]),
      ),
  );
  const [folders, setFolders] = useState(() =>
    project.files.filter((file) => file.type === "FOLDER").map((file) => file.path),
  );
  const [entryPath, setEntryPath] = useState(project.entryPath);
  const [tabs, setTabs] = useState<string[]>(() =>
    project.files.some((file) => file.path === project.entryPath) ? [project.entryPath] : [],
  );
  const [activePath, setActivePath] = useState<string | null>(tabs[0] ?? null);

  const [savesInFlight, setSavesInFlight] = useState(0);
  const [saveFailed, setSaveFailed] = useState(false);
  const saveTimers = useRef(new Map<string, ReturnType<typeof setTimeout>>());

  const terminal = useRef<TerminalHandle>(null);
  const lab = useLabRun(terminal);
  const preview = useRef<WebPreviewHandle>(null);
  const isWeb = project.language === "web";
  const projectFiles = useMemo(
    () => [...files].map(([path, file]) => ({ path, content: file.content })),
    [files],
  );
  const [toDelete, setToDelete] = useState<{ path: string; type: "FILE" | "FOLDER" } | null>(null);
  const countedStreak = useRef(false);
  const previewChannel = useRef<BroadcastChannel | null>(null);
  const projectFilesRef = useRef(projectFiles);

  const dirtyPaths = new Set([...files].filter(([, f]) => f.content !== f.saved).map(([p]) => p));
  const unsaved = dirtyPaths.size > 0 || savesInFlight > 0;
  const filePaths = [...files.keys()];

  // A preview tab of this project shows the editor's unsaved state, live.
  useEffect(() => {
    if (!isWeb) return;
    const channel = new BroadcastChannel(previewChannelName(project.id));
    channel.onmessage = (event: MessageEvent<PreviewSync>) => {
      if (event.data?.type !== "hello") return;
      channel.postMessage({ type: "files", files: projectFilesRef.current } satisfies PreviewSync);
    };
    previewChannel.current = channel;
    return () => {
      previewChannel.current = null;
      channel.close();
    };
  }, [isWeb, project.id]);

  useEffect(() => {
    projectFilesRef.current = projectFiles;
    previewChannel.current?.postMessage({
      type: "files",
      files: projectFiles,
    } satisfies PreviewSync);
  }, [projectFiles]);

  // A web project counts towards the streak once per session, like a run.
  function countPreview() {
    if (countedStreak.current) return;
    countedStreak.current = true;
    void apiFetch<void>("/activity/runs", { method: "POST" })
      .then(() => queryClient.invalidateQueries({ queryKey: activityQuery.queryKey }))
      .catch(() => {});
  }

  useEffect(() => {
    if (!unsaved) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [unsaved]);

  async function save(path: string, content: string) {
    setSavesInFlight((n) => n + 1);
    try {
      await apiFetch<void>(`/projects/${project.id}/files`, {
        method: "PUT",
        body: JSON.stringify({ path, content }),
      });
      setFiles((prev) => {
        const file = prev.get(path);
        return file ? new Map(prev).set(path, { ...file, saved: content }) : prev;
      });
      setSaveFailed(false);
      void queryClient.invalidateQueries({ queryKey: projectsQuery.queryKey });
    } catch (err) {
      setSaveFailed(true);
      toast.error("Couldn't save your changes", {
        description: err instanceof ApiError ? err.message : "Check your connection.",
        id: "save-failed",
      });
    } finally {
      setSavesInFlight((n) => n - 1);
    }
  }

  function edit(path: string, content: string) {
    setFiles((prev) => new Map(prev).set(path, { content, saved: prev.get(path)?.saved ?? "" }));
    clearTimeout(saveTimers.current.get(path));
    saveTimers.current.set(
      path,
      setTimeout(() => {
        saveTimers.current.delete(path);
        void save(path, content);
      }, SAVE_DELAY_MS),
    );
  }

  // Pending autosaves under `prefix` must land before a rename/delete, or they'd recreate old paths.
  async function flushSaves(prefix: string, write: boolean) {
    const pending = [...saveTimers.current.keys()].filter((p) => isSameOrDescendant(p, prefix));
    for (const path of pending) {
      clearTimeout(saveTimers.current.get(path));
      saveTimers.current.delete(path);
    }
    if (write) await Promise.all(pending.map((p) => save(p, files.get(p)?.content ?? "")));
  }

  function open(path: string) {
    setTabs((prev) => (prev.includes(path) ? prev : [...prev, path]));
    setActivePath(path);
  }

  function closeTab(path: string) {
    const index = tabs.indexOf(path);
    const next = tabs.filter((tab) => tab !== path);
    setTabs(next);
    if (activePath === path) setActivePath(next[Math.max(0, index - 1)] ?? null);
  }

  function run() {
    if (project.language === "web") {
      preview.current?.reload();
      return;
    }
    if (!files.has(entryPath)) {
      lab.fail(`Entry file "${entryPath}" doesn't exist. Pick one with "Run this file".`);
      return;
    }
    void lab.run({
      language: project.language,
      entryPath,
      files: [...files].map(([path, file]) => ({ path, content: file.content })),
      projectId: project.id,
    });
  }

  async function createNode(path: string, type: "FILE" | "FOLDER") {
    await apiFetch<void>(`/projects/${project.id}/files`, {
      method: "POST",
      body: JSON.stringify({ path, type }),
    });
    if (type === "FILE") {
      setFiles((prev) => new Map(prev).set(path, { content: "", saved: "" }));
      open(path);
    } else {
      setFolders((prev) => [...prev, path]);
    }
  }

  async function moveNode(path: string, newPath: string) {
    await flushSaves(path, true);
    await apiFetch<void>(`/projects/${project.id}/files`, {
      method: "PATCH",
      body: JSON.stringify({ path, newPath }),
    });
    const rename = (p: string) =>
      isSameOrDescendant(p, path) ? newPath + p.slice(path.length) : p;
    setFiles((prev) => new Map([...prev].map(([p, f]) => [rename(p), f])));
    setFolders((prev) => prev.map(rename));
    setTabs((prev) => prev.map(rename));
    setActivePath((prev) => prev && rename(prev));
    setEntryPath(rename);
  }

  async function deleteNode(path: string) {
    await flushSaves(path, false);
    await apiFetch<void>(`/projects/${project.id}/files?path=${encodeURIComponent(path)}`, {
      method: "DELETE",
    });
    const keep = (p: string) => !isSameOrDescendant(p, path);
    setFiles((prev) => new Map([...prev].filter(([p]) => keep(p))));
    setFolders((prev) => prev.filter(keep));
    const remainingTabs = tabs.filter(keep);
    setTabs(remainingTabs);
    if (activePath && !keep(activePath)) setActivePath(remainingTabs.at(-1) ?? null);
  }

  async function setEntry(path: string) {
    try {
      await apiFetch(`/projects/${project.id}`, {
        method: "PATCH",
        body: JSON.stringify({ entryPath: path }),
      });
      setEntryPath(path);
      toast.success(`Run now starts from ${path}`);
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Couldn't change the entry file");
    }
  }

  const activeFile = activePath ? files.get(activePath) : undefined;
  const editorPane: ReactNode = (
    <div className="flex h-full flex-col">
      <div className="flex h-10 shrink-0 [scrollbar-width:none] items-end gap-1 overflow-x-auto border-b px-2">
        {tabs.map((path) => (
          <div
            key={path}
            className={cn(
              "group flex h-8 shrink-0 items-center gap-1 rounded-t-lg border border-b-0 pr-1 pl-3 text-[13px]",
              path === activePath
                ? "bg-background text-foreground"
                : "border-transparent text-muted-foreground hover:text-foreground",
            )}
          >
            <button
              type="button"
              className="cursor-pointer font-mono"
              onClick={() => setActivePath(path)}
            >
              {path.split("/").at(-1)}
              {dirtyPaths.has(path) && <span className="ml-1.5 text-muted-foreground">•</span>}
            </button>
            <Button
              variant="ghost"
              size="icon-xs"
              aria-label={`Close ${path}`}
              onClick={() => closeTab(path)}
            >
              <XIcon />
            </Button>
          </div>
        ))}
      </div>
      <div className="min-h-0 flex-1">
        {activePath && activeFile ? (
          <CodeEditor
            path={activePath}
            value={activeFile.content}
            onChange={(value) => edit(activePath, value)}
            onRun={run}
            files={projectFiles}
            onOpenFile={open}
          />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
            Open a file from the tree to start editing.
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="-m-4 flex h-[calc(100svh-3.5rem)] flex-col sm:-m-6 md:h-svh">
      <div className="flex h-12 shrink-0 items-center gap-3 border-b px-3">
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="Back to projects"
          nativeButton={false}
          render={<Link href="/app/projects" />}
        >
          <ArrowLeftIcon />
        </Button>
        <LanguageIcon language={project.language} className="size-5 text-muted-foreground" />
        <h1 className="truncate font-heading font-semibold">{project.name}</h1>
        <span
          className={cn(
            "hidden text-xs sm:inline",
            saveFailed ? "text-destructive" : "text-muted-foreground",
          )}
        >
          {saveFailed ? "Not saved" : unsaved ? "Saving…" : "Saved"}
        </span>
        <div className="ml-auto flex items-center gap-3">
          <span className="hidden font-mono text-xs text-muted-foreground md:inline">
            {entryPath}
          </span>
          {isWeb ? (
            <Button variant="outline" onClick={run}>
              <ArrowClockwiseIcon />
              Reload
            </Button>
          ) : lab.isRunning ? (
            <Button variant="outline" onClick={lab.stop}>
              <SquareIcon weight="fill" />
              Stop
            </Button>
          ) : (
            <Button onClick={run}>
              <PlayIcon weight="fill" />
              Run
            </Button>
          )}
        </div>
      </div>

      <ResizablePanelGroup orientation="horizontal" className="min-h-0 flex-1">
        <ResizablePanel defaultSize="17%" minSize="10%" maxSize="40%">
          <FileTree
            filePaths={filePaths}
            folderPaths={folders}
            activePath={activePath}
            entryPath={entryPath}
            dirtyPaths={dirtyPaths}
            canSetEntry={!isWeb}
            onOpen={open}
            onCreate={createNode}
            onMove={moveNode}
            onDelete={(path, type) => setToDelete({ path, type })}
            onSetEntry={(path) => void setEntry(path)}
          />
        </ResizablePanel>
        <ResizableHandle />
        <ResizablePanel>
          {isWeb ? (
            <ResizablePanelGroup orientation="horizontal">
              <ResizablePanel defaultSize="55%" minSize="25%">
                {editorPane}
              </ResizablePanel>
              <ResizableHandle />
              <ResizablePanel defaultSize="45%" minSize="20%">
                <WebPreview
                  ref={preview}
                  files={projectFiles}
                  onBuilt={countPreview}
                  newTabHref={`/preview/${project.id}`}
                />
              </ResizablePanel>
            </ResizablePanelGroup>
          ) : (
            <ResizablePanelGroup orientation="vertical">
              <ResizablePanel defaultSize="65%" minSize="20%">
                {editorPane}
              </ResizablePanel>
              <ResizableHandle />
              <ResizablePanel defaultSize="35%" minSize="15%">
                <TerminalPanel
                  ref={terminal}
                  status={lab.status}
                  onInput={lab.sendInput}
                  onEndInput={lab.endInput}
                  onInterrupt={lab.stop}
                  onRun={run}
                />
              </ResizablePanel>
            </ResizablePanelGroup>
          )}
        </ResizablePanel>
      </ResizablePanelGroup>

      <AlertDialog open={toDelete !== null} onOpenChange={(isOpen) => !isOpen && setToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete {toDelete?.path}?</AlertDialogTitle>
            <AlertDialogDescription>
              {toDelete?.type === "FOLDER"
                ? "The folder and everything inside it will be deleted."
                : "This file will be deleted."}{" "}
              This can&apos;t be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              onClick={() => {
                if (!toDelete) return;
                deleteNode(toDelete.path)
                  .catch((err: unknown) =>
                    toast.error(err instanceof ApiError ? err.message : "Couldn't delete"),
                  )
                  .finally(() => setToDelete(null));
              }}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
