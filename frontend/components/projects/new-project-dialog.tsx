"use client";

import { LANGUAGE_LIST, type LanguageId, type ProjectSummary } from "@codefrnd/shared";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useState, type FormEvent, type ReactElement } from "react";
import { LanguageIcon } from "@/components/language-icon";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { apiFetch, ApiError } from "@/lib/api";
import { projectsQuery } from "@/lib/queries";
import { cn } from "@/lib/utils";

export function NewProjectDialog({ trigger }: { trigger: ReactElement }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [language, setLanguage] = useState<LanguageId>("python");

  const create = useMutation({
    mutationFn: () =>
      apiFetch<ProjectSummary>("/projects", {
        method: "POST",
        body: JSON.stringify({ name, language }),
      }),
    onSuccess: (project) => {
      void queryClient.invalidateQueries({ queryKey: projectsQuery.queryKey });
      router.push(`/app/projects/${project.id}`);
    },
  });

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (name.trim()) create.mutate();
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) create.reset();
      }}
    >
      <DialogTrigger render={trigger} />
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>New project</DialogTitle>
          <DialogDescription>
            Pick a language. We&apos;ll set up a starter file for you.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={onSubmit} className="flex flex-col gap-5">
          <Field data-invalid={create.isError ? true : undefined}>
            <FieldLabel htmlFor="project-name">Name</FieldLabel>
            <Input
              id="project-name"
              autoFocus
              maxLength={60}
              placeholder="My first program"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            {create.error && (
              <FieldError>
                {create.error instanceof ApiError
                  ? create.error.message
                  : "Couldn't create project"}
              </FieldError>
            )}
          </Field>

          <div className="grid grid-cols-4 gap-2" role="radiogroup" aria-label="Language">
            {LANGUAGE_LIST.map((lang) => (
              <button
                key={lang.id}
                type="button"
                role="radio"
                aria-checked={language === lang.id}
                onClick={() => setLanguage(lang.id)}
                className={cn(
                  "flex cursor-pointer flex-col items-center gap-2 rounded-2xl border p-3 text-xs font-medium transition-colors",
                  language === lang.id
                    ? "border-highlight bg-highlight/10 text-highlight"
                    : "text-muted-foreground hover:border-ring hover:text-foreground",
                )}
              >
                <LanguageIcon language={lang.id} className="size-6" />
                {lang.label}
              </button>
            ))}
          </div>

          <DialogFooter>
            <Button type="submit" disabled={create.isPending || !name.trim()}>
              {create.isPending && <Spinner />}
              Create project
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
