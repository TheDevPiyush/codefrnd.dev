"use client";

import { LANGUAGES } from "@codefrnd/shared";
import { ArrowSquareOutIcon } from "@phosphor-icons/react";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { ContentActions } from "@/components/admin/content-actions";
import { BackLink, ContentHeader, ContentPage } from "@/components/admin/content-page";
import { CourseAnalyticsPanel } from "@/components/admin/courses/course-analytics";
import { CourseForm } from "@/components/admin/courses/course-form";
import { LessonOutline } from "@/components/admin/courses/lesson-outline";
import { RevisionHistory } from "@/components/admin/revision-history";
import { LEVELS } from "@/components/courses/course-list";
import { PanelTabs } from "@/components/practice/panel-tabs";
import { contentCourseQuery } from "@/lib/content";

type Tab = "lessons" | "details" | "analytics" | "history";
const BACK = { href: "/app/admin/courses", label: "Courses" };

export function NewCourse() {
  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <BackLink {...BACK} />
      <div>
        <h1 className="font-heading text-2xl font-bold tracking-tight">New course</h1>
        <p className="text-muted-foreground">
          Give it a title and a description first; you add its lessons next.
        </p>
      </div>
      <CourseForm course={null} />
    </div>
  );
}

export function CourseAdmin({ id }: { id: string }) {
  const query = contentCourseQuery(id);
  const course = useQuery(query);
  const [tab, setTab] = useState<Tab>("lessons");

  return (
    <ContentPage query={course} back={BACK} noun="course">
      {(data) => {
        const deleted = data.deletedAt !== null;
        const liveLessons = data.lessons.filter((l) => l.deletedAt === null);
        return (
          <>
            <ContentHeader
              title={data.title}
              item={data}
              meta={
                <>
                  <span className="font-mono">{data.slug}</span>
                  <span>{LANGUAGES[data.language].label}</span>
                  <span>{LEVELS[data.level]}</span>
                  <span>{data.lessonCount} lessons</span>
                </>
              }
              actions={
                <ContentActions
                  item={data}
                  path={`/content/courses/${data.id}`}
                  queryKey={query.queryKey}
                  trashNote="The course and all its lessons are hidden from learners right away. Their progress is kept."
                  extra={
                    data.status === "published"
                      ? [
                          {
                            label: "Open as a learner",
                            icon: <ArrowSquareOutIcon />,
                            href: `/app/courses/${data.slug}`,
                          },
                        ]
                      : []
                  }
                />
              }
            />
            {data.status === "published" && !liveLessons.some((l) => l.status === "published") && (
              <p className="rounded-2xl bg-warning/10 p-4 text-sm text-warning">
                The course is published but none of its lessons are, so learners don&apos;t see it
                yet.
              </p>
            )}
            <PanelTabs
              value={tab}
              onChange={setTab}
              className="border-b"
              tabs={[
                { value: "lessons", label: "Lessons" },
                { value: "details", label: "Details" },
                { value: "analytics", label: "Analytics" },
                { value: "history", label: "History" },
              ]}
            />
            {tab === "lessons" && (
              // Remounts when the lessons change, so the outline starts from the saved order.
              <LessonOutline key={liveLessons.map((l) => l.id).join()} course={data} />
            )}
            {tab === "details" && <CourseForm course={data} readOnly={deleted} />}
            {tab === "analytics" && <CourseAnalyticsPanel id={data.id} />}
            {tab === "history" && (
              <RevisionHistory path={`/content/courses/${data.id}`} canRestore={!deleted} />
            )}
          </>
        );
      }}
    </ContentPage>
  );
}
