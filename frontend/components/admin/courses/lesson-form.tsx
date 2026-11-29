"use client";

import {
  LANGUAGES,
  type ContentCourse,
  type ContentLesson,
  type ContentProblemSummary,
  type LessonInput,
  type Page,
} from "@codefrnd/shared";
import { ArrowSquareOutIcon, WarningIcon } from "@phosphor-icons/react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import {
  MarkdownEditor,
  SaveBar,
  Section,
  slugify,
  useSyncedForm,
} from "@/components/admin/form-parts";
import { CodeEditor } from "@/components/ide/code-editor";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { apiFetch } from "@/lib/api";
import { contentErrorMessage, contentLessonQuery } from "@/lib/content";
import { useRouter } from "@/components/route-progress";

const NO_EXERCISE = "none";

type FormState = Omit<LessonInput, "estimatedMinutes" | "code" | "exercise"> & {
  slug: string;
  estimatedMinutes: string;
  code: string;
  exercise: string;
};

function toForm(lesson: ContentLesson | null, course: ContentCourse): FormState {
  const input = lesson?.input;
  const last = course.lessons.at(-1);
  return {
    slug: lesson?.slug ?? "",
    title: input?.title ?? "",
    section: input?.section ?? last?.section ?? "",
    // A new lesson goes at the end; reordering happens in the course's outline.
    position: input?.position ?? (last ? last.position + 10 : 10),
    body: input?.body ?? "",
    estimatedMinutes: input?.estimatedMinutes.toString() ?? "10",
    code: input?.code ?? "",
    exercise: input?.exercise ?? NO_EXERCISE,
  };
}

function toInput(form: FormState): LessonInput {
  const exercise = form.exercise === NO_EXERCISE ? null : form.exercise;
  return {
    title: form.title,
    section: form.section,
    position: form.position,
    body: form.body,
    estimatedMinutes: Number(form.estimatedMinutes) || 1,
    exercise,
    code: exercise || !form.code.trim() ? null : form.code,
  };
}

/** Creates a lesson in `course` (`lesson` null) or edits one. */
export function LessonForm({
  course,
  lesson,
  readOnly = false,
}: {
  course: ContentCourse;
  lesson: ContentLesson | null;
  readOnly?: boolean;
}) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { form, setForm, set, dirty, discard } = useSyncedForm(toForm(lesson, course));
  const [slugEdited, setSlugEdited] = useState(lesson !== null);
  const sections = [...new Set(course.lessons.map((l) => l.section))];
  const entryFile = LANGUAGES[course.language].entryFile;

  const exercises = useQuery({
    queryKey: ["content", "/content/problems", "exercises"],
    queryFn: () => apiFetch<Page<ContentProblemSummary>>("/content/problems?kind=exercise"),
  });
  const options = exercises.data?.items ?? [];
  const chosen = options.find((p) => p.slug === form.exercise);
  const exerciseItems = [
    { value: NO_EXERCISE, label: "No exercise: a scratchpad to try things in" },
    ...options.map((p) => ({ value: p.slug, label: p.title })),
    // The current exercise, even when it isn't among the most recent ones listed.
    ...(form.exercise !== NO_EXERCISE && !chosen
      ? [{ value: form.exercise, label: form.exercise }]
      : []),
  ];

  const save = useMutation({
    mutationFn: () => {
      const input = toInput(form);
      if (lesson) {
        return apiFetch<ContentLesson>(`/content/lessons/${lesson.id}`, {
          method: "PATCH",
          body: JSON.stringify({ ...input, slug: form.slug }),
        });
      }
      // PUT by slug replaces a lesson with that slug, so a new one must not take a used slug.
      if (course.lessons.some((l) => l.slug === form.slug)) {
        throw new Error(`The course already has a lesson with the slug "${form.slug}"`);
      }
      return apiFetch<ContentLesson>(`/content/courses/${course.id}/lessons/by-slug/${form.slug}`, {
        method: "PUT",
        body: JSON.stringify(input),
      });
    },
    onSuccess: (saved) => {
      queryClient.setQueryData(contentLessonQuery(saved.id).queryKey, saved);
      void queryClient.invalidateQueries({ queryKey: ["content"] });
      if (lesson) {
        setForm(toForm(saved, course));
        toast.success("Saved");
      } else {
        toast.success("Lesson created");
        router.replace(`/app/admin/courses/${course.id}/lessons/${saved.id}`);
      }
    },
    onError: (err) => toast.error(contentErrorMessage(err, err.message || "Couldn't save")),
  });

  return (
    <form
      className="space-y-6 pb-24"
      onSubmit={(e) => {
        e.preventDefault();
        if (dirty && !readOnly) save.mutate();
      }}
    >
      <fieldset disabled={readOnly} className="min-w-0 space-y-6">
        <Section title="Basics">
          <div className="grid gap-5 sm:grid-cols-2">
            <Field className="sm:col-span-2">
              <FieldLabel htmlFor="lesson-title">Title</FieldLabel>
              <Input
                id="lesson-title"
                value={form.title}
                maxLength={120}
                onChange={(e) =>
                  set({
                    title: e.target.value,
                    ...(!slugEdited && { slug: slugify(e.target.value) }),
                  })
                }
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="lesson-slug">Slug</FieldLabel>
              <Input
                id="lesson-slug"
                value={form.slug}
                className="font-mono"
                maxLength={80}
                onChange={(e) => {
                  setSlugEdited(true);
                  set({ slug: e.target.value });
                }}
              />
              <FieldDescription>
                /app/courses/{course.slug}/{form.slug || "…"}
              </FieldDescription>
            </Field>
            <div className="grid grid-cols-[1fr_8rem] gap-5">
              <Field>
                <FieldLabel htmlFor="lesson-section">Section</FieldLabel>
                <Input
                  id="lesson-section"
                  list="lesson-sections"
                  value={form.section}
                  maxLength={80}
                  onChange={(e) => set({ section: e.target.value })}
                />
                <datalist id="lesson-sections">
                  {sections.map((section) => (
                    <option key={section} value={section} />
                  ))}
                </datalist>
                <FieldDescription>
                  Lessons in a row with the same section are grouped.
                </FieldDescription>
              </Field>
              <Field>
                <FieldLabel htmlFor="lesson-minutes">Minutes</FieldLabel>
                <Input
                  id="lesson-minutes"
                  inputMode="numeric"
                  value={form.estimatedMinutes}
                  onChange={(e) => set({ estimatedMinutes: e.target.value.replace(/\D/g, "") })}
                />
              </Field>
            </div>
          </div>
        </Section>

        <Section title="Lesson" description="Markdown. Raw HTML isn't rendered.">
          <MarkdownEditor label="Lesson" value={form.body} onChange={(body) => set({ body })} />
        </Section>

        <Section
          title="Beside the lesson"
          description={`An exercise to solve, which completes the lesson, or a ${LANGUAGES[course.language].label} scratchpad.`}
        >
          <div className="space-y-4">
            <Select
              items={exerciseItems}
              value={form.exercise}
              onValueChange={(exercise) => exercise && set({ exercise })}
            >
              <SelectTrigger className="w-full sm:w-96">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {exerciseItems.map((item) => (
                  <SelectItem key={item.value} value={item.value}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {form.exercise === NO_EXERCISE ? (
              <div className="space-y-1.5">
                <p className="text-sm font-medium">Starter code</p>
                <div className="h-64 overflow-hidden rounded-xl border">
                  <CodeEditor
                    path={`admin/lesson/${course.slug}/${form.slug || "new"}/${entryFile}`}
                    value={form.code}
                    onChange={(code) => set({ code })}
                  />
                </div>
                <p className="text-xs text-muted-foreground">
                  Left empty, the editor starts with a hello-world program.
                </p>
              </div>
            ) : (
              <div className="flex flex-wrap items-center gap-3 text-sm">
                {chosen && chosen.status !== "published" && (
                  <span className="flex items-center gap-1.5 text-warning">
                    <WarningIcon weight="fill" className="size-4" />
                    This exercise isn&apos;t published; the lesson can&apos;t be published until it
                    is.
                  </span>
                )}
                {chosen && (
                  <Link
                    href={`/app/admin/problems/${chosen.id}`}
                    target="_blank"
                    className="inline-flex items-center gap-1 text-muted-foreground hover:text-foreground"
                  >
                    Open the exercise
                    <ArrowSquareOutIcon className="size-3.5" />
                  </Link>
                )}
                <span className="text-muted-foreground">
                  It must be solvable in {LANGUAGES[course.language].label}. New exercises are
                  problems of kind Exercise.
                </span>
              </div>
            )}
          </div>
        </Section>
      </fieldset>

      {!readOnly && (
        <SaveBar
          creating={!lesson}
          live={lesson?.status === "published"}
          pending={save.isPending}
          dirty={dirty}
          onDiscard={discard}
        />
      )}
    </form>
  );
}
