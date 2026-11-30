"use client";

import { LANGUAGES, type ContentCourseSummary } from "@codefrnd/shared";
import { DownloadSimpleIcon, FileCsvIcon } from "@phosphor-icons/react";
import Link from "next/link";
import { TierBadge } from "@/components/billing/tier-badge";
import { AuthorLabel, StatusBadge } from "@/components/admin/content-badges";
import {
  ContentListControls,
  dateTimeFormat,
  ListStatusRows,
  LoadMore,
  useContentList,
} from "@/components/admin/content-list";
import { downloadCourseTemplate } from "@/components/admin/courses/course-import";
import { PublishedCourses } from "@/components/admin/courses/course-order";
import { LEVELS } from "@/components/courses/course-list";
import { LanguageIcon } from "@/components/language-icon";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useRouter } from "@/components/route-progress";

export function CoursesTable() {
  const router = useRouter();
  const state = useContentList<ContentCourseSummary>("/content/courses", {}, "published");

  return (
    <div className="space-y-4">
      <ContentListControls
        state={state}
        newHref="/app/admin/courses/new"
        newLabel="New course"
        searchPlaceholder="Search title"
        actions={
          <>
            <Button size="sm" variant="outline" onClick={downloadCourseTemplate}>
              <DownloadSimpleIcon />
              CSV template
            </Button>
            <Button
              size="sm"
              variant="outline"
              nativeButton={false}
              render={<Link href="/app/admin/courses/import" />}
            >
              <FileCsvIcon />
              Import CSV
            </Button>
          </>
        }
      />

      {state.shelf === "published" ? (
        // Published courses are what learners see, so they're shown in catalog order to arrange.
        <PublishedCourses query={state.query} source={state.source} />
      ) : (
        <>
          <div className="overflow-hidden rounded-2xl border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Course</TableHead>
                  <TableHead className="hidden text-right sm:table-cell">Lessons</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="hidden md:table-cell">Author</TableHead>
                  <TableHead className="hidden lg:table-cell">Updated</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <ListStatusRows state={state} columns={5} noun="courses" />
                {state.rows.map((course) => {
                  const href = `/app/admin/courses/${course.id}`;
                  return (
                    <TableRow
                      key={course.id}
                      className="cursor-pointer"
                      onClick={() => router.push(href)}
                    >
                      <TableCell className="w-full max-w-0">
                        <div className="flex items-center gap-3">
                          <LanguageIcon language={course.language} className="size-5 shrink-0" />
                          <div className="min-w-0">
                            <Link
                              href={href}
                              className="block truncate font-medium hover:underline"
                              onClick={(e) => e.stopPropagation()}
                            >
                              {course.title}
                            </Link>
                            <p className="truncate text-xs text-muted-foreground">
                              <span className="font-mono">{course.slug}</span> ·{" "}
                              {LANGUAGES[course.language].label} · {LEVELS[course.level]}
                            </p>
                          </div>
                          <TierBadge tier={course.access} className="ml-auto" />
                        </div>
                      </TableCell>
                      <TableCell className="hidden text-right tabular-nums sm:table-cell">
                        {course.lessonCount}
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={course.status} deleted={course.deletedAt !== null} />
                      </TableCell>
                      <TableCell className="hidden text-muted-foreground md:table-cell">
                        <AuthorLabel author={course.author} />
                      </TableCell>
                      <TableCell className="hidden text-muted-foreground lg:table-cell">
                        {dateTimeFormat.format(new Date(course.updatedAt))}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>

          <LoadMore state={state} />
        </>
      )}
    </div>
  );
}
