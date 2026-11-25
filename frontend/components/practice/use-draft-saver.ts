"use client";

import type { LanguageId, ProblemView } from "@codefrnd/shared";
import { useEffect, useEffectEvent, useRef, useState } from "react";
import { apiFetch } from "@/lib/api";

const SAVE_DELAY_MS = 800;

type SaveState = "idle" | "saving" | "saved" | "failed";

/**
 * Keeps the learner's code for a problem, a moment after they stop typing. Each language's code
 * lives in its own workspace, made from the starter files on the first change.
 */
export function useDraftSaver(problem: ProblemView) {
  const workspaces = useRef(new Map(problem.drafts.map((d) => [d.language, d.workspaceId])));
  const pending = useRef(new Map<LanguageId, { path: string; content: string }>());
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [state, setState] = useState<SaveState>("idle");

  async function saveOne(language: LanguageId, path: string, content: string) {
    let workspaceId = workspaces.current.get(language);
    if (!workspaceId) {
      ({ workspaceId } = await apiFetch<{ workspaceId: string }>(
        `/problems/${problem.slug}/drafts`,
        { method: "POST", body: JSON.stringify({ language }) },
      ));
      workspaces.current.set(language, workspaceId);
    }
    await apiFetch<void>(`/projects/${workspaceId}/files`, {
      method: "PUT",
      body: JSON.stringify({ path, content }),
    });
  }

  function flush() {
    clearTimeout(timer.current);
    const edits = [...pending.current];
    pending.current.clear();
    if (edits.length === 0) return;
    setState("saving");
    Promise.all(edits.map(([language, edit]) => saveOne(language, edit.path, edit.content))).then(
      () => setState(pending.current.size > 0 ? "saving" : "saved"),
      () => setState("failed"),
    );
  }

  function save(language: LanguageId, path: string, content: string) {
    pending.current.set(language, { path, content });
    setState("saving");
    clearTimeout(timer.current);
    timer.current = setTimeout(flush, SAVE_DELAY_MS);
  }

  // Leaving the page saves what was typed in the last moment.
  const flushOnLeave = useEffectEvent(flush);
  useEffect(() => () => flushOnLeave(), []);

  return { save, state };
}
