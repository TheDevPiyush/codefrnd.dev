"use client";

import {
  DIFFICULTIES,
  LANGUAGE_IDS,
  LANGUAGES,
  TIERS,
  type ContentCourse,
  type CourseInput,
} from "@codefrnd/shared";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import {
  Choice,
  createBySlug,
  MarkdownEditor,
  SaveBar,
  Section,
  slugify,
  useSyncedForm,
} from "@/components/admin/form-parts";
import { LEVELS } from "@/components/courses/course-list";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { apiFetch } from "@/lib/api";
import { TIER_NAMES } from "@/lib/billing";
import { contentCourseQuery, contentErrorMessage } from "@/lib/content";
import { useRouter } from "@/components/route-progress";

type FormState = CourseInput & { slug: string };

const toForm = (course: ContentCourse | null): FormState => ({
  slug: course?.slug ?? "",
  title: course?.input.title ?? "",
  summary: course?.input.summary ?? "",
  description: course?.input.description ?? "",
  language: course?.input.language ?? "python",
  level: course?.input.level ?? "easy",
  access: course?.input.access ?? "free",
  freeLessons: course?.input.freeLessons ?? 0,
  editor: course?.input.editor ?? true,
});

/** Creates a course (`course` null) or edits its own details; lessons are edited one by one. */
export function CourseForm({
  course,
  readOnly = false,
}: {
  course: ContentCourse | null;
  readOnly?: boolean;
}) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { form, setForm, set, dirty, discard } = useSyncedForm(toForm(course));
  const [slugEdited, setSlugEdited] = useState(course !== null);

  const save = useMutation({
    mutationFn: () => {
      const { slug, ...input } = form;
      return course
        ? apiFetch<ContentCourse>(`/content/courses/${course.id}`, {
            method: "PATCH",
            body: JSON.stringify(form),
          })
        : createBySlug<ContentCourse>("/content/courses", slug, input);
    },
    onSuccess: (saved) => {
      queryClient.setQueryData(contentCourseQuery(saved.id).queryKey, saved);
      void queryClient.invalidateQueries({ queryKey: ["content"] });
      if (course) {
        setForm(toForm(saved));
        toast.success("Saved");
      } else {
        toast.success("Course created. Add its first lesson.");
        router.replace(`/app/admin/courses/${saved.id}`);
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
        <Section title="Details">
          <div className="grid gap-5 sm:grid-cols-2">
            <Field className="sm:col-span-2">
              <FieldLabel htmlFor="course-title">Title</FieldLabel>
              <Input
                id="course-title"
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
              <FieldLabel htmlFor="course-slug">Slug</FieldLabel>
              <Input
                id="course-slug"
                value={form.slug}
                className="font-mono"
                maxLength={80}
                onChange={(e) => {
                  setSlugEdited(true);
                  set({ slug: e.target.value });
                }}
              />
              <FieldDescription>Its address: /app/courses/{form.slug || "…"}</FieldDescription>
            </Field>
            <div className="grid grid-cols-2 gap-5">
              <Field>
                <FieldLabel>Language</FieldLabel>
                <Choice
                  value={form.language}
                  onChange={(language) => set({ language })}
                  items={LANGUAGE_IDS.map((id) => ({ value: id, label: LANGUAGES[id].label }))}
                />
              </Field>
              <Field>
                <FieldLabel>Level</FieldLabel>
                <Choice
                  value={form.level}
                  onChange={(level) => set({ level })}
                  items={DIFFICULTIES.map((d) => ({ value: d, label: LEVELS[d] }))}
                />
              </Field>
              <Field>
                <FieldLabel>Access</FieldLabel>
                <Choice
                  value={form.access ?? "free"}
                  onChange={(access) => set({ access })}
                  items={TIERS.map((tier) => ({ value: tier, label: TIER_NAMES[tier] }))}
                />
                <FieldDescription>The plan its lessons need.</FieldDescription>
              </Field>
              <Field>
                <FieldLabel htmlFor="course-free-lessons">Free lessons</FieldLabel>
                <Input
                  id="course-free-lessons"
                  type="number"
                  min={0}
                  max={1000}
                  disabled={form.access === "free"}
                  value={form.freeLessons ?? 0}
                  onChange={(e) => set({ freeLessons: Math.max(0, Number(e.target.value) || 0) })}
                />
                <FieldDescription>The first lessons anyone can open.</FieldDescription>
              </Field>
            </div>
            <label className="flex cursor-pointer items-start justify-between gap-4 rounded-xl border p-4 sm:col-span-2">
              <span className="space-y-1">
                <span className="block text-sm font-medium">Code editor beside lessons</span>
                <span className="block text-sm text-muted-foreground">
                  Lessons without an exercise get a scratchpad to run code in. Turn it off for
                  courses followed on the learner&apos;s own computer, like backend courses: their
                  lessons are then shown as a page to read.
                </span>
              </span>
              <Switch
                checked={form.editor ?? true}
                onCheckedChange={(editor) => set({ editor })}
                disabled={readOnly}
              />
            </label>
            <Field className="sm:col-span-2">
              <FieldLabel htmlFor="course-summary">Summary</FieldLabel>
              <Textarea
                id="course-summary"
                value={form.summary}
                maxLength={300}
                onChange={(e) => set({ summary: e.target.value })}
              />
              <FieldDescription>
                One or two sentences, shown in the course catalog.
              </FieldDescription>
            </Field>
          </div>
        </Section>

        <Section
          title="Description"
          description="Markdown, shown on the course page: what learners will be able to do after it."
        >
          <MarkdownEditor
            label="Description"
            value={form.description}
            onChange={(description) => set({ description })}
          />
        </Section>
      </fieldset>

      {!readOnly && (
        <SaveBar
          creating={!course}
          live={course?.status === "published"}
          pending={save.isPending}
          dirty={dirty}
          onDiscard={discard}
        />
      )}
    </form>
  );
}
