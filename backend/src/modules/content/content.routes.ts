import {
  ContentBulkStatusSchema,
  ContentCoursesQuerySchema,
  ContentProblemsQuerySchema,
  ContentStatusChangeSchema,
  CourseImportSchema,
  CourseInputSchema,
  CourseOrderSchema,
  CoursePatchSchema,
  IdSchema,
  LessonInputSchema,
  LessonOrderSchema,
  LessonPatchSchema,
  ProblemInputSchema,
  ProblemPatchSchema,
  SlugSchema,
} from "@codefrnd/shared";
import { Router } from "express";
import { z } from "zod";
import { actorOf, authenticateActor, requireScope } from "../../middleware/auth";
import { rateLimit } from "../../middleware/rate-limit";
import { courseAnalytics } from "../learn/learn.service";
import { problemAnalytics } from "../practice/practice.service";
import {
  getProblem,
  listProblemRevisions,
  listProblems,
  patchProblem,
  restoreProblemRevision,
  setProblemDeleted,
  setProblemsStatus,
  setProblemStatus,
  upsertProblem,
  validateProblem,
} from "./problems.service";
import {
  getCourse,
  getLesson,
  importCourse,
  listCourseOrder,
  listCourseRevisions,
  listCourses,
  listLessonRevisions,
  patchCourse,
  patchLesson,
  reorderCourses,
  reorderLessons,
  restoreCourseRevision,
  restoreLessonRevision,
  setCourseDeleted,
  setCourseStatus,
  setLessonDeleted,
  setLessonsStatus,
  setLessonStatus,
  upsertCourse,
  upsertLesson,
} from "./courses.service";

/**
 * Authoring for staff (the admin UI) and integrations (n8n, Claude, scripts with an API key).
 * Both go through the same rules; only their permissions differ.
 */
export const contentRouter = Router();
contentRouter.use(authenticateActor, rateLimit("content", 120, 60));

// What a client (or an LLM writing content) needs to produce valid input.
const INPUT_SCHEMAS = {
  problem: z.toJSONSchema(ProblemInputSchema, { io: "input" }),
  problemPatch: z.toJSONSchema(ProblemPatchSchema, { io: "input" }),
  course: z.toJSONSchema(CourseInputSchema, { io: "input" }),
  coursePatch: z.toJSONSchema(CoursePatchSchema, { io: "input" }),
  lesson: z.toJSONSchema(LessonInputSchema, { io: "input" }),
  lessonPatch: z.toJSONSchema(LessonPatchSchema, { io: "input" }),
  status: z.toJSONSchema(ContentStatusChangeSchema, { io: "input" }),
  bulkStatus: z.toJSONSchema(ContentBulkStatusSchema, { io: "input" }),
};

contentRouter.get("/schema", requireScope("content:read"), (_req, res) => {
  res.json(INPUT_SCHEMAS);
});

contentRouter.get("/problems", requireScope("content:read"), async (req, res) => {
  res.json(await listProblems(ContentProblemsQuerySchema.parse(req.query)));
});

contentRouter.post("/problems/status", requireScope("content:publish"), async (req, res) => {
  const { ids, status } = ContentBulkStatusSchema.parse(req.body);
  res.json(await setProblemsStatus(actorOf(req), ids, status));
});

contentRouter.get("/problems/by-slug/:slug", requireScope("content:read"), async (req, res) => {
  res.json(await getProblem({ slug: SlugSchema.parse(req.params.slug) }));
});

contentRouter.put("/problems/by-slug/:slug", requireScope("content:draft"), async (req, res) => {
  const slug = SlugSchema.parse(req.params.slug);
  const { problem, created } = await upsertProblem(
    actorOf(req),
    slug,
    ProblemInputSchema.parse(req.body),
  );
  res.status(created ? 201 : 200).json(problem);
});

contentRouter.get("/problems/:id", requireScope("content:read"), async (req, res) => {
  res.json(await getProblem({ id: IdSchema.parse(req.params.id) }));
});

contentRouter.patch("/problems/:id", requireScope("content:draft"), async (req, res) => {
  const patch = ProblemPatchSchema.parse(req.body);
  res.json(await patchProblem(actorOf(req), IdSchema.parse(req.params.id), patch));
});

contentRouter.post("/problems/:id/status", requireScope("content:publish"), async (req, res) => {
  const { status } = ContentStatusChangeSchema.parse(req.body);
  res.json(await setProblemStatus(actorOf(req), IdSchema.parse(req.params.id), status));
});

contentRouter.post("/problems/:id/validate", requireScope("content:draft"), async (req, res) => {
  res.json(await validateProblem(actorOf(req), IdSchema.parse(req.params.id)));
});

contentRouter.delete("/problems/:id", requireScope("content:delete"), async (req, res) => {
  res.json(await setProblemDeleted(actorOf(req), IdSchema.parse(req.params.id), true));
});

contentRouter.post("/problems/:id/restore", requireScope("content:delete"), async (req, res) => {
  res.json(await setProblemDeleted(actorOf(req), IdSchema.parse(req.params.id), false));
});

contentRouter.get("/problems/:id/revisions", requireScope("content:read"), async (req, res) => {
  res.json(await listProblemRevisions(IdSchema.parse(req.params.id)));
});

contentRouter.post(
  "/problems/:id/revisions/:revisionId/restore",
  requireScope("content:draft"),
  async (req, res) => {
    const id = IdSchema.parse(req.params.id);
    const revisionId = IdSchema.parse(req.params.revisionId);
    res.json(await restoreProblemRevision(actorOf(req), id, revisionId));
  },
);

contentRouter.get("/problems/:id/analytics", requireScope("content:read"), async (req, res) => {
  res.json(await problemAnalytics(IdSchema.parse(req.params.id)));
});

// ---- Courses. A course's lessons are written one by one under it.

contentRouter.get("/courses", requireScope("content:read"), async (req, res) => {
  res.json(await listCourses(ContentCoursesQuerySchema.parse(req.query)));
});

contentRouter.get("/courses/by-slug/:slug", requireScope("content:read"), async (req, res) => {
  res.json(await getCourse({ slug: SlugSchema.parse(req.params.slug) }));
});

contentRouter.put("/courses/by-slug/:slug", requireScope("content:draft"), async (req, res) => {
  const slug = SlugSchema.parse(req.params.slug);
  const { course, created } = await upsertCourse(
    actorOf(req),
    slug,
    CourseInputSchema.parse(req.body),
  );
  res.status(created ? 201 : 200).json(course);
});

contentRouter.post("/courses/import", requireScope("content:draft"), async (req, res) => {
  res.status(201).json(await importCourse(actorOf(req), CourseImportSchema.parse(req.body)));
});

// The catalog order: before /courses/:id, so "order" isn't taken for an id.
contentRouter.get("/courses/order", requireScope("content:read"), async (_req, res) => {
  res.json(await listCourseOrder());
});

contentRouter.put("/courses/order", requireScope("content:draft"), async (req, res) => {
  const { courses } = CourseOrderSchema.parse(req.body);
  res.json(await reorderCourses(actorOf(req), courses));
});

contentRouter.get("/courses/:id", requireScope("content:read"), async (req, res) => {
  res.json(await getCourse({ id: IdSchema.parse(req.params.id) }));
});

contentRouter.patch("/courses/:id", requireScope("content:draft"), async (req, res) => {
  const patch = CoursePatchSchema.parse(req.body);
  res.json(await patchCourse(actorOf(req), IdSchema.parse(req.params.id), patch));
});

contentRouter.post("/courses/:id/status", requireScope("content:publish"), async (req, res) => {
  const { status } = ContentStatusChangeSchema.parse(req.body);
  res.json(await setCourseStatus(actorOf(req), IdSchema.parse(req.params.id), status));
});

contentRouter.delete("/courses/:id", requireScope("content:delete"), async (req, res) => {
  res.json(await setCourseDeleted(actorOf(req), IdSchema.parse(req.params.id), true));
});

contentRouter.post("/courses/:id/restore", requireScope("content:delete"), async (req, res) => {
  res.json(await setCourseDeleted(actorOf(req), IdSchema.parse(req.params.id), false));
});

contentRouter.get("/courses/:id/revisions", requireScope("content:read"), async (req, res) => {
  res.json(await listCourseRevisions(IdSchema.parse(req.params.id)));
});

contentRouter.post(
  "/courses/:id/revisions/:revisionId/restore",
  requireScope("content:draft"),
  async (req, res) => {
    const id = IdSchema.parse(req.params.id);
    const revisionId = IdSchema.parse(req.params.revisionId);
    res.json(await restoreCourseRevision(actorOf(req), id, revisionId));
  },
);

contentRouter.put(
  "/courses/:id/lessons/by-slug/:slug",
  requireScope("content:draft"),
  async (req, res) => {
    const courseId = IdSchema.parse(req.params.id);
    const slug = SlugSchema.parse(req.params.slug);
    const input = LessonInputSchema.parse(req.body);
    const { lesson, created } = await upsertLesson(actorOf(req), courseId, slug, input);
    res.status(created ? 201 : 200).json(lesson);
  },
);

contentRouter.post(
  "/courses/:id/lessons/status",
  requireScope("content:publish"),
  async (req, res) => {
    const { ids, status } = ContentBulkStatusSchema.parse(req.body);
    res.json(await setLessonsStatus(actorOf(req), IdSchema.parse(req.params.id), ids, status));
  },
);

contentRouter.put("/courses/:id/lessons/order", requireScope("content:draft"), async (req, res) => {
  const { lessons } = LessonOrderSchema.parse(req.body);
  res.json(await reorderLessons(actorOf(req), IdSchema.parse(req.params.id), lessons));
});

contentRouter.get("/courses/:id/analytics", requireScope("content:read"), async (req, res) => {
  res.json(await courseAnalytics(IdSchema.parse(req.params.id)));
});

// ---- Lessons

contentRouter.get("/lessons/:id", requireScope("content:read"), async (req, res) => {
  res.json(await getLesson(IdSchema.parse(req.params.id)));
});

contentRouter.patch("/lessons/:id", requireScope("content:draft"), async (req, res) => {
  const patch = LessonPatchSchema.parse(req.body);
  res.json(await patchLesson(actorOf(req), IdSchema.parse(req.params.id), patch));
});

contentRouter.post("/lessons/:id/status", requireScope("content:publish"), async (req, res) => {
  const { status } = ContentStatusChangeSchema.parse(req.body);
  res.json(await setLessonStatus(actorOf(req), IdSchema.parse(req.params.id), status));
});

contentRouter.delete("/lessons/:id", requireScope("content:delete"), async (req, res) => {
  res.json(await setLessonDeleted(actorOf(req), IdSchema.parse(req.params.id), true));
});

contentRouter.post("/lessons/:id/restore", requireScope("content:delete"), async (req, res) => {
  res.json(await setLessonDeleted(actorOf(req), IdSchema.parse(req.params.id), false));
});

contentRouter.get("/lessons/:id/revisions", requireScope("content:read"), async (req, res) => {
  res.json(await listLessonRevisions(IdSchema.parse(req.params.id)));
});

contentRouter.post(
  "/lessons/:id/revisions/:revisionId/restore",
  requireScope("content:draft"),
  async (req, res) => {
    const id = IdSchema.parse(req.params.id);
    const revisionId = IdSchema.parse(req.params.revisionId);
    res.json(await restoreLessonRevision(actorOf(req), id, revisionId));
  },
);
