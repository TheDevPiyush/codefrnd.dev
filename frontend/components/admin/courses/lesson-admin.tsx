"use client";

import { ArrowSquareOutIcon, CodeIcon } from "@phosphor-icons/react";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { ContentActions } from "@/components/admin/content-actions";
import { ContentHeader, ContentPage } from "@/components/admin/content-page";
import { LessonForm } from "@/components/admin/courses/lesson-form";
import { RevisionHistory } from "@/components/admin/revision-history";
import { PanelTabs } from "@/components/practice/panel-tabs";
import { contentCourseQuery, contentLessonQuery } from "@/lib/content";

const backTo = (courseId: string, title?: string) => ({
  href: `/app/admin/courses/${courseId}`,
  label: title ?? "Course",
});

export function NewLesson({ courseId }: { courseId: string }) {
  const course = useQuery(contentCourseQuery(courseId));
  return (
    <ContentPage query={course} back={backTo(courseId, course.data?.title)} noun="course">
      {(data) => (
        <>
          <div>
            <h1 className="font-heading text-2xl font-bold tracking-tight">New lesson</h1>
            <p className="text-muted-foreground">
              It joins the end of {data.title} as a draft; move it in the course&apos;s outline.
            </p>
          </div>
          <LessonForm course={data} lesson={null} />
        </>
      )}
    </ContentPage>
  );
}

export function LessonAdmin({ courseId, lessonId }: { courseId: string; lessonId: string }) {
  const course = useQuery(contentCourseQuery(courseId));
  const query = contentLessonQuery(lessonId);
  const lesson = useQuery(query);
  const [tab, setTab] = useState<"edit" | "history">("edit");

  return (
    <ContentPage query={lesson} back={backTo(courseId, course.data?.title)} noun="lesson">
      {(data) => {
        const deleted = data.deletedAt !== null;
        const live = data.status === "published" && course.data?.status === "published";
        return (
          <>
            <ContentHeader
              title={data.title}
              item={data}
              meta={
                <>
                  <span className="font-mono">{data.slug}</span>
                  <span>{data.section}</span>
                  {data.exercise && (
                    <span className="flex items-center gap-1">
                      <CodeIcon className="size-3.5" />
                      {data.exercise}
                    </span>
                  )}
                </>
              }
              actions={
                <ContentActions
                  item={data}
                  path={`/content/lessons/${data.id}`}
                  queryKey={query.queryKey}
                  trashNote="Learners stop seeing it right away. Their progress is kept."
                  extra={
                    live && course.data
                      ? [
                          {
                            label: "Open as a learner",
                            icon: <ArrowSquareOutIcon />,
                            href: `/app/courses/${course.data.slug}/${data.slug}`,
                          },
                        ]
                      : []
                  }
                />
              }
            />
            <PanelTabs
              value={tab}
              onChange={setTab}
              className="border-b"
              tabs={[
                { value: "edit", label: "Edit" },
                { value: "history", label: "History" },
              ]}
            />
            {tab === "edit" &&
              (course.data ? (
                <LessonForm course={course.data} lesson={data} readOnly={deleted} />
              ) : (
                <p className="py-12 text-center text-muted-foreground">Loading the course…</p>
              ))}
            {tab === "history" && (
              <RevisionHistory path={`/content/lessons/${data.id}`} canRestore={!deleted} />
            )}
          </>
        );
      }}
    </ContentPage>
  );
}
