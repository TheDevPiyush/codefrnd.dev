"use client";

import {
  LANGUAGE_LIST,
  WEB_TEMPLATE_LIST,
  type ProjectLanguage,
  type ProjectSummary,
  type WebTemplateId,
} from "@codefrnd/shared";
import { useMutation, useQueryClient } from "@tanstack/react-query";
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
import { useRouter } from "@/components/route-progress";

interface Starter {
  id: string;
  label: string;
  language: ProjectLanguage;
  template?: WebTemplateId;
}

const SECTIONS: { title: string; hint: string; starters: Starter[] }[] = [
  {
    title: "Languages",
    hint: "Runs with a terminal",
    starters: LANGUAGE_LIST.map((lang) => ({ id: lang.id, label: lang.label, language: lang.id })),
  },
  {
    title: "Web",
    hint: "Live preview as you type",
    starters: WEB_TEMPLATE_LIST.map((template) => ({
      id: template.id,
      label: template.label,
      language: "web",
      template: template.id,
    })),
  },
];

export function NewProjectDialog({ trigger }: { trigger: ReactElement }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [starter, setStarter] = useState(SECTIONS[0]!.starters[0]!);

  const create = useMutation({
    mutationFn: () =>
      apiFetch<ProjectSummary>("/projects", {
        method: "POST",
        body: JSON.stringify({ name, language: starter.language, template: starter.template }),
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
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>New project</DialogTitle>
          <DialogDescription>
            Pick what you want to build with. We&apos;ll set up starter files for you.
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

          {SECTIONS.map((section, index) => (
            <section
              key={section.title}
              role="radiogroup"
              aria-label={section.title}
              className="flex flex-col gap-2.5"
            >
              <div className="flex items-baseline justify-between gap-3">
                <h3 className="text-sm font-medium">{section.title}</h3>
                <p className="text-xs text-muted-foreground">{section.hint}</p>
              </div>
              <div
                className={cn(
                  "grid gap-2.5",
                  index === 0 ? "grid-cols-2 sm:grid-cols-4" : "sm:grid-cols-3",
                )}
              >
                {section.starters.map((option) => {
                  const selected = starter.id === option.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => setStarter(option)}
                      className={cn(
                        "flex cursor-pointer items-center gap-3 rounded-xl border p-2 pr-3 text-left text-sm font-medium transition-colors",
                        selected
                          ? "border-highlight bg-highlight/5"
                          : "hover:border-ring hover:bg-muted/40",
                      )}
                    >
                      <span
                        className={cn(
                          "grid size-9 shrink-0 place-items-center rounded-lg transition-colors",
                          selected ? "bg-background shadow-xs" : "bg-muted",
                        )}
                      >
                        <LanguageIcon language={option.language} template={option.template} brand />
                      </span>
                      <span className="leading-tight">{option.label}</span>
                    </button>
                  );
                })}
              </div>
            </section>
          ))}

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
