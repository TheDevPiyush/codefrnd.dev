import {
  CourseImportSchema,
  courseCsvTemplate,
  parseCsv,
  readCourseCsv,
  toCsv,
} from "@codefrnd/shared";
import { describe, expect, test } from "bun:test";

const HEADER =
  "type,slug,title,summary,description,language,level,access,free_lessons,section,body,estimated_minutes,code,exercise";
const COURSE = 'course,,Python basics,Short summary,"# About\nLong text",Python,Beginner,,2,,,,,';

describe("parseCsv", () => {
  test("handles quotes, escaped quotes, line breaks in cells, CRLF and a BOM", () => {
    const text = '﻿a,b\r\n"x, y","say ""hi""\nthere"\r\n\r\n';
    expect(parseCsv(text)).toEqual([
      ["a", "b"],
      ["x, y", 'say "hi"\nthere'],
    ]);
  });

  test("reads semicolon and tab separated files from spreadsheet apps", () => {
    expect(parseCsv("a;b\n1;2")).toEqual([
      ["a", "b"],
      ["1", "2"],
    ]);
    expect(parseCsv("a\tb\n1\t2")).toEqual([
      ["a", "b"],
      ["1", "2"],
    ]);
  });

  test("toCsv round-trips", () => {
    const rows = [
      ["a", 'q"uote'],
      ["multi\nline", "x,y"],
    ];
    expect(parseCsv(toCsv(rows))).toEqual(rows);
  });
});

describe("readCourseCsv", () => {
  test("the template reads cleanly", () => {
    const csv = readCourseCsv(courseCsvTemplate());
    expect(csv.fileErrors).toEqual([]);
    expect(csv.course?.errors).toEqual({});
    expect(csv.lessons.map((l) => [l.slug, l.value?.section, l.errors])).toEqual([
      ["variables", "Getting started", {}],
      ["making-decisions", "Getting started", {}],
    ]);
  });

  test("fills slugs from titles, maps levels and languages, keeps lesson sections going", () => {
    const csv = readCourseCsv(
      [
        HEADER,
        COURSE,
        "lesson,,First steps,,,,,,,Intro,Hello,5,,",
        "lesson,,Next,,,,,,,,Body,7,,",
      ].join("\n"),
    );
    expect(csv.slug).toBe("python-basics");
    expect(csv.course?.value).toMatchObject({ language: "python", level: "easy", freeLessons: 2 });
    expect(csv.lessons[1]?.value).toMatchObject({
      slug: "next",
      section: "Intro",
      estimatedMinutes: 7,
    });
  });

  test("reports problems per field without stopping", () => {
    const csv = readCourseCsv(
      [
        HEADER,
        COURSE,
        "lesson,dup,Lesson one,,,,,,,S,Body,ten,,",
        "lesson,dup,Lesson two,,,,,,,S,,5,,",
        "chapter,,x",
      ].join("\n"),
    );
    expect(csv.fileErrors).toEqual(['Row 5: "type" must be course or lesson.']);
    expect(csv.lessons[0]?.errors).toEqual({ estimatedMinutes: "Enter a whole number" });
    expect(Object.keys(csv.lessons[1]?.errors ?? {}).sort()).toEqual(["body", "slug"]);
    expect(csv.lessons.every((l) => l.value === null)).toBe(true);
  });

  test("needs exactly one course row, at least one lesson and the key columns", () => {
    expect(readCourseCsv("title\nx").fileErrors).toEqual(['The "type" column is missing.']);
    expect(readCourseCsv(`${HEADER}\nlesson,,A lesson,,,,,,,S,B,5,,`).fileErrors).toContain(
      "There's no course row (type: course).",
    );
    expect(readCourseCsv(`${HEADER}\n${COURSE}`).fileErrors).toEqual(["There are no lesson rows."]);
  });
});

describe("CourseImportSchema", () => {
  test("refuses an exercise used by two lessons", () => {
    const csv = readCourseCsv(courseCsvTemplate());
    const lessons = csv.lessons.map((l) => ({ ...l.value, exercise: "sum-two" }));
    const result = CourseImportSchema.safeParse({
      slug: csv.slug,
      course: csv.course?.value,
      lessons,
    });
    expect(result.success).toBe(false);
  });
});
