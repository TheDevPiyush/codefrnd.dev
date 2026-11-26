"use client";

import type { ProjectDetail } from "@codefrnd/shared";
import { useEffect, useRef, useState } from "react";
import { useAuth } from "@/components/auth/auth-provider";
import { previewChannelName, WebPreview, type PreviewSync } from "@/components/ide/web-preview";
import { Spinner } from "@/components/ui/spinner";
import { apiFetch, ApiError } from "@/lib/api";
import type { PreviewFile } from "@/lib/web-preview";

/**
 * A web project's preview in its own tab. It starts from the saved files and, while the project
 * is open in the IDE, follows the editor's live (even unsaved) state over a BroadcastChannel.
 */
export function ProjectPreview({ projectId }: { projectId: string }) {
  const { status } = useAuth();
  const [files, setFiles] = useState<PreviewFile[] | null>(null);
  const [failure, setFailure] = useState<string | null>(null);
  const fromEditor = useRef(false);

  useEffect(() => {
    const channel = new BroadcastChannel(previewChannelName(projectId));
    channel.onmessage = (event: MessageEvent<PreviewSync>) => {
      if (event.data?.type !== "files") return;
      fromEditor.current = true;
      setFiles(event.data.files);
      setFailure(null);
    };
    channel.postMessage({ type: "hello" } satisfies PreviewSync);
    return () => channel.close();
  }, [projectId]);

  useEffect(() => {
    if (status !== "authenticated") return;
    let cancelled = false;
    apiFetch<ProjectDetail>(`/projects/${projectId}`)
      .then((project) => {
        if (cancelled) return;
        document.title = `${project.name} · Preview`;
        if (project.language !== "web") {
          setFailure("This project isn't a web project, so it has no preview.");
        } else if (!fromEditor.current) {
          setFiles(
            project.files
              .filter((file) => file.type === "FILE")
              .map((file) => ({ path: file.path, content: file.content ?? "" })),
          );
        }
      })
      .catch((err: unknown) => {
        if (cancelled || fromEditor.current) return;
        setFailure(
          err instanceof ApiError && err.status === 404
            ? "This project doesn't exist, or it isn't yours."
            : "Couldn't load this project. Check your connection and refresh.",
        );
      });
    return () => {
      cancelled = true;
    };
  }, [status, projectId]);

  if (failure) {
    return <p className="m-auto max-w-sm p-6 text-center text-muted-foreground">{failure}</p>;
  }
  if (status === "anonymous") {
    return (
      <p className="m-auto max-w-sm p-6 text-center text-muted-foreground">
        Sign in to see this preview.
      </p>
    );
  }
  if (!files) return <Spinner className="m-auto size-6 text-muted-foreground" />;
  return (
    <div className="h-svh">
      <WebPreview files={files} />
    </div>
  );
}
